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
    { id: 'all', label: '전체 랜덤', shortLabel: '전체', title: '전체 랜덤 (역삼각함수 제외)' },
    { id: 'identities', label: '항등식·배각·대칭', shortLabel: '항등식·대칭' },
    { id: 'inverse', label: '역삼각함수', shortLabel: '역삼각' },
    { id: 'derivatives', label: '미분', shortLabel: '미분' },
    { id: 'integrals', label: '적분', shortLabel: '적분' }
  ];

  /**
   * College calculus trigonometric & inverse trigonometric formula bank.
   * - All inverse-trig questions (identities, compositions, derivatives, integrals) belong exclusively to 'inverse'.
   * - 'all' (전체 랜덤) excludes 'inverse' and draws from identities, derivatives, and integrals.
   * - Includes comprehensive sin/cos/tan symmetry formulas (odd/even, complementary, supplementary, half-period).
   */
  var QUESTION_BANK = [
    // =========================================================================
    // 1. 항등식 · 배각 · 반각 · 덧셈정리 · 대칭성 (27문제 — 역삼각 없음)
    // =========================================================================
    {
      id: 'id-01',
      category: 'identities',
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'hard',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'hard',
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
      difficulty: 'hard',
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
      difficulty: 'hard',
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
      difficulty: 'hard',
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

    // --- sin / cos / tan 대칭성 (음각 · 여각 · 보각 · 주기 대칭성 13문제) ---
    {
      id: 'sym-01',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '대칭성 (기함수)',
      prompt: 'sin(-x) = ?',
      mode: 'expr',
      forbidSubstrings: ['-x'],
      answer: '-sin x',
      accepted: ['-sin x', '-sin(x)'],
      tip: 'sin은 원점 대칭인 기함수(odd function)이므로 마이너스(-)가 바깥으로 나옵니다.'
    },
    {
      id: 'sym-02',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '대칭성 (우함수)',
      prompt: 'cos(-x) = ?',
      mode: 'expr',
      forbidSubstrings: ['-x'],
      answer: 'cos x',
      accepted: ['cos x', 'cos(x)'],
      tip: 'cos은 y축 대칭인 우함수(even function)이므로 마이너스(-)가 사라집니다!'
    },
    {
      id: 'sym-03',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '대칭성 (기함수)',
      prompt: 'tan(-x) = ?',
      mode: 'expr',
      forbidSubstrings: ['-x'],
      answer: '-tan x',
      accepted: ['-tan x', '-tan(x)'],
      tip: 'tan(-x) = sin(-x)/cos(-x) = -sin x / cos x = -tan x (원점 대칭 기함수)입니다.'
    },
    {
      id: 'sym-04',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '여각 대칭성',
      prompt: 'sin(π/2 - x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π', 'sin'],
      answer: 'cos x',
      accepted: ['cos x', 'cos(x)'],
      tip: '직각삼각형의 두 예각은 합이 π/2! π/2 - x 대칭에서 sin은 cos으로 바뀝니다.'
    },
    {
      id: 'sym-05',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '여각 대칭성',
      prompt: 'cos(π/2 - x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π', 'cos'],
      answer: 'sin x',
      accepted: ['sin x', 'sin(x)'],
      tip: 'π/2 - x 대칭에서 cos과 sin은 서로 여각 관계로 바뀝니다.'
    },
    {
      id: 'sym-06',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '여각 대칭성',
      prompt: 'tan(π/2 - x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π'],
      answer: 'cot x',
      accepted: ['cot x', 'cot(x)', '1/tan x'],
      tip: 'tan(π/2 - x) = cos x / sin x = cot x입니다.'
    },
    {
      id: 'sym-07',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '보각 대칭성',
      prompt: 'sin(π - x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π'],
      answer: 'sin x',
      accepted: ['sin x', 'sin(x)'],
      tip: 'π - x는 2사분면 각! 2사분면에서 sin은 양수(+)이므로 부호 변화 없이 sin x입니다.'
    },
    {
      id: 'sym-08',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '보각 대칭성',
      prompt: 'cos(π - x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π'],
      answer: '-cos x',
      accepted: ['-cos x', '-cos(x)'],
      tip: '2사분면에서 cos은 음수(-)이므로 cos(π - x) = -cos x가 됩니다.'
    },
    {
      id: 'sym-09',
      category: 'identities',
      difficulty: 'medium',
      sublabel: '보각 대칭성',
      prompt: 'tan(π - x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π'],
      answer: '-tan x',
      accepted: ['-tan x', '-tan(x)'],
      tip: '2사분면에서 tan은 음수(-)이므로 tan(π - x) = -tan x입니다.'
    },
    {
      id: 'sym-10',
      category: 'identities',
      difficulty: 'hard',
      sublabel: '반주기 대칭성',
      prompt: 'sin(π + x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π'],
      answer: '-sin x',
      accepted: ['-sin x', '-sin(x)'],
      tip: 'π + x는 3사분면 각! 3사분면에서는 tan만 양수이고 sin, cos은 음수(-)입니다.'
    },
    {
      id: 'sym-11',
      category: 'identities',
      difficulty: 'hard',
      sublabel: '반주기 대칭성',
      prompt: 'cos(π + x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π'],
      answer: '-cos x',
      accepted: ['-cos x', '-cos(x)'],
      tip: '3사분면에서 cos은 음수(-)이므로 cos(π + x) = -cos x입니다.'
    },
    {
      id: 'sym-12',
      category: 'identities',
      difficulty: 'hard',
      sublabel: '주기 대칭성',
      prompt: 'tan(π + x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π'],
      answer: 'tan x',
      accepted: ['tan x', 'tan(x)'],
      tip: 'tan x의 기본 주기가 π이므로 tan(π + x) = tan x로 그대로 유지됩니다!'
    },
    {
      id: 'sym-13',
      category: 'identities',
      difficulty: 'hard',
      sublabel: 'π/2 이동 대칭성',
      prompt: 'cos(π/2 + x) = ?',
      mode: 'expr',
      forbidSubstrings: ['π', 'cos'],
      answer: '-sin x',
      accepted: ['-sin x', '-sin(x)'],
      tip: 'π/2 + x는 2사분면(원래 함수 cos < 0)이고 π/2 홀수배이므로 cos → -sin x로 바뀝니다.'
    },

    // =========================================================================
    // 2. 미분 (15문제 — 순수 삼각함수 미분만, 역삼각함수 없음)
    // =========================================================================
    {
      id: 'der-01',
      category: 'derivatives',
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
      sublabel: '삼각함수 미분',
      prompt: 'd/dx (csc x) = ?',
      mode: 'expr',
      answer: '-csc x cot x',
      accepted: ['-csc x cot x', '-cot x csc x'],
      tip: 'co-로 시작하므로 마이너스(-)! sec → sec·tan의 짝꿍 버전(csc → -csc·cot)입니다.'
    },
    {
      id: 'der-15',
      category: 'derivatives',
      difficulty: 'hard',
      sublabel: '로그·삼각 미분',
      prompt: 'd/dx (ln|sec x + tan x|) = ?',
      mode: 'expr',
      domain: 'smallAngle',
      answer: 'sec x',
      accepted: ['sec x', '1/cos x'],
      tip: '분자 (sec x tan x + sec²x) = sec x(tan x + sec x)가 분모와 약분되어 sec x만 남습니다.'
    },
    {
      id: 'der-16',
      category: 'derivatives',
      difficulty: 'medium',
      sublabel: '연쇄법칙 미분',
      prompt: 'd/dx (sin(ax)) = ?',
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'posA',
      answer: 'a cos(ax)',
      accepted: ['a cos(ax)', 'a×cos(ax)', 'cos(ax)×a'],
      tip: '속미분 (ax)\' = a가 앞으로 곱해집니다: a cos(ax).'
    },
    {
      id: 'der-17',
      category: 'derivatives',
      difficulty: 'medium',
      sublabel: '연쇄법칙 미분',
      prompt: 'd/dx (cos(ax)) = ?',
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'posA',
      answer: '-a sin(ax)',
      accepted: ['-a sin(ax)', '-a×sin(ax)'],
      tip: 'cos 미분의 마이너스(-)와 속미분 a를 함께 곱해 -a sin(ax)가 됩니다.'
    },
    {
      id: 'der-18',
      category: 'derivatives',
      difficulty: 'medium',
      sublabel: '연쇄법칙 미분',
      prompt: 'd/dx (tan(ax)) = ?',
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'posA',
      answer: 'a sec²(ax)',
      accepted: ['a sec²(ax)', 'a×sec²(ax)', 'a/cos²(ax)'],
      tip: '(tan u)\' = sec²u · u\'이므로 속미분 a가 곱해져 a sec²(ax)입니다.'
    },
    {
      id: 'der-19',
      category: 'derivatives',
      difficulty: 'medium',
      sublabel: '거듭제곱 미분',
      prompt: 'd/dx (sin²x) = ?',
      mode: 'expr',
      answer: '2sin x cos x',
      accepted: ['2sin x cos x', 'sin 2x', 'sin(2x)'],
      tip: '2sin x에 속미분 cos x를 곱하면 2sin x cos x (= sin 2x)입니다.'
    },
    {
      id: 'der-20',
      category: 'derivatives',
      difficulty: 'hard',
      sublabel: '거듭제곱 미분',
      prompt: 'd/dx (cos²x) = ?',
      mode: 'expr',
      answer: '-2sin x cos x',
      accepted: ['-2sin x cos x', '-2cos x sin x', '-sin 2x', '-sin(2x)'],
      tip: '2cos x × (-sin x) = -2sin x cos x (= -sin 2x)입니다.'
    },
    {
      id: 'der-21',
      category: 'derivatives',
      difficulty: 'hard',
      sublabel: '로그·삼각 미분',
      prompt: 'd/dx (ln|sec x|) = ?',
      mode: 'expr',
      domain: 'smallAngle',
      answer: 'tan x',
      accepted: ['tan x', 'sin x/cos x'],
      tip: '(sec x tan x) / sec x = tan x! ∫ tan x dx = ln|sec x| + C의 역연산입니다.'
    },
    {
      id: 'der-22',
      category: 'derivatives',
      difficulty: 'hard',
      sublabel: '로그·삼각 미분',
      prompt: 'd/dx (ln|sin x|) = ?',
      mode: 'expr',
      domain: 'posSmallAngle',
      answer: 'cot x',
      accepted: ['cot x', 'cos x/sin x', '1/tan x'],
      tip: 'cos x / sin x = cot x! ∫ cot x dx = ln|sin x| + C의 역연산입니다.'
    },
    {
      id: 'der-23',
      category: 'derivatives',
      difficulty: 'hard',
      sublabel: '거듭제곱 미분',
      prompt: 'd/dx (sec²x) = ?',
      mode: 'expr',
      domain: 'smallAngle',
      answer: '2sec²x tan x',
      accepted: ['2sec²x tan x', '2tan x sec²x'],
      tip: '2sec x × (sec x tan x) = 2sec²x tan x입니다.'
    },

    // =========================================================================
    // 3. 적분 (16문제 — 순수 삼각함수 적분만, 역삼각함수 없음, "+ C" 고정 표시)
    // =========================================================================
    {
      id: 'int-01',
      category: 'integrals',
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'hard',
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
      difficulty: 'hard',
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
      id: 'int-16',
      category: 'integrals',
      difficulty: 'hard',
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
      difficulty: 'hard',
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
      difficulty: 'hard',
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
    },
    {
      id: 'int-19',
      category: 'integrals',
      difficulty: 'hard',
      sublabel: '거듭제곱 삼각적분',
      prompt: '∫ cot²x dx = ?',
      isIntegral: true,
      mode: 'expr',
      domain: 'posSmallAngle',
      answer: '-cot x - x',
      accepted: ['-cot x - x', '-x - cot x'],
      tip: '항등식 cot²x = csc²x - 1로 바꾼 뒤 각각 적분하면 -cot x - x가 됩니다.'
    },
    {
      id: 'int-20',
      category: 'integrals',
      difficulty: 'medium',
      sublabel: '치환 삼각적분',
      prompt: '∫ sin(ax) dx = ?',
      condition: 'a ≠ 0',
      isIntegral: true,
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'posA',
      answer: '-(1/a)cos(ax)',
      accepted: ['-(1/a)cos(ax)', '-cos(ax)/a', '-1/a cos(ax)'],
      tip: '속미분 a를 상쇄하기 위해 앞에 1/a가 곱해집니다: -(1/a)cos(ax).'
    },
    {
      id: 'int-21',
      category: 'integrals',
      difficulty: 'medium',
      sublabel: '치환 삼각적분',
      prompt: '∫ cos(ax) dx = ?',
      condition: 'a ≠ 0',
      isIntegral: true,
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'posA',
      answer: '(1/a)sin(ax)',
      accepted: ['(1/a)sin(ax)', 'sin(ax)/a', '1/a sin(ax)'],
      tip: 'u = ax 치환으로 1/a가 앞에 붙어 (1/a)sin(ax)가 됩니다.'
    },

    // =========================================================================
    // 4. 역삼각함수 전용 (28문제 — 항등식·합성·대칭성·미분·적분 모두 통합!)
    //    ※ 전체 랜덤에서는 출제되지 않으며, '역삼각함수' 탭 선택 시에만 출제됩니다.
    // =========================================================================
    {
      id: 'inv-01',
      category: 'inverse',
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
      sublabel: '합성식 단순화',
      prompt: 'cos(arcsin x) = ?',
      condition: '-1 ≤ x ≤ 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['sin', 'cos'],
      answer: '√(1 - x²)',
      accepted: ['√(1 - x²)'],
      tip: 'θ = arcsin x로 두면 빗변 1, 높이 x → 밑변 √(1 - x²)입니다.'
    },
    {
      id: 'inv-04',
      category: 'inverse',
      difficulty: 'medium',
      sublabel: '합성식 단순화',
      prompt: 'sin(arccos x) = ?',
      condition: '-1 ≤ x ≤ 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['sin', 'cos'],
      answer: '√(1 - x²)',
      accepted: ['√(1 - x²)'],
      tip: 'arccos x에서 sin 값은 항상 0 이상이므로 +√(1 - x²)입니다.'
    },
    {
      id: 'inv-05',
      category: 'inverse',
      difficulty: 'hard',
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
      difficulty: 'hard',
      sublabel: '합성식 단순화',
      prompt: 'sec(arctan x) = ?',
      mode: 'expr',
      forbidSubstrings: ['sec', 'tan'],
      answer: '√(1 + x²)',
      accepted: ['√(1 + x²)', '√(x² + 1)'],
      tip: '밑변 1, 높이 x인 직각삼각형의 빗변은 √(1 + x²)! sec θ > 0입니다.'
    },
    {
      id: 'inv-07',
      category: 'inverse',
      difficulty: 'hard',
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
      difficulty: 'hard',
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
      difficulty: 'hard',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
      sublabel: '역삼각 대칭성',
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
      difficulty: 'medium',
      sublabel: '역삼각 대칭성',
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
      difficulty: 'medium',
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
      difficulty: 'medium',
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
      difficulty: 'hard',
      sublabel: '역삼각 대칭성',
      prompt: 'arccos(-x) = ?',
      condition: '-1 ≤ x ≤ 1',
      mode: 'expr',
      domain: 'unit',
      forbidSubstrings: ['-x'],
      answer: 'π - arccos x',
      accepted: ['π - arccos x', '-arccos x + π'],
      tip: 'arcsin(-x) = -arcsin x와 달리 arccos(-x)는 π - arccos x가 됩니다!'
    },

    // --- 역삼각함수 미분 (전부 inverse 카테고리로 통합) ---
    {
      id: 'der-07',
      category: 'inverse',
      difficulty: 'medium',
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
      category: 'inverse',
      difficulty: 'medium',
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
      category: 'inverse',
      difficulty: 'medium',
      sublabel: '역삼각함수 미분',
      prompt: 'd/dx (arctan x) = ?',
      mode: 'expr',
      answer: '1/(1 + x²)',
      accepted: ['1/(1 + x²)', '1/(x² + 1)'],
      tip: '루트(√)가 없는 역삼각함수 미분! 1/(1 + x²)는 적분에서도 초핵심입니다.'
    },
    {
      id: 'der-10',
      category: 'inverse',
      difficulty: 'medium',
      sublabel: '역삼각함수 미분',
      prompt: 'd/dx (arccot x) = ?',
      mode: 'expr',
      answer: '-1/(1 + x²)',
      accepted: ['-1/(1 + x²)', '-1/(x² + 1)'],
      tip: 'co-로 시작하는 역삼각함수! arctan 미분에 마이너스(-)를 붙이면 됩니다.'
    },
    {
      id: 'der-11',
      category: 'inverse',
      difficulty: 'hard',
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
      category: 'inverse',
      difficulty: 'hard',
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
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 연쇄미분',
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
      category: 'inverse',
      difficulty: 'hard',
      sublabel: '역삼각 연쇄미분',
      prompt: 'd/dx (arctan(x/a)) = ?',
      condition: 'a > 0',
      mode: 'expr',
      vars: ['x', 'a'],
      domain: 'posA',
      answer: 'a/(a² + x²)',
      accepted: ['a/(a² + x²)', 'a/(x² + a²)'],
      tip: '분자에 a가 남습니다! 이 때문에 ∫ 1/(a² + x²) dx 공식 앞에 1/a가 붙는 거예요.'
    },

    // --- 역삼각함수 적분 (전부 inverse 카테고리로 통합) ---
    {
      id: 'int-11',
      category: 'inverse',
      difficulty: 'medium',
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
      category: 'inverse',
      difficulty: 'medium',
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
      category: 'inverse',
      difficulty: 'hard',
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
      category: 'inverse',
      difficulty: 'hard',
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
      category: 'inverse',
      difficulty: 'hard',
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
    }
  ];

  QUESTION_BANK.forEach(function (q) {
    q.quizType = 'formula';
  });

  return {
    CATEGORIES: CATEGORIES,
    QUESTION_BANK: QUESTION_BANK
  };
});
