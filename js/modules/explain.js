/* ============================================================
   CodeSkill - js/modules/explain.js
   PHƯƠNG PHÁP 3: Giải thích từng dòng code (tiếng Việt).
   PHƯƠNG PHÁP 4: Mô phỏng luồng thực thi (Tracing) - chạy từng bước,
   quan sát biến thay đổi. Trace thực hiện bằng cách "gài" lệnh ghi
   nhận trạng thái biến sau mỗi dòng rồi thực thi thật code JavaScript.
   ============================================================ */
(function (global) {
  'use strict';

  const RESERVED = 'if else for while return function const let var new class of in do switch case break continue typeof'.split(' ');

  /* ---------- Phương pháp 3: giải thích từng dòng ---------- */
  function explain(code) {
    return code.split('\n').map((line, idx) => {
      const t = line.trim();
      let text = '';
      if (!t) text = 'Dòng trống - phân tách các khối lệnh cho dễ đọc.';
      else if (/^#(?:include|define|ifdef|ifndef|endif|pragma)\b/.test(t)) text = 'Chỉ thị tiền xử lý: nạp thư viện chuẩn hoặc định nghĩa hằng trước khi biên dịch.';
      else if (/^using\s+namespace\b/.test(t)) text = 'Sử dụng không gian tên chuẩn (std) để viết ngắn gọn cin, cout, vector, string.';
      else if (/^(\/\/|#|\/\*)/.test(t)) text = 'Chú thích: ghi chú của lập trình viên, không được thực thi.';
      else if (/^int\s+main\s*\(/.test(t)) text = 'Hàm main(): điểm bắt đầu thực thi của chương trình C/C++.';
      else if (/\b(function|def)\b/.test(t) || /^(?:bool|void|int|long\s+long|double|string)\s+[A-Za-z_]\w*\s*\([^;]*\)\s*\{?$/.test(t)) text = 'Khai báo hàm. Hàm gói gọn thuật toán, nhận tham số đầu vào và trả về kết quả.';
      else if (/\b(elif|else\s+if)\b/.test(t)) text = 'Nhánh kiểm tra điều kiện thay thế khi các điều kiện if phía trên sai.';
      else if (/\bfor\b/.test(t)) text = 'Vòng lặp for: lặp lại khối lệnh với biến chạy (khởi tạo → điều kiện → bước nhảy).';
      else if (/\bwhile\b/.test(t)) text = 'Vòng lặp while: lặp khi điều kiện còn đúng, dừng khi điều kiện sai.';
      else if (/\bif\b/.test(t)) text = 'Rẽ nhánh if: chỉ thực thi khối lệnh khi điều kiện đúng.';
      else if (/\belse\b/.test(t)) text = 'Nhánh else: thực thi khi điều kiện if trước đó sai.';
      else if (/\bbreak\b/.test(t)) text = 'Lệnh break: thoát ngay khỏi vòng lặp hiện tại khi đã đạt điều kiện dừng.';
      else if (/\bcontinue\b/.test(t)) text = 'Lệnh continue: bỏ qua phần còn lại của vòng lặp hiện tại và sang lượt kế tiếp.';
      else if (/\breturn\b/.test(t)) text = 'Trả về kết quả của hàm và kết thúc hàm.';
      else if (/\b(cin\s*>>|scanf\s*\(|input\s*\()/.test(t)) text = 'Đọc dữ liệu đầu vào từ bàn phím (stdin) và lưu vào biến.';
      else if (/\b(cout\s*<<|printf\s*\(|print\s*\()/.test(t)) text = 'In kết quả tính toán ra màn hình (stdout).';
      else if (/\bswap\s*\(/.test(t)) text = 'Hoán đổi giá trị của hai phần tử.';
      else if (/\b(let|const|var|vector\s*<|int|long\s+long|double|float|char|bool|string)\b/.test(t)) text = 'Khai báo biến hoặc mảng để lưu trữ giá trị trung gian.';
      else if (/\.push\(|push_back\(|\.append\(/.test(t)) text = 'Thêm một phần tử vào cuối mảng / danh sách.';
      else if (/[+\-*/]?=[^=]/.test(t)) text = 'Phép gán / cập nhật giá trị của biến.';
      else if (/[+\-*/%]=|\+\+|--/.test(t)) text = 'Cập nhật biến (tăng/giảm) trong vòng lặp.';
      else if (/^[)\]]+;?$/.test(t)) text = 'Đóng lời gọi hàm hoặc câu lệnh viết nhiều dòng - dòng này không tính toán gì.';
      else if (/^\}[)\]]+;?$/.test(t)) text = 'Đóng khối lệnh và lời gọi hàm mở phía trên - dòng này không tính toán gì.';
      else if (/^\}/.test(t)) text = 'Đóng khối lệnh: dấu } kết thúc thân hàm, vòng lặp hoặc nhánh if mở ở dòng trên.';
      else text = 'Câu lệnh được thực thi tại bước này.';
      return { no: idx + 1, code: line, text };
    });
  }

  /* ---------- Phương pháp 4: Tracing ---------- */
  function collectVars(code) {
    const names = new Set();
    let m;
    const decl = /(?:var|let|const)\s+([A-Za-z_$][\w$]*)/g;
    while ((m = decl.exec(code))) names.add(m[1]);
    const forInit = /for\s*\(\s*(?:var|let|const)?\s*([A-Za-z_$][\w$]*)/g;
    while ((m = forInit.exec(code))) names.add(m[1]);
    const params = /function\s*[\w$]*\s*\(([^)]*)\)/g;
    while ((m = params.exec(code))) m[1].split(',').forEach((p) => { const n = p.trim(); if (n) names.add(n); });
    return Array.from(names).filter((n) => RESERVED.indexOf(n) === -1);
  }

  // Ngưỡng an toàn cho tracing: code tham chiếu được chạy THẬT trong trình duyệt
  // nên phải có trần thời gian, nếu không một vòng lặp dài sẽ treo cả tab.
  var MAX_STEPS = 400;
  var TIME_BUDGET_MS = 400;
  var ABORT = { abort: true };

  // Chạy từng bước, trả về {steps, vars, finalResult, error, truncated, timedOut, ms}
  function trace(code, input, opts) {
    opts = opts || {};
    var limit = opts.maxSteps || MAX_STEPS;
    var budget = opts.budgetMs == null ? TIME_BUDGET_MS : opts.budgetMs;
    const vars = collectVars(code);
    const snap = '({' + vars.map((v) => JSON.stringify(v) + ':' + v).join(',') + '})';
    // Đổi let/const -> var để tránh lỗi TDZ khi đọc biến ở dòng trước khai báo
    const lines = code.replace(/\b(let|const)\b/g, 'var').split('\n');
    let instrumented = '';
    lines.forEach((ln, idx) => {
      instrumented += ln + '\n';
      // Chỉ ném lại cờ vượt ngân sách; lỗi khi đọc biến vẫn được bỏ qua như trước.
      if (ln.trim().length) instrumented += 'try{__trace(' + idx + ',' + snap + ')}catch(e){if(e===__ABORT)throw e}\n';
    });
    const steps = [];
    var truncated = false;
    var timedOut = false;
    var calls = 0;
    var start = Date.now();
    const fn = new Function('input', '__trace', '__ABORT',
      instrumented + '\n;if(typeof solve==="function") return solve(input);');
    let finalResult, error = null;
    try {
      finalResult = fn(input, function (line, snapshot) {
        if (steps.length < limit) steps.push({ line: line + 1, vars: Object.assign({}, snapshot) });
        else truncated = true;
        // Kiểm tra đồng hồ mỗi 1024 lời gọi để không làm chậm vòng lặp của người dùng.
        if ((++calls & 1023) === 0 && Date.now() - start > budget) { timedOut = true; throw ABORT; }
      }, ABORT);
    } catch (e) {
      if (e !== ABORT) error = e.message;
    }
    return { steps: steps, vars: vars, finalResult: finalResult, error: error, truncated: truncated, timedOut: timedOut, ms: Date.now() - start };
  }

  global.CSExplain = { explain, trace, collectVars };
})(window);
