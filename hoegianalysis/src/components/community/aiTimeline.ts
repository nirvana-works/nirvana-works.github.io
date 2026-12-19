// 2026 AI 모델 진화 타임라인 데이터: /ai-timeline 페이지와 바이브 코딩 발표 슬라이드가 함께 쓴다.
// 2026-12-15 기준 갱신 (10~11월·12월 칸은 출시 보도로 확인한 모델만 적었다)

export const TIMELINE_ASOF = '2026년 12월 15일 기준';

// 시기 (좌: 상반기 → 우: 하반기). 마지막이 지금
export const PERIODS = [
  { when: '1~3월', theme: '컨텍스트 확장' },
  { when: '4~5월', theme: '에이전트 자율성' },
  { when: '6~9월', theme: '5·6세대 격돌' },
  { when: '10~11월', theme: '실무 전면 도입' },
  { when: '12월', theme: '음성·영상까지' },
] as const;

export interface Company {
  name: string;
  product: string;
  review: string;
  color: string; // 회사 색 (글자·왼쪽 띠)
  tint: string; // 헤더 칸 바탕
  stages: { name: string; note: string }[];
}

export const COMPANIES: Company[] = [
  {
    name: 'OpenAI',
    product: 'GPT',
    review: '에이전트 대중화와 범용성의 상징',
    color: '#1f9d6b',
    tint: '#DDF2E6',
    stages: [
      { name: 'GPT-5.4', note: '100만 토큰 처리.' },
      { name: 'GPT-5.5', note: '복합 워크플로우 수행.' },
      { name: 'GPT-6 Astra', note: '새로운 세대 지능 (9월 미리 보기).' },
      { name: 'GPT-6.2 Astra · Sol', note: '문서·코드 실무용, 평가 엇갈림.' },
      { name: 'GPT-6.3 Astra', note: '새 주력 모델, 오디오·영상 이해.' },
    ],
  },
  {
    name: 'Google',
    product: 'Gemini',
    review: '구글 생태계 기반 강력한 실무 연동',
    color: '#2B50E6',
    tint: '#DCE5FB',
    stages: [
      { name: 'Gemini 3.5', note: '수백만 문맥 최적화.' },
      { name: '3.5 Ultra', note: '온디바이스 AI 도약.' },
      { name: '4 Argon 발표', note: '프론티어 모델 공개.' },
      { name: '4 Carbon · Neon', note: '앱·API 정식 출시, Neon은 빠르고 싸게.' },
      { name: '4 Live · Nano Banana 3', note: '실시간 음성·통역, 새 이미지 생성.' },
    ],
  },
  {
    name: 'Anthropic',
    product: 'Claude',
    review: '코딩 특화 및 개발자의 절대적 신뢰',
    color: '#7a4fd6',
    tint: '#E9E0FA',
    stages: [
      { name: 'Claude 4.6', note: '에이전트 팀 구성.' },
      { name: '4.7 / 4.8', note: '코딩 오류 대폭 감소.' },
      { name: 'Fable 5.1 · 5.5', note: 'Opus·Sonnet 5.5, 더 빠르고 싸게.' },
      { name: 'Fable 5.2', note: '최상위 모델 갱신 (11월).' },
      { name: 'Fable 5.2 · Opus 5.5', note: '12월 신규 모델 없음, 현 주력.' },
    ],
  },
];
