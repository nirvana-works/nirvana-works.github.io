'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { stickerButtonClass } from '../formStyles';
import { HomeEditor } from './HomeEditor';
import { CARETAKER, starterSettings, type Home } from './homes';
import { MiniHome } from './MiniHome';
import { MiniRoom } from './MiniRoom';
import { RequestCard } from './SocialParts';
import type { IlchonRequest } from './social';

// 들어오면 바로 내 미니홈피가 펼쳐지고, 아직 없으면 만들기가 나온다. 친구 집은 아래 카드나 파도타기로 간다.
// nickname은 로그인한 회원의 별명 (로그인하지 않았으면 null)
export function MinihomeBoard({ initialHomes, nickname, requests }: { initialHomes: Home[]; nickname: string | null; requests: IlchonRequest[] }) {
  const router = useRouter();
  const [members, setMembers] = useState(initialHomes);
  const [visiting, setVisiting] = useState<number | null>(null); // 놀러 간 집. null이면 내 자리
  const [editing, setEditing] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const dirtyRef = useRef(false);

  useEffect(() => setMembers(initialHomes), [initialHomes]);
  useEffect(() => {
    if (editing && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [editing]);

  const homes = [CARETAKER, ...members];
  const mine = members.find((h) => h.mine);
  const shown = homes.find((h) => h.unit === visiting) ?? mine ?? (nickname === null ? CARETAKER : undefined);
  const others = homes.filter((h) => h.unit !== shown?.unit && !h.mine);

  // 꾸미거나 만들던 내용이 있으면 한 번 묻는다
  function canLeave(): boolean {
    if (dirtyRef.current && !window.confirm('저장하지 않은 꾸미기가 사라져요. 나갈까요?')) return false;
    dirtyRef.current = false;
    return true;
  }

  function closeEditor() {
    dirtyRef.current = false;
    dialogRef.current?.close();
    setEditing(false);
  }

  function go(unit: number | null) {
    if (!canLeave()) return;
    setVisiting(unit);
    topRef.current?.scrollIntoView({ block: 'start' });
  }

  function saved(home: Home) {
    closeEditor();
    setMembers((list) => [...list.filter((h) => !h.mine), home].sort((a, b) => a.unit - b.unit));
    setVisiting(null);
    topRef.current?.scrollIntoView({ block: 'start' });
    router.refresh();
  }

  const isGuest = shown && !shown.mine;

  return (
    <div className="flex flex-col gap-8">
      {requests.length > 0 && (
        <ul aria-label="받은 일촌 신청" className="flex flex-col gap-2">
          {requests.map((r) => (
            <RequestCard key={r.id} {...r} onDone={() => router.refresh()} />
          ))}
        </ul>
      )}

      {/* 다이어리는 본문 폭보다 넓게 펼친다 */}
      <div ref={topRef} className="relative left-1/2 w-[min(940px,calc(100vw-32px))] -translate-x-1/2 scroll-mt-3">
        {isGuest && (
          <div className="mb-3 flex justify-end">
            {nickname === null ? (
              <Link href="/login?next=/minihome" className={stickerButtonClass}>
                로그인
              </Link>
            ) : (
              <button type="button" className={stickerButtonClass} onClick={() => go(null)}>
                {mine ? '내 미니홈피로' : '내 미니홈피 만들기'}
              </button>
            )}
          </div>
        )}
        {shown ? (
          <MiniHome
            key={shown.unit}
            home={shown}
            resting={editing}
            onEdit={() => setEditing(true)}
            onVisit={(unit) => homes.some((h) => h.unit === unit) && go(unit === mine?.unit ? null : unit)}
            onIlchonChanged={() => router.refresh()}
            onChanged={(home) => setMembers((list) => list.map((h) => (h.mine ? home : h)))}
            onSurf={others.length > 0 ? () => go(others[Math.floor(Math.random() * others.length)].unit) : null}
          />
        ) : (
          <div className="mx-auto max-w-[560px]">
            <HomeEditor isNew initial={starterSettings(members.length, nickname!)} onDirty={(d) => (dirtyRef.current = d)} onSaved={saved} />
          </div>
        )}
      </div>

      {others.length > 0 && (
        <section aria-label="친구들 미니홈피">
          <h2 className="mb-3 text-[18px] font-bold">친구들 미니홈피</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {others.map((h) => (
              <li key={h.unit}>
                <button type="button" onClick={() => go(h.unit)} className="block w-full overflow-hidden rounded-[10px] border-[1.5px] border-[#93a4b0] bg-white text-left font-sign text-[#2f3438] hover:brightness-[1.03] active:translate-y-[2px]">
                  <MiniRoom alive={!editing} room={h.settings} bubble={h.settings.thought} small id={`m-${h.unit}`} />
                  <span className="block border-t border-[#c3ccd2] px-3 py-2">
                    <span className="block truncate text-[14px] font-bold">{h.settings.title}</span>
                    <span className="block truncate text-[13px] text-[#555]">{h.owner}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <dialog
        ref={dialogRef}
        aria-label="미니룸 꾸미기"
        onCancel={(e) => {
          e.preventDefault();
          if (canLeave()) closeEditor();
        }}
        onClose={() => !dialogRef.current?.open && setEditing(false)}
        className="m-auto w-[calc(100vw-16px)] max-w-[560px] overflow-visible bg-transparent p-0 text-ink backdrop:bg-black/50"
      >
        {editing && mine && (
          <HomeEditor
            isNew={false}
            initial={mine.settings}
            onDirty={(d) => (dirtyRef.current = d)}
            onCancel={() => canLeave() && closeEditor()}
            onSaved={saved}
            onMovedOut={() => {
              closeEditor();
              setMembers((list) => list.filter((h) => !h.mine));
              router.refresh();
            }}
          />
        )}
      </dialog>
    </div>
  );
}
