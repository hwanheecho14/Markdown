(function (root) {
  'use strict';

  var KeypadConfig = root.TrigQuiz.KeypadConfig;
  var QuestionsData = root.TrigQuiz.Questions;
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
    category: 'all',
    isRetryMode: false,
    questions: [],
    currentIndex: 0,
    tokens: [],
    answeredCount: 0,
    correctCount: 0,
    checked: false,
    lastResult: null,
    results: [], // { question, userFormatted, isCorrect }
    activeTab: 'trig'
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
    els.categoryBar = document.getElementById('category-bar');

    els.quizView = document.getElementById('quiz-view');
    els.questionStage = document.getElementById('question-stage');
    els.questionCard = document.getElementById('question-card');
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

    els.assemblyBox = document.getElementById('assembly-box');
    els.assemblyScroll = document.getElementById('assembly-scroll');
    els.assemblyPlaceholder = document.getElementById('assembly-placeholder');
    els.assemblyDisplay = document.getElementById('assembly-display');
    els.integralCBadge = document.getElementById('integral-c-badge');
    els.btnBackspace = document.getElementById('btn-backspace');
    els.btnClear = document.getElementById('btn-clear');

    els.btnSubmit = document.getElementById('btn-submit');
    els.keypadDock = document.getElementById('keypad-dock');
    els.quickRow = document.getElementById('quick-row');
    els.tabTrig = document.getElementById('tab-trig');
    els.tabSymbols = document.getElementById('tab-symbols');
    els.gridTrig = document.getElementById('grid-trig');
    els.gridSymbols = document.getElementById('grid-symbols');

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
  // Utilities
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

    els.gridSymbols.innerHTML = '';
    KeypadConfig.SYMBOL_KEYS.forEach(function (k) {
      els.gridSymbols.appendChild(createKeyButton(k));
    });
  }

  function setActiveTab(tabName) {
    state.activeTab = tabName;
    var isTrig = tabName === 'trig';
    els.tabTrig.classList.toggle('is-active', isTrig);
    els.tabTrig.setAttribute('aria-selected', String(isTrig));
    els.tabSymbols.classList.toggle('is-active', !isTrig);
    els.tabSymbols.setAttribute('aria-selected', String(!isTrig));

    els.gridTrig.classList.toggle('hidden', !isTrig);
    els.gridSymbols.classList.toggle('hidden', isTrig);
  }

  // =========================================================================
  // Round Lifecycle
  // =========================================================================
  function selectCategory(catId) {
    state.category = catId;
    var chips = els.categoryBar.querySelectorAll('.cat-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].classList.toggle('is-active', chips[i].dataset.category === catId);
    }
    startNewRound();
  }

  function pickQuestionsForCategory(catId) {
    var pool = catId === 'all'
      ? QuestionsData.QUESTION_BANK
      : QuestionsData.QUESTION_BANK.filter(function (q) {
          return q.category === catId;
        });

    var shuffled = shuffle(pool);
    return shuffled.slice(0, Math.min(ROUND_SIZE, shuffled.length));
  }

  function startNewRound() {
    state.isRetryMode = false;
    state.questions = pickQuestionsForCategory(state.category);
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

    // Re-trigger subtle card entrance animation
    els.questionCard.style.animation = 'none';
    void els.questionCard.offsetWidth;
    els.questionCard.style.animation = '';

    els.questionStage.classList.remove('has-feedback');
    els.feedbackBox.classList.add('hidden');
    els.feedbackBox.classList.remove('is-correct', 'is-wrong');

    els.questionCatTag.textContent = CATEGORY_LABELS[q.category] || q.category;
    els.questionSublabel.textContent = q.sublabel || '';

    if (q.condition) {
      els.questionCondition.textContent = formatDisplayFormula(q.condition);
      els.questionCondition.classList.remove('hidden');
    } else {
      els.questionCondition.classList.add('hidden');
    }

    els.questionPrompt.textContent = formatDisplayFormula(q.prompt);

    if (q.formatHint) {
      els.questionFormatHint.textContent = q.formatHint;
      els.questionFormatHint.classList.remove('hidden');
    } else {
      els.questionFormatHint.classList.add('hidden');
    }

    els.integralCBadge.classList.toggle('hidden', !q.isIntegral);

    // Smart tab ergonomics: interval questions need [, ], ',', π, 0 immediately
    if (q.mode === 'interval') {
      setActiveTab('symbols');
    } else {
      setActiveTab('trig');
    }

    els.keypadDock.classList.remove('is-locked');
    els.btnSubmit.classList.remove('is-next');
    els.btnSubmit.textContent = '정답 확인';

    renderAssembly();
    renderHeader();
  }

  function renderAssembly() {
    var hasTokens = state.tokens.length > 0;
    var formatted = KeypadConfig.formatTokens(state.tokens);

    els.assemblyPlaceholder.classList.toggle('hidden', hasTokens);
    els.assemblyDisplay.textContent = formatted;

    els.assemblyBox.classList.toggle('has-value', hasTokens && !state.checked);
    els.assemblyBox.classList.remove('state-correct', 'state-wrong');

    if (state.checked && state.lastResult) {
      els.assemblyBox.classList.add(state.lastResult.isCorrect ? 'state-correct' : 'state-wrong');
    }

    els.btnBackspace.disabled = !hasTokens || state.checked;
    els.btnClear.disabled = !hasTokens || state.checked;

    if (!state.checked) {
      els.btnSubmit.disabled = !hasTokens;
    } else {
      els.btnSubmit.disabled = false;
    }

    // Keep latest token visible in horizontal overflow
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
  // Answer Submission & Feedback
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
      isCorrect: evalResult.isCorrect
    });

    pulseHaptic();
    renderAssembly();
    renderHeader();
    renderFeedback(q, evalResult);

    els.keypadDock.classList.add('is-locked');
    els.btnSubmit.classList.add('is-next');
    var isLast = state.currentIndex >= state.questions.length - 1;
    els.btnSubmit.textContent = isLast ? '결과 보기 →' : '다음 문제 →';
  }

  function renderFeedback(question, evalResult) {
    els.questionStage.classList.add('has-feedback');
    els.feedbackBox.classList.remove('hidden', 'is-correct', 'is-wrong');

    var modelDisplay = formatDisplayFormula(question.answer) + (question.isIntegral ? ' + C' : '');

    if (evalResult.isCorrect) {
      els.feedbackBox.classList.add('is-correct');
      els.feedbackIcon.textContent = '✓';
      els.feedbackTitle.textContent = '정답입니다!';
      els.feedbackSub.textContent = evalResult.reason === 'math_equiv' ? '동치 수식 인정' : '';
      els.feedbackModelRow.classList.add('hidden');
      els.feedbackTip.textContent = '💡 ' + question.tip;
    } else {
      els.feedbackBox.classList.add('is-wrong');
      els.feedbackIcon.textContent = '✕';
      els.feedbackTitle.textContent = '오답입니다';

      if (evalResult.reason === 'form_forbidden' || evalResult.reason === 'form_missing') {
        els.feedbackSub.textContent = '공식 변형 형태로 입력해 주세요';
      } else if (evalResult.reason === 'syntax' || evalResult.reason === 'interval_syntax') {
        els.feedbackSub.textContent = '수식 괄호·형식을 확인해 주세요';
      } else {
        els.feedbackSub.textContent = '';
      }

      els.feedbackModelAnswer.textContent = modelDisplay;
      els.feedbackModelRow.classList.remove('hidden');
      els.feedbackTip.textContent = '💡 ' + question.tip;
    }

    // Ensure feedback card is scrolled into view on compact viewports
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

    // Animate SVG progress ring (r=42 -> circumference ~ 263.89)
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
      els.summarySubtitle.textContent = '이번 세트의 모든 삼각함수 공식을 정확히 암기하셨습니다.';
    } else if (rate >= 80) {
      els.summaryTitle.textContent = '훌륭한 실력이에요!';
      els.summarySubtitle.textContent = '틀린 ' + wrongItems.length + '개 공식만 한 번 더 점검하면 완벽해집니다.';
    } else if (rate >= 50) {
      els.summaryTitle.textContent = '좋은 흐름이에요!';
      els.summarySubtitle.textContent = '헷갈린 공식을 오답 노트로 바로 복습해 보세요.';
    } else {
      els.summaryTitle.textContent = '반복 암기가 핵심!';
      els.summarySubtitle.textContent = '아래 모범 답안과 팁을 확인하고 틀린 문제만 다시 풀어보세요.';
    }

    els.wrongCountPill.classList.toggle('is-perfect', wrongItems.length === 0);
    els.wrongCountPill.textContent = wrongItems.length === 0
      ? '오답 0개'
      : '오답 ' + wrongItems.length + '문제';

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

        var promptEl = document.createElement('div');
        promptEl.className = 'wrong-prompt math-font';
        promptEl.textContent = formatDisplayFormula(q.prompt);

        var catEl = document.createElement('span');
        catEl.className = 'wrong-cat';
        catEl.textContent = q.sublabel || CATEGORY_LABELS[q.category];

        topRow.appendChild(promptEl);
        topRow.appendChild(catEl);

        var compare = document.createElement('div');
        compare.className = 'wrong-compare';

        var mineCell = document.createElement('div');
        mineCell.className = 'compare-cell is-mine';
        mineCell.innerHTML = '<span class="compare-label">내 답안</span>';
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

        var tipEl = document.createElement('div');
        tipEl.className = 'wrong-item-tip';
        tipEl.textContent = '💡 ' + q.tip;

        card.appendChild(topRow);
        card.appendChild(compare);
        card.appendChild(tipEl);
        els.wrongList.appendChild(card);
      });

      els.btnRetryWrong.textContent = '틀린 문제만 다시 풀기 (' + wrongItems.length + '문제)';
      els.btnRetryWrong.classList.remove('hidden');
    }
  }

  // =========================================================================
  // Event Wiring & Bootstrap
  // =========================================================================
  function bindEvents() {
    els.btnBackspace.addEventListener('click', removeLastToken);
    els.btnClear.addEventListener('click', clearTokens);
    els.btnSubmit.addEventListener('click', handleSubmitOrNext);

    els.tabTrig.addEventListener('click', function () {
      pulseHaptic();
      setActiveTab('trig');
    });

    els.tabSymbols.addEventListener('click', function () {
      pulseHaptic();
      setActiveTab('symbols');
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
