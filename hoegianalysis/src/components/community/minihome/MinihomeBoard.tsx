'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { stickerButtonClass } from '../formStyles';
import { HomeEditor } from './HomeEditor';
import { CARETAKER, starterSettings, type Home } from './homes';
import { MiniHome } from './MiniHome';
import { RequestCard } from './SocialParts';
import type { IlchonRequest } from './social';

// 들어오면 내 미니홈피가 팝업으로 바로 열리고, 아직 없으면 만들기가 열린다. 친구 집은 팝업 안의 파도타기로 간다.
// nickname은 로그인한 회원의 별명 (로그인하지 않았으면 null)
export function MinihomeBoard({ initialHomes, nickname, requests }: { initialHomes: Home[]; nickname: string | null; requests: IlchonRequest[] }) {
  const router = useRouter();
  const [members, setMembers] = useState(initialHomes);
  const [open, setOpen] = useState(true);
  const [visiting, setVisiting] = useState<number | null>(null); // 놀러 간 집. null이면 내 자리
  const [editing, setEditing] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dirtyRef = useRef(false);

  useEffect(() => setMembers(initialHomes), [initialHomes]);
  useEffect(() => {
    if (open && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [open]);

  const homes = [CARETAKER, ...members];
  const mine = members.find((h) => h.mine);
  const shown = homes.find((h) => h.unit === visiting) ?? mine ?? (nickname === null ? CARETAKER : undefined);
  const making = !shown || (editing && !!mine); // 만들기나 꾸미기 화면

  // 꾸미거나 만들던 내용이 있으면 한 번 묻는다
  function canLeave(): boolean {
    if (dirtyRef.current && !window.confirm('저장하지 않은 꾸미기가 사라져요. 나갈까요?')) return false;
    dirtyRef.current = false;
    return true;
  }

  // 닫기 이벤트는 늦게 올 수 있어 상태도 바로 비운다
  function close() {
    dialogRef.current?.close();
    setOpen(false);
    setEditing(false);
    setVisiting(null);
  }

  // 꾸미던 중이면 미니홈피로 돌아가고, 아니면 팝업을 닫는다
  function back() {
    if (!canLeave()) return;
    if (editing) setEditing(false);
    else close();
  }

  return (
    <div className="flex flex-col items-center py-10">
      <button type="button" aria-haspopup="dialog" className={stickerButtonClass} onClick={() => setOpen(true)}>
        {mine ? '내 미니홈피 열기' : nickname === null ? '미니홈피 구경하기' : '내 미니홈피 만들기'}
      </button>

      <dialog
        ref={dialogRef}
        aria-label={!shown ? '내 미니홈피 만들기' : making ? '미니룸 꾸미기' : `${shown.owner}님의 미니홈피`}
        onCancel={(e) => {
          e.preventDefault();
          back();
        }}
        onClose={() => !dialogRef.current?.open && setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && !making && close()}
        className={`m-auto w-[calc(100vw-16px)] overflow-visible bg-transparent p-0 text-ink backdrop:bg-black/50 ${making ? 'max-w-[560px]' : 'max-w-[940px]'}`}
      >
        {open &&
          (making || !shown ? (
            <HomeEditor
              key={mine ? 'edit' : 'new'}
              isNew={!mine}
              initial={mine?.settings ?? starterSettings(members.length, nickname!)}
              onDirty={(d) => (dirtyRef.current = d)}
              onCancel={back}
              onSaved={(home) => {
                dirtyRef.current = false;
                setMembers((list) => [...list.filter((h) => !h.mine), home].sort((a, b) => a.unit - b.unit));
                setVisiting(null);
                setEditing(false);
                router.refresh();
              }}
              onMovedOut={() => {
                dirtyRef.current = false;
                setMembers((list) => list.filter((h) => !h.mine));
                close();
                router.refresh();
              }}
            />
          ) : (
            <MiniHome
              key={shown.unit}
              home={shown}
              neighbors={homes.filter((h) => h.unit !== shown.unit)}
              onClose={close}
              onEdit={() => setEditing(true)}
              onVisit={(unit) => homes.some((h) => h.unit === unit) && setVisiting(unit === mine?.unit ? null : unit)}
              onIlchonChanged={() => router.refresh()}
              onChanged={(home) => setMembers((list) => list.map((h) => (h.mine ? home : h)))}
              // 놀러 간 집에서 내 자리로 돌아오는 버튼
              homeward={
                shown.mine ? null : nickname === null ? (
                  <Link href="/login?next=/minihome" className="mh-point grid min-h-[40px] shrink-0 place-items-center px-3 text-[13px]">
                    로그인
                  </Link>
                ) : (
                  <button type="button" onClick={() => setVisiting(null)} className="mh-point min-h-[40px] shrink-0 px-3 text-[13px]">
                    {mine ? '내 미니홈피' : '만들기'}
                  </button>
                )
              }
              requests={
                shown.mine && requests.length > 0 ? (
                  <ul aria-label="받은 일촌 신청" className="flex flex-col gap-2">
                    {requests.map((r) => (
                      <RequestCard key={r.id} {...r} onDone={() => router.refresh()} />
                    ))}
                  </ul>
                ) : null
              }
            />
          ))}
      </dialog>
    </div>
  );
}
