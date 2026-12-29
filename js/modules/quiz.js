/* ============================================================
   CodeSkill - js/modules/quiz.js
   Trắc nghiệm lý thuyết thuật toán theo chủ đề.
   Hiện từng câu, chọn đáp án, chấm điểm và giải thích.
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- Lịch sử làm quiz (LocalStorage) ----------
     Đề bài §13 chỉ liệt kê 8 entity nên không mở thêm entity thứ 9 trong
     db.json; kết quả quiz là dữ liệu phụ của phiên học tập nên tách sang
     khóa riêng, đọc được từ dashboard mà không đụng tầng dữ liệu chính. */
  const STORE_KEY = 'codeskill_quiz_attempts_v1';

  function readAll() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY));
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }

  function saveAttempt(attempt) {
    const all = readAll();
    const rows = all.concat([Object.assign({ id: (all.length ? Math.max.apply(null, all.map((a) => a.id)) : 0) + 1 }, attempt)]);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(rows));
    } catch (e) { return null; }
    return rows[rows.length - 1];
  }

  function listAttempts(studentId) {
    return readAll()
      .filter((a) => a.studentId === studentId)
      .sort((x, y) => (x.finishedAt < y.finishedAt ? 1 : -1));
  }

  // Gom theo chủ đề: số lần làm + điểm tốt nhất, dùng cho thẻ tiến độ.
  function topicStats(studentId) {
    const byTopic = {};
    listAttempts(studentId).forEach((a) => {
      const cur = byTopic[a.topicId] || (byTopic[a.topicId] = { topicId: a.topicId, attempts: 0, best: 0 });
      cur.attempts += 1;
      if (a.score > cur.best) cur.best = a.score;
    });
    return byTopic;
  }

  function clearAttempts(studentId) {
    const keep = readAll().filter((a) => a.studentId !== studentId);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(keep)); } catch (e) { /* storage đầy: bỏ qua */ }
  }

  // opts: { el, questions, topics, onFinish }
  function start(opts) {
    const el = opts.el;
    const questions = opts.questions || [];
    let idx = 0;
    const answers = new Array(questions.length).fill(null);

    if (!questions.length) {
      el.innerHTML = '<div class="state"><div class="state__icon">🎯</div><h4>Chưa có câu hỏi</h4><p>Hãy chọn chủ đề có câu hỏi trắc nghiệm.</p></div>';
      return;
    }

    function answeredCount() {
      return answers.filter((a) => a !== null).length;
    }

    // Thanh tiến độ đếm câu ĐÃ TRẢ LỜI, không đếm vị trí đang đứng:
    // đứng ở câu cuối mà bỏ trống thì vẫn phải thấy chưa xong.
    function renderProgress() {
      const bar = CSUI.$('#quizProgressBar', el);
      const label = CSUI.$('#quizProgressLabel', el);
      const pct = (answeredCount() / questions.length) * 100;
      if (bar) bar.style.width = pct + '%';
      if (label) label.textContent = 'Đã trả lời ' + answeredCount() + '/' + questions.length;
    }

    function render() {
      const q = questions[idx];
      const topicName = (opts.topics || []).find((t) => t.id === q.topicId);
      const navPills = questions.length > 1
        ? '<div class="flex gap-2 mb-4" id="quizNav" style="flex-wrap:wrap" role="navigation" aria-label="Chuyển nhanh câu hỏi">' +
            questions.map((_, i) => {
              const isCur = i === idx;
              const isDone = answers[i] !== null;
              const cls = isCur ? 'btn btn--sm' : (isDone ? 'btn btn--outline btn--sm' : 'btn btn--ghost btn--sm');
              return '<button class="' + cls + '" type="button" data-qnav="' + i + '" aria-label="Câu ' + (i + 1) + (isDone ? ' (đã chọn)' : ' (chưa chọn)') + '"' + (isCur ? ' aria-current="step"' : '') + '>' + (i + 1) + '</button>';
            }).join('') +
          '</div>'
        : '';
      el.innerHTML =
        '<div class="flex-between mb-4">' +
          '<span class="badge badge--brand">Câu ' + (idx + 1) + '/' + questions.length + '</span>' +
          '<span class="text-mute text-sm">' + CSUI.esc(topicName ? topicName.name : '') + ' · ' + CSUI.statusBadge(q.difficulty) + '</span>' +
        '</div>' +
        '<div class="progress mb-2"><div class="progress__bar" id="quizProgressBar" style="width:0%"></div></div>' +
        '<p class="text-mute text-sm mb-4" id="quizProgressLabel"></p>' +
        navPills +
        '<h3 class="mb-4">' + CSUI.esc(q.question) + '</h3>' +
        '<div class="grid gap-2" id="quizOpts">' +
          q.options.map((op, i) =>
            '<button class="quiz-opt btn btn--ghost w-full" type="button" data-i="' + i + '" aria-pressed="' + (answers[idx] === i ? 'true' : 'false') + '" style="justify-content:flex-start;text-align:left">' +
            '<strong style="margin-right:8px">' + String.fromCharCode(65 + i) + '.</strong> ' + CSUI.esc(op) + '</button>'
          ).join('') +
        '</div>' +
        '<div class="flex-between mt-6">' +
          '<button class="btn btn--ghost" type="button" id="quizPrev"' + (idx === 0 ? ' disabled' : '') + '>← Trước</button>' +
          (idx === questions.length - 1
            ? '<button class="btn btn--success" type="button" id="quizSubmit">Nộp bài</button>'
            : '<button class="btn" type="button" id="quizNext">Tiếp theo →</button>') +
        '</div>';

      CSUI.$$('#quizNav [data-qnav]', el).forEach((b) => {
        b.onclick = () => { idx = Number(b.dataset.qnav); render(); };
      });
      CSUI.$$('#quizOpts .quiz-opt', el).forEach((b) => {
        b.onclick = () => {
          answers[idx] = Number(b.dataset.i);
          CSUI.$$('#quizOpts .quiz-opt', el).forEach((x) => {
            x.classList.remove('btn--outline');
            x.setAttribute('aria-pressed', 'false');
          });
          b.classList.add('btn--outline');
          b.setAttribute('aria-pressed', 'true');
          const pill = CSUI.$('#quizNav [data-qnav="' + idx + '"]', el);
          if (pill) pill.setAttribute('aria-label', 'Câu ' + (idx + 1) + ' (đã chọn)');
          renderProgress();
        };
        if (answers[idx] === Number(b.dataset.i)) b.classList.add('btn--outline');
      });
      const prev = CSUI.$('#quizPrev', el); if (prev) prev.onclick = () => { idx--; render(); };
      const next = CSUI.$('#quizNext', el); if (next) next.onclick = () => { idx++; render(); };
      const sub = CSUI.$('#quizSubmit', el); if (sub) sub.onclick = askAboutBlanks;
      renderProgress();
    }

    /* Câu bỏ trống bị tính là sai khi chấm, nên bấm "Nộp bài" lúc còn trống
       phải hiện cảnh báo + đường quay về, thay vì nộp ngay. Dùng khối nội tuyến
       vì dự án không dùng confirm()/prompt(). */
    function askAboutBlanks() {
      const left = questions.length - answeredCount();
      if (!left) { finish(); return; }
      const firstBlank = questions.findIndex((q, i) => answers[i] === null);
      let warn = CSUI.$('#quizWarn', el);
      if (!warn) {
        warn = document.createElement('div');
        warn.id = 'quizWarn';
        el.appendChild(warn);
      }
      warn.innerHTML = '<div class="alert alert--warning mt-4" role="alert">⚠️ Còn <strong>' + left + '/' + questions.length +
        '</strong> câu chưa chọn đáp án. Nộp ngay bây giờ thì những câu đó bị tính là sai.' +
        '<div class="flex gap-2 mt-2">' +
          '<button class="btn btn--sm" id="quizBackToBlank" type="button">← Về câu ' + (firstBlank + 1) + ' chưa làm</button>' +
          '<button class="btn btn--ghost btn--sm" id="quizSubmitAnyway" type="button">Vẫn nộp bài</button>' +
        '</div></div>';
      CSUI.$('#quizBackToBlank', warn).onclick = () => { idx = firstBlank; render(); };
      CSUI.$('#quizSubmitAnyway', warn).onclick = () => finish();
      warn.scrollIntoView({ block: 'nearest' });
      CSUI.$('#quizBackToBlank', warn).focus();
    }

    function finish() {
      let correct = 0;
      questions.forEach((q, i) => { if (answers[i] === q.correctIndex) correct++; });
      const score = Math.round((correct / questions.length) * 10);
      el.innerHTML =
        '<div class="text-center mb-6">' +
          '<div style="font-size:44px">🏆</div>' +
          '<h2>Kết quả: ' + correct + '/' + questions.length + ' (' + score + '/10)</h2>' +
        '</div>' +
        questions.map((q, i) => {
          const ok = answers[i] === q.correctIndex;
          return '<div class="card mb-4"><div class="card__body">' +
            '<div class="flex-between mb-2"><strong>Câu ' + (i + 1) + '.</strong>' +
            (ok ? '<span class="badge badge--success">Đúng</span>' : '<span class="badge badge--danger">Sai</span>') + '</div>' +
            '<p class="mb-2">' + CSUI.esc(q.question) + '</p>' +
            '<p class="text-sm">Đáp án của bạn: <strong>' + CSUI.esc(answers[i] == null ? '(bỏ qua)' : q.options[answers[i]]) + '</strong></p>' +
            '<p class="text-sm">Đáp án đúng: <strong style="color:var(--success)">' + CSUI.esc(q.options[q.correctIndex]) + '</strong></p>' +
            '<div class="alert alert--info mt-2">💡 ' + CSUI.esc(q.explanation) + '</div>' +
            '</div></div>';
        }).join('') +
        '<button class="btn btn--block" id="quizRetry">🔄 Làm lại</button>';
      CSUI.$('#quizRetry', el).onclick = () => { idx = 0; answers.fill(null); render(); };
      if (opts.onFinish) opts.onFinish({ correct, total: questions.length, score });
    }

    render();
  }

  global.CSQuiz = { start, saveAttempt, listAttempts, topicStats, clearAttempts, STORE_KEY };
})(window);
