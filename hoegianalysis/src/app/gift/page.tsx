import type { Metadata } from 'next';
import GiftHost from '@/components/gift/GiftHost';

export const metadata: Metadata = { title: '산타의 선물 배달', robots: { index: false, follow: false } };

// 큰 화면(진행자)용. 폰은 QR로 /gift/<코드> 에 들어온다
export default function Page() {
  return <GiftHost />;
}
