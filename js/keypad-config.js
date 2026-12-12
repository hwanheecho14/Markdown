(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TrigQuiz = root.TrigQuiz || {};
    root.TrigQuiz.KeypadConfig = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /**
   * Always-visible quick row (9 keys) — fast thumb access across both Formula & Practice modes
   */
  var QUICK_KEYS = [
    { token: '+', label: '+', kind: 'op' },
    { token: '-', label: '−', kind: 'op' },
    { token: '/', label: '/', kind: 'op' },
    { token: '(', label: '(', kind: 'bracket' },
    { token: ')', label: ')', kind: 'bracket' },
    { token: '√', label: '√', kind: 'fn' },
    { token: 'π', label: 'π', kind: 'const' },
    { token: '²', label: '²', kind: 'sup' },
    { token: 'x', label: 'x', kind: 'var' }
  ];

  /**
   * Tab 1: Trigonometric & Inverse Trigonometric Functions (4x4 = 16 keys)
   */
  var TRIG_KEYS = [
    { token: 'sin', label: 'sin', kind: 'fn' },
    { token: 'cos', label: 'cos', kind: 'fn' },
    { token: 'tan', label: 'tan', kind: 'fn' },
    { token: 'csc', label: 'csc', kind: 'fn' },
    { token: 'sec', label: 'sec', kind: 'fn' },
    { token: 'cot', label: 'cot', kind: 'fn' },
    { token: 'arcsin', label: 'arcsin', kind: 'inv' },
    { token: 'arccos', label: 'arccos', kind: 'inv' },
    { token: 'arctan', label: 'arctan', kind: 'inv' },
    { token: 'arcsec', label: 'arcsec', kind: 'inv' },
    { token: 'arccsc', label: 'arccsc', kind: 'inv' },
    { token: 'arccot', label: 'arccot', kind: 'inv' },
    { token: 'ln', label: 'ln', kind: 'fn' },
    { token: '|', label: '|', kind: 'bracket' },
    { token: 'A', label: 'A', kind: 'var' },
    { token: 'B', label: 'B', kind: 'var' }
  ];

  /**
   * Tab 2: Numbers (0-9), Operators, Constants & Intervals (5x4 = 20 keys)
   * Same 4-row height as Tab 1 for zero layout shift when switching tabs.
   */
  var NUMBER_KEYS = [
    { token: '7', label: '7', kind: 'num' },
    { token: '8', label: '8', kind: 'num' },
    { token: '9', label: '9', kind: 'num' },
    { token: '×', label: '×', kind: 'op' },
    { token: 'e', label: 'e', kind: 'const' },
    { token: '4', label: '4', kind: 'num' },
    { token: '5', label: '5', kind: 'num' },
    { token: '6', label: '6', kind: 'num' },
    { token: '=', label: '=', kind: 'op' },
    { token: '³', label: '³', kind: 'sup' },
    { token: '1', label: '1', kind: 'num' },
    { token: '2', label: '2', kind: 'num' },
    { token: '3', label: '3', kind: 'num' },
    { token: 'a', label: 'a', kind: 'var' },
    { token: ',', label: ',', kind: 'bracket' },
    { token: '0', label: '0', kind: 'num' },
    { token: '[', label: '[', kind: 'bracket' },
    { token: ']', label: ']', kind: 'bracket' },
    { token: '∞', label: '∞', kind: 'const' },
    { token: 'ln', label: 'ln', kind: 'fn' }
  ];

  // Deduplicated list of all available keypad tokens
  var ALL_KEY_TOKENS = (function () {
    var seen = {};
    var out = [];
    QUICK_KEYS.concat(TRIG_KEYS, NUMBER_KEYS).forEach(function (k) {
      if (!seen[k.token]) {
        seen[k.token] = true;
        out.push(k.token);
      }
    });
    return out;
  })();

  var FUNC_SET = {
    sin: true, cos: true, tan: true, csc: true, sec: true, cot: true,
    arcsin: true, arccos: true, arctan: true, arcsec: true, arccsc: true, arccot: true,
    ln: true
  };

  var ATOM_SET = {
    x: true, a: true, A: true, B: true, 'π': true, e: true, '∞': true,
    '0': true, '1': true, '2': true, '3': true, '4': true,
    '5': true, '6': true, '7': true, '8': true, '9': true
  };

  /**
   * Format an array of keypad tokens into readable mathematical typography.
   */
  function formatTokens(tokens) {
    if (!tokens || tokens.length === 0) return '';
    var out = '';
    var openBars = 0;
    var prevWasUnary = false;

    for (var i = 0; i < tokens.length; i++) {
      var cur = tokens[i];
      var prev = i > 0 ? tokens[i - 1] : null;
      var curDisplay = cur === '-' ? '−' : cur;

      if (i === 0) {
        out += curDisplay;
        if (cur === '|') openBars++;
        prevWasUnary = (cur === '-' || cur === '+');
        continue;
      }

      var prevWasOpeningBar = prev === '|' && (openBars % 2 === 1);
      var isUnarySign =
        (cur === '-' || cur === '+') &&
        (prev === '(' || prev === '[' || prev === ',' || prev === '+' ||
          prev === '-' || prev === '×' || prev === '/' || prev === '=' || prevWasOpeningBar);

      if (cur === '|') {
        out += curDisplay;
        openBars++;
        prevWasUnary = false;
        continue;
      }

      if (cur === '²' || cur === '³') {
        out += curDisplay;
        prevWasUnary = false;
        continue;
      }

      if (cur === ',') {
        out += ',';
        prevWasUnary = false;
        continue;
      }

      if (prev === ',') {
        out += ' ' + curDisplay;
        prevWasUnary = isUnarySign;
        continue;
      }

      if (cur === '=') {
        out += ' =';
        prevWasUnary = false;
        continue;
      }

      if (prev === '=') {
        out += ' ' + curDisplay;
        prevWasUnary = isUnarySign;
        continue;
      }

      if (cur === '+' || cur === '-' || cur === '×') {
        if (isUnarySign) {
          out += curDisplay;
          prevWasUnary = true;
        } else {
          out += ' ' + curDisplay;
          prevWasUnary = false;
        }
        continue;
      }

      if (prev === '+' || prev === '-' || prev === '×') {
        out += (prevWasUnary ? '' : ' ') + curDisplay;
        prevWasUnary = false;
        continue;
      }

      if (cur === '/' || prev === '/') {
        out += curDisplay;
        prevWasUnary = false;
        continue;
      }

      if (cur === '(' || cur === ')' || cur === '[' || cur === ']') {
        out += curDisplay;
        prevWasUnary = false;
        continue;
      }

      if (prev === '(' || prev === '[' || prev === '√' || prevWasOpeningBar) {
        out += curDisplay;
        prevWasUnary = false;
        continue;
      }

      // Space between function name and bare atom/arg: e.g. "sin x", "cos 2x", "ln 2"
      if (FUNC_SET[prev] && (ATOM_SET[cur] || FUNC_SET[cur])) {
        out += ' ' + curDisplay;
        prevWasUnary = false;
        continue;
      }

      // Space between var/const and next trig/ln function: e.g. "x cos x", "sin A cos B"
      if ((prev === 'x' || prev === 'a' || prev === 'A' || prev === 'B' || prev === 'π' || prev === 'e') && FUNC_SET[cur]) {
        out += ' ' + curDisplay;
        prevWasUnary = false;
        continue;
      }

      // Space between superscript and another function: e.g. "sin²x cos x"
      if ((prev === '²' || prev === '³') && FUNC_SET[cur]) {
        out += ' ' + curDisplay;
        prevWasUnary = false;
        continue;
      }

      out += curDisplay;
      prevWasUnary = false;
    }

    return out;
  }

  return {
    QUICK_KEYS: QUICK_KEYS,
    TRIG_KEYS: TRIG_KEYS,
    NUMBER_KEYS: NUMBER_KEYS,
    SYMBOL_KEYS: NUMBER_KEYS, // backwards-compatible alias
    ALL_KEY_TOKENS: ALL_KEY_TOKENS,
    formatTokens: formatTokens
  };
});
