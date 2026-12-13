// CALLOS 발표 A안: 회기랩 포스터 디자인, Bob 없음 (B안은 callosDeck.tsx의 종이 콜라주 + Bob 해설).
// 내용은 B안과 같고 디자인만 다르다. 팀원들이 포트폴리오에서 두 안을 비교해 고른다.

import type { ReactNode } from 'react';
import { CALLOS_DECK, CALLOS_FEATURES, Lines } from './callosDeck';
import { DemoVideo } from './DemoVideo';
import { Blue, Callout, Card, Chip, Foot, H2, Kicker, Mark, StickerCube, Sub, TONE_BG, type Slide, type Tone } from './deckParts';

const TEAM = [
  { name: '지익준', x: 29.7, y: 4.7, role: '업무 분석 · 평가 로직', work: '운영평가 흐름 분석, 증빙 수취 판정과 진척률 계산', tag: '평가판 자동 판정' },
  { name: '이승재', x: 46.5, y: 13.7, role: '메일 기능 · 테스트', work: '리마인드·중간 보고 메일 개발, 기능 테스트와 시연', tag: '메일 초안 자동 작성' },
  { name: '조현지', x: 61.1, y: 14.6, role: '화면 디자인 · 다국어', work: '종이 콜라주 화면, 한/영 전환 개발, 발표 자료', tag: '화면 · 한/영 전환' },
  { name: '김진현', x: 75.4, y: 7.9, role: '팀장 · 설계 · 핵심 개발', work: '전체 구조 설계, SharePoint 연동, 엑셀 동기화', tag: 'SharePoint 연동 · 엑셀 동기화', lead: true },
];

const FEATURE_LOOK: Record<string, { icon: string; tone: Tone }> = {
  '01': { icon: '🔍', tone: 'blue' },
  '02': { icon: '✅', tone: 'yellow' },
  '03': { icon: '📊', tone: 'white' },
  '04': { icon: '✉️', tone: 'white' },
};

const DEMO = [
  { t: '법인 열기', d: '"오늘 할 일"에 미수취 · 검토 필요 건수' },
  { t: '리마인드', d: '미수취 통제에 메일 초안 한 번에' },
  { t: '증빙 도착', d: '"검토 필요"로 바뀜 → Pass 입력' },
  { t: '엑셀 저장', d: 'SharePoint 평가판의 그 칸만 자동 저장' },
  { t: '중간 보고', d: '진척률 · Fail 표가 들어간 메일' },
];

function Folder({ label }: { label: string }) {
  return (
    <div className="relative">
      <div className="h-[16px] w-[46%] rounded-t-[8px] border-[3px] border-b-0 border-ink bg-sticker" />
      <div className="grid h-[78px] place-items-center rounded-[10px] rounded-tl-none border-[3px] border-ink bg-sticker font-latin text-[16px] font-semibold">{label}</div>
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden className="font-latin text-[44px] font-semibold leading-none">
      →
    </span>
  );
}

function Bubble({ who, tone, children, right = false }: { who: string; tone: Tone; children: ReactNode; right?: boolean }) {
  return (
    <div className={`flex items-end gap-3 ${right ? 'flex-row-reverse' : ''}`}>
      <span className={`grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full border-[3px] border-ink text-[16px] font-black ${TONE_BG[tone]}`}>{who}</span>
      <div className={`rounded-[18px] border-[3px] border-ink bg-white px-5 py-3 text-[22px] font-bold leading-snug shadow-[0_5px_0_#000] ${right ? 'rounded-br-[4px]' : 'rounded-bl-[4px]'}`}>{children}</div>
    </div>
  );
}

// 제미나이 일러스트 원래 색(코발트·레몬) 그대로
function Illust({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/hoegilab/callos/${src}.webp`} alt={alt} className={`block object-contain ${className}`} />;
}

export const CALLOS_CLASSIC_SLIDES: Slide[] = [
  // 1. 표지
  {
    title: '표지',
    part: 'TITLE',
    body: (
      <div className="flex h-full items-center gap-16">
        <div className="min-w-0 flex-1">
          <Kicker>BROWSER EXTENSION · ICFR</Kicker>
          <h1 className="font-latin text-[150px] font-semibold leading-[0.95] tracking-[-0.04em]">CALLOS</h1>
          <p className="mt-4 font-latin text-[22px] font-semibold tracking-[0.02em] text-inkMuted">
            <Blue>C</Blue>ontrol <Blue>A</Blue>utomation for <Blue>L</Blue>ive <Blue>L</Blue>ogging &amp; <Blue>O</Blue>perating <Blue>S</Blue>tatus
          </p>
          <p className="mt-8 text-[40px] font-black leading-[1.3] tracking-[-0.02em]">
            말없이 올라오는 증빙을
            <br />
            <Mark>대신 찾아 주는</Mark> 브라우저 확장
          </p>
          <p className="mt-8 text-[20px] font-bold">{CALLOS_DECK.speaker}</p>
        </div>
        <StickerCube className="w-[360px] shrink-0 rotate-[-4deg]" center={<span className="text-[64px] leading-none">🧩</span>} />
      </div>
    ),
  },

  // 2. 팀 소개
  {
    title: '팀 소개',
    part: 'TEAM',
    body: (
      <div className="flex h-full items-center gap-12">
        <div className="relative w-[800px] shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hoegilab/callos/team-halftone.webp" alt="CALLOS 팀 네 명의 단체 사진" className="block w-full rounded-[18px] border-[4px] border-ink shadow-[10px_10px_0_#000]" />
          {TEAM.map((m) => (
            <span
              key={m.name}
              className={`absolute -translate-x-1/2 -translate-y-[calc(100%+14px)] whitespace-nowrap rounded-[8px] border-[3px] border-ink px-3 py-1 text-[22px] font-black ${m.lead ? 'bg-sticker text-ink' : 'bg-ink text-sticker'}`}
              style={{ left: `${m.x}%`, top: `${m.y}%` }}
            >
              {m.name}
              <span aria-hidden className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-x-[9px] border-t-[11px] border-x-transparent border-t-ink" />
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Kicker>OUR TEAM</Kicker>
          {[...TEAM]
            .sort((a, b) => Number(Boolean(b.lead)) - Number(Boolean(a.lead)))
            .map((m) => (
              <Card key={m.name} tone={m.lead ? 'yellow' : 'white'} className="px-5 py-3.5">
                <p className="flex items-baseline gap-3">
                  <span className="text-[26px] font-black">{m.name}</span>
                  <span className="text-[17px] font-black text-cube">{m.role}</span>
                </p>
                <p className="mt-1 text-[16px] leading-snug">{m.work}</p>
                <span className="mt-2 inline-block rounded-[6px] bg-cube px-2 py-0.5 text-[13px] font-bold text-white">개발 · {m.tag}</span>
              </Card>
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
        <Kicker>WHAT IS OE TESTING</Kicker>
        <H2>
          운영평가는 <Mark>법에 따라 매년</Mark> 해야 하는 평가입니다
        </H2>
        <div className="mt-4 flex items-stretch gap-6 [&>span]:self-center">
          <Card className="flex-1 px-6 py-6">
            <Chip tone="blue">1 · 통제 항목</Chip>
            <p className="mt-4 text-[24px] font-black leading-snug">
              재무보고 위험을
              <br />
              막는 통제
            </p>
            <Sub className="mt-2 block text-[17px] leading-snug">
              예: 매출 인식 검토,
              <br />
              결산 조정 승인
            </Sub>
          </Card>
          <Arrow />
          <Card className="flex-1 px-6 py-6">
            <Chip tone="yellow">2 · 담당 현업</Chip>
            <p className="mt-4 text-[24px] font-black leading-snug">
              통제마다 담당자가
              <br />
              정해져 있음
            </p>
            <Sub className="mt-2 block text-[17px] leading-snug">
              Process owner가
              <br />
              증빙을 준비
            </Sub>
          </Card>
          <Arrow />
          <Card className="flex-1 px-6 py-6">
            <Chip tone="white">3 · SharePoint</Chip>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {['FIN.01', 'FIN.02', 'TAX.01'].map((f) => (
                <Folder key={f} label={f} />
              ))}
            </div>
            <Sub className="mt-2 block text-[17px] leading-snug">통제별 폴더에 증빙 업로드</Sub>
          </Card>
          <Arrow />
          <Card tone="blue" className="flex-1 px-6 py-6">
            <Chip tone="ink">4 · 평가자</Chip>
            <p className="mt-4 text-[24px] font-black leading-snug">
              증빙 확인 후
              <br />
              Pass&nbsp;/&nbsp;Fail
            </p>
            <p className="mt-2 text-[17px] leading-snug opacity-90">
              결과를
              <br />
              평가판 엑셀에 기록
            </p>
          </Card>
        </div>
        <Foot className="mt-6 text-[17px]">우리 팀이 관리하는 법인은 10곳 · 법인마다 통제별 증빙 폴더가 따로 있습니다</Foot>
      </div>
    ),
  },

  // 4. 문제
  {
    title: '문제',
    part: 'PROBLEM',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Kicker>THE PROBLEM</Kicker>
        <H2 size={56} className="!mb-4">
          증빙은 <Blue>조용히</Blue> 올라옵니다
        </H2>
        <div className="flex items-end gap-10">
          <div className="flex flex-1 flex-col">
            <Bubble who="현업" tone="yellow">
              (증빙 업로드 완료… 바쁘니까 연락은 생략)
            </Bubble>
            <Illust src="worker" alt="전화를 받으며 노트북으로 파일을 폴더에 올리는 현업 담당자" className="mt-3 h-[330px] self-center" />
          </div>
          <span aria-hidden className="mb-[150px] font-latin text-[56px] font-semibold leading-none">
            →
          </span>
          <div className="flex flex-1 flex-col">
            <Bubble who="평가자" tone="blue" right>
              어느 폴더가 바뀌었지? 하나씩 열어 봐야겠다…
            </Bubble>
            <Illust src="auditor-before" alt="쌓인 서류철 앞에서 물음표를 띄운 채 폴더를 하나씩 열어 보는 평가자" className="mt-3 h-[330px] self-center" />
          </div>
        </div>
        <ul className="mt-5 grid grid-cols-3 gap-4 text-[19px] leading-snug">
          {[
            ['📂', '폴더를 하나하나', '열어 새 파일 확인'],
            ['🕰', '무엇이 언제', '올라왔는지 기록 없음'],
            ['✉️', '안 낸 사람에게는', '리마인드를 직접 작성'],
          ].map(([i, b, t]) => (
            <li key={b} className="rounded-[14px] border-[3px] border-ink bg-white px-4 py-2.5">
              {i} <b>{b}</b> {t}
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
        <div className="min-w-0 flex-1">
          <Kicker>FIRST TRY</Kicker>
          <H2>
            처음엔 <Blue>Graph API</Blue>로 자동화하려 했습니다
          </H2>
          <Card className="px-7 py-6">
            <p className="text-[28px] font-black">정석: Microsoft Graph API</p>
            <p className="mt-2 text-[21px] leading-relaxed text-inkMuted">
              M365 표준 API지만, 쓰려면 앱을 등록하고
              <br />
              보안 부서의 별도 승인을 받아야 함
            </p>
          </Card>
          <div className="mt-5 grid grid-cols-3 gap-4">
            {['앱 등록', '보안 부서 심사', '잘 안 나는 승인'].map((wall, i) => (
              <Card key={wall} tone={i === 2 ? 'red' : 'ink'} className="px-4 py-5 text-center">
                <p className="text-[36px] leading-none">🧱</p>
                <p className="mt-2 text-[24px] font-black">{wall}</p>
              </Card>
            ))}
          </div>
          <Callout className="mt-6 text-[22px]">
            보안 부서 승인은 <b>신청해도 좀처럼 나지 않았습니다.</b>
            <br />
            권한을 새로 받지 않고 풀 방법이 필요했습니다.
          </Callout>
        </div>
        <Illust src="api-wall" alt="노트북을 들고 높은 벽돌 벽을 올려다보는 직장인. 벽돌 세 개가 노랗게 빛난다" className="h-[640px] shrink-0" />
      </div>
    ),
  },

  // 6. 전환점
  {
    title: '전환점',
    part: 'TURNING POINT',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Kicker>TURNING POINT</Kicker>
        <H2 className="!mb-3">
          수업에서 배운 <Mark>브라우저 확장</Mark>이 답이었습니다
        </H2>
        <div className="flex items-center gap-10">
          <Illust src="browser-idea" alt="브라우저 창 오른쪽 위에 노란 퍼즐 조각이 끼워지고 전구가 켜지는 그림" className="w-[500px] shrink-0" />
          <ol className="flex min-w-0 flex-1 flex-col gap-1">
            {[
              { icon: '🌐', t: 'Edge 브라우저', d: '이미 회사 계정으로 SharePoint에 로그인되어 있음', tone: 'white' as Tone },
              { icon: '🧩', t: 'CALLOS 확장', d: '그 로그인 상태 그대로 SharePoint에 질문', tone: 'yellow' as Tone },
              { icon: '📂', t: 'SharePoint', d: '내 계정이 볼 수 있는 폴더·파일만 응답', tone: 'blue' as Tone },
            ].map((s, i) => (
              <li key={s.t} className="flex flex-col items-center gap-1">
                <Card tone={s.tone} className="flex w-full items-center gap-5 px-6 py-3">
                  <span className="text-[40px] leading-none">{s.icon}</span>
                  <span>
                    <span className="block text-[26px] font-black">{s.t}</span>
                    <span className={`block text-[19px] leading-snug ${s.tone === 'blue' ? 'opacity-90' : 'text-inkMuted'}`}>{s.d}</span>
                  </span>
                </Card>
                {i < 2 && (
                  <span aria-hidden className="font-latin text-[24px] font-semibold leading-none">
                    ↓
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
        <Callout className="mt-4 text-[22px]">
          <b>&ldquo;내가 이미 볼 수 있는 걸, 대신 보게 하면 된다.&rdquo;</b> 앱 등록도 보안 부서 승인도 필요 없었습니다.
        </Callout>
      </div>
    ),
  },

  // 7. CALLOS가 하는 일 (+ HOW)
  {
    title: 'CALLOS가 하는 일',
    part: 'WHAT IT DOES',
    body: (
      <div className="flex h-full flex-col justify-center">
        <Kicker>WHAT CALLOS DOES</Kicker>
        <H2 className="!mb-5">CALLOS가 하는 일 4가지</H2>
        <div className="grid grid-cols-4 gap-6">
          {CALLOS_FEATURES.map((f) => {
            const look = FEATURE_LOOK[f.no];
            return (
              <div key={f.no} className="flex flex-col gap-4">
                <Card tone={look.tone} className="flex flex-col px-6 py-5">
                  <p className="flex items-center justify-between">
                    <span className="font-latin text-[22px] font-semibold">{f.no}</span>
                    <span className="text-[42px] leading-none">{look.icon}</span>
                  </p>
                  <p className="mt-4 text-[26px] font-black leading-tight">{f.title}</p>
                  <p className="mt-2 text-[18px] leading-[1.55]">
                    <Lines lines={f.desc} />
                  </p>
                </Card>
                <div className="rounded-[14px] border-[3px] border-dashed border-ink bg-white/70 px-5 py-3">
                  <p className="font-latin text-[14px] font-semibold tracking-[0.12em] text-cube">HOW</p>
                  <p className="mt-1 text-[17px] leading-[1.55] text-inkMuted">
                    <Lines lines={f.how} />
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ),
  },

  // 8. 시연
  {
    title: '시연',
    part: 'LIVE DEMO',
    body: (
      <div className="flex h-full items-center gap-14">
        <div className="w-[420px] shrink-0">
          <Kicker>LIVE DEMO · 3 MIN</Kicker>
          <h2 className="font-latin text-[120px] font-semibold leading-[1] tracking-[-0.03em]">
            Live
            <br />
            <span className="text-cube">Demo</span>
          </h2>
          <p className="mt-6 text-[24px] font-bold leading-snug">
            증빙 하나가 들어와서
            <br />
            평가가 끝나기까지
          </p>
        </div>
        <ol className="flex min-w-0 flex-1 flex-col gap-4">
          {DEMO.map((s, i) => (
            <li key={s.t}>
              <Card tone={i === 2 ? 'yellow' : 'white'} className="flex items-center gap-5 px-6 py-4">
                <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border-[3px] border-ink bg-cube font-latin text-[22px] font-semibold text-white">{i + 1}</span>
                <span className="w-[150px] shrink-0 text-[25px] font-black">{s.t}</span>
                <span className="text-[20px] leading-snug">{s.d}</span>
              </Card>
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
        <div className="mb-6 flex items-end justify-between gap-8">
          <div>
            <Kicker>DEMO VIDEO · 3:00</Kicker>
            <H2>처음 연결부터 보고 메일까지</H2>
          </div>
          <p className="pb-3 text-[20px] text-inkMuted">실제 CALLOS 화면 · 시연용 예시 데이터</p>
        </div>
        <div className="self-center overflow-hidden rounded-[18px] border-[3px] border-ink">
          <DemoVideo className="h-[560px] w-[996px]" />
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
        <Kicker>SECURITY BY DESIGN</Kicker>
        <H2>
          새 권한도, 새 서버도 <Mark>만들지 않았습니다</Mark>
        </H2>
        <div className="flex items-center gap-12">
          <Illust src="security" alt="파란 방패와 자물쇠가 노란 서류철을 지키는 그림" className="w-[430px] shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {[
              { icon: '🔑', t: '내 권한 그대로', d: ['로그인한 계정이 원래 볼 수 있는 파일만 읽습니다.', '권한이 없는 폴더는 "읽지 못한 항목"으로 표시합니다.'] },
              { icon: '🏠', t: 'SharePoint 밖으로 안 나가요', d: ['별도 서버가 없습니다.', '읽는 곳도, 고치는 곳도 회사 SharePoint 하나뿐입니다.'] },
              { icon: '🛡', t: '원본을 지키는 저장', d: ['엑셀은 바뀐 칸만 고치고, 그 사이 다른 사람이 저장했으면 먼저 확인합니다.', '메일은 초안만 만듭니다.'] },
            ].map((c, i) => (
              <Card key={c.t} tone={i === 1 ? 'blue' : 'white'} className="flex items-center gap-6 px-7 py-5">
                <span className="text-[52px] leading-none">{c.icon}</span>
                <span>
                  <span className="block text-[28px] font-black">{c.t}</span>
                  <span className={`mt-1 block text-[19px] leading-relaxed ${i === 1 ? 'opacity-90' : 'text-inkMuted'}`}>
                    <Lines lines={c.d} />
                  </span>
                </span>
              </Card>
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
        <Kicker>WHAT&apos;S NEXT</Kicker>
        <H2>
          지금은 <Blue>개념 증명</Blue>, 다음은 SharePoint를 쓰는 모든 회사로
        </H2>
        <div className="flex items-center gap-12">
          <div className="relative w-[540px] shrink-0">
            <Illust src="auditor-after" alt="정리된 서류철 앞에서 커피를 들고 체크리스트가 뜬 노트북을 보며 웃는 평가자" className="w-full" />
            <Chip tone="yellow" className="absolute left-2 top-0 rotate-[-4deg] text-[20px]">
              CALLOS 이후
            </Chip>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {[
              { k: 'NOW', t: '우리 회사 환경에 맞춤', d: '법인 10곳의 운영평가에 실제로 적용', tone: 'yellow' as Tone },
              { k: 'NEXT', t: '설정만 바꿔 다른 회사로', d: '통제 번호 체계 · 평가판 양식을 설정으로 분리', tone: 'white' as Tone },
              { k: 'VISION', t: '보안에 저촉 없는 현업 자동화', d: '앱 등록 없이, 각자의 권한 안에서 돌아가는 도구', tone: 'blue' as Tone },
            ].map((s) => (
              <Card key={s.k} tone={s.tone} className="flex items-center gap-5 px-6 py-4">
                <Chip tone={s.tone === 'blue' ? 'white' : 'ink'} className="w-[92px] shrink-0 justify-center">
                  {s.k}
                </Chip>
                <span>
                  <span className="block text-[25px] font-black leading-tight">{s.t}</span>
                  <span className={`mt-1 block text-[18px] leading-snug ${s.tone === 'blue' ? 'opacity-90' : 'text-inkMuted'}`}>{s.d}</span>
                </span>
              </Card>
            ))}
            <p className="mt-4 text-right text-[52px] font-black tracking-[-0.02em]">
              감사합니다 <span className="font-latin font-semibold text-cube">Q&amp;A</span>
            </p>
          </div>
        </div>
      </div>
    ),
  },
];
