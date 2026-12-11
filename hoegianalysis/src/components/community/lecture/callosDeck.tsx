// 발표 「CALLOS — 말없이 올라오는 증빙을 찾아 주는 브라우저 확장」 10장 (8분, 시연 3분 포함).
// 디자인은 CALLOS 확장 화면과 같은 종이 콜라주(callosTheme)이고, 장마다 마스코트 Bob이 말풍선으로 해설한다.
// 모든 장은 1600×900 캔버스 기준 크기로 짜여 있고, SlideCanvas가 화면에 맞춰 통째로 줄이고 늘린다.

import type { CSSProperties, ReactNode } from 'react';
import { BobImage } from './BobImage';
import { DemoVideo } from './DemoVideo';
import { CALLOS_COLOR as C, PAPER } from './callosTheme';
import type { Slide } from './deckParts';

// 팀원 투표용 세 버전: classic(회기랩 디자인, Bob 없음) / paper(CALLOS 종이 콜라주 + Bob 해설) / commute(출근길 시안: 지하철 사진 + 흑백 스티커)
export const CALLOS_VERSIONS = [
  { id: 'classic', label: 'A안 · 회기랩 디자인', note: 'Bob 없이 회기랩 포스터 스타일', present: '/present/callos/classic' },
  { id: 'paper', label: 'B안 · 프로그램 디자인', note: '확장 화면과 같은 종이 콜라주, 장마다 Bob 해설', present: '/present/callos' },
  { id: 'commute', label: 'C안 · 출근길 스티커', note: '흐르는 지하철 사진 위에 흑백 선화 스티커', present: '/present/callos/commute' },
] as const;
export type CallosVersion = (typeof CALLOS_VERSIONS)[number]['id'];

export const CALLOS_DECK = {
  slug: 'callos',
  title: 'CALLOS — 말없이 올라오는 증빙을 찾아 주는 브라우저 확장',
  // 포트폴리오 목록·게시물 머리에 쓰는 제목 (슬라이드 아래 줄의 발표 제목은 title 그대로)
  postTitle: 'CALLOS - AI 수업 발표자료',
  subtitle: '내부회계관리제도 운영평가를 돕는 SharePoint 확장 프로그램 만들기',
  speaker: '김진현 · 지익준 · 이승재 · 조현지',
};

/* ───────────────────────── 데이터 ───────────────────────── */

// 단체 사진(하프톤) 위 이름표 자리: 사진 너비·높이 기준 백분율 (머리 꼭대기)
const TEAM = [
  { name: '지익준', x: 29.7, y: 4.7, role: '업무 분석 · 평가 로직', work: '운영평가 흐름 분석, 증빙 수취 판정과 진척률 계산', tag: '평가판 자동 판정' },
  { name: '이승재', x: 46.5, y: 13.7, role: '메일 기능 · 테스트', work: '리마인드·중간 보고 메일 개발, 기능 테스트와 시연', tag: '메일 초안 자동 작성' },
  { name: '조현지', x: 61.1, y: 14.6, role: '화면 디자인 · 다국어', work: '종이 콜라주 화면, 한/영 전환 개발, 발표 자료', tag: '화면 · 한/영 전환' },
  { name: '김진현', x: 75.4, y: 7.9, role: '팀장 · 설계 · 핵심 개발', work: '전체 구조 설계, SharePoint 연동, 엑셀 동기화', tag: 'SharePoint 연동 · 엑셀 동기화', lead: true },
];

// desc·how는 줄 단위 배열: 한 줄씩 끊어 써서 단어·구절이 중간에 잘리지 않게 한다
export const CALLOS_FEATURES: { no: string; obj: string; title: string; desc: string[]; how: string[]; tone: PaperTone }[] = [
  {
    no: '01',
    obj: 'obj-magnifier',
    title: '바뀐 폴더 찾기',
    desc: ['기준 시점과 비교해', '새로 올라오거나 고쳐진', '파일만 모아 보여 줌'],
    how: ['조회할 때마다 파일 목록과', '수정 시각을 기록해 두고', '지난번과 다른 것만 골라냄'],
    tone: 'blue',
  },
  {
    no: '02',
    obj: 'obj-calendar',
    title: '증빙 수취 자동 판정',
    desc: ['요청일 이후 올라온 파일이', '있으면 "수취"', '없으면 "미수취 · N일"'],
    how: ['통제마다 요청일을 정해 두면', '그 뒤에 올라온 파일을', '증빙으로 보고 날짜를 셈'],
    tone: 'mustard',
  },
  {
    no: '03',
    obj: 'obj-folder',
    title: '평가판 엑셀 동기화',
    desc: ['Progress · P/F · Remarks를', '바꾸면 SharePoint 엑셀의', '그 칸만 고쳐 저장'],
    how: ['엑셀 파일을 통째로 덮지 않고', '바뀐 칸만 고쳐 올림', '중간에 누가 저장했으면 확인'],
    tone: 'green',
  },
  {
    no: '04',
    obj: 'obj-envelope',
    title: '리마인드 · 보고 메일',
    desc: ['미제출 현업 리마인드와', '중간 보고 메일을', '초안으로 만들어 줌'],
    how: ['담당자 명단에서 받는 사람을', '채워 메일 초안을 열어 줌', '보내기는 사람이 직접'],
    tone: 'beige',
  },
];

// 줄 배열을 한 줄씩 끊어 그린다
export function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((l) => (
        <span key={l} className="block">
          {l}
        </span>
      ))}
    </>
  );
}

const DEMO = [
  { t: '법인 열기', d: '"오늘 할 일"에 미수취 · 검토 필요 건수' },
  { t: '리마인드', d: '미수취 통제에 메일 초안 한 번에' },
  { t: '증빙 도착', d: '"검토 필요"로 바뀜 → Pass 입력' },
  { t: '엑셀 저장', d: 'SharePoint 평가판의 그 칸만 자동 저장' },
  { t: '중간 보고', d: '진척률 · Fail 표가 들어간 메일' },
];

/* ───────────────────────── 종이 콜라주 부품 ───────────────────────── */

type PaperTone = 'beige' | 'blue' | 'green' | 'mustard' | 'white';

// 찢은 종이 카드 (확장의 .pc 9-slice를 1600 캔버스 크기로). white는 확장의 흰 패널
function Paper({ tone = 'beige', tape = false, tilt = 0, className = '', style, children }: { tone?: PaperTone; tape?: boolean | 'left' | 'right'; tilt?: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  // 찢은 종이 그림과 그림자는 글자 뒤 별도 층에 둔다. 글자까지 filter 안에 넣으면 Chrome이 일부 카드의 글자를 그리지 않는다
  const torn: CSSProperties =
    tone === 'white'
      ? { background: '#FFFDF9', border: `2px solid ${C.rule}`, borderRadius: 14, boxShadow: '0 4px 10px rgba(70,50,20,.12)' }
      : { borderStyle: 'solid', borderColor: 'transparent', borderWidth: '20px 19px 32px 19px', isolation: 'isolate' };
  const tapePos = tape === 'left' ? 'left-[18px] -rotate-[8deg]' : tape === 'right' ? 'right-[18px] rotate-[7deg]' : 'left-1/2 -translate-x-1/2 -rotate-[2deg]';
  return (
    <div className={`relative ${className}`} style={{ ...torn, transform: tilt ? `rotate(${tilt}deg)` : undefined, ...style }}>
      {tone !== 'white' && (
        <span
          aria-hidden
          className="pointer-events-none absolute -z-10"
          style={{
            inset: '-20px -19px -32px -19px',
            borderStyle: 'solid',
            borderWidth: '20px 19px 32px 19px',
            borderImage: `url(${PAPER(`card-${tone}`)}) 38 34 62 34 fill round`,
            filter: 'drop-shadow(0 4px 4px rgba(70,50,20,.22))',
          }}
        />
      )}
      {tape && <Tape className={`-top-[34px] w-[120px] ${tapePos}`} />}
      {children}
    </div>
  );
}

function Tape({ className = '', alt = false }: { className?: string; alt?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={PAPER(alt ? 'tape-2' : 'tape-1')} alt="" aria-hidden className={`pointer-events-none absolute z-10 ${className}`} />;
}

// 확장의 .strip: 찢은 종이 띠 위의 짧은 머리말
function Label({ children }: { children: ReactNode }) {
  return (
    <p
      className="-ml-[12px] mb-3 inline-block self-start py-[10px] pl-[24px] pr-[50px] text-[19px] font-bold tracking-[0.06em]"
      style={{ background: `url(${PAPER('strip')}) center/100% 100% no-repeat` }}
    >
      {children}
    </p>
  );
}

function Title({ children, size = 52, className = '' }: { children: ReactNode; size?: number; className?: string }) {
  return (
    <h2 className={`font-bold leading-[1.25] tracking-[-0.03em] ${className}`} style={{ fontSize: size }}>
      {children}
    </h2>
  );
}

// 머스터드 형광펜 (글자 아래쪽 절반만)
function Hi({ children }: { children: ReactNode }) {
  return <span style={{ background: `linear-gradient(transparent 52%, ${C.mustard}cc 52%, ${C.mustard}cc 92%, transparent 92%)` }}>{children}</span>;
}

function Den({ children }: { children: ReactNode }) {
  return <span style={{ color: C.denimText }}>{children}</span>;
}

function Soft({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={className} style={{ color: C.soft }}>
      {children}
    </span>
  );
}

// 제미나이 일러스트를 CALLOS 팔레트로 바꾼 webp (public/hoegilab/callos/*-warm.webp)
function Illust({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/hoegilab/callos/${src}-warm.webp`} alt={alt} className={`block object-contain ${className}`} />;
}

// 종이 콜라주 오브젝트 (확장 화면의 obj-*)
function Obj({ name, className = '' }: { name: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={PAPER(name)} alt="" aria-hidden className={`block object-contain ${className}`} />;
}

/* ───────────────────────── Bob ───────────────────────── */

// Bob(CALLOS 마스코트) 그림은 공개 저장소에 넣지 않고 회원 전용 DB(private_assets)에 둔다.
// /api/private-assets/bob-<포즈>.webp 로 받고, 회원이 아니거나 아직 안 올렸으면 액자에 종이 오브젝트를 대신 넣는다.
// 로컬 개발 서버는 git에 안 올리는 public/hoegilab/callos/bob 폴더에서 바로 읽는다
type BobPose = 'hello' | 'magnifier' | 'complete' | 'peek' | 'present' | 'wink';
const BOB_POSES: BobPose[] = ['hello', 'magnifier', 'complete', 'peek', 'present', 'wink'];
export const BOB_ASSETS = BOB_POSES.map((p) => `bob-${p}.webp`);
// Bob이 없을 때 포즈 대신 넣는 종이 오브젝트
const POSE_OBJ: Record<BobPose, string> = {
  hello: 'obj-confetti',
  magnifier: 'obj-magnifier',
  complete: 'obj-folder',
  peek: 'obj-note',
  present: 'obj-envelope',
  wink: 'obj-calendar',
};

// 테이프로 붙인 폴라로이드 속 Bob. h는 사진 높이(px)
function BobPhoto({ pose, h, tilt = 3, alt = 'CALLOS 마스코트 고양이 Bob' }: { pose: BobPose; h: number; tilt?: number; alt?: string }) {
  const w = Math.round(h * 0.78);
  return (
    <div className="relative shrink-0 bg-[#FFFDF9] p-[10px] pb-[26px] shadow-[0_6px_14px_rgba(70,50,20,.28)]" style={{ transform: `rotate(${tilt}deg)` }}>
      <Tape className="-top-[22px] left-1/2 w-[110px] -translate-x-1/2 -rotate-[4deg]" alt />
      <BobImage
        src={`/api/private-assets/bob-${pose}.webp`}
        alt={alt}
        width={w}
        height={h}
        fallback={
          <div className="grid place-items-center" style={{ width: w, height: h, background: `${C.paper} url(${PAPER('paper-tile')}) center/400px` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PAPER(POSE_OBJ[pose])} alt="" aria-hidden className="block w-[78%] object-contain" style={{ maxHeight: '82%' }} />
          </div>
        }
      />
    </div>
  );
}

// Bob의 말풍선 (꼬리 방향: Bob이 있는 쪽)
function Say({ children, tail = 'right', className = '' }: { children: ReactNode; tail?: 'left' | 'right' | 'bottom'; className?: string }) {
  const tailPos = tail === 'right' ? 'right-[-11px] top-[34px] border-l-0 border-b-0' : tail === 'left' ? 'left-[-11px] top-[34px] border-r-0 border-t-0' : 'bottom-[-11px] right-[60px] border-l-0 border-t-0';
  return (
    <div className={`relative rounded-[22px] border-[2.5px] bg-[#FFFDF9] px-6 py-4 text-[22px] font-semibold leading-[1.5] shadow-[0_4px_10px_rgba(70,50,20,.15)] ${className}`} style={{ borderColor: C.ink }}>
      <span aria-hidden className={`absolute h-[20px] w-[20px] rotate-45 border-[2.5px] bg-[#FFFDF9] ${tailPos}`} style={{ borderColor: C.ink }} />
      <span className="mb-1 block text-[15px] font-bold tracking-[0.08em]" style={{ color: C.denimText }}>
        BOB
      </span>
      <span className="block whitespace-nowrap">{children}</span>
    </div>
  );
}

// 말풍선 + Bob (기본: 왼쪽 말풍선, 오른쪽 Bob)
function BobSays({ pose, h = 170, say, flip = false, tilt = 3, className = '' }: { pose: BobPose; h?: number; say: ReactNode; flip?: boolean; tilt?: number; className?: string }) {
  return (
    <div className={`flex shrink-0 items-start gap-6 ${flip ? 'flex-row-reverse' : ''} ${className}`}>
      <Say tail={flip ? 'left' : 'right'} className="mt-2" >
        {say}
      </Say>
      <BobPhoto pose={pose} h={h} tilt={flip ? -tilt : tilt} />
    </div>
  );
}

// 장 머리: 왼쪽 머리말·제목, 오른쪽 Bob 해설
function Head({ label, title, size = 48, pose, say }: { label: string; title: ReactNode; size?: number; pose: BobPose; say: ReactNode }) {
  return (
    <div className="mb-6 flex items-start justify-between gap-8">
      <div className="min-w-0 flex-1 pt-2">
        <Label>{label}</Label>
        <Title size={size}>{title}</Title>
      </div>
      <BobSays pose={pose} say={say} />
    </div>
  );
}

function Arrow({ down = false }: { down?: boolean }) {
  return (
    <span aria-hidden className="shrink-0 self-center text-[40px] font-bold leading-none" style={{ color: C.kraft }}>
      {down ? '↓' : '→'}
    </span>
  );
}

// 사람 말풍선 (현업·평가자)
function Voice({ who, children, right = false }: { who: string; children: ReactNode; right?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${right ? 'flex-row-reverse' : ''}`}>
      <span className="grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full text-[16px] font-bold text-white" style={{ background: right ? C.denim : C.kraft }}>
        {who}
      </span>
      <span className="rounded-[16px] border-[2px] bg-[#FFFDF9] px-4 py-2.5 text-[20px] font-semibold leading-snug" style={{ borderColor: C.rule }}>
        {children}
      </span>
    </div>
  );
}

/* ───────────────────────── 슬라이드 ───────────────────────── */

export const CALLOS_SLIDES: Slide[] = [
  // 1. 표지
  {
    title: '표지',
    part: 'TITLE',
    body: (
      <div className="flex h-full items-center gap-10">
        <div className="min-w-0 flex-1">
          <Label>BROWSER EXTENSION · ICFR</Label>
          <h1 className="mt-2 text-[170px] font-bold leading-[0.92] tracking-[-0.06em]">CALLOS</h1>
          <p className="mt-5 text-[22px] font-semibold tracking-[0.01em]">
            <Soft>
              <Den>C</Den>ontrol <Den>A</Den>utomation for <Den>L</Den>ive <Den>L</Den>ogging &amp; <Den>O</Den>perating <Den>S</Den>tatus
            </Soft>
          </p>
          <p className="mt-9 text-[44px] font-bold leading-[1.32] tracking-[-0.03em]">
            말없이 올라오는 증빙을
            <br />
            <Hi>대신 찾아 주는</Hi> 브라우저 확장
          </p>
          <p className="mt-9 text-[21px] font-semibold">
            <Soft>{CALLOS_DECK.speaker}</Soft>
          </p>
        </div>
        <div className="relative mr-6 shrink-0">
          <Say tail="bottom" className="absolute -left-[250px] -top-[20px] z-10 -rotate-[3deg]">
            안녕하세요!
            <br />
            저는 CALLOS의 <Den>Bob</Den>이에요.
            <br />
            오늘 발표 길잡이를 맡았어요.
          </Say>
          <div className="pt-[110px]">
            <BobPhoto pose="hello" h={420} tilt={4} alt="손을 흔드는 CALLOS 마스코트 고양이 Bob" />
          </div>
          <p className="mt-2 text-right text-[12px]">
            <Soft>Bob 그림 · sooony (rednote) · 팀 내부 공유</Soft>
          </p>
        </div>
      </div>
    ),
  },

  // 2. 팀 소개
  {
    title: '팀 소개',
    part: 'TEAM',
    body: (
      <div className="flex h-full items-center gap-12">
        <div className="flex w-[760px] shrink-0 flex-col gap-7">
          <Paper tone="beige" tape tilt={-1.5}>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hoegilab/callos/team-halftone-warm.webp" alt="CALLOS 팀 네 명의 단체 사진" className="block w-full" />
              {TEAM.map((m) => (
                <span
                  key={m.name}
                  className="absolute -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-[8px] px-3 py-1 text-[21px] font-bold shadow-[0_3px_6px_rgba(70,50,20,.25)]"
                  style={{ left: `${m.x}%`, top: `${m.y}%`, background: m.lead ? C.mustard : C.ink, color: m.lead ? C.ink : '#FFFDF9' }}
                >
                  {m.name}
                  <span aria-hidden className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-x-[8px] border-t-[10px] border-x-transparent" style={{ borderTopColor: m.lead ? C.mustard : C.ink }} />
                </span>
              ))}
            </div>
          </Paper>
          <BobSays pose="wink" h={150} flip say={<>저를 만든 네 사람이에요.<br />모두 조금씩 코드를 나눠 맡았어요.</>} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Label>OUR TEAM</Label>
          {[...TEAM]
            .sort((a, b) => Number(Boolean(b.lead)) - Number(Boolean(a.lead)))
            .map((m) => (
              <Paper key={m.name} tone={m.lead ? 'mustard' : 'white'} className="px-5 py-3.5">
                <p className="flex items-baseline gap-3">
                  <span className="text-[26px] font-bold">{m.name}</span>
                  <span className="text-[17px] font-bold" style={{ color: C.denimText }}>
                    {m.role}
                  </span>
                </p>
                <p className="mt-1 text-[16px] leading-snug">{m.work}</p>
                <span className="mt-2 inline-block rounded-[6px] px-2 py-0.5 text-[13px] font-semibold text-white" style={{ background: C.denim }}>
                  개발 · {m.tag}
                </span>
              </Paper>
            ))}
        </div>
      </div>
    ),
  },

  // 3. 운영평가란
  {
    title: '운영평가란',
    part: 'CONTEXT',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Head
          label="WHAT IS OE TESTING"
          title={
            <>
              운영평가는 <Hi>법에 따라 매년</Hi>
              <br />
              해야 하는 평가입니다
            </>
          }
          pose="present"
          say={<>먼저 운영평가가 어떻게 돌아가는지 볼게요.<br />증빙이 오가는 길이 핵심이에요.</>}
        />
        <div className="flex items-stretch gap-5">
          <Paper tone="beige" className="flex-1 px-5 py-4">
            <p className="text-[16px] font-bold tracking-[0.06em]" style={{ color: C.denimText }}>
              1 · 통제 항목
            </p>
            <p className="mt-2 text-[24px] font-bold leading-snug">재무보고 위험을<br />막는 통제</p>
            <Soft className="mt-2 block text-[17px] leading-snug">예: 매출 인식 검토,<br />결산 조정 승인</Soft>
          </Paper>
          <Arrow />
          <Paper tone="green" className="flex-1 px-5 py-4">
            <p className="text-[16px] font-bold tracking-[0.06em]" style={{ color: C.pass }}>
              2 · 담당 현업
            </p>
            <p className="mt-2 text-[24px] font-bold leading-snug">통제마다 담당자가<br />정해져 있음</p>
            <Soft className="mt-2 block text-[17px] leading-snug">Process owner가<br />증빙을 준비</Soft>
          </Paper>
          <Arrow />
          <Paper tone="mustard" className="flex-1 px-5 py-4">
            <p className="text-[16px] font-bold tracking-[0.06em]">3 · SharePoint</p>
            <div className="mt-2 flex items-center gap-3">
              <Obj name="obj-folder" className="h-[70px]" />
              <p className="text-[22px] font-bold leading-snug">통제별 폴더에<br />증빙 업로드</p>
            </div>
          </Paper>
          <Arrow />
          <Paper tone="blue" className="flex-1 px-5 py-4">
            <p className="text-[16px] font-bold tracking-[0.06em]" style={{ color: C.denimText }}>
              4 · 평가자
            </p>
            <p className="mt-2 text-[24px] font-bold leading-snug">증빙 확인 후<br />Pass&nbsp;/&nbsp;Fail</p>
            <Soft className="mt-2 block text-[17px] leading-snug">결과를<br />평가판 엑셀에 기록</Soft>
          </Paper>
        </div>
        <p className="mt-6 text-[18px]">
          <Soft>우리 팀이 관리하는 법인은 10곳 · 법인마다 통제별 증빙 폴더가 따로 있습니다</Soft>
        </p>
      </div>
    ),
  },

  // 4. 문제
  {
    title: '문제',
    part: 'PROBLEM',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Head
          label="THE PROBLEM"
          title={
            <>
              증빙은 <Den>조용히</Den> 올라옵니다
            </>
          }
          size={56}
          pose="peek"
          say={<>올렸다고 아무도 안 알려 줘요.<br />그래서 평가자가 폴더를<br />하나하나 들여다봐야 했죠.</>}
        />
        <div className="flex items-end gap-8">
          <div className="flex flex-1 flex-col gap-2">
            <Voice who="현업">(증빙 업로드 완료… 바쁘니까 연락은 생략)</Voice>
            <Illust src="worker" alt="전화를 받으며 노트북으로 파일을 폴더에 올리는 현업 담당자" className="h-[270px] self-center" />
          </div>
          <span className="mb-[120px]">
            <Arrow />
          </span>
          <div className="flex flex-1 flex-col gap-2">
            <Voice who="평가자" right>
              어느 폴더가 바뀌었지? 하나씩 열어 봐야겠다…
            </Voice>
            <Illust src="auditor-before" alt="쌓인 서류철 앞에서 물음표를 띄운 채 폴더를 하나씩 열어 보는 평가자" className="h-[270px] self-center" />
          </div>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-4 text-[19px] leading-snug">
          {[
            ['폴더를 하나하나', '열어 새 파일 확인'],
            ['무엇이 언제', '올라왔는지 기록 없음'],
            ['안 낸 사람에게는', '리마인드를 직접 작성'],
          ].map(([b, t]) => (
            <li key={b}>
              <Paper tone="white" className="px-4 py-2.5">
                <b>{b}</b> {t}
              </Paper>
            </li>
          ))}
        </ul>
      </div>
    ),
  },

  // 5. 이전 시도
  {
    title: '이전 시도',
    part: 'FIRST TRY',
    body: (
      <div className="flex h-full items-center gap-12">
        <div className="flex min-w-0 flex-1 flex-col">
          <Label>FIRST TRY</Label>
          <Title className="mb-6">
            처음엔 <Den>Graph API</Den>로 자동화하려 했습니다
          </Title>
          <Paper tone="white" className="px-7 py-5">
            <p className="text-[27px] font-bold">정석: Microsoft Graph API</p>
            <Soft className="mt-1 block text-[20px] leading-relaxed">M365 표준 API지만, 쓰려면 앱을 등록하고<br />보안 부서의 별도 승인을 받아야 함</Soft>
          </Paper>
          <div className="mt-6 grid grid-cols-3 gap-4">
            {['앱 등록', '보안 부서 심사', '잘 안 나는 승인'].map((wall, i) => (
              <Paper key={wall} tone={i === 2 ? 'mustard' : 'beige'} tilt={i === 1 ? 1.5 : -1} className="px-4 py-4 text-center">
                <p className="text-[15px] font-bold tracking-[0.08em]" style={{ color: C.alert }}>
                  WALL {i + 1}
                </p>
                <p className="mt-1 text-[25px] font-bold">{wall}</p>
              </Paper>
            ))}
          </div>
          <BobSays
            className="mt-8 self-start"
            pose="magnifier"
            h={150}
            flip
            say={<>정문은 보안 부서 승인이 필요한데,<br />그 승인이 좀처럼 안 나와요.<br />실무자 혼자서는 넘기 어려운 벽이죠.</>}
          />
        </div>
        <Illust src="api-wall" alt="노트북을 들고 높은 벽돌 벽을 올려다보는 직장인. 벽돌 세 개가 노랗게 빛난다" className="h-[650px] shrink-0" />
      </div>
    ),
  },

  // 6. 전환점
  {
    title: '전환점',
    part: 'TURNING POINT',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Head
          label="TURNING POINT"
          title={
            <>
              수업에서 배운 <Hi>브라우저 확장</Hi>이
              <br />
              답이었습니다
            </>
          }
          pose="complete"
          say={<>그래서 저는 브라우저 안에 살기로 했어요.<br />이미 로그인된 창을<br />그대로 빌려 쓰는 거죠!</>}
        />
        <div className="flex items-center gap-10">
          <Illust src="browser-idea" alt="브라우저 창 오른쪽 위에 퍼즐 조각이 끼워지고 전구가 켜지는 그림" className="w-[440px] shrink-0" />
          <div className="flex min-w-0 flex-1 items-stretch gap-4">
            {[
              { t: 'Edge 브라우저', d: ['이미 회사 계정으로', 'SharePoint에 로그인됨'], tone: 'white' as PaperTone },
              { t: 'CALLOS 확장', d: ['그 로그인 상태 그대로', 'SharePoint에 질문'], tone: 'mustard' as PaperTone },
              { t: 'SharePoint', d: ['내 계정이 볼 수 있는', '폴더·파일만 응답'], tone: 'blue' as PaperTone },
            ].map((s, i) => (
              <div key={s.t} className="flex flex-1 items-center gap-4">
                <Paper tone={s.tone} className="h-full flex-1 px-5 py-4">
                  <p className="text-[25px] font-bold">{s.t}</p>
                  <Soft className="mt-2 block text-[18px] leading-snug">
                    <Lines lines={s.d} />
                  </Soft>
                </Paper>
                {i < 2 && <Arrow />}
              </div>
            ))}
          </div>
        </div>
        <p className="mt-6 text-[24px] font-bold">
          <Hi>&ldquo;내가 이미 볼 수 있는 걸, 대신 보게 하면 된다.&rdquo;</Hi> <Soft className="text-[20px] font-semibold">앱 등록도 보안 부서 승인도 필요 없었습니다.</Soft>
        </p>
      </div>
    ),
  },

  // 7. CALLOS가 하는 일
  {
    title: 'CALLOS가 하는 일',
    part: 'WHAT IT DOES',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Head label="WHAT CALLOS DOES" title="CALLOS가 하는 일 4가지" pose="magnifier" say={<>제가 하는 일은 딱 네 가지예요.<br />찾고, 판정하고, 기록하고, 알려요.</>} />
        <div className="grid grid-cols-4 gap-6">
          {CALLOS_FEATURES.map((f, i) => (
            <div key={f.no} className="flex flex-col gap-4">
              <Paper tone={f.tone} tilt={i % 2 ? 1 : -1} tape={i % 2 ? 'right' : 'left'} className="flex flex-col px-5 py-3">
                <div className="flex items-start justify-between">
                  <p className="text-[22px] font-bold" style={{ color: C.soft }}>
                    {f.no}
                  </p>
                  <Obj name={f.obj} className="h-[84px]" />
                </div>
                <p className="mt-1 text-[26px] font-bold leading-tight">{f.title}</p>
                <p className="mt-2 text-[18px] leading-[1.55]">
                  <Lines lines={f.desc} />
                </p>
              </Paper>
              <Paper tone="white" className="px-5 py-3">
                <p className="text-[14px] font-bold tracking-[0.1em]" style={{ color: C.denimText }}>
                  HOW
                </p>
                <p className="mt-1 text-[17px] leading-[1.55]">
                  <Soft>
                    <Lines lines={f.how} />
                  </Soft>
                </p>
              </Paper>
            </div>
          ))}
        </div>
      </div>
    ),
  },

  // 8. 시연
  {
    title: '시연',
    part: 'LIVE DEMO',
    body: (
      <div className="flex h-full items-center gap-12">
        <div className="flex w-[470px] shrink-0 flex-col">
          <Label>LIVE DEMO · 3 MIN</Label>
          <h2 className="text-[104px] font-bold leading-[0.98] tracking-[-0.05em]">
            Live
            <br />
            <Den>Demo</Den>
          </h2>
          <p className="mt-4 text-[22px] font-semibold leading-snug">증빙 하나가 들어와서 평가가 끝나기까지</p>
          <div className="mt-6 flex items-start gap-5">
            <BobPhoto pose="present" h={210} tilt={-4} alt="앞발로 화면을 가리키며 설명하는 Bob" />
            <Say tail="left" className="mt-6 text-[21px]">
              이제 진짜 화면으로<br />보여 드릴게요!
            </Say>
          </div>
        </div>
        <ol className="flex min-w-0 flex-1 flex-col gap-4">
          {DEMO.map((s, i) => (
            <li key={s.t}>
              <Paper tone={i === 2 ? 'mustard' : 'white'} className="flex items-center gap-5 px-6 py-3.5">
                <span className="grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full text-[22px] font-bold text-white" style={{ background: C.denim }}>
                  {i + 1}
                </span>
                <span className="w-[150px] shrink-0 text-[25px] font-bold">{s.t}</span>
                <span className="text-[20px] leading-snug">{s.d}</span>
              </Paper>
            </li>
          ))}
        </ol>
      </div>
    ),
  },

  // 8-1. 시연 영상
  {
    title: '시연 영상',
    part: 'DEMO VIDEO',
    body: (
      <div className="flex h-full flex-col justify-center">
        <div className="mb-5 flex items-end justify-between gap-8">
          <div className="flex flex-col">
            <Label>DEMO VIDEO · 3:00</Label>
            <Title>처음 연결부터 보고 메일까지</Title>
          </div>
          <Soft className="pb-2 text-[19px]">실제 CALLOS 화면 · 시연용 예시 데이터</Soft>
        </div>
        <Paper tone="white" tape tilt={-0.4} className="self-center p-3">
          <DemoVideo className="h-[560px] w-[996px]" />
        </Paper>
      </div>
    ),
  },

  // 9. 보안
  {
    title: '보안',
    part: 'SECURITY',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Head
          label="SECURITY BY DESIGN"
          title={
            <>
              새 권한도, 새 서버도
              <br />
              <Hi>만들지 않았습니다</Hi>
            </>
          }
          pose="wink"
          say={<>저는 여러분 계정이 볼 수 있는 만큼만 봐요.<br />본 건 SharePoint 밖으로 안 들고 나가요.</>}
        />
        <div className="flex items-center gap-10">
          <Illust src="security" alt="방패와 자물쇠가 서류철을 지키는 그림" className="w-[330px] shrink-0" />
          <div className="grid min-w-0 flex-1 grid-cols-3 gap-5">
            {[
              { t: '내 권한 그대로', d: ['로그인한 계정이 원래', '볼 수 있는 파일만 읽습니다.', '권한이 없는 폴더는', '"읽지 못한 항목"으로 표시'], tone: 'white' as PaperTone },
              { t: 'SharePoint 밖으로 안 나가요', d: ['별도 서버가 없습니다.', '읽는 곳도, 고치는 곳도', '회사 SharePoint', '하나뿐입니다.'], tone: 'blue' as PaperTone },
              { t: '원본을 지키는 저장', d: ['엑셀은 바뀐 칸만 고치고,', '그 사이 다른 사람이 저장했으면', '먼저 확인합니다.', '메일은 초안만 만듭니다.'], tone: 'green' as PaperTone },
            ].map((c, i) => (
              <Paper key={c.t} tone={c.tone} tape={i === 1} className="px-6 py-5">
                <p className="text-[26px] font-bold">{c.t}</p>
                <p className="mt-2 text-[18px] leading-relaxed">
                  <Lines lines={c.d} />
                </p>
              </Paper>
            ))}
          </div>
        </div>
      </div>
    ),
  },

  // 10. 앞으로
  {
    title: '앞으로',
    part: 'NEXT',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Label>WHAT&apos;S NEXT</Label>
        <Title size={48} className="mb-5">
          지금은 <Den>개념 증명</Den>, 다음은 SharePoint를 쓰는 모든 회사로
        </Title>
        <div className="flex items-center gap-10">
          <Paper tone="beige" tilt={-1.5} className="w-[480px] shrink-0 px-3 py-2">
            <Tape className="-top-[26px] left-[24px] w-[150px] -rotate-[6deg]" />
            <span className="absolute left-[44px] top-[-14px] z-20 -rotate-[6deg] text-[19px] font-bold">CALLOS 이후</span>
            <Illust src="auditor-after" alt="정리된 서류철 앞에서 커피를 들고 체크리스트가 뜬 노트북을 보며 웃는 평가자" className="w-full" />
          </Paper>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {[
              { k: 'NOW', t: '우리 회사 환경에 맞춤', d: '법인 10곳의 운영평가에 실제로 적용', tone: 'mustard' as PaperTone },
              { k: 'NEXT', t: '설정만 바꿔 다른 회사로', d: '통제 번호 체계 · 평가판 양식을 설정으로 분리', tone: 'white' as PaperTone },
              { k: 'VISION', t: '보안에 저촉 없는 현업 자동화', d: '앱 등록 없이, 각자의 권한 안에서 돌아가는 도구', tone: 'blue' as PaperTone },
            ].map((s) => (
              <Paper key={s.k} tone={s.tone} className="flex items-center gap-5 px-5 py-1.5">
                <span className="w-[86px] shrink-0 rounded-full py-1 text-center text-[15px] font-bold tracking-[0.06em] text-white" style={{ background: C.ink }}>
                  {s.k}
                </span>
                <span>
                  <span className="block text-[24px] font-bold leading-tight">{s.t}</span>
                  <Soft className="mt-1 block text-[17px] leading-snug">{s.d}</Soft>
                </span>
              </Paper>
            ))}
            <BobSays
              className="mt-1 self-end"
              pose="hello"
              h={118}
              say={
                <>
                  들어 주셔서 고마워요!<br /><Den>궁금한 건 Q&amp;A</Den>에서 물어봐 주세요.
                </>
              }
            />
          </div>
        </div>
      </div>
    ),
  },
];
