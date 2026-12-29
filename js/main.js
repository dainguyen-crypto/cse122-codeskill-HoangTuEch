/* ============================================================
   CodeSkill - js/main.js
   Bộ khung giao diện dùng chung (app shell) + tiện ích UI.
   - Dựng sidebar/header theo vai trò (không lặp lại HTML ở mỗi trang).
   - Toast, modal, breadcrumb, đổi theme, helper DOM.
   ------------------------------------------------------------
   Mỗi trang gọi: CSUI.initShell({ role, active, title, breadcrumb, requireRoles })
   ============================================================ */
(function (global) {
  'use strict';

  /* ---- Cấu hình điều hướng theo vai trò ---- */
  const NAV = {
    visitor: {
      color: 'var(--role-visitor)',
      groups: [
        { title: 'Khám phá', links: [
          { href: 'visitor-problem-overview.html', icon: '📚', label: 'Tổng quan bài tập', key: 'overview' },
          { href: 'visitor-problem-statements.html', icon: '📄', label: 'Đề bài mẫu', key: 'statements' },
          { href: 'visitor-topic-feedback.html', icon: '💡', label: 'Đề xuất chủ đề', key: 'feedback' }
        ]},
        { title: 'Tài khoản', links: [
          { href: 'login.html', icon: '🔑', label: 'Đăng nhập', key: 'login' },
          { href: 'register.html', icon: '📝', label: 'Đăng ký', key: 'register' }
        ]}
      ]
    },
    student: {
      color: 'var(--role-student)',
      groups: [
        { title: 'Học tập', links: [
          { href: 'student-dashboard.html', icon: '🏠', label: 'Dashboard', key: 'dashboard' },
          { href: 'student-problem-list.html', icon: '📋', label: 'Danh sách bài tập', key: 'problems' },
          { href: 'student-code-editor.html', icon: '⌨️', label: 'Viết & nộp code', key: 'editor' },
          { href: 'student-test-result.html', icon: '✅', label: 'Kết quả test', key: 'results' }
        ]},
        { title: 'Nâng cao kiến thức', links: [
          { href: 'student-code-explain.html', icon: '🔍', label: 'Giải thích & Trace', key: 'explain' },
          { href: 'student-program-quiz.html', icon: '🎯', label: 'Trắc nghiệm', key: 'quiz' }
        ]}
      ]
    },
    teacher: {
      color: 'var(--role-teacher)',
      groups: [
        { title: 'Giảng dạy', links: [
          { href: 'teacher-dashboard.html', icon: '🏠', label: 'Dashboard lớp', key: 'dashboard' },
          { href: 'teacher-problem-manage.html', icon: '📋', label: 'Quản lý bài tập', key: 'problems' },
          { href: 'teacher-test-case-build.html', icon: '🧪', label: 'Quản lý bộ test', key: 'testcases' },
          { href: 'teacher-grading.html', icon: '📝', label: 'Chấm bài', key: 'grading' },
          { href: 'teacher-analysis.html', icon: '📊', label: 'Phân tích năng lực', key: 'analysis' }
        ]}
      ]
    },
    admin: {
      color: 'var(--role-admin)',
      groups: [
        { title: 'Quản trị', links: [
          { href: 'admin-dashboard.html', icon: '🏠', label: 'Dashboard', key: 'dashboard' },
          { href: 'admin-user-management.html', icon: '👥', label: 'Quản lý tài khoản', key: 'users' },
          { href: 'admin-problem-config.html', icon: '⚙️', label: 'Cấu hình hệ thống', key: 'config' }
        ]}
      ]
    }
  };
  const SHARED_LINKS = [
    { href: 'profile.html', icon: '👤', label: 'Hồ sơ', key: 'profile' },
    { href: 'settings.html', icon: '🛠️', label: 'Cài đặt', key: 'settings' },
    { href: 'notifications.html', icon: '🔔', label: 'Thông báo', key: 'notifications' }
  ];

  /* ---- Helper DOM ---- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fmtDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }

  /* ---- Theme ---- */
  function syncThemeControls(theme) {
    const isDark = theme === 'dark';
    const nextTitle = isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    $$('[data-theme-toggle]').forEach((btn) => {
      const mode = btn.getAttribute('data-theme-toggle');
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('title', nextTitle);
      btn.setAttribute('aria-label', nextTitle);
      const ico = $('[data-theme-icon]', btn);
      const lbl = $('[data-theme-label]', btn);
      if (mode === 'icon') {
        btn.textContent = isDark ? '☀️' : '🌙';
      } else if (mode === 'compact') {
        if (ico) ico.textContent = isDark ? '☀️' : '🌙';
        if (lbl) lbl.textContent = isDark ? 'Sáng' : 'Tối';
      } else {
        if (ico) ico.textContent = isDark ? '☀️' : '🌙';
        if (lbl) lbl.textContent = isDark ? 'Giao diện sáng' : 'Giao diện tối';
      }
    });
  }
  function applyTheme(t) {
    const next = t === 'dark' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', next);
    try { localStorage.setItem('codeskill_theme', next); } catch (e) { /* bỏ qua nếu storage bị chặn */ }
    syncThemeControls(next);
    document.dispatchEvent(new CustomEvent('codeskill:themechange', { detail: { theme: next } }));
  }
  function initTheme() {
    let saved = 'light';
    try { saved = localStorage.getItem('codeskill_theme') || 'light'; } catch (e) { saved = 'light'; }
    applyTheme(saved);
  }
  function toggleTheme() {
    applyTheme(document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  }

  /* ---- Toast ---- */
  function toast(msg, type, timeout) {
    let host = $('#toastHost');
    if (!host) { host = document.createElement('div'); host.id = 'toastHost'; host.className = 'toast-host'; document.body.appendChild(host); }
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' toast--' + type : '');
    const icons = { success: '✅', error: '⛔', warning: '⚠️', info: 'ℹ️' };
    el.innerHTML = '<span>' + (icons[type] || 'ℹ️') + '</span><div class="toast__msg">' + esc(msg) + '</div>' +
      '<button class="toast__close" aria-label="Đóng">×</button>';
    host.appendChild(el);
    const kill = () => { el.style.opacity = '0'; el.style.transform = 'translateX(20px)'; setTimeout(() => el.remove(), 200); };
    el.querySelector('.toast__close').onclick = kill;
    setTimeout(kill, timeout || 3200);
  }

  /* ---- Modal ---- */
  function openModal(id) { const m = document.getElementById(id); if (m) m.classList.add('open'); }
  function closeModal(id) { const m = document.getElementById(id); if (m) m.classList.remove('open'); }
  function bindModalClose() {
    $$('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.remove('open'); });
      $$('[data-close]', bd).forEach((b) => b.addEventListener('click', () => bd.classList.remove('open')));
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.modal-backdrop.open').forEach((m) => m.classList.remove('open')); });
  }

  /* ---- Badge theo trạng thái nghiệp vụ ---- */
  function statusBadge(status) {
    const map = {
      active: ['success', 'Hoạt động'], disabled: ['muted', 'Vô hiệu hóa'],
      published: ['success', 'Đã phát hành'], draft: ['warning', 'Bản nháp'], archived: ['muted', 'Lưu trữ'],
      pending: ['warning', 'Chờ chấm'], graded: ['info', 'Đã chấm'], rejected: ['danger', 'Bị từ chối'],
      submitted: ['info', 'Đã nộp'], corrected: ['brand', 'Đã sửa'],
      passed: ['success', 'Đạt'], failed: ['danger', 'Trượt'],
      easy: ['success', 'Dễ'], medium: ['warning', 'Trung bình'], hard: ['danger', 'Khó']
    };
    const [tone, label] = map[status] || ['muted', status || '—'];
    return '<span class="badge badge--' + tone + '">' + esc(label) + '</span>';
  }

  /* ---- Dựng sidebar + header ---- */
  function initShell(cfg) {
    initTheme();
    const session = CSAuth.current();
    const role = cfg.role || (session && session.role) || 'visitor';

    // Bảo vệ trang theo vai trò (nếu trang yêu cầu)
    if (cfg.requireRoles) {
      const ok = CSAuth.requireRole(cfg.requireRoles);
      if (!ok) return null;
    }

    const nav = NAV[role] || NAV.visitor;
    const sidebar = $('#sidebar');
    const header = $('#header');

    if (sidebar) {
      let html = '<div class="sidebar__brand"><span class="logo-mark">&lt;/&gt;</span> CodeSkill</div><nav class="sidebar__nav">';
      nav.groups.forEach((g) => {
        html += '<div class="nav-section">' + esc(g.title) + '</div>';
        g.links.forEach((l) => {
          html += '<a class="nav-link' + (cfg.active === l.key ? ' active' : '') + '" href="' + l.href + '"><span class="ico">' + l.icon + '</span>' + esc(l.label) + '</a>';
        });
      });
      if (role !== 'visitor') {
        html += '<div class="nav-section">Cá nhân</div>';
        SHARED_LINKS.forEach((l) => {
          html += '<a class="nav-link' + (cfg.active === l.key ? ' active' : '') + '" href="' + l.href + '"><span class="ico">' + l.icon + '</span>' + esc(l.label) + '</a>';
        });
        html += '<button class="nav-link" id="sidebarThemeBtn" type="button" data-theme-toggle="sidebar"><span class="ico" data-theme-icon>🌙</span><span data-theme-label>Giao diện tối</span></button>';
        html += '<button class="nav-link" id="logoutBtn" type="button"><span class="ico">🚪</span>Đăng xuất</button>';
      } else {
        html += '<div class="nav-section">Trang chủ</div><a class="nav-link" href="index.html"><span class="ico">🌐</span>Về trang chủ</a>';
        html += '<button class="nav-link" id="sidebarThemeBtn" type="button" data-theme-toggle="sidebar"><span class="ico" data-theme-icon>🌙</span><span data-theme-label>Giao diện tối</span></button>';
      }
      html += '</nav>';
      sidebar.innerHTML = html;
      sidebar.style.setProperty('--brand-600', nav.color);
      const sbTheme = $('#sidebarThemeBtn');
      if (sbTheme) sbTheme.onclick = () => toggleTheme();
      const lo = $('#logoutBtn');
      if (lo) lo.onclick = () => CSAuth.logout();
    }

    const roleLabels = { visitor: 'Khách', student: 'Sinh viên', teacher: 'Giảng viên', admin: 'Quản trị viên' };
    if (header) {
      const roleLabel = roleLabels[role];
      const who = session ? session : { name: 'Khách', avatar: '?', role: 'visitor' };
      header.innerHTML =
        '<button class="hamburger" id="hamburger" type="button" aria-label="Mở menu">☰</button>' +
        '<div class="header__title">' + esc(cfg.title || 'CodeSkill') + '</div>' +
        '<div class="header__spacer"></div>' +
        '<button class="icon-btn" id="themeBtn" type="button" data-theme-toggle="icon" title="Chuyển sang giao diện tối" aria-label="Chuyển đổi giao diện sáng tối">🌙</button>' +
        (role === 'visitor'
          ? '<a class="btn btn--sm" href="login.html">Đăng nhập</a>'
          : '<div class="user-chip" id="userChip"><div class="avatar">' + esc(who.avatar || '?') + '</div>' +
            '<div class="u-text"><strong>' + esc(who.name) + '</strong><small>' + esc(roleLabel) + '</small></div></div>');

      $('#hamburger').onclick = () => {
        document.body.classList.toggle('nav-open');
        $('#backdrop').classList.toggle('open');
      };
      const bd = $('#backdrop');
      if (bd) bd.onclick = () => { document.body.classList.remove('nav-open'); bd.classList.remove('open'); };
      $('#themeBtn').onclick = () => toggleTheme();
      const chip = $('#userChip');
      if (chip) chip.onclick = () => { location.href = 'profile.html'; };
    }

    // Đồng bộ nhãn/biểu tượng sáng-tối cho cả nút header và nút trong sidebar menu
    syncThemeControls(document.body.getAttribute('data-theme') || 'light');

    // Breadcrumb
    if (cfg.breadcrumb && $('#breadcrumb')) {
      $('#breadcrumb').innerHTML = cfg.breadcrumb.map((b, i, arr) =>
        i === arr.length - 1
          ? '<span class="current">' + esc(b.label) + '</span>'
          : '<a href="' + b.href + '">' + esc(b.label) + '</a><span class="sep">/</span>'
      ).join('');
    }

    bindModalClose();
    return { role, session };
  }

  function syncUserChip(session) {
    const chip = $('#userChip');
    if (!chip || !session) return;
    const roleLabels = { visitor: 'Khách', student: 'Sinh viên', teacher: 'Giảng viên', admin: 'Quản trị viên' };
    const avatarEl = $('.avatar', chip);
    const nameEl = $('.u-text strong', chip);
    const roleEl = $('.u-text small', chip);
    if (avatarEl) avatarEl.textContent = session.avatar || '?';
    if (nameEl) nameEl.textContent = session.name || '';
    if (roleEl && session.role && roleLabels[session.role]) roleEl.textContent = roleLabels[session.role];
  }

  document.addEventListener('codeskill:sessionchange', (e) => {
    syncUserChip(e.detail && e.detail.session);
  });

  global.CSUI = { $, $$, esc, fmtDate, toast, openModal, closeModal, statusBadge, initShell, applyTheme, initTheme, toggleTheme, syncUserChip };
})(window);
