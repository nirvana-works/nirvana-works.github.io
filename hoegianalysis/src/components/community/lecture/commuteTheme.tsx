// CALLOS 발표 C안 테마 「출근길」: 흐르는 노란 지하철 사진 위에 흑백 선화 스티커를 붙인 시안(김진현 작) 스타일.
// 회기랩 디자인 요소를 쓰지 않는다. 진행 표시는 지하철 노선도.
import { Archivo_Black, Black_Han_Sans, Noto_Sans_KR } from 'next/font/google';

const head = Black_Han_Sans({ weight: '400', subsets: ['latin'], variable: '--font-commute-head' });
const latin = Archivo_Black({ weight: '400', subsets: ['latin'], variable: '--font-commute-latin' });
const body = Noto_Sans_KR({ weight: ['400', '500', '700', '900'], subsets: ['latin'], variable: '--font-commute-body' });
export const commuteFonts = `${head.variable} ${latin.variable} ${body.variable}`;

export const COMMUTE = {
  ink: '#161616',
  cream: '#F7F3EA',
  yellow: '#F2C230',
  amber: '#D9A21B',
  night: '#1A1610',
  red: '#D2553A',
};

export const commuteAsset = (name: string) => `/hoegilab/callos/commute/${name}.webp`;

export const COMMUTE_SLIDE_STYLE: React.CSSProperties = {
  background: COMMUTE.night,
  color: COMMUTE.cream,
  fontFamily: 'var(--font-commute-body), "Apple SD Gothic Neo", system-ui, sans-serif',
};

// 바탕: 흐린 지하철 사진을 어둡게 깔고, 위에 CALLOS 스티커·노선 번호·노선도 진행 표시
export function CommuteChrome({ index, total, deckTitle }: { index: number; total: number; deckTitle: string }) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-[-20px]"
        style={{ background: `url(${commuteAsset('bg-train')}) center/cover no-repeat`, filter: 'blur(6px) brightness(0.42) saturate(1.1)' }}
      />
      <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,.45) 100%)' }} />

      <div className="absolute left-[96px] top-[34px] z-20 -rotate-[2deg]">
        <span
          className="inline-block rounded-[10px] px-4 py-1.5 text-[24px] leading-none tracking-[0.02em]"
          style={{ background: COMMUTE.cream, color: COMMUTE.ink, border: `3px solid ${COMMUTE.ink}`, boxShadow: `0 0 0 6px #fff, 0 8px 16px rgba(0,0,0,.4)`, fontFamily: 'var(--font-commute-latin)' }}
        >
          CALLOS
        </span>
      </div>

      {/* 노선 번호판처럼: 노란 원 + 장 번호 */}
      <div className="absolute right-[96px] top-[30px] z-20 flex items-center gap-3">
        <span className="text-[16px] font-bold tracking-[0.12em] opacity-80" style={{ fontFamily: 'var(--font-commute-latin)' }}>
          STATION
        </span>
        <span
          className="grid h-[56px] w-[56px] place-items-center rounded-full text-[22px]"
          style={{ background: COMMUTE.yellow, color: COMMUTE.ink, border: `3px solid ${COMMUTE.ink}`, boxShadow: '0 0 0 5px #fff', fontFamily: 'var(--font-commute-latin)' }}
        >
          {pad(index + 1)}
        </span>
      </div>

      {/* 아래: 노선도 (지난 역은 노랑, 지금 역은 큰 원) */}
      <div className="absolute inset-x-[96px] bottom-[28px] z-20 flex items-center gap-8">
        <p className="w-[420px] shrink-0 truncate text-[14px] font-medium opacity-75">{deckTitle}</p>
        <div className="relative flex flex-1 items-center justify-between">
          <span aria-hidden className="absolute inset-x-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-white/25" />
          <span aria-hidden className="absolute left-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full" style={{ width: `${(index / (total - 1)) * 100}%`, background: COMMUTE.yellow }} />
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className="relative rounded-full"
              style={{
                width: i === index ? 26 : 14,
                height: i === index ? 26 : 14,
                background: i <= index ? COMMUTE.yellow : COMMUTE.cream,
                border: `3px solid ${COMMUTE.ink}`,
                boxShadow: i === index ? '0 0 0 4px #fff' : undefined,
              }}
            />
          ))}
        </div>
        <span className="shrink-0 text-[16px]" style={{ fontFamily: 'var(--font-commute-latin)' }}>
          {pad(index + 1)} / {pad(total)}
        </span>
      </div>
    </>
  );
}
