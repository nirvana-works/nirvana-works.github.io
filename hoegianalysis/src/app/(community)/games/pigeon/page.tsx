import { topPigeonScores, type PigeonMap, type PigeonScore } from '@/lib/pigeonScores';

export const metadata = { title: '비둘기로 살아남기' };
export const dynamic = 'force-dynamic';

const MAPS: { id: PigeonMap; name: string; place: string }[] = [
  { id: 'ddm', name: '동대문', place: '두타몰, DDP, 청계천' },
  { id: 'hoegi', name: '회기', place: '카이스트 홍릉캠퍼스, 경희대, 회기역' },
];

// 게임은 단독 HTML(public/pigeon)이라 화면 전체로 따로 연다
export default async function Page() {
  const ranks = await Promise.all(MAPS.map((m) => topPigeonScores(m.id).catch((): PigeonScore[] | null => null)));
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-[28px] font-black leading-tight">서울에서 비둘기로 살아남기</h1>
        <p className="text-[14px] text-inkMuted">먹이를 찾고 사냥꾼을 피해 옥상에 집을 지어요. 키보드로 하는 게임이라 컴퓨터에서만 할 수 있어요.</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {MAPS.map((m, i) => {
          const rows = ranks[i];
          return (
            <section key={m.id} aria-label={`${m.name} 맵`} className="flex flex-col overflow-hidden rounded-[12px] border-2 border-ink bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/pigeon/${m.id}.jpg`} alt="" className="aspect-video w-full border-b-2 border-ink object-cover" />
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                  <h2 className="text-[20px] font-black leading-tight">{m.name}</h2>
                  <p className="text-[14px] text-inkMuted">{m.place}</p>
                </div>
                <a href={`/pigeon/index.html?map=${m.id}`} className="flex h-12 items-center justify-center rounded-[10px] border-2 border-ink bg-sticker text-[16px] font-bold">
                  {m.name}에서 날기
                </a>
                <h3 className="text-[15px] font-black">랭킹</h3>
                {!rows ? (
                  <p className="text-[14px] text-inkMuted">랭킹을 불러오지 못했어요.</p>
                ) : rows.length === 0 ? (
                  <p className="text-[14px] text-inkMuted">아직 기록이 없어요. 첫 번째로 이름을 남겨 보세요.</p>
                ) : (
                  <ol className="flex flex-col gap-1 text-[15px]">
                    {rows.map((r, k) => (
                      <li key={r.id} className="flex items-baseline gap-2">
                        <span className="w-6 shrink-0 text-right font-latin font-semibold tabular-nums">{k + 1}</span>
                        <span className="min-w-0 flex-1 truncate font-bold">{r.name}</span>
                        <span className="shrink-0 text-[13px] text-inkMuted">{r.day}일째</span>
                        <span className="shrink-0 font-latin font-semibold tabular-nums">{r.score.toLocaleString()}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
