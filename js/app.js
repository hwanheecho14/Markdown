(function (root) {
  'use strict';

  var KeypadConfig = root.TrigQuiz.KeypadConfig;
  var QuestionsData = root.TrigQuiz.Questions;
  var PracticeData = root.TrigQuiz.Practice;
  var Evaluator = root.TrigQuiz.Evaluator;

  var ROUND_SIZE = 10;
  var CATEGORY_LABELS = {};
  QuestionsData.CATEGORIES.forEach(function (c) {
    CATEGORY_LABELS[c.id] = c.label;
  });

  // =========================================================================
  // Application State
  // =========================================================================
  var state = {
    quizMode: 'formula',  // 'formula' | 'practice' | 'mixed'
    difficulty: 'all',    // 'all' | 'medium' | 'hard'
    category: 'all',      // 'all' | 'identities' | 'inverse' | 'derivatives' | 'integrals'
    isRetryMode: false,
    questions: [],
    currentIndex: 0,
    tokens: [],
    answeredCount: 0,
    correctCount: 0,
    checked: false,
    lastResult: null,
    results: [], // { question, userFormatted, isCorrect }
    activeTab: 'trig'     // 'trig' | 'numbers'
  };

  // =========================================================================
  // DOM References
  // =========================================================================
  var els = {};

  function cacheElements() {
    els.retryBadge = document.getElementById('retry-badge');
    els.progressText = document.getElementById('progress-text');
    els.accuracyValue = document.getElementById('accuracy-value');
    els.progressBarWrap = document.getElementById('progress-bar-wrap');
    els.progressFill = document.getElementById('progress-fill');
    els.modeBar = document.getElementById('mode-bar');
    els.difficultyBar = document.getElementById('difficulty-bar');
    els.categoryBar = document.getElementById('category-bar');

    els.quizView = document.getElementById('quiz-view');
    els.questionStage = document.getElementById('question-stage');
    els.questionCard = document.getElementById('question-card');
    els.questionDiffBadge = document.getElementById('question-diff-badge');
    els.questionTypeTag = document.getElementById('question-type-tag');
    els.questionCatTag = document.getElementById('question-cat-tag');
    els.questionSublabel = document.getElementById('question-sublabel');
    els.questionCondition = document.getElementById('question-condition');
    els.questionPrompt = document.getElementById('question-prompt');
    els.questionFormatHint = document.getElementById('question-format-hint');

    els.feedbackBox = document.getElementById('feedback-box');
    els.feedbackIcon = document.getElementById('feedback-icon');
    els.feedbackTitle = document.getElementById('feedback-title');
    els.feedbackSub = document.getElementById('feedback-sub');
    els.feedbackModelRow = document.getElementById('feedback-model-row');
    els.feedbackModelAnswer = document.getElementById('feedback-model-answer');
    els.feedbackTip = document.getElementById('feedback-tip');
    els.feedbackSteps = document.getElementById('feedback-steps');

    els.assemblyBox = document.getElementById('assembly-box');
    els.assemblyScroll = document.getElementById('assembly-scroll');
    els.assemblyPlaceholder = document.getElementById('assembly-placeholder');
    els.assemblyDisplay = document.getElementById('assembly-display');
    els.integralCBadge = document.getElementById('integral-c-badge');
    els.btnBackspace = document.getElementById('btn-backspace');
    els.btnClear = document.getElementById('btn-clear');

    els.btnSkip = document.getElementById('btn-skip');
    els.btnSubmit = document.getElementById('btn-submit');
    els.keypadDock = document.getElementById('keypad-dock');
    els.quickRow = document.getElementById('quick-row');
    els.tabTrig = document.getElementById('tab-trig');
    els.tabNumbers = document.getElementById('tab-numbers');
    els.gridTrig = document.getElementById('grid-trig');
    els.gridNumbers = document.getElementById('grid-numbers');

    els.summaryView = document.getElementById('summary-view');
    els.scoreRingFg = document.getElementById('score-ring-fg');
    els.summaryScore = document.getElementById('summary-score');
    els.summaryRate = document.getElementById('summary-rate');
    els.summaryTitle = document.getElementById('summary-title');
    els.summarySubtitle = document.getElementById('summary-subtitle');
    els.wrongCountPill = document.getElementById('wrong-count-pill');
    els.wrongList = document.getElementById('wrong-list');
    els.btnRetryWrong = document.getElementById('btn-retry-wrong');
    els.btnNewRound = document.getElementById('btn-new-round');
  }

  // =========================================================================
  // Utilities & Safe Math HTML Formatting
  // =========================================================================
  function shuffle(array) {
    var copy = array.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatDisplayFormula(str) {
    return String(str || '').replace(/-/g, '−');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Formats definite integral bounds like "∫₀^(π/2)", "∫_(π/6)^(π/3)", "∫₀ᵃ", "∫₀¹"
   * into stacked textbook-style limits while safely escaping all text.
   */
  function renderPromptToElement(el, rawPrompt) {
    var display = formatDisplayFormula(rawPrompt);
    // Pattern 1: ∫_(lo)^(hi) or ∫_lo^(hi) or ∫_lo^hi
    var m1 = display.match(/^∫_(\([^)]+\)|[^\s^]+)\^(\([^)]+\)|[^\s]+)\s*(.*)$/);
    if (m1) {
      var lo = m1[1].replace(/^\((.*)\)$/, '$1');
      var hi = m1[2].replace(/^\((.*)\)$/, '$1');
      var rest = m1[3];
      el.innerHTML =
        '<span class="int-op"><span class="int-sym">∫</span><span class="int-limits"><span>' +
        escapeHtml(hi) + '</span><span>' + escapeHtml(lo) + '</span></span></span>' +
        escapeHtml(rest);
      return;
    }

    // Pattern 2: ∫₀^(hi) or ∫₀^hi
    var m2 = display.match(/^∫₀\^(\([^)]+\)|[^\s]+)\s*(.*)$/);
    if (m2) {
      var hi2 = m2[1].replace(/^\((.*)\)$/, '$1');
      var rest2 = m2[2];
      el.innerHTML =
        '<span class="int-op"><span class="int-sym">∫</span><span class="int-limits"><span>' +
        escapeHtml(hi2) + '</span><span>0</span></span></span>' +
        escapeHtml(rest2);
      return;
    }

    // Pattern 3: ∫₀ᵃ or ∫₀¹
    var m3 = display.match(/^∫₀([ᵃ¹²³])\s*(.*)$/);
    if (m3) {
      var hiMap = { 'ᵃ': 'a', '¹': '1', '²': '2', '³': '3' };
      el.innerHTML =
        '<span class="int-op"><span class="int-sym">∫</span><span class="int-limits"><span>' +
        escapeHtml(hiMap[m3[1]] || m3[1]) + '</span><span>0</span></span></span>' +
        escapeHtml(m3[2]);
      return;
    }

    el.textContent = display;
  }

  function pulseHaptic() {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(8);
      } catch (e) {
        // Ignore on unsupported devices
      }
    }
  }

  // =========================================================================
  // Build Static UI Controls (Categories & Math Keypad)
  // =========================================================================
  function buildCategoryBar() {
    els.categoryBar.innerHTML = '';
    QuestionsData.CATEGORIES.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-chip' + (cat.id === state.category ? ' is-active' : '');
      btn.dataset.category = cat.id;
      btn.textContent = cat.label;
      if (cat.title) {
        btn.title = cat.title;
        btn.setAttribute('aria-label', cat.title);
      }
      btn.addEventListener('click', function () {
        pulseHaptic();
        selectCategory(cat.id);
      });
      els.categoryBar.appendChild(btn);
    });
  }

  function createKeyButton(keyDef) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'math-key';
    btn.dataset.token = keyDef.token;
    btn.dataset.kind = keyDef.kind;
    btn.textContent = keyDef.label;
    btn.setAttribute('aria-label', keyDef.token);

    btn.addEventListener('click', function () {
      if (state.checked) return;
      pulseHaptic();
      btn.classList.add('is-pressed');
      window.setTimeout(function () {
        btn.classList.remove('is-pressed');
      }, 110);
      appendToken(keyDef.token);
    });

    return btn;
  }

  function buildKeypad() {
    els.quickRow.innerHTML = '';
    KeypadConfig.QUICK_KEYS.forEach(function (k) {
      els.quickRow.appendChild(createKeyButton(k));
    });

    els.gridTrig.innerHTML = '';
    KeypadConfig.TRIG_KEYS.forEach(function (k) {
      els.gridTrig.appendChild(createKeyButton(k));
    });

    els.gridNumbers.innerHTML = '';
    KeypadConfig.NUMBER_KEYS.forEach(function (k) {
      els.gridNumbers.appendChild(createKeyButton(k));
    });
  }

  function setActiveTab(tabName) {
    state.activeTab = tabName;
    var isTrig = tabName === 'trig';
    els.tabTrig.classList.toggle('is-active', isTrig);
    els.tabTrig.setAttribute('aria-selected', String(isTrig));
    els.tabNumbers.classList.toggle('is-active', !isTrig);
    els.tabNumbers.setAttribute('aria-selected', String(!isTrig));

    els.gridTrig.classList.toggle('hidden', !isTrig);
    els.gridNumbers.classList.toggle('hidden', isTrig);
  }

  // =========================================================================
  // Filter Selection & Question Pool Assembly
  // =========================================================================
  function selectMode(modeId) {
    if (state.quizMode === modeId) return;
    state.quizMode = modeId;
    var btns = els.modeBar.querySelectorAll('.seg-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('is-active', btns[i].dataset.mode === modeId);
    }
    startNewRound();
  }

  function selectDifficulty(diffId) {
    if (state.difficulty === diffId) return;
    state.difficulty = diffId;
    var btns = els.difficultyBar.querySelectorAll('.seg-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('is-active', btns[i].dataset.difficulty === diffId);
    }
    startNewRound();
  }

  function selectCategory(catId) {
    state.category = catId;
    var chips = els.categoryBar.querySelectorAll('.cat-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].classList.toggle('is-active', chips[i].dataset.category === catId);
    }
    startNewRound();
  }

  function pickFormulaQuestions(catId, diffId, count) {
    var pool = QuestionsData.QUESTION_BANK.filter(function (q) {
      // 'all' (전체 랜덤) excludes 'inverse' so inverse-trig only appears under '역삼각함수'
      var catOk = catId === 'all' ? q.category !== 'inverse' : q.category === catId;
      var diffOk = diffId === 'all' || q.difficulty === diffId;
      return catOk && diffOk;
    });
    return shuffle(pool).slice(0, Math.min(count, pool.length));
  }

  function pickQuestionsForSession() {
    var cat = state.category;
    var diff = state.difficulty;

    if (state.quizMode === 'formula') {
      var formulas = pickFormulaQuestions(cat, diff, ROUND_SIZE);
      // If a narrow (category + hard) formula slice has < 10 items, gracefully show all matching formulas
      return formulas;
    }

    if (state.quizMode === 'practice') {
      return PracticeData.generatePracticeSet(cat, diff, ROUND_SIZE);
    }

    // 'mixed' mode: 5 formula + 5 practice (auto-rebalancing if either side has fewer than 5)
    var half = Math.floor(ROUND_SIZE / 2);
    var fPart = pickFormulaQuestions(cat, diff, half);
    var pNeed = ROUND_SIZE - fPart.length;
    var pPart = PracticeData.generatePracticeSet(cat, diff, pNeed);
    if (fPart.length + pPart.length < ROUND_SIZE) {
      var extraF = pickFormulaQuestions(cat, diff, ROUND_SIZE - pPart.length);
      fPart = extraF;
    }
    return shuffle(fPart.concat(pPart)).slice(0, ROUND_SIZE);
  }

  function startNewRound() {
    state.isRetryMode = false;
    state.questions = pickQuestionsForSession();
    resetRoundProgress();
  }

  function startRetryWrongRound() {
    var wrongQuestions = state.results
      .filter(function (r) { return !r.isCorrect; })
      .map(function (r) { return r.question; });

    if (wrongQuestions.length === 0) {
      startNewRound();
      return;
    }

    state.isRetryMode = true;
    state.questions = shuffle(wrongQuestions);
    resetRoundProgress();
  }

  function resetRoundProgress() {
    state.currentIndex = 0;
    state.tokens = [];
    state.answeredCount = 0;
    state.correctCount = 0;
    state.checked = false;
    state.lastResult = null;
    state.results = [];

    els.summaryView.classList.add('hidden');
    els.quizView.classList.remove('hidden');
    els.retryBadge.classList.toggle('hidden', !state.isRetryMode);

    renderHeader();
    renderCurrentQuestion();
  }

  // =========================================================================
  // Rendering: Header, Question, Assembly, Feedback
  // =========================================================================
  function renderHeader() {
    var total = state.questions.length;
    var displayNum = Math.min(state.currentIndex + 1, total);
    els.progressText.textContent = displayNum + ' / ' + total;

    var progressPct = total > 0 ? Math.round((state.answeredCount / total) * 100) : 0;
    els.progressFill.style.width = progressPct + '%';
    els.progressBarWrap.setAttribute('aria-valuenow', String(progressPct));

    els.accuracyValue.classList.remove('is-low', 'is-mid');
    if (state.answeredCount === 0) {
      els.accuracyValue.textContent = '-';
    } else {
      var acc = Math.round((state.correctCount / state.answeredCount) * 100);
      els.accuracyValue.textContent = acc + '%';
      if (acc < 50) {
        els.accuracyValue.classList.add('is-low');
      } else if (acc < 80) {
        els.accuracyValue.classList.add('is-mid');
      }
    }
  }

  function renderCurrentQuestion() {
    var q = state.questions[state.currentIndex];
    if (!q) return;

    state.tokens = [];
    state.checked = false;
    state.lastResult = null;

    els.questionCard.style.animation = 'none';
    void els.questionCard.offsetWidth;
    els.questionCard.style.animation = '';

    els.questionStage.classList.remove('has-feedback');
    els.feedbackBox.classList.add('hidden');
    els.feedbackBox.classList.remove('is-correct', 'is-wrong', 'is-skipped');

    // Difficulty badge ('중' / '상')
    var isHard = q.difficulty === 'hard';
    els.questionDiffBadge.textContent = isHard ? '상' : '중';
    els.questionDiffBadge.classList.toggle('is-hard', isHard);
    els.questionDiffBadge.classList.toggle('is-medium', !isHard);

    // Quiz type tag ('실전' / '공식')
    var isPractice = q.quizType === 'practice';
    els.questionTypeTag.textContent = isPractice ? '실전' : '공식';
    els.questionTypeTag.classList.toggle('is-practice', isPractice);

    els.questionCatTag.textContent = CATEGORY_LABELS[q.category] || q.category;
    els.questionSublabel.textContent = q.sublabel || '';

    if (q.condition) {
      els.questionCondition.textContent = formatDisplayFormula(q.condition);
      els.questionCondition.classList.remove('hidden');
    } else {
      els.questionCondition.classList.add('hidden');
    }

    renderPromptToElement(els.questionPrompt, q.prompt);

    if (q.formatHint) {
      els.questionFormatHint.textContent = q.formatHint;
      els.questionFormatHint.classList.remove('hidden');
    } else {
      els.questionFormatHint.classList.add('hidden');
    }

    els.integralCBadge.classList.toggle('hidden', !q.isIntegral);
    els.assemblyPlaceholder.textContent = isPractice
      ? '숫자·연산 키패드로 계산 값을 입력하세요'
      : '아래 키패드로 공식을 조립하세요';

    // Smart tab auto-selection: numeric practice & interval questions -> numbers tab; formulas -> trig tab
    if (q.mode === 'numeric' || q.mode === 'interval') {
      setActiveTab('numbers');
    } else {
      setActiveTab('trig');
    }

    els.keypadDock.classList.remove('is-locked');
    els.btnSkip.classList.remove('hidden');
    els.btnSubmit.classList.remove('is-next');
    els.btnSubmit.textContent = '정답 확인';

    renderAssembly();
    renderHeader();
  }

  function renderAssembly() {
    var hasTokens = state.tokens.length > 0;
    var isSkipped = state.checked && state.lastResult && state.lastResult.skipped;
    var formatted = KeypadConfig.formatTokens(state.tokens);

    els.assemblyPlaceholder.classList.toggle('hidden', hasTokens || isSkipped);
    els.assemblyDisplay.textContent = isSkipped && !hasTokens ? '스킵함' : formatted;

    els.assemblyBox.classList.toggle('has-value', hasTokens && !state.checked);
    els.assemblyBox.classList.remove('state-correct', 'state-wrong', 'state-skipped');

    if (state.checked && state.lastResult) {
      if (state.lastResult.skipped) {
        els.assemblyBox.classList.add('state-skipped');
      } else {
        els.assemblyBox.classList.add(state.lastResult.isCorrect ? 'state-correct' : 'state-wrong');
      }
    }

    els.btnBackspace.disabled = !hasTokens || state.checked;
    els.btnClear.disabled = !hasTokens || state.checked;

    if (!state.checked) {
      els.btnSubmit.disabled = !hasTokens;
    } else {
      els.btnSubmit.disabled = false;
    }

    els.assemblyScroll.scrollLeft = els.assemblyScroll.scrollWidth;
  }

  // =========================================================================
  // Token Editing
  // =========================================================================
  function appendToken(token) {
    if (state.checked) return;
    if (state.tokens.length >= 48) return;
    state.tokens.push(token);
    renderAssembly();
  }

  function removeLastToken() {
    if (state.checked || state.tokens.length === 0) return;
    pulseHaptic();
    state.tokens.pop();
    renderAssembly();
  }

  function clearTokens() {
    if (state.checked || state.tokens.length === 0) return;
    pulseHaptic();
    state.tokens = [];
    renderAssembly();
  }

  // =========================================================================
  // Answer Submission & Feedback (with Step-by-Step Solution)
  // =========================================================================
  function handleSubmitOrNext() {
    if (!state.checked) {
      checkCurrentAnswer();
    } else {
      advanceQuestion();
    }
  }

  function checkCurrentAnswer() {
    if (state.tokens.length === 0 || state.checked) return;
    var q = state.questions[state.currentIndex];
    var evalResult = Evaluator.checkAnswer(q, state.tokens);
    var userFormatted = KeypadConfig.formatTokens(state.tokens);

    state.checked = true;
    state.lastResult = evalResult;
    state.answeredCount += 1;
    if (evalResult.isCorrect) {
      state.correctCount += 1;
    }

    state.results.push({
      question: q,
      userFormatted: userFormatted + (q.isIntegral ? ' + C' : ''),
      isCorrect: evalResult.isCorrect,
      skipped: false
    });

    pulseHaptic();
    renderAssembly();
    renderHeader();
    renderFeedback(q, evalResult);

    els.keypadDock.classList.add('is-locked');
    els.btnSkip.classList.add('hidden');
    els.btnSubmit.classList.add('is-next');
    var isLast = state.currentIndex >= state.questions.length - 1;
    els.btnSubmit.textContent = isLast ? '결과 보기 →' : '다음 문제 →';
  }

  function skipCurrentQuestion() {
    if (state.checked) return;
    var q = state.questions[state.currentIndex];
    if (!q) return;

    var skipResult = { isCorrect: false, skipped: true, reason: 'skipped' };
    state.checked = true;
    state.lastResult = skipResult;
    state.answeredCount += 1;

    state.results.push({
      question: q,
      userFormatted: '스킵함',
      isCorrect: false,
      skipped: true
    });

    pulseHaptic();
    renderAssembly();
    renderHeader();
    renderFeedback(q, skipResult);

    els.keypadDock.classList.add('is-locked');
    els.btnSkip.classList.add('hidden');
    els.btnSubmit.classList.add('is-next');
    els.btnSubmit.disabled = false;
    var isLast = state.currentIndex >= state.questions.length - 1;
    els.btnSubmit.textContent = isLast ? '결과 보기 →' : '다음 문제 →';
  }

  function renderFeedback(question, evalResult) {
    els.questionStage.classList.add('has-feedback');
    els.feedbackBox.classList.remove('hidden', 'is-correct', 'is-wrong', 'is-skipped');

    var modelDisplay = formatDisplayFormula(question.answer) + (question.isIntegral ? ' + C' : '');

    if (evalResult.isCorrect) {
      els.feedbackBox.classList.add('is-correct');
      els.feedbackIcon.textContent = '✓';
      els.feedbackTitle.textContent = '정답입니다!';
      els.feedbackSub.textContent = evalResult.reason === 'math_equiv' ? '동치 수식·값 인정' : '';
      els.feedbackModelRow.classList.add('hidden');
    } else if (evalResult.skipped) {
      els.feedbackBox.classList.add('is-skipped');
      els.feedbackIcon.textContent = '↷';
      els.feedbackTitle.textContent = '스킵 — 정답을 확인하세요';
      els.feedbackSub.textContent = '오답 노트에 자동 저장';
      els.feedbackModelAnswer.textContent = modelDisplay;
      els.feedbackModelRow.classList.remove('hidden');
    } else {
      els.feedbackBox.classList.add('is-wrong');
      els.feedbackIcon.textContent = '✕';
      els.feedbackTitle.textContent = '오답입니다';

      if (evalResult.reason === 'must_evaluate') {
        els.feedbackSub.textContent = '삼각함수를 계산한 최종 값을 입력하세요';
      } else if (evalResult.reason === 'form_forbidden' || evalResult.reason === 'form_missing') {
        els.feedbackSub.textContent = '공식 변형 형태로 입력해 주세요';
      } else if (evalResult.reason === 'syntax' || evalResult.reason === 'interval_syntax') {
        els.feedbackSub.textContent = '수식 괄호·형식을 확인해 주세요';
      } else {
        els.feedbackSub.textContent = '';
      }

      els.feedbackModelAnswer.textContent = modelDisplay;
      els.feedbackModelRow.classList.remove('hidden');
    }

    // Practice questions display step-by-step solution (대입식 -> 중간 계산 -> 최종 값)
    if (question.steps && question.steps.length > 0) {
      els.feedbackTip.classList.add('hidden');
      els.feedbackSteps.innerHTML = '';
      question.steps.forEach(function (stepText, idx) {
        var li = document.createElement('li');
        li.className = 'feedback-step-item';
        var numSpan = document.createElement('span');
        numSpan.className = 'step-num';
        numSpan.textContent = String(idx + 1);
        var txtSpan = document.createElement('span');
        txtSpan.className = 'step-text';
        txtSpan.textContent = formatDisplayFormula(stepText);
        li.appendChild(numSpan);
        li.appendChild(txtSpan);
        els.feedbackSteps.appendChild(li);
      });
      els.feedbackSteps.classList.remove('hidden');
    } else {
      els.feedbackSteps.classList.add('hidden');
      els.feedbackTip.textContent = '💡 ' + (question.tip || '');
      els.feedbackTip.classList.toggle('hidden', !question.tip);
    }

    els.questionStage.scrollTop = els.questionStage.scrollHeight;
  }

  function advanceQuestion() {
    pulseHaptic();
    if (state.currentIndex < state.questions.length - 1) {
      state.currentIndex += 1;
      renderCurrentQuestion();
    } else {
      renderSummary();
    }
  }

  // =========================================================================
  // Round Completion Summary Screen
  // =========================================================================
  function renderSummary() {
    els.quizView.classList.add('hidden');
    els.summaryView.classList.remove('hidden');

    var total = state.results.length;
    var correct = state.correctCount;
    var rate = total > 0 ? Math.round((correct / total) * 100) : 0;
    var wrongItems = state.results.filter(function (r) { return !r.isCorrect; });

    els.summaryScore.textContent = correct + ' / ' + total;
    els.summaryRate.textContent = rate + '%';

    var circumference = 2 * Math.PI * 42;
    var targetOffset = circumference * (1 - rate / 100);
    els.scoreRingFg.style.strokeDashoffset = String(circumference);
    els.scoreRingFg.style.stroke = rate >= 80 ? '#34d399' : (rate >= 50 ? '#fbbf24' : '#fb7185');
    els.summaryRate.style.color = els.scoreRingFg.style.stroke;

    window.requestAnimationFrame(function () {
      els.scoreRingFg.style.strokeDashoffset = String(targetOffset);
    });

    if (rate === 100) {
      els.summaryTitle.textContent = '완벽해요! 만점 달성';
      els.summarySubtitle.textContent = '이번 세트의 모든 문제를 정확히 풀어냈습니다.';
    } else if (rate >= 80) {
      els.summaryTitle.textContent = '훌륭한 실력이에요!';
      els.summarySubtitle.textContent = '틀린 ' + wrongItems.length + '문제만 한 번 더 점검하면 완벽해집니다.';
    } else if (rate >= 50) {
      els.summaryTitle.textContent = '좋은 흐름이에요!';
      els.summarySubtitle.textContent = '헷갈린 공식·풀이를 오답 노트로 바로 복습해 보세요.';
    } else {
      els.summaryTitle.textContent = '반복 학습이 핵심!';
      els.summarySubtitle.textContent = '아래 모범 답안과 풀이를 확인하고 틀린 문제만 다시 풀어보세요.';
    }

    var wrongOnlyCount = wrongItems.filter(function (r) { return !r.skipped; }).length;
    var skippedCount = wrongItems.filter(function (r) { return r.skipped; }).length;

    els.wrongCountPill.classList.toggle('is-perfect', wrongItems.length === 0);
    if (wrongItems.length === 0) {
      els.wrongCountPill.textContent = '오답 0개';
    } else if (skippedCount > 0 && wrongOnlyCount > 0) {
      els.wrongCountPill.textContent = '오답 ' + wrongOnlyCount + ' · 스킵 ' + skippedCount;
    } else if (skippedCount > 0) {
      els.wrongCountPill.textContent = '스킵 ' + skippedCount + '문제';
    } else {
      els.wrongCountPill.textContent = '오답 ' + wrongOnlyCount + '문제';
    }

    els.wrongList.innerHTML = '';

    if (wrongItems.length === 0) {
      var perfectCard = document.createElement('div');
      perfectCard.className = 'perfect-card';
      perfectCard.innerHTML =
        '<div class="perfect-emoji" aria-hidden="true">🏆</div>' +
        '<div class="perfect-text">틀린 문제가 하나도 없습니다!<br>새 10문제 세트로 실력을 이어가 보세요.</div>';
      els.wrongList.appendChild(perfectCard);
      els.btnRetryWrong.classList.add('hidden');
    } else {
      wrongItems.forEach(function (item) {
        var q = item.question;
        var modelAns = formatDisplayFormula(q.answer) + (q.isIntegral ? ' + C' : '');

        var card = document.createElement('article');
        card.className = 'wrong-item';

        var topRow = document.createElement('div');
        topRow.className = 'wrong-item-q';

        var promptWrap = document.createElement('div');
        promptWrap.className = 'wrong-prompt-wrap';

        var promptEl = document.createElement('div');
        promptEl.className = 'wrong-prompt math-font';
        renderPromptToElement(promptEl, q.prompt);
        promptWrap.appendChild(promptEl);

        if (q.condition) {
          var condEl = document.createElement('div');
          condEl.className = 'wrong-cond math-font';
          condEl.textContent = formatDisplayFormula(q.condition);
          promptWrap.appendChild(condEl);
        }

        var badges = document.createElement('div');
        badges.className = 'wrong-badges';

        var diffEl = document.createElement('span');
        diffEl.className = 'diff-badge ' + (q.difficulty === 'hard' ? 'is-hard' : 'is-medium');
        diffEl.textContent = q.difficulty === 'hard' ? '상' : '중';
        badges.appendChild(diffEl);

        var catEl = document.createElement('span');
        catEl.className = 'wrong-cat';
        catEl.textContent = q.sublabel || CATEGORY_LABELS[q.category];
        badges.appendChild(catEl);

        topRow.appendChild(promptWrap);
        topRow.appendChild(badges);

        var compare = document.createElement('div');
        compare.className = 'wrong-compare';

        var mineCell = document.createElement('div');
        mineCell.className = item.skipped ? 'compare-cell is-skipped' : 'compare-cell is-mine';
        mineCell.innerHTML = item.skipped
          ? '<span class="compare-label">스킵</span>'
          : '<span class="compare-label">내 답안</span>';
        var mineFormula = document.createElement('span');
        mineFormula.className = 'compare-formula math-font';
        mineFormula.textContent = item.userFormatted;
        mineCell.appendChild(mineFormula);

        var ansCell = document.createElement('div');
        ansCell.className = 'compare-cell is-ans';
        ansCell.innerHTML = '<span class="compare-label">정답</span>';
        var ansFormula = document.createElement('span');
        ansFormula.className = 'compare-formula math-font';
        ansFormula.textContent = modelAns;
        ansCell.appendChild(ansFormula);

        compare.appendChild(mineCell);
        compare.appendChild(ansCell);

        card.appendChild(topRow);
        card.appendChild(compare);

        if (q.steps && q.steps.length > 0) {
          var stepList = document.createElement('ol');
          stepList.className = 'feedback-steps';
          q.steps.forEach(function (st, idx) {
            var li = document.createElement('li');
            li.className = 'feedback-step-item';
            li.innerHTML = '<span class="step-num">' + (idx + 1) + '</span>';
            var sp = document.createElement('span');
            sp.className = 'step-text';
            sp.textContent = formatDisplayFormula(st);
            li.appendChild(sp);
            stepList.appendChild(li);
          });
          card.appendChild(stepList);
        } else if (q.tip) {
          var tipEl = document.createElement('div');
          tipEl.className = 'wrong-item-tip';
          tipEl.textContent = '💡 ' + q.tip;
          card.appendChild(tipEl);
        }

        els.wrongList.appendChild(card);
      });

      els.btnRetryWrong.textContent = (skippedCount > 0 ? '틀린·스킵 문제 다시 풀기' : '틀린 문제만 다시 풀기') +
        ' (' + wrongItems.length + '문제)';
      els.btnRetryWrong.classList.remove('hidden');
    }
  }

  // =========================================================================
  // Event Wiring & Bootstrap
  // =========================================================================
  function bindEvents() {
    var modeBtns = els.modeBar.querySelectorAll('.seg-btn');
    for (var i = 0; i < modeBtns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          pulseHaptic();
          selectMode(btn.dataset.mode);
        });
      })(modeBtns[i]);
    }

    var diffBtns = els.difficultyBar.querySelectorAll('.seg-btn');
    for (var j = 0; j < diffBtns.length; j++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          pulseHaptic();
          selectDifficulty(btn.dataset.difficulty);
        });
      })(diffBtns[j]);
    }

    els.btnBackspace.addEventListener('click', removeLastToken);
    els.btnClear.addEventListener('click', clearTokens);
    els.btnSkip.addEventListener('click', skipCurrentQuestion);
    els.btnSubmit.addEventListener('click', handleSubmitOrNext);

    els.tabTrig.addEventListener('click', function () {
      pulseHaptic();
      setActiveTab('trig');
    });

    els.tabNumbers.addEventListener('click', function () {
      pulseHaptic();
      setActiveTab('numbers');
    });

    els.btnRetryWrong.addEventListener('click', function () {
      pulseHaptic();
      startRetryWrongRound();
    });

    els.btnNewRound.addEventListener('click', function () {
      pulseHaptic();
      startNewRound();
    });
  }

  function init() {
    cacheElements();
    buildCategoryBar();
    buildKeypad();
    bindEvents();
    startNewRound();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
