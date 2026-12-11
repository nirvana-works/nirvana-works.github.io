import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { CALLOS_DECK } from '@/components/community/lecture/callosDeck';
import { Art, CALLOS_COMMUTE_SLIDES, GuideSized, Sticker, Tag, Title, Yel } from '@/components/community/lecture/callosDeckCommute';
import { COMMUTE as K, commuteAsset, commuteFonts } from '@/components/community/lecture/commuteTheme';
import { SlideCanvas } from '@/components/community/lecture/SlideCanvas';

export const metadata = { title: '시안 02 · 출근길 스티커 · Hoegilab' };

const HEAD: CSSProperties = { fontFamily: 'var(--font-commute-head)' };
const LATIN: CSSProperties = { fontFamily: 'var(--font-commute-latin)' };

const COLORS = [
  { name: 'Night', ko: '밤 승강장', hex: K.night, use: '바탕. 사진 위를 덮는 어둠' },
  { name: 'Ink', ko: '먹선', hex: K.ink, use: '모든 테두리·글자 그림자' },
  { name: 'Cream', ko: '크림', hex: K.cream, use: '스티커 판·본문 글자' },
  { name: 'Yellow', ko: '열차 노랑', hex: K.yellow, use: '강조어·꼬리표·지난 역' },
  { name: 'Amber', ko: '호박', hex: K.amber, use: '노랑 위 보조 강조' },
  { name: 'Red', ko: '방송 빨강', hex: K.red, use: '안내 방송 점 하나만' },
];

const RULES = [
  ['사진이 무대', '흐린 지하철 사진을 어둡게 깔고, 그 위에 스티커를 붙인다. 바탕에 무늬를 따로 그리지 않는다.'],
  ['스티커는 다이컷', '먹선 3px + 흰 테두리 9px + 깊은 그림자. 판은 살짝(±1~2°) 기울인다.'],
  ['노랑은 한 장에 한두 군데', '제목의 핵심어, 꼬리표, 진행 표시에만. 넓은 면을 노랑으로 칠하지 않는다.'],
  ['그림은 흑백 선화', '사람·물건은 흑백 선 그림 스티커로. 색은 판과 글자가 맡는다.'],
  ['해설은 안내 방송', '설명은 확성기 + ANNOUNCEMENT 쪽지 한 장. 한 장에 하나만.'],
  ['진행은 노선도', '아래쪽 노선도에서 지난 역은 노랑, 지금 역은 큰 원. 직장인이 다음 역으로 달려간다.'],
];

function Section({ no, title, en, children }: { no: string; title: string; en: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col">
        <Tag>
          {no} · {en}
        </Tag>
        <Title size={40}>{title}</Title>
      </div>
      {children}
    </section>
  );
}

// 노선도 진행 표시 견본 (발표 화면 아래 줄과 같은 모양)
function LineMap({ index, total }: { index: number; total: number }) {
  return (
    <div className="relative flex items-center justify-between">
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-white/25" />
      <span aria-hidden className="absolute left-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full" style={{ width: `${(index / (total - 1)) * 100}%`, background: K.yellow }} />
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className="relative rounded-full"
          style={{
            width: i === index ? 26 : 14,
            height: i === index ? 26 : 14,
            background: i <= index ? K.yellow : K.cream,
            border: `3px solid ${K.ink}`,
            boxShadow: i === index ? '0 0 0 4px #fff' : undefined,
          }}
        />
      ))}
    </div>
  );
}

// 디자인 시안 02 견본: CALLOS 발표 C안에서 꺼낸 스타일. 맨 위는 표지 한 장, 아래는 색·글꼴·부품·규칙
export default function CommuteSpecimen() {
  const cover = CALLOS_COMMUTE_SLIDES[0];
  return (
    <div className={`${commuteFonts} relative min-h-screen overflow-hidden`} style={{ background: K.night, color: K.cream, fontFamily: 'var(--font-commute-body), "Apple SD Gothic Neo", system-ui, sans-serif' }}>
      <div aria-hidden className="fixed inset-[-20px]" style={{ background: `url(${commuteAsset('bg-train')}) center/cover no-repeat`, filter: 'blur(8px) brightness(0.3) saturate(1.1)' }} />
      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-16 px-5 py-8 sm:px-10 sm:py-12">
        {/* 표지 */}
        <header className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col">
              <Tag>DESIGN DRAFT 02</Tag>
              <Title size={52}>
                출근길 <Yel>스티커</Yel>
              </Title>
              <p className="mt-3 text-[16px] font-medium opacity-80">흐르는 노란 지하철 사진 위에 흑백 선화 스티커를 붙인다 · CALLOS 발표 C안에서 꺼냄</p>
            </div>
          </div>
          <div className="overflow-hidden rounded-[14px]" style={{ border: `3px solid ${K.ink}`, boxShadow: '0 0 0 6px #fff, 0 20px 36px rgba(0,0,0,.5)' }}>
            <SlideCanvas theme="commute" index={0} total={CALLOS_COMMUTE_SLIDES.length} deckTitle={CALLOS_DECK.title}>
              {cover.body}
            </SlideCanvas>
          </div>
        </header>

        <Section no="01" en="COLOR" title="색">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
            {COLORS.map((c) => (
              <Sticker key={c.hex} className="overflow-hidden">
                <div className="h-[84px] rounded-t-[17px]" style={{ background: c.hex, borderBottom: `3px solid ${K.ink}` }} />
                <div className="px-4 pb-4 pt-3">
                  <p className="text-[18px] font-black">{c.ko}</p>
                  <p className="text-[13px] tracking-[0.06em]" style={LATIN}>
                    {c.name.toUpperCase()} · {c.hex}
                  </p>
                  <p className="mt-1 text-[13px] leading-snug opacity-75">{c.use}</p>
                </div>
              </Sticker>
            ))}
          </div>
        </Section>

        <Section no="02" en="TYPE" title="글꼴">
          <div className="flex flex-col gap-6">
            <Sticker tone="ink" className="px-7 py-6">
              <p className="text-[13px] tracking-[0.1em] opacity-70" style={LATIN}>HEADLINE · BLACK HAN SANS</p>
              <p className="mt-2 text-[44px] leading-[1.15]" style={{ ...HEAD, color: K.cream, textShadow: `0 5px 0 #000` }}>
                말없이 올라오는 <span style={{ color: K.yellow }}>증빙</span>을 찾아요
              </p>
            </Sticker>
            <div className="grid gap-6 sm:grid-cols-2">
              <Sticker className="px-7 py-6">
                <p className="text-[13px] tracking-[0.1em] opacity-70" style={LATIN}>LATIN · ARCHIVO BLACK</p>
                <p className="mt-2 text-[40px] leading-none" style={LATIN}>
                  CALLOS 09 / 11
                </p>
              </Sticker>
              <Sticker className="px-7 py-6">
                <p className="text-[13px] tracking-[0.1em] opacity-70" style={LATIN}>BODY · NOTO SANS KR</p>
                <p className="mt-2 text-[18px] font-medium leading-[1.6]">본문은 굵기 500~700. 짧은 줄로 끊고, 한 판에 세 줄을 넘기지 않아요.</p>
              </Sticker>
            </div>
          </div>
        </Section>

        <Section no="03" en="PARTS" title="부품">
          <div className="grid gap-x-8 gap-y-12 lg:grid-cols-2">
            <Part name="다이컷 스티커 판" note="크림 · 노랑 · 먹 세 가지 판">
              <div className="flex flex-wrap items-center gap-6 py-3">
                <Sticker tilt={-1.5} className="px-6 py-4 text-[20px] font-black">
                  크림 판
                </Sticker>
                <Sticker tone="yellow" tilt={1} className="px-6 py-4 text-[20px] font-black">
                  노랑 판
                </Sticker>
                <Sticker tone="ink" tilt={-0.5} className="px-6 py-4 text-[20px] font-black">
                  먹 판
                </Sticker>
              </div>
            </Part>
            <Part name="꼬리표" note="장 머리말. 영문 대문자, 살짝 기울임">
              <div className="flex flex-wrap gap-5 py-3">
                <Tag>PROBLEM</Tag>
                <Tag>LIVE DEMO</Tag>
                <Tag>DEMO VIDEO · 3:00</Tag>
              </div>
            </Part>
            <Part name="안내 방송" note="확성기 배지 + 쪽지. 장마다 해설 한 마디">
              <div className="py-3">
                <GuideSized say={<>다음 역은 증빙 수취,<br />내리실 문은 오른쪽입니다.</>} />
              </div>
            </Part>
            <Part name="노선도 진행 표시" note="지난 역 노랑, 지금 역 큰 원">
              <div className="py-6">
                <LineMap index={4} total={11} />
              </div>
            </Part>
            <Part name="흑백 선화 스티커" note="사람·물건은 흑백 선 그림으로">
              <div className="flex items-end gap-6 py-3">
                <Art src="worker" alt="출근하는 직장인" className="h-[170px] w-auto" tilt={-2} />
                <Art src="runner" alt="달리는 직장인" className="h-[130px] w-auto" />
                <Art src="security" alt="보안" className="h-[150px] w-auto" tilt={2} />
              </div>
            </Part>
            <Part name="강조어" note="제목 안의 핵심어만 노랑">
              <div className="py-1">
                <Title size={40}>
                  앱 등록도 <Yel>승인</Yel>도
                  <br />
                  필요 없었습니다
                </Title>
              </div>
            </Part>
          </div>
        </Section>

        <Section no="04" en="RULES" title="규칙">
          <ol className="grid gap-5 sm:grid-cols-2">
            {RULES.map(([t, d], i) => (
              <li key={t}>
                <Sticker className="flex h-full gap-4 px-5 py-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[15px]" style={{ ...LATIN, background: K.yellow, border: `3px solid ${K.ink}` }}>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-[17px] font-black">{t}</span>
                    <span className="mt-1 block text-[14px] leading-snug opacity-80">{d}</span>
                  </span>
                </Sticker>
              </li>
            ))}
          </ol>
        </Section>

        <Link
          href="/present/callos/commute#1"
          className="flex items-center justify-between gap-4 rounded-[18px] px-6 py-5 transition-transform hover:-translate-y-0.5"
          style={{ background: K.yellow, color: K.ink, border: `3px solid ${K.ink}`, boxShadow: '0 0 0 6px #fff, 0 14px 24px rgba(0,0,0,.45)' }}
        >
          <span>
            <span className="block text-[12px] tracking-[0.12em]" style={LATIN}>
              SEE IT IN USE
            </span>
            <span className="text-[26px] leading-tight" style={HEAD}>
              이 시안으로 만든 CALLOS 발표 보기
            </span>
          </span>
          <span aria-hidden className="text-[34px] leading-none" style={LATIN}>
            →
          </span>
        </Link>
        <p className="pb-6 text-center text-[13px] font-bold">
          <Link href="/portfolio/designs" className="underline underline-offset-4">
            ‹ 디자인 시안 보관함
          </Link>
        </p>
      </div>
    </div>
  );
}

function Part({ name, note, children }: { name: string; note: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-baseline gap-3">
        <span className="text-[19px] font-black">{name}</span>
        <span className="text-[13px] opacity-70">{note}</span>
      </p>
      <div className="rounded-[14px] border-2 border-dashed border-white/25 px-6 py-4">{children}</div>
    </div>
  );
}
