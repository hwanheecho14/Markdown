/**
 * Automated verification suite for TrigQuiz (Formula + Practice + Dynamic Generators):
 * 1. Verifies all 63 formula questions (difficulty tags, keypad typability, accepted forms, equivalences)
 * 2. Verifies all 24 fixed practice questions + 240 dynamically generated instances from all 12 generators
 * 3. Verifies numeric equivalence (e.g. √3/2 vs 1/2×√3, 1/√3 vs √3/3, ln(2)/2 vs ln(√2), ³, e, leading =)
 * 4. Verifies anti-echo / anti-unevaluated-trig guards
 * 5. Verifies practice sets can fill 10 unique questions across difficulty & category filters
 *
 * Works in Node.js (`node tests/verify.js`) or in browser via `window.TrigQuizVerify()`.
 */
(function (root) {
  'use strict';

  var isNode = typeof module === 'object' && module.exports;
  var KeypadConfig = isNode ? require('../js/keypad-config.js') : root.TrigQuiz.KeypadConfig;
  var Questions = isNode ? require('../js/questions.js') : root.TrigQuiz.Questions;
  var Practice = isNode ? require('../js/practice.js') : root.TrigQuiz.Practice;
  var Evaluator = isNode ? require('../js/evaluator.js') : root.TrigQuiz.Evaluator;

  function canConstructFromKeypad(answerStr) {
    var norm = Evaluator.normalizeString(answerStr);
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
      if (cond) passed++;
      else failures.push(msg);
    }

    // 1. Check required extended keypad tokens exist
    var requiredTokens = [
      '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
      'π', 'e', '+', '-', '×', '/', '=', '(', ')', '√', '²', '³', '|', 'ln',
      'sin', 'cos', 'tan', 'csc', 'sec', 'cot',
      'arcsin', 'arccos', 'arctan', 'arcsec', 'arccsc', 'arccot'
    ];
    requiredTokens.forEach(function (tok) {
      assert(KeypadConfig.ALL_KEY_TOKENS.indexOf(tok) !== -1, 'Missing required keypad token: ' + tok);
    });

    // 2. Formula Bank checks (63 questions)
    var bank = Questions.QUESTION_BANK;
    assert(bank.length >= 45, 'Expected >= 45 formula questions, got ' + bank.length);

    var seenIds = {};
    var catCounts = {};
    function containsInverseTrig(q) {
      var text = [q.prompt || '', q.condition || '', q.answer || ''].join(' ').toLowerCase();
      return text.indexOf('arc') !== -1;
    }

    bank.forEach(function (q) {
      assert(!seenIds[q.id], 'Duplicate formula id: ' + q.id);
      seenIds[q.id] = true;
      assert(q.difficulty === 'medium' || q.difficulty === 'hard', 'Missing difficulty on ' + q.id);
      assert(q.prompt.indexOf('치역') === -1 && q.prompt.indexOf('정의역') === -1, 'Range/domain question should be removed: ' + q.id);
      assert(q.mode !== 'interval', 'Interval range/domain question should be removed: ' + q.id);
      if (q.category !== 'inverse') {
        assert(!containsInverseTrig(q), 'Non-inverse formula contains arc*: ' + q.id + ' (' + q.category + ')');
      }
      catCounts[q.category] = (catCounts[q.category] || 0) + 1;

      var construct = canConstructFromKeypad(q.answer);
      assert(construct.ok, '[' + q.id + '] Formula answer not typable: ' + q.answer + ' (stuck: ' + construct.stuckAt + ')');
      if (construct.ok) {
        var res = Evaluator.checkAnswer(q, construct.tokens);
        assert(res.isCorrect, '[' + q.id + '] Formula tokens failed: ' + q.answer + ' -> ' + res.reason);
      }

      (q.accepted || []).forEach(function (v) {
        var r = Evaluator.checkAnswer(q, v);
        assert(r.isCorrect, '[' + q.id + '] Formula accepted variant failed: ' + v);
      });
    });

    ['identities', 'inverse', 'derivatives', 'integrals'].forEach(function (cat) {
      assert((catCounts[cat] || 0) >= 10, 'Formula category ' + cat + ' < 10: ' + catCounts[cat]);
    });

    // 3. Fixed Practice Bank checks (24 questions)
    var pBank = Practice.PRACTICE_BANK;
    assert(pBank.length >= 20, 'Expected >= 20 fixed practice problems, got ' + pBank.length);

    pBank.forEach(function (q) {
      assert(q.difficulty === 'medium' || q.difficulty === 'hard', 'Practice missing difficulty: ' + q.id);
      assert(Array.isArray(q.steps) && q.steps.length === 3, 'Practice missing 3-step solution: ' + q.id);
      if (q.category !== 'inverse') {
        assert(!containsInverseTrig(q), 'Non-inverse practice contains arc*: ' + q.id + ' (' + q.category + ')');
      }

      var construct = canConstructFromKeypad(q.answer);
      assert(construct.ok, '[' + q.id + '] Practice answer not typable: ' + q.answer + ' (stuck: ' + construct.stuckAt + ')');
      if (construct.ok) {
        var res = Evaluator.checkAnswer(q, construct.tokens);
        assert(res.isCorrect, '[' + q.id + '] Practice tokens failed: ' + q.answer + ' -> ' + res.reason);
      }

      // Check numeric AST parses cleanly to a finite number
      var ast = Evaluator.parseExpression(q.answer);
      var val = ast ? Evaluator.evalAst(ast, {}) : NaN;
      assert(isFinite(val), '[' + q.id + '] Practice answer did not evaluate to finite number: ' + q.answer);

      (q.accepted || []).forEach(function (v) {
        var r = Evaluator.checkAnswer(q, v);
        assert(r.isCorrect, '[' + q.id + '] Practice accepted variant failed: ' + v);
      });
    });

    // 4. Dynamic Generators stress test (20 samples per generator = 240 instances)
    var dynChecked = 0;
    Practice.GENERATORS.forEach(function (genObj, gIdx) {
      for (var s = 0; s < 20; s++) {
        var q = genObj.fn();
        dynChecked++;
        assert(q.difficulty === genObj.difficulty, 'Generator ' + gIdx + ' difficulty mismatch');
        assert(q.category === genObj.category, 'Generator ' + gIdx + ' category mismatch');
        assert(Array.isArray(q.steps) && q.steps.length === 3, 'Generator ' + gIdx + ' missing steps');
        if (q.category !== 'inverse') {
          assert(!containsInverseTrig(q), 'Non-inverse generator ' + gIdx + ' produced arc*: ' + q.prompt);
        }

        var construct = canConstructFromKeypad(q.answer);
        assert(construct.ok, 'Generator ' + gIdx + ' answer not typable: ' + q.answer + ' (stuck: ' + construct.stuckAt + ')');
        if (construct.ok) {
          var res = Evaluator.checkAnswer(q, construct.tokens);
          assert(res.isCorrect, 'Generator ' + gIdx + ' tokens failed: ' + q.prompt + ' => ' + q.answer);
        }

        var ast = Evaluator.parseExpression(q.answer);
        var val = ast ? Evaluator.evalAst(ast, {}) : NaN;
        assert(isFinite(val), 'Generator ' + gIdx + ' non-finite answer: ' + q.answer);
      }
    });

    // 5. Practice set checks: 'all' must NEVER include 'inverse'; 'inverse' must return ONLY 'inverse'
    ['all', 'medium', 'hard'].forEach(function (diff) {
      var setAll = Practice.generatePracticeSet('all', diff, 10);
      assert(setAll.length === 10, 'Practice set (all, ' + diff + ') returned ' + setAll.length + ' instead of 10');
      setAll.forEach(function (q) {
        assert(q.category !== 'inverse', 'Practice set (all, ' + diff + ') leaked inverse question: ' + q.id);
        assert(!containsInverseTrig(q), 'Practice set (all, ' + diff + ') leaked arc* question: ' + q.prompt);
      });

      var setInv = Practice.generatePracticeSet('inverse', diff, 10);
      assert(setInv.length === 10, 'Practice set (inverse, ' + diff + ') returned ' + setInv.length + ' instead of 10');
      setInv.forEach(function (q) {
        assert(q.category === 'inverse', 'Practice set (inverse, ' + diff + ') returned non-inverse: ' + q.id);
      });
    });

    // Check symmetry questions exist & reject echoes
    var symChecks = [
      [bank, 'sym-01', '-sin x', true],
      [bank, 'sym-01', 'sin(-x)', false],
      [bank, 'sym-02', 'cos x', true],
      [bank, 'sym-02', 'cos(-x)', false],
      [bank, 'sym-03', '-tan x', true],
      [bank, 'sym-07', 'sin x', true],
      [bank, 'sym-08', '-cos x', true],
      [bank, 'sym-10', '-sin x', true],
      [bank, 'sym-12', 'tan x', true],
      [bank, 'sym-13', '-sin x', true]
    ];
    symChecks.forEach(function (tc) {
      var q = byId(tc[0], tc[1]);
      assert(q !== null, 'Missing symmetry question: ' + tc[1]);
      if (q) {
        var r = Evaluator.checkAnswer(q, tc[2]);
        assert(r.isCorrect === tc[3], 'Symmetry check failed [' + tc[1] + '] "' + tc[2] + '"');
      }
    });

    // 6. Extended numeric & formula equivalence checks
    function byId(list, id) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) return list[i];
      }
      return null;
    }

    var equivCases = [
      // Practice numeric equivalences
      [pBank, 'pr-m-01', '2×√3/2', true],
      [pBank, 'pr-m-01', 'sin(π/3) + cos(π/6)', false], // must evaluate, cannot echo trig!
      [pBank, 'pr-m-04', '1/√2', true],
      [pBank, 'pr-m-04', '1/2×√2', true],
      [pBank, 'pr-m-04', '= √2/2', true],
      [pBank, 'pr-m-03', '(√2 + √6)/4', true],
      [pBank, 'pr-m-03', '√6/4 + √2/4', true],
      [pBank, 'pr-h-01', '5 + 1/2', true],
      [pBank, 'pr-h-01', '11/2', true],
      [pBank, 'pr-h-01', '11/3', false],
      [pBank, 'pr-h-03', '2π/3', true],
      [pBank, 'pr-h-03', '4π/3', false], // range trap must reject 4π/3!
      [pBank, 'pr-h-07', '1/√3', true],
      [pBank, 'pr-h-07', '√3/3', true],
      [pBank, 'pr-h-10', '2/√3', true],
      [pBank, 'pr-h-10', '√3 - √3/3', true],
      [pBank, 'pr-h-11', 'ln(2)/2', true],
      [pBank, 'pr-h-11', '(1/2)ln 2', true],
      // Formula equivalences & guards
      [bank, 'id-05', '-sin²x + cos²x', true],
      [bank, 'id-05', 'cos 2x', false],
      [bank, 'id-07', '1/2(1 - cos 2x)', true],
      [bank, 'id-07', 'sin²x', false],
      [bank, 'der-11', '1/(|x|√(x² - 1))', true],
      [bank, 'der-11', '1/(x√(x² - 1))', false],
      [bank, 'int-07', 'ln|sec x|', true],
      [bank, 'int-14', 'arctan(x/a)/a', true]
    ];

    equivCases.forEach(function (tc) {
      var q = byId(tc[0], tc[1]);
      var res = Evaluator.checkAnswer(q, tc[2]);
      assert(
        res.isCorrect === tc[3],
        'Equiv failed [' + tc[1] + '] "' + tc[2] + '": expected ' + tc[3] + ', got ' + res.isCorrect + ' (' + res.reason + ')'
      );
    });

    // 7. New token parser tests (³, e, multi-digit)
    assert(Math.abs(Evaluator.evalAst(Evaluator.parseExpression('2³'), {}) - 8) < 1e-9, '2³ === 8');
    assert(Math.abs(Evaluator.evalAst(Evaluator.parseExpression('ln(e)'), {}) - 1) < 1e-9, 'ln(e) === 1');
    assert(Math.abs(Evaluator.evalAst(Evaluator.parseExpression('1/2×√3'), {}) - Math.sqrt(3) / 2) < 1e-9, '1/2×√3 === √3/2');
    assert(Math.abs(Evaluator.evalAst(Evaluator.parseExpression('24/25'), {}) - 0.96) < 1e-9, '24/25 === 0.96');

    // 8. Formatting tests
    assert(KeypadConfig.formatTokens(['(', '√', '6', '+', '√', '2', ')', '/', '4']) === '(√6 + √2)/4', 'format (√6 + √2)/4');
    assert(KeypadConfig.formatTokens(['2', '4', '/', '2', '5']) === '24/25', 'format 24/25');
    assert(KeypadConfig.formatTokens(['-', 'π', '/', '4']) === '−π/4', 'format -π/4');

    var summary = {
      formulaCount: bank.length,
      fixedPracticeCount: pBank.length,
      generatorCount: Practice.GENERATORS.length,
      dynamicInstancesChecked: dynChecked,
      passed: passed,
      failed: failures.length,
      failures: failures
    };

    if (isNode) {
      console.log(JSON.stringify(summary, null, 2));
      if (failures.length > 0) process.exit(1);
    }
    return summary;
  }

  if (isNode) {
    runTests();
  } else {
    root.TrigQuizVerify = runTests;
  }
})(typeof self !== 'undefined' ? self : this);
