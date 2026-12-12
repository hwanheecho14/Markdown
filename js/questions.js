(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TrigQuiz = root.TrigQuiz || {};
    root.TrigQuiz.Questions = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CATEGORIES = [
    { id: 'all', label: '전체 랜덤', shortLabel: '전체' },
    { id: 'identities', label: '항등식·배각·반각', shortLabel: '항등식·배각' },
    { id: 'inverse', label: '역삼각함수', shortLabel: '역삼각' },
    { id: 'derivatives', label: '미분', shortLabel: '미분' },
    { id: 'integrals', label: '적분', shortLabel: '적분' }
  ];

  /**
   * 63 college calculus trigonometric & inverse trigonometric formula questions.
   * Every canonical answer is guaranteed to be constructible using only KeypadConfig tokens.
   *
   * Fields:
   * - id: unique identifier
   * - category: 'identities' | 'inverse' | 'derivatives' | 'integrals'
   * - sublabel: short topic tag displayed on the question card
   * - prompt: mathematical prompt displayed to the user
   * - condition: optional domain/condition subtitle (e.g. "a > 0", "-1 ≤ x ≤ 1")
   * - formatHint: optional format hint (e.g. "구간 표기 예: (-π/2, π/2)")
   * - isIntegral: boolean — displays fixed "+ C" next to the answer box
   * - mode: 'expr' | 'interval'
   * - vars: variables present in the formula (default ['x'])
   * - domain: test-point domain hint for numeric equivalence check
   * - forbidSubstrings: prevents trivial echoing of the LHS expression
   * - requireAnySubstrings: optional form constraint (e.g. half-angle must express via cos)
   * - answer: canonical display answer
   * - accepted: array of canonical/equivalent string forms
   * - tip: concise Korean memorization tip shown on feedback
   */
  var QUESTION_BANK = [
    // =========================================================================
    // 1. 항등식 · 배각 · 반각 · 덧셈정리 · 곱을 합으로 (15문제)
    // =========================================================================
    {
      id: 'id-01',
      category: 'identities',
      sublabel: '피타고라스 항등식',
      prompt: '1 + tan²x = ?',
      mode: 'expr',
      forbidSubstrings: ['tan'],
      answer: 'sec²x',
      accepted: ['sec²x', '(sec x)²', '1/cos²x'],
      tip: 'sin²x + cos²x = 1의 양변을 cos²x로 나누면 바로 유도됩니다.'
    },
    {
      id: 'id-02',
      category: 'identities',
      sublabel: '피타고라스 항등식',
      prompt: '1 + cot²x = ?',
      mode: 'expr',
      forbidSubstrings: ['cot'],
      answer: 'csc²x',
      accepted: ['csc²x', '(csc x)²', '1/sin²x'],
      tip: 'sin²x + cos²x = 1의 양변을 sin²x로 나누세요. co-끼리(cot ↔ csc) 짝꿍입니다!'
    },
    {
      id: 'id-03',
      category: 'identities',
      sublabel: '피타고라스 항등식',
      prompt: 'sin²x + cos²x = ?',
      mode: 'expr',
      forbidSubstrings: ['sin', 'cos', 'tan', 'sec', 'csc', 'cot'],
      answer: '1',
      accepted: ['1'],
      tip: '단위원 x² + y² = 1에서 비롯된 삼각함수의 가장 기본 항등식입니다.'
    },
    {
      id: 'id-04',
      category: 'identities',
      sublabel: '배각공식',
      prompt: 'sin 2x = ?',
      mode: 'expr',
      forbidSubstrings: ['2x'],
      requireAnySubstrings: ['cos'],
      answer: '2sin x cos x',
      accepted: ['2sin x cos x', '2cos x sin x', '2×sin x×cos x'],
      tip: '덧셈정리 sin(x + x) = sin x cos x + cos x sin x = 2sin x cos x!'
    },
    {
      id: 'id-05',
      category: 'identities',
      sublabel: '배각공식',
      prompt: 'cos 2x = ?',
      mode: 'expr',
      forbidSubstrings: ['2x'],
      requireAnySubstrings: ['²'],
      answer: 'cos²x - sin²x',
      accepted: ['cos²x - sin²x', '2cos²x - 1', '1 - 2sin²x'],
      tip: 'cos²x - sin²x, 2cos²x - 1, 1 - 2sin²x 세 가지 모두 자주 쓰이므로 함께 외우세요.'
    },
    {
      id: 'id-06',
      category: 'identities',
      sublabel: '배각공식',
      prompt: 'tan 2x = ?',
      mode: 'expr',
      forbidSubstrings: ['2x'],
      requireAnySubstrings: ['²'],
      answer: '2tan x/(1 - tan²x)',
      accepted: ['2tan x/(1 - tan²x)', '(2tan x)/(1 - tan²x)'],
      tip: 'tan(A + B)에 A = B = x 대입! 분자는 2tan x, 분모는 1 - tan²x입니다.'
    },
    {
      id: 'id-07',
      category: 'identities',
      sublabel: '반각·차수축소 공식',
      prompt: 'sin²x (반각공식) = ?',
      mode: 'expr',
      forbidSubstrings: ['sin'],
      requireAnySubstrings: ['cos'],
      answer: '(1 - cos 2x)/2',
      accepted: [
        '(1 - cos 2x)/2',
        '1/2(1 - cos 2x)',
        '(1/2)(1 - cos 2x)',
        '1/2 - (1/2)cos 2x',
        '1/2 - cos 2x/2'
      ],
      tip: 'cos 2x = 1 - 2sin²x에서 정리! sin²은 마이너스(-), cos²은 플러스(+)입니다.'
    },
    {
      id: 'id-08',
      category: 'identities',
      sublabel: '반각·차수축소 공식',
      prompt: 'cos²x (반각공식) = ?',
      mode: 'expr',
      forbidSubstrings: ['²', 'sin'],
      requireAnySubstrings: ['cos'],
      answer: '(1 + cos 2x)/2',
      accepted: [
        '(1 + cos 2x)/2',
        '1/2(1 + cos 2x)',
        '(1/2)(1 + cos 2x)',
        '1/2 + (1/2)cos 2x',
        '1/2 + cos 2x/2'
      ],
      tip: 'cos 2x = 2cos²x - 1에서 정리! cos²의 반각공식은 가운데 부호가 플러스(+)입니다.'
    },
    {
      id: 'id-09',
      category: 'identities',
      sublabel: '덧셈정리',
      prompt: 'sin(A + B) = ?',
      mode: 'expr',
      vars: ['A', 'B'],
      forbidSubstrings: ['A+B', 'B+A'],
      answer: 'sin A cos B + cos A sin B',
      accepted: [
        'sin A cos B + cos A sin B',
        'cos A sin B + sin A cos B',
        'sin(A)cos(B) + cos(A)sin(B)'
      ],
      tip: '"싸코 코싸" — sin 덧셈정리는 sin·cos이 번갈아 나오고 부호(+)를 그대로 유지합니다.'
    },
    {
      id: 'id-10',
      category: 'identities',
      sublabel: '덧셈정리',
      prompt: 'cos(A + B) = ?',
      mode: 'expr',
      vars: ['A', 'B'],
      forbidSubstrings: ['A+B', 'B+A'],
      answer: 'cos A cos B - sin A sin B',
      accepted: [
        'cos A cos B - sin A sin B',
        'cos(A)cos(B) - sin(A)sin(B)'
      ],
      tip: '"코코 싸싸, 부호 반대" — cos(A + B)는 가운데 부호가 마이너스(-)입니다.'
    },
    {
      id: 'id-11',
      category: 'identities',
      sublabel: '덧셈정리',
      prompt: 'tan(A + B) = ?',
      mode: 'expr',
      vars: ['A', 'B'],
      forbidSubstrings: ['A+B', 'B+A'],
      answer: '(tan A + tan B)/(1 - tan A tan B)',
      accepted: [
        '(tan A + tan B)/(1 - tan A tan B)',
        '(tan(A) + tan(B))/(1 - tan(A)tan(B))'
      ],
      tip: '분자는 부호 그대로(tan A + tan B), 분모는 부호 반대(1 - tan A tan B)입니다.'
    },
    {
      id: 'id-12',
      category: 'identities',
      sublabel: '곱을 합으로',
      prompt: 'sin A cos B = ?',
      mode: 'expr',
      vars: ['A', 'B'],
      requireAnySubstrings: ['A+B', 'B+A', 'A-B'],
      answer: '(1/2)(sin(A + B) + sin(A - B))',
      accepted: [
        '(1/2)(sin(A + B) + sin(A - B))',
        '1/2(sin(A + B) + sin(A - B))',
        '(sin(A + B) + sin(A - B))/2',
        '(1/2)sin(A + B) + (1/2)sin(A - B)'
      ],
      tip: 'sin(A + B) + sin(A - B) = 2sin A cos B의 양변을 2로 나누면 바로 나옵니다.'
    },
    {
      id: 'id-13',
      category: 'identities',
      sublabel: '곱을 합으로',
      prompt: 'cos A cos B = ?',
      mode: 'expr',
      vars: ['A', 'B'],
      requireAnySubstrings: ['A+B', 'B+A', 'A-B'],
      answer: '(1/2)(cos(A - B) + cos(A + B))',
      accepted: [
        '(1/2)(cos(A - B) + cos(A + B))',
        '(1/2)(cos(A + B) + cos(A - B))',
        '1/2(cos(A + B) + cos(A - B))',
        '(cos(A + B) + cos(A - B))/2',
        '(cos(A - B) + cos(A + B))/2'
      ],
      tip: 'cos(A + B) + cos(A - B) = 2cos A cos B! 둘 다 cos이고 가운데가 플러스(+)입니다.'
    },
    {
      id: 'id-14',
      category: 'identities',
      sublabel: '곱을 합으로',
      prompt: 'sin A sin B = ?',
      mode: 'expr',
      vars: ['A', 'B'],
      requireAnySubstrings: ['A+B', 'B+A', 'A-B'],
      answer: '(1/2)(cos(A - B) - cos(A + B))',
      accepted: [
        '(1/2)(cos(A - B) - cos(A + B))',
        '1/2(cos(A - B) - cos(A + B))',
        '(cos(A - B) - cos(A + B))/2',
        '-(1/2)(cos(A + B) - cos(A - B))'
      ],
      tip: 'cos(A - B)에서 cos(A + B)를 빼야 +2sin A sin B가 남습니다. (A - B가 앞!)'
    },
    {
      id: 'id-15',
      category: 'identities',
      sublabel: '여각공식',
      prompt: 'sin(π/2 - x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π', 'sin'],
      answer: 'cos x',
      accepted: ['cos x', 'cos(x)'],
      tip: '직각삼각형의 두 예각은 합이 π/2! co-(여각)의 어원 자체가 complementary입니다.'
    },

    // =========================================================================
    // 2. 역삼각함수 (15문제)
    // =========================================================================
    {
      id: 'inv-01',
      category: 'inverse',
      sublabel: '여각 항등식',
      prompt: 'arcsin x + arccos x = ?',
      condition: '-1 ≤ x ≤ 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['arc'],
      answer: 'π/2',
      accepted: ['π/2', '(1/2)π', '1/2π'],
      tip: '사인값이 x인 각과 코사인값이 x인 각은 직각삼각형의 두 예각이므로 합이 π/2입니다.'
    },
    {
      id: 'inv-02',
      category: 'inverse',
      sublabel: '여각 항등식',
      prompt: 'arctan x + arccot x = ?',
      mode: 'expr',
      forbidSubstrings: ['arc'],
      answer: 'π/2',
      accepted: ['π/2', '(1/2)π', '1/2π'],
      tip: '서로 여각 쌍인 역삼각함수(sin/cos, tan/cot, sec/csc)의 합은 항상 π/2입니다.'
    },
    {
      id: 'inv-03',
      category: 'inverse',
      sublabel: '합성식 단순화',
      prompt: 'cos(arcsin x) = ?',
      condition: '-1 ≤ x ≤ 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['sin', 'cos'],
      answer: '√(1 - x²)',
      accepted: ['√(1 - x²)'],
      tip: 'θ = arcsin x로 두면 빗변 1, 높이 x → 밑변 √(1 - x²). 치역에서 cos θ ≥ 0입니다.'
    },
    {
      id: 'inv-04',
      category: 'inverse',
      sublabel: '합성식 단순화',
      prompt: 'sin(arccos x) = ?',
      condition: '-1 ≤ x ≤ 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['sin', 'cos'],
      answer: '√(1 - x²)',
      accepted: ['√(1 - x²)'],
      tip: 'arccos x의 치역 [0, π]에서는 sin 값이 항상 0 이상이므로 +√(1 - x²)입니다.'
    },
    {
      id: 'inv-05',
      category: 'inverse',
      sublabel: '합성식 단순화',
      prompt: 'tan(arcsin x) = ?',
      condition: '-1 < x < 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['tan', 'sin'],
      answer: 'x/√(1 - x²)',
      accepted: ['x/√(1 - x²)', 'x/(√(1 - x²))'],
      tip: 'tan θ = sin θ / cos θ = x / √(1 - x²)로 직각삼각형에서 바로 읽을 수 있습니다.'
    },
    {
      id: 'inv-06',
      category: 'inverse',
      sublabel: '합성식 단순화',
      prompt: 'sec(arctan x) = ?',
      mode: 'expr',
      forbidSubstrings: ['sec', 'tan'],
      answer: '√(1 + x²)',
      accepted: ['√(1 + x²)', '√(x² + 1)'],
      tip: '밑변 1, 높이 x인 직각삼각형의 빗변은 √(1 + x²)! arctan 치역에서 sec > 0입니다.'
    },
    {
      id: 'inv-07',
      category: 'inverse',
      sublabel: '합성식 단순화',
      prompt: 'sin(arctan x) = ?',
      mode: 'expr',
      forbidSubstrings: ['sin', 'tan'],
      answer: 'x/√(1 + x²)',
      accepted: ['x/√(1 + x²)', 'x/√(x² + 1)'],
      tip: '밑변 1, 높이 x, 빗변 √(1 + x²) 삼각형에서 sin θ = 높이/빗변 = x/√(1 + x²).'
    },
    {
      id: 'inv-08',
      category: 'inverse',
      sublabel: '합성식 단순화',
      prompt: 'cos(arctan x) = ?',
      mode: 'expr',
      forbidSubstrings: ['cos', 'tan'],
      answer: '1/√(1 + x²)',
      accepted: ['1/√(1 + x²)', '1/√(x² + 1)'],
      tip: '밑변 1, 빗변 √(1 + x²) 삼각형에서 cos θ = 밑변/빗변 = 1/√(1 + x²)입니다.'
    },
    {
      id: 'inv-09',
      category: 'inverse',
      sublabel: '합성식 단순화',
      prompt: 'tan(arcsec x) = ?',
      condition: 'x ≥ 1',
      mode: 'expr',
      domain: 'gt1',
      forbidSubstrings: ['tan', 'sec'],
      answer: '√(x² - 1)',
      accepted: ['√(x² - 1)'],
      tip: 'sec θ = x (빗변 x, 밑변 1) → 높이 √(x² - 1). x ≥ 1이면 1사분면이므로 양수입니다.'
    },
    {
      id: 'inv-10',
      category: 'inverse',
      sublabel: '여각 항등식',
      prompt: 'arcsec x + arccsc x = ?',
      condition: '|x| ≥ 1',
      mode: 'expr',
      domain: 'absGt1',
      forbidSubstrings: ['arc'],
      answer: 'π/2',
      accepted: ['π/2', '(1/2)π', '1/2π'],
      tip: 'arcsin + arccos, arctan + arccot과 마찬가지로 arcsec x + arccsc x도 항상 π/2입니다.'
    },
    {
      id: 'inv-11',
      category: 'inverse',
      sublabel: '대칭성 (기함수)',
      prompt: 'arcsin(-x) = ?',
      condition: '-1 ≤ x ≤ 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['-x'],
      answer: '-arcsin x',
      accepted: ['-arcsin x', '-arcsin(x)'],
      tip: 'arcsin x는 원점 대칭(기함수)이므로 마이너스(-)가 바깥으로 그대로 나옵니다.'
    },
    {
      id: 'inv-12',
      category: 'inverse',
      sublabel: '대칭성 (기함수)',
      prompt: 'arctan(-x) = ?',
      mode: 'expr',
      forbidSubstrings: ['-x'],
      answer: '-arctan x',
      accepted: ['-arctan x', '-arctan(x)'],
      tip: 'arctan x도 기함수이므로 마이너스(-)가 바깥으로 나옵니다. (arccos(-x) = π - arccos x와 구분!)'
    },
    {
      id: 'inv-13',
      category: 'inverse',
      sublabel: '극한값',
      prompt: 'lim(x→∞) arctan x = ?',
      mode: 'expr',
      forbidSubstrings: ['arc', 'tan'],
      answer: 'π/2',
      accepted: ['π/2'],
      tip: 'tan θ가 θ → (π/2)⁻일 때 +∞로 발산하므로 arctan x의 수평점근선은 y = π/2입니다.'
    },
    {
      id: 'inv-14',
      category: 'inverse',
      sublabel: '극한값',
      prompt: 'lim(x→-∞) arctan x = ?',
      mode: 'expr',
      forbidSubstrings: ['arc', 'tan'],
      answer: '-π/2',
      accepted: ['-π/2'],
      tip: 'arctan x는 기함수이므로 x → -∞일 때 -π/2에 수렴합니다.'
    },
    {
      id: 'inv-15',
      category: 'inverse',
      sublabel: '대칭성',
      prompt: 'arccos(-x) = ?',
      condition: '-1 ≤ x ≤ 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['-x'],
      answer: 'π - arccos x',
      accepted: ['π - arccos x', '-arccos x + π'],
      tip: 'arcsin(-x) = -arcsin x와 달리 arccos는 치역이 [0, π]라서 π - arccos x가 됩니다!'
    },

    // =========================================================================
    // 3. 미분 (15문제)
    // =========================================================================
    {
      id: 'der-01',
      category: 'derivatives',
      sublabel: '삼각함수 미분',
      prompt: 'd/dx (sin x) = ?',
      mode: 'expr',
      answer: 'cos x',
      accepted: ['cos x'],
      tip: '가장 기본! sin을 미분하면 +cos, cos을 미분하면 -sin입니다.'
    },
    {
      id: 'der-02',
      category: 'derivatives',
      sublabel: '삼각함수 미분',
      prompt: 'd/dx (cos x) = ?',
      mode: 'expr',
      answer: '-sin x',
      accepted: ['-sin x'],
      tip: '"co-로 시작하는 함수(cos, cot, csc)의 미분은 항상 마이너스(-)"!'
    },
    {
      id: 'der-03',
      category: 'derivatives',
      sublabel: '삼각함수 미분',
      prompt: 'd/dx (tan x) = ?',
      mode: 'expr',
      answer: 'sec²x',
      accepted: ['sec²x', '(sec x)²', '1/cos²x'],
      tip: 'tan과 sec은 미분 단짝! tan → sec², sec → sec·tan으로 묶어 외우세요.'
    },
    {
      id: 'der-04',
      category: 'derivatives',
      sublabel: '삼각함수 미분',
      prompt: 'd/dx (cot x) = ?',
      mode: 'expr',
      answer: '-csc²x',
      accepted: ['-csc²x', '-(csc x)²', '-1/sin²x'],
      tip: 'co-로 시작하므로 마이너스(-)! tan → sec²의 짝꿍 버전(cot → -csc²)입니다.'
    },
    {
      id: 'der-05',
      category: 'derivatives',
      sublabel: '삼각함수 미분',
      prompt: 'd/dx (sec x) = ?',
      mode: 'expr',
      answer: 'sec x tan x',
      accepted: ['sec x tan x', 'tan x sec x'],
      tip: 'sec은 자기 자신과 단짝 tan의 곱(sec x tan x)으로 미분됩니다.'
    },
    {
      id: 'der-06',
      category: 'derivatives',
      sublabel: '삼각함수 미분',
      prompt: 'd/dx (csc x) = ?',
      mode: 'expr',
      answer: '-csc x cot x',
      accepted: ['-csc x cot x', '-cot x csc x'],
      tip: 'co-로 시작하므로 마이너스(-)! sec → sec·tan의 짝꿍 버전(csc → -csc·cot)입니다.'
    },
    {
      id: 'der-07',
      category: 'derivatives',
      sublabel: '역삼각함수 미분',
      prompt: 'd/dx (arcsin x) = ?',
      condition: '-1 < x < 1',
      mode: 'expr',
      domain: 'unit',
      answer: '1/√(1 - x²)',
      accepted: ['1/√(1 - x²)', '1/(√(1 - x²))'],
      tip: 'sin y = x에서 역함수 미분하면 1/cos y = 1/√(1 - x²)가 됩니다.'
    },
    {
      id: 'der-08',
      category: 'derivatives',
      sublabel: '역삼각함수 미분',
      prompt: 'd/dx (arccos x) = ?',
      condition: '-1 < x < 1',
      mode: 'expr',
      domain: 'unit',
      answer: '-1/√(1 - x²)',
      accepted: ['-1/√(1 - x²)', '-(1/√(1 - x²))'],
      tip: 'arccos x = π/2 - arcsin x이므로 arcsin 미분에 마이너스(-)만 붙습니다!'
    },
    {
      id: 'der-09',
      category: 'derivatives',
      sublabel: '역삼각함수 미분',
      prompt: 'd/dx (arctan x) = ?',
      mode: 'expr',
      answer: '1/(1 + x²)',
      accepted: ['1/(1 + x²)', '1/(x² + 1)'],
      tip: '루트(√)가 없는 역삼각함수 미분! 1/(1 + x²)는 적분에서도 초핵심입니다.'
    },
    {
      id: 'der-10',
      category: 'derivatives',
      sublabel: '역삼각함수 미분',
      prompt: 'd/dx (arccot x) = ?',
      mode: 'expr',
      answer: '-1/(1 + x²)',
      accepted: ['-1/(1 + x²)', '-1/(x² + 1)'],
      tip: 'co-로 시작하는 역삼각함수! arctan 미분에 마이너스(-)를 붙이면 됩니다.'
    },
    {
      id: 'der-11',
      category: 'derivatives',
      sublabel: '역삼각함수 미분',
      prompt: 'd/dx (arcsec x) = ?',
      condition: '|x| > 1',
      mode: 'expr',
      domain: 'absGt1',
      answer: '1/(|x|√(x² - 1))',
      accepted: [
        '1/(|x|√(x² - 1))',
        '1/(√(x² - 1)|x|)',
        '1/(|x|×√(x² - 1))'
      ],
      tip: 'arcsec x는 전 구간 증가함수이므로 분모 x에 반드시 절댓값(|x|)이 필요합니다!'
    },
    {
      id: 'der-12',
      category: 'derivatives',
      sublabel: '역삼각함수 미분',
      prompt: 'd/dx (arccsc x) = ?',
      condition: '|x| > 1',
      mode: 'expr',
      domain: 'absGt1',
      answer: '-1/(|x|√(x² - 1))',
      accepted: [
        '-1/(|x|√(x² - 1))',
        '-1/(√(x² - 1)|x|)',
        '-1/(|x|×√(x² - 1))'
      ],
      tip: 'co-함수이므로 arcsec 미분에 마이너스(-)만 붙이면 됩니다. 분모 |x|에 주의!'
    },
    {
      id: 'der-13',
      category: 'derivatives',
      sublabel: '연쇄법칙 미분',
      prompt: 'd/dx (arcsin(x/a)) = ?',
      condition: 'a > 0, |x| < a',
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'xLessThanA',
      answer: '1/√(a² - x²)',
      accepted: ['1/√(a² - x²)', '1/(√(a² - x²))'],
      tip: '연쇄법칙의 1/a와 분모의 √(1 - x²/a²)에서 나온 a가 약분되어 깔끔해집니다.'
    },
    {
      id: 'der-14',
      category: 'derivatives',
      sublabel: '연쇄법칙 미분',
      prompt: 'd/dx (arctan(x/a)) = ?',
      condition: 'a > 0',
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'posA',
      answer: 'a/(a² + x²)',
      accepted: ['a/(a² + x²)', 'a/(x² + a²)'],
      tip: '분자에 a가 남습니다! 이 때문에 ∫ 1/(a² + x²) dx 공식 앞에 1/a가 붙는 거예요.'
    },
    {
      id: 'der-15',
      category: 'derivatives',
      sublabel: '로그·삼각 미분',
      prompt: 'd/dx (ln|sec x + tan x|) = ?',
      mode: 'expr',
      domain: 'smallAngle',
      answer: 'sec x',
      accepted: ['sec x', '1/cos x'],
      tip: '분자 (sec x tan x + sec²x) = sec x(tan x + sec x)가 분모와 약분되어 sec x만 남습니다.'
    },

    // =========================================================================
    // 4. 적분 (18문제 — "+ C" 고정 표시)
    // =========================================================================
    {
      id: 'int-01',
      category: 'integrals',
      sublabel: '기본 삼각적분',
      prompt: '∫ sin x dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: '-cos x',
      accepted: ['-cos x'],
      tip: '미분과 부호 반대! cos x를 미분해야 -sin x이므로 적분에는 마이너스(-)가 붙습니다.'
    },
    {
      id: 'int-02',
      category: 'integrals',
      sublabel: '기본 삼각적분',
      prompt: '∫ cos x dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: 'sin x',
      accepted: ['sin x'],
      tip: '(sin x)\' = +cos x이므로 부호 변화 없이 그대로 sin x입니다.'
    },
    {
      id: 'int-03',
      category: 'integrals',
      sublabel: '기본 삼각적분',
      prompt: '∫ sec²x dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: 'tan x',
      accepted: ['tan x'],
      tip: '(tan x)\' = sec²x의 역연산! 적분 문제에서 가장 자주 등장하는 기본형입니다.'
    },
    {
      id: 'int-04',
      category: 'integrals',
      sublabel: '기본 삼각적분',
      prompt: '∫ csc²x dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: '-cot x',
      accepted: ['-cot x'],
      tip: '(cot x)\' = -csc²x이므로 적분 결과에 마이너스(-)가 붙습니다.'
    },
    {
      id: 'int-05',
      category: 'integrals',
      sublabel: '기본 삼각적분',
      prompt: '∫ sec x tan x dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: 'sec x',
      accepted: ['sec x'],
      tip: '(sec x)\' = sec x tan x를 거꾸로 적용한 공식입니다.'
    },
    {
      id: 'int-06',
      category: 'integrals',
      sublabel: '기본 삼각적분',
      prompt: '∫ csc x cot x dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: '-csc x',
      accepted: ['-csc x'],
      tip: '(csc x)\' = -csc x cot x이므로 마이너스(-) 부호를 꼭 챙기세요.'
    },
    {
      id: 'int-07',
      category: 'integrals',
      sublabel: '치환 삼각적분',
      prompt: '∫ tan x dx = ?',
      isIntegral: true,
      mode: 'expr',
      domain: 'smallAngle',
      answer: '-ln|cos x|',
      accepted: ['-ln|cos x|', 'ln|sec x|', 'ln|1/cos x|'],
      tip: 'tan x = sin x / cos x에서 u = cos x 치환! -ln|cos x|와 ln|sec x| 모두 정답입니다.'
    },
    {
      id: 'int-08',
      category: 'integrals',
      sublabel: '치환 삼각적분',
      prompt: '∫ cot x dx = ?',
      isIntegral: true,
      mode: 'expr',
      domain: 'posSmallAngle',
      answer: 'ln|sin x|',
      accepted: ['ln|sin x|', '-ln|csc x|'],
      tip: 'cot x = cos x / sin x에서 u = sin x 치환 → ∫ du/u = ln|sin x|입니다.'
    },
    {
      id: 'int-09',
      category: 'integrals',
      sublabel: '핵심 삼각적분',
      prompt: '∫ sec x dx = ?',
      isIntegral: true,
      mode: 'expr',
      domain: 'smallAngle',
      answer: 'ln|sec x + tan x|',
      accepted: ['ln|sec x + tan x|', 'ln|tan x + sec x|', '-ln|sec x - tan x|'],
      tip: '분자·분모에 (sec x + tan x)를 곱해 치환! 대학 미적분학 시험 단골 공식입니다.'
    },
    {
      id: 'int-10',
      category: 'integrals',
      sublabel: '핵심 삼각적분',
      prompt: '∫ csc x dx = ?',
      isIntegral: true,
      mode: 'expr',
      domain: 'posSmallAngle',
      answer: '-ln|csc x + cot x|',
      accepted: ['-ln|csc x + cot x|', '-ln|cot x + csc x|', 'ln|csc x - cot x|'],
      tip: '∫ sec x dx의 co-버전! -ln|csc x + cot x| 또는 ln|csc x - cot x| 모두 동등합니다.'
    },
    {
      id: 'int-11',
      category: 'integrals',
      sublabel: '역삼각 적분',
      prompt: '∫ 1 / √(1 - x²) dx = ?',
      isIntegral: true,
      mode: 'expr',
      domain: 'unit',
      answer: 'arcsin x',
      accepted: ['arcsin x', '-arccos x'],
      tip: '(arcsin x)\' = 1/√(1 - x²)! (-arccos x도 상수 차이이므로 유효한 부정적분입니다.)'
    },
    {
      id: 'int-12',
      category: 'integrals',
      sublabel: '역삼각 적분',
      prompt: '∫ 1 / (1 + x²) dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: 'arctan x',
      accepted: ['arctan x', '-arccot x'],
      tip: '유리함수 적분에서 분모가 제곱의 합(1 + x²)이면 바로 arctan x를 떠올리세요!'
    },
    {
      id: 'int-13',
      category: 'integrals',
      sublabel: '역삼각 일반형 적분',
      prompt: '∫ 1 / √(a² - x²) dx = ?',
      condition: 'a > 0',
      isIntegral: true,
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'xLessThanA',
      answer: 'arcsin(x/a)',
      accepted: ['arcsin(x/a)', '-arccos(x/a)'],
      tip: '주의! arctan과 달리 arcsin 적분 공식에는 앞에 1/a 계수가 붙지 않습니다!'
    },
    {
      id: 'int-14',
      category: 'integrals',
      sublabel: '역삼각 일반형 적분',
      prompt: '∫ 1 / (a² + x²) dx = ?',
      condition: 'a > 0',
      isIntegral: true,
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'posA',
      answer: '(1/a)arctan(x/a)',
      accepted: [
        '(1/a)arctan(x/a)',
        '1/a arctan(x/a)',
        'arctan(x/a)/a',
        '-(1/a)arccot(x/a)'
      ],
      tip: '앞에 1/a, 안에 x/a! arcsin(앞에 1/a 없음)과 가장 자주 헷갈리니 꼭 비교해 두세요.'
    },
    {
      id: 'int-15',
      category: 'integrals',
      sublabel: '역삼각 일반형 적분',
      prompt: '∫ 1 / (x√(x² - a²)) dx = ?',
      condition: 'x > a > 0',
      isIntegral: true,
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'xGtA',
      answer: '(1/a)arcsec(x/a)',
      accepted: [
        '(1/a)arcsec(x/a)',
        '1/a arcsec(x/a)',
        'arcsec(x/a)/a',
        '(1/a)arcsec(|x|/a)',
        '1/a arcsec(|x|/a)',
        'arcsec(|x|/a)/a'
      ],
      tip: 'arctan과 마찬가지로 앞에 1/a, 안에 x/a(일반형은 |x|/a)가 들어갑니다!'
    },
    {
      id: 'int-16',
      category: 'integrals',
      sublabel: '거듭제곱 삼각적분',
      prompt: '∫ tan²x dx = ?',
      isIntegral: true,
      mode: 'expr',
      domain: 'smallAngle',
      answer: 'tan x - x',
      accepted: ['tan x - x', '-x + tan x'],
      tip: '항등식 tan²x = sec²x - 1로 바꾼 뒤 각각 적분하면 tan x - x가 됩니다.'
    },
    {
      id: 'int-17',
      category: 'integrals',
      sublabel: '거듭제곱 삼각적분',
      prompt: '∫ sin²x dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: 'x/2 - sin(2x)/4',
      accepted: [
        'x/2 - sin(2x)/4',
        'x/2 - sin 2x/4',
        'x/2 - (1/4)sin 2x',
        '(1/2)x - (1/4)sin 2x',
        'x/2 - (1/2)sin x cos x',
        '(x - sin x cos x)/2'
      ],
      tip: '반각공식 (1 - cos 2x)/2를 적분하면 x/2 - sin(2x)/4! sin²은 마이너스(-)입니다.'
    },
    {
      id: 'int-18',
      category: 'integrals',
      sublabel: '거듭제곱 삼각적분',
      prompt: '∫ cos²x dx = ?',
      isIntegral: true,
      mode: 'expr',
      answer: 'x/2 + sin(2x)/4',
      accepted: [
        'x/2 + sin(2x)/4',
        'x/2 + sin 2x/4',
        'x/2 + (1/4)sin 2x',
        '(1/2)x + (1/4)sin 2x',
        'x/2 + (1/2)sin x cos x',
        '(x + sin x cos x)/2'
      ],
      tip: '반각공식 (1 + cos 2x)/2를 적분하면 x/2 + sin(2x)/4! cos²은 플러스(+)입니다.'
    }
  ];

  // Difficulty classification for formula bank ('medium' = 중, 'hard' = 상)
  var HARD_FORMULA_IDS = {
    'id-06': true, 'id-11': true, 'id-12': true, 'id-13': true, 'id-14': true,
    'inv-05': true, 'inv-06': true, 'inv-07': true, 'inv-08': true, 'inv-09': true, 'inv-15': true,
    'der-11': true, 'der-12': true, 'der-13': true, 'der-14': true, 'der-15': true,
    'int-09': true, 'int-10': true, 'int-13': true, 'int-14': true, 'int-15': true,
    'int-16': true, 'int-17': true, 'int-18': true
  };

  QUESTION_BANK.forEach(function (q) {
    q.quizType = 'formula';
    q.difficulty = HARD_FORMULA_IDS[q.id] ? 'hard' : 'medium';
  });

  return {
    CATEGORIES: CATEGORIES,
    QUESTION_BANK: QUESTION_BANK
  };
});
