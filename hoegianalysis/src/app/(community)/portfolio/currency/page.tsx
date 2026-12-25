import Link from 'next/link';
import { SubHeader } from '@/components/community/SubHeader';
import { CURRENCY_SERIES } from '@/components/community/currencySeries';

export const metadata = { title: CURRENCY_SERIES.title };

// 연재 목록: 올린 글을 순서대로 보여준다
export default function CurrencySeriesPage() {
  return (
    <div className="flex flex-col gap-6">
      <SubHeader title={CURRENCY_SERIES.title} blurb={CURRENCY_SERIES.subtitle} backHref="/portfolio" backLabel="포트폴리오" />
      <ol className="flex flex-col gap-4">
        {CURRENCY_SERIES.episodes.map((e) => (
          <li key={e.slug}>
            <Link
              href={`${CURRENCY_SERIES.href}/${e.slug}`}
              className="group flex items-center gap-4 rounded-[14px] border-2 border-ink bg-white p-4 shadow-[0_4px_0_#000] transition-transform hover:bg-[#FFF6D6] active:translate-y-[2px] active:shadow-[0_2px_0_#000]"
            >
              <div className="min-w-0 flex-1">
                <h2 className="text-[19px] font-black leading-tight">{e.title}</h2>
                <p className="mt-1 text-[13px] text-inkMuted">{e.date}</p>
              </div>
              <span aria-hidden className="text-[26px] font-black leading-none transition-transform group-hover:translate-x-1">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
