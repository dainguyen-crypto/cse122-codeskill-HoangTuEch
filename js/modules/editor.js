/* ============================================================
   CodeSkill - js/modules/editor.js
   PHƯƠNG PHÁP 1: Code Editor có syntax highlighting.
   - CSEditor.highlight(code): tô màu từ khóa / chuỗi / số / chú thích.
   - CSEditor.mount(el, opts): dựng khung soạn thảo có số dòng,
     tự chèn cặp ngoặc, Tab thụt lề, đồng cuộn với lớp tô màu.
   ============================================================ */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const KEYWORDS = 'function|return|if|else|for|while|do|switch|case|break|continue|let|const|var|new|class|extends|of|in|typeof|instanceof|true|false|null|undefined|this|import|export|default|try|catch|finally|throw|def|print|elif|lambda|None|True|False|include|int|float|char|double|void|public|private|static|struct|scanf|printf|cout|cin|using|namespace';

  // Gom nhóm: chú thích | chuỗi | từ khóa | số | tên hàm
  const TOKEN_RE = new RegExp(
    '(\\/\\/[^\\n]*|\\/\\*[^]*?\\*\\/|#[^\\n]*)' +          // 1 comment
    '|(\'(?:\\\\.|[^\'\\\\])*\'|"(?:\\\\.|[^"\\\\])*"|`(?:\\\\.|[^`\\\\])*`)' + // 2 string
    '|\\b(' + KEYWORDS + ')\\b' +                              // 3 keyword
    '|\\b(\\d+(?:\\.\\d+)?)\\b' +                              // 4 number
    '|([A-Za-z_$][\\w$]*)(?=\\s*\\()',                         // 5 function
    'g'
  );

  function highlight(code) {
    let out = '', last = 0, m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(code)) !== null) {
      out += esc(code.slice(last, m.index));
      const text = esc(m[0]);
      if (m[1]) out += '<span class="tk-comment">' + text + '</span>';
      else if (m[2]) out += '<span class="tk-string">' + text + '</span>';
      else if (m[3]) out += '<span class="tk-keyword">' + text + '</span>';
      else if (m[4]) out += '<span class="tk-number">' + text + '</span>';
      else if (m[5]) out += '<span class="tk-function">' + text + '</span>';
      last = m.index + m[0].length;
    }
    out += esc(code.slice(last));
    return out;
  }

  const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };

  function mount(el, opts) {
    opts = opts || {};
    el.classList.add('editor');
    el.innerHTML =
      '<div class="editor__gutter"></div>' +
      '<div class="editor__area">' +
        '<pre class="editor__highlight" aria-hidden="true"></pre>' +
        '<textarea class="editor__input" spellcheck="false" aria-label="Vùng viết code"></textarea>' +
      '</div>';
    const gutter = el.querySelector('.editor__gutter');
    const hi = el.querySelector('.editor__highlight');
    const ta = el.querySelector('.editor__input');
    ta.value = opts.value || '';

    function render() {
      const code = ta.value;
      // Giữ đúng số dòng khi code kết thúc bằng newline mà không tạo dòng ảo.
      hi.innerHTML = highlight(code) + (code.endsWith('\n') ? ' ' : '');
      const lines = code.split('\n').length;
      let g = '';
      for (let i = 1; i <= lines; i++) g += i + '\n';
      gutter.textContent = g;
      if (opts.onChange) opts.onChange(code);
    }
    function syncScroll() { hi.scrollTop = ta.scrollTop; hi.scrollLeft = ta.scrollLeft; gutter.scrollTop = ta.scrollTop; }

    ta.addEventListener('input', render);
    ta.addEventListener('scroll', syncScroll);
    ta.addEventListener('keydown', function (e) {
      // Tab: thụt 2 khoảng trắng thay vì rời khỏi ô
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart;
        ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(ta.selectionEnd);
        ta.selectionStart = ta.selectionEnd = s + 2; render(); return;
      }
      // Tự chèn cặp ngoặc/nháy
      if (PAIRS[e.key]) {
        const s = ta.selectionStart, en = ta.selectionEnd;
        const selected = ta.value.slice(s, en);
        e.preventDefault();
        ta.value = ta.value.slice(0, s) + e.key + selected + PAIRS[e.key] + ta.value.slice(en);
        ta.selectionStart = s + 1; ta.selectionEnd = s + 1 + selected.length; render(); return;
      }
      // Enter: tự thụt lề theo dòng trước
      if (e.key === 'Enter') {
        const s = ta.selectionStart;
        const lineStart = ta.value.lastIndexOf('\n', s - 1) + 1;
        const line = ta.value.slice(lineStart, s);
        const indent = (line.match(/^[ \t]*/) || [''])[0];
        const extra = /[{\([]$/.test(line.trim()) ? '  ' : '';
        if (indent || extra) {
          e.preventDefault();
          ta.value = ta.value.slice(0, s) + '\n' + indent + extra + ta.value.slice(ta.selectionEnd);
          ta.selectionStart = ta.selectionEnd = s + 1 + indent.length + extra.length; render();
        }
      }
    });

    render();
    return { getValue: () => ta.value, setValue: (v) => { ta.value = v; render(); }, focus: () => ta.focus(), el };
  }

  global.CSEditor = { highlight, mount };
})(window);
