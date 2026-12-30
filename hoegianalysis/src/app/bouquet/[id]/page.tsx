import type { Metadata, Viewport } from 'next';
import { Gowun_Batang } from 'next/font/google';
import { headers } from 'next/headers';
import { BouquetOpen } from '@/components/bouquet/BouquetOpen';
import { getBouquet } from '@/lib/bouquets';

export const dynamic = 'force-dynamic';

const serif = Gowun_Batang({ weight: ['400', '700'], subsets: ['latin'] });

export const viewport: Viewport = { themeColor: '#000000' };

// 카톡 미리보기에는 이름이나 편지 내용을 넣지 않는다
export function generateMetadata(): Metadata {
  const h = headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? 'http';
  const title = '꽃다발이 도착했어요';
  const description = '눌러서 꽃다발과 편지를 받아 보세요';
  return {
    metadataBase: new URL(`${proto}://${host}`),
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, images: [{ url: '/bouquet/og.jpg', width: 1200, height: 630 }] },
  };
}

// 꽃다발 편지 QR이 여는 페이지. 받는 사람은 회원이 아니어도 볼 수 있다
export default async function Page({ params }: { params: { id: string } }) {
  const letter = await getBouquet(params.id);
  return (
    <main className={`${serif.className} fixed inset-0 break-keep bg-black text-[#f6e9ec]`}>
      {letter ? (
        <BouquetOpen letter={letter} />
      ) : (
        <p className="flex h-full items-center justify-center px-6 text-center text-[18px] leading-relaxed">
          꽃다발을 찾을 수 없어요.
          <br />
          주소가 맞는지 확인해 주세요.
        </p>
      )}
    </main>
  );
}
