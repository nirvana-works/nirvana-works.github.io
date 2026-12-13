import Link from 'next/link';
import { ListenPlayer } from '@/components/community/lecture/ListenPlayer';

export const metadata = { title: 'BAF504 투자분석 기말 대비' };

export default function Baf504Page() {
  return (
    <div className="flex flex-col gap-5">
      <header>
        <Link href="/portal" className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-bold">
          <span aria-hidden>‹</span> 학사포탈
        </Link>
        <p className="font-latin text-[12px] font-semibold tracking-[0.2em] text-seal">BAF504 · FINAL REVIEW</p>
        <h1 className="mt-1 text-[30px] font-black leading-tight sm:text-[32px]">투자분석 기말 대비</h1>
        <p className="mt-1 text-[14px] leading-snug text-inkMuted">틀어 놓고 듣는 강의 · 4~7강 · HW2 풀이 · 챕터별 자동 이어 듣기</p>
        <div className="mt-4 border-t-2 border-ink" />
      </header>
      {/* 화면이 넓으면 본문 폭(2xl)보다 크게 펼친다 */}
      <div className="relative left-1/2 w-[min(calc(100vw-2rem),1100px)] -translate-x-1/2">
        <ListenPlayer />
      </div>
    </div>
  );
}
