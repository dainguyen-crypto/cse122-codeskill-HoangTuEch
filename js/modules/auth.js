/* ============================================================
   CodeSkill - js/modules/auth.js
   Quản lý phiên đăng nhập (session) và phân quyền truy cập trang.
   Session lưu ở LocalStorage để giữ đăng nhập khi tải lại trang.
   ============================================================ */
(function (global) {
  'use strict';
  const SESSION_KEY = 'codeskill_session';

  function readSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  }
  function writeSession(s) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
  function path(file) {
    // Điều hướng luôn về thư mục pages/
    const inPages = location.pathname.replace(/\\/g, '/').includes('/pages/');
    return inPages ? file : 'pages/' + file;
  }

  const CSAuth = {
    path,

    current() { return readSession(); },

    isLoggedIn() { return !!readSession(); },

    async login(email, password) {
      const users = await CSApi.list('users');
      const u = users.find((x) => x.email.toLowerCase() === String(email).toLowerCase());
      if (!u) return { ok: false, error: 'Email không tồn tại trong hệ thống.' };
      if (u.password !== password) return { ok: false, error: 'Mật khẩu không đúng.' };
      if (u.status !== 'active') return { ok: false, error: 'Tài khoản đã bị vô hiệu hóa. Liên hệ quản trị viên.' };
      writeSession({ id: u.id, name: u.name, email: u.email, role: u.role, avatar: u.avatar });
      return { ok: true, user: u };
    },

    async register(data) {
      const users = await CSApi.list('users');
      if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
        return { ok: false, error: 'Email đã được sử dụng.' };
      }
      const created = await CSApi.create('users', {
        name: data.name, email: data.email, password: data.password,
        role: 'student', status: 'active',
        avatar: data.name.split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase(),
        classId: data.classId || 'CSE122-A1', studentCode: 'SV' + String(users.length + 1).padStart(3, '0')
      });
      writeSession({ id: created.id, name: created.name, email: created.email, role: created.role, avatar: created.avatar });
      return { ok: true, user: created };
    },

    async updateProfile(patch) {
      const s = readSession(); if (!s) return null;
      const updated = await CSApi.update('users', s.id, patch);
      if (updated) writeSession(Object.assign(s, { name: updated.name, email: updated.email, avatar: updated.avatar }));
      return updated;
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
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
