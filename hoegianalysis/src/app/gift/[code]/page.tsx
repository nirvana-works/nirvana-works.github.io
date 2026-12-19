import type { Metadata, Viewport } from 'next';
import GiftPhone from '@/components/gift/GiftPhone';

export const metadata: Metadata = { title: '산타의 선물 배달', robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: '#ece1c8', maximumScale: 1, userScalable: false };

export default function Page({ params }: { params: { code: string } }) {
  return <GiftPhone code={params.code.toUpperCase()} />;
}
