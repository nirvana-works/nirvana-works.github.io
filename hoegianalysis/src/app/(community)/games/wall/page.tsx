import { Nanum_Pen_Script } from 'next/font/google';
import { WallBoard } from '@/components/community/wall/WallBoard';
import { isAdmin } from '@/lib/adminAuth';
import { listWallPosts } from '@/lib/wallPosts';

// 벽 낙서 글씨 (매직·분필 손글씨)
const pen = Nanum_Pen_Script({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pen',
  adjustFontFallback: false, // 이 글꼴은 Next에 대체 글꼴 보정값이 없다
});

export const metadata = { title: '낙서 벽' };
export const dynamic = 'force-dynamic';

export default async function WallPage() {
  const posts = await listWallPosts();

  return (
    <div className={`${pen.variable} flex flex-col gap-4`}>
      <header>
        <h1 className="text-[28px] font-black leading-tight">낙서 벽</h1>
        <p className="text-[14px] text-inkMuted">아무 말 한 줄. 140자 넘으면 반려</p>
      </header>
      <WallBoard initialPosts={posts} canDelete={isAdmin()} />
    </div>
  );
}
