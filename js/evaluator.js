(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TrigQuiz = root.TrigQuiz || {};
    root.TrigQuiz.Evaluator = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FUNCTIONS = [
    'arcsin', 'arccos', 'arctan', 'arcsec', 'arccsc', 'arccot',
    'sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'ln'
  ];

  var VARS = { x: true, a: true, A: true, B: true };

  function normalizeString(str) {
    if (!str) return '';
    return String(str)
      .replace(/−/g, '-')
      .replace(/∗|\*/g, '×')
      .replace(/\s+/g, '')
      .replace(/^\+/, '');
  }

  // Strip optional trailing "+C" if someone ever passes it in string form
  function stripIntegrationConstant(str) {
    return str.replace(/\+C$/i, '');
  }

  // =========================================================================
  // Tokenizer for Math Expressions
  // =========================================================================
  function tokenize(input) {
    var s = normalizeString(input);
    var tokens = [];
    var i = 0;

    while (i < s.length) {
      var ch = s[i];

      // Multi-char functions (longest match first)
      var matchedFn = null;
      for (var f = 0; f < FUNCTIONS.length; f++) {
        var fn = FUNCTIONS[f];
        if (s.slice(i, i + fn.length) === fn) {
          matchedFn = fn;
          break;
        }
      }
      if (matchedFn) {
        tokens.push({ type: 'FUNC', value: matchedFn });
        i += matchedFn.length;
        continue;
      }

      // Numbers (digits and optional decimal)
      if ((ch >= '0' && ch <= '9') || ch === '.') {
        var numStr = '';
        while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
          numStr += s[i++];
        }
        tokens.push({ type: 'NUM', value: parseFloat(numStr) });
        continue;
      }

      if (ch === 'π') {
        tokens.push({ type: 'CONST', value: Math.PI });
        i++;
        continue;
      }

      if (ch === '∞') {
        tokens.push({ type: 'CONST', value: Infinity });
        i++;
        continue;
      }

      if (VARS[ch]) {
        tokens.push({ type: 'VAR', value: ch });
        i++;
        continue;
      }

      if (ch === '√') {
        tokens.push({ type: 'SQRT', value: '√' });
        i++;
        continue;
      }

      if (ch === '²') {
        tokens.push({ type: 'SQ', value: '²' });
        i++;
        continue;
      }

      if (ch === '+' || ch === '-' || ch === '×' || ch === '/') {
        tokens.push({ type: 'OP', value: ch });
        i++;
        continue;
      }

      if (ch === '(') {
        tokens.push({ type: 'LPAREN', value: '(' });
        i++;
        continue;
      }

      if (ch === ')') {
        tokens.push({ type: 'RPAREN', value: ')' });
        i++;
        continue;
      }

      if (ch === '|') {
        tokens.push({ type: 'BAR', value: '|' });
        i++;
        continue;
      }

      // Unknown character -> invalid expression
      return null;
    }

    return tokens;
  }

  // =========================================================================
  // Recursive-Descent Parser producing an AST
  // =========================================================================
  function parseExpression(input) {
    var tokens = tokenize(input);
    if (!tokens || tokens.length === 0) return null;

    var pos = 0;

    function peek() {
      return pos < tokens.length ? tokens[pos] : null;
    }

    function consume() {
      return tokens[pos++];
    }

    function canStartImplicitMul(tok, insideBar) {
      if (!tok) return false;
      if (tok.type === 'BAR') return !insideBar;
      return (
        tok.type === 'NUM' ||
        tok.type === 'CONST' ||
        tok.type === 'VAR' ||
        tok.type === 'FUNC' ||
        tok.type === 'SQRT' ||
        tok.type === 'LPAREN'
      );
    }

    function parseExpr(insideBar) {
      var left = parseTerm(insideBar);
      if (!left) return null;

      while (true) {
        var tok = peek();
        if (tok && tok.type === 'OP' && (tok.value === '+' || tok.value === '-')) {
          consume();
          var right = parseTerm(insideBar);
          if (!right) return null;
          left = { type: 'BIN', op: tok.value, left: left, right: right };
        } else {
          break;
        }
      }
      return left;
    }

    function parseTerm(insideBar) {
      var left = parseUnary(insideBar);
      if (!left) return null;

      while (true) {
        var tok = peek();
        if (tok && tok.type === 'OP' && (tok.value === '×' || tok.value === '/')) {
          consume();
          var right = parseUnary(insideBar);
          if (!right) return null;
          left = { type: 'BIN', op: tok.value, left: left, right: right };
        } else if (canStartImplicitMul(tok, insideBar)) {
          var rightImplicit = parseUnary(insideBar);
          if (!rightImplicit) return null;
          left = { type: 'BIN', op: '×', left: left, right: rightImplicit };
        } else {
          break;
        }
      }
      return left;
    }

    function parseUnary(insideBar) {
      var tok = peek();
      if (tok && tok.type === 'OP' && (tok.value === '-' || tok.value === '+')) {
        consume();
        var operand = parseUnary(insideBar);
        if (!operand) return null;
        return tok.value === '-' ? { type: 'NEG', arg: operand } : operand;
      }
      return parsePostfix(insideBar);
    }

    function parsePostfix(insideBar) {
      var node = parsePrimary(insideBar);
      if (!node) return null;
      while (peek() && peek().type === 'SQ') {
        consume();
        node = { type: 'SQ', arg: node };
      }
      return node;
    }

    /**
     * Parses the argument right after a function (sin, cos, ln, √).
     * - If '(' -> parenthesized expression
     * - If '|' -> absolute-value expression
     * - Otherwise -> tight bare monomial (e.g., "x", "2x", "x²", "π", "A"), stopping before another function or operator.
     */
    function parseFuncArg() {
      var tok = peek();
      if (!tok) return null;

      if (tok.type === 'LPAREN') {
        consume();
        var inner = parseExpr(false);
        if (!inner || !peek() || peek().type !== 'RPAREN') return null;
        consume();
        return inner;
      }

      if (tok.type === 'BAR') {
        consume();
        var barInner = parseExpr(true);
        if (!barInner || !peek() || peek().type !== 'BAR') return null;
        consume();
        return { type: 'ABS', arg: barInner };
      }

      // Bare argument (monomial): optional unary minus, optional NUM, optional VAR/CONST, optional ²
      var neg = false;
      if (tok.type === 'OP' && tok.value === '-') {
        consume();
        neg = true;
        tok = peek();
        if (!tok) return null;
      }

      var node = null;
      if (tok.type === 'NUM') {
        consume();
        node = { type: 'NUM', value: tok.value };
        var nextTok = peek();
        if (nextTok && (nextTok.type === 'VAR' || nextTok.type === 'CONST')) {
          consume();
          var symNode = nextTok.type === 'VAR'
            ? { type: 'VAR', name: nextTok.value }
            : { type: 'NUM', value: nextTok.value };
          while (peek() && peek().type === 'SQ') {
            consume();
            symNode = { type: 'SQ', arg: symNode };
          }
          node = { type: 'BIN', op: '×', left: node, right: symNode };
        }
      } else if (tok.type === 'VAR') {
        consume();
        node = { type: 'VAR', name: tok.value };
        while (peek() && peek().type === 'SQ') {
          consume();
          node = { type: 'SQ', arg: node };
        }
      } else if (tok.type === 'CONST') {
        consume();
        node = { type: 'NUM', value: tok.value };
        while (peek() && peek().type === 'SQ') {
          consume();
          node = { type: 'SQ', arg: node };
        }
      } else {
        return null;
      }

      return neg ? { type: 'NEG', arg: node } : node;
    }

    function parsePrimary(insideBar) {
      var tok = peek();
      if (!tok) return null;

      if (tok.type === 'NUM') {
        consume();
        return { type: 'NUM', value: tok.value };
      }

      if (tok.type === 'CONST') {
        consume();
        return { type: 'NUM', value: tok.value };
      }

      if (tok.type === 'VAR') {
        consume();
        return { type: 'VAR', name: tok.value };
      }

      if (tok.type === 'LPAREN') {
        consume();
        var inner = parseExpr(false);
        if (!inner || !peek() || peek().type !== 'RPAREN') return null;
        consume();
        return inner;
      }

      if (tok.type === 'BAR' && !insideBar) {
        consume();
        var barInner = parseExpr(true);
        if (!barInner || !peek() || peek().type !== 'BAR') return null;
        consume();
        return { type: 'ABS', arg: barInner };
      }

      if (tok.type === 'SQRT') {
        consume();
        var sqrtArg = parseFuncArg();
        if (!sqrtArg) return null;
        return { type: 'CALL', fn: 'sqrt', arg: sqrtArg };
      }

      if (tok.type === 'FUNC') {
        consume();
        var fnPowerCount = 0;
        while (peek() && peek().type === 'SQ') {
          consume();
          fnPowerCount++;
        }
        var fnArg = parseFuncArg();
        if (!fnArg) return null;
        var callNode = { type: 'CALL', fn: tok.value, arg: fnArg };
        for (var p = 0; p < fnPowerCount; p++) {
          callNode = { type: 'SQ', arg: callNode };
        }
        return callNode;
      }

      return null;
    }

    var ast = parseExpr(false);
    if (!ast || pos !== tokens.length) return null;
    return ast;
  }

  // =========================================================================
  // Numerical AST Evaluator
  // =========================================================================
  function evalAst(node, env) {
    if (!node) return NaN;
    switch (node.type) {
      case 'NUM':
        return node.value;
      case 'VAR':
        return Object.prototype.hasOwnProperty.call(env, node.name) ? env[node.name] : NaN;
      case 'NEG':
        return -evalAst(node.arg, env);
      case 'ABS':
        return Math.abs(evalAst(node.arg, env));
      case 'SQ': {
        var v = evalAst(node.arg, env);
        return v * v;
      }
      case 'BIN': {
        var l = evalAst(node.left, env);
        var r = evalAst(node.right, env);
        if (node.op === '+') return l + r;
        if (node.op === '-') return l - r;
        if (node.op === '×') return l * r;
        if (node.op === '/') return l / r;
        return NaN;
      }
      case 'CALL': {
        var a = evalAst(node.arg, env);
        switch (node.fn) {
          case 'sqrt': return a < 0 ? NaN : Math.sqrt(a);
          case 'ln': return a <= 0 ? NaN : Math.log(a);
          case 'sin': return Math.sin(a);
          case 'cos': return Math.cos(a);
          case 'tan': return Math.tan(a);
          case 'csc': return 1 / Math.sin(a);
          case 'sec': return 1 / Math.cos(a);
          case 'cot': return 1 / Math.tan(a);
          case 'arcsin': return Math.asin(a);
          case 'arccos': return Math.acos(a);
          case 'arctan': return Math.atan(a);
          case 'arccot': return Math.PI / 2 - Math.atan(a);
          // Standard calculus definition: arcsec(x) = arccos(1/x) for |x| >= 1,
          // derivative is 1/(|x|√(x² - 1)) on both x > 1 and x < -1.
          case 'arcsec': return Math.abs(a) < 1 ? NaN : Math.acos(1 / a);
          case 'arccsc': return Math.abs(a) < 1 ? NaN : Math.asin(1 / a);
          default: return NaN;
        }
      }
      default:
        return NaN;
    }
  }

  // =========================================================================
  // Domain Sample Generators for Numeric Equivalence
  // =========================================================================
  function getSampleEnvs(question) {
    var vars = question.vars || ['x'];
    var domain = question.domain || 'default';

    if (vars.indexOf('A') !== -1 && vars.indexOf('B') !== -1) {
      return [
        { A: 0.31, B: 0.57 },
        { A: 0.83, B: 0.42 },
        { A: 1.15, B: 0.27 },
        { A: -0.45, B: 0.72 },
        { A: 0.64, B: -0.39 },
        { A: 1.32, B: 0.89 }
      ];
    }

    if (domain === 'xLessThanA') {
      return [
        { a: 2.3, x: 0.71 },
        { a: 3.1, x: -1.42 },
        { a: 4.5, x: 2.13 },
        { a: 1.8, x: -0.65 },
        { a: 5.2, x: 3.04 }
      ];
    }

    if (domain === 'xGtA') {
      return [
        { a: 1.4, x: 2.1 },
        { a: 2.2, x: 3.7 },
        { a: 1.7, x: 4.5 },
        { a: 3.1, x: 5.2 },
        { a: 2.5, x: 6.1 }
      ];
    }

    if (domain === 'posA') {
      return [
        { a: 1.7, x: 0.63 },
        { a: 2.5, x: -1.35 },
        { a: 3.4, x: 2.12 },
        { a: 0.9, x: 0.41 },
        { a: 4.1, x: -2.74 }
      ];
    }

    if (domain === 'unit') {
      return [
        { x: -0.73 },
        { x: -0.31 },
        { x: 0.19 },
        { x: 0.48 },
        { x: 0.81 }
      ];
    }

    if (domain === 'gt1') {
      return [
        { x: 1.23 },
        { x: 1.78 },
        { x: 2.45 },
        { x: 3.61 },
        { x: 4.92 }
      ];
    }

    if (domain === 'absGt1') {
      // Tests BOTH positive and negative |x| > 1 so missing |x| is caught!
      return [
        { x: -4.12 },
        { x: -2.35 },
        { x: -1.37 },
        { x: 1.42 },
        { x: 2.68 },
        { x: 4.51 }
      ];
    }

    if (domain === 'smallAngle') {
      return [
        { x: -0.92 },
        { x: -0.41 },
        { x: 0.23 },
        { x: 0.67 },
        { x: 1.09 }
      ];
    }

    if (domain === 'posSmallAngle') {
      return [
        { x: 0.27 },
        { x: 0.54 },
        { x: 0.88 },
        { x: 1.13 },
        { x: 1.34 }
      ];
    }

    // Default general real domain avoiding singularities of tan/sec/csc/cot
    return [
      { x: -1.12 },
      { x: -0.53 },
      { x: 0.29 },
      { x: 0.74 },
      { x: 1.18 },
      { x: 2.07 }
    ];
  }

  function areAstsNumericallyEqual(ast1, ast2, envs) {
    var matchedPoints = 0;
    for (var i = 0; i < envs.length; i++) {
      var v1 = evalAst(ast1, envs[i]);
      var v2 = evalAst(ast2, envs[i]);
      if (isNaN(v1) || isNaN(v2) || !isFinite(v1) || !isFinite(v2)) {
        return false;
      }
      var diff = Math.abs(v1 - v2);
      var scale = Math.max(1, Math.abs(v1), Math.abs(v2));
      if (diff > 1e-6 * scale) {
        return false;
      }
      matchedPoints++;
    }
    return matchedPoints > 0;
  }

  // =========================================================================
  // Interval Set Parser & Comparator
  // =========================================================================
  function parseIntervalSet(raw) {
    var norm = normalizeString(raw);
    if (!norm) return null;
    var parts = norm.split('∪');
    var intervals = [];

    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.length < 5) return null;
      var leftB = p[0];
      var rightB = p[p.length - 1];
      if ((leftB !== '(' && leftB !== '[') || (rightB !== ')' && rightB !== ']')) {
        return null;
      }
      var body = p.slice(1, -1);
      var commaIdx = body.indexOf(',');
      if (commaIdx === -1 || body.indexOf(',', commaIdx + 1) !== -1) {
        return null;
      }
      var leftExpr = body.slice(0, commaIdx);
      var rightExpr = body.slice(commaIdx + 1);
      var leftAst = parseExpression(leftExpr);
      var rightAst = parseExpression(rightExpr);
      if (!leftAst || !rightAst) return null;

      var leftVal = evalAst(leftAst, {});
      var rightVal = evalAst(rightAst, {});
      if (isNaN(leftVal) || isNaN(rightVal)) return null;
      if (leftVal > rightVal) return null;

      intervals.push({
        leftB: leftB,
        leftVal: leftVal,
        rightVal: rightVal,
        rightB: rightB
      });
    }

    intervals.sort(function (a, b) {
      if (a.leftVal !== b.leftVal) return a.leftVal - b.leftVal;
      return a.rightVal - b.rightVal;
    });

    return intervals;
  }

  function areIntervalSetsEqual(setA, setB) {
    if (!setA || !setB || setA.length !== setB.length) return false;
    for (var i = 0; i < setA.length; i++) {
      var a = setA[i];
      var b = setB[i];
      if (a.leftB !== b.leftB || a.rightB !== b.rightB) return false;
      var lEqual = (a.leftVal === b.leftVal) ||
        (isFinite(a.leftVal) && isFinite(b.leftVal) && Math.abs(a.leftVal - b.leftVal) < 1e-6);
      var rEqual = (a.rightVal === b.rightVal) ||
        (isFinite(a.rightVal) && isFinite(b.rightVal) && Math.abs(a.rightVal - b.rightVal) < 1e-6);
      if (!lEqual || !rEqual) return false;
    }
    return true;
  }

  // =========================================================================
  // Main Grading Entry Point
  // =========================================================================
  function checkAnswer(question, userRawInput) {
    var raw = Array.isArray(userRawInput) ? userRawInput.join('') : String(userRawInput || '');
    var userNorm = normalizeString(raw);
    if (question.isIntegral) {
      userNorm = stripIntegrationConstant(userNorm);
    }

    if (!userNorm) {
      return { isCorrect: false, reason: 'empty' };
    }

    // Check anti-echo / form constraints first (e.g., prevent answering sin²x with "sin²x")
    if (question.forbidSubstrings && question.forbidSubstrings.length > 0) {
      for (var f = 0; f < question.forbidSubstrings.length; f++) {
        if (userNorm.indexOf(normalizeString(question.forbidSubstrings[f])) !== -1) {
          return { isCorrect: false, reason: 'form_forbidden' };
        }
      }
    }

    if (question.requireAnySubstrings && question.requireAnySubstrings.length > 0) {
      var hasRequired = false;
      for (var r = 0; r < question.requireAnySubstrings.length; r++) {
        if (userNorm.indexOf(normalizeString(question.requireAnySubstrings[r])) !== -1) {
          hasRequired = true;
          break;
        }
      }
      if (!hasRequired) {
        return { isCorrect: false, reason: 'form_missing' };
      }
    }

    var acceptedList = question.accepted && question.accepted.length > 0
      ? question.accepted
      : [question.answer];

    // Layer 1: Exact normalized string comparison against accepted answers
    for (var i = 0; i < acceptedList.length; i++) {
      if (userNorm === normalizeString(acceptedList[i])) {
        return { isCorrect: true, reason: 'exact' };
      }
    }

    // Layer 2: Interval equivalence check
    if (question.mode === 'interval') {
      var userIntervals = parseIntervalSet(userNorm);
      if (!userIntervals) {
        return { isCorrect: false, reason: 'interval_syntax' };
      }
      for (var j = 0; j < acceptedList.length; j++) {
        var targetIntervals = parseIntervalSet(acceptedList[j]);
        if (areIntervalSetsEqual(userIntervals, targetIntervals)) {
          return { isCorrect: true, reason: 'interval_equiv' };
        }
      }
      return { isCorrect: false, reason: 'mismatch' };
    }

    // Layer 3: Symbolic/Numerical mathematical equivalence check
    var userAst = parseExpression(userNorm);
    if (!userAst) {
      return { isCorrect: false, reason: 'syntax' };
    }

    var envs = getSampleEnvs(question);
    for (var k = 0; k < acceptedList.length; k++) {
      var targetAst = parseExpression(acceptedList[k]);
      if (targetAst && areAstsNumericallyEqual(userAst, targetAst, envs)) {
        return { isCorrect: true, reason: 'math_equiv' };
      }
    }

    return { isCorrect: false, reason: 'mismatch' };
  }

  return {
    normalizeString: normalizeString,
    tokenize: tokenize,
    parseExpression: parseExpression,
    evalAst: evalAst,
    parseIntervalSet: parseIntervalSet,
    checkAnswer: checkAnswer
  };
});
