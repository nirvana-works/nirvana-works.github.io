import Link from 'next/link';
import { SubHeader } from '@/components/community/SubHeader';
import { TERMS } from '@/lib/courses/terms';

export const metadata = { title: '개설과목 정보' };

// 개설과목 정보: 학기를 고르는 문
export default function CoursesPage() {
  return (
    <div className="flex flex-col gap-6">
      <SubHeader title="개설과목 정보" blurb="학기를 골라 과목을 찾아보세요" backHref="/portal" backLabel="학사포탈" />
      <ul className="flex flex-col gap-4">
        {TERMS.map((t) => (
          <li key={t.id}>
            <Link href={t.href} className="group flex items-center gap-4 rounded-[14px] border-2 border-ink bg-white p-4 shadow-[0_4px_0_#000] transition-transform hover:bg-[#FFF6D6] active:translate-y-[2px] active:shadow-[0_2px_0_#000]">
              <div className="min-w-0 flex-1">
                <p className="font-latin text-[12px] font-semibold tracking-[0.15em] text-inkMuted">{t.en.toUpperCase()}</p>
                <h2 className="mt-1 text-[21px] font-black leading-tight">{t.name}</h2>
                <p className="mt-1 text-[13px] text-inkMuted">
                  <span className="font-latin">{t.updated}</span> 기준
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <p className="rounded-full border-2 border-ink bg-cube px-2.5 py-0.5 text-[12px] font-black text-white">{t.courses.length}개 과목</p>
                <span aria-hidden className="text-[26px] font-black leading-none transition-transform group-hover:translate-x-1">
                  ›
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
