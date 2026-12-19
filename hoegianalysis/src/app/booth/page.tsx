import type { Metadata, Viewport } from 'next';
import { Alfa_Slab_One, Cormorant_Garamond, Gowun_Batang, IBM_Plex_Mono, Nanum_Pen_Script, Oswald } from 'next/font/google';
import PhotoBooth from '@/components/booth/PhotoBooth';
import './booth.css';

// 네컷부스: 아이패드로 네컷 사진을 찍고 QR로 폰에 보낸다. 홈 화면에 추가해서 앱처럼 쓴다.
// 머그샷 시안 느낌: 키 눈금 숫자는 좁고 굵은 글씨(Oswald), 팻말 죄목은 분필 손글씨(나눔손글씨 펜), 이름은 명조
const serif = Gowun_Batang({ weight: ['400', '700'], subsets: ['latin'], variable: '--bt-serif' });
const mono = IBM_Plex_Mono({ weight: ['500', '600'], subsets: ['latin'], variable: '--bt-mono' });
const cond = Oswald({ weight: ['500', '700'], subsets: ['latin'], variable: '--bt-cond' });
const hand = Nanum_Pen_Script({ weight: '400', subsets: ['latin'], variable: '--bt-hand' });
const slab = Alfa_Slab_One({ weight: '400', subsets: ['latin'], variable: '--bt-slab' });
const classic = Cormorant_Garamond({ weight: ['500', '600'], style: ['normal', 'italic'], subsets: ['latin'], variable: '--bt-classic' });

export const metadata: Metadata = {
  title: '네컷부스',
  manifest: '/booth/manifest.webmanifest',
  appleWebApp: { capable: true, title: '네컷부스', statusBarStyle: 'black-translucent' },
  icons: { apple: [{ url: '/booth/apple-touch-icon.png', sizes: '180x180' }] },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#ede4d3',
  viewportFit: 'cover',
  maximumScale: 1,
  userScalable: false,
};

export default function BoothPage() {
  return (
    <div className={`${serif.variable} ${mono.variable} ${cond.variable} ${hand.variable} ${classic.variable} ${slab.variable}`}>
      <PhotoBooth />
    </div>
  );
}
