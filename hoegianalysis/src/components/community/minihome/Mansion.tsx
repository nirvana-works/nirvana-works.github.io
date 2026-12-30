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

      {/* 옥상과 1층은 그림이고, 그 사이에 사는 집 수만큼 층을 쌓는다. 그림 폭 1280 가운데 건물 벽은 37~1243 */}
      <div className="overflow-hidden rounded-[16px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/minihome/mansion-roof.webp" alt="" width={1280} height={560} className="block h-auto w-full" />
        <div className="-mt-px bg-gradient-to-b from-[#c9dfea] to-[#f6efe1] px-[2.89%]">
        <div className="bg-[#eee1cd] px-[2.4%]">
          {floors.map((units) => (
            <ul key={units[0]} className="grid grid-cols-2 gap-x-[2.6%] pb-2 sm:pb-3">
              {units.map((unit) => {
                const h = byUnit.get(unit);
                const name = h ? h.owner : '빈방';
                const plate = (
                  <span className={`mh-plate relative z-10 mx-auto -mt-2 flex w-fit max-w-[94%] items-center gap-1 px-2 py-0.5 text-[12px] font-bold leading-snug sm:text-[14px] ${h?.mine ? '!bg-[#ffe3c2]' : ''}`}>
                    <span className="shrink-0">{unitLabel(unit)}</span>
                    <span className="truncate">{name}</span>
                  </span>
                );
                const frame = 'overflow-hidden rounded-[4px] border border-[#d9c4a5] shadow-[inset_0_2px_6px_rgba(90,60,35,.35)]';
                if (h)
                  return (
                    <li key={unit}>
                      <button type="button" onClick={() => setView({ mode: 'view', unit })} aria-haspopup="dialog" aria-label={`${unitLabel(unit)} ${h.owner} 미니홈피 열기`} className="group block w-full active:translate-y-[2px]">
                        <span className={`block ${frame}`}>
                          <MiniRoom alive={!view} room={h.settings} bubble={h.settings.thought} small id={`m-${unit}`} className="transition-[filter] group-hover:brightness-105" />
                        </span>
                        {plate}
                      </button>
                    </li>
                  );
                const canMoveIn = nickname !== null && !mine;
                const dark = (
                  <>
                    <span className={`relative block ${frame}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/minihome/mansion-empty.webp" alt="" loading="lazy" className="block aspect-[464/396] w-full object-cover" />
                      {/* 그림 속 팻말 위에 지금 상황에 맞는 글자를 얹는다 */}
                      <span className="absolute left-[50.3%] top-[51.5%] grid h-[31%] w-[58%] -translate-x-1/2 -translate-y-1/2 -rotate-[4.5deg] place-items-center rounded-[8%/16%] bg-[#e0b985] text-[14px] font-black text-[#5b3a26] sm:text-[20px]">
                        {canMoveIn ? '입주하기' : '빈방'}
                      </span>
                    </span>
                    {plate}
                  </>
                );
                return (
                  <li key={unit}>
                    {canMoveIn ? (
                      <button type="button" aria-haspopup="dialog" aria-label={`${unitLabel(unit)} 빈방에 입주하기`} onClick={() => edit(unit)} className="block w-full hover:brightness-110 active:translate-y-[2px]">
                        {dark}
                      </button>
                    ) : (
                      dark
                    )}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
        </div>
        <div className="relative -mt-px">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/minihome/mansion-lobby.webp" alt="" width={1280} height={442} className="block h-auto w-full" />
          {[
            { left: '20.5%', label: '입주민', count: `${homes.length}명` },
            { left: '80%', label: '빈방', count: `${floorCount * 2 - homes.length}개` },
          ].map((b) => (
            <p key={b.label} className="mh-plate absolute top-[42%] -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 text-center text-[12px] font-bold leading-snug sm:px-5 sm:text-[15px]" style={{ left: b.left }}>
              {b.label}
              <br />
              {b.count}
            </p>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={view?.mode === 'edit' ? '방 꾸미기' : shown ? `${shown.owner} 미니홈피` : undefined}
        onCancel={(e) => {
          e.preventDefault();
          askClose();
        }}
        onClose={() => !dialogRef.current?.open && setView(null)}
        onClick={(e) => e.target === e.currentTarget && view?.mode === 'view' && close()}
        className={`m-auto w-[calc(100vw-16px)] overflow-visible bg-transparent p-0 text-ink backdrop:bg-black/50 ${view?.mode === 'edit' ? 'max-w-[560px]' : 'max-w-[940px]'}`}
      >
        {view?.mode === 'view' && shown && (
          <MiniHomePopup
            key={shown.unit}
            home={shown}
            onClose={close}
            onEdit={() => edit(shown.unit)}
            onVisit={(unit) => byUnit.has(unit) && setView({ mode: 'view', unit })}
            onIlchonChanged={() => router.refresh()}
            onChanged={(home) => setMembers((list) => list.map((h) => (h.mine ? home : h)))}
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
