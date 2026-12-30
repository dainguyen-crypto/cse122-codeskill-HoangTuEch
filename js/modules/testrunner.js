/* ============================================================
   CodeSkill - js/modules/testrunner.js
   PHƯƠNG PHÁP 2: Chạy test từng ca & chạy thử input tùy chỉnh.
   - Với JavaScript: THỰC THI THẬT trong trình duyệt (sandbox new Function),
     gọi hàm solve(input) của sinh viên rồi so sánh kết quả.
   - Với C, C++, Python (và Java): THỰC THI THẬT qua Judge0 API
     (js/modules/judge0.js) bằng runTestsAsync / runCustomAsync.
   - Giữ hàm đồng bộ runTests(...) để tương thích các trang cũ.
   ============================================================ */
(function (global) {
  'use strict';

  // Chuyển input thô thành tham số phù hợp quy ước đề bài (dùng cho JS & chế độ solve() ở Python)
  function parseInput(raw) {
    const lines = String(raw == null ? '' : raw).split('\n').map((l) => l.trim()).filter((l) => l.length);
    if (lines.length === 0) return '';
    if (lines.length === 1) {
      const only = lines[0];
      if (/^-?\d+$/.test(only)) return Number(only);
      if (/^-?\d+( +-?\d+)+$/.test(only)) return only.split(/\s+/).map(Number);
      return only;
    }
    const nums = lines.slice(1).join(' ').split(/\s+/).filter(Boolean).map(Number);
    if (nums.length && nums.every((x) => !isNaN(x))) return nums;
    return lines.join('\n');
  }

  function normalize(v) {
    if (Array.isArray(v)) return v.join(' ');
    if (v === null || v === undefined) return '';
    return String(v).trim();
  }

  // Chuẩn hóa stdout/expected khi so sánh (xử lý CRLF & khoảng trắng cuối dòng)
  function normalizeOutput(v) {
    const str = normalize(v).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    return str
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''))
      .join('\n')
      .trim();
  }

  // Hỗ trợ sinh viên Python viết theo 2 kiểu:
  // 1) Chuẩn stdin/stdout (input() / sys.stdin + print()) -> chạy nguyên bản
  // 2) Viết hàm def solve(input): không có print() -> tự bọc runner gọi solve()
  function preparePythonSource(code) {
    const src = String(code || '');
    const definesSolve = /^\s*def\s+solve\s*\(/m.test(src);
    const printsOutput = /\bprint\s*\(|\bsys\.stdout\b/.test(src);
    if (!definesSolve || printsOutput) return src;

    return src + '\n\n' + [
      '# --- CodeSkill auto-runner cho ham solve(input) ---',
      'import sys as _cs_sys, re as _cs_re',
      'def _cs_parse_input(raw):',
      '    lines = [l.strip() for l in raw.splitlines() if l.strip()]',
      '    if not lines:',
      '        return ""',
      '    if len(lines) == 1:',
      '        only = lines[0]',
      '        if _cs_re.match(r"^-?\\d+$", only):',
      '            return int(only)',
      '        if _cs_re.match(r"^-?\\d+( +-?\\d+)+$", only):',
      '            return [int(x) for x in only.split()]',
      '        return only',
      '    tokens = " ".join(lines[1:]).split()',
      '    try:',
      '        nums = [int(x) for x in tokens]',
      '        if nums:',
      '            return nums',
      '    except ValueError:',
      '        pass',
      '    return "\\n".join(lines)',
      'if __name__ == "__main__":',
      '    _cs_res = solve(_cs_parse_input(_cs_sys.stdin.read()))',
      '    if isinstance(_cs_res, (list, tuple)):',
      '        print(" ".join(str(x) for x in _cs_res))',
      '    elif _cs_res is not None:',
      '        print(_cs_res)'
    ].join('\n') + '\n';
  }

  function prepareSourceForJudge0(code, langSlug) {
    if (langSlug === 'python') return preparePythonSource(code);
    return String(code || '');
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

  // Chạy đồng bộ (giữ tương thích cho JS & các trang cũ)
  function runTests(testCases, code, langSlug) {
    const isJS = !langSlug || langSlug === 'javascript' || langSlug === 'js';
    const mode = isJS ? 'real' : 'simulated';
    const hasCode = code && code.trim().length > 5;

    return testCases.map((tc) => {
      const expected = normalizeOutput(tc.expectedOutput);
      const t0 = performance.now();
      let actual = '', passed = false, message = '';

      if (isJS) {
        try {
          if (!hasCode) throw new Error('Chưa có code để chạy.');
          const input = parseInput(tc.input);
          actual = normalizeOutput(runReal(code, input));
          passed = actual === expected;
          if (!passed) message = 'Kết quả khác với expected.';
        } catch (err) {
          passed = false; actual = ''; message = 'Lỗi thực thi: ' + err.message;
        }
      } else {
        passed = false;
        actual = '';
        message = hasCode
          ? 'Dùng runTestsAsync với Judge0 API để chấm ngôn ngữ ' + langSlug + '.'
          : 'Chưa có code để chạy.';
      }

      return {
        testCase: tc,
        expected,
        actual,
        passed,
        message,
        stderr: '',
        compileOutput: '',
        statusId: passed ? 3 : 4,
        statusLabel: passed ? 'Đạt' : (isJS ? 'Trượt' : 'Chưa chạy qua Judge0'),
        runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
        memoryKb: null,
        mode
      };
    });
  }

  // Chạy code với Input tùy chỉnh (Custom stdin)
  async function runCustomAsync(code, langSlug, stdin) {
    const slug = String(langSlug || 'javascript').toLowerCase();
    const isJS = slug === 'javascript' || slug === 'js';
    const hasCode = code && code.trim().length > 0;

    if (!hasCode) {
      return {
        ok: false,
        actual: '',
        stdout: '',
        stderr: '',
        compileOutput: '',
        message: 'Chưa có code để chạy.',
        statusId: 0,
        statusLabel: 'Code trống',
        runtimeMs: 0,
        memoryKb: null,
        mode: isJS ? 'real' : 'judge0'
      };
    }

    if (isJS) {
      const t0 = performance.now();
      try {
        const parsed = parseInput(stdin);
        const out = normalize(runReal(code, parsed));
        return {
          ok: true,
          actual: out,
          stdout: out,
          stderr: '',
          compileOutput: '',
          message: '',
          statusId: 3,
          statusLabel: 'Thành công (JS trong trình duyệt)',
          runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
          memoryKb: null,
          mode: 'real'
        };
      } catch (err) {
        return {
          ok: false,
          actual: '',
          stdout: '',
          stderr: err.message || String(err),
          compileOutput: '',
          message: 'Lỗi thực thi JavaScript: ' + (err.message || err),
          statusId: 11,
          statusLabel: 'Lỗi thực thi (Runtime Error)',
          runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
          memoryKb: null,
          mode: 'real'
        };
      }
    }

    if (!global.CSJudge0 || !global.CSJudge0.isSupportedLanguage(slug)) {
      return {
        ok: false,
        actual: '',
        stdout: '',
        stderr: '',
        compileOutput: '',
        message: 'Ngôn ngữ "' + slug + '" chưa được hỗ trợ thực thi.',
        statusId: 0,
        statusLabel: 'Không hỗ trợ',
        runtimeMs: 0,
        memoryKb: null,
        mode: 'simulated'
      };
    }

    const sourceCode = prepareSourceForJudge0(code, slug);
    const res = await global.CSJudge0.execute({
      sourceCode,
      languageSlug: slug,
      stdin: stdin == null ? '' : String(stdin)
    });

    if (!res.ok) {
      return {
        ok: false,
        actual: '',
        stdout: '',
        stderr: res.stderr || '',
        compileOutput: res.compileOutput || '',
        message: res.message || res.statusLabelVi,
        statusId: res.statusId,
        statusLabel: res.statusLabelVi,
        runtimeMs: res.runtimeMs,
        memoryKb: res.memoryKb,
        mode: 'judge0'
      };
    }

    const isSuccess = res.statusId === 3;
    let detailMsg = '';
    if (res.statusId === 6) detailMsg = 'Lỗi biên dịch ' + slug.toUpperCase() + '.';
    else if (res.statusId === 5) detailMsg = 'Chương trình chạy quá thời gian cho phép (TLE).';
    else if (res.statusId >= 7) detailMsg = res.statusLabelVi + (res.message ? ': ' + res.message : '');

    return {
      ok: isSuccess,
      actual: normalizeOutput(res.stdout),
      stdout: res.stdout,
      stderr: res.stderr,
      compileOutput: res.compileOutput,
      message: detailMsg,
      statusId: res.statusId,
      statusLabel: res.statusLabelVi,
      runtimeMs: res.runtimeMs,
      memoryKb: res.memoryKb,
      mode: 'judge0',
      engineName: res.engineName || 'Judge0 API',
      languageId: res.languageId,
      provider: res.provider
    };
  }

  // Chạy toàn bộ test-case bất đồng bộ (hỗ trợ JS local + C, C++, Python qua Judge0 API)
  async function runTestsAsync(testCases, code, langSlug, opts) {
    opts = opts || {};
    const slug = String(langSlug || 'javascript').toLowerCase();
    const isJS = slug === 'javascript' || slug === 'js';
    const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;

    if (isJS || !global.CSJudge0 || !global.CSJudge0.isSupportedLanguage(slug)) {
      const results = runTests(testCases, code, slug);
      if (onProgress) results.forEach((r, idx) => onProgress(idx + 1, results.length, r));
      return results;
    }

    const hasCode = code && code.trim().length > 0;
    if (!hasCode) {
      return testCases.map((tc, idx) => {
        const row = {
          testCase: tc,
          expected: normalizeOutput(tc.expectedOutput),
          actual: '',
          passed: false,
          message: 'Chưa có code để chạy.',
          stderr: '',
          compileOutput: '',
          statusId: 0,
          statusLabel: 'Code trống',
          runtimeMs: 0,
          memoryKb: null,
          mode: 'judge0'
        };
        if (onProgress) onProgress(idx + 1, testCases.length, row);
        return row;
      });
    }

    const sourceCode = prepareSourceForJudge0(code, slug);
    const results = [];
    let abortReason = null; // dùng khi gặp Compilation Error hoặc lỗi kết nối API

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const expected = normalizeOutput(tc.expectedOutput);

      if (abortReason) {
        const skippedRow = {
          testCase: tc,
          expected,
          actual: '',
          passed: false,
          message: abortReason.message,
          stderr: abortReason.stderr || '',
          compileOutput: abortReason.compileOutput || '',
          statusId: abortReason.statusId,
          statusLabel: abortReason.statusLabel,
          runtimeMs: 0,
          memoryKb: null,
          mode: 'judge0'
        };
        results.push(skippedRow);
        if (onProgress) onProgress(i + 1, testCases.length, skippedRow);
        continue;
      }

      const res = await global.CSJudge0.execute({
        sourceCode,
        languageSlug: slug,
        stdin: tc.input == null ? '' : String(tc.input)
      });

      let row;
      if (!res.ok) {
        row = {
          testCase: tc,
          expected,
          actual: '',
          passed: false,
          message: res.message || res.statusLabelVi,
          stderr: res.stderr || '',
          compileOutput: res.compileOutput || '',
          statusId: res.statusId,
          statusLabel: res.statusLabelVi,
          runtimeMs: res.runtimeMs,
          memoryKb: res.memoryKb,
          mode: 'judge0',
          engineName: res.engineName || 'Judge0 API'
        };
        // Lỗi kết nối / API Key / Rate limit -> dừng gọi lặp các ca còn lại
        abortReason = row;
      } else if (res.statusId === 6) {
        row = {
          testCase: tc,
          expected,
          actual: '',
          passed: false,
          message: 'Lỗi biên dịch (Compilation Error). Kiểm tra chi tiết trình biên dịch bên dưới.',
          stderr: res.stderr || '',
          compileOutput: res.compileOutput || res.message || '',
          statusId: 6,
          statusLabel: res.statusLabelVi,
          runtimeMs: res.runtimeMs,
          memoryKb: res.memoryKb,
          mode: 'judge0',
          engineName: res.engineName || 'Judge0 API'
        };
        // Lỗi biên dịch xảy ra chung cho toàn bộ bài -> không cần biên dịch lại các test còn lại
        abortReason = row;
      } else if (res.statusId === 5) {
        row = {
          testCase: tc,
          expected,
          actual: normalizeOutput(res.stdout),
          passed: false,
          message: 'Quá thời gian thực thi (Time Limit Exceeded).',
          stderr: res.stderr || '',
          compileOutput: res.compileOutput || '',
          statusId: 5,
          statusLabel: res.statusLabelVi,
          runtimeMs: res.runtimeMs,
          memoryKb: res.memoryKb,
          mode: 'judge0',
          engineName: res.engineName || 'Judge0 API'
        };
      } else if (res.statusId >= 7) {
        row = {
          testCase: tc,
          expected,
          actual: normalizeOutput(res.stdout),
          passed: false,
          message: res.statusLabelVi + (res.stderr ? ' — ' + res.stderr.trim().split('\n')[0] : ''),
          stderr: res.stderr || '',
          compileOutput: res.compileOutput || '',
          statusId: res.statusId,
          statusLabel: res.statusLabelVi,
          runtimeMs: res.runtimeMs,
          memoryKb: res.memoryKb,
          mode: 'judge0',
          engineName: res.engineName || 'Judge0 API'
        };
      } else {
        const actual = normalizeOutput(res.stdout);
        const passed = actual === expected;
        row = {
          testCase: tc,
          expected,
          actual,
          passed,
          message: passed ? '' : 'Kết quả khác với expected.',
          stderr: res.stderr || '',
          compileOutput: res.compileOutput || '',
          statusId: passed ? 3 : 4,
          statusLabel: passed ? 'Đạt (Accepted)' : 'Sai kết quả (Wrong Answer)',
          runtimeMs: res.runtimeMs,
          memoryKb: res.memoryKb,
          mode: 'judge0',
          engineName: res.engineName || 'Judge0 API'
        };
      }

      results.push(row);
      if (onProgress) onProgress(i + 1, testCases.length, row);
    }

    return results;
  }

  global.CSTestRunner = {
    runTests,
    runTestsAsync,
    runCustomAsync,
    parseInput,
    normalize,
    normalizeOutput,
    preparePythonSource
  };
})(window);
