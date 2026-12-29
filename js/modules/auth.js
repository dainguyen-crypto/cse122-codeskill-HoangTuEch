/* ============================================================
   CodeSkill - js/modules/auth.js
   Quản lý phiên đăng nhập (session) và phân quyền truy cập trang.
   - Tích "Ghi nhớ đăng nhập" -> lưu localStorage (giữ khi đóng trình duyệt).
   - Không tích -> lưu sessionStorage (tự đăng xuất khi đóng tab).
   ============================================================ */
(function (global) {
  'use strict';
  const SESSION_KEY = 'codeskill_session';

  function readFrom(store) {
    try {
      const raw = store.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function storageMode() {
    if (readFrom(sessionStorage)) return 'session';
    if (readFrom(localStorage)) return 'local';
    return null;
  }

  function readSession() {
    return readFrom(sessionStorage) || readFrom(localStorage);
  }

  function emitSessionChange(session) {
    try {
      document.dispatchEvent(new CustomEvent('codeskill:sessionchange', { detail: { session: session } }));
    } catch (e) { /* bỏ qua nếu môi trường không hỗ trợ CustomEvent */ }
  }

  function writeSession(s, remember) {
    const useLocal = remember !== false;
    try {
      if (useLocal) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(s));
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
        localStorage.removeItem(SESSION_KEY);
      }
    } catch (e) { /* bỏ qua nếu storage bị chặn */ }
    emitSessionChange(s);
  }

  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* bỏ qua */ }
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* bỏ qua */ }
    emitSessionChange(null);
  }

  function path(file) {
    // Điều hướng luôn về thư mục pages/
    const inPages = location.pathname.replace(/\\/g, '/').includes('/pages/');
    return inPages ? file : 'pages/' + file;
  }

  const CSAuth = {
    path,

    storageMode,

    current() { return readSession(); },

    isLoggedIn() { return !!readSession(); },

    async login(email, password, options) {
      const remember = typeof options === 'boolean'
        ? options
        : (options && typeof options.remember === 'boolean' ? options.remember : true);
      const users = await CSApi.list('users');
      const normalized = String(email || '').trim().toLowerCase();
      const u = users.find((x) => String(x.email || '').trim().toLowerCase() === normalized);
      if (!u) return { ok: false, error: 'Email không tồn tại trong hệ thống.' };
      if (u.password !== password) return { ok: false, error: 'Mật khẩu không đúng.' };
      if (u.status !== 'active') return { ok: false, error: 'Tài khoản đã bị vô hiệu hóa. Liên hệ quản trị viên.' };
      writeSession({ id: u.id, name: u.name, email: u.email, role: u.role, avatar: u.avatar }, remember);
      return { ok: true, user: u, remember: remember };
    },

    async register(data) {
      const users = await CSApi.list('users');
      const normalized = String(data.email || '').trim().toLowerCase();
      if (users.some((u) => String(u.email || '').trim().toLowerCase() === normalized)) {
        return { ok: false, error: 'Email đã được sử dụng.' };
      }
      const created = await CSApi.create('users', {
        name: data.name, email: data.email.trim(), password: data.password,
        role: 'student', status: 'active',
        avatar: data.name.split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase(),
        classId: data.classId || 'CSE122-A1', studentCode: 'SV' + String(users.length + 1).padStart(3, '0')
      });
      writeSession({ id: created.id, name: created.name, email: created.email, role: created.role, avatar: created.avatar }, true);
      return { ok: true, user: created };
    },

    async updateProfile(patch) {
      const s = readSession();
      if (!s) return { ok: false, error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
      const nextPatch = Object.assign({}, patch);
      if (nextPatch.email != null) {
        const normalized = String(nextPatch.email).trim().toLowerCase();
        nextPatch.email = String(nextPatch.email).trim();
        const users = await CSApi.list('users');
        const duplicated = users.some((u) => u.id !== s.id && String(u.email || '').trim().toLowerCase() === normalized);
        if (duplicated) {
          return { ok: false, field: 'email', error: 'Email này đã được tài khoản khác sử dụng.' };
        }
      }
      const updated = await CSApi.update('users', s.id, nextPatch);
      if (!updated) return { ok: false, error: 'Không tìm thấy tài khoản để cập nhật.' };
      const remember = storageMode() !== 'session';
      writeSession(Object.assign({}, s, { name: updated.name, email: updated.email, avatar: updated.avatar }), remember);
      return { ok: true, user: updated };
    },

    logout() {
      clearSession();
      location.href = path('login.html');
    },

    // Trang mặc định theo vai trò
    homeFor(role) {
      return {
        student: 'student-dashboard.html',
        teacher: 'teacher-dashboard.html',
        admin: 'admin-dashboard.html'
      }[role] || 'visitor-problem-overview.html';
    },

    // Chặn truy cập: chưa đăng nhập -> login; sai vai trò -> 403
    requireRole(roles) {
      const s = readSession();
      if (!s) { location.replace(path('login.html')); return null; }
      if (roles && roles.length && roles.indexOf(s.role) === -1) {
        location.replace(path('403.html'));
        return null;
      }
      return s;
    }
  };

  global.CSAuth = CSAuth;
})(window);
