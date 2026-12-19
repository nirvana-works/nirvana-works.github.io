import type { Metadata } from 'next';
import { Gowun_Batang, IBM_Plex_Mono, Nanum_Pen_Script } from 'next/font/google';
import { BOOTH_PHOTO_ID, boothPhotoExists } from '@/lib/boothPhotos';

export const dynamic = 'force-dynamic';

const serif = Gowun_Batang({ weight: ['700'], subsets: ['latin'], variable: '--bt-serif' });
const mono = IBM_Plex_Mono({ weight: ['500'], subsets: ['latin'], variable: '--bt-mono' });
const hand = Nanum_Pen_Script({ weight: '400', subsets: ['latin'] });

export const metadata: Metadata = {
  title: '네컷 사진 찾아가기',
  robots: { index: false, follow: false },
};

// 네컷부스 QR이 여는 페이지: 폰에서 사진을 보고 저장한다. 부스와 같은 크림색·진초록·주황
export default async function BoothPhotoPage({ params }: { params: { id: string } }) {
  const ok = BOOTH_PHOTO_ID.test(params.id) && (await boothPhotoExists(params.id));
  const src = `/api/booth/photos/${params.id}`;

  return (
    <main className={`${serif.variable} ${mono.variable} flex min-h-screen flex-col items-center gap-5 bg-[#ede4d3] px-5 py-8 text-[#2b302c]`}>
      <header className="flex w-full max-w-sm -rotate-1 items-baseline justify-between bg-[#2e4a3b] px-4 pb-2 pt-1 text-[#f1ede4] shadow-md">
        <h1 className={`${hand.className} text-[38px] leading-none`}>네컷부스</h1>
        <p className={`${serif.className} text-[13px] text-[#f2b21e]`}>사건 기록 찾아가기</p>
      </header>
      {ok ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="네컷 사진" className="w-full max-w-sm rounded-md shadow-[0_16px_36px_rgba(31,42,36,0.22)]" />
          <p className="text-center text-[15px] leading-relaxed">
            사진을 <b>길게 눌러</b> ‘사진 앱에 저장’을 누르세요.
          </p>
          <a href={`${src}?dl=1`} className="w-full max-w-sm bg-[#e3682b] py-4 text-center text-lg font-extrabold text-[#f1ede4] shadow-[0_4px_0_#a84a1c]">
            파일로 내려받기
          </a>
          <p className="text-[12px] text-[#7a7466]">사진은 찍은 지 24시간 뒤에 지워져요</p>
        </>
      ) : (
        <p className="mt-20 text-center leading-relaxed text-[#6f7a72]">
          사진을 찾을 수 없어요.
          <br />
          24시간이 지나 지워졌을 수 있어요.
        </p>
      )}
    </main>
  );
}
