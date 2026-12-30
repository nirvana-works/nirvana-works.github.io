'use client';

import { useEffect, useRef, useState } from 'react';
import { playBgm } from './bgm';
import {
  FLOORS, FLOOR_ITEMS, ITEM_NAMES, LOOKS, MAX_ITEMS, SKINS, TEXT_LIMITS, TUNE_NAMES, WALLS, WALL_ITEMS,
  fitSpot, unitLabel,
  type FloorId, type Home, type HomeSettings, type ItemKind, type LookId, type SkinId, type Spot, type TextKey, type WallId,
} from './homes';
import { skinVars } from './MiniHomePopup';
import { MiniRoom, PersonPicture } from './MiniRoom';
import { VIEW, dragTo, findSpot, isFree, onWall, thingsOf, turned, type Target } from './roomSpace';

const TABS = [
  { id: 'items', label: '가구' },
  { id: 'look', label: '벽·바닥' },
  { id: 'person', label: '사람' },
  { id: 'text', label: '글' },
  { id: 'mood', label: '색·음악' },
] as const;

const FIELDS: { key: TextKey; label: string; hint: string }[] = [
  { key: 'title', label: '미니홈피 제목', hint: '' },
  { key: 'mood', label: '오늘의 기분', hint: '예: 졸림' },
  { key: 'thought', label: '오늘은 무슨 생각을 하시나요?', hint: '적으면 머리 위에 말풍선이 떠요' },
  { key: 'intro', label: '소개', hint: '왼쪽 프로필에 보여요' },
  { key: 'hello', label: '한마디', hint: '방을 누르면 하는 말' },
  { key: 'skill', label: '특기', hint: '' },
  { key: 'likes', label: '좋아하는 것', hint: '' },
  { key: 'dislikes', label: '싫어하는 것', hint: '' },
];

const chip = (on: boolean) => `min-h-[44px] rounded-[7px] border-[1.5px] px-3 text-[14px] font-bold ${on ? 'border-[#d98338] bg-[#ffe3c2]' : 'border-[#c3ccd2] bg-white hover:border-[#7f8f9b]'}`;
const toolButton = 'min-h-[44px] rounded-[7px] border-[1.5px] border-[#93a4b0] bg-white px-3 text-[14px] font-bold disabled:opacity-40';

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
  const [note, setNote] = useState('');
  const [leaving, setLeaving] = useState(false);
  const roomRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; what: Target; start: [number, number]; from: Spot } | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  function change(next: (d: HomeSettings) => HomeSettings) {
    setDraft(next);
    onDirty(true);
  }

  // 화면 좌표를 방 그림의 좌표로
  function toRoom(e: React.PointerEvent): [number, number] {
    const r = roomRef.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * VIEW.w, ((e.clientY - r.top) / r.height) * VIEW.h];
  }

  function place(what: Target, spot: Spot) {
    change((d) => (what === 'person' ? { ...d, person: { ...d.person, ...spot } } : { ...d, items: d.items.map((it, i) => (i === what ? { ...it, ...spot } : it)) }));
  }

  function onGrab(what: Target, e: React.PointerEvent<SVGElement>) {
    if (drag.current) return; // 두 번째 손가락은 무시
    const from = thingsOf(draft).find((t) => t.key === what);
    if (!from) return;
    drag.current = { id: e.pointerId, what, start: toRoom(e), from };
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
    const all = thingsOf(draft);
    const t = all.find((x) => x.key === d.what);
    const spot = t && dragTo(t, d.from, { start: d.start, now: toRoom(e) }, all);
    if (t && spot && (spot.x !== t.x || spot.z !== t.z || spot.dir !== t.dir)) place(d.what, spot);
  }

  const endDrag = (e: React.PointerEvent) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };

  // 방향키: 바닥에서는 네 방향으로 한 걸음, 벽에서는 좌우와 위아래
  function nudge(right: number, down: number) {
    if (!chosen) return;
    const wall = onWall(chosen);
    const along = wall && chosen.dir === 1 ? -right : right;
    const spot = fitSpot(chosen.kind, { dir: chosen.dir, x: chosen.x + along * 0.05, z: chosen.z + (wall ? -down : down) * 0.05 });
    if (isFree({ ...chosen, ...spot }, thingsOf(draft))) place(chosen.key, spot);
  }

  function turn() {
    const spot = chosen && turned(chosen, thingsOf(draft));
    if (spot) place(chosen.key, spot);
    setNote(chosen && !spot ? '자리가 좁아 돌릴 수 없어요. 조금 옮긴 뒤 돌려 보세요.' : '');
  }

  function addItem(kind: ItemKind) {
    if (draft.items.length >= MAX_ITEMS) return;
    const spot = findSpot(kind, thingsOf(draft));
    setNote(spot ? '' : `${ITEM_NAMES[kind]} 놓을 자리가 없어요. 다른 물건을 빼거나 옮겨 주세요.`);
    if (!spot) return;
    change((d) => ({ ...d, items: [...d.items, { kind, ...spot }] }));
    setSelected(draft.items.length);
  }

  function removeItem(index: number) {
    change((d) => ({ ...d, items: d.items.filter((_, i) => i !== index) }));
    setSelected(null);
    setNote('');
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

  const chosen = thingsOf(draft).find((t) => t.key === selected);
  const picked = !chosen ? null : chosen.kind === 'person' ? '사람' : ITEM_NAMES[chosen.kind];

  return (
    <div className="mh-window flex h-[min(92dvh,720px)] flex-col font-sign" style={skinVars(draft.skin)}>
      <div className="flex h-11 shrink-0 items-center pl-4">
        <p className="min-w-0 flex-1 truncate text-[14px] font-bold">
          {unitLabel(unit)} {isNew ? '입주하기' : '방 꾸미기'}
        </p>
        <button type="button" onClick={onCancel} aria-label="닫기" className="grid h-11 w-11 place-items-center text-[17px] font-bold text-[#5b6b77] hover:text-ink">
          ✕
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3 pt-0">
        <div
          ref={roomRef}
          role="group"
          tabIndex={0}
          aria-label="방 미리보기. 물건을 끌어 옮기고, 고른 물건은 방향키로도 움직여요"
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={(e) => {
            const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
            if (!step || selected === null) return;
            e.preventDefault();
            nudge(step[0], step[1]);
          }}
          className="mx-auto w-full max-w-[400px] shrink-0 touch-none select-none overflow-hidden rounded-[8px] border-[1.5px] border-[#93a4b0]"
        >
          <MiniRoom room={draft} bubble={draft.thought} id="edit" selected={selected} onGrab={onGrab} />
        </div>

        <div role="group" aria-label="꾸미기 종류" className="flex shrink-0 gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] flex-1 whitespace-nowrap rounded-[8px] border-[1.5px] border-[#93a4b0] px-1 text-[13px] font-bold ${tab === t.id ? 'bg-[#4d5d69] text-white' : 'bg-white'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-[8px] border-[1.5px] border-[#a3b1bb] bg-white p-3">
          {tab === 'items' && (
            <div className="flex flex-col gap-3">
              <div className="flex min-h-[44px] flex-wrap items-center gap-2 text-[14px]">
                {chosen ? (
                  <>
                    <b className="mr-auto">{picked}</b>
                    <button type="button" className={toolButton} onClick={turn}>
                      {onWall(chosen) ? '옆 벽으로' : '돌리기'}
                    </button>
                    {typeof chosen.key === 'number' && (
                      <button type="button" className={`${toolButton} text-seal`} onClick={() => removeItem(chosen.key as number)}>
                        빼기
                      </button>
                    )}
                  </>
                ) : (
                  <p className="text-[#444]">방 안의 물건이나 사람을 끌어서 옮겨 보세요.</p>
                )}
              </div>
              {note && (
                <p role="status" className="text-[14px] font-bold text-seal">
                  {note}
                </p>
              )}
              {[
                { label: '바닥에 놓기', names: FLOOR_ITEMS },
                { label: '벽에 걸기', names: WALL_ITEMS },
              ].map((g) => (
                <Choices key={g.label} label={g.label}>
                  {(Object.entries(g.names) as [ItemKind, string][]).map(([k, name]) => (
                    <button key={k} type="button" className={`${chip(false)} flex items-center gap-1.5 !pl-1.5 disabled:opacity-40`} disabled={draft.items.length >= MAX_ITEMS} onClick={() => addItem(k)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/minihome/${k}-0.webp`} alt="" loading="lazy" className="h-9 w-9 object-contain" />
                      {name}
                    </button>
                  ))}
                </Choices>
              ))}
              <p className="text-[13px] text-[#555]">
                물건 {draft.items.length}/{MAX_ITEMS}개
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

          {tab === 'person' && (
            <div role="group" aria-label="캐릭터" className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-4 sm:grid-cols-5">
              {(Object.keys(LOOKS) as LookId[]).map((k) => (
                <button key={k} type="button" aria-pressed={draft.person.look === k} onClick={() => change((d) => ({ ...d, person: { ...d.person, look: k } }))} className={`${chip(draft.person.look === k)} flex flex-col items-center gap-1 !px-1 py-2 !text-[13px]`}>
                  <PersonPicture look={k} className="h-[92px] max-w-full" />
                  {LOOKS[k]}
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
                    className="h-11 w-full rounded-[7px] border-[1.5px] border-[#a3b1bb] bg-white px-3 text-[16px] font-normal placeholder:text-[#6b6b6b]"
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
          className="mh-point h-12 shrink-0 !rounded-[10px] text-[16px]"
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
      <span aria-hidden className="h-5 w-5 rounded-[3px] border border-[#7f8f9b]" style={{ backgroundColor: color }} />
      {name}
    </button>
  );
}
