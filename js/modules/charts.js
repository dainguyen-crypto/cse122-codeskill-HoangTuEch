/* ============================================================
   CodeSkill - js/modules/charts.js
   Biểu đồ thuần CSS/DOM (không dùng thư viện ngoài) cho dashboard
   và trang phân tích năng lực.
   ============================================================ */
(function (global) {
  'use strict';

  // Biểu đồ cột dọc: data = [{label, value, color}]
  function columns(el, data, opts) {
    opts = opts || {};
    if (!data || !data.length) { el.innerHTML = '<div class="state"><div class="state__icon">📊</div><h4>Chưa có dữ liệu</h4></div>'; return; }
    const max = Math.max.apply(null, data.map((d) => d.value)) || 1;
    el.style.display = 'flex';
    el.style.alignItems = 'flex-end';
    el.style.gap = '12px';
    el.style.height = (opts.height || 180) + 'px';
    el.style.padding = '8px 0';
    el.innerHTML = data.map((d) => {
      const h = Math.round((d.value / max) * 100);
      const color = d.color || 'var(--brand-600)';
      return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end">' +
        '<div style="font-size:12px;font-weight:700">' + d.value + '</div>' +
        '<div title="' + CSUI.esc(d.label) + ': ' + d.value + '" style="width:70%;height:' + h + '%;background:' + color + ';border-radius:6px 6px 0 0;transition:height .5s"></div>' +
        '<div style="font-size:11px;color:var(--text-mute);text-align:center;line-height:1.2">' + CSUI.esc(d.label) + '</div>' +
        '</div>';
    }).join('');
  }

  // Biểu đồ thanh ngang: data = [{label, value, color, suffix}]
  function bars(el, data, opts) {
    opts = opts || {};
    if (!data || !data.length) { el.innerHTML = '<div class="state"><div class="state__icon">📊</div><h4>Chưa có dữ liệu</h4></div>'; return; }
    const max = (opts.max != null && opts.max > 0)
      ? opts.max
      : (Math.max.apply(null, data.map((d) => d.value)) || 1);
    el.innerHTML = data.map((d) => {
      const w = Math.max(0, Math.min(100, Math.round((d.value / max) * 100)));
      const color = d.color || 'var(--brand-600)';
      return '<div style="margin-bottom:14px">' +
        '<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px">' +
          '<span>' + CSUI.esc(d.label) + '</span><strong>' + d.value + (d.suffix || '') + '</strong></div>' +
        '<div class="progress"><div class="progress__bar" style="width:' + w + '%;background:' + color + '"></div></div>' +
        '</div>';
    }).join('');
  }

  global.CSCharts = { columns, bars };
})(window);
