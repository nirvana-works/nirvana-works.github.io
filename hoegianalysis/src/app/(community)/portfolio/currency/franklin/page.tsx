import { Gowun_Batang } from 'next/font/google';
import { BookReader } from '@/components/community/book/BookReader';
import { FRANKLIN_CREDITS, FRANKLIN_NOTES, FRANKLIN_SECTIONS } from '@/components/community/currency/franklin';
import { CURRENCY_SERIES, nextEpisode } from '@/components/community/currencySeries';
import CurrencySeriesPage from '../page';

const book = Gowun_Batang({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-book' });

export const metadata = { title: `1장 벤저민 프랭클린 · ${CURRENCY_SERIES.title}` };

// 연재 1장: 벤저민 프랭클린 (100달러)
export default function CurrencyFranklinPage() {
  return (
    <div className={book.variable}>
      <CurrencySeriesPage />
      <BookReader
        series={CURRENCY_SERIES.title}
        title="1장 벤저민 프랭클린"
        heading="벤저민 프랭클린"
        subtitle="1장 · 100달러의 얼굴은 왜 대통령이 아닐까"
        sections={FRANKLIN_SECTIONS}
        notes={FRANKLIN_NOTES}
        credits={FRANKLIN_CREDITS}
        closeHref={CURRENCY_SERIES.href}
        next={nextEpisode('franklin')}
      />
    </div>
  );
}
