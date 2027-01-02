/* ============================================================
   CodeSkill - js/modules/explain.js
   PHƯƠNG PHÁP 3: Giải thích từng dòng code (tiếng Việt) cho C++, C, Python, JS.
   PHƯƠNG PHÁP 4: Mô phỏng luồng thực thi (Tracing) từng bước cho cả
   4 ngôn ngữ (C++, Python 3, C, JavaScript) chạy trực tiếp trên trình duyệt,
   không cần backend, giữ nguyên ánh xạ số dòng gốc và theo dõi biến + stdout.
   ============================================================ */
(function (global) {
  'use strict';

  const RESERVED = (
    'if else elif for while return function def const let var new class of in do switch case break continue typeof ' +
    'true false True False None null undefined void int long short float double char bool string vector auto std cin cout ' +
    'endl printf scanf main using namespace include define swap abs strlen sizeof struct typedef static public private ' +
    'and or not is range len input print list map str join'
  ).split(' ');

  /* ---------- Phương pháp 3: giải thích từng dòng ---------- */
  function explain(code) {
    return String(code || '').split('\n').map((line, idx) => {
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

  /* ---------- Hỗ trợ gom biến & clone snapshot ---------- */
  function collectVars(code) {
    const names = new Set();
    let m;
    const decl = /(?:var|let|const)\s+([A-Za-z_$][\w$]*)/g;
    while ((m = decl.exec(code))) names.add(m[1]);
    const forInit = /for\s*\(\s*(?:var|let|const)?\s*([A-Za-z_$][\w$]*)/g;
    while ((m = forInit.exec(code))) names.add(m[1]);
    const params = /function\s*[\w$]*\s*\(([^)]*)\)/g;
    while ((m = params.exec(code))) m[1].split(',').forEach((p) => { const n = p.trim(); if (n) names.add(n); });
    return Array.from(names).filter((n) => RESERVED.indexOf(n) === -1 && n !== '_' && !n.startsWith('__'));
  }

  function cloneVal(v) {
    if (Array.isArray(v)) return v.map(cloneVal);
    if (v && typeof v === 'object') {
      var out = {};
      Object.keys(v).forEach(function (k) { out[k] = cloneVal(v[k]); });
      return out;
    }
    return v;
  }

  function buildSnapExpr(vars) {
    var parts = ['(function(){var __s={};'];
    vars.forEach(function (v) {
      parts.push('try{if(typeof ' + v + '!=="undefined")__s[' + JSON.stringify(v) + ']=' + v + ';}catch(_){}');
    });
    parts.push('return __s;})()');
    return parts.join('');
  }

  function makeTraceStmt(lineIdx, snapExpr) {
    return 'try{__trace(' + lineIdx + ',' + snapExpr + ')}catch(__e){if(__e===__ABORT)throw __e}';
  }

  // Ngưỡng an toàn cho tracing
  var MAX_STEPS = 400;
  var TIME_BUDGET_MS = 400;
  var ABORT = { abort: true };

  /* ---------- Phương pháp 4a: Trace JavaScript gốc ---------- */
  function trace(code, input, opts) {
    opts = opts || {};
    var limit = opts.maxSteps || MAX_STEPS;
    var budget = opts.budgetMs == null ? TIME_BUDGET_MS : opts.budgetMs;
    const vars = collectVars(code);
    const snap = buildSnapExpr(vars);
    const lines = String(code || '').replace(/\b(let|const)\b/g, 'var').split('\n');
    const entries = lines.map(function (ln, idx) { return { origIdx: idx, js: ln }; });
    let instrumented = instrumentLinesWithMap(entries, snap);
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
        if (steps.length < limit) steps.push({ line: line + 1, vars: cloneVal(snapshot), stdout: '' });
        else truncated = true;
        if ((++calls & 1023) === 0 && Date.now() - start > budget) { timedOut = true; throw ABORT; }
      }, ABORT);
    } catch (e) {
      if (e !== ABORT) error = e.message;
    }
    return { steps: steps, vars: vars, finalResult: finalResult, stdout: '', error: error, truncated: truncated, timedOut: timedOut, ms: Date.now() - start, lang: 'javascript' };
  }

  /* ---------- Runtime stdin/stdout dùng chung cho C++ / C / Python ---------- */
  function createIoRuntime(rawInput) {
    var text = String(rawInput == null ? '' : rawInput).replace(/\r\n/g, '\n');
    var lines = text.split('\n');
    var lineIdx = 0;
    var tokens = text.trim() ? text.trim().split(/\s+/) : [];
    var tokIdx = 0;
    var out = [];

    return {
      hasTok: function () { return tokIdx < tokens.length; },
      readNum: function () {
        if (tokIdx >= tokens.length) return NaN;
        return Number(tokens[tokIdx++]);
      },
      readStr: function () {
        if (tokIdx >= tokens.length) return '';
        return String(tokens[tokIdx++]);
      },
      readLine: function () {
        if (lineIdx >= lines.length) return '';
        return lines[lineIdx++];
      },
      write: function (v) {
        if (v === undefined || v === null) return;
        out.push(String(v));
      },
      printf: function (fmt) {
        var args = Array.prototype.slice.call(arguments, 1);
        var ai = 0;
        var res = String(fmt).replace(/%(?:lld|ld|d|i|u|f|lf|s|c|%)/g, function (spec) {
          if (spec === '%%') return '%';
          var val = args[ai++];
          if (spec === '%s') return String(val == null ? '' : val);
          if (spec === '%c') return typeof val === 'number' ? String.fromCharCode(val) : String(val || '');
          return String(val == null ? 0 : val);
        });
        out.push(res);
      },
      pyPrint: function () {
        var parts = Array.prototype.slice.call(arguments).map(function (a) {
          if (a === true) return 'True';
          if (a === false) return 'False';
          if (a === null || a === undefined) return 'None';
          return String(a);
        });
        out.push(parts.join(' ') + '\n');
      },
      getStdout: function () { return out.join(''); }
    };
  }

  /* ---------- Hỗ trợ tách toán tử ngoài ngoặc & chuỗi ---------- */
  function splitTopLevel(expr, delim) {
    var parts = [], cur = '', depth = 0, quote = null;
    for (var i = 0; i < expr.length; i++) {
      var ch = expr[i];
      if (quote) {
        cur += ch;
        if (ch === '\\' && i + 1 < expr.length) { cur += expr[++i]; continue; }
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (ch === '(' || ch === '[' || ch === '{') { depth++; cur += ch; continue; }
      if (ch === ')' || ch === ']' || ch === '}') { depth = Math.max(0, depth - 1); cur += ch; continue; }
      if (depth === 0 && expr.slice(i, i + delim.length) === delim) {
        parts.push(cur.trim());
        cur = '';
        i += delim.length - 1;
        continue;
      }
      cur += ch;
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts;
  }

  /* ---------- Chuyển đổi C++ / C cơ bản → JS giữ đúng dòng gốc ---------- */
  function convertCLikeLine(line, stringVars, isC) {
    var s = line.trim();
    if (!s || /^#/.test(s) || /^using\s+namespace\b/.test(s) || /^\/\//.test(s)) return '';

    // 1. Hàm: int main(), int main(void), bool isPrime(long long n), long long gcd(long long a, long long b)
    var fnMatch = s.match(/^(?:unsigned\s+|signed\s+)?(?:long\s+long|int|bool|void|double|float|string)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(\{?)$/);
    if (fnMatch) {
      var fname = fnMatch[1];
      var rawParams = fnMatch[2].trim();
      var params = (!rawParams || rawParams === 'void')
        ? ''
        : rawParams.split(',').map(function (p) {
            var toks = p.replace(/[&*]/g, ' ').trim().split(/\s+/);
            return toks[toks.length - 1];
          }).join(', ');
      return 'function ' + fname + '(' + params + ') ' + (fnMatch[3] || '{');
    }

    // 2. vector<T> a(n); hoặc vector<T> a;
    s = s.replace(/\bvector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*\(([^)]+)\)\s*;/g, 'var $1 = new Array($2).fill(0);');
    s = s.replace(/\bvector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g, 'var $1 = [];');

    // 3. C mảng tĩnh: char s[1005]; | long long a[1005]; | int a[1005];
    s = s.replace(/\bchar\s+([A-Za-z_]\w*)\s*\[\s*\d+\s*\]\s*;/g, function (_, name) {
      stringVars.add(name);
      return 'var ' + name + ' = "";';
    });
    s = s.replace(/\b(?:long\s+long|int|double|float)\s+([A-Za-z_]\w*)\s*\[\s*\d+\s*\]\s*;/g, 'var $1 = [];');

    // 4. Ghi nhận biến kiểu string
    var strDecl = s.match(/^\bstring\s+([^;]+);$/);
    if (strDecl) {
      strDecl[1].split(',').forEach(function (part) {
        var nm = part.split('=')[0].trim();
        if (/^[A-Za-z_]\w*$/.test(nm)) stringVars.add(nm);
      });
    }

    // 5. Ép kiểu & phương thức chuỗi C/C++
    s = s.replace(/\(\s*(?:int|long\s+long|long|double)\s*\)\s*/g, '');
    s = s.replace(/\bstrlen\s*\(\s*([^)]+)\s*\)/g, '($1).length');
    s = s.replace(/\.size\(\)/g, '.length');
    s = s.replace(/\.push_back\(/g, '.push(');

    // 6. swap(lhs, rhs);
    s = s.replace(/\bswap\s*\(([^,]+),\s*([^)]+)\)\s*;/g, '{ var __sw = $1; $1 = $2; $2 = __sw; }');

    // 7. Chia nguyên /= trong C/C++
    s = s.replace(/([A-Za-z_]\w*(?:\[[^\]]+\])?)\s*\/=\s*([^;]+);/g, '$1 = Math.trunc(($1) / ($2));');

    // 8. cin >> v1 >> v2 ...
    s = s.replace(/\bcin\s*>>\s*([A-Za-z_][\w\[\]\s>]*)/g, function (_, rest) {
      var targets = rest.split('>>').map(function (t) { return t.trim(); }).filter(Boolean);
      var exprs = targets.map(function (tg) {
        var base = tg.replace(/\[.*$/, '');
        var reader = stringVars.has(base) ? '__io.readStr()' : '__io.readNum()';
        return '(__io.hasTok() ? ((' + tg + ' = ' + reader + '), true) : false)';
      });
      return '(' + exprs.join(' && ') + ')';
    });

    // 9. scanf("...", &v1, &v2)
    if (isC && /\bscanf\s*\(/.test(s)) {
      s = s.replace(/\bscanf\s*\(\s*"([^"]*)"\s*,\s*([^)]+)\)/g, function (_, fmt, argStr) {
        var specs = fmt.match(/%\d*(?:lld|ld|d|i|u|lf|f|s|c)/g) || [];
        var args = splitTopLevel(argStr, ',');
        var steps = args.map(function (a, idx) {
          var target = a.replace(/^&\s*/, '').trim();
          var sp = specs[idx] || '%d';
          var isStr = /s$/.test(sp) || stringVars.has(target);
          var reader = isStr ? '__io.readStr()' : '__io.readNum()';
          return 'if(__io.hasTok()){' + target + '=' + reader + ';__sc++;}';
        });
        return '(function(){var __sc=0;' + steps.join('') + 'return __sc;})()';
      });
    }

    // 10. cout << ... ; (hỗ trợ cả nằm sau if (...) hoặc else)
    s = s.replace(/\bcout\s*<<\s*([^;]+);/g, function (_, rhs) {
      var parts = splitTopLevel(rhs, '<<').map(function (p) {
        return p === 'endl' ? '"\\n"' : p;
      });
      return '{ ' + parts.map(function (p) { return '__io.write(' + p + ');'; }).join(' ') + ' }';
    });

    // 11. printf(...)
    if (isC) {
      s = s.replace(/\bprintf\s*\(/g, '__io.printf(');
    }

    // 12. Khai báo biến kiểu C/C++ trong for (...) và câu lệnh thường
    s = s.replace(/\bfor\s*\(\s*(?:unsigned\s+|signed\s+)?(?:long\s+long|int|long|short|double|float|char|bool|auto)\s+/g, 'for (var ');
    s = s.replace(/^(?:unsigned\s+|signed\s+)?(?:long\s+long|int|long|short|double|float|char|bool|string|auto)\s+/, 'var ');

    // 13. Chuyển các khai báo string chưa gán thành "" thay vì undefined
    if (/^var\s+/.test(s)) {
      stringVars.forEach(function (sv) {
        var re = new RegExp('^var\\s+' + sv + '\\s*;$');
        if (re.test(s)) s = 'var ' + sv + ' = "";';
      });
    }

    return s;
  }

  function instrumentLinesWithMap(entries, snapExpr) {
    // entries: [{ origIdx, js }]
    var out = [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var t = e.js.trim();
      var next = '';
      for (var j = i + 1; j < entries.length; j++) {
        if (entries[j].js.trim()) { next = entries[j].js.trim(); break; }
      }
      if (!t) continue;
      var tr = makeTraceStmt(e.origIdx, snapExpr);

      if (/^function\b/.test(t)) {
        out.push(t);
        continue;
      }
      // return ...; -> trace trước khi return
      if (/^return\b/.test(t)) {
        out.push(tr + ' ' + t);
        continue;
      }
      // Khối mở { cuối dòng (if/else/for/while)
      if (/\{\s*$/.test(t)) {
        out.push(t);
        out.push(tr);
        continue;
      }
      // Chỉ đóng } -> không gắn trace ngay sau } nếu dòng tiếp là else
      if (/^\}\s*;?$/.test(t)) {
        out.push(t);
        continue;
      }
      // Một dòng: for (...) stmt;  hoặc  while (...) stmt;
      var loopOneLine = t.match(/^((?:for|while)\s*\((?:[^()]+|\([^()]*\))*\))\s*(.+)$/);
      if (loopOneLine && !/^\{/.test(loopOneLine[2])) {
        var body = loopOneLine[2];
        if (/^return\b/.test(body)) out.push(loopOneLine[1] + ' { ' + tr + ' ' + body + ' }');
        else out.push(loopOneLine[1] + ' { ' + body + ' ' + tr + ' }');
        continue;
      }
      // Một dòng: if (...) stmt;  hoặc  else if (...) stmt;  hoặc  else stmt;
      var ifOneLine = t.match(/^((?:\}?\s*else\s+if|if)\s*\((?:[^()]+|\([^()]*\))*\)|\}?\s*else)\s+(.+)$/);
      if (ifOneLine && !/^\{/.test(ifOneLine[2])) {
        var b2 = ifOneLine[2];
        if (/^return\b/.test(b2)) out.push(ifOneLine[1] + ' { ' + tr + ' ' + b2 + ' }');
        else out.push(ifOneLine[1] + ' { ' + b2 + ' ' + tr + ' }');
        continue;
      }
      // Câu lệnh thường
      if (/^else\b/.test(next)) {
        out.push(t);
      } else {
        out.push(t + ' ' + tr);
      }
    }
    return out.join('\n');
  }

  function traceCLike(code, rawInput, lang, opts) {
    opts = opts || {};
    var limit = opts.maxSteps || MAX_STEPS;
    var budget = opts.budgetMs == null ? TIME_BUDGET_MS : opts.budgetMs;
    var isC = lang === 'c';
    var rawLines = String(code || '').split('\n');
    var stringVars = new Set();
    var entries = rawLines.map(function (ln, idx) {
      return { origIdx: idx, js: convertCLikeLine(ln, stringVars, isC) };
    });
    var joinedJs = entries.map(function (e) { return e.js; }).join('\n');
    var vars = collectVars(joinedJs);
    var snap = buildSnapExpr(vars);
    var instrumented = instrumentLinesWithMap(entries, snap);

    var io = createIoRuntime(rawInput);
    var steps = [];
    var truncated = false, timedOut = false, calls = 0, error = null;
    var start = Date.now();
    try {
      var fn = new Function('__io', '__trace', '__ABORT',
        instrumented + '\n;if(typeof main==="function") main();');
      fn(io, function (line, snapshot) {
        if (steps.length < limit) steps.push({ line: line + 1, vars: cloneVal(snapshot), stdout: io.getStdout() });
        else truncated = true;
        if ((++calls & 1023) === 0 && Date.now() - start > budget) { timedOut = true; throw ABORT; }
      }, ABORT);
    } catch (e) {
      if (e !== ABORT) error = e.message;
    }
    var finalStdout = io.getStdout().trim();
    return {
      steps: steps,
      vars: vars,
      finalResult: finalStdout,
      stdout: finalStdout,
      error: error,
      truncated: truncated,
      timedOut: timedOut,
      ms: Date.now() - start,
      lang: lang
    };
  }

  /* ---------- Chuyển đổi Python 3 cơ bản → JS giữ đúng dòng gốc ---------- */
  function convertPyExpr(expr) {
    var e = expr.trim();
    // Ternary Python: A if COND else B (xử lý khi không nằm đầu dòng if)
    var tern = e.match(/^(.+?)\s+if\s+(.+?)\s+else\s+(.+)$/);
    if (tern) {
      return '((' + convertPyExpr(tern[2]) + ') ? (' + convertPyExpr(tern[1]) + ') : (' + convertPyExpr(tern[3]) + '))';
    }
    // Slice idioms phổ biến (cả trên biến lẫn biểu thức có dấu ngoặc)
    e = e.replace(/([A-Za-z_]\w*)\[::-1\]/g, '__pyRev($1)');
    e = e.replace(/([A-Za-z_]\w*|\))\[:([^\]]+)\]/g, '$1.slice(0, $2)');
    e = e.replace(/([A-Za-z_]\w*|\))\[([^\]:]+):\]/g, '$1.slice($2)');
    // input().strip() / input().split() / input()
    e = e.replace(/\binput\s*\(\s*\)\.strip\s*\(\s*\)/g, '__io.readLine().trim()');
    e = e.replace(/\binput\s*\(\s*\)\.split\s*\(\s*\)/g, '__pySplit(__io.readLine())');
    e = e.replace(/\binput\s*\(\s*\)/g, '__io.readLine()');
    // map(fn, iter) & list(x) — giữ cân bằng ngoặc 1-1
    e = e.replace(/\bmap\s*\(/g, '__pyMap(');
    // Chuỗi.join(expr) -> __pyJoin("...", expr) (hỗ trợ lồng ngoặc tùy ý)
    e = e.replace(/((?:"[^"]*"|'[^']*'))\.join\s*\(/g, '__pyJoin($1, ');
    e = e.replace(/\blist\s*\(/g, 'Array.from(');
    // Built-ins
    e = e.replace(/\babs\s*\(/g, 'Math.abs(');
    e = e.replace(/\blen\s*\(([^)]+)\)/g, '($1).length');
    // Toán tử logic & hằng Python
    e = e.replace(/\bis\s+not\s+None\b/g, '!== null');
    e = e.replace(/\bis\s+None\b/g, '=== null');
    e = e.replace(/\bTrue\b/g, 'true');
    e = e.replace(/\bFalse\b/g, 'false');
    e = e.replace(/\bNone\b/g, 'null');
    e = e.replace(/\band\b/g, '&&');
    e = e.replace(/\bor\b/g, '||');
    e = e.replace(/\bnot\s+/g, '!');
    // Chia nguyên //
    e = e.replace(/([A-Za-z_]\w*|\([^)]+\)|\d+)\s*\/\/\s*([A-Za-z_]\w*|\([^)]+\)|\d+)/g, 'Math.floor(($1) / ($2))');
    return e;
  }

  function tracePython(code, rawInput, opts) {
    opts = opts || {};
    var limit = opts.maxSteps || MAX_STEPS;
    var budget = opts.budgetMs == null ? TIME_BUDGET_MS : opts.budgetMs;
    var rawLines = String(code || '').split('\n');

    // Thu thập tất cả biến được gán trong code Python
    var varSet = new Set();
    var funcParams = new Set();
    rawLines.forEach(function (ln) {
      var t = ln.trim();
      if (!t || t.startsWith('#')) return;
      var dm = t.match(/^def\s+[A-Za-z_]\w*\s*\(([^)]*)\)\s*:/);
      if (dm && dm[1].trim()) {
        dm[1].split(',').forEach(function (p) { var nm = p.trim(); if (nm) funcParams.add(nm); });
        return;
      }
      var fm = t.match(/^for\s+([A-Za-z_]\w*)\s+in\b/);
      if (fm && fm[1] !== '_') { varSet.add(fm[1]); return; }
      var am = t.match(/^([A-Za-z_][\w,\s]*)\s*(?:=|\/\/=|\+=|-=|\*=)\s*(?!=)/);
      if (am) {
        am[1].split(',').forEach(function (v) {
          var nm = v.trim();
          if (/^[A-Za-z_]\w*$/.test(nm) && nm !== '_' && RESERVED.indexOf(nm) === -1) varSet.add(nm);
        });
      }
    });

    var allVars = Array.from(new Set(Array.from(varSet).concat(Array.from(funcParams))));
    var snap = buildSnapExpr(allVars);

    var indentStack = [0];
    var jsLines = [];
    var topDecls = Array.from(varSet).filter(function (v) { return !funcParams.has(v); });
    if (topDecls.length) jsLines.push('var ' + topDecls.join(', ') + ';');

    function closeTo(indent, nextTrim) {
      while (indentStack.length > 1 && indent < indentStack[indentStack.length - 1]) {
        indentStack.pop();
        var atTarget = indent >= indentStack[indentStack.length - 1];
        if (atTarget && /^(?:elif\b|else\s*:)/.test(nextTrim)) {
          // elif / else sẽ tự mở bằng "} else ..."
          jsLines.push('/*__CLOSE_ELSE__*/');
        } else {
          jsLines.push('}');
        }
      }
    }

    for (var idx = 0; idx < rawLines.length; idx++) {
      var raw = rawLines[idx];
      var t = raw.trim();
      if (!t || t.startsWith('#')) continue;
      var indent = raw.match(/^\s*/)[0].length;
      closeTo(indent, t);
      var hadElseMarker = jsLines.length && jsLines[jsLines.length - 1] === '/*__CLOSE_ELSE__*/';
      if (hadElseMarker) jsLines.pop();
      var tr = makeTraceStmt(idx, snap);

      // def name(params):
      var mDef = t.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if (mDef) {
        jsLines.push('function ' + mDef[1] + '(' + mDef[2] + ') {');
        indentStack.push(indent + 1);
        continue;
      }
      // if cond:
      var mIf = t.match(/^if\s+(.+):$/);
      if (mIf) {
        jsLines.push('if (' + convertPyExpr(mIf[1]) + ') {');
        jsLines.push(tr);
        indentStack.push(indent + 1);
        continue;
      }
      // elif cond:
      var mElif = t.match(/^elif\s+(.+):$/);
      if (mElif) {
        jsLines.push('} else if (' + convertPyExpr(mElif[1]) + ') {');
        jsLines.push(tr);
        indentStack.push(indent + 1);
        continue;
      }
      // else:
      if (/^else\s*:$/.test(t)) {
        jsLines.push('} else {');
        jsLines.push(tr);
        indentStack.push(indent + 1);
        continue;
      }
      // while cond:
      var mWhile = t.match(/^while\s+(.+):$/);
      if (mWhile) {
        jsLines.push('while (' + convertPyExpr(mWhile[1]) + ') {');
        jsLines.push(tr);
        indentStack.push(indent + 1);
        continue;
      }
      // for v in range(...):
      var mForRange = t.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\s*\((.+)\)\s*:$/);
      if (mForRange) {
        var vName = mForRange[1] === '_' ? '__pyIdx' + idx : mForRange[1];
        var rArgs = splitTopLevel(mForRange[2], ',').map(convertPyExpr);
        if (rArgs.length === 1) {
          jsLines.push('for (var ' + vName + ' = 0; ' + vName + ' < (' + rArgs[0] + '); ' + vName + '++) {');
        } else if (rArgs.length === 2) {
          jsLines.push('for (var ' + vName + ' = (' + rArgs[0] + '); ' + vName + ' < (' + rArgs[1] + '); ' + vName + '++) {');
        } else {
          jsLines.push('for (var ' + vName + ' = (' + rArgs[0] + '); (' + rArgs[2] + ') > 0 ? ' + vName + ' < (' + rArgs[1] + ') : ' + vName + ' > (' + rArgs[1] + '); ' + vName + ' += (' + rArgs[2] + ')) {');
        }
        jsLines.push(tr);
        indentStack.push(indent + 1);
        continue;
      }
      // for v in iterable:
      var mForIn = t.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/);
      if (mForIn) {
        jsLines.push('for (var ' + mForIn[1] + ' of (' + convertPyExpr(mForIn[2]) + ')) {');
        jsLines.push(tr);
        indentStack.push(indent + 1);
        continue;
      }
      // return expr
      var mRet = t.match(/^return(?:\s+(.+))?$/);
      if (mRet) {
        jsLines.push(tr);
        jsLines.push('return ' + (mRet[1] ? convertPyExpr(mRet[1]) : '') + ';');
        continue;
      }
      // break / continue
      if (t === 'break' || t === 'continue') {
        jsLines.push(tr);
        jsLines.push(t + ';');
        continue;
      }
      // print(...)
      var mPrint = t.match(/^print\s*\((.*)\)$/);
      if (mPrint) {
        var pArgs = splitTopLevel(mPrint[1], ',').map(convertPyExpr);
        jsLines.push('__io.pyPrint(' + pArgs.join(', ') + ');');
        jsLines.push(tr);
        continue;
      }
      // //=
      var mFloorEq = t.match(/^([A-Za-z_]\w*)\s*\/\/=\s*(.+)$/);
      if (mFloorEq) {
        jsLines.push(mFloorEq[1] + ' = Math.floor((' + mFloorEq[1] + ') / (' + convertPyExpr(mFloorEq[2]) + '));');
        jsLines.push(tr);
        continue;
      }
      // Gán nhiều biến (tuple unpacking / swap): a, b = b, a + b  hoặc  a, b = map(...)
      var eqIdx = -1;
      for (var k = 0; k < t.length; k++) {
        if (t[k] === '=' && t[k - 1] !== '=' && t[k - 1] !== '!' && t[k - 1] !== '<' && t[k - 1] !== '>' && t[k - 1] !== '+' && t[k - 1] !== '-' && t[k - 1] !== '*' && t[k - 1] !== '/' && t[k + 1] !== '=') {
          eqIdx = k; break;
        }
      }
      if (eqIdx > 0) {
        var lhs = t.slice(0, eqIdx).trim();
        var rhs = t.slice(eqIdx + 1).trim();
        var lhsParts = splitTopLevel(lhs, ',');
        if (lhsParts.length > 1) {
          var rhsParts = splitTopLevel(rhs, ',');
          if (rhsParts.length > 1) {
            jsLines.push('[' + lhsParts.join(', ') + '] = [' + rhsParts.map(convertPyExpr).join(', ') + '];');
          } else {
            jsLines.push('[' + lhsParts.join(', ') + '] = Array.from(' + convertPyExpr(rhs) + ');');
          }
          jsLines.push(tr);
          continue;
        }
      }
      // Câu lệnh thường
      jsLines.push(convertPyExpr(t) + ';');
      jsLines.push(tr);
    }
    closeTo(0, '');

    var pyHelpers =
      'function int(v){return Math.trunc(Number(v));}\n' +
      'function str(v){return String(v);}\n' +
      'function __pySplit(s){var t=String(s||"").trim();return t?t.split(/\\s+/):[];}\n' +
      'function __pyMap(fn,arr){return Array.from(arr).map(function(x){return fn(x);});}\n' +
      'function __pyJoin(sep,arr){return Array.from(arr).join(sep);}\n' +
      'function __pyRev(x){return typeof x==="string"?x.split("").reverse().join(""):x.slice().reverse();}\n';

    var io = createIoRuntime(rawInput);
    var steps = [];
    var truncated = false, timedOut = false, calls = 0, error = null;
    var start = Date.now();
    try {
      var fn = new Function('__io', '__trace', '__ABORT', pyHelpers + jsLines.join('\n'));
      fn(io, function (line, snapshot) {
        if (steps.length < limit) steps.push({ line: line + 1, vars: cloneVal(snapshot), stdout: io.getStdout() });
        else truncated = true;
        if ((++calls & 1023) === 0 && Date.now() - start > budget) { timedOut = true; throw ABORT; }
      }, ABORT);
    } catch (e) {
      if (e !== ABORT) error = e.message;
    }
    var finalStdout = io.getStdout().trim();
    return {
      steps: steps,
      vars: allVars,
      finalResult: finalStdout,
      stdout: finalStdout,
      error: error,
      truncated: truncated,
      timedOut: timedOut,
      ms: Date.now() - start,
      lang: 'python'
    };
  }

  /* ---------- API thống nhất cho cả 4 ngôn ngữ ---------- */
  function traceLanguage(code, rawInput, lang, opts) {
    var slug = String(lang || 'javascript').toLowerCase();
    if (slug === 'cpp' || slug === 'c++') return traceCLike(code, rawInput, 'cpp', opts);
    if (slug === 'c') return traceCLike(code, rawInput, 'c', opts);
    if (slug === 'python' || slug === 'py') return tracePython(code, rawInput, opts);
    // JavaScript: dùng CSTestRunner.parseInput nếu có
    var parsed = (global.CSTestRunner && typeof global.CSTestRunner.parseInput === 'function')
      ? global.CSTestRunner.parseInput(rawInput)
      : rawInput;
    return trace(code, parsed, opts);
  }

  global.CSExplain = { explain, trace, traceLanguage, collectVars };
})(window);
