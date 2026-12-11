// CALLOS 발표 C안 「출근길」: 흐르는 지하철 사진 + 흑백 선화 스티커 (김진현 시안). 회기랩 디자인에서 완전히 벗어난 안.
// 시안의 출근하는 직장인 스티커가 장마다 말풍선으로 해설한다. 내용은 A·B안과 같다.

import type { CSSProperties, ReactNode } from 'react';
import { CALLOS_DECK, CALLOS_FEATURES, Lines } from './callosDeck';
import { COMMUTE as K, commuteAsset } from './commuteTheme';
import { DemoVideo } from './DemoVideo';
import type { Slide } from './deckParts';

const TEAM = [
  { name: '지익준', x: 29.7, y: 4.7, role: '업무 분석 · 평가 로직', work: '운영평가 흐름 분석, 증빙 수취 판정과 진척률 계산', tag: '평가판 자동 판정' },
  { name: '이승재', x: 46.5, y: 13.7, role: '메일 기능 · 테스트', work: '리마인드·중간 보고 메일 개발, 기능 테스트와 시연', tag: '메일 초안 자동 작성' },
  { name: '조현지', x: 61.1, y: 14.6, role: '화면 디자인 · 다국어', work: '종이 콜라주 화면, 한/영 전환 개발, 발표 자료', tag: '화면 · 한/영 전환' },
  { name: '김진현', x: 75.4, y: 7.9, role: '팀장 · 설계 · 핵심 개발', work: '전체 구조 설계, SharePoint 연동, 엑셀 동기화', tag: 'SharePoint 연동 · 엑셀 동기화', lead: true },
];

const DEMO = [
  { t: '법인 열기', d: '"오늘 할 일"에 미수취 · 검토 필요 건수' },
  { t: '리마인드', d: '미수취 통제에 메일 초안 한 번에' },
  { t: '증빙 도착', d: '"검토 필요"로 바뀜 → Pass 입력' },
  { t: '엑셀 저장', d: 'SharePoint 평가판의 그 칸만 자동 저장' },
  { t: '중간 보고', d: '진척률 · Fail 표가 들어간 메일' },
];

/* ───────────────────────── 스티커 부품 ───────────────────────── */

const HEAD: CSSProperties = { fontFamily: 'var(--font-commute-head)' };
const LATIN: CSSProperties = { fontFamily: 'var(--font-commute-latin)' };

type Tone = 'cream' | 'yellow' | 'ink';
const TONE: Record<Tone, CSSProperties> = {
  cream: { background: K.cream, color: K.ink },
  yellow: { background: K.yellow, color: K.ink },
  ink: { background: K.ink, color: K.cream },
};

// 다이컷 스티커 판: 먹선 + 두꺼운 흰 테두리 + 그림자
export function Sticker({ tone = 'cream', tilt = 0, className = '', children }: { tone?: Tone; tilt?: number; className?: string; children: ReactNode }) {
  return (
    <div
      className={`relative rounded-[20px] ${className}`}
      style={{ ...TONE[tone], border: `3px solid ${K.ink}`, boxShadow: '0 0 0 9px #fff, 0 18px 30px rgba(0,0,0,.45)', transform: tilt ? `rotate(${tilt}deg)` : undefined }}
    >
      {children}
    </div>
  );
}

// 노란 꼬리표 (머리말)
export function Tag({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-block -rotate-[2deg] self-start rounded-[8px] px-3.5 py-1 text-[17px] tracking-[0.08em] ${className}`}
      style={{ ...LATIN, background: K.yellow, color: K.ink, border: `3px solid ${K.ink}`, boxShadow: '0 0 0 5px #fff' }}
    >
      {children}
    </span>
  );
}

// 큰 제목: 블랙한산스, 크림 글자에 먹색 그림자
export function Title({ children, size = 60, className = '' }: { children: ReactNode; size?: number; className?: string }) {
  return (
    <h2 className={`mt-4 leading-[1.18] tracking-[-0.01em] ${className}`} style={{ ...HEAD, fontSize: size, color: K.cream, textShadow: `0 5px 0 ${K.ink}` }}>
      {children}
    </h2>
  );
}

export function Yel({ children }: { children: ReactNode }) {
  return <span style={{ color: K.yellow }}>{children}</span>;
}

// 흑백 선화 스티커 그림 (public/hoegilab/callos/commute)
export function Art({ src, alt, className = '', tilt = 0, flip = false }: { src: string; alt: string; className?: string; tilt?: number; flip?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={commuteAsset(src)}
      alt={alt}
      className={`block object-contain ${className}`}
      style={{ filter: 'drop-shadow(0 16px 18px rgba(0,0,0,.5))', transform: `rotate(${tilt}deg) scaleX(${flip ? -1 : 1})` }}
    />
  );
}

// 장 머리: 왼쪽 꼬리표·제목, 오른쪽 해설
function Head({ tag, title, size, say }: { tag: string; title: ReactNode; size?: number; say: ReactNode }) {
  return (
    <div className="mb-7 flex items-center justify-between gap-8">
      <div className="flex min-w-0 flex-1 flex-col">
        <Tag>{tag}</Tag>
        <Title size={size}>{title}</Title>
      </div>
      <GuideSized say={say} />
    </div>
  );
}

// 해설: 지하철 안내 방송 쪽지. (직장인 캐릭터는 아래 노선도 위를 달린다. h·flip은 예전 배치와의 호환용)
export function GuideSized({ say, className = '' }: { say: ReactNode; h?: number; flip?: boolean; className?: string }) {
  return (
    <div className={`flex shrink-0 items-center gap-4 ${className}`}>
      <Megaphone />
      <Sticker tilt={-1} className="whitespace-nowrap px-6 pb-4 pt-3 text-[21px] font-bold leading-[1.5]">
        <span className="mb-1.5 flex items-center gap-2 text-[13px] tracking-[0.14em]" style={{ ...LATIN, color: K.ink }}>
          <span className="inline-block h-[10px] w-[10px] rounded-full" style={{ background: K.red }} />
          ANNOUNCEMENT · 안내 방송
        </span>
        {say}
      </Sticker>
    </div>
  );
}

// 안내 방송 쪽지 앞 확성기: 노란 원 배지 안에 먹선 확성기와 음파
export function Megaphone() {
  return (
    <span
      aria-hidden
      className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full"
      style={{ background: K.yellow, border: `3px solid ${K.ink}`, boxShadow: `0 4px 0 ${K.ink}, 0 10px 16px rgba(0,0,0,.45)`, transform: 'rotate(-8deg)' }}
    >
      <svg viewBox="0 0 40 40" width="46" height="46" fill="none" stroke={K.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 16v8h5l12 7V9L11 16z" fill={K.cream} />
        <path d="M11 24l2 8h4l-1.5-6.5" />
        <path d="M28 15.5c1.6 1.2 2.5 2.7 2.5 4.5s-.9 3.3-2.5 4.5" />
        <path d="M32 11.5c3 2.2 4.5 5 4.5 8.5s-1.5 6.3-4.5 8.5" />
      </svg>
    </span>
  );
}

export function Arrow({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`shrink-0 self-center text-[44px] leading-none ${className}`} style={{ ...LATIN, color: K.yellow, textShadow: `0 3px 0 ${K.ink}` }}>
      →
    </span>
  );
}

// 화면 전체를 덮는 사진 (표지·시연용). 크롬의 CALLOS 딱지·노선도는 위에 그대로 남는다
function FullBleed({ src, dim = 0.15, moving = false }: { src: string; dim?: number; moving?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute -bottom-[92px] -left-[96px] -right-[96px] -top-[112px] overflow-hidden">
      <div className={`absolute inset-0 ${moving ? 'cover-train' : ''}`} style={{ background: `url(${commuteAsset(src)}) center/cover no-repeat` }} />
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, rgba(10,8,4,${0.55 + dim}) 0%, rgba(10,8,4,${dim}) 60%, rgba(10,8,4,${dim}) 100%)` }} />
    </div>
  );
}

// 표지 움직임: 배경 열차가 흐르고, 직장인이 달려 들어와 통통 뛰며, 뒤로 속도선이 스친다
const COVER_MOTION = `
  @keyframes cover-train { from { transform: scale(1.12) translateX(3%); } to { transform: scale(1.12) translateX(-3%); } }
  @keyframes cover-enter { from { transform: translateX(-260px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  @keyframes cover-stride { 0%, 100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-18px) rotate(-1deg); } }
  @keyframes cover-streak { 0% { transform: translateX(140px) scaleX(.4); opacity: 0; } 25% { opacity: .9; } 100% { transform: translateX(-150px) scaleX(1); opacity: 0; } }
  .cover-train { animation: cover-train 9s ease-in-out infinite alternate; }
  .cover-enter { animation: cover-enter .9s cubic-bezier(.2,.8,.2,1) both; }
  .cover-stride { animation: cover-stride .5s ease-in-out infinite; }
  .cover-streak { animation: cover-streak .9s linear infinite; }
  @media (prefers-reduced-motion: reduce) { .cover-train, .cover-enter, .cover-stride, .cover-streak { animation: none; } }
`;

/* ───────────────────────── 슬라이드 ───────────────────────── */

export const CALLOS_COMMUTE_SLIDES: Slide[] = [
  // 1. 표지
  {
    title: '표지',
    part: 'TITLE',
    body: (
      <div className="relative flex h-full items-center">
        <style>{COVER_MOTION}</style>
        <FullBleed src="bg-train" moving />
        <div className="relative flex min-w-0 flex-1 flex-col">
          <Tag>BROWSER EXTENSION · ICFR</Tag>
          <h1 className="mt-5 text-[176px] leading-[0.9] tracking-[-0.02em]" style={{ ...LATIN, color: K.cream, textShadow: `0 8px 0 ${K.ink}` }}>
            CALLOS
          </h1>
          <p className="mt-4 text-[21px] font-medium opacity-90">
            <Yel>C</Yel>ontrol <Yel>A</Yel>utomation for <Yel>L</Yel>ive <Yel>L</Yel>ogging &amp; <Yel>O</Yel>perating <Yel>S</Yel>tatus
          </p>
          <Sticker tone="cream" tilt={-1.5} className="mt-9 self-start px-7 py-4">
            <p className="text-[40px] leading-[1.3]" style={HEAD}>
              말없이 올라오는 증빙을
              <br />
              <span className="rounded-[6px] px-1.5" style={{ background: K.yellow }}>
                대신 찾아 주는
              </span>{' '}
              브라우저 확장
            </p>
          </Sticker>
          <p className="mt-9 text-[21px] font-bold">{CALLOS_DECK.speaker}</p>
        </div>
        <div className="cover-enter relative w-[600px] shrink-0">
          {/* 속도선 */}
          {[
            { top: '30%', w: 220, delay: '0s' },
            { top: '46%', w: 300, delay: '.3s' },
            { top: '62%', w: 180, delay: '.55s' },
            { top: '76%', w: 250, delay: '.15s' },
          ].map((l) => (
            <span
              key={l.top}
              aria-hidden
              className="cover-streak absolute -left-[10px] h-[8px] origin-right rounded-full bg-white/80"
              style={{ top: l.top, width: l.w, animationDelay: l.delay }}
            />
          ))}
          <div className="cover-stride relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={commuteAsset('runner')}
              alt="커피와 가방을 들고 신나게 출근하는 직장인 캐릭터"
              className="block w-full object-contain"
              style={{ filter: 'drop-shadow(0 22px 22px rgba(0,0,0,.5))' }}
            />
          </div>
        </div>
      </div>
    ),
  },

  // 2. 팀 소개
  {
    title: '팀 소개',
    part: 'TEAM',
    body: (
      <div className="flex h-full items-center gap-14">
        <div className="flex w-[740px] shrink-0 flex-col gap-10">
          <Sticker tilt={-1.5} className="overflow-visible p-0">
            <div className="relative overflow-hidden rounded-[17px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={commuteAsset('team')} alt="CALLOS 팀 네 명의 단체 사진" className="block w-full" />
            </div>
            {TEAM.map((m) => (
              <span
                key={m.name}
                className="absolute -translate-x-1/2 -translate-y-[calc(100%+6px)] whitespace-nowrap rounded-[8px] px-3 py-1 text-[21px] font-black"
                style={{ left: `${m.x}%`, top: `${m.y}%`, background: m.lead ? K.yellow : K.ink, color: m.lead ? K.ink : K.cream, border: `3px solid ${K.ink}`, boxShadow: '0 0 0 4px #fff' }}
              >
                {m.name}
              </span>
            ))}
          </Sticker>
          <GuideSized
            flip
            h={160}
            say={
              <>
                CALLOS를 만든 네 사람이에요.
                <br />
                모두 조금씩 코드를 나눠 맡았어요.
              </>
            }
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Tag>OUR TEAM</Tag>
          {[...TEAM]
            .sort((a, b) => Number(Boolean(b.lead)) - Number(Boolean(a.lead)))
            .map((m) => (
              <Sticker key={m.name} tone={m.lead ? 'yellow' : 'cream'} className="px-5 py-3">
                <p className="flex items-baseline gap-3">
                  <span className="text-[27px]" style={HEAD}>
                    {m.name}
                  </span>
                  <span className="text-[16px] font-bold opacity-70">{m.role}</span>
                </p>
                <p className="mt-0.5 text-[16px] leading-snug">{m.work}</p>
                <span className="mt-1.5 inline-block rounded-[6px] px-2 py-0.5 text-[13px] font-bold" style={{ background: K.ink, color: K.cream }}>
                  개발 · {m.tag}
                </span>
              </Sticker>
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
          tag="WHAT IS OE TESTING"
          title={
            <>
              운영평가는 <Yel>법에 따라 매년</Yel>
              <br />
              해야 하는 평가입니다
            </>
          }
          say={
            <>
              먼저 운영평가가 어떻게 돌아가는지 볼게요.
              <br />
              증빙이 오가는 길이 핵심이에요.
            </>
          }
        />
        <div className="flex items-stretch gap-6">
          {[
            { k: '1 · 통제 항목', t: ['재무보고 위험을', '막는 통제'], d: ['예: 매출 인식 검토,', '결산 조정 승인'], tone: 'cream' as Tone },
            { k: '2 · 담당 현업', t: ['통제마다 담당자가', '정해져 있음'], d: ['Process owner가', '증빙을 준비'], tone: 'cream' as Tone },
            { k: '3 · SharePoint', t: ['통제별 폴더에', '증빙 업로드'], d: ['법인마다', '폴더가 따로 있음'], tone: 'cream' as Tone },
            { k: '4 · 평가자', t: ['증빙 확인 후', 'Pass / Fail'], d: ['결과를', '평가판 엑셀에 기록'], tone: 'yellow' as Tone },
          ].map((c, i) => (
            <div key={c.k} className="flex flex-1 items-stretch gap-6">
              <Sticker tone={c.tone} tilt={i % 2 ? 1 : -1} className="flex-1 px-5 py-5">
                <p className="text-[15px] tracking-[0.06em] opacity-70" style={LATIN}>
                  {c.k}
                </p>
                <p className="mt-2 text-[26px] leading-[1.3]" style={HEAD}>
                  <Lines lines={c.t} />
                </p>
                <p className="mt-2 text-[17px] leading-snug opacity-75">
                  <Lines lines={c.d} />
                </p>
              </Sticker>
              {i < 3 && <Arrow />}
            </div>
          ))}
        </div>
        <p className="mt-8 text-[18px] opacity-80">우리 팀이 관리하는 법인은 10곳 · 법인마다 통제별 증빙 폴더가 따로 있습니다</p>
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
          tag="THE PROBLEM"
          title={
            <>
              증빙은 <Yel>조용히</Yel> 올라옵니다
            </>
          }
          say={
            <>
              올렸다고 아무도 안 알려 줘요.
              <br />
              그래서 평가자가 폴더를
              <br />
              하나하나 열어 봐야 했죠.
            </>
          }
        />
        <div className="flex items-center gap-8">
          <div className="flex flex-1 flex-col items-center gap-4">
            <Sticker className="self-start px-4 py-2 text-[19px] font-bold">
              <span className="mr-2 rounded-[6px] px-1.5 text-[14px]" style={{ background: K.ink, color: K.cream }}>
                현업
              </span>
              (업로드 완료… 바쁘니까 연락은 생략)
            </Sticker>
            <Art src="worker" alt="전화를 받으며 노트북으로 파일을 폴더에 올리는 현업 담당자" className="h-[290px]" tilt={-2} />
          </div>
          <Arrow className="text-[60px]" />
          <div className="flex flex-1 flex-col items-center gap-4">
            <Sticker tone="yellow" className="self-end px-4 py-2 text-[19px] font-bold">
              <span className="mr-2 rounded-[6px] px-1.5 text-[14px]" style={{ background: K.ink, color: K.cream }}>
                평가자
              </span>
              어느 폴더가 바뀌었지? 하나씩 열어 봐야겠다…
            </Sticker>
            <Art src="auditor-before" alt="쌓인 서류철 앞에서 물음표를 띄운 채 폴더를 하나씩 열어 보는 평가자" className="h-[290px]" tilt={2} />
          </div>
        </div>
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
          <Tag>FIRST TRY</Tag>
          <Title className="mb-8">
            처음엔 <Yel>Graph API</Yel>로
            <br />
            자동화하려 했습니다
          </Title>
          <Sticker className="px-7 py-5">
            <p className="text-[28px]" style={HEAD}>
              정석: Microsoft Graph API
            </p>
            <p className="mt-1 text-[19px] leading-relaxed opacity-80">
              M365 표준 API지만, 쓰려면 앱을 등록하고
              <br />
              보안 부서의 별도 승인을 받아야 함
            </p>
          </Sticker>
          <div className="mt-8 grid grid-cols-3 gap-6">
            {['앱 등록', '보안 부서 심사', '잘 안 나는 승인'].map((wall, i) => (
              <Sticker key={wall} tone={i === 2 ? 'yellow' : 'ink'} tilt={i === 1 ? 2 : -1.5} className="px-3 py-4 text-center">
                <p className="text-[14px] tracking-[0.1em] opacity-70" style={LATIN}>
                  WALL {i + 1}
                </p>
                <p className="mt-1 text-[25px]" style={HEAD}>
                  {wall}
                </p>
              </Sticker>
            ))}
          </div>
          <GuideSized
            flip
            h={150}
            className="mt-9 self-start"
            say={
              <>
                보안 부서 승인이 필요한데,
                <br />
                그 승인이 좀처럼 안 나와요.
              </>
            }
          />
        </div>
        <Art src="api-wall" alt="노트북을 들고 높은 벽돌 벽을 올려다보는 직장인" className="h-[650px] shrink-0" tilt={2} />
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
          tag="TURNING POINT"
          title={
            <>
              수업에서 배운
              <br />
              <Yel>브라우저 확장</Yel>이 답이었습니다
            </>
          }
          say={
            <>
              이미 로그인된 브라우저 창을
              <br />
              그대로 빌려 쓰면 되는 거였어요!
            </>
          }
        />
        <div className="flex items-center gap-10">
          <Art src="browser-idea" alt="브라우저 창에 퍼즐 조각이 끼워지고 전구가 켜지는 그림" className="w-[420px] shrink-0" tilt={-3} />
          <div className="flex min-w-0 flex-1 items-stretch gap-5">
            {[
              { t: 'Edge 브라우저', d: ['이미 회사 계정으로', 'SharePoint에 로그인됨'], tone: 'cream' as Tone },
              { t: 'CALLOS 확장', d: ['그 로그인 상태 그대로', 'SharePoint에 질문'], tone: 'yellow' as Tone },
              { t: 'SharePoint', d: ['내 계정이 볼 수 있는', '폴더·파일만 응답'], tone: 'cream' as Tone },
            ].map((s, i) => (
              <div key={s.t} className="flex flex-1 items-stretch gap-5">
                <Sticker tone={s.tone} className="flex-1 px-5 py-4">
                  <p className="text-[25px]" style={HEAD}>
                    {s.t}
                  </p>
                  <p className="mt-2 text-[17px] leading-snug opacity-80">
                    <Lines lines={s.d} />
                  </p>
                </Sticker>
                {i < 2 && <Arrow />}
              </div>
            ))}
          </div>
        </div>
        <p className="mt-9 text-[26px]" style={HEAD}>
          <Yel>&ldquo;내가 이미 볼 수 있는 걸, 대신 보게 하면 된다.&rdquo;</Yel>{' '}
          <span className="text-[20px] font-medium" style={{ fontFamily: 'var(--font-commute-body)' }}>
            앱 등록도 보안 부서 승인도 필요 없었습니다.
          </span>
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
        <Head
          tag="WHAT CALLOS DOES"
          title="CALLOS가 하는 일 4가지"
          size={56}
          say={
            <>
              하는 일은 딱 네 가지예요.
              <br />
              찾고, 판정하고, 기록하고, 알려요.
            </>
          }
        />
        <div className="grid grid-cols-4 gap-7">
          {CALLOS_FEATURES.map((f, i) => (
            <div key={f.no} className="flex flex-col gap-6">
              <Sticker tone={i === 0 ? 'yellow' : 'cream'} tilt={i % 2 ? 1 : -1} className="px-5 py-4">
                <span className="grid h-[44px] w-[44px] place-items-center rounded-full text-[18px]" style={{ ...LATIN, background: i === 0 ? K.cream : K.yellow, border: `3px solid ${K.ink}` }}>
                  {f.no}
                </span>
                <p className="mt-3 text-[27px] leading-tight" style={HEAD}>
                  {f.title}
                </p>
                <p className="mt-2 text-[17px] leading-[1.55]">
                  <Lines lines={f.desc} />
                </p>
              </Sticker>
              <Sticker tone="ink" className="px-5 py-3">
                <p className="text-[13px] tracking-[0.14em]" style={{ ...LATIN, color: K.yellow }}>
                  HOW
                </p>
                <p className="mt-1 text-[16px] leading-[1.55] opacity-90">
                  <Lines lines={f.how} />
                </p>
              </Sticker>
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
      <div className="relative flex h-full items-center gap-12">
        <FullBleed src="bg-platform" dim={0.3} />
        <div className="relative flex w-[480px] shrink-0 flex-col">
          <Tag>LIVE DEMO · 3 MIN</Tag>
          <h2 className="mt-5 text-[120px] leading-[0.95]" style={{ ...LATIN, color: K.cream, textShadow: `0 7px 0 ${K.ink}` }}>
            Live
            <br />
            <Yel>Demo</Yel>
          </h2>
          <p className="mt-5 text-[24px] font-bold leading-snug">
            증빙 하나가 들어와서
            <br />
            평가가 끝나기까지
          </p>
          <GuideSized
            flip
            h={150}
            className="mt-7 self-start"
            say={
              <>
                이제 진짜 화면으로
                <br />
                보여 드릴게요!
              </>
            }
          />
        </div>
        <ol className="relative flex min-w-0 flex-1 flex-col gap-6">
          {DEMO.map((s, i) => (
            <li key={s.t}>
              <Sticker tone={i === 2 ? 'yellow' : 'cream'} tilt={i % 2 ? 0.6 : -0.6} className="flex items-center gap-5 px-6 py-3">
                <span className="grid h-[48px] w-[48px] shrink-0 place-items-center rounded-full text-[20px]" style={{ ...LATIN, background: K.ink, color: K.cream }}>
                  {i + 1}
                </span>
                <span className="w-[150px] shrink-0 text-[26px]" style={HEAD}>
                  {s.t}
                </span>
                <span className="text-[19px] leading-snug">{s.d}</span>
              </Sticker>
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
      <div className="relative flex h-full flex-col justify-center">
        <FullBleed src="bg-platform" dim={0.45} />
        <div className="relative mb-6 flex items-end justify-between gap-8">
          <div className="flex flex-col">
            <Tag>DEMO VIDEO · 3:00</Tag>
            <Title size={52}>처음 연결부터 보고 메일까지</Title>
          </div>
          <p className="pb-2 text-[19px] font-bold" style={{ color: K.cream }}>
            실제 CALLOS 화면 · 시연용 예시 데이터
          </p>
        </div>
        <div className="relative self-center rounded-[16px] p-[6px]" style={{ background: K.cream, border: `4px solid ${K.ink}`, boxShadow: `0 10px 0 ${K.ink}, 0 24px 40px rgba(0,0,0,.5)` }}>
          <DemoVideo className="h-[540px] w-[960px] rounded-[10px]" />
        </div>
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
          tag="SECURITY BY DESIGN"
          title={
            <>
              새 권한도, 새 서버도
              <br />
              <Yel>만들지 않았습니다</Yel>
            </>
          }
          say={
            <>
              내 계정이 볼 수 있는 만큼만 봐요.
              <br />
              본 건 SharePoint 밖으로 안 나가요.
            </>
          }
        />
        <div className="flex items-center gap-10">
          <Art src="security" alt="방패와 자물쇠가 서류철을 지키는 그림" className="w-[320px] shrink-0" tilt={-3} />
          <div className="grid min-w-0 flex-1 grid-cols-3 gap-7">
            {[
              { t: '내 권한 그대로', d: ['로그인한 계정이 원래', '볼 수 있는 파일만 읽습니다.', '권한이 없는 폴더는', '"읽지 못한 항목"으로 표시'], tone: 'cream' as Tone },
              { t: 'SharePoint 밖으로 안 나가요', d: ['별도 서버가 없습니다.', '읽는 곳도, 고치는 곳도', '회사 SharePoint', '하나뿐입니다.'], tone: 'yellow' as Tone },
              { t: '원본을 지키는 저장', d: ['엑셀은 바뀐 칸만 고치고,', '그 사이 누가 저장했으면', '먼저 확인합니다.', '메일은 초안만 만듭니다.'], tone: 'cream' as Tone },
            ].map((c, i) => (
              <Sticker key={c.t} tone={c.tone} tilt={i === 1 ? 1.2 : -0.8} className="px-6 py-5">
                <p className="text-[27px]" style={HEAD}>
                  {c.t}
                </p>
                <p className="mt-2 text-[17px] leading-relaxed">
                  <Lines lines={c.d} />
                </p>
              </Sticker>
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
        <Tag>WHAT&apos;S NEXT</Tag>
        <Title size={52} className="mb-8">
          지금은 <Yel>개념 증명</Yel>, 다음은 SharePoint를 쓰는 모든 회사로
        </Title>
        <div className="flex items-center gap-12">
          <div className="relative w-[480px] shrink-0">
            <Art src="auditor-after" alt="정리된 서류철 앞에서 커피를 들고 체크리스트가 뜬 노트북을 보며 웃는 평가자" className="w-full" tilt={-2} />
            <span className="absolute -top-[6px] left-[10px]">
              <Tag>CALLOS 이후</Tag>
            </span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            {[
              { k: 'NOW', t: '우리 회사 환경에 맞춤', d: '법인 10곳의 운영평가에 실제로 적용', tone: 'yellow' as Tone },
              { k: 'NEXT', t: '설정만 바꿔 다른 회사로', d: '통제 번호 체계 · 평가판 양식을 설정으로 분리', tone: 'cream' as Tone },
              { k: 'VISION', t: '보안에 저촉 없는 현업 자동화', d: '앱 등록 없이, 각자의 권한 안에서 돌아가는 도구', tone: 'cream' as Tone },
            ].map((s) => (
              <Sticker key={s.k} tone={s.tone} className="flex items-center gap-5 px-5 py-2.5">
                <span className="w-[84px] shrink-0 rounded-full py-1 text-center text-[14px] tracking-[0.06em]" style={{ ...LATIN, background: K.ink, color: K.cream }}>
                  {s.k}
                </span>
                <span>
                  <span className="block text-[24px] leading-tight" style={HEAD}>
                    {s.t}
                  </span>
                  <span className="mt-0.5 block text-[16px] leading-snug opacity-75">{s.d}</span>
                </span>
              </Sticker>
            ))}
            <GuideSized
              className="mt-1 self-end"
              h={130}
              say={
                <>
                  들어 주셔서 고맙습니다!
                  <br />
                  궁금한 건 <b>Q&amp;A</b>에서 물어봐 주세요.
                </>
              }
            />
          </div>
        </div>
      </div>
    ),
  },
];
