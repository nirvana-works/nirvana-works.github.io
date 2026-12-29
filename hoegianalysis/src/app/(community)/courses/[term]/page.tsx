import { Nanum_Pen_Script } from 'next/font/google';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdmin } from '@/lib/adminAuth';
import { CourseBoard } from '@/components/community/courses/CourseBoard';
import { termOf } from '@/lib/courses/terms';

// 해외현장연수 깃발에 쓰는 손글씨
const pen = Nanum_Pen_Script({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pen',
  adjustFontFallback: false, // 이 글꼴은 Next에 대체 글꼴 보정값이 없다
});

export function generateMetadata({ params }: { params: { term: string } }) {
  return { title: termOf(params.term)?.name ?? '개설과목 정보' };
}

export default function TermCoursesPage({ params }: { params: { term: string } }) {
  const term = termOf(params.term);
  if (!term) notFound();
  return (
    <div className={`${pen.variable} flex flex-col gap-6`}>
      <header className="relative">
        <Link href="/courses" className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-bold">
          <span aria-hidden>‹</span> 개설과목 정보
        </Link>
        <p className="font-latin text-[12px] font-semibold tracking-[0.2em] text-seal">{term.en.toUpperCase()} · COURSES</p>
        <h1 className="mt-1 pr-24 text-[30px] font-black leading-tight sm:text-[32px]">{term.title}</h1>
        <p className="mt-1 pr-24 text-[14px] leading-snug text-inkMuted">
          {term.name.replace(' 개설과목', '')} <span className="font-latin">{term.courses.length}</span>개 과목 · <span className="font-latin">{term.updated}</span> 기준
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hoegilab/course-nup-2.webp" alt="" aria-hidden draggable={false} className="pointer-events-none absolute bottom-[2px] right-0 h-[132px] w-auto select-none" />
        <div className="mt-4 border-t-2 border-ink" />
      </header>
      <CourseBoard key={term.id} termId={term.id} isAdmin={isAdmin()} />
    </div>
  );
}
