/* ============================================================
   CodeSkill - js/api.js
   Tầng dữ liệu mô phỏng (Mock API) chạy trên LocalStorage.
   - Ưu tiên đọc db.json qua fetch.
   - Nếu mở bằng file:// (fetch bị chặn) sẽ tự nạp js/db-seed.js.
   - Mọi thao tác CRUD đều async + giả lập độ trễ mạng để hiện
     trạng thái "đang tải" (loading) giống API thật.
   ------------------------------------------------------------
   Cách dùng:
     await CSApi.init();
     const problems = await CSApi.list('problems');
     await CSApi.create('problems', {...});
   ============================================================ */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'codeskill_db_v1';
  const LATENCY = 220; // ms - độ trễ giả lập

  let db = null;
  let readyPromise = null;

  // Trang HTML nằm trong /pages nên đường dẫn tương đối tới gốc là ../
  function basePath() {
    return location.pathname.replace(/\\/g, '/').includes('/pages/') ? '../' : '';
  }
  function nowISO() { return new Date().toISOString(); }
  function clone(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function delay(value) { return new Promise((res) => setTimeout(() => res(clone(value)), LATENCY)); }

  function loadSeedScript() {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = basePath() + 'js/db-seed.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) { /* bỏ qua nếu storage đầy */ }
  }

  async function init() {
    if (db) return db;
    // 1) Dữ liệu người dùng đã lưu (giữ nguyên các thay đổi CRUD trước đó)
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) { db = JSON.parse(saved); return db; }
    } catch (e) { db = null; }

    // 2) Thử đọc db.json thật
    try {
      const res = await fetch(basePath() + 'db.json', { cache: 'no-store' });
      if (res.ok) db = await res.json();
    } catch (e) { db = null; }

    // 3) Fallback cho file://
    if (!db) {
      try { await loadSeedScript(); db = global.__CODESKILL_DB__; }
      catch (e) { db = { users: [], problems: [], testCases: [], submissions: [], languages: [], topics: [], submissionResults: [], quizQuestions: [], settings: { difficulties: [] } }; }
    }
    persist();
    return db;
  }

  function ensure() {
    if (!readyPromise) readyPromise = init();
    return readyPromise;
  }

  function all(entity) { return (db && db[entity]) || []; }
  function findRaw(entity, id) { return all(entity).find((x) => x.id === Number(id)) || null; }
  function nextId(entity) { const a = all(entity); return a.length ? Math.max.apply(null, a.map((x) => x.id)) + 1 : 1; }

  const CSApi = {
    init: ensure,
    STORAGE_KEY,

    async list(entity) { await ensure(); return delay(all(entity)); },
    async get(entity, id) { await ensure(); return delay(findRaw(entity, id)); },
    async query(entity, predicate) { await ensure(); return delay(all(entity).filter(predicate)); },

    async create(entity, data) {
      await ensure();
      const rec = Object.assign({ id: nextId(entity), createdAt: nowISO(), updatedAt: nowISO() }, data);
      db[entity].push(rec);
      persist();
      return delay(rec);
    },

    async update(entity, id, patch) {
      await ensure();
      const rec = findRaw(entity, id);
      if (!rec) return delay(null);
      Object.assign(rec, patch, { updatedAt: nowISO() });
      persist();
      return delay(rec);
    },

    async remove(entity, id) {
      await ensure();
      const i = all(entity).findIndex((x) => x.id === Number(id));
      if (i < 0) return delay(false);
      db[entity].splice(i, 1);
      persist();
      return delay(true);
    },

    // Cấu hình hệ thống (settings.difficulties, siteName...) dùng cho admin-problem-config
    async getSettings() { await ensure(); return delay(db.settings); },
    async updateSettings(patch) {
      await ensure();
      Object.assign(db.settings, patch, { updatedAt: nowISO() });
      persist();
      return delay(db.settings);
    },

    // Trả DB về trạng thái gốc trong db.json (dùng cho nút "Reset dữ liệu")
    async reset() {
      localStorage.removeItem(STORAGE_KEY);
      db = null; readyPromise = null;
      return ensure();
    },

    // Trả về bản snapshot đồng bộ (không dùng cho nghiệp vụ async)
    snapshot() { return db; }
  };

  global.CSApi = CSApi;
})(window);
