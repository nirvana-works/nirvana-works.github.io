import { Gowun_Batang } from 'next/font/google';
import { BookReader } from '@/components/community/book/BookReader';
import { WASHINGTON_NOTES, WASHINGTON_SECTIONS } from '@/components/community/currency/washington';
import { CURRENCY_SERIES, nextEpisode } from '@/components/community/currencySeries';
import CurrencySeriesPage from '../page';

const book = Gowun_Batang({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-book' });

export const metadata = { title: `2장 조지 워싱턴 · ${CURRENCY_SERIES.title}` };

// 연재 2장: 조지 워싱턴 (1달러)
export default function CurrencyWashingtonPage() {
  return (
    <div className={book.variable}>
      <CurrencySeriesPage />
      <BookReader
        series={CURRENCY_SERIES.title}
        title="2장 조지 워싱턴"
        heading="조지 워싱턴"
        subtitle="2장 · 1달러의 얼굴은 왜 권력을 내려놓았을까"
        sections={WASHINGTON_SECTIONS}
        notes={WASHINGTON_NOTES}
        closeHref={CURRENCY_SERIES.href}
        next={nextEpisode('washington')}
      />
    </div>
  );
}
