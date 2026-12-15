import Link from 'next/link';
import { COMPANIES, PERIODS, TIMELINE_ASOF } from '@/components/community/aiTimeline';

export const metadata = { title: '2026 AI 모델 진화 타임라인' };

const GRID = 'sm:grid-cols-[124px_repeat(5,minmax(0,1fr))]';

export default function AiTimelinePage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <Link href="/" className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-bold">
          <span aria-hidden>‹</span> Hoegilab
        </Link>
        <p className="font-latin text-[12px] font-semibold tracking-[0.2em] text-seal">AI MODEL TIMELINE</p>
        <h1 className="mt-1 text-[32px] font-black leading-tight">2026 AI 모델 진화 타임라인</h1>
        <p className="mt-1 text-[14px] leading-snug text-inkMuted">OpenAI, Google, Anthropic의 핵심 업데이트 · {TIMELINE_ASOF}</p>
        <div className="mt-4 flex items-center gap-2 border-t-2 border-ink pt-3 text-[13px] font-bold">
          <span className="rounded-full border-2 border-ink bg-white px-3 py-0.5">상반기</span>
          <span aria-hidden className="h-[3px] flex-1 bg-ink" />
          <span aria-hidden className="-ml-2 text-[16px] leading-none">▶</span>
          <span className="rounded-full border-2 border-ink bg-sticker px-3 py-0.5">하반기 · 지금</span>
        </div>
      </header>

      {/* 5칸이라 본문 폭을 벗어나 화면 폭(최대 1100px)을 쓴다 */}
      <section aria-label="회사별 시기별 업데이트" className="relative left-1/2 flex w-[min(calc(100vw-32px),1100px)] -translate-x-1/2 flex-col gap-5 sm:gap-3">
        {/* 큰 화면: 시기 머리줄 */}
        <div aria-hidden className={`hidden gap-2 sm:grid ${GRID}`}>
          <span />
          {PERIODS.map((p, i) => (
            <div key={p.when} className={`border-b-[4px] pb-1 ${i === PERIODS.length - 1 ? 'border-sticker' : 'border-cube'}`}>
              <p className="font-latin text-[15px] font-semibold leading-tight">{p.when}</p>
              <p className="text-[11px] font-bold leading-tight text-inkMuted">{p.theme}</p>
            </div>
          ))}
        </div>

        {COMPANIES.map((c) => (
          <article key={c.name} className={`grid grid-cols-2 gap-2 ${GRID}`}>
            {/* 회사 칸 */}
            <header
              className="col-span-2 flex flex-col justify-center rounded-[12px] border-2 border-ink px-3 py-2.5 shadow-[0_3px_0_#000] sm:col-span-1"
              style={{ backgroundColor: c.tint, borderLeft: `8px solid ${c.color}` }}
            >
              <h2 className="text-[19px] font-black leading-tight sm:text-[18px]" style={{ color: c.color }}>
                {c.name}
              </h2>
              <p className="font-latin text-[12px] font-semibold text-inkMuted">({c.product})</p>
              <p className="mt-1.5 border-t border-ink/25 pt-1.5 text-[12px] leading-snug">
                <span className="font-black">평가 </span>
                {c.review}
              </p>
            </header>

            {/* 시기별 칸 */}
            {c.stages.map((s, i) => {
              const now = i === PERIODS.length - 1;
              return (
                <div
                  key={s.name}
                  className={`relative flex flex-col gap-1 rounded-[12px] border-2 border-ink p-3 shadow-[0_3px_0_#000] ${now ? 'bg-sticker' : 'bg-white'}`}
                >
                  {/* 작은 화면에서만 시기를 칸 안에 적는다 */}
                  <p className="font-latin text-[11px] font-semibold leading-tight text-inkMuted sm:hidden">
                    {PERIODS[i].when} · {PERIODS[i].theme}
                  </p>
                  <h3 className="text-[16px] font-black leading-tight">{s.name}</h3>
                  <p className="text-[13px] leading-snug">{s.note}</p>
                  {now && <span className="absolute -right-1.5 -top-2.5 rotate-6 rounded-full border-2 border-ink bg-seal px-2 py-0.5 font-latin text-[10px] font-semibold text-white">NOW</span>}
                </div>
              );
            })}
          </article>
        ))}
      </section>

      <p className="text-[12px] text-inkMuted">
        <a href="https://nirvana-works.github.io/Todomanager/" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">
          📋 Todo Manager ↗
        </a>
      </p>
    </div>
  );
}
