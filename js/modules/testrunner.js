/* ============================================================
   CodeSkill - js/modules/testrunner.js
   PHƯƠNG PHÁP 2: Chạy test từng ca.
   - Với JavaScript: THỰC THI THẬT trong trình duyệt (sandbox new Function),
     gọi hàm solve(input) của sinh viên rồi so sánh kết quả.
   - Với ngôn ngữ khác (C/C++/Python/Java): KHÔNG có máy thực thi trong
     trình duyệt nên trả về KẾT QUẢ MÔ PHỎNG và gắn cờ mode='simulated'.
   => Luôn trung thực: UI phải hiển thị nhãn "mô phỏng" khi mode='simulated'.
   ============================================================ */
(function (global) {
  'use strict';

  // Chuyển input thô thành tham số phù hợp quy ước đề bài
  function parseInput(raw) {
    const lines = String(raw == null ? '' : raw).split('\n').map((l) => l.trim()).filter((l) => l.length);
    if (lines.length === 0) return '';
    if (lines.length === 1) {
      const only = lines[0];
      if (/^-?\d+$/.test(only)) return Number(only);
      // dãy số trên 1 dòng
      if (/^-?\d+( +-?\d+)+$/.test(only)) return only.split(/\s+/).map(Number);
      return only;
    }
    // nhiều dòng: dòng đầu là n, phần còn lại là dãy số
    const nums = lines.slice(1).join(' ').split(/\s+/).filter(Boolean).map(Number);
    if (nums.length && nums.every((x) => !isNaN(x))) return nums;
    return lines.join('\n');
  }

  function normalize(v) {
    if (Array.isArray(v)) return v.join(' ');
    if (v === null || v === undefined) return '';
    return String(v).trim();
  }

  // Thực thi thật code JavaScript: yêu cầu định nghĩa hàm solve(input)
  function runReal(code, input) {
    const wrapped = new Function('input',
      '"use strict";\n' + code +
      '\n;if (typeof solve === "function") return solve(input);' +
      '\n;if (typeof main === "function") return main(input);' +
      '\n;throw new Error("Không tìm thấy hàm solve(input) trong code.");'
    );
    return wrapped(input);
  }

  // Chạy toàn bộ test-case của một bài
  function runTests(testCases, code, langSlug) {
    const isJS = !langSlug || langSlug === 'javascript' || langSlug === 'js';
    const mode = isJS ? 'real' : 'simulated';
    const hasCode = code && code.trim().length > 5;

    return testCases.map((tc) => {
      const expected = normalize(tc.expectedOutput);
      const t0 = performance.now();
      let actual = '', passed = false, message = '';

      if (isJS) {
        try {
          if (!hasCode) throw new Error('Chưa có code để chạy.');
          const input = parseInput(tc.input);
          actual = normalize(runReal(code, input));
          passed = actual === expected;
          if (!passed) message = 'Kết quả khác với expected.';
        } catch (err) {
          passed = false; actual = ''; message = 'Lỗi thực thi: ' + err.message;
        }
      } else {
        // Không thể chấm đúng ngôn ngữ ngoài JS nếu chưa biên dịch thực tế.
        passed = false;
        actual = '';
        message = hasCode
          ? 'Không thể chấm tự động ' + langSlug + ' trong trình duyệt.'
          : 'Chưa có code để chạy.';
      }

      return {
        testCase: tc, expected, actual, passed, message,
        runtimeMs: Math.max(1, Math.round(performance.now() - t0)), mode
      };
    });
  }

  global.CSTestRunner = { runTests, parseInput, normalize };
})(window);
