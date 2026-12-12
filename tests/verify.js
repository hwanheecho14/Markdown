/**
 * Automated verification suite for TrigQuiz:
 * 1. Verifies >= 45 questions exist and each category has >= 10 questions
 * 2. Verifies every question's canonical answer can be typed using ONLY KeypadConfig tokens
 * 3. Verifies every canonical answer & accepted variant passes checkAnswer()
 * 4. Verifies mathematically equivalent non-listed expressions pass via AST numeric equivalence
 * 5. Verifies wrong answers and trivial LHS echoes are rejected
 * 6. Verifies formatTokens() formatting quality
 *
 * Works in Node.js (`node tests/verify.js`) or in browser via `window.TrigQuizVerify()`.
 */
(function (root) {
  'use strict';

  var isNode = typeof module === 'object' && module.exports;
  var KeypadConfig = isNode ? require('../js/keypad-config.js') : root.TrigQuiz.KeypadConfig;
  var Questions = isNode ? require('../js/questions.js') : root.TrigQuiz.Questions;
  var Evaluator = isNode ? require('../js/evaluator.js') : root.TrigQuiz.Evaluator;

  function canConstructFromKeypad(answerStr) {
    var norm = Evaluator.normalizeString(answerStr);
    // Greedy longest-token match using ALL_KEY_TOKENS
    var sortedTokens = KeypadConfig.ALL_KEY_TOKENS.slice().sort(function (a, b) {
      return b.length - a.length;
    });
    var pos = 0;
    var assembled = [];
    while (pos < norm.length) {
      var matched = null;
      for (var i = 0; i < sortedTokens.length; i++) {
        var tok = sortedTokens[i];
        if (norm.slice(pos, pos + tok.length) === tok) {
          matched = tok;
          break;
        }
      }
      if (!matched) {
        return { ok: false, stuckAt: norm.slice(pos) };
      }
      assembled.push(matched);
      pos += matched.length;
    }
    return { ok: true, tokens: assembled };
  }

  function runTests() {
    var failures = [];
    var passed = 0;

    function assert(cond, msg) {
      if (cond) {
        passed++;
      } else {
        failures.push(msg);
      }
    }

    var bank = Questions.QUESTION_BANK;
    assert(bank.length >= 45, 'Expected >= 45 questions, got ' + bank.length);

    // Check category counts & uniqueness
    var seenIds = {};
    var catCounts = {};
    bank.forEach(function (q) {
      assert(!seenIds[q.id], 'Duplicate question id: ' + q.id);
      seenIds[q.id] = true;
      catCounts[q.category] = (catCounts[q.category] || 0) + 1;
    });

    ['identities', 'inverse', 'derivatives', 'integrals'].forEach(function (cat) {
      assert((catCounts[cat] || 0) >= 10, 'Category ' + cat + ' has fewer than 10 questions: ' + catCounts[cat]);
    });

    // Check every question's answer typability & accepted answers
    bank.forEach(function (q) {
      var construct = canConstructFromKeypad(q.answer);
      assert(construct.ok, '[' + q.id + '] Canonical answer not typable on keypad: ' + q.answer + ' (stuck at: ' + construct.stuckAt + ')');

      if (construct.ok) {
        var resFromTokens = Evaluator.checkAnswer(q, construct.tokens);
        assert(resFromTokens.isCorrect, '[' + q.id + '] Constructed tokens failed checkAnswer: ' + q.answer + ' -> ' + resFromTokens.reason);
      }

      // Every accepted variant must pass & parse cleanly
      (q.accepted || []).forEach(function (variant) {
        var res = Evaluator.checkAnswer(q, variant);
        assert(res.isCorrect, '[' + q.id + '] Accepted variant failed: ' + variant + ' (' + res.reason + ')');

        if (q.mode === 'interval') {
          assert(Evaluator.parseIntervalSet(variant) !== null, '[' + q.id + '] Interval failed to parse: ' + variant);
        } else {
          assert(Evaluator.parseExpression(variant) !== null, '[' + q.id + '] Expression failed to parse: ' + variant);
        }
      });
    });

    // Helper to lookup question by id
    function byId(id) {
      for (var i = 0; i < bank.length; i++) {
        if (bank[i].id === id) return bank[i];
      }
      return null;
    }

    // Mathematical equivalence tests (not listed verbatim in accepted[])
    var equivCases = [
      // cos 2x equivalents
      ['id-05', '-sin²x + cos²x', true],
      ['id-05', '-1 + 2cos²x', true],
      ['id-05', '-2sin²x + 1', true],
      ['id-05', 'cos 2x', false], // echo forbidden!
      // sin²x half-angle equivalents
      ['id-07', '(1/2) - (1/2)cos(2x)', true],
      ['id-07', '(-cos 2x + 1)/2', true],
      ['id-07', 'sin²x', false], // echo forbidden!
      ['id-07', '(1 + cos 2x)/2', false], // wrong sign!
      // sin(A+B) reordered
      ['id-09', 'sin(B)cos(A) + cos(B)sin(A)', true],
      ['id-09', 'sin(A + B)', false], // echo forbidden!
      // sin A cos B reordered
      ['id-12', '(sin(A - B) + sin(A + B))/2', true],
      ['id-12', 'sin A cos B', false], // echo forbidden!
      // cos(arcsin x)
      ['inv-03', '√(-x² + 1)', true],
      ['inv-03', 'cos(arcsin x)', false], // echo forbidden!
      // Interval equivalence
      ['inv-10', '[-(1/2)π, (1/2)π]', true],
      ['inv-10', '(-π/2, π/2)', false], // open vs closed!
      ['inv-12', '(-π/2, π/2)', true],
      ['inv-12', '[-π/2, π/2]', false], // closed vs open!
      // d/dx (arcsec x): missing |x| MUST fail!
      ['der-11', '1/(|x|√(x² - 1))', true],
      ['der-11', '1/(√(x² - 1)|x|)', true],
      ['der-11', '1/(x√(x² - 1))', false], // missing abs fails on negative x!
      // ∫ tan x dx equivalents
      ['int-07', '-ln|cos x|', true],
      ['int-07', 'ln|sec x|', true],
      ['int-07', 'ln|cos x|', false], // wrong sign!
      // ∫ sec x dx equivalents
      ['int-09', 'ln|tan x + sec x|', true],
      ['int-09', '-ln|sec x - tan x|', true],
      ['int-09', 'ln|sec x - tan x|', false],
      // ∫ 1/(a² + x²) dx equivalents
      ['int-14', '(1/a)arctan(x/a)', true],
      ['int-14', '1/a arctan(x/a)', true],
      ['int-14', 'arctan(x/a)/a', true],
      ['int-14', 'arctan(x/a)', false], // missing 1/a!
      // ∫ sin²x dx equivalents
      ['int-17', 'x/2 - (1/2)sin x cos x', true],
      ['int-17', '(2x - sin(2x))/4', true],
      ['int-17', 'x/2 + sin(2x)/4', false] // wrong sign!
    ];

    equivCases.forEach(function (tc) {
      var q = byId(tc[0]);
      var res = Evaluator.checkAnswer(q, tc[1]);
      assert(
        res.isCorrect === tc[2],
        'Equiv test failed for [' + tc[0] + '] input "' + tc[1] + '": expected ' + tc[2] + ', got ' + res.isCorrect + ' (' + res.reason + ')'
      );
    });

    // Formatting tests
    assert(KeypadConfig.formatTokens(['2', 'sin', 'x', 'cos', 'x']) === '2sin x cos x', 'formatTokens 2sin x cos x');
    assert(KeypadConfig.formatTokens(['|', 'x', '|', '-', '1']) === '|x| − 1', 'formatTokens |x| - 1');
    assert(KeypadConfig.formatTokens(['[', '-', 'π', '/', '2', ',', 'π', '/', '2', ']']) === '[−π/2, π/2]', 'formatTokens [-π/2, π/2]');
    assert(KeypadConfig.formatTokens(['-', 'ln', '|', 'cos', 'x', '|']) === '−ln|cos x|', 'formatTokens -ln|cos x|');

    var summary = {
      totalQuestions: bank.length,
      categoryCounts: catCounts,
      passed: passed,
      failed: failures.length,
      failures: failures
    };

    if (isNode) {
      console.log(JSON.stringify(summary, null, 2));
      if (failures.length > 0) {
        process.exit(1);
      }
    }
    return summary;
  }

  if (isNode) {
    runTests();
  } else {
    root.TrigQuizVerify = runTests;
  }
})(typeof self !== 'undefined' ? self : this);
