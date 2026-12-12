(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TrigQuiz = root.TrigQuiz || {};
    root.TrigQuiz.Practice = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      var t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function formatFrac(num, den) {
    if (den < 0) { num = -num; den = -den; }
    if (num === 0) return '0';
    var g = gcd(num, den);
    num /= g;
    den /= g;
    return den === 1 ? String(num) : num + '/' + den;
  }

  function formatPiFrac(num, den) {
    if (den < 0) { num = -num; den = -den; }
    if (num === 0) return '0';
    var g = gcd(num, den);
    num /= g;
    den /= g;
    var sign = num < 0 ? '-' : '';
    var absNum = Math.abs(num);
    var numPart = absNum === 1 ? 'π' : absNum + 'π';
    return den === 1 ? sign + numPart : sign + numPart + '/' + den;
  }

  function formatSqrtFrac(num, sqrtVal, den) {
    if (den < 0) { num = -num; den = -den; }
    if (num === 0) return '0';
    if (sqrtVal === 1) return formatFrac(num, den);
    var g = gcd(num, den);
    num /= g;
    den /= g;
    var sign = num < 0 ? '-' : '';
    var absNum = Math.abs(num);
    var numPart = absNum === 1 ? '√' + sqrtVal : absNum + '√' + sqrtVal;
    return den === 1 ? sign + numPart : sign + numPart + '/' + den;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // =========================================================================
  // 1. Curated Fixed Practice Problem Bank (30 problems)
  //    - ALL inverse-trig problems live strictly in category: 'inverse'.
  //    - Non-inverse categories contain zero arc* problems + rich trig symmetry practice!
  // =========================================================================
  var PRACTICE_BANK = [
    // ---------- 순수 삼각함수: 항등식 · 배각 · 대칭성 ----------
    {
      id: 'pr-m-01',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '특수각 대입',
      prompt: 'sin(π/3) + cos(π/6) = ?',
      mode: 'numeric',
      answer: '√3',
      accepted: ['√3'],
      steps: [
        '대입: sin(π/3) = √3/2, cos(π/6) = √3/2',
        '계산: √3/2 + √3/2 = 2√3/2',
        '결과: √3'
      ]
    },
    {
      id: 'pr-m-02',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '특수각 대입',
      prompt: 'tan(π/4) + sec²(π/6) = ?',
      mode: 'numeric',
      answer: '7/3',
      accepted: ['7/3'],
      steps: [
        '대입: tan(π/4) = 1, cos(π/6) = √3/2 → sec(π/6) = 2/√3',
        '계산: 1 + (2/√3)² = 1 + 4/3',
        '결과: 7/3'
      ]
    },
    {
      id: 'pr-m-03',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '덧셈정리 대입',
      prompt: 'sin(α + β) = ?',
      condition: 'α = π/6, β = π/4',
      mode: 'numeric',
      answer: '(√6 + √2)/4',
      accepted: ['(√6 + √2)/4', '(√2 + √6)/4', '√6/4 + √2/4', '(√3 + 1)√2/4'],
      steps: [
        '대입: sin(π/6)cos(π/4) + cos(π/6)sin(π/4)',
        '계산: (1/2)(√2/2) + (√3/2)(√2/2) = √2/4 + √6/4',
        '결과: (√6 + √2)/4'
      ]
    },
    {
      id: 'pr-m-04',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '배각공식 대입',
      prompt: '2sin(x)cos(x) = ?',
      condition: 'x = π/8',
      mode: 'numeric',
      answer: '√2/2',
      accepted: ['√2/2', '1/√2', '(1/2)√2'],
      steps: [
        '대입: 배각공식 2sin(x)cos(x) = sin(2x)',
        '계산: sin(2 × π/8) = sin(π/4)',
        '결과: √2/2'
      ]
    },
    {
      id: 'pr-m-05',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '반각공식 대입',
      prompt: '(1 - cos 2x)/2 = ?',
      condition: 'x = π/3',
      mode: 'numeric',
      answer: '3/4',
      accepted: ['3/4'],
      steps: [
        '대입: 반각공식 (1 - cos 2x)/2 = sin²x',
        '계산: sin²(π/3) = (√3/2)² = 3/4',
        '결과: 3/4'
      ]
    },
    {
      id: 'pr-sym-01',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '대칭성 계산',
      prompt: 'sin(-π/6) + cos(-π/3) = ?',
      mode: 'numeric',
      answer: '0',
      accepted: ['0'],
      steps: [
        '대입: sin(-π/6) = -sin(π/6) = -1/2, cos(-π/3) = cos(π/3) = 1/2',
        '계산: -1/2 + 1/2',
        '결과: 0'
      ]
    },
    {
      id: 'pr-sym-02',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '대칭성 계산',
      prompt: 'cos(2π/3) + tan(3π/4) = ?',
      mode: 'numeric',
      answer: '-3/2',
      accepted: ['-3/2'],
      steps: [
        '대입: 보각 대칭 cos(π - π/3) = -1/2, tan(π - π/4) = -1',
        '계산: -1/2 + (-1) = -3/2',
        '결과: -3/2'
      ]
    },
    {
      id: 'pr-sym-03',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'hard',
      sublabel: '대칭성 계산',
      prompt: 'sin(5π/6) - cos(4π/3) + tan(-π/4) = ?',
      mode: 'numeric',
      answer: '0',
      accepted: ['0'],
      steps: [
        '대입: sin(π - π/6) = 1/2, cos(π + π/3) = -1/2, tan(-π/4) = -1',
        '계산: 1/2 - (-1/2) + (-1) = 1 - 1',
        '결과: 0'
      ]
    },
    {
      id: 'pr-h-12',
      quizType: 'practice',
      category: 'identities',
      difficulty: 'hard',
      sublabel: '덧셈정리 응용',
      prompt: 'tan(α + β) = ?',
      condition: 'tan α = 2, tan β = 3',
      mode: 'numeric',
      answer: '-1',
      accepted: ['-1'],
      steps: [
        '대입: (tan α + tan β) / (1 - tan α tan β)',
        '계산: (2 + 3) / (1 - 2 × 3) = 5 / (-5)',
        '결과: -1'
      ]
    },

    // ---------- 순수 삼각함수: 미분 ----------
    {
      id: 'pr-m-09',
      quizType: 'practice',
      category: 'derivatives',
      difficulty: 'medium',
      sublabel: '미분계수 대입',
      prompt: "f'(π/3) = ?",
      condition: 'f(x) = sin x',
      mode: 'numeric',
      answer: '1/2',
      accepted: ['1/2'],
      steps: [
        "대입: f'(x) = cos x에 x = π/3 대입",
        "계산: f'(π/3) = cos(π/3)",
        '결과: 1/2'
      ]
    },
    {
      id: 'pr-m-10',
      quizType: 'practice',
      category: 'derivatives',
      difficulty: 'medium',
      sublabel: '미분계수 대입',
      prompt: "f'(π/4) = ?",
      condition: 'f(x) = tan x',
      mode: 'numeric',
      answer: '2',
      accepted: ['2'],
      steps: [
        "대입: f'(x) = sec²x에 x = π/4 대입",
        '계산: sec(π/4) = √2 → (√2)² = 2',
        '결과: 2'
      ]
    },
    {
      id: 'pr-h-13',
      quizType: 'practice',
      category: 'derivatives',
      difficulty: 'hard',
      sublabel: '연쇄법칙 미분계수',
      prompt: "f'(π/8) = ?",
      condition: 'f(x) = sin²(2x)',
      mode: 'numeric',
      answer: '2',
      accepted: ['2'],
      steps: [
        "대입: f'(x) = 2sin(2x)cos(2x) × 2 = 2sin(4x)",
        "계산: f'(π/8) = 2sin(π/2) = 2 × 1",
        '결과: 2'
      ]
    },
    {
      id: 'pr-h-14',
      quizType: 'practice',
      category: 'derivatives',
      difficulty: 'hard',
      sublabel: '연쇄법칙 미분계수',
      prompt: "f'(π/6) = ?",
      condition: 'f(x) = tan(2x)',
      mode: 'numeric',
      answer: '8',
      accepted: ['8'],
      steps: [
        "대입: f'(x) = 2sec²(2x)에 x = π/6 대입",
        '계산: 2sec²(π/3) = 2 × 2² = 8',
        '결과: 8'
      ]
    },

    // ---------- 순수 삼각함수: 적분 ----------
    {
      id: 'pr-m-11',
      quizType: 'practice',
      category: 'integrals',
      difficulty: 'medium',
      sublabel: '정적분 계산',
      prompt: '∫₀^(π/2) cos x dx = ?',
      mode: 'numeric',
      answer: '1',
      accepted: ['1'],
      steps: [
        '대입: [sin x]₀^(π/2) = sin(π/2) - sin(0)',
        '계산: 1 - 0',
        '결과: 1'
      ]
    },
    {
      id: 'pr-m-12',
      quizType: 'practice',
      category: 'integrals',
      difficulty: 'medium',
      sublabel: '정적분 계산',
      prompt: '∫₀^(π/4) sec²x dx = ?',
      mode: 'numeric',
      answer: '1',
      accepted: ['1'],
      steps: [
        '대입: [tan x]₀^(π/4) = tan(π/4) - tan(0)',
        '계산: 1 - 0',
        '결과: 1'
      ]
    },
    {
      id: 'pr-h-09',
      quizType: 'practice',
      category: 'integrals',
      difficulty: 'hard',
      sublabel: '삼각치환 정적분',
      prompt: '∫₀ᵃ √(a² - x²) dx = ?',
      condition: 'a = 2',
      mode: 'numeric',
      answer: 'π',
      accepted: ['π'],
      steps: [
        '대입: 반지름 a = 2인 원의 1사분면 넓이 = (1/4)πa² (또는 x = 2sin θ 치환)',
        '계산: (1/4) × π × 2² = 4π/4',
        '결과: π'
      ]
    },
    {
      id: 'pr-h-10',
      quizType: 'practice',
      category: 'integrals',
      difficulty: 'hard',
      sublabel: '삼각 정적분',
      prompt: '∫_(π/6)^(π/3) sec²x dx = ?',
      mode: 'numeric',
      answer: '2√3/3',
      accepted: ['2√3/3', '2/√3', '√3 - √3/3', '√3 - 1/√3'],
      steps: [
        '대입: [tan x]_(π/6)^(π/3) = tan(π/3) - tan(π/6)',
        '계산: √3 - √3/3 = (3√3 - √3)/3',
        '결과: 2√3/3'
      ]
    },
    {
      id: 'pr-h-11',
      quizType: 'practice',
      category: 'integrals',
      difficulty: 'hard',
      sublabel: '로그 · 삼각 정적분',
      prompt: '∫₀^(π/4) tan x dx = ?',
      mode: 'numeric',
      answer: 'ln(√2)',
      accepted: ['ln(√2)', 'ln(2)/2', '(1/2)ln(2)', '(1/2)ln 2', 'ln 2/2'],
      steps: [
        '대입: [-ln|cos x|]₀^(π/4) = -ln(√2/2) - (-ln 1)',
        '계산: -ln(1/√2) = ln(√2) = (1/2)ln 2',
        '결과: ln(√2)'
      ]
    },

    // ---------- 역삼각함수 전용 실전 문제 (전부 category: 'inverse') ----------
    {
      id: 'pr-m-06',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'medium',
      sublabel: '역삼각함수 계산',
      prompt: 'arcsin(1/2) + arccos(0) = ?',
      mode: 'numeric',
      answer: '2π/3',
      accepted: ['2π/3', '(2/3)π'],
      steps: [
        '대입: arcsin(1/2) = π/6, arccos(0) = π/2',
        '계산: π/6 + π/2 = π/6 + 3π/6 = 4π/6',
        '결과: 2π/3'
      ]
    },
    {
      id: 'pr-m-07',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'medium',
      sublabel: '역삼각함수 계산',
      prompt: 'arctan(1) + arctan(√3) = ?',
      mode: 'numeric',
      answer: '7π/12',
      accepted: ['7π/12', '(7/12)π'],
      steps: [
        '대입: arctan(1) = π/4, arctan(√3) = π/3',
        '계산: π/4 + π/3 = 3π/12 + 4π/12',
        '결과: 7π/12'
      ]
    },
    {
      id: 'pr-m-08',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'medium',
      sublabel: '직각삼각형 합성',
      prompt: 'cos(arcsin(3/5)) = ?',
      mode: 'numeric',
      answer: '4/5',
      accepted: ['4/5'],
      steps: [
        '대입: θ = arcsin(3/5) → sin θ = 3/5 (빗변 5, 높이 3)',
        '계산: 밑변 = √(5² - 3²) = 4 → cos θ = 4/5',
        '결과: 4/5'
      ]
    },
    {
      id: 'pr-h-01',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 중첩 합성',
      prompt: 'tan(arcsin(4/5) + arctan(1/2)) = ?',
      mode: 'numeric',
      answer: '11/2',
      accepted: ['11/2'],
      steps: [
        '대입: α = arcsin(4/5) → tan α = 4/3, β = arctan(1/2) → tan β = 1/2',
        '계산: (4/3 + 1/2) / (1 - (4/3)(1/2)) = (11/6) / (1/3)',
        '결과: 11/2'
      ]
    },
    {
      id: 'pr-h-02',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '배각 · 역삼각 합성',
      prompt: 'sin(2·arccos(3/5)) = ?',
      mode: 'numeric',
      answer: '24/25',
      accepted: ['24/25'],
      steps: [
        '대입: θ = arccos(3/5) → cos θ = 3/5, sin θ = 4/5',
        '계산: sin(2θ) = 2sin θ cos θ = 2 × (4/5) × (3/5)',
        '결과: 24/25'
      ]
    },
    {
      id: 'pr-h-03',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '주각 범위 주의',
      prompt: 'arccos(cos(4π/3)) = ?',
      mode: 'numeric',
      answer: '2π/3',
      accepted: ['2π/3', '(2/3)π'],
      steps: [
        '대입: cos(4π/3) = -1/2 (4π/3은 arccos 주각 [0, π] 밖!)',
        '계산: [0, π] 범위에서 cos θ = -1/2인 각은 2π/3',
        '결과: 2π/3'
      ]
    },
    {
      id: 'pr-h-04',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '주각 범위 주의',
      prompt: 'arcsin(sin(5π/6)) = ?',
      mode: 'numeric',
      answer: 'π/6',
      accepted: ['π/6', '(1/6)π'],
      steps: [
        '대입: sin(5π/6) = 1/2 (5π/6은 arcsin 주각 [-π/2, π/2] 밖!)',
        '계산: [-π/2, π/2] 범위에서 sin θ = 1/2인 각은 π/6',
        '결과: π/6'
      ]
    },
    {
      id: 'pr-h-05',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '주각 범위 주의',
      prompt: 'arctan(tan(3π/4)) = ?',
      mode: 'numeric',
      answer: '-π/4',
      accepted: ['-π/4', '-(1/4)π'],
      steps: [
        '대입: tan(3π/4) = -1 (3π/4은 arctan 주각 (-π/2, π/2) 밖!)',
        '계산: (-π/2, π/2) 범위에서 tan θ = -1인 각은 -π/4',
        '결과: -π/4'
      ]
    },
    {
      id: 'pr-h-06',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 미분계수',
      prompt: "f'(1/2) = ?",
      condition: 'f(x) = arctan(2x)',
      mode: 'numeric',
      answer: '1',
      accepted: ['1'],
      steps: [
        "대입: f'(x) = 2 / (1 + (2x)²) = 2 / (1 + 4x²)",
        "계산: f'(1/2) = 2 / (1 + 4 × 1/4) = 2 / 2",
        '결과: 1'
      ]
    },
    {
      id: 'pr-h-07',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 미분계수',
      prompt: "f'(1) = ?",
      condition: 'f(x) = arcsin(x/2)',
      mode: 'numeric',
      answer: '√3/3',
      accepted: ['√3/3', '1/√3'],
      steps: [
        "대입: f'(x) = 1 / √(2² - x²) = 1 / √(4 - x²)",
        "계산: f'(1) = 1 / √(4 - 1) = 1 / √3",
        '결과: √3/3'
      ]
    },
    {
      id: 'pr-h-08',
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 정적분',
      prompt: '∫₀¹ 1/(1 + x²) dx = ?',
      mode: 'numeric',
      answer: 'π/4',
      accepted: ['π/4'],
      steps: [
        '대입: [arctan x]₀¹ = arctan(1) - arctan(0)',
        '계산: π/4 - 0',
        '결과: π/4'
      ]
    }
  ];

  // =========================================================================
  // 2. Dynamic Parametric Generators (15 generators — inverse cleanly isolated!)
  // =========================================================================
  var PYTH_TRIPLES = [
    { p: 3, q: 4, r: 5 },
    { p: 4, q: 3, r: 5 },
    { p: 5, q: 12, r: 13 },
    { p: 12, q: 5, r: 13 },
    { p: 8, q: 15, r: 17 },
    { p: 15, q: 8, r: 17 }
  ];

  // --- [중 · identities] Special-angle linear combinations ---
  function genSpecialTrigSum() {
    var templates = [
      { fn1: 'sin(π/6)', fn2: 'cos(π/3)', v1n: 1, v1d: 2, v2n: 1, v2d: 2, sqrt: 1 },
      { fn1: 'sin(π/3)', fn2: 'cos(π/6)', v1n: 1, v1d: 2, v2n: 1, v2d: 2, sqrt: 3 },
      { fn1: 'sin(π/4)', fn2: 'cos(π/4)', v1n: 1, v1d: 2, v2n: 1, v2d: 2, sqrt: 2 },
      { fn1: 'tan(π/4)', fn2: 'cos(π/3)', v1n: 1, v1d: 1, v2n: 1, v2d: 2, sqrt: 1 },
      { fn1: 'sec(π/3)', fn2: 'sin(π/6)', v1n: 2, v1d: 1, v2n: 1, v2d: 2, sqrt: 1 },
      { fn1: 'csc(π/6)', fn2: 'tan(π/4)', v1n: 2, v1d: 1, v2n: 1, v2d: 1, sqrt: 1 }
    ];
    var t = pick(templates);
    var k1 = pick([1, 2, 3, 4]);
    var k2 = pick([1, 2, 3]);
    var isPlus = Math.random() < 0.65;
    var num = isPlus
      ? (k1 * t.v1n * t.v2d + k2 * t.v2n * t.v1d)
      : (k1 * t.v1n * t.v2d - k2 * t.v2n * t.v1d);
    var den = t.v1d * t.v2d;
    var ans = formatSqrtFrac(num, t.sqrt, den);
    var c1Str = k1 === 1 ? '' : k1;
    var c2Str = k2 === 1 ? '' : k2;
    var op = isPlus ? '+' : '-';
    var v1Disp = formatSqrtFrac(t.v1n, t.sqrt, t.v1d);
    var v2Disp = formatSqrtFrac(t.v2n, t.sqrt, t.v2d);
    var t1Disp = formatSqrtFrac(k1 * t.v1n, t.sqrt, t.v1d);
    var t2Disp = formatSqrtFrac(k2 * t.v2n, t.sqrt, t.v2d);

    return {
      id: 'dyn-spec-' + t.fn1 + '-' + k1 + op + k2,
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '특수각 대입',
      prompt: c1Str + t.fn1 + ' ' + op + ' ' + c2Str + t.fn2 + ' = ?',
      mode: 'numeric',
      answer: ans,
      accepted: [ans],
      steps: [
        '대입: ' + t.fn1 + ' = ' + v1Disp + ', ' + t.fn2 + ' = ' + v2Disp,
        '계산: ' + t1Disp + ' ' + op + ' ' + t2Disp,
        '결과: ' + ans
      ]
    };
  }

  // --- [중 · identities] sin / cos / tan Symmetry Evaluation ---
  function genTrigSymmetryEval() {
    var cases = [
      { prompt: 'sin(-π/6) = ?', rule: '기함수 대칭: sin(-π/6) = -sin(π/6)', mid: '-1/2', ans: '-1/2' },
      { prompt: 'sin(-π/4) = ?', rule: '기함수 대칭: sin(-π/4) = -sin(π/4)', mid: '-√2/2', ans: '-√2/2' },
      { prompt: 'sin(-π/3) = ?', rule: '기함수 대칭: sin(-π/3) = -sin(π/3)', mid: '-√3/2', ans: '-√3/2' },
      { prompt: 'cos(-π/6) = ?', rule: '우함수 대칭: cos(-π/6) = cos(π/6)', mid: '√3/2', ans: '√3/2' },
      { prompt: 'cos(-π/4) = ?', rule: '우함수 대칭: cos(-π/4) = cos(π/4)', mid: '√2/2', ans: '√2/2' },
      { prompt: 'cos(-π/3) = ?', rule: '우함수 대칭: cos(-π/3) = cos(π/3)', mid: '1/2', ans: '1/2' },
      { prompt: 'tan(-π/4) = ?', rule: '기함수 대칭: tan(-π/4) = -tan(π/4)', mid: '-1', ans: '-1' },
      { prompt: 'tan(-π/3) = ?', rule: '기함수 대칭: tan(-π/3) = -tan(π/3)', mid: '-√3', ans: '-√3' },
      { prompt: 'sin(5π/6) = ?', rule: '보각 대칭: sin(π - π/6) = sin(π/6)', mid: '1/2', ans: '1/2' },
      { prompt: 'sin(2π/3) = ?', rule: '보각 대칭: sin(π - π/3) = sin(π/3)', mid: '√3/2', ans: '√3/2' },
      { prompt: 'cos(2π/3) = ?', rule: '보각 대칭: cos(π - π/3) = -cos(π/3)', mid: '-1/2', ans: '-1/2' },
      { prompt: 'cos(5π/6) = ?', rule: '보각 대칭: cos(π - π/6) = -cos(π/6)', mid: '-√3/2', ans: '-√3/2' },
      { prompt: 'tan(3π/4) = ?', rule: '보각 대칭: tan(π - π/4) = -tan(π/4)', mid: '-1', ans: '-1' },
      { prompt: 'tan(2π/3) = ?', rule: '보각 대칭: tan(π - π/3) = -tan(π/3)', mid: '-√3', ans: '-√3' },
      { prompt: 'sin(7π/6) = ?', rule: '반주기 대칭: sin(π + π/6) = -sin(π/6)', mid: '-1/2', ans: '-1/2' },
      { prompt: 'cos(4π/3) = ?', rule: '반주기 대칭: cos(π + π/3) = -cos(π/3)', mid: '-1/2', ans: '-1/2' },
      { prompt: 'tan(5π/4) = ?', rule: '주기 대칭: tan(π + π/4) = tan(π/4)', mid: '1', ans: '1' },
      { prompt: 'tan(4π/3) = ?', rule: '주기 대칭: tan(π + π/3) = tan(π/3)', mid: '√3', ans: '√3' }
    ];
    var c = pick(cases);
    return {
      id: 'dyn-sym-' + c.prompt,
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '삼각함수 대칭성',
      prompt: c.prompt,
      mode: 'numeric',
      answer: c.ans,
      accepted: [c.ans],
      steps: [
        '대입: ' + c.rule,
        '계산: 특수각 값 적용 → ' + c.mid,
        '결과: ' + c.ans
      ]
    };
  }

  // --- [중 · identities] Double-angle numeric substitution ---
  function genDoubleAngleEval() {
    var forms = [
      { expr: '2sin(x)cos(x)', rhs: 'sin(2x)', fn: 'sin' },
      { expr: 'cos²x - sin²x', rhs: 'cos(2x)', fn: 'cos' },
      { expr: '1 - 2sin²x', rhs: 'cos(2x)', fn: 'cos' },
      { expr: '2cos²x - 1', rhs: 'cos(2x)', fn: 'cos' }
    ];
    var angles = [
      { xStr: 'π/12', twoXStr: 'π/6', sinVal: '1/2', cosVal: '√3/2' },
      { xStr: 'π/8', twoXStr: 'π/4', sinVal: '√2/2', cosVal: '√2/2' },
      { xStr: 'π/6', twoXStr: 'π/3', sinVal: '√3/2', cosVal: '1/2' },
      { xStr: 'π/4', twoXStr: 'π/2', sinVal: '1', cosVal: '0' },
      { xStr: 'π/3', twoXStr: '2π/3', sinVal: '√3/2', cosVal: '-1/2' }
    ];
    var f = pick(forms);
    var a = pick(angles);
    var ans = f.fn === 'sin' ? a.sinVal : a.cosVal;

    return {
      id: 'dyn-dbl-' + f.expr + '-' + a.xStr,
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '배각공식 대입',
      prompt: f.expr + ' = ?',
      condition: 'x = ' + a.xStr,
      mode: 'numeric',
      answer: ans,
      accepted: [ans],
      steps: [
        '대입: 배각공식 ' + f.expr + ' = ' + f.rhs,
        '계산: ' + f.fn + '(2 × ' + a.xStr + ') = ' + f.fn + '(' + a.twoXStr + ')',
        '결과: ' + ans
      ]
    };
  }

  // --- [중 · identities] Half-angle substitution ---
  function genHalfAngleEval() {
    var isSin = Math.random() < 0.5;
    var angles = [
      { xStr: 'π/6', sinSq: '1/4', cosSq: '3/4', sinV: '1/2', cosV: '√3/2' },
      { xStr: 'π/4', sinSq: '1/2', cosSq: '1/2', sinV: '√2/2', cosV: '√2/2' },
      { xStr: 'π/3', sinSq: '3/4', cosSq: '1/4', sinV: '√3/2', cosV: '1/2' }
    ];
    var a = pick(angles);
    var prompt = isSin ? '(1 - cos 2x)/2 = ?' : '(1 + cos 2x)/2 = ?';
    var rhs = isSin ? 'sin²x' : 'cos²x';
    var baseV = isSin ? a.sinV : a.cosV;
    var ans = isSin ? a.sinSq : a.cosSq;

    return {
      id: 'dyn-half-' + (isSin ? 's' : 'c') + '-' + a.xStr,
      quizType: 'practice',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '반각공식 대입',
      prompt: prompt,
      condition: 'x = ' + a.xStr,
      mode: 'numeric',
      answer: ans,
      accepted: [ans],
      steps: [
        '대입: 반각공식 ' + prompt.replace(' = ?', '') + ' = ' + rhs,
        '계산: (' + baseV + ')² = ' + ans,
        '결과: ' + ans
      ]
    };
  }

  // --- [상 · identities] Double-angle / sum-diff rational ratios ---
  function genHardIdentityRatio() {
    var variant = pick(['sin2', 'cos2', 'tan2', 'tanSum', 'tanDiff']);
    if (variant === 'tanSum' || variant === 'tanDiff') {
      var pairs = [
        { a: 1, b: 2 }, { a: 1, b: 3 }, { a: 2, b: 3 }, { a: 1, b: 4 },
        { a: 2, b: 5 }, { a: 3, b: 4 }, { a: 3, b: 2 }
      ];
      var pr = pick(pairs);
      var isPlus = variant === 'tanSum';
      var num = isPlus ? (pr.a + pr.b) : (pr.a - pr.b);
      var den = isPlus ? (1 - pr.a * pr.b) : (1 + pr.a * pr.b);
      var ans = formatFrac(num, den);
      var op = isPlus ? '+' : '-';
      var invOp = isPlus ? '-' : '+';
      return {
        id: 'dyn-tan-' + variant + '-' + pr.a + '-' + pr.b,
        quizType: 'practice',
        category: 'identities',
        difficulty: 'hard',
        sublabel: '덧셈정리 응용',
        prompt: 'tan(α ' + op + ' β) = ?',
        condition: 'tan α = ' + pr.a + ', tan β = ' + pr.b,
        mode: 'numeric',
        answer: ans,
        accepted: [ans],
        steps: [
          '대입: (tan α ' + op + ' tan β) / (1 ' + invOp + ' tan α tan β)',
          '계산: (' + pr.a + ' ' + op + ' ' + pr.b + ') / (1 ' + invOp + ' ' + (pr.a * pr.b) + ') = ' + num + '/' + den,
          '결과: ' + ans
        ]
      };
    }

    var t = pick(PYTH_TRIPLES);
    if (variant === 'sin2') {
      var ansS = formatFrac(2 * t.p * t.q, t.r * t.r);
      return {
        id: 'dyn-id-sin2-' + t.p + '-' + t.r,
        quizType: 'practice',
        category: 'identities',
        difficulty: 'hard',
        sublabel: '배각 비율 계산',
        prompt: 'sin(2θ) = ?',
        condition: 'sin θ = ' + t.p + '/' + t.r + ', 0 < θ < π/2',
        mode: 'numeric',
        answer: ansS,
        accepted: [ansS],
        steps: [
          '대입: 1사분면이므로 cos θ = √(1 - (' + t.p + '/' + t.r + ')²) = ' + t.q + '/' + t.r,
          '계산: sin(2θ) = 2 × (' + t.p + '/' + t.r + ') × (' + t.q + '/' + t.r + ')',
          '결과: ' + ansS
        ]
      };
    }
    if (variant === 'cos2') {
      var ansC = formatFrac(t.q * t.q - t.p * t.p, t.r * t.r);
      return {
        id: 'dyn-id-cos2-' + t.p + '-' + t.r,
        quizType: 'practice',
        category: 'identities',
        difficulty: 'hard',
        sublabel: '배각 비율 계산',
        prompt: 'cos(2θ) = ?',
        condition: 'sin θ = ' + t.p + '/' + t.r,
        mode: 'numeric',
        answer: ansC,
        accepted: [ansC],
        steps: [
          '대입: cos(2θ) = 1 - 2sin²θ',
          '계산: 1 - 2 × (' + t.p + '/' + t.r + ')² = 1 - ' + (2 * t.p * t.p) + '/' + (t.r * t.r),
          '결과: ' + ansC
        ]
      };
    }

    var tanChoices = [
      { a: 1, b: 2 }, { a: 1, b: 3 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 1, b: 4 }
    ];
    var tc = pick(tanChoices);
    var ansT = formatFrac(2 * tc.a * tc.b, tc.b * tc.b - tc.a * tc.a);
    return {
      id: 'dyn-id-tan2-' + tc.a + '-' + tc.b,
      quizType: 'practice',
      category: 'identities',
      difficulty: 'hard',
      sublabel: '배각 비율 계산',
      prompt: 'tan(2θ) = ?',
      condition: 'tan θ = ' + tc.a + '/' + tc.b,
      mode: 'numeric',
      answer: ansT,
      accepted: [ansT],
      steps: [
        '대입: tan(2θ) = 2tan θ / (1 - tan²θ)',
        '계산: (2 × ' + tc.a + '/' + tc.b + ') / (1 - ' + (tc.a * tc.a) + '/' + (tc.b * tc.b) + ')',
        '결과: ' + ansT
      ]
    };
  }

  // --- [중 · derivatives] Pure-trig derivative evaluated at special angle ---
  function genTrigDerivEval() {
    var k = pick([1, 2, 3, 4]);
    var kStr = k === 1 ? '' : String(k);
    var templates = [
      {
        fn: 'sin x', dfn: 'cos x',
        pts: [
          { x: 'π/6', n: 1, s: 3, d: 2 },
          { x: 'π/4', n: 1, s: 2, d: 2 },
          { x: 'π/3', n: 1, s: 1, d: 2 }
        ]
      },
      {
        fn: 'cos x', dfn: '-sin x',
        pts: [
          { x: 'π/6', n: -1, s: 1, d: 2 },
          { x: 'π/4', n: -1, s: 2, d: 2 },
          { x: 'π/3', n: -1, s: 3, d: 2 }
        ]
      },
      {
        fn: 'tan x', dfn: 'sec²x',
        pts: [
          { x: 'π/6', n: 4, s: 1, d: 3 },
          { x: 'π/4', n: 2, s: 1, d: 1 },
          { x: 'π/3', n: 4, s: 1, d: 1 }
        ]
      },
      {
        fn: 'cot x', dfn: '-csc²x',
        pts: [
          { x: 'π/6', n: -4, s: 1, d: 1 },
          { x: 'π/4', n: -2, s: 1, d: 1 },
          { x: 'π/3', n: -4, s: 1, d: 3 }
        ]
      },
      {
        fn: 'sec x', dfn: 'sec x tan x',
        pts: [
          { x: 'π/4', n: 1, s: 2, d: 1 },
          { x: 'π/3', n: 2, s: 3, d: 1 }
        ]
      }
    ];
    var t = pick(templates);
    var pt = pick(t.pts);
    var ans = formatSqrtFrac(k * pt.n, pt.s, pt.d);
    var baseAns = formatSqrtFrac(pt.n, pt.s, pt.d);

    return {
      id: 'dyn-der-m-' + k + '-' + t.fn + '-' + pt.x,
      quizType: 'practice',
      category: 'derivatives',
      difficulty: 'medium',
      sublabel: '미분계수 대입',
      prompt: "f'(" + pt.x + ') = ?',
      condition: 'f(x) = ' + kStr + t.fn,
      mode: 'numeric',
      answer: ans,
      accepted: [ans],
      steps: [
        "대입: f'(x) = " + kStr + '(' + t.dfn + ')에 x = ' + pt.x + ' 대입',
        '계산: ' + (k === 1 ? baseAns : k + ' × (' + baseAns + ')'),
        '결과: ' + ans
      ]
    };
  }

  // --- [상 · derivatives] Pure-trig chain & power derivatives (ZERO arc*) ---
  function genPureTrigChainDeriv() {
    var kind = pick(['sinSqKx', 'cosSqKx', 'tanKx', 'sinKxCos', 'secKx']);

    if (kind === 'sinSqKx' || kind === 'cosSqKx') {
      var isSin = kind === 'sinSqKx';
      var k = pick([1, 2, 3, 4]);
      var kStr = k === 1 ? '' : String(k);
      var denom = 4 * k;
      var ans = isSin ? String(k) : String(-k);
      var signStr = isSin ? '' : '-';
      return {
        id: 'dyn-der-h-sq-' + kind + '-' + k,
        quizType: 'practice',
        category: 'derivatives',
        difficulty: 'hard',
        sublabel: '연쇄법칙 미분계수',
        prompt: "f'(π/" + denom + ') = ?',
        condition: 'f(x) = ' + (isSin ? 'sin²' : 'cos²') + '(' + kStr + 'x)',
        mode: 'numeric',
        answer: ans,
        accepted: [ans],
        steps: [
          "대입: f'(x) = " + signStr + (k === 1 ? '' : k) + 'sin(' + (2 * k) + 'x)',
          "계산: f'(π/" + denom + ') = ' + signStr + k + ' × sin(π/2)',
          '결과: ' + ans
        ]
      };
    }

    if (kind === 'tanKx') {
      var k2 = pick([2, 3, 4]);
      // f(x) = tan(kx) -> k·sec²(kx); at x = π/(4k) -> 2k
      var ans2 = String(2 * k2);
      return {
        id: 'dyn-der-h-tank-' + k2,
        quizType: 'practice',
        category: 'derivatives',
        difficulty: 'hard',
        sublabel: '연쇄법칙 미분계수',
        prompt: "f'(π/" + (4 * k2) + ') = ?',
        condition: 'f(x) = tan(' + k2 + 'x)',
        mode: 'numeric',
        answer: ans2,
        accepted: [ans2],
        steps: [
          "대입: f'(x) = " + k2 + 'sec²(' + k2 + 'x)',
          "계산: f'(π/" + (4 * k2) + ') = ' + k2 + 'sec²(π/4) = ' + k2 + ' × 2',
          '결과: ' + ans2
        ]
      };
    }

    if (kind === 'secKx') {
      var k3 = pick([2, 3]);
      // f(x) = sec(kx) -> k·sec(kx)tan(kx); at x = π/(3k) -> k·2·√3 = 2k√3
      var ans3 = formatSqrtFrac(2 * k3, 3, 1);
      return {
        id: 'dyn-der-h-seck-' + k3,
        quizType: 'practice',
        category: 'derivatives',
        difficulty: 'hard',
        sublabel: '연쇄법칙 미분계수',
        prompt: "f'(π/" + (3 * k3) + ') = ?',
        condition: 'f(x) = sec(' + k3 + 'x)',
        mode: 'numeric',
        answer: ans3,
        accepted: [ans3],
        steps: [
          "대입: f'(x) = " + k3 + 'sec(' + k3 + 'x)tan(' + k3 + 'x)',
          "계산: f'(π/" + (3 * k3) + ') = ' + k3 + ' × sec(π/3) × tan(π/3) = ' + k3 + ' × 2 × √3',
          '결과: ' + ans3
        ]
      };
    }

    // f(x) = sin(kx) at x = π/(3k) -> k·cos(π/3) = k/2
    var k4 = pick([2, 3, 4, 5]);
    var ans4 = formatFrac(k4, 2);
    return {
      id: 'dyn-der-h-sink-' + k4,
      quizType: 'practice',
      category: 'derivatives',
      difficulty: 'hard',
      sublabel: '연쇄법칙 미분계수',
      prompt: "f'(π/" + (3 * k4) + ') = ?',
      condition: 'f(x) = sin(' + k4 + 'x)',
      mode: 'numeric',
      answer: ans4,
      accepted: [ans4],
      steps: [
        "대입: f'(x) = " + k4 + 'cos(' + k4 + 'x)',
        "계산: f'(π/" + (3 * k4) + ') = ' + k4 + 'cos(π/3) = ' + k4 + ' × (1/2)',
        '결과: ' + ans4
      ]
    };
  }

  // --- [중 · integrals] Basic definite pure-trig integrals ---
  function genBasicDefIntegral() {
    var k = pick([1, 2, 3, 4]);
    var kStr = k === 1 ? '' : String(k);
    var templates = [
      { fn: 'cos x', anti: 'sin x', lo: '0', hi: 'π/2', n: 1, s: 1, d: 1, calc: 'sin(π/2) - sin(0) = 1' },
      { fn: 'cos x', anti: 'sin x', lo: '0', hi: 'π/6', n: 1, s: 1, d: 2, calc: 'sin(π/6) - sin(0) = 1/2' },
      { fn: 'cos x', anti: 'sin x', lo: '0', hi: 'π/3', n: 1, s: 3, d: 2, calc: 'sin(π/3) - sin(0) = √3/2' },
      { fn: 'sin x', anti: '-cos x', lo: '0', hi: 'π/2', n: 1, s: 1, d: 1, calc: '-cos(π/2) + cos(0) = 1' },
      { fn: 'sin x', anti: '-cos x', lo: '0', hi: 'π', n: 2, s: 1, d: 1, calc: '-cos(π) + cos(0) = 2' },
      { fn: 'sin x', anti: '-cos x', lo: '0', hi: 'π/3', n: 1, s: 1, d: 2, calc: '-cos(π/3) + cos(0) = 1/2' },
      { fn: 'sec²x', anti: 'tan x', lo: '0', hi: 'π/4', n: 1, s: 1, d: 1, calc: 'tan(π/4) - tan(0) = 1' },
      { fn: 'sec²x', anti: 'tan x', lo: '0', hi: 'π/3', n: 1, s: 3, d: 1, calc: 'tan(π/3) - tan(0) = √3' }
    ];
    var t = pick(templates);
    var ans = formatSqrtFrac(k * t.n, t.s, t.d);

    return {
      id: 'dyn-int-m-' + k + '-' + t.fn + '-' + t.lo + '-' + t.hi,
      quizType: 'practice',
      category: 'integrals',
      difficulty: 'medium',
      sublabel: '정적분 계산',
      prompt: '∫_' + t.lo + '^(' + t.hi + ') ' + kStr + t.fn + ' dx = ?',
      mode: 'numeric',
      answer: ans,
      accepted: [ans],
      steps: [
        '대입: [' + kStr + '(' + t.anti + ')]_' + t.lo + '^(' + t.hi + ')',
        '계산: ' + (k === 1 ? t.calc : k + ' × (' + t.calc + ')'),
        '결과: ' + ans
      ]
    };
  }

  // --- [상 · integrals] Pure-trig hard definite integrals (ZERO arc*) ---
  function genHardPureTrigIntegral() {
    var kind = pick(['quarterCircle', 'sinSq', 'secSqRange', 'cscSqRange', 'tanRange']);

    if (kind === 'quarterCircle') {
      var a = pick([2, 3, 4, 6]);
      var ans = formatPiFrac(a * a, 4);
      return {
        id: 'dyn-int-h-qc-' + a,
        quizType: 'practice',
        category: 'integrals',
        difficulty: 'hard',
        sublabel: '삼각치환 정적분',
        prompt: '∫₀ᵃ √(a² - x²) dx = ?',
        condition: 'a = ' + a,
        mode: 'numeric',
        answer: ans,
        accepted: [ans],
        steps: [
          '대입: x = ' + a + 'sin θ 치환 (또는 반지름 ' + a + '인 원의 1/4 넓이 = πa²/4)',
          '계산: π × ' + a + '² / 4 = ' + (a * a) + 'π/4',
          '결과: ' + ans
        ]
      };
    }

    if (kind === 'sinSq') {
      var isSin = Math.random() < 0.5;
      var k = pick([1, 2, 3, 4]);
      var kStr = k === 1 ? '' : String(k);
      var fn = isSin ? 'sin²x' : 'cos²x';
      var ansS = formatPiFrac(k, 4);
      return {
        id: 'dyn-int-h-sq-' + k + '-' + fn,
        quizType: 'practice',
        category: 'integrals',
        difficulty: 'hard',
        sublabel: '반각 치환 정적분',
        prompt: '∫₀^(π/2) ' + kStr + fn + ' dx = ?',
        mode: 'numeric',
        answer: ansS,
        accepted: [ansS],
        steps: [
          '대입: 반각공식 (1 ' + (isSin ? '-' : '+') + ' cos 2x)/2 적용',
          '계산: ' + kStr + '[x/2 ' + (isSin ? '-' : '+') + ' sin(2x)/4]₀^(π/2) = ' + k + ' × (π/4)',
          '결과: ' + ansS
        ]
      };
    }

    if (kind === 'cscSqRange') {
      // ∫_(π/4)^(π/2) k·csc²x dx = k[-cot x]_(π/4)^(π/2) = k(0 - (-1)) = k
      var kc = pick([1, 2, 3, 4]);
      var kcStr = kc === 1 ? '' : String(kc);
      return {
        id: 'dyn-int-h-csc-' + kc,
        quizType: 'practice',
        category: 'integrals',
        difficulty: 'hard',
        sublabel: '삼각 정적분',
        prompt: '∫_(π/4)^(π/2) ' + kcStr + 'csc²x dx = ?',
        mode: 'numeric',
        answer: String(kc),
        accepted: [String(kc)],
        steps: [
          '대입: [' + (kc === 1 ? '' : kc) + '(-cot x)]_(π/4)^(π/2)',
          '계산: ' + kc + ' × (-cot(π/2) + cot(π/4)) = ' + kc + ' × (0 + 1)',
          '결과: ' + kc
        ]
      };
    }

    if (kind === 'tanRange') {
      // ∫₀^(π/3) k·tan x dx = k[-ln|cos x|]₀^(π/3) = k·ln(2)
      var kt = pick([1, 2, 3]);
      var ktStr = kt === 1 ? '' : String(kt);
      var ansT = kt === 1 ? 'ln(2)' : kt + 'ln(2)';
      return {
        id: 'dyn-int-h-tan-' + kt,
        quizType: 'practice',
        category: 'integrals',
        difficulty: 'hard',
        sublabel: '로그 · 삼각 정적분',
        prompt: '∫₀^(π/3) ' + ktStr + 'tan x dx = ?',
        mode: 'numeric',
        answer: ansT,
        accepted: [ansT, ktStr + 'ln 2'],
        steps: [
          '대입: [' + ktStr + '(-ln|cos x|)]₀^(π/3) = ' + ktStr + '(-ln(1/2) + ln 1)',
          '계산: ' + ktStr + 'ln(2)',
          '결과: ' + ansT
        ]
      };
    }

    var k2 = pick([1, 2, 3]);
    var k2Str = k2 === 1 ? '' : String(k2);
    var ansSec = formatSqrtFrac(2 * k2, 3, 3);
    return {
      id: 'dyn-int-h-sec-' + k2,
      quizType: 'practice',
      category: 'integrals',
      difficulty: 'hard',
      sublabel: '삼각 정적분',
      prompt: '∫_(π/6)^(π/3) ' + k2Str + 'sec²x dx = ?',
      mode: 'numeric',
      answer: ansSec,
      accepted: [ansSec],
      steps: [
        '대입: [' + k2Str + 'tan x]_(π/6)^(π/3) = ' + k2Str + '(tan(π/3) - tan(π/6))',
        '계산: ' + k2Str + '(√3 - √3/3) = ' + k2 + ' × (2√3/3)',
        '결과: ' + ansSec
      ]
    };
  }

  // =========================================================================
  // Inverse-Trig Dedicated Dynamic Generators (category: 'inverse' ONLY)
  // =========================================================================
  function genPythagoreanInvTrig() {
    var t = pick(PYTH_TRIPLES);
    var modes = [
      {
        prompt: 'cos(arcsin(' + t.p + '/' + t.r + ')) = ?',
        ans: formatFrac(t.q, t.r),
        s1: '대입: θ = arcsin(' + t.p + '/' + t.r + ') → 빗변 ' + t.r + ', 높이 ' + t.p,
        s2: '계산: 밑변 = √(' + t.r + '² - ' + t.p + '²) = ' + t.q + ' → cos θ = ' + t.q + '/' + t.r
      },
      {
        prompt: 'sin(arccos(' + t.q + '/' + t.r + ')) = ?',
        ans: formatFrac(t.p, t.r),
        s1: '대입: θ = arccos(' + t.q + '/' + t.r + ') → 빗변 ' + t.r + ', 밑변 ' + t.q,
        s2: '계산: 높이 = √(' + t.r + '² - ' + t.q + '²) = ' + t.p + ' → sin θ = ' + t.p + '/' + t.r
      },
      {
        prompt: 'tan(arcsin(' + t.p + '/' + t.r + ')) = ?',
        ans: formatFrac(t.p, t.q),
        s1: '대입: θ = arcsin(' + t.p + '/' + t.r + ') → 높이 ' + t.p + ', 빗변 ' + t.r + ', 밑변 ' + t.q,
        s2: '계산: tan θ = 높이 / 밑변 = ' + t.p + '/' + t.q
      },
      {
        prompt: 'sec(arctan(' + t.p + '/' + t.q + ')) = ?',
        ans: formatFrac(t.r, t.q),
        s1: '대입: θ = arctan(' + t.p + '/' + t.q + ') → 높이 ' + t.p + ', 밑변 ' + t.q,
        s2: '계산: 빗변 = √(' + t.p + '² + ' + t.q + '²) = ' + t.r + ' → sec θ = ' + t.r + '/' + t.q
      }
    ];
    var m = pick(modes);
    return {
      id: 'dyn-pyth-' + m.prompt,
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'medium',
      sublabel: '직각삼각형 합성',
      prompt: m.prompt,
      mode: 'numeric',
      answer: m.ans,
      accepted: [m.ans],
      steps: [m.s1, m.s2, '결과: ' + m.ans]
    };
  }

  function genInvTrigSum() {
    var items = [
      { expr: 'arcsin(1/2)', num: 1, den: 6 },
      { expr: 'arcsin(√2/2)', num: 1, den: 4 },
      { expr: 'arcsin(√3/2)', num: 1, den: 3 },
      { expr: 'arcsin(1)', num: 1, den: 2 },
      { expr: 'arccos(0)', num: 1, den: 2 },
      { expr: 'arccos(1/2)', num: 1, den: 3 },
      { expr: 'arccos(√3/2)', num: 1, den: 6 },
      { expr: 'arctan(1)', num: 1, den: 4 },
      { expr: 'arctan(√3)', num: 1, den: 3 },
      { expr: 'arctan(√3/3)', num: 1, den: 6 }
    ];
    var a = pick(items);
    var b = pick(items);
    while (b.expr === a.expr) b = pick(items);
    var isPlus = Math.random() < 0.7;
    var op = isPlus ? '+' : '-';
    var num = isPlus ? (a.num * b.den + b.num * a.den) : (a.num * b.den - b.num * a.den);
    var den = a.den * b.den;
    var ans = formatPiFrac(num, den);
    var aDisp = formatPiFrac(a.num, a.den);
    var bDisp = formatPiFrac(b.num, b.den);

    return {
      id: 'dyn-invsum-' + a.expr + op + b.expr,
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'medium',
      sublabel: '역삼각함수 계산',
      prompt: a.expr + ' ' + op + ' ' + b.expr + ' = ?',
      mode: 'numeric',
      answer: ans,
      accepted: [ans],
      steps: [
        '대입: ' + a.expr + ' = ' + aDisp + ', ' + b.expr + ' = ' + bDisp,
        '계산: ' + aDisp + ' ' + op + ' ' + bDisp,
        '결과: ' + ans
      ]
    };
  }

  function genDoubleAngleInvTrig() {
    var t = pick(PYTH_TRIPLES.slice(0, 4));
    var kind = pick(['sin2arccos', 'cos2arcsin', 'cos2arctan', 'tanSum']);

    if (kind === 'sin2arccos') {
      var ans = formatFrac(2 * t.p * t.q, t.r * t.r);
      return {
        id: 'dyn-h-s2ac-' + t.q + '-' + t.r,
        quizType: 'practice',
        category: 'inverse',
        difficulty: 'hard',
        sublabel: '배각 · 역삼각 합성',
        prompt: 'sin(2·arccos(' + t.q + '/' + t.r + ')) = ?',
        mode: 'numeric',
        answer: ans,
        accepted: [ans],
        steps: [
          '대입: θ = arccos(' + t.q + '/' + t.r + ') → cos θ = ' + t.q + '/' + t.r + ', sin θ = ' + t.p + '/' + t.r,
          '계산: 2sin θ cos θ = 2 × (' + t.p + '/' + t.r + ') × (' + t.q + '/' + t.r + ')',
          '결과: ' + ans
        ]
      };
    }

    if (kind === 'cos2arcsin') {
      var ans2 = formatFrac(t.r * t.r - 2 * t.p * t.p, t.r * t.r);
      return {
        id: 'dyn-h-c2as-' + t.p + '-' + t.r,
        quizType: 'practice',
        category: 'inverse',
        difficulty: 'hard',
        sublabel: '배각 · 역삼각 합성',
        prompt: 'cos(2·arcsin(' + t.p + '/' + t.r + ')) = ?',
        mode: 'numeric',
        answer: ans2,
        accepted: [ans2],
        steps: [
          '대입: θ = arcsin(' + t.p + '/' + t.r + ') → cos(2θ) = 1 - 2sin²θ',
          '계산: 1 - 2 × (' + t.p + '/' + t.r + ')² = 1 - ' + (2 * t.p * t.p) + '/' + (t.r * t.r),
          '결과: ' + ans2
        ]
      };
    }

    if (kind === 'cos2arctan') {
      var m = pick([1, 2, 3, 4]);
      var ans3 = formatFrac(m * m - 1, m * m + 1);
      return {
        id: 'dyn-h-c2at-1-' + m,
        quizType: 'practice',
        category: 'inverse',
        difficulty: 'hard',
        sublabel: '배각 · 역삼각 합성',
        prompt: 'cos(2·arctan(1/' + m + ')) = ?',
        mode: 'numeric',
        answer: ans3,
        accepted: [ans3],
        steps: [
          '대입: θ = arctan(1/' + m + ') → cos(2θ) = (1 - tan²θ)/(1 + tan²θ)',
          '계산: (1 - 1/' + (m * m) + ') / (1 + 1/' + (m * m) + ') = ' + (m * m - 1) + '/' + (m * m + 1),
          '결과: ' + ans3
        ]
      };
    }

    var k = pick([2, 3, 4]);
    var num4 = t.p * k + t.q;
    var den4 = t.q * k - t.p;
    if (den4 === 0) {
      k = 5;
      num4 = t.p * k + t.q;
      den4 = t.q * k - t.p;
    }
    var ans4 = formatFrac(num4, den4);
    return {
      id: 'dyn-h-tansum-' + t.p + '-' + t.r + '-' + k,
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 중첩 합성',
      prompt: 'tan(arcsin(' + t.p + '/' + t.r + ') + arctan(1/' + k + ')) = ?',
      mode: 'numeric',
      answer: ans4,
      accepted: [ans4],
      steps: [
        '대입: tan α = ' + t.p + '/' + t.q + ', tan β = 1/' + k,
        '계산: (' + t.p + '/' + t.q + ' + 1/' + k + ') / (1 - ' + t.p + '/' + (t.q * k) + ') = ' + num4 + '/' + den4,
        '결과: ' + ans4
      ]
    };
  }

  function genRangeTrapInvTrig() {
    var cases = [
      { prompt: 'arccos(cos(4π/3)) = ?', val: '-1/2', ans: '2π/3', range: '[0, π]' },
      { prompt: 'arccos(cos(5π/4)) = ?', val: '-√2/2', ans: '3π/4', range: '[0, π]' },
      { prompt: 'arccos(cos(7π/6)) = ?', val: '-√3/2', ans: '5π/6', range: '[0, π]' },
      { prompt: 'arccos(cos(-π/3)) = ?', val: '1/2', ans: 'π/3', range: '[0, π]' },
      { prompt: 'arccos(cos(5π/3)) = ?', val: '1/2', ans: 'π/3', range: '[0, π]' },
      { prompt: 'arcsin(sin(2π/3)) = ?', val: '√3/2', ans: 'π/3', range: '[-π/2, π/2]' },
      { prompt: 'arcsin(sin(3π/4)) = ?', val: '√2/2', ans: 'π/4', range: '[-π/2, π/2]' },
      { prompt: 'arcsin(sin(5π/6)) = ?', val: '1/2', ans: 'π/6', range: '[-π/2, π/2]' },
      { prompt: 'arcsin(sin(4π/3)) = ?', val: '-√3/2', ans: '-π/3', range: '[-π/2, π/2]' },
      { prompt: 'arcsin(sin(7π/6)) = ?', val: '-1/2', ans: '-π/6', range: '[-π/2, π/2]' },
      { prompt: 'arctan(tan(3π/4)) = ?', val: '-1', ans: '-π/4', range: '(-π/2, π/2)' },
      { prompt: 'arctan(tan(5π/6)) = ?', val: '-√3/3', ans: '-π/6', range: '(-π/2, π/2)' },
      { prompt: 'arctan(tan(2π/3)) = ?', val: '-√3', ans: '-π/3', range: '(-π/2, π/2)' },
      { prompt: 'arctan(tan(5π/4)) = ?', val: '1', ans: 'π/4', range: '(-π/2, π/2)' }
    ];
    var c = pick(cases);
    return {
      id: 'dyn-trap-' + c.prompt,
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '주각 범위 주의',
      prompt: c.prompt,
      mode: 'numeric',
      answer: c.ans,
      accepted: [c.ans],
      steps: [
        '대입: 안쪽 삼각함수 값 = ' + c.val + ' (원래 각이 주각 ' + c.range + ' 밖!)',
        '계산: 주각 ' + c.range + ' 안에서 같은 값을 주는 각을 선택',
        '결과: ' + c.ans
      ]
    };
  }

  function genInvTrigChainDeriv() {
    var kind = pick(['arctanKx', 'arcsinXoverA', 'arctanXoverA', 'arccosXoverA']);
    if (kind === 'arctanKx') {
      var k = pick([2, 3, 4, 5]);
      var ans = formatFrac(k, 2);
      return {
        id: 'dyn-invder-atk-' + k,
        quizType: 'practice',
        category: 'inverse',
        difficulty: 'hard',
        sublabel: '역삼각 미분계수',
        prompt: "f'(1/" + k + ') = ?',
        condition: 'f(x) = arctan(' + k + 'x)',
        mode: 'numeric',
        answer: ans,
        accepted: [ans],
        steps: [
          "대입: f'(x) = " + k + ' / (1 + (' + k + 'x)²)',
          "계산: f'(1/" + k + ') = ' + k + ' / (1 + 1²) = ' + k + '/2',
          '결과: ' + ans
        ]
      };
    }
    if (kind === 'arcsinXoverA' || kind === 'arccosXoverA') {
      var isArcsin = kind === 'arcsinXoverA';
      var a = pick([2, 4, 6, 8]);
      var x0 = a / 2;
      var sign = isArcsin ? 1 : -1;
      var ansA = formatSqrtFrac(sign * 2, 3, 3 * a);
      var fnName = isArcsin ? 'arcsin' : 'arccos';
      var signStr = isArcsin ? '' : '-';
      return {
        id: 'dyn-invder-' + fnName + '-' + a,
        quizType: 'practice',
        category: 'inverse',
        difficulty: 'hard',
        sublabel: '역삼각 미분계수',
        prompt: "f'(" + x0 + ') = ?',
        condition: 'f(x) = ' + fnName + '(x/' + a + ')',
        mode: 'numeric',
        answer: ansA,
        accepted: [ansA],
        steps: [
          "대입: f'(x) = " + signStr + '1 / √(' + a + '² - x²)',
          "계산: f'(" + x0 + ') = ' + signStr + '1 / √(' + (a * a) + ' - ' + (x0 * x0) + ') = ' + signStr + '1 / (' + x0 + '√3)',
          '결과: ' + ansA
        ]
      };
    }
    var a2 = pick([2, 3, 4, 5]);
    var ansB = formatFrac(1, 2 * a2);
    return {
      id: 'dyn-invder-ata-' + a2,
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 미분계수',
      prompt: "f'(" + a2 + ') = ?',
      condition: 'f(x) = arctan(x/' + a2 + ')',
      mode: 'numeric',
      answer: ansB,
      accepted: [ansB],
      steps: [
        "대입: f'(x) = " + a2 + ' / (' + a2 + '² + x²)',
        "계산: f'(" + a2 + ') = ' + a2 + ' / (' + (a2 * a2) + ' + ' + (a2 * a2) + ') = ' + a2 + '/' + (2 * a2 * a2),
        '결과: ' + ansB
      ]
    };
  }

  function genInvTrigDefIntegral() {
    var kind = pick(['arctanA', 'arcsinHalfA']);
    if (kind === 'arctanA') {
      var a2 = pick([1, 2, 3, 4]);
      var ans2 = formatPiFrac(1, 4 * a2);
      var aSq = a2 * a2;
      return {
        id: 'dyn-invint-ata-' + a2,
        quizType: 'practice',
        category: 'inverse',
        difficulty: 'hard',
        sublabel: '역삼각 정적분',
        prompt: '∫₀^' + a2 + ' 1/(' + aSq + ' + x²) dx = ?',
        mode: 'numeric',
        answer: ans2,
        accepted: [ans2],
        steps: [
          '대입: [(1/' + a2 + ')arctan(x/' + a2 + ')]₀^' + a2,
          '계산: (1/' + a2 + ')(arctan(1) - 0) = (1/' + a2 + ')(π/4)',
          '결과: ' + ans2
        ]
      };
    }
    var a3 = pick([2, 4, 6]);
    var hi3 = a3 / 2;
    return {
      id: 'dyn-invint-asa-' + a3,
      quizType: 'practice',
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 정적분',
      prompt: '∫₀^' + hi3 + ' 1/√(' + (a3 * a3) + ' - x²) dx = ?',
      mode: 'numeric',
      answer: 'π/6',
      accepted: ['π/6'],
      steps: [
        '대입: [arcsin(x/' + a3 + ')]₀^' + hi3,
        '계산: arcsin(' + hi3 + '/' + a3 + ') - arcsin(0) = arcsin(1/2)',
        '결과: π/6'
      ]
    };
  }

  var GENERATORS = [
    // Pure trig (identities / derivatives / integrals)
    { fn: genSpecialTrigSum, category: 'identities', difficulty: 'medium' },
    { fn: genTrigSymmetryEval, category: 'identities', difficulty: 'medium' },
    { fn: genDoubleAngleEval, category: 'identities', difficulty: 'medium' },
    { fn: genHalfAngleEval, category: 'identities', difficulty: 'medium' },
    { fn: genHardIdentityRatio, category: 'identities', difficulty: 'hard' },
    { fn: genTrigDerivEval, category: 'derivatives', difficulty: 'medium' },
    { fn: genPureTrigChainDeriv, category: 'derivatives', difficulty: 'hard' },
    { fn: genBasicDefIntegral, category: 'integrals', difficulty: 'medium' },
    { fn: genHardPureTrigIntegral, category: 'integrals', difficulty: 'hard' },
    // Inverse trig ONLY (excluded from 'all', active only on 'inverse' tab)
    { fn: genPythagoreanInvTrig, category: 'inverse', difficulty: 'medium' },
    { fn: genInvTrigSum, category: 'inverse', difficulty: 'medium' },
    { fn: genDoubleAngleInvTrig, category: 'inverse', difficulty: 'hard' },
    { fn: genRangeTrapInvTrig, category: 'inverse', difficulty: 'hard' },
    { fn: genInvTrigChainDeriv, category: 'inverse', difficulty: 'hard' },
    { fn: genInvTrigDefIntegral, category: 'inverse', difficulty: 'hard' }
  ];

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /**
   * Build a fresh deduplicated pool of practice questions.
   * When category === 'all', 'inverse' is EXCLUDED so inverse-trig problems only appear in the '역삼각함수' tab.
   */
  function generatePracticeSet(category, difficulty, targetCount) {
    var matchingFixed = PRACTICE_BANK.filter(function (q) {
      var catOk = category === 'all' ? q.category !== 'inverse' : q.category === category;
      var diffOk = difficulty === 'all' || q.difficulty === difficulty;
      return catOk && diffOk;
    });

    var matchingGens = GENERATORS.filter(function (g) {
      var catOk = category === 'all' ? g.category !== 'inverse' : g.category === category;
      var diffOk = difficulty === 'all' || g.difficulty === difficulty;
      return catOk && diffOk;
    });

    var seenPrompts = {};
    var dynamicPool = [];

    var maxAttempts = Math.max(targetCount * 10, 80);
    for (var attempt = 0; attempt < maxAttempts && matchingGens.length > 0 && dynamicPool.length < targetCount * 2; attempt++) {
      var gen = matchingGens[attempt % matchingGens.length];
      var q = gen.fn();
      var key = q.prompt + '|' + (q.condition || '');
      if (!seenPrompts[key]) {
        seenPrompts[key] = true;
        dynamicPool.push(q);
      }
    }

    var combined = [];
    var usedKeys = {};
    var dynShuffled = shuffle(dynamicPool);
    var fixShuffled = shuffle(matchingFixed);
    var maxLen = Math.max(dynShuffled.length, fixShuffled.length);

    for (var i = 0; i < maxLen && combined.length < targetCount; i++) {
      if (i < dynShuffled.length) {
        var dq = dynShuffled[i];
        var dk = dq.prompt + '|' + (dq.condition || '');
        if (!usedKeys[dk]) {
          usedKeys[dk] = true;
          combined.push(dq);
        }
      }
      if (combined.length >= targetCount) break;
      if (i < fixShuffled.length) {
        var fq = fixShuffled[i];
        var fk = fq.prompt + '|' + (fq.condition || '');
        if (!usedKeys[fk]) {
          usedKeys[fk] = true;
          combined.push(fq);
        }
      }
    }

    return shuffle(combined).slice(0, targetCount);
  }

  return {
    PRACTICE_BANK: PRACTICE_BANK,
    GENERATORS: GENERATORS,
    generatePracticeSet: generatePracticeSet
  };
});
