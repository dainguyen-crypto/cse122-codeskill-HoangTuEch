/* ============================================================
   CodeSkill - js/modules/judge0.js
   Tích hợp Judge0 API + Dự phòng Codapi (CORS) & LocalStorage
   cho Student Code Editor.
   - Thực thi code thật các ngôn ngữ C, C++, Python (và Java).
   - Hỗ trợ Judge0 CE (ce.judge0.com), RapidAPI, Self-hosted Judge0,
     và tự động chuyển sang Codapi (https://api.codapi.org/v1/exec)
     khi Judge0 CE công khai gặp lỗi 502 / CORS / mạng.
   - Lưu cấu hình, bản nháp code theo (sinh viên, bài tập, ngôn ngữ),
     tùy chọn editor, custom stdin và lịch sử chạy vào LocalStorage.
   ============================================================ */
(function (global) {
  'use strict';

  const CONFIG_KEY = 'codeskill_judge0_config_v1';
  const DRAFTS_KEY = 'codeskill_editor_drafts_v1';
  const PREFS_KEY = 'codeskill_editor_prefs_v1';
  const RUNS_KEY = 'codeskill_editor_runs_v1';
  const MAX_RUN_HISTORY = 25;
  const CODAPI_URL = 'https://api.codapi.org/v1/exec';

  // Nếu ce.judge0.com vừa trả lỗi 502/CORS, tạm bỏ qua trong 2 phút để các test sau chạy nhanh
  let judge0CeCooldownUntil = 0;

  const PROVIDERS = {
    auto: {
      id: 'auto',
      label: 'Tự động (Judge0 CE → dự phòng Codapi miễn phí)',
      baseUrl: 'https://ce.judge0.com',
      apiHost: '',
      requiresKey: false
    },
    codapi: {
      id: 'codapi',
      label: 'Codapi Sandbox miễn phí (api.codapi.org · bật sẵn CORS)',
      baseUrl: CODAPI_URL,
      apiHost: '',
      requiresKey: false
    },
    ce: {
      id: 'ce',
      label: 'Judge0 CE công khai (https://ce.judge0.com)',
      baseUrl: 'https://ce.judge0.com',
      apiHost: '',
      requiresKey: false
    },
    rapidapi: {
      id: 'rapidapi',
      label: 'Judge0 CE trên RapidAPI',
      baseUrl: 'https://judge0-ce.p.rapidapi.com',
      apiHost: 'judge0-ce.p.rapidapi.com',
      requiresKey: true
    },
    custom: {
      id: 'custom',
      label: 'Judge0 tự host / Proxy URL tùy chỉnh',
      baseUrl: 'http://localhost:2358',
      apiHost: '',
      requiresKey: false
    }
  };

  // Language ID tiêu chuẩn trên Judge0 CE
  const DEFAULT_LANGUAGES = {
    c: { id: 50, name: 'C (GCC)', slug: 'c', codapiSandbox: 'gcc' },
    cpp: { id: 54, name: 'C++ (GCC)', slug: 'cpp', codapiSandbox: 'cpp' },
    python: { id: 71, name: 'Python 3', slug: 'python', codapiSandbox: 'python' },
    javascript: { id: 63, name: 'JavaScript (Node.js)', slug: 'javascript', codapiSandbox: 'javascript' },
    java: { id: 62, name: 'Java (OpenJDK)', slug: 'java', codapiSandbox: 'java' }
  };

  const DEFAULT_CONFIG = {
    provider: 'auto',
    baseUrl: PROVIDERS.auto.baseUrl,
    apiKey: '',
    apiHost: '',
    authHeader: 'X-Auth-Token',
    autoFallback: true,
    timeoutMs: 20000,
    languageIds: {
      c: DEFAULT_LANGUAGES.c.id,
      cpp: DEFAULT_LANGUAGES.cpp.id,
      python: DEFAULT_LANGUAGES.python.id,
      javascript: DEFAULT_LANGUAGES.javascript.id,
      java: DEFAULT_LANGUAGES.java.id
    }
  };

  const STATUS_LABELS = {
    1: 'Đang xếp hàng (In Queue)',
    2: 'Đang thực thi (Processing)',
    3: 'Thành công (Accepted)',
    4: 'Sai kết quả (Wrong Answer)',
    5: 'Quá thời gian thực thi (Time Limit Exceeded)',
    6: 'Lỗi biên dịch (Compilation Error)',
    7: 'Lỗi thực thi (Runtime Error - SIGSEGV)',
    8: 'Lỗi thực thi (Runtime Error - SIGXFSZ)',
    9: 'Lỗi thực thi (Runtime Error - SIGFPE)',
    10: 'Lỗi thực thi (Runtime Error - SIGABRT)',
    11: 'Lỗi thực thi (Runtime Error - NZEC)',
    12: 'Lỗi thực thi (Runtime Error - Other)',
    13: 'Lỗi nội bộ máy chủ thực thi (Internal Error)',
    14: 'Lỗi định dạng thực thi (Exec Format Error)'
  };

  /* ---- LocalStorage helpers an toàn ---- */
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---- Base64 UTF-8 an toàn cho tiếng Việt & ký tự đặc biệt ---- */
  function toBase64(text) {
    const str = String(text == null ? '' : text);
    if (typeof TextEncoder !== 'undefined') {
      const bytes = new TextEncoder().encode(str);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }
    return btoa(unescape(encodeURIComponent(str)));
  }

  function fromBase64(b64) {
    if (b64 == null || b64 === '') return '';
    try {
      const cleaned = String(b64).replace(/\s+/g, '');
      const bin = atob(cleaned);
      if (typeof TextDecoder !== 'undefined') {
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder('utf-8').decode(bytes);
      }
      return decodeURIComponent(escape(bin));
    } catch (e) {
      return String(b64);
    }
  }

  function trimBaseUrl(url) {
    return String(url || '').trim().replace(/\/+$/, '');
  }

  /* ---- Quản lý cấu hình Judge0 trong LocalStorage ---- */
  function getConfig() {
    const saved = readJson(CONFIG_KEY, {});
    const provider = PROVIDERS[saved.provider] ? saved.provider : DEFAULT_CONFIG.provider;
    const baseUrl = trimBaseUrl(saved.baseUrl || PROVIDERS[provider].baseUrl || DEFAULT_CONFIG.baseUrl);
    const savedIds = (saved && typeof saved.languageIds === 'object' && saved.languageIds) || {};
    const languageIds = {};
    Object.keys(DEFAULT_CONFIG.languageIds).forEach((slug) => {
      const n = Number(savedIds[slug]);
      languageIds[slug] = Number.isInteger(n) && n > 0 ? n : DEFAULT_CONFIG.languageIds[slug];
    });
    return {
      provider,
      baseUrl,
      apiKey: typeof saved.apiKey === 'string' ? saved.apiKey.trim() : '',
      apiHost: typeof saved.apiHost === 'string' && saved.apiHost.trim()
        ? saved.apiHost.trim()
        : PROVIDERS[provider].apiHost,
      authHeader: typeof saved.authHeader === 'string' && saved.authHeader.trim()
        ? saved.authHeader.trim()
        : DEFAULT_CONFIG.authHeader,
      autoFallback: saved.autoFallback !== false,
      timeoutMs: Math.max(5000, Math.min(60000, Number(saved.timeoutMs) || DEFAULT_CONFIG.timeoutMs)),
      languageIds
    };
  }

  function saveConfig(patch) {
    judge0CeCooldownUntil = 0;
    const cur = getConfig();
    const next = Object.assign({}, cur, patch || {});
    if (patch && patch.languageIds) {
      next.languageIds = Object.assign({}, cur.languageIds, patch.languageIds);
    }
    next.baseUrl = trimBaseUrl(next.baseUrl || (PROVIDERS[next.provider] && PROVIDERS[next.provider].baseUrl) || DEFAULT_CONFIG.baseUrl);
    writeJson(CONFIG_KEY, next);
    return getConfig();
  }

  function resetConfig() {
    judge0CeCooldownUntil = 0;
    try { localStorage.removeItem(CONFIG_KEY); } catch (e) { /* bỏ qua */ }
    return getConfig();
  }

  function isSupportedLanguage(slug) {
    const s = String(slug || '').toLowerCase();
    return s === 'c' || s === 'cpp' || s === 'python' || s === 'java';
  }

  function getLanguageId(slug) {
    const s = String(slug || '').toLowerCase();
    const cfg = getConfig();
    return cfg.languageIds[s] || (DEFAULT_LANGUAGES[s] && DEFAULT_LANGUAGES[s].id) || null;
  }

  function getLanguageMeta(slug) {
    const s = String(slug || '').toLowerCase();
    const def = DEFAULT_LANGUAGES[s];
    if (!def) return null;
    return {
      slug: s,
      name: def.name,
      id: getLanguageId(s),
      defaultId: def.id,
      codapiSandbox: def.codapiSandbox
    };
  }

  function buildHeaders(cfg, isJson) {
    const headers = {};
    if (isJson) headers['Content-Type'] = 'application/json';
    const isRapid = cfg.provider === 'rapidapi' || /rapidapi\.com/i.test(cfg.baseUrl);
    if (isRapid) {
      if (cfg.apiKey) headers['X-RapidAPI-Key'] = cfg.apiKey;
      headers['X-RapidAPI-Host'] = cfg.apiHost || 'judge0-ce.p.rapidapi.com';
    } else if (cfg.apiKey) {
      headers[cfg.authHeader || 'X-Auth-Token'] = cfg.apiKey;
    }
    return headers;
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const reqOpts = controller ? Object.assign({}, options, { signal: controller.signal }) : options;
      return await fetch(url, reqOpts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function formatApiError(err, baseUrl) {
    if (err && err.name === 'AbortError') {
      return 'Hết thời gian chờ phản hồi từ máy chủ (' + baseUrl + ').';
    }
    const msg = (err && err.message) || String(err || 'Lỗi kết nối');
    if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) {
      return 'Không thể kết nối tới ' + baseUrl + ' (máy chủ đang lỗi 502/bảo trì hoặc bị chặn CORS). Hãy mở "⚙️ Cấu hình Judge0 API" để kiểm tra.';
    }
    return msg;
  }

  async function parseJsonSafe(res) {
    const text = await res.text();
    if (!text) return {};
    try { return JSON.parse(text); } catch (e) { return { raw: text }; }
  }

  function normalizeSubmissionResult(data, languageId, cfg, startedAt) {
    const statusObj = data && data.status ? data.status : { id: 13, description: 'Unknown' };
    const statusId = Number(statusObj.id || 0);
    const stdout = fromBase64(data && data.stdout);
    const stderr = fromBase64(data && data.stderr);
    const compileOutput = fromBase64(data && data.compile_output);
    const message = fromBase64(data && data.message);
    const timeSec = data && data.time != null && !isNaN(Number(data.time)) ? Number(data.time) : null;
    const memoryKb = data && data.memory != null && !isNaN(Number(data.memory)) ? Number(data.memory) : null;
    const runtimeMs = timeSec != null
      ? Math.max(1, Math.round(timeSec * 1000))
      : Math.max(1, Math.round(performance.now() - startedAt));

    return {
      ok: true,
      statusId,
      statusDescription: statusObj.description || STATUS_LABELS[statusId] || 'Không rõ',
      statusLabelVi: STATUS_LABELS[statusId] || statusObj.description || 'Không rõ',
      stdout,
      stderr,
      compileOutput,
      message,
      timeSec,
      runtimeMs,
      memoryKb,
      token: (data && data.token) || null,
      languageId,
      provider: cfg.provider,
      engineName: 'Judge0 API',
      baseUrl: cfg.baseUrl
    };
  }

  /* ---- Thực thi qua Codapi Sandbox (https://api.codapi.org/v1/exec · CORS *) ---- */
  function buildCodapiPayload(langSlug, sourceCode, stdin) {
    const code = String(sourceCode == null ? '' : sourceCode);
    const input = String(stdin == null ? '' : stdin);

    if (langSlug === 'python') {
      return {
        sandbox: 'python',
        command: 'run',
        files: {
          '': 'import sys\nsys.stdin = open("_cs_in.txt", "r", encoding="utf-8")\nexec(compile(open("_cs_user.py", "r", encoding="utf-8").read(), "main.py", "exec"), {"__name__": "__main__"})\n',
          '_cs_user.py': code,
          '_cs_in.txt': input
        }
      };
    }

    if (langSlug === 'c') {
      return {
        sandbox: 'gcc',
        command: 'run',
        files: {
          '': '#include "_cs_in.h"\n#line 1 "main.c"\n' + code,
          '_cs_in.h': '#include <stdio.h>\n__attribute__((constructor)) static void _cs_init_in(void) { freopen("_cs_in.txt", "r", stdin); }\n',
          '_cs_in.txt': input
        }
      };
    }

    if (langSlug === 'cpp') {
      return {
        sandbox: 'cpp',
        command: 'run',
        files: {
          '': '#include "_cs_in.h"\n#line 1 "main.cpp"\n' + code,
          '_cs_in.h': '#include <cstdio>\n__attribute__((constructor)) static void _cs_init_in() { std::freopen("_cs_in.txt", "r", stdin); }\n',
          '_cs_in.txt': input
        }
      };
    }

    if (langSlug === 'java') {
      return {
        sandbox: 'java',
        command: 'run',
        files: {
          '': code,
          '_cs_in.txt': input
        }
      };
    }

    return null;
  }

  function isLikelyCompileError(langSlug, stderrText) {
    if (langSlug !== 'c' && langSlug !== 'cpp' && langSlug !== 'java') return false;
    const s = String(stderrText || '');
    return /\berror:\b|fatal error:|undefined reference to|collect2:\s*error/i.test(s);
  }

  async function executeViaCodapi(opts, cfg, fallbackNote) {
    const langSlug = String((opts && opts.languageSlug) || '').toLowerCase();
    const payload = buildCodapiPayload(langSlug, opts && opts.sourceCode, opts && opts.stdin);
    const t0 = performance.now();
    const timeoutMs = Number((opts && opts.timeoutMs) || cfg.timeoutMs || 20000);

    if (!payload) {
      return {
        ok: false,
        statusId: 0,
        statusDescription: 'Unsupported Language',
        statusLabelVi: 'Ngôn ngữ chưa hỗ trợ trên Codapi',
        stdout: '',
        stderr: '',
        compileOutput: '',
        message: 'Codapi chưa hỗ trợ ngôn ngữ "' + langSlug + '".',
        timeSec: null,
        runtimeMs: 0,
        memoryKb: null,
        token: null,
        languageId: getLanguageId(langSlug),
        provider: 'codapi',
        engineName: 'Codapi Sandbox',
        baseUrl: CODAPI_URL
      };
    }

    try {
      const res = await fetchWithTimeout(CODAPI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, timeoutMs);

      const data = await parseJsonSafe(res);
      const elapsed = Math.max(1, Math.round(performance.now() - t0));

      if (!res.ok) {
        return {
          ok: false,
          statusId: 0,
          statusDescription: 'HTTP ' + res.status,
          statusLabelVi: 'Lỗi Codapi (HTTP ' + res.status + ')',
          stdout: '',
          stderr: '',
          compileOutput: '',
          message: 'Codapi trả về lỗi HTTP ' + res.status + ': ' + (data.stderr || data.error || data.raw || ''),
          timeSec: null,
          runtimeMs: elapsed,
          memoryKb: null,
          token: null,
          languageId: getLanguageId(langSlug),
          provider: 'codapi',
          engineName: fallbackNote ? 'Codapi (dự phòng Judge0)' : 'Codapi Sandbox',
          baseUrl: CODAPI_URL
        };
      }

      const durationMs = data && typeof data.duration === 'number' && data.duration > 0 ? data.duration : elapsed;
      const stdout = String((data && data.stdout) || '');
      const rawErr = String((data && data.stderr) || '');

      if (data && data.ok) {
        return {
          ok: true,
          statusId: 3,
          statusDescription: 'Accepted',
          statusLabelVi: STATUS_LABELS[3],
          stdout,
          stderr: rawErr,
          compileOutput: '',
          message: '',
          timeSec: durationMs / 1000,
          runtimeMs: durationMs,
          memoryKb: null,
          token: (data && data.id) || null,
          languageId: getLanguageId(langSlug),
          provider: 'codapi',
          engineName: fallbackNote ? 'Codapi (dự phòng Judge0)' : 'Codapi Sandbox',
          baseUrl: CODAPI_URL
        };
      }

      if (/timeout|timed out/i.test(rawErr)) {
        return {
          ok: true,
          statusId: 5,
          statusDescription: 'Time Limit Exceeded',
          statusLabelVi: STATUS_LABELS[5],
          stdout,
          stderr: rawErr,
          compileOutput: '',
          message: '',
          timeSec: durationMs / 1000,
          runtimeMs: durationMs,
          memoryKb: null,
          token: (data && data.id) || null,
          languageId: getLanguageId(langSlug),
          provider: 'codapi',
          engineName: fallbackNote ? 'Codapi (dự phòng Judge0)' : 'Codapi Sandbox',
          baseUrl: CODAPI_URL
        };
      }

      const compileErr = isLikelyCompileError(langSlug, rawErr);
      const statusId = compileErr ? 6 : 11;
      return {
        ok: true,
        statusId,
        statusDescription: compileErr ? 'Compilation Error' : 'Runtime Error',
        statusLabelVi: STATUS_LABELS[statusId],
        stdout,
        stderr: compileErr ? '' : rawErr,
        compileOutput: compileErr ? rawErr : '',
        message: '',
        timeSec: durationMs / 1000,
        runtimeMs: durationMs,
        memoryKb: null,
        token: (data && data.id) || null,
        languageId: getLanguageId(langSlug),
        provider: 'codapi',
        engineName: fallbackNote ? 'Codapi (dự phòng Judge0)' : 'Codapi Sandbox',
        baseUrl: CODAPI_URL
      };
    } catch (err) {
      return {
        ok: false,
        statusId: 0,
        statusDescription: 'Network Error',
        statusLabelVi: 'Không kết nối được máy chủ thực thi',
        stdout: '',
        stderr: '',
        compileOutput: '',
        message: formatApiError(err, CODAPI_URL),
        timeSec: null,
        runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
        memoryKb: null,
        token: null,
        languageId: getLanguageId(langSlug),
        provider: 'codapi',
        engineName: 'Codapi Sandbox',
        baseUrl: CODAPI_URL
      };
    }
  }

  /* ---- Gửi code tới Judge0 API ---- */
  async function executeViaJudge0(opts, cfg) {
    const langSlug = String((opts && opts.languageSlug) || '').toLowerCase();
    const languageId = Number((opts && opts.languageId) || getLanguageId(langSlug));
    if (!languageId) {
      return {
        ok: false,
        statusId: 0,
        statusDescription: 'Unsupported Language',
        statusLabelVi: 'Ngôn ngữ chưa được cấu hình trên Judge0',
        stdout: '',
        stderr: '',
        compileOutput: '',
        message: 'Chưa có language_id Judge0 cho ngôn ngữ "' + langSlug + '".',
        timeSec: null,
        runtimeMs: 0,
        memoryKb: null,
        token: null,
        languageId: null,
        provider: cfg.provider,
        engineName: 'Judge0 API',
        baseUrl: cfg.baseUrl
      };
    }

    if (cfg.provider === 'rapidapi' && !cfg.apiKey) {
      return {
        ok: false,
        statusId: 0,
        statusDescription: 'Missing API Key',
        statusLabelVi: 'Thiếu RapidAPI Key',
        stdout: '',
        stderr: '',
        compileOutput: '',
        message: 'Bạn đang chọn RapidAPI nhưng chưa nhập X-RapidAPI-Key. Hãy mở "⚙️ Cấu hình Judge0 API" để nhập key hoặc chuyển sang chế độ Tự động / Codapi.',
        timeSec: null,
        runtimeMs: 0,
        memoryKb: null,
        token: null,
        languageId,
        provider: cfg.provider,
        engineName: 'Judge0 API',
        baseUrl: cfg.baseUrl
      };
    }

    const payload = {
      language_id: languageId,
      source_code: toBase64(opts && opts.sourceCode != null ? opts.sourceCode : ''),
      stdin: toBase64(opts && opts.stdin != null ? opts.stdin : '')
    };
    if (opts && opts.expectedOutput != null) {
      payload.expected_output = toBase64(opts.expectedOutput);
    }

    const fields = 'stdout,stderr,compile_output,message,status,time,memory,token';
    const timeoutMs = Number((opts && opts.timeoutMs) || cfg.timeoutMs || 20000);
    const t0 = performance.now();

    try {
      const waitUrl = cfg.baseUrl + '/submissions?base64_encoded=true&wait=true&fields=' + encodeURIComponent(fields);
      let res = await fetchWithTimeout(waitUrl, {
        method: 'POST',
        headers: buildHeaders(cfg, true),
        body: JSON.stringify(payload)
      }, timeoutMs);

      let data = await parseJsonSafe(res);

      // Một số máy chủ Judge0 tắt wait=true -> chuyển sang gửi bất đồng bộ + poll token
      if (res.status === 400 && /wait/i.test(JSON.stringify(data))) {
        const asyncUrl = cfg.baseUrl + '/submissions?base64_encoded=true';
        res = await fetchWithTimeout(asyncUrl, {
          method: 'POST',
          headers: buildHeaders(cfg, true),
          body: JSON.stringify(payload)
        }, timeoutMs);
        data = await parseJsonSafe(res);
      }

      if (!res.ok) {
        const detail = (data && (data.error || data.message)) || ('HTTP ' + res.status);
        let hint = '';
        if (res.status === 401 || res.status === 403) hint = ' Kiểm tra lại API Key / Auth Token trong cài đặt Judge0.';
        else if (res.status === 429) hint = ' Máy chủ Judge0 đang giới hạn tần suất (429).';
        else if (res.status >= 500) hint = ' Máy chủ Judge0 CE công khai đang tạm lỗi (' + res.status + ').';
        return {
          ok: false,
          canFallback: res.status === 429 || res.status >= 500,
          statusId: 0,
          statusDescription: 'HTTP ' + res.status,
          statusLabelVi: 'Lỗi gọi Judge0 API (HTTP ' + res.status + ')',
          stdout: '',
          stderr: '',
          compileOutput: '',
          message: 'Judge0 trả về lỗi HTTP ' + res.status + ': ' + detail + '.' + hint,
          timeSec: null,
          runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
          memoryKb: null,
          token: null,
          languageId,
          provider: cfg.provider,
          engineName: 'Judge0 API',
          baseUrl: cfg.baseUrl
        };
      }

      let statusId = data && data.status ? Number(data.status.id) : 0;
      const token = data && data.token;
      if (token && (!statusId || statusId === 1 || statusId === 2)) {
        const pollUrl = cfg.baseUrl + '/submissions/' + encodeURIComponent(token) + '?base64_encoded=true&fields=' + encodeURIComponent(fields);
        for (let attempt = 0; attempt < 20; attempt++) {
          await sleep(650);
          const pollRes = await fetchWithTimeout(pollUrl, {
            method: 'GET',
            headers: buildHeaders(cfg, false)
          }, timeoutMs);
          if (!pollRes.ok) break;
          data = await parseJsonSafe(pollRes);
          statusId = data && data.status ? Number(data.status.id) : 0;
          if (statusId >= 3) break;
        }
      }

      return normalizeSubmissionResult(data, languageId, cfg, t0);
    } catch (err) {
      return {
        ok: false,
        canFallback: true,
        statusId: 0,
        statusDescription: 'Network Error',
        statusLabelVi: 'Không kết nối được Judge0 API',
        stdout: '',
        stderr: '',
        compileOutput: '',
        message: formatApiError(err, cfg.baseUrl),
        timeSec: null,
        runtimeMs: Math.max(1, Math.round(performance.now() - t0)),
        memoryKb: null,
        token: null,
        languageId,
        provider: cfg.provider,
        engineName: 'Judge0 API',
        baseUrl: cfg.baseUrl
      };
    }
  }

  /* ---- Hàm thực thi chính (có tự động dự phòng Codapi khi Judge0 CE lỗi) ---- */
  async function execute(opts) {
    const cfg = getConfig();

    if (cfg.provider === 'codapi') {
      return executeViaCodapi(opts, cfg, false);
    }

    const allowFallback = cfg.provider === 'auto' || (cfg.provider === 'ce' && cfg.autoFallback !== false);

    // Nếu Judge0 CE vừa gặp lỗi 502/CORS gần đây -> chuyển ngay sang Codapi cho nhanh
    if (allowFallback && Date.now() < judge0CeCooldownUntil) {
      return executeViaCodapi(opts, cfg, true);
    }

    const j0Res = await executeViaJudge0(opts, cfg);
    if (j0Res.ok) return j0Res;

    if (allowFallback && j0Res.canFallback) {
      judge0CeCooldownUntil = Date.now() + 120000;
      const fallbackRes = await executeViaCodapi(opts, cfg, true);
      if (fallbackRes.ok) return fallbackRes;
    }

    return j0Res;
  }

  /* ---- Kiểm tra kết nối thực tế tới Judge0 / Codapi ---- */
  async function testConnection(overrideCfg) {
    judge0CeCooldownUntil = 0;
    const cfg = overrideCfg ? Object.assign(getConfig(), overrideCfg) : getConfig();
    cfg.baseUrl = trimBaseUrl(cfg.baseUrl);
    const t0 = performance.now();

    if (cfg.provider === 'codapi') {
      const r = await executeViaCodapi({ languageSlug: 'python', sourceCode: 'print("OK")', stdin: '', timeoutMs: 12000 }, cfg, false);
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));
      if (r.ok && r.stdout.trim() === 'OK') {
        return {
          ok: true,
          latencyMs,
          summary: 'Kết nối Codapi Sandbox thành công (' + latencyMs + ' ms). Sẵn sàng chạy C (GCC), C++ (GCC), Python 3.'
        };
      }
      return { ok: false, latencyMs, error: r.message || r.stderr || 'Không chạy thử được trên Codapi.' };
    }

    // Kiểm tra chạy thử thật trên Judge0 (không chỉ /languages vì /submissions có thể 502 riêng)
    const j0Probe = await executeViaJudge0({
      languageSlug: 'python',
      sourceCode: 'print("OK")',
      stdin: '',
      timeoutMs: 10000
    }, cfg);
    const latencyMs = Math.max(1, Math.round(performance.now() - t0));

    if (j0Probe.ok && j0Probe.stdout.trim() === 'OK') {
      return {
        ok: true,
        latencyMs,
        summary: 'Kết nối & thực thi thật trên Judge0 thành công (' + latencyMs + ' ms · ' + cfg.baseUrl + ').'
      };
    }

    // Nếu đang ở chế độ auto hoặc có bật dự phòng -> kiểm tra luôn Codapi
    if (cfg.provider === 'auto' || (cfg.provider === 'ce' && cfg.autoFallback !== false)) {
      const cProbe = await executeViaCodapi({ languageSlug: 'python', sourceCode: 'print("OK")', stdin: '', timeoutMs: 10000 }, cfg, true);
      if (cProbe.ok && cProbe.stdout.trim() === 'OK') {
        judge0CeCooldownUntil = Date.now() + 120000;
        return {
          ok: true,
          fallbackUsed: true,
          latencyMs: Math.max(1, Math.round(performance.now() - t0)),
          summary: 'Judge0 CE (' + cfg.baseUrl + ') đang tạm lỗi/502, nhưng máy chủ dự phòng Codapi đang hoạt động tốt (' + cProbe.runtimeMs + ' ms). Bạn vẫn chạy được C, C++, Python bình thường!'
        };
      }
    }

    return {
      ok: false,
      latencyMs,
      error: j0Probe.message || j0Probe.statusLabelVi || 'Không thể thực thi trên Judge0.'
    };
  }

  /* ============================================================
     LocalStorage cho bản nháp code, tùy chọn & lịch sử chạy thử
     ============================================================ */
  function draftKey(studentId, problemId, langSlug) {
    return String(studentId || 'guest') + ':' + String(problemId || '0') + ':' + String(langSlug || 'javascript');
  }

  const Storage = {
    getDraft(studentId, problemId, langSlug) {
      const all = readJson(DRAFTS_KEY, {});
      const entry = all[draftKey(studentId, problemId, langSlug)];
      return entry && typeof entry.code === 'string' ? entry : null;
    },

    saveDraft(studentId, problemId, langSlug, code) {
      const all = readJson(DRAFTS_KEY, {});
      const entry = {
        code: String(code == null ? '' : code),
        updatedAt: new Date().toISOString()
      };
      all[draftKey(studentId, problemId, langSlug)] = entry;
      writeJson(DRAFTS_KEY, all);
      return entry;
    },

    clearDraft(studentId, problemId, langSlug) {
      const all = readJson(DRAFTS_KEY, {});
      delete all[draftKey(studentId, problemId, langSlug)];
      writeJson(DRAFTS_KEY, all);
    },

    listDraftsForStudent(studentId) {
      const prefix = String(studentId || 'guest') + ':';
      const all = readJson(DRAFTS_KEY, {});
      return Object.keys(all).filter((k) => k.startsWith(prefix)).map((k) => {
        const parts = k.split(':');
        return {
          problemId: Number(parts[1]),
          langSlug: parts[2],
          code: all[k].code,
          updatedAt: all[k].updatedAt
        };
      });
    },

    getPrefs(studentId) {
      const all = readJson(PREFS_KEY, {});
      return all[String(studentId || 'guest')] || {};
    },

    savePrefs(studentId, patch) {
      const all = readJson(PREFS_KEY, {});
      const key = String(studentId || 'guest');
      all[key] = Object.assign({}, all[key] || {}, patch || {});
      writeJson(PREFS_KEY, all);
      return all[key];
    },

    getCustomInput(studentId, problemId) {
      const prefs = this.getPrefs(studentId);
      const map = (prefs && prefs.customInputs) || {};
      const key = String(problemId || '0');
      return typeof map[key] === 'string' ? map[key] : null;
    },

    saveCustomInput(studentId, problemId, stdin) {
      const prefs = this.getPrefs(studentId);
      const map = Object.assign({}, (prefs && prefs.customInputs) || {});
      map[String(problemId || '0')] = String(stdin == null ? '' : stdin);
      return this.savePrefs(studentId, { customInputs: map });
    },

    getRunHistory(studentId, problemId) {
      const all = readJson(RUNS_KEY, []);
      if (!Array.isArray(all)) return [];
      return all.filter((item) => {
        if (studentId != null && item.studentId !== studentId) return false;
        if (problemId != null && item.problemId !== Number(problemId)) return false;
        return true;
      });
    },

    addRunHistory(record) {
      const all = readJson(RUNS_KEY, []);
      const list = Array.isArray(all) ? all : [];
      const item = Object.assign({
        id: Date.now(),
        at: new Date().toISOString()
      }, record || {});
      list.unshift(item);
      if (list.length > MAX_RUN_HISTORY) list.length = MAX_RUN_HISTORY;
      writeJson(RUNS_KEY, list);
      return item;
    },

    clearRunHistory(studentId, problemId) {
      const all = readJson(RUNS_KEY, []);
      if (!Array.isArray(all)) return;
      const next = all.filter((item) => {
        const matchUser = studentId == null || item.studentId === studentId;
        const matchProb = problemId == null || item.problemId === Number(problemId);
        return !(matchUser && matchProb);
      });
      writeJson(RUNS_KEY, next);
    }
  };

  global.CSJudge0 = {
    CONFIG_KEY,
    DRAFTS_KEY,
    PREFS_KEY,
    RUNS_KEY,
    CODAPI_URL,
    PROVIDERS,
    DEFAULT_LANGUAGES,
    STATUS_LABELS,
    getConfig,
    saveConfig,
    resetConfig,
    isSupportedLanguage,
    getLanguageId,
    getLanguageMeta,
    toBase64,
    fromBase64,
    execute,
    testConnection,
    Storage
  };
})(window);
