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
  const SOURCE_KEY = STORAGE_KEY + '.source'; // băm của db.json đã được cache lại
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

  function loadSeedScript(bustCache) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = basePath() + 'js/db-seed.js' + (bustCache ? '?_=' + Date.now() : '');
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) { /* bỏ qua nếu storage đầy */ }
  }

  function emptyDb() {
    return { users: [], problems: [], testCases: [], submissions: [], languages: [], topics: [], submissionResults: [], quizQuestions: [], settings: { difficulties: [] } };
  }

  function readCache() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  }

  // db.json là nguồn thật; chỉ khi fetch bị chặn (file://) mới dùng db-seed.js
  async function loadSource() {
    try {
      const res = await fetch(basePath() + 'db.json', { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch (e) { /* fetch bị chặn */ }
    try {
      await loadSeedScript();
      return global.__CODESKILL_DB__ || null;
    } catch (e) { return null; }
  }

  function sourceHash(text) {
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
    return String(h);
  }

  // So sánh không phụ thuộc thứ tự khóa trong JSON
  function stableText(v) {
    if (Array.isArray(v)) return '[' + v.map(stableText).join(',') + ']';
    if (v && typeof v === 'object') {
      return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stableText(v[k])).join(',') + '}';
    }
    return JSON.stringify(v);
  }

  async function init() {
    if (db) return db;
    const cache = readCache();
    const source = await loadSource();

    // Không lấy được nguồn nào -> giữ cache, nếu chưa có thì khởi tạo rỗng
    if (!source) {
      db = cache || emptyDb();
      persist();
      return db;
    }

    // Cache chỉ được dùng khi db.json chưa đổi; db.json đổi là tái nạp ngay
    const h = sourceHash(JSON.stringify(source));
    const cacheMatches = cache && localStorage.getItem(SOURCE_KEY) === h;
    db = cacheMatches ? cache : source;

    persist();
    try { localStorage.setItem(SOURCE_KEY, h); } catch (e) { /* bỏ qua storage đầy */ }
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

    async updatePendingSubmissionCode(id, studentId, problemId, code) {
      await ensure();
      db = readCache() || db;
      const submission = findRaw('submissions', id);
      if (!submission || submission.studentId !== studentId || submission.problemId !== problemId || submission.status !== 'pending') {
        return delay(null);
      }
      if (submission.code !== code) {
        const next = Object.assign({}, db, {
          submissions: db.submissions.map((row) => row.id === submission.id
            ? Object.assign({}, row, { code, score: null, updatedAt: nowISO() }) : row),
          submissionResults: db.submissionResults.filter((row) => row.submissionId !== submission.id)
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        db = next;
      }
      return delay(db.submissions.find((row) => row.id === submission.id));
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
      localStorage.removeItem(SOURCE_KEY);
      db = null; readyPromise = null;
      return ensure();
    },

    // Trả về bản snapshot đồng bộ (không dùng cho nghiệp vụ async)
    snapshot() { return db; },

    // db-seed.js là bản chép tay của db.json -> kiểm tra xem còn khớp nhau không
    async checkSeedSync() {
      await ensure();
      let source = null;
      try {
        const res = await fetch(basePath() + 'db.json', { cache: 'no-store' });
        if (res.ok) source = await res.json();
      } catch (e) { source = null; }

      if (!source) {
        return { ok: false, status: 'unavailable',
          reason: 'Không đọc được db.json qua fetch — trang đang chạy ở chế độ file:// nên chỉ có db-seed.js được dùng.' };
      }

      // Buoc phai nap lai bat duoc sua db-seed.js -> khoc cache, neu dung ban cu thi bao "khop" gia
      let seed = null;
      try { await loadSeedScript(true); seed = global.__CODESKILL_DB__ || null; } catch (e) { seed = null; }
      if (!seed) {
        return { ok: false, status: 'missing', reason: 'Không nạp được js/db-seed.js.' };
      }

      const keys = Array.from(new Set(Object.keys(source).concat(Object.keys(seed))));
      const drifted = keys.filter((k) => stableText(source[k]) !== stableText(seed[k]));
      return {
        ok: drifted.length === 0,
        status: 'checked',
        drifted: drifted,
        counts: keys.map((k) => ({
          key: k,
          source: Array.isArray(source[k]) ? source[k].length : (source[k] ? 'object' : '—'),
          seed: Array.isArray(seed[k]) ? seed[k].length : (seed[k] ? 'object' : '—')
        }))
      };
    }
  };

  global.CSApi = CSApi;
})(window);
