import { BouquetMaker } from '@/components/bouquet/BouquetMaker';

export const metadata = { title: '꽃다발 편지' };

export default function Page() {
  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-[28px] font-black leading-tight">꽃다발 편지</h1>
        <p className="text-[14px] text-inkMuted">글자로 피운 꽃다발에 마음을 담아 QR로 보내요.</p>
      </header>
      <BouquetMaker />
    </div>
  );
}
