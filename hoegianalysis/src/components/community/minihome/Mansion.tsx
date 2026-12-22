'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { stickerButtonClass } from '../formStyles';
import { HomeEditor } from './HomeEditor';
import { CARETAKER, starterSettings, unitLabel, type Home } from './homes';
import { MiniHomePopup } from './MiniHomePopup';
import { MiniRoom } from './MiniRoom';
import { RequestCard } from './SocialParts';
import type { IlchonRequest } from './social';

type View = { mode: 'view' | 'edit'; unit: number };

// 회기맨션: 단면이 보이는 건물 하나에 모두의 방이 모여 있다. 방을 누르면 그 집 미니홈피가 팝업으로 열린다.
// nickname은 로그인한 회원의 별명 (로그인하지 않았으면 null)
export function Mansion({ initialHomes, nickname, requests }: { initialHomes: Home[]; nickname: string | null; requests: IlchonRequest[] }) {
  const router = useRouter();
  const [members, setMembers] = useState(initialHomes);
  const [view, setView] = useState<View | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dirtyRef = useRef(false);

  useEffect(() => setMembers(initialHomes), [initialHomes]);
  useEffect(() => {
    if (view && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [view]);

  const homes = [CARETAKER, ...members];
  const byUnit = new Map(homes.map((h) => [h.unit, h]));
  const mine = members.find((h) => h.mine);
  const shown = view ? byUnit.get(view.unit) : undefined;

  // 가장 높은 집까지 층을 쌓고, 빈방이 하나도 없으면 한 층 더 올린다
  const top = Math.max(...homes.map((h) => h.unit));
  let floorCount = Math.ceil(top / 2);
  if (homes.length >= floorCount * 2 || floorCount < 2) floorCount += 1;
  const floors = Array.from({ length: floorCount }, (_, i) => floorCount - i).map((f) => [f * 2 - 1, f * 2]);

  // 닫기 이벤트는 늦게 올 수 있어 상태도 바로 비운다. 안 그러면 닫자마자 같은 방을 눌렀을 때 안 열린다
  function close() {
    dirtyRef.current = false;
    dialogRef.current?.close();
    setView(null);
  }

  // 꾸미던 내용이 있으면 한 번 묻고 닫는다
  function askClose() {
    if (dirtyRef.current && !window.confirm('저장하지 않은 꾸미기가 사라져요. 닫을까요?')) return;
    close();
  }

  function edit(unit: number) {
    dirtyRef.current = false;
    setView({ mode: 'edit', unit });
  }

  return (
    <section aria-label="회기맨션" className="mx-auto w-full max-w-[600px]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px]">
          {mine ? `${unitLabel(mine.unit)}에 살고 있어요.` : nickname ? '마음에 드는 빈방을 누르면 입주할 수 있어요.' : '로그인하면 빈방에 입주할 수 있어요.'}
        </p>
        {mine ? (
          <button type="button" className={stickerButtonClass} onClick={() => setView({ mode: 'view', unit: mine.unit })}>
            내 미니홈피
          </button>
        ) : (
          !nickname && (
            <Link href="/login?next=/minihome" className={stickerButtonClass}>
              로그인
            </Link>
          )
        )}
      </div>

      {requests.length > 0 && (
        <ul aria-label="받은 일촌 신청" className="mb-5 flex flex-col gap-2">
          {requests.map((r) => (
            <RequestCard key={r.id} {...r} onDone={() => router.refresh()} />
          ))}
        </ul>
      )}

      <div aria-hidden className="relative mx-3 flex items-end justify-between px-4">
        <span className="h-9 w-10 rounded-t-[4px] border-2 border-b-0 border-ink bg-[#e0764a]" />
        <span className="mb-0 border-2 border-b-0 border-ink bg-cube px-5 py-2 text-[22px] font-black leading-none text-white">회기맨션</span>
        <span className="h-6 w-14 rounded-t-full border-2 border-b-0 border-ink bg-white" />
      </div>
      <div aria-hidden className="h-4 border-2 border-ink bg-seal" />

      <div className="mx-2 border-x-2 border-ink bg-[#f1e6d0] px-2 pt-2 sm:px-3 sm:pt-3">
        {floors.map((units) => (
          <ul key={units[0]} className="grid grid-cols-2 gap-2 pb-2 sm:gap-3 sm:pb-3">
            {units.map((unit) => {
              const h = byUnit.get(unit);
              if (h)
                return (
                  <li key={unit}>
                    <button
                      type="button"
                      onClick={() => setView({ mode: 'view', unit })}
                      aria-haspopup="dialog"
                      aria-label={`${unitLabel(unit)} ${h.owner} 미니홈피 열기`}
                      className="group block w-full overflow-hidden border-2 border-ink bg-white text-left active:translate-y-[2px]"
                    >
                      <MiniRoom room={h.settings} id={`m-${unit}`} className="transition-[filter] group-hover:brightness-110" />
                      <span className={`flex items-center gap-1.5 border-t-2 border-ink px-2 py-1.5 text-[13px] font-bold leading-tight group-hover:bg-sticker ${h.mine ? 'bg-sticker' : ''}`}>
                        <span className="shrink-0 font-latin text-[12px] text-inkMuted">{unitLabel(unit)}</span>
                        <span className="truncate">{h.owner}</span>
                      </span>
                    </button>
                  </li>
                );
              const canMoveIn = nickname !== null && !mine;
              const box = 'flex aspect-[4/3] h-full w-full flex-col items-center justify-center border-2 border-dashed p-2 text-center';
              const label = (
                <>
                  <span className="font-latin text-[12px] font-semibold text-inkMuted">{unitLabel(unit)}</span>
                  <span className="text-[15px] font-black">빈방</span>
                </>
              );
              return (
                <li key={unit}>
                  {canMoveIn ? (
                    <button type="button" aria-haspopup="dialog" onClick={() => edit(unit)} className={`${box} border-ink bg-white/70 hover:bg-sticker`}>
                      {label}
                      <span className="mt-1 text-[13px] font-bold text-cube">+ 입주하기</span>
                    </button>
                  ) : (
                    <div className={`${box} border-ink/50 bg-white/40`}>{label}</div>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
      </div>

      {/* 1층 현관과 땅 */}
      <div aria-hidden className="mx-2 flex h-14 items-end justify-center gap-3 border-2 border-b-0 border-ink bg-[#e3d3b4]">
        <span className="h-7 w-10 border-2 border-b-0 border-ink bg-[#8fd0f0]" />
        <span className="flex h-11 w-14 border-2 border-b-0 border-ink bg-[#9a6236]">
          <span className="h-full w-1/2 border-r-2 border-ink" />
        </span>
        <span className="h-7 w-10 border-2 border-b-0 border-ink bg-[#8fd0f0]" />
      </div>
      <div aria-hidden className="h-3 border-2 border-ink bg-[#58b368]" />

      <dialog
        ref={dialogRef}
        aria-label={view?.mode === 'edit' ? '방 꾸미기' : shown ? `${shown.owner} 미니홈피` : undefined}
        onCancel={(e) => {
          e.preventDefault();
          askClose();
        }}
        onClose={() => !dialogRef.current?.open && setView(null)}
        onClick={(e) => e.target === e.currentTarget && view?.mode === 'view' && close()}
        className={`m-auto w-[calc(100vw-16px)] overflow-visible bg-transparent p-0 text-ink backdrop:bg-black/50 ${view?.mode === 'edit' ? 'max-w-[560px]' : 'max-w-[800px]'}`}
      >
        {view?.mode === 'view' && shown && (
          <MiniHomePopup
            key={shown.unit}
            home={shown}
            onClose={close}
            onEdit={() => edit(shown.unit)}
            onVisit={(unit) => byUnit.has(unit) && setView({ mode: 'view', unit })}
            onIlchonChanged={() => router.refresh()}
            onSurf={
              homes.length > 1
                ? () => {
                    const others = homes.filter((h) => h.unit !== shown.unit);
                    setView({ mode: 'view', unit: others[Math.floor(Math.random() * others.length)].unit });
                  }
                : null
            }
          />
        )}
        {view?.mode === 'edit' && nickname !== null && (
          <HomeEditor
            key={view.unit}
            unit={view.unit}
            isNew={!mine}
            initial={mine?.settings ?? starterSettings(view.unit, nickname)}
            onDirty={(d) => (dirtyRef.current = d)}
            onCancel={askClose}
            onSaved={(home) => {
              dirtyRef.current = false;
              setMembers((list) => [...list.filter((h) => !h.mine), home].sort((a, b) => a.unit - b.unit));
              setView({ mode: 'view', unit: home.unit });
              router.refresh();
            }}
            onMovedOut={() => {
              setMembers((list) => list.filter((h) => !h.mine));
              close();
              router.refresh();
            }}
          />
        )}
      </dialog>
    </section>
  );
}
