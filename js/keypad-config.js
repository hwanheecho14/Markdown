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
   * Always-visible quick row (no tab switching needed for the most frequent tokens)
   */
  var QUICK_KEYS = [
    { token: '+', label: '+', kind: 'op' },
    { token: '-', label: '−', kind: 'op' },
    { token: '/', label: '/', kind: 'op' },
    { token: '(', label: '(', kind: 'bracket' },
    { token: ')', label: ')', kind: 'bracket' },
    { token: '²', label: '²', kind: 'sup' },
    { token: '1', label: '1', kind: 'num' },
    { token: '2', label: '2', kind: 'num' },
    { token: 'x', label: 'x', kind: 'var' }
  ];

  /**
   * Tab 1: Trigonometric & Inverse Trigonometric functions (4x3 grid)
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
    { token: 'arccot', label: 'arccot', kind: 'inv' }
  ];

  /**
   * Tab 2: Symbols, Operators, Constants, Variables & Interval Notation (5x3 grid)
   * Note: +, -, /, (, ), ², 1, 2, x remain permanently accessible in QUICK_KEYS directly above.
   */
  var SYMBOL_KEYS = [
    { token: '×', label: '×', kind: 'op' },
    { token: '|', label: '|', kind: 'bracket' },
    { token: '√', label: '√', kind: 'fn' },
    { token: 'ln', label: 'ln', kind: 'fn' },
    { token: 'π', label: 'π', kind: 'const' },
    { token: 'a', label: 'a', kind: 'var' },
    { token: 'A', label: 'A', kind: 'var' },
    { token: 'B', label: 'B', kind: 'var' },
    { token: '∞', label: '∞', kind: 'const' },
    { token: '0', label: '0', kind: 'num' },
    { token: '[', label: '[', kind: 'bracket' },
    { token: ']', label: ']', kind: 'bracket' },
    { token: ',', label: ',', kind: 'bracket' },
    { token: '∪', label: '∪', kind: 'op' },
    { token: '4', label: '4', kind: 'num' }
  ];

  var ALL_KEY_TOKENS = QUICK_KEYS.concat(TRIG_KEYS, SYMBOL_KEYS).map(function (k) {
    return k.token;
  });

  var FUNC_SET = {
    sin: true, cos: true, tan: true, csc: true, sec: true, cot: true,
    arcsin: true, arccos: true, arctan: true, arcsec: true, arccsc: true, arccot: true,
    ln: true
  };

  var ATOM_SET = {
    x: true, a: true, A: true, B: true, 'π': true, '∞': true,
    '0': true, '1': true, '2': true, '4': true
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
          prev === '-' || prev === '×' || prev === '/' || prev === '∪' || prevWasOpeningBar);

      if (cur === '|') {
        out += curDisplay;
        openBars++;
        prevWasUnary = false;
        continue;
      }

      if (cur === '²') {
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

      if (cur === '∪' || prev === '∪') {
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

      // Space between function name and bare atom/arg: e.g. "sin x", "cos 2x", "sec x tan x"
      if (FUNC_SET[prev] && (ATOM_SET[cur] || FUNC_SET[cur])) {
        out += ' ' + curDisplay;
        prevWasUnary = false;
        continue;
      }

      // Space between atom and next trig/ln function: e.g. "x cos x", "sin A cos B"
      if ((prev === 'x' || prev === 'a' || prev === 'A' || prev === 'B' || prev === 'π') && FUNC_SET[cur]) {
        out += ' ' + curDisplay;
        prevWasUnary = false;
        continue;
      }

      // e.g. "sin²x" -> no space between ² and x, space between ² and another function
      if (prev === '²' && FUNC_SET[cur]) {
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
    SYMBOL_KEYS: SYMBOL_KEYS,
    ALL_KEY_TOKENS: ALL_KEY_TOKENS,
    formatTokens: formatTokens
  };
});
