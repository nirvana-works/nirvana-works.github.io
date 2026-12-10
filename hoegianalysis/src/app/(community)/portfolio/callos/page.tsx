import Link from 'next/link';
import { SubHeader } from '@/components/community/SubHeader';
import { CALLOS_DECK, CALLOS_SLIDES, CALLOS_VERSIONS, type CallosVersion } from '@/components/community/lecture/callosDeck';
import { CALLOS_CLASSIC_SLIDES } from '@/components/community/lecture/callosDeckClassic';
import { CALLOS_COMMUTE_SLIDES } from '@/components/community/lecture/callosDeckCommute';
import { SlideCanvas } from '@/components/community/lecture/SlideCanvas';
import { PrivateAssetUploader } from '@/components/community/lecture/PrivateAssetUploader';
import { BOB_ASSETS } from '@/components/community/lecture/callosDeck';
import { isAdmin } from '@/lib/adminAuth';
import { listPrivateAssets } from '@/lib/privateAssets';

export const metadata = { title: '포트폴리오' };


// 포트폴리오 게시물: 발표 자료 한 편. 디자인 세 안(?v=classic | paper | commute)을 탭으로 바꿔 보며 팀원들이 고른다.
// 위에서 발표 모드로 들어가고, 아래에서 10장을 차례로 훑어본다
export default async function CallosTalkPage({ searchParams }: { searchParams: { v?: string } }) {
  const version: CallosVersion = searchParams.v === 'classic' || searchParams.v === 'commute' ? searchParams.v : 'paper';
  const current = CALLOS_VERSIONS.find((x) => x.id === version)!;
  const slides = version === 'classic' ? CALLOS_CLASSIC_SLIDES : version === 'commute' ? CALLOS_COMMUTE_SLIDES : CALLOS_SLIDES;
  const theme = version === 'classic' ? 'hoegilab' : version === 'commute' ? 'commute' : 'callos';
  const PRESENT_HREF = current.present;
  const total = slides.length;
  const admin = isAdmin();
  const have = admin ? (await listPrivateAssets()).map((a) => a.name) : [];

  return (
    <div className="flex flex-col gap-6">
      <SubHeader title={CALLOS_DECK.title} blurb={CALLOS_DECK.subtitle} backHref="/portfolio" backLabel="포트폴리오" />

      {/* 디자인 안 고르기 */}
      <nav aria-label="디자인 안" className="grid grid-cols-3 gap-2">
        {CALLOS_VERSIONS.map((x) => {
          const on = x.id === version;
          return (
            <Link
              key={x.id}
              href={`/portfolio/callos?v=${x.id}`}
              scroll={false}
              aria-current={on ? 'page' : undefined}
              className={`rounded-[12px] border-2 border-ink px-3 py-2.5 shadow-[0_3px_0_#000] transition-transform active:translate-y-[2px] active:shadow-[0_1px_0_#000] ${on ? 'bg-sticker' : 'bg-white'}`}
            >
              <span className="block text-[15px] font-black">{x.label}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-inkMuted">{x.note}</span>
            </Link>
          );
        })}
      </nav>

      {admin && <PrivateAssetUploader expected={BOB_ASSETS} have={have} />}

      {/* 게시물 정보 + 발표 모드 입구 */}
      <section className="rounded-[14px] border-2 border-ink bg-white p-4 shadow-[0_4px_0_#000]">
        <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-1.5 text-[14px]">
          <dt className="font-bold text-inkMuted">분류</dt>
          <dd>
            <span className="rounded-full border-2 border-ink bg-sticker px-2 py-[1px] text-[12px] font-black">발표 자료</span>
          </dd>
          <dt className="font-bold text-inkMuted">발표</dt>
          <dd className="font-bold">{CALLOS_DECK.speaker}</dd>
          <dt className="font-bold text-inkMuted">분량</dt>
          <dd>슬라이드 {total}장 · 16:9</dd>
          <dt className="font-bold text-inkMuted">보는 안</dt>
          <dd className="font-bold">{current.label}</dd>
        </dl>
        <Link
          href={`${PRESENT_HREF}#1`}
          className="mt-4 flex min-h-[52px] items-center justify-center gap-2 rounded-[12px] border-2 border-ink bg-cube text-[17px] font-black text-white shadow-[0_4px_0_#000] transition-transform active:translate-y-[2px] active:shadow-[0_2px_0_#000]"
        >
          <span aria-hidden>▶</span> 발표 모드로 보기
        </Link>
        <p className="mt-2 text-center text-[12px] text-inkMuted">→ · 스페이스 · 클릭으로 넘기기, F로 전체 화면</p>
      </section>

      {/* 10장 미리 보기. 누르면 그 장부터 발표 모드 */}
      <ol className="flex flex-col gap-5">
        {slides.map((s, i) => (
          <li key={i}>
            <p className="mb-1.5 flex items-baseline gap-2 text-[13px]">
              <span className="font-latin font-semibold">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-bold">{s.title}</span>
            </p>
            <Link
              href={`${PRESENT_HREF}#${i + 1}`}
              aria-label={`${i + 1}번째 장부터 발표 모드로 보기`}
              className="block overflow-hidden rounded-[12px] border-2 border-ink shadow-[0_4px_0_#000] transition-transform hover:-translate-y-[2px] active:translate-y-[2px] active:shadow-[0_2px_0_#000]"
            >
              <SlideCanvas theme={theme} index={i} total={total} deckTitle={CALLOS_DECK.title}>
                {s.body}
              </SlideCanvas>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
