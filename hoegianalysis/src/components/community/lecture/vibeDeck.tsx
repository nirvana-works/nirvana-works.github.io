// 발표 「바이브 코딩은 무엇일까?」: 회사 강의(상무님·팀장님 요청)용.
// 표지 → 퀴즈(말을 만든 사람) → 두 달 동안 만든 것 → 인프라 지도(GitHub·Vercel·DB) → 네 가지 교훈.
// 사례는 모두 회기랩을 만들며 실제로 겪은 일만 쓴다. 1600×900 캔버스 기준 크기 (SlideCanvas가 맞춰 줄이고 늘린다)

import { Fragment, type ReactNode } from 'react';
import { Tap } from './Tap';
import { WeCanSlide } from '../vibe/WeCanSlide';
import { COMPANIES, PERIODS, TIMELINE_ASOF } from '../aiTimeline';
import { Blue, Callout, Card, Chip, H2, Kicker, Mark, type Slide } from './deckParts';

export const VIBE_DECK = {
  title: '바이브 코딩은 무엇일까? — 회기랩을 만든 두 달',
  postTitle: '바이브 코딩은 무엇일까?',
  subtitle: '이 사이트를 AI에게 말로 시켜 만든 두 달, GitHub·Vercel·DB 지도 한 장과 네 가지 교훈',
};

/* ───────────────────────── 데이터 ───────────────────────── */

export const VIBE_QUESTION = '‘바이브 코딩’,\n이 말을 처음 만든 사람은?';

const TIMELINE = [
  { when: '10.14', what: '여행 사진\n사이트', note: '세계 지도 + 여행 사진' },
  { when: '10.15', what: '출석 체크·\n정산 앱', note: '모임 현장 실사용' },
  { when: '10.29', what: '회기랩\n커뮤니티', note: '큐브, 낙서벽, 일정' },
  { when: '11월', what: '놀이터\n게임 11개', note: '마피아, 배구, 체스…' },
  { when: '11.23', what: '회원 가입·\n앱 설치', note: 'KAIST 메일 승인' },
  { when: '12월', what: '발표·\n강의 자료', note: '본 발표 자료 포함' },
];

type Part = { name: string; like: string; ex: string; tone: 'yellow' | 'white' | 'blue' };
// 시연용 포트폴리오: 발표 중 한 장에서 하나씩 열어 보여 준다 (새 탭). 만드는 중인 것과 비공개 페이지는 넣지 않는다
const SHOWCASE: { group: string; tone: 'blue' | 'yellow' | 'white' | 'olive'; items: { name: string; what: string; href: string }[] }[] = [
  {
    group: '업무·모임 도구',
    tone: 'blue',
    items: [
      { name: '출석 체크·정산', what: 'QR 출석, 회차별 정산', href: '/admin' },
      { name: '투자분석 간담회 Q&A', what: '오징어 게임 연출 질문 추첨', href: 'https://pmba-tujabunsuk.vercel.app/admin' },
      { name: '겨울 학기 개설 과목', what: '과목 필터, 수강 계획, 리뷰', href: '/courses' },
    ],
  },
  {
    group: '커뮤니티',
    tone: 'yellow',
    items: [
      { name: '회기랩 큐브 홈', what: '6면 = 6개 메뉴', href: '/' },
      { name: '낙서벽', what: '누르는 자리에 낙서 남기기', href: '/wall' },
      { name: '학교 일정', what: '분류별 스티커 캘린더', href: '/schedule' },
    ],
  },
  {
    group: '놀이터',
    tone: 'white',
    items: [{ name: '게임 11종', what: '마피아, 배구, 체스, 렉시오, 화투점, 점심 처방전 등', href: '/games' }],
  },
  {
    group: '발표·개인',
    tone: 'olive',
    items: [
      { name: '투자분석 기말 대비 강의', what: 'ElevenLabs 음성 해설 + 슬라이드', href: '/lectures/baf504' },
      { name: 'CALLOS 발표', what: 'AI 수업 팀 발표 자료', href: '/portfolio/callos' },
      { name: 'AI 모델 타임라인', what: '2026 모델 진화 정리', href: '/ai-timeline' },
      { name: '여행 사진 사이트', what: '세계 지도 + 여행 사진', href: 'https://nirvana-works.github.io/' },
    ],
  },
];

// 실습: 블록 깨기 레트로 게임. 청중이 claude.ai 새 대화에 순서대로 붙여 넣는 프롬프트
const BRICK_STEPS: { tag: string; goal: string; prompt: string; tone: 'white' | 'yellow' | 'blue' }[] = [
  { tag: '뼈대', goal: '일단 움직이는 게임', prompt: 'HTML 파일 하나로 블록 깨기 게임 만들어 줘. 방향키나 마우스로 패들을 움직이고, 공이 블록에 맞으면 블록이 깨지게.', tone: 'white' },
  { tag: '분위기', goal: '레퍼런스로 지시', prompt: '80년대 오락실 게임 느낌으로 바꿔 줘. 검은 배경, 네온색 블록, 도트 글꼴, 화면에 옅은 주사선.', tone: 'white' },
  { tag: '규칙', goal: '게임다운 규칙 추가', prompt: '목숨 3개, 위쪽에 점수 표시. 블록을 다 깨면 다음 스테이지로 넘어가고 공이 조금씩 빨라지게.', tone: 'white' },
  { tag: '손맛', goal: '소리·효과', prompt: '블록이 깨질 때 8비트 효과음이랑 작은 파편이 튀는 효과 넣어 줘. 공이 바닥에 떨어지면 화면이 살짝 흔들리게.', tone: 'white' },
  { tag: '버그 수정', goal: '해 보고 다시 지시', prompt: '공이 패들 모서리에 맞으면 패들을 뚫고 지나가. 원인 찾아서 고쳐 줘.', tone: 'yellow' },
  { tag: '마무리', goal: '남에게 보여 줄 수준', prompt: '휴대폰에서도 손가락으로 패들을 움직일 수 있게 해 줘. 시작 화면에 게임 제목이랑 최고 점수 표시.', tone: 'blue' },
];

// Claude 모델별 비유 (교수님: 낙엽 옮기는 데 코끼리를 쓸 필요는 없다). 가격은 API 요금, 100만 토큰당 입력/출력 (2026년 12월 기준)
const MODEL_ZOO: { model: string; animal: string; icon: string; trait: string; jobs: string[]; price: string; x: number; tone: 'white' | 'yellow' | 'blue' | 'ink' }[] = [
  { model: 'Haiku 5.5', animal: '개미', icon: '🐜', trait: '가장 빠르고 저렴. 작은 일을 대량으로', jobs: ['분류·태깅', '짧은 요약·번역', '데이터 정리', '챗봇 1차 응대'], price: '$0.1 / $0.5', x: 1, tone: 'white' },
  { model: 'Sonnet 5.5', animal: '개', icon: '🐕', trait: '속도와 성능의 균형. 시키는 일을 믿고 맡기는 일꾼', jobs: ['일상 코딩', '보고서·문서 초안', '자료 조사 정리', '일반 업무 자동화'], price: '$2 / $10', x: 20, tone: 'yellow' },
  { model: 'Opus 5.5', animal: '원숭이', icon: '🐒', trait: '응용력·손재주. 여러 단계의 복잡한 작업', jobs: ['큰 코드 수정·앱 제작', '복잡한 분석·기획', '도구 여러 개 쓰는 에이전트', '바이브 코딩 주력'], price: '$4 / $20', x: 40, tone: 'blue' },
  { model: 'Fable 5.2', animal: '코끼리', icon: '🐘', trait: '최상위 성능. 가장 무겁고 오래 생각, 비용 최대', jobs: ['최고 난도 추론', '몇 시간짜리 자율 작업', '중요 의사결정 검토', '다른 모델이 막힌 문제'], price: '$8 / $40', x: 80, tone: 'ink' },
];

const PARTS: Part[] = [
  { name: '내 컴퓨터 + Claude Code', like: '연습용 주방', ex: '미리보기로 바로 확인하며 제작. 연습 단계는 DB도 파일 하나로 충분', tone: 'yellow' },
  { name: 'GitHub', like: '레시피 노트', ex: '커밋 113개 기록. 디자인을 하루 네 번 바꿔도 언제든 이전 버전 복구 가능', tone: 'white' },
  { name: 'Vercel', like: '실제 매장', ex: 'GitHub 업로드 시 자동 배포. 기록 저장·재조회가 필요할 때 서버 필요', tone: 'blue' },
  { name: 'Turso DB', like: '창고·장부', ex: '출석, 낙서, 일정, 회원 정보 저장. 다수 동시 사용 시 클라우드 DB 필요', tone: 'white' },
  { name: '환경 변수', like: '금고', ex: '관리자 비밀번호, DB 접속 키, 관리자 이메일을 코드 밖 금고에 보관', tone: 'white' },
];

const BROKE = [
  { where: 'Turso DB', title: '운영에서만 500 에러', body: '원인: 첫 방문마다 표 50여 개 재생성 시도. 조치: "버전이 같으면 건너뛰기" 적용' },
  { where: '환경 변수', title: '키를 넣었는데 적용되지 않음', body: '환경 변수는 재배포 후 적용. "새 DB 키 반영용 재배포" 커밋 기록 존재' },
  { where: 'GitHub', title: '공개 저장소', body: '누구나 코드 열람 가능. 비밀번호·명단은 코드 밖(금고, DB)에 분리 보관' },
  { where: '사람들', title: '내 화면에서만 정상', body: '한글 입력 시 Enter 중복 입력 오류. 카메라 게임은 실제 휴대폰에서만 검증 가능' },
];

const PIECES = ['GitHub', 'Vercel', 'Turso DB', '환경 변수·회원 인증'];
const STEPS = [
  { what: '여행 사진 사이트', why: '모두에게 같은 화면', has: 1 },
  { what: '출석 체크·정산 앱', why: '누가 왔는지 기록', has: 2 },
  { what: '회기랩 커뮤니티', why: '낙서, 일정, 공지가 쌓임', has: 3 },
  { what: '회원 가입·비밀 페이지', why: '볼 수 있는 사람을 나눔', has: 4 },
];

/* ───────────────────────── 그림 ───────────────────────── */

// 인프라 지도: 나 → Claude Code → GitHub → Vercel → 사람들 → 다시 나. Vercel에 금고(환경 변수)와 창고(DB)가 붙는다
function InfraMap({ className = '' }: { className?: string }) {
  const box = { stroke: '#000', strokeWidth: 3 };
  const sub = '#4c5230';
  return (
    <svg
      viewBox="0 0 1000 480"
      role="img"
      aria-label="내가 지시하면 내 컴퓨터의 Claude Code가 코드를 만들고, GitHub에 올리면 Vercel이 자동으로 배포합니다. Vercel은 환경 변수에서 비밀번호를 꺼내 쓰고 Turso DB에 읽고 씁니다. 사람들은 휴대폰으로 접속해 써 본 뒤 다시 요청합니다."
      className={className}
      fontFamily="inherit"
    >
      <defs>
        <marker id="vd-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#000" />
        </marker>
      </defs>
      <g fill="none" stroke={sub} strokeWidth={2} strokeDasharray="8 6">
        <rect x="6" y="110" width="404" height="200" rx="18" />
        <rect x="428" y="6" width="566" height="420" rx="18" />
      </g>
      <g fill={sub} fontSize="17" fontWeight={800}>
        <text x="24" y="138">내 컴퓨터 · 연습용 주방</text>
        <text x="446" y="34">인터넷 · 실제 매장</text>
      </g>

      <g {...box}>
        <rect x="24" y="160" width="146" height="110" rx="14" fill="#fff" />
        <rect x="216" y="160" width="176" height="110" rx="14" fill="#F2D80E" />
        <rect x="458" y="160" width="160" height="110" rx="14" fill="#fff" />
        <rect x="676" y="160" width="164" height="110" rx="14" fill="#2B50E6" />
        <rect x="878" y="160" width="100" height="110" rx="14" fill="#fff" />
        <rect x="676" y="330" width="164" height="80" rx="14" fill="#fff" />
        <rect x="676" y="52" width="164" height="68" rx="14" fill="#fff" />
      </g>

      <g textAnchor="middle" fill="#000">
        <text x="97" y="208" fontSize="22" fontWeight={900}>나</text>
        <text x="97" y="236" fontSize="15" fill={sub}>아이디어</text>
        <text x="97" y="256" fontSize="15" fill={sub}>레퍼런스 그림</text>

        <text x="304" y="202" fontSize="21" fontWeight={900}>Claude Code</text>
        <text x="304" y="230" fontSize="15">코드 작성·미리보기</text>
        <text x="304" y="251" fontSize="15">로컬 DB로 연습</text>

        <text x="538" y="202" fontSize="21" fontWeight={900}>GitHub</text>
        <text x="538" y="230" fontSize="15" fill={sub}>레시피 노트</text>
        <text x="538" y="251" fontSize="15" fill={sub}>모든 변경 기록</text>

        <text x="758" y="202" fontSize="21" fontWeight={900} fill="#fff">Vercel</text>
        <text x="758" y="230" fontSize="15" fill="#fff">매장·서버</text>
        <text x="758" y="251" fontSize="15" fill="#fff">주소로 손님을 받음</text>

        <text x="928" y="208" fontSize="19" fontWeight={900}>사람들</text>
        <text x="928" y="236" fontSize="15" fill={sub}>휴대폰</text>
        <text x="928" y="256" fontSize="15" fill={sub}>브라우저</text>

        <text x="758" y="366" fontSize="20" fontWeight={900}>Turso DB</text>
        <text x="758" y="392" fontSize="15" fill={sub}>창고·장부</text>

        <text x="758" y="81" fontSize="19" fontWeight={900}>환경 변수</text>
        <text x="758" y="105" fontSize="15" fill={sub}>금고 · 비밀번호, DB 키</text>
      </g>

      <g stroke="#000" strokeWidth={2.5} fill="none" markerEnd="url(#vd-ar)">
        <line x1="170" y1="215" x2="212" y2="215" />
        <line x1="392" y1="215" x2="454" y2="215" />
        <line x1="618" y1="215" x2="672" y2="215" />
        <line x1="840" y1="215" x2="874" y2="215" />
        <line x1="758" y1="120" x2="758" y2="156" />
        <line x1="742" y1="274" x2="742" y2="326" />
        <line x1="774" y1="326" x2="774" y2="274" />
        <path d="M928 270V452H97V274" strokeDasharray="9 6" />
      </g>
      <g fill="#000" fontSize="16" fontWeight={800}>
        <text x="191" y="205" textAnchor="middle">지시</text>
        <text x="423" y="150" textAnchor="middle">커밋·push</text>
        <text x="645" y="150" textAnchor="middle">자동 배포</text>
        <text x="859" y="150" textAnchor="middle">접속</text>
        <text x="770" y="142">꺼내 씀</text>
        <text x="786" y="305">읽기·쓰기</text>
      </g>
      <g stroke="#000" strokeWidth={1.5}>
        <line x1="423" y1="156" x2="423" y2="210" />
        <line x1="645" y1="156" x2="645" y2="210" />
        <line x1="859" y1="156" x2="859" y2="210" />
      </g>
      <rect x="302" y="436" width="400" height="34" rx="17" fill="#F2D80E" stroke="#000" strokeWidth={2.5} />
      <text x="502" y="459" textAnchor="middle" fontSize="17" fontWeight={900} fill="#000">
        사용 후 재요청 — 이 반복이 바이브 코딩
      </text>
    </svg>
  );
}

// MCP로 Claude에 붙일 수 있는 것들 (분야별 대표 예시). mine: 이 사이트를 만들며 실제로 쓴 것
const MCP_GROUPS: { area: string; items: { name: string; mine?: boolean }[] }[] = [
  { area: '문서·파일', items: [{ name: 'Google Drive·Docs·Sheets', mine: true }, { name: 'Notion' }, { name: 'Microsoft 365' }] },
  { area: '메일·일정', items: [{ name: 'Gmail' }, { name: 'Google Calendar' }, { name: 'Outlook' }] },
  { area: '협업·업무 관리', items: [{ name: 'Slack' }, { name: 'Jira·Confluence' }, { name: 'Asana' }] },
  { area: '개발', items: [{ name: 'GitHub' }, { name: 'Vercel' }, { name: 'Sentry' }] },
  { area: '디자인·미디어', items: [{ name: 'Figma' }, { name: 'Canva' }, { name: 'ElevenLabs (음성)' }] },
  { area: '브라우저·컴퓨터', items: [{ name: '브라우저 조작', mine: true }, { name: '데스크톱 앱 조작' }] },
];

// MCP 허브 그림: 가운데 Claude, 둘레의 업무 도구가 모두 같은 단자(MCP)로 꽂힌다
function McpHub({ className = '' }: { className?: string }) {
  const tools = [
    { x: 175, y: 70, name: 'Google Drive' },
    { x: 585, y: 70, name: 'Gmail·캘린더' },
    { x: 97, y: 250, name: 'Slack' },
    { x: 663, y: 250, name: 'Notion' },
    { x: 175, y: 430, name: 'GitHub' },
    { x: 585, y: 430, name: '사내 시스템' },
  ];
  return (
    <svg viewBox="0 0 760 500" role="img" aria-label="가운데의 Claude에 Google Drive, Gmail과 캘린더, Slack, Notion, GitHub, 사내 시스템이 모두 MCP라는 같은 방식으로 연결된 그림" className={className} fontFamily="inherit">
      <g stroke="#000" strokeWidth={3}>
        {tools.map((t) => (
          <line key={t.name} x1="380" y1="250" x2={t.x} y2={t.y} />
        ))}
      </g>
      {tools.map((t) => {
        // 선 가운데의 MCP 단자
        const mx = (380 + t.x) / 2;
        const my = (250 + t.y) / 2;
        return (
          <g key={t.name}>
            <rect x={mx - 30} y={my - 15} width="60" height="30" rx="8" fill="#2B50E6" stroke="#000" strokeWidth={2.5} />
            <text x={mx} y={my + 6} textAnchor="middle" fontSize="16" fontWeight={900} fill="#fff">
              MCP
            </text>
            <rect x={t.x - 95} y={t.y - 30} width="190" height="60" rx="14" fill={t.name === '사내 시스템' ? '#DDE5A6' : '#fff'} stroke="#000" strokeWidth={3} strokeDasharray={t.name === '사내 시스템' ? '8 6' : undefined} />
            <text x={t.x} y={t.y + 8} textAnchor="middle" fontSize="21" fontWeight={900} fill="#000">
              {t.name}
            </text>
          </g>
        );
      })}
      <rect x="290" y="205" width="180" height="90" rx="20" fill="#F2D80E" stroke="#000" strokeWidth={4} />
      <text x="380" y="262" textAnchor="middle" fontSize="34" fontWeight={900} fill="#000">
        Claude
      </text>
    </svg>
  );
}

// 만든 것으로 바로 가는 버튼. 발표 화면은 그대로 두고 새 탭에서 연다
function Go({ href, label = '열어 보기', className = '' }: { href: string; label?: string; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-full border-[3px] border-ink bg-white px-4 py-1.5 text-[18px] font-black shadow-[0_4px_0_#000] transition-transform hover:bg-sticker active:translate-y-[2px] active:shadow-[0_2px_0_#000] ${className}`}
    >
      {label} <span aria-hidden>↗</span>
    </a>
  );
}

// 교훈 한 장: 왼쪽 실제 이야기, 오른쪽 파란 메시지 카드
function Lesson({ no, title, story, msg, tap = true }: { no: number; title: ReactNode; story: string[]; msg: ReactNode; tap?: boolean }) {
  const card = (
    <Card tone="blue" className="px-9 py-8">
      <p className="font-latin text-[17px] font-semibold tracking-[0.16em] text-white/80">MESSAGE</p>
      <p className="mt-3 text-[34px] font-black leading-[1.4]">{msg}</p>
    </Card>
  );
  return (
    <>
      <Kicker>LESSON {no} / 4</Kicker>
      <H2 size={60}>{title}</H2>
      <div className="grid grid-cols-2 items-start gap-10">
        <div>
          <ul className="flex flex-col gap-4">
            {story.map((s) => (
              <li key={s} className="flex gap-4 whitespace-pre-line text-[27px] font-bold leading-[1.5]">
                <span aria-hidden className="mt-[13px] h-[14px] w-[14px] shrink-0 rounded-[4px] border-[3px] border-ink bg-sticker" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        {tap ? <Tap label="MESSAGE">{card}</Tap> : card}
      </div>
    </>
  );
}


/* ───────────────────────── 슬라이드 ───────────────────────── */

export const VIBE_SLIDES: Slide[] = [
  // 4. 모델 진화 타임라인 (/ai-timeline과 같은 데이터)
  {
    title: '2026 AI 모델 진화 타임라인',
    part: 'INTRO',
    body: (
      <>
        <Kicker>AI MODEL TIMELINE · {TIMELINE_ASOF}</Kicker>
        <H2 size={52} className="mb-5">
          AI 모델, <Mark>몇 달 단위</Mark>로 세대 교체
        </H2>
        <div className="grid grid-cols-[210px_repeat(5,minmax(0,1fr))] gap-3">
          <span />
          {PERIODS.map((p, i) => (
            <div key={p.when} className={`border-b-[5px] pb-1.5 ${i === PERIODS.length - 1 ? 'border-seal' : 'border-cube'}`}>
              <p className="font-latin text-[22px] font-semibold leading-tight">{p.when}</p>
              <p className="text-[16px] font-bold leading-tight text-inkMuted">{p.theme}</p>
            </div>
          ))}
          {COMPANIES.map((c) => (
            <div key={c.name} className="contents">
              <div className="flex flex-col justify-center rounded-[14px] border-[3px] border-ink px-4 py-3 shadow-[0_4px_0_#000]" style={{ backgroundColor: c.tint, borderLeft: `12px solid ${c.color}` }}>
                <p className="text-[26px] font-black leading-tight" style={{ color: c.color }}>
                  {c.name}
                </p>
                <p className="font-latin text-[16px] font-semibold text-inkMuted">{c.product}</p>
              </div>
              {c.stages.map((st, i) => {
                const now = i === c.stages.length - 1;
                return (
                  <div key={st.name} className={`relative rounded-[14px] border-[3px] border-ink px-4 py-3 shadow-[0_4px_0_#000] ${now ? 'bg-sticker' : 'bg-white'}`}>
                    <p className="text-[22px] font-black leading-[1.2]">
                      {st.name.split(' · ').map((part, k) => (
                        <Fragment key={part}>
                          {k > 0 && ' · '}
                          <span className="whitespace-nowrap">{part}</span>
                        </Fragment>
                      ))}
                    </p>
                    <p className="mt-1 text-[16px] font-bold leading-snug text-inkMuted">{st.note}</p>
                    {now && <span className="absolute -right-2 -top-3 rotate-6 rounded-full border-2 border-ink bg-seal px-2.5 py-0.5 font-latin text-[13px] font-semibold text-white">NOW</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </>
    ),
  },

  // 모델별 비유: 개미·개·원숭이·코끼리
  {
    title: 'Claude 모델 고르기',
    part: 'PART 1',
    body: (
      <>
        <Kicker>PART 1 · Claude 모델 고르기 · 2026년 12월 기준</Kicker>
        <H2 size={50} className="!mb-6">
          낙엽 옮기는 데 <Mark>코끼리는 불필요</Mark>
        </H2>
        <div className="grid grid-cols-4 gap-5">
          {MODEL_ZOO.map((m) => {
            const dark = m.tone === 'blue' || m.tone === 'ink';
            return (
              <Tap key={m.model} label={`${m.model}는?`} className="[&>div:first-child]:h-full">
              <Card tone={m.tone} className="flex h-full flex-col px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="text-[52px] leading-none">{m.icon}</span>
                  <div>
                    <p className="font-latin text-[26px] font-bold leading-tight">{m.model}</p>
                    <p className={`text-[20px] font-black ${dark ? 'text-sticker' : 'text-cube'}`}>= {m.animal}</p>
                  </div>
                </div>
                <p className={`mt-3 min-h-[58px] text-[18px] font-bold leading-snug ${dark ? 'text-white/85' : 'text-inkMuted'}`}>{m.trait}</p>
                <ul className="mt-2 space-y-1 text-[19px] font-bold">
                  {m.jobs.map((j) => (
                    <li key={j}>· {j}</li>
                  ))}
                </ul>
                <div className={`mt-4 border-t-[2px] pt-3 ${dark ? 'border-white/40' : 'border-ink/30'}`}>
                  <div className="flex items-baseline justify-between">
                    <span className={`text-[15px] font-bold ${dark ? 'text-white/70' : 'text-inkMuted'}`}>API 요금 (입력/출력)</span>
                    <span className="font-latin text-[17px] font-semibold">{m.price}</span>
                  </div>
                  <div className={`mt-2 h-[12px] overflow-hidden rounded-full border-[2px] ${dark ? 'border-white bg-white/20' : 'border-ink bg-white'}`}>
                    <div className="h-full bg-seal" style={{ width: `${Math.max(3, (m.x / 80) * 100)}%` }} />
                  </div>
                  <p className="mt-1 text-right text-[15px] font-bold">{m.x === 1 ? '기준' : `개미의 ×${m.x}`}</p>
                </div>
              </Card>
              </Tap>
            );
          })}
        </div>
        <Callout className="mt-6">
          작업 난이도에 맞는 모델 선택 = 비용 절감, 속도 향상. 단순 작업은 작은 모델, 막힐 때만 큰 모델로 승급
        </Callout>
      </>
    ),
  },

  // 5. 두 달 동안 만든 것
  {
    title: '두 달, 커밋 113개',
    part: 'PART 1',
    body: (
      <>
        <Kicker>PART 1 · 직접 해 본 두 달</Kicker>
        <H2 size={60}>
          2026년 10월 11일부터 12월 14일까지, <Mark>커밋 113개</Mark>
        </H2>
        <div className="relative mt-6">
          <span aria-hidden className="absolute inset-x-0 top-[34px] h-[4px] bg-ink" />
          <ol className="relative grid grid-cols-6 gap-5">
            {TIMELINE.map((t, i) => (
              <li key={t.what} className="flex flex-col items-start">
                <span className={`grid h-[70px] min-w-[92px] place-items-center rounded-[14px] border-[3px] border-ink px-3 font-latin text-[24px] font-semibold shadow-[0_5px_0_#000] ${i === TIMELINE.length - 1 ? 'bg-sticker' : 'bg-white'}`}>
                  {t.when}
                </span>
                <p className="mt-6 whitespace-pre-line text-[28px] font-black leading-[1.25]">{t.what}</p>
                <p className="mt-2 text-[20px] font-bold leading-snug text-inkMuted">{t.note}</p>
              </li>
            ))}
          </ol>
        </div>
        <Callout className="mt-14">
          <b>개인 실험</b>으로 시작 → 동기들이 <b>실제로 쓰는 서비스</b>로 확장
        </Callout>
      </>
    ),
  },

  // 6. 시연: 만든 것을 한 장에 모아 하나씩 열어 본다
  {
    title: '시연: 직접 만든 것들',
    part: 'DEMO',
    body: (
      <>
        <Kicker>DEMO · 직접 만든 것들</Kicker>
        <H2 size={50} className="!mb-5">
          한 장에 모은 포트폴리오, <Mark>눌러서 바로 시연</Mark>
        </H2>
        <div className="grid grid-cols-4 items-start gap-5">
          {SHOWCASE.map((g) => (
            <div key={g.group} className="flex flex-col gap-3">
              <Chip tone={g.tone} className="self-start !text-[20px]">
                {g.group}
              </Chip>
              {g.items.map((it) => (
                <Card key={it.name} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[22px] font-black leading-[1.2] [text-wrap:balance]">{it.name}</p>
                    <p className="mt-0.5 text-[16px] font-bold leading-snug text-inkMuted">{it.what}</p>
                  </div>
                  <Go href={it.href} label="열기" className="shrink-0 !px-3 !py-1 !text-[16px]" />
                </Card>
              ))}
            </div>
          ))}
        </div>
      </>
    ),
  },

  // 7. 인프라 지도
  {
    title: '바이브 코딩 뒤의 지도',
    part: 'PART 2',
    body: (
      <>
        <Kicker>PART 2 · GitHub · Vercel · DB</Kicker>
        <H2 size={50} className="mb-3">
          코드는 AI가 작성, <Blue>전체 구조 파악은 사람 몫</Blue>
        </H2>
        <InfraMap className="mx-auto block h-[560px] w-auto" />
      </>
    ),
  },

  // 7. 칸마다 비유
  {
    title: '칸마다 비유 하나',
    part: 'PART 2',
    body: (
      <>
        <Kicker>PART 2 · 가게 하나를 여는 것에 비유</Kicker>
        <H2 size={56}>칸마다 비유 하나, 회기랩 사례 하나</H2>
        <div className="grid grid-cols-5 gap-5">
          {PARTS.map((p) => (
            <Card key={p.name} tone={p.tone} className="flex flex-col p-6">
              <Chip tone={p.tone === 'white' ? 'yellow' : 'white'} className="self-start">
                {p.like}
              </Chip>
              <p className="mt-4 text-[28px] font-black leading-[1.2]">{p.name}</p>
              <p className={`mt-3 text-[20px] font-bold leading-[1.5] ${p.tone === 'blue' ? 'text-white/90' : ''}`}>{p.ex}</p>
            </Card>
          ))}
        </div>
      </>
    ),
  },

  // 8. 깨졌던 곳
  {
    title: '지도 위에서 깨졌던 곳',
    part: 'PART 2',
    body: (
      <>
        <Kicker>PART 2 · 실제로 겪은 일</Kicker>
        <H2 size={56}>
          AI의 &ldquo;완료&rdquo; 보고 이후에도 <Mark>최종 확인은 사람 몫</Mark>
        </H2>
        <div className="grid grid-cols-2 gap-6">
          {BROKE.map((b) => (
            <Card key={b.title} className="flex gap-6 p-7">
              <Chip tone="ink" className="h-fit shrink-0">
                {b.where}
              </Chip>
              <div>
                <p className="text-[30px] font-black leading-[1.2]">{b.title}</p>
                <p className="mt-2 text-[22px] font-bold leading-[1.5] text-inkMuted">{b.body}</p>
              </div>
            </Card>
          ))}
        </div>
      </>
    ),
  },

  // 9. AI와 나의 역할
  {
    title: 'AI가 해 준 것, 내가 정한 것',
    part: 'PART 2',
    body: (
      <>
        <Kicker>PART 2 · 역할 나누기</Kicker>
        <H2 size={56}>AI가 해 준 것과 내가 정해야 했던 것</H2>
        <div className="grid grid-cols-2 gap-8">
          <Card className="p-9">
            <p className="text-[34px] font-black">AI가 해 준 것</p>
            <ul className="mt-5 flex flex-col gap-3 text-[26px] font-bold leading-[1.45]">
              <li>· 화면, 게임, DB 표 설계 등 코드 전부</li>
              <li>· GitHub 저장 및 변경 이유 기록</li>
              <li>· 에러 메시지 분석 및 원인 파악</li>
              <li>· Vercel 설정, DB 연결 코드 작성</li>
            </ul>
          </Card>
          <Tap label="내가 정해야 했던 것은?" className="[&>div:first-child]:h-full">
          <Card tone="yellow" className="h-full p-9">
            <p className="text-[34px] font-black">내가 정해야 했던 것</p>
            <ul className="mt-5 flex flex-col gap-3 text-[26px] font-bold leading-[1.45]">
              <li>· 만들 것과 만들지 않을 것 결정</li>
              <li>· 데이터 열람 권한 범위 결정</li>
              <li>· 비밀번호·명단의 코드 외부 보관</li>
              <li>· 실제 휴대폰·운영 서버에서 최종 확인</li>
            </ul>
          </Card>
          </Tap>
        </div>
      </>
    ),
  },

  // 10. 부품이 늘어난 순서
  {
    title: '부품은 필요할 때 하나씩',
    part: 'PART 2',
    body: (
      <>
        <Kicker>PART 2 · 처음부터 다 알 필요 없음</Kicker>
        <H2 size={56}>만들려는 범위가 커질 때마다 구성 요소 하나씩 추가</H2>
        <div className="flex flex-col gap-4">
          {STEPS.map((s) => (
            <Card key={s.what} className="grid grid-cols-[400px_1fr] items-center gap-8 px-8 py-5">
              <div>
                <p className="text-[30px] font-black leading-[1.2]">{s.what}</p>
                <p className="mt-1 text-[20px] font-bold text-inkMuted">{s.why}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {PIECES.slice(0, s.has).map((piece, i) => (
                  <span key={piece} className={`rounded-[12px] border-[3px] border-ink px-5 py-2 text-[24px] font-black ${i === s.has - 1 ? 'bg-sticker' : 'bg-white'}`}>
                    {s.has === 1 ? 'GitHub (Pages)' : piece}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </>
    ),
  },

  // 11. MCP란
  {
    title: 'MCP란 무엇인가',
    part: 'PART 2',
    body: (
      <>
        <Kicker>PART 2 · MCP (Model Context Protocol)</Kicker>
        <H2 size={54}>
          MCP: AI에 업무 도구를 연결하는 <Mark>표준 단자</Mark>
        </H2>
        <div className="grid grid-cols-[0.95fr_1.05fr] items-center gap-10">
          <McpHub className="block h-auto w-full" />
          <div className="flex flex-col gap-4">
            <Card className="px-7 py-5">
              <p className="text-[25px] font-black">무엇인가</p>
              <p className="mt-1 text-[20px] font-bold leading-[1.5] text-inkMuted">
                AI가 외부 프로그램·데이터에 접속하는 방식을 통일한 공개 표준. USB-C처럼 한 번 맞추면 어떤 도구든 같은 방식으로 연결
              </p>
            </Card>
            <Card className="px-7 py-5">
              <p className="text-[25px] font-black">누가 쓰는가</p>
              <p className="mt-1 text-[20px] font-bold leading-[1.5] text-inkMuted">
                2024년 11월 Anthropic 공개 → 2025년 OpenAI·Google 채택. 현재 Linux Foundation 산하 재단에서 관리
              </p>
            </Card>
            <Card tone="blue" className="px-7 py-5">
              <p className="text-[25px] font-black">무엇이 달라지는가</p>
              <p className="mt-1 text-[20px] font-bold leading-[1.5] text-white/90">
                복사·붙여넣기 대신 AI가 직접 문서 조회, 일정 확인, 결과 등록
              </p>
            </Card>
          </div>
        </div>
      </>
    ),
  },

  // 12. 지금 붙일 수 있는 MCP
  {
    title: '지금 Claude에 붙일 수 있는 MCP',
    part: 'PART 2',
    body: (
      <>
        <Kicker>PART 2 · MCP · 2026년 12월 기준</Kicker>
        <H2 size={54}>지금 Claude에 연결할 수 있는 도구들</H2>
        <div className="grid grid-cols-3 gap-5">
          {MCP_GROUPS.map((g) => (
            <Card key={g.area} className="px-6 py-5">
              <p className="text-[24px] font-black">{g.area}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {g.items.map((it) => (
                  <span key={it.name} className={`rounded-[10px] border-[3px] border-ink px-3 py-1 text-[19px] font-bold ${it.mine ? 'bg-sticker' : 'bg-white'}`}>
                    {it.name}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-5">
          <Callout className="!text-[20px]">
            <b>노란 칩</b>: 실제 사용 사례
            <br />
            Drive의 팀원 기획 문서를 읽어 반영, 제작한 화면을 Claude가 브라우저로 직접 열어 검증
          </Callout>
          <Card tone="ink" className="px-6 py-4 text-[20px] font-bold leading-[1.6]">
            공식 디렉터리 등록 수백 개 이상, 사내 시스템도 MCP 서버 구축 시 연결 가능
            <br />
            단, <span className="text-sticker">MCP 연결 = AI의 데이터 접근 권한 부여</span>
            <br />→ 도입 전 권한·보안 검토 필수
          </Card>
        </div>
      </>
    ),
  },

  // 익스텐션(브라우저 확장) vs Graph API: CALLOS 발표의 그림을 빌려 온다
  {
    title: '익스텐션 vs Graph API',
    part: 'PART 2',
    body: (
      <>
        <Kicker>PART 2 · 사내 데이터에 닿는 두 가지 길 · CALLOS 사례</Kicker>
        <H2 size={52} className="!mb-6">
          정문은 <Blue>Graph API</Blue>, 옆문은 <Mark>브라우저 익스텐션</Mark>
        </H2>
        <div className="grid grid-cols-2 gap-8">
          <Card className="flex flex-col p-7">
            <div className="flex items-start gap-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hoegilab/callos/api-wall-warm.webp" alt="높은 벽돌 벽을 올려다보는 직장인" className="h-[190px] w-[190px] shrink-0 object-contain" />
              <div>
                <Chip tone="blue">정문</Chip>
                <p className="mt-2 text-[34px] font-black leading-tight">Microsoft Graph API</p>
                <p className="mt-2 text-[21px] font-bold leading-snug text-inkMuted">M365(메일, SharePoint, Teams) 데이터를 프로그램이 가져다 쓰는 공식 출입문</p>
              </div>
            </div>
            <ul className="mt-5 flex flex-col gap-2 text-[22px] font-bold leading-[1.45]">
              <li>· 앱 등록 → 보안 부서 심사 → 관리자 승인 필요</li>
              <li>· 승인 후에는 서버에서 무인·대량 자동화 가능</li>
              <li>· 회사 전체 데이터 권한을 넓게 요청하는 구조</li>
            </ul>
            <p className="mt-5 rounded-[12px] border-[3px] border-ink bg-[#f6d4d0] px-4 py-2 text-[20px] font-black">CALLOS: 승인이 나지 않아 막힘</p>
          </Card>
          <Tap label="그래서 택한 길은?" className="[&>div:first-child]:h-full">
            <Card tone="yellow" className="flex h-full flex-col p-7">
              <div className="flex items-start gap-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/hoegilab/callos/browser-idea-warm.webp" alt="브라우저 창에 퍼즐 조각이 끼워지고 전구가 켜지는 그림" className="h-[190px] w-[190px] shrink-0 object-contain" />
                <div>
                  <Chip tone="ink">옆문</Chip>
                  <p className="mt-2 text-[34px] font-black leading-tight">브라우저 익스텐션</p>
                  <p className="mt-2 text-[21px] font-bold leading-snug text-inkMuted">Edge·Chrome에 끼워 쓰는 작은 프로그램 (예: 번역, 광고 차단)</p>
                </div>
              </div>
              <ul className="mt-5 flex flex-col gap-2 text-[22px] font-bold leading-[1.45]">
                <li>· 이미 로그인된 브라우저 창을 그대로 활용</li>
                <li>· 내 계정이 볼 수 있는 폴더·파일만 접근</li>
                <li>· 브라우저가 켜져 있어야 동작, 무인 대량 처리엔 부적합</li>
              </ul>
              <p className="mt-5 rounded-[12px] border-[3px] border-ink bg-white px-4 py-2 text-[20px] font-black">CALLOS: 앱 등록·별도 승인 없이 바로 사용</p>
            </Card>
          </Tap>
        </div>
        <Callout className="mt-6">
          <b>&ldquo;내가 이미 볼 수 있는 것을 AI·프로그램이 대신 보게 한다&rdquo;</b> = 익스텐션의 핵심. 단, 사내 확장 설치 정책은 사전 확인 필수
        </Callout>
      </>
    ),
  },

  // 13–16. 네 가지 교훈
  {
    title: '작은 진짜 문제부터',
    part: 'PART 3',
    body: (
      <Lesson
        no={1}
        title="작은 진짜 문제부터 시작한다"
        story={[
          '첫 실사용 앱: 모임 출석 QR·정산',
          '사용 중 "QR 미인식자 추가", "카카오페이 가능 표시",\n"1인 고정 금액" 등 요구사항 지속 발생 → 즉시 반영',
        ]}
        msg={
          <>
            완벽한 기획서보다
            <br />
            쓰면서 고치는 속도가 경쟁력
          </>
        }
      />
    ),
  },
  {
    title: '레퍼런스 이미지로 지시',
    part: 'PART 3',
    body: (
      <Lesson
        no={2}
        title="말보다 레퍼런스 이미지로 지시한다"
        story={[
          '회기랩 디자인: 하루 만에 네 번 변경\n대자보 → 1호선 표지판 → 픽셀 승차권 → 큐브 포스터',
          '루빅스 큐브 포스터, 학사 일정 캘린더 이미지 등\n레퍼런스를 보여 주고 "이 느낌으로" 지시',
        ]}
        msg={
          <>
            &ldquo;예쁘게&rdquo;가 아닌 &ldquo;이 그림처럼&rdquo;
            <br />
            재작업 비용은 거의 <span className="text-sticker">0</span>
          </>
        }
      />
    ),
  },
  {
    title: '범위를 통제한다',
    part: 'PART 3',
    body: (
      <Lesson
        no={3}
        tap={false}
        title="범위를 통제한다"
        story={['투자분석 교수님 간담회용 오징어 게임 Q&A 앱\n처음부터 "일회용 앱"으로 범위 확정', '기능 추가 없이 연출 하나에 집중']}
        msg={
          <>
            만들기가 쉬워질수록
            <br />
            &ldquo;<span className="text-sticker">무엇을 안 만들지</span>&rdquo; 결정이 중요
          </>
        }
      />
    ),
  },
  {
    title: '팀으로 일하는 방식',
    part: 'PART 3',
    body: (
      <Lesson
        no={4}
        tap={false}
        title="팀으로 일하는 방식이 바뀐다"
        story={['팩맨 실습:\n팀원별 역할 문서(기획, 디자인 사양)를 Drive에 작성', '"update" 한마디로 변경된 문서를 읽어 게임에 반영']}
        msg={
          <>
            의도는 사람, 구현은 AI
            <br />
            PM·기획 역할의 변화 가능성
          </>
        }
      />
    ),
  },

  // 실습: 블록 깨기 레트로 게임
  {
    title: '실습: 블록 깨기 레트로 게임',
    part: 'PRACTICE',
    body: (
      <>
        <Kicker>PRACTICE · claude.ai 새 대화 → 아래 순서대로 입력</Kicker>
        <H2 size={50} className="!mb-6">
          실습: 프롬프트 6개로 <Mark>블록 깨기 레트로 게임</Mark>
        </H2>
        <ol className="grid grid-cols-3 gap-5">
          {BRICK_STEPS.map((st, i) => (
            <li key={st.tag}>
              <Card tone={st.tone} className="flex h-full flex-col px-5 py-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-latin text-[30px] font-bold leading-none">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[24px] font-black">{st.tag}</span>
                  <span className={`ml-auto text-[16px] font-bold ${st.tone === 'blue' ? 'text-white/80' : 'text-inkMuted'}`}>{st.goal}</span>
                </div>
                <p className={`mt-3 rounded-[12px] border-[2px] border-ink px-4 py-3 text-[19px] font-bold leading-[1.5] ${st.tone === 'blue' ? 'bg-white text-ink' : 'bg-lime/60'}`}>
                  “{st.prompt}”
                </p>
              </Card>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[21px] font-bold text-inkMuted">
          한 번에 다 요청하지 않고 한 단계씩 → 매번 실행해 보고 다음 지시. 결과물은 사람마다 다름, 그게 정상
        </p>
      </>
    ),
  },

  // 17. 맺음
  {
    title: '정리·질문',
    part: 'END',
    body: (
      <div className="flex flex-col items-center py-10 text-center">
        <p className="rounded-full border-[3px] border-ink bg-white px-5 py-1.5 font-latin text-[20px] font-semibold tracking-[0.2em]">SUMMARY</p>
        <p className="mt-10 text-[72px] font-black leading-[1.2] tracking-[-0.03em]">지시 → 사용 → 재지시</p>
        <Tap label="그래서 바이브 코딩은?" className="mt-4">
          <p className="text-[72px] font-black leading-[1.2] tracking-[-0.03em]">
            <Mark>이 고리를 빠르게 반복</Mark>하는 것이 바이브 코딩
          </p>
        </Tap>
        <p className="mt-10 text-[30px] font-bold text-inkMuted">단, 전체 구조(실행 위치, 데이터 저장 위치, 비밀 보관 위치) 파악은 사람 몫</p>
        <p className="mt-14 rounded-[16px] border-[3px] border-ink bg-sticker px-8 py-3 text-[34px] font-black shadow-[0_6px_0_#000]">Q&amp;A</p>
      </div>
    ),
  },

  // 마지막: 회기분석 모토 (/we-can 포스터를 발표 크기로)
  {
    title: 'We can do it.',
    part: 'MOTTO',
    body: <WeCanSlide />,
  },
];
