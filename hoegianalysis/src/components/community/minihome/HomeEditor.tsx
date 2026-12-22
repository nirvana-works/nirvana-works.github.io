'use client';

import { useEffect, useRef, useState } from 'react';
import { playBgm } from './bgm';
import {
  AVATARS, FLOORS, ITEMS, MAX_ITEMS, ROOM, SKINS, TEXT_LIMITS, TUNE_NAMES, WALLS,
  placeAvatar, placeItem, unitLabel,
  type AvatarId, type FloorId, type Home, type HomeSettings, type ItemKind, type SkinId, type TextKey, type WallId,
} from './homes';
import { MiniRoom, type Target } from './MiniRoom';

const TABS = [
  { id: 'items', label: '가구' },
  { id: 'look', label: '벽·바닥' },
  { id: 'avatar', label: '넙죽이' },
  { id: 'text', label: '글' },
  { id: 'mood', label: '색·음악' },
] as const;

const FIELDS: { key: TextKey; label: string; hint: string }[] = [
  { key: 'title', label: '미니홈피 제목', hint: '' },
  { key: 'mood', label: '오늘의 기분', hint: '예: 졸림' },
  { key: 'intro', label: '소개', hint: '왼쪽 프로필에 보여요' },
  { key: 'hello', label: '넙죽이 대사', hint: '넙죽이를 누르면 하는 말' },
  { key: 'skill', label: '특기', hint: '' },
  { key: 'likes', label: '좋아하는 것', hint: '' },
  { key: 'dislikes', label: '싫어하는 것', hint: '' },
];

const chip = (on: boolean) => `min-h-[44px] rounded-[8px] border-2 px-3 text-[14px] font-bold ${on ? 'border-ink bg-sticker' : 'border-[#b5b5b5] bg-white hover:border-ink'}`;
const toolButton = 'min-h-[44px] rounded-[8px] border-2 border-ink bg-white px-3 text-[14px] font-bold disabled:opacity-40';

type Props = {
  unit: number;
  initial: HomeSettings;
  isNew: boolean;
  onDirty: (dirty: boolean) => void;
  onCancel: () => void;
  onSaved: (home: Home) => void;
  onMovedOut: () => void;
};

// 방 꾸미기: 위에는 미리보기(가구를 손으로 끌어 옮긴다), 아래에는 고를 재료
export function HomeEditor({ unit, initial, isNew, onDirty, onCancel, onSaved, onMovedOut }: Props) {
  const [draft, setDraft] = useState(initial);
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('items');
  const [selected, setSelected] = useState<Target | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);
  const roomRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; what: Target; dx: number; dy: number } | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  function change(next: (d: HomeSettings) => HomeSettings) {
    setDraft(next);
    onDirty(true);
  }

  // 화면 좌표를 방 좌표(320×200)로
  function toRoom(e: React.PointerEvent) {
    const r = roomRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * ROOM.w, y: ((e.clientY - r.top) / r.height) * ROOM.h };
  }

  function move(what: Target, x: number, y: number) {
    change((d) =>
      what === 'avatar'
        ? { ...d, avatarX: placeAvatar(d.avatar, x) }
        : { ...d, items: d.items.map((it, i) => (i === what ? placeItem(it.kind, x, y) : it)) },
    );
  }

  function onGrab(what: Target, e: React.PointerEvent<SVGElement>) {
    if (drag.current) return; // 두 번째 손가락은 무시
    const p = toRoom(e);
    const from = what === 'avatar' ? { x: draft.avatarX, y: 0 } : draft.items[what];
    drag.current = { id: e.pointerId, what, dx: p.x - from.x, dy: p.y - from.y };
    setSelected(what);
    try {
      roomRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // 이미 끝난 포인터면 붙잡지 못한다. 고르기만 된다
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const p = toRoom(e);
    move(d.what, p.x - d.dx, p.y - d.dy);
  }

  const endDrag = (e: React.PointerEvent) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };

  function nudge(dx: number, dy: number) {
    if (selected === null) return;
    const from = selected === 'avatar' ? { x: draft.avatarX, y: 0 } : draft.items[selected];
    move(selected, from.x + dx, from.y + dy);
  }

  function addItem(kind: ItemKind) {
    if (draft.items.length >= MAX_ITEMS) return;
    const { w, h } = ITEMS[kind];
    const y = kind === 'window' || kind === 'poster' ? 24 : kind === 'rug' ? 164 : 178 - h;
    change((d) => ({ ...d, items: [...d.items, placeItem(kind, (ROOM.w - w) / 2, y)] }));
    setSelected(draft.items.length);
  }

  function removeItem(index: number) {
    change((d) => ({ ...d, items: d.items.filter((_, i) => i !== index) }));
    setSelected(null);
  }

  // 겹쳤을 때 순서: 배열 끝이 맨 앞
  function reorder(index: number, front: boolean) {
    change((d) => {
      const rest = d.items.filter((_, i) => i !== index);
      return { ...d, items: front ? [...rest, d.items[index]] : [d.items[index], ...rest] };
    });
    setSelected(front ? draft.items.length - 1 : 0);
  }

  function pickTune(i: number) {
    stopRef.current?.();
    stopRef.current = playBgm(i);
    change((d) => ({ ...d, tune: i }));
  }

  async function send(method: 'POST' | 'PUT' | 'DELETE', body?: unknown) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/minihome', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = (await res.json()) as { home?: Home; error?: string };
      if (!res.ok) throw new Error(data.error ?? '저장하지 못했어요. 다시 시도해 주세요.');
      if (data.home) onSaved(data.home);
      else onMovedOut();
    } catch (err) {
      setError(err instanceof TypeError || err instanceof SyntaxError ? '연결이 불안정해요. 다시 시도해 주세요.' : (err as Error).message);
      setBusy(false);
    }
  }

  const item = typeof selected === 'number' ? draft.items[selected] : undefined;
  const picked = selected === 'avatar' ? '넙죽이' : item ? ITEMS[item.kind].name : null;

  return (
    <div className="mh-window flex h-[min(92dvh,720px)] flex-col border-2 border-ink font-sign" style={{ backgroundColor: SKINS[draft.skin].bg }}>
      <div className="flex h-11 shrink-0 items-center border-b-2 border-ink bg-cube pl-3 text-white">
        <p className="min-w-0 flex-1 truncate text-[14px] font-bold">
          {unitLabel(unit)} {isNew ? '입주하기' : '방 꾸미기'}
        </p>
        <button type="button" onClick={onCancel} aria-label="닫기" className="grid h-full w-11 place-items-center border-l-2 border-ink bg-seal text-[18px] font-black leading-none">
          ✕
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3">
        <div
          ref={roomRef}
          role="group"
          tabIndex={0}
          aria-label="방 미리보기. 물건을 끌어 옮기고, 고른 물건은 방향키로도 움직여요"
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={(e) => {
            const step = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key];
            if (!step || selected === null) return;
            e.preventDefault();
            nudge(step[0], step[1]);
          }}
          className="mx-auto w-full max-w-[460px] shrink-0 touch-none select-none outline outline-2 outline-ink"
        >
          <MiniRoom room={draft} id="edit" selected={selected} onGrab={onGrab} />
        </div>

        <div role="group" aria-label="꾸미기 종류" className="flex shrink-0 gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] flex-1 whitespace-nowrap rounded-[8px] border-2 border-ink px-1 text-[13px] font-bold ${tab === t.id ? 'bg-ink text-white' : 'bg-white'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-[8px] border border-[#7d7d7d] bg-white p-3">
          {tab === 'items' && (
            <div className="flex flex-col gap-3">
              <div className="flex min-h-[44px] flex-wrap items-center gap-2 text-[14px]">
                {item && typeof selected === 'number' ? (
                  <>
                    <b className="mr-auto">{picked}</b>
                    <button type="button" className={toolButton} onClick={() => reorder(selected, true)}>
                      앞으로
                    </button>
                    <button type="button" className={toolButton} onClick={() => reorder(selected, false)}>
                      뒤로
                    </button>
                    <button type="button" className={`${toolButton} text-seal`} onClick={() => removeItem(selected)}>
                      빼기
                    </button>
                  </>
                ) : (
                  <p className="text-[#444]">방 안의 물건을 끌어서 옮겨 보세요.</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(ITEMS) as ItemKind[]).map((k) => (
                  <button key={k} type="button" className={`${chip(false)} disabled:opacity-40`} disabled={draft.items.length >= MAX_ITEMS} onClick={() => addItem(k)}>
                    + {ITEMS[k].name}
                  </button>
                ))}
              </div>
              <p className="text-[13px] text-[#555]">
                가구 {draft.items.length}/{MAX_ITEMS}개
              </p>
            </div>
          )}

          {tab === 'look' && (
            <div className="flex flex-col gap-4">
              <Choices label="벽지">
                {(Object.keys(WALLS) as WallId[]).map((k) => (
                  <Swatch key={k} on={draft.wall === k} name={WALLS[k].name} color={WALLS[k].stripe} onClick={() => change((d) => ({ ...d, wall: k }))} />
                ))}
              </Choices>
              <Choices label="바닥">
                {(Object.keys(FLOORS) as FloorId[]).map((k) => (
                  <Swatch key={k} on={draft.floor === k} name={FLOORS[k].name} color={FLOORS[k].color} onClick={() => change((d) => ({ ...d, floor: k }))} />
                ))}
              </Choices>
            </div>
          )}

          {tab === 'avatar' && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {(Object.keys(AVATARS) as AvatarId[]).map((k) => (
                <button key={k} type="button" aria-pressed={draft.avatar === k} onClick={() => change((d) => ({ ...d, avatar: k, avatarX: placeAvatar(k, d.avatarX) }))} className={`${chip(draft.avatar === k)} flex flex-col items-center gap-1 py-2`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={AVATARS[k].src} alt="" className="h-[72px] w-full object-contain" />
                  {AVATARS[k].name}
                </button>
              ))}
            </div>
          )}

          {tab === 'text' && (
            <div className="flex flex-col gap-3">
              {FIELDS.map((f) => (
                <label key={f.key} className="flex flex-col gap-1 text-[14px] font-bold">
                  {f.label}
                  <input
                    value={draft[f.key]}
                    maxLength={TEXT_LIMITS[f.key]}
                    placeholder={f.hint}
                    onChange={(e) => change((d) => ({ ...d, [f.key]: e.target.value }))}
                    className="h-11 w-full rounded-[8px] border-2 border-ink bg-white px-3 text-[16px] font-normal placeholder:text-[#6b6b6b]"
                  />
                </label>
              ))}
            </div>
          )}

          {tab === 'mood' && (
            <div className="flex flex-col gap-4">
              <Choices label="미니홈피 색">
                {(Object.keys(SKINS) as SkinId[]).map((k) => (
                  <Swatch key={k} on={draft.skin === k} name={SKINS[k].name} color={SKINS[k].accent} onClick={() => change((d) => ({ ...d, skin: k }))} />
                ))}
              </Choices>
              <Choices label="배경음악 (누르면 들려요)">
                {TUNE_NAMES.map((name, i) => (
                  <button key={name} type="button" aria-pressed={draft.tune === i} onClick={() => pickTune(i)} className={chip(draft.tune === i)}>
                    ♪ {name}
                  </button>
                ))}
              </Choices>
              {!isNew && (
                <div className="border-t border-[#c9c9c9] pt-3 text-[14px]">
                  {leaving ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="mr-auto">방, 사진, 일촌평, 방명록이 모두 지워지고 되돌릴 수 없어요.</p>
                      <button type="button" className={toolButton} onClick={() => setLeaving(false)}>
                        그냥 살기
                      </button>
                      <button type="button" disabled={busy} className={`${toolButton} !bg-seal text-white`} onClick={() => send('DELETE')}>
                        방 지우고 나가기
                      </button>
                    </div>
                  ) : (
                    <button type="button" className={`${toolButton} text-seal`} onClick={() => setLeaving(true)}>
                      이사 나가기
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="shrink-0 bg-white px-3 py-2 text-[14px] font-bold text-seal">
            {error}
          </p>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => send(isNew ? 'POST' : 'PUT', { unit, settings: draft })}
          className="h-12 shrink-0 rounded-[10px] border-2 border-ink bg-sticker text-[16px] font-bold hover:bg-[#e3c900] disabled:opacity-50"
        >
          {busy ? '저장하는 중' : isNew ? '이 방에 입주하기' : '저장하기'}
        </button>
      </div>
    </div>
  );
}

function Choices({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-[14px] font-bold">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Swatch({ on, name, color, onClick }: { on: boolean; name: string; color: string; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`${chip(on)} flex items-center gap-2`}>
      <span aria-hidden className="h-5 w-5 border border-ink" style={{ backgroundColor: color }} />
      {name}
    </button>
  );
}
