'use client';

import { useCallback, useEffect, useState } from 'react';
import { call } from './api';
import { Alert, input, Replies, small, useAction, when } from './SocialParts';
import { ENTRY_LIMITS, ENTRY_SCOPES, WEATHERS, type Entry, type EntryKind, type EntryPage, type EntryScope } from './social';

const NAME = { diary: '일기', board: '글' } as const;
const EMPTY = { diary: '아직 쓴 일기가 없어요.', board: '아직 올린 글이 없어요.' } as const;

const seoulToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const longDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('ko-KR', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
const scopeLabel = (scope: EntryScope) => ENTRY_SCOPES.find((s) => s.id === scope)!.label;

type Props = { unit: number; kind: EntryKind; mine: boolean; canWrite: boolean; accent: string; onChanged: () => Promise<void> };

// 일기장은 날짜별로 펼쳐 보이고, 게시판은 제목 목록에서 하나씩 연다. 글은 집주인만 쓴다
export function EntryBoard({ unit, kind, mine, canWrite, accent, onChanged }: Props) {
  const [data, setData] = useState<EntryPage | null>(null);
  const [loadError, setLoadError] = useState('');
  const [writing, setWriting] = useState<Entry | 'new' | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const { busy, error, run } = useAction();

  const load = useCallback(
    async (page: number) => {
      setLoadError('');
      try {
        setData(await call<EntryPage>(`/${unit}/entries?kind=${kind}&page=${page}`, 'GET'));
      } catch (err) {
        setLoadError((err as Error).message);
      }
    },
    [unit, kind],
  );
  useEffect(() => void load(1), [load]);

  if (writing)
    return (
      <EntryForm
        unit={unit}
        kind={kind}
        entry={writing === 'new' ? null : writing}
        onCancel={() => setWriting(null)}
        onSaved={async () => {
          await Promise.all([load(writing === 'new' ? 1 : (data?.page ?? 1)), onChanged()]);
          setWriting(null);
        }}
      />
    );

  if (loadError)
    return (
      <div className="py-6 text-center">
        <Alert>{loadError}</Alert>
        <button type="button" className={`${small} mt-2`} onClick={() => load(data?.page ?? 1)}>
          다시 불러오기
        </button>
      </div>
    );
  if (!data) return <p className="py-6 text-center text-[#555]">불러오는 중</p>;

  async function remove(entry: Entry) {
    if (!window.confirm(`이 ${NAME[kind]}${kind === 'diary' ? '를' : '을'} 지울까요? 댓글도 함께 지워지고 되돌릴 수 없어요.`)) return;
    const done = await run(() => call(`/entries/${entry.id}`, 'DELETE'));
    if (!done) return;
    setOpenId(null);
    await Promise.all([load(data!.page), onChanged()]);
  }

  const detail = (e: Entry) => (
    <>
      <p className="whitespace-pre-wrap break-words px-3 py-3 leading-[1.8]">{e.body}</p>
      {(mine || e.canDelete) && (
        <div className="flex justify-end gap-1.5 px-2 pb-2">
          {mine && (
            <button type="button" className={small} disabled={busy} onClick={() => setWriting(e)}>
              고치기
            </button>
          )}
          <button type="button" className={`${small} text-seal`} disabled={busy} onClick={() => remove(e)}>
            지우기
          </button>
        </div>
      )}
      <Replies postId={e.id} replies={e.replies} canWrite={canWrite} accent={accent} onDone={() => load(data.page)} />
    </>
  );

  const open = kind === 'board' ? data.entries.find((e) => e.id === openId) : undefined;
  if (open)
    return (
      <div className="mt-2">
        <button type="button" className={small} onClick={() => setOpenId(null)}>
          ‹ 목록
        </button>
        <Alert>{error}</Alert>
        <article className="mt-2 overflow-hidden rounded-[6px] border border-[#c3ccd2]">
          <header className="bg-[#eef2f4] px-3 py-2">
            <h4 className="break-words text-[15px] font-bold">{open.title}</h4>
            <p className="mt-0.5 text-[12px] text-[#555]">
              {when(open.createdAt)} · {scopeLabel(open.scope)}
            </p>
          </header>
          {detail(open)}
        </article>
      </div>
    );

  return (
    <div className="mt-2">
      {mine && (
        <button type="button" onClick={() => setWriting('new')} className="mh-point min-h-[44px] px-5">
          {NAME[kind]} 쓰기
        </button>
      )}
      <Alert>{error}</Alert>
      {data.entries.length === 0 && <p className="py-6 text-center text-[#555]">{EMPTY[kind]}</p>}

      {kind === 'diary' ? (
        <ul className="mt-3 flex flex-col gap-3">
          {data.entries.map((e) => (
            <li key={e.id} className="overflow-hidden rounded-[6px] border border-[#c3ccd2]">
              <p className="flex flex-wrap items-center gap-x-2 bg-[#eef2f4] px-3 py-2">
                <b>{longDay(e.day)}</b>
                {e.weather && <span>{e.weather}</span>}
                <span className="ml-auto text-[12px] text-[#555]">{scopeLabel(e.scope)}</span>
              </p>
              {detail(e)}
            </li>
          ))}
        </ul>
      ) : (
        data.entries.length > 0 && (
          <ul className="mt-3 border-t-[1.5px] border-[#93a4b0]">
            {data.entries.map((e) => (
              <li key={e.id} className="border-b border-dotted border-[#b4bfc6]">
                <button type="button" onClick={() => setOpenId(e.id)} className="flex min-h-[46px] w-full items-center gap-2 px-1.5 py-2 text-left hover:bg-[#f4f6f7]">
                  <span className="min-w-0 flex-1 break-words">
                    {e.title} {e.replies.length > 0 && <b style={{ color: accent }}>[{e.replies.length}]</b>}
                    {e.scope !== 'all' && <span className="text-[12px] text-[#555]"> {scopeLabel(e.scope)}</span>}
                  </span>
                  <span className="shrink-0 text-[12px] text-[#555]">{when(e.createdAt).split(' ').slice(0, 2).join(' ')}</span>
                </button>
              </li>
            ))}
          </ul>
        )
      )}

      {data.pages > 1 && (
        <nav aria-label={`${NAME[kind]} 쪽 넘기기`} className="mt-3 flex items-center justify-center gap-3">
          <button type="button" className={small} disabled={data.page <= 1} onClick={() => load(data.page - 1)}>
            이전
          </button>
          <span>
            {data.page}/{data.pages}
          </span>
          <button type="button" className={small} disabled={data.page >= data.pages} onClick={() => load(data.page + 1)}>
            다음
          </button>
        </nav>
      )}
    </div>
  );
}

type Draft = { title: string; body: string; weather: string; scope: EntryScope; day: string };

function readDraft(key: string): Partial<Draft> {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? '{}') as Partial<Draft>;
  } catch {
    return {};
  }
}
function keepDraft(key: string, draft: Draft | null) {
  try {
    if (draft) sessionStorage.setItem(key, JSON.stringify(draft));
    else sessionStorage.removeItem(key);
  } catch {
    // 저장소를 막아 둔 브라우저에서는 임시 보관 없이 쓴다
  }
}

// 쓰던 글은 이 탭에 잠깐 보관해, 다른 메뉴를 눌렀다 와도 이어 쓸 수 있다
function EntryForm({ unit, kind, entry, onCancel, onSaved }: { unit: number; kind: EntryKind; entry: Entry | null; onCancel: () => void; onSaved: () => Promise<void> }) {
  const key = `mh-draft-${unit}-${entry?.id ?? kind}`;
  const [start] = useState<Draft>(() => ({
    title: entry?.title ?? '',
    body: entry?.body ?? '',
    weather: entry?.weather ?? '',
    scope: entry?.scope ?? 'all',
    day: entry?.day ?? seoulToday(),
  }));
  const [f, setF] = useState<Draft>(() => ({ ...start, ...readDraft(key) }));
  const { busy, error, run } = useAction();

  function set(change: Partial<Draft>) {
    const next = { ...f, ...change };
    setF(next);
    keepDraft(key, next);
  }

  function cancel() {
    if (f.body !== start.body || f.title !== start.title) {
      if (!window.confirm('쓰던 내용이 사라져요. 그만 쓸까요?')) return;
    }
    keepDraft(key, null);
    onCancel();
  }

  const ready = f.body.trim() && (kind === 'diary' || f.title.trim());
  const field = `${input} h-11`;

  return (
    <form
      className="mt-3 flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!ready) return;
        const sent = await run(() => (entry ? call(`/entries/${entry.id}`, 'PATCH', f) : call('/entries', 'POST', { ...f, kind })));
        if (!sent) return;
        keepDraft(key, null);
        await onSaved();
      }}
    >
      {kind === 'diary' ? (
        <div className="flex gap-2">
          <label className="flex min-w-0 flex-[3] flex-col gap-1 font-bold">
            날짜
            <input type="date" required value={f.day} max={seoulToday()} onChange={(e) => set({ day: e.target.value })} className={`${field} min-w-0 font-normal`} />
          </label>
          <label className="flex min-w-0 flex-[2] flex-col gap-1 font-bold">
            날씨
            <select value={f.weather} onChange={(e) => set({ weather: e.target.value })} className={`${field} font-normal`}>
              <option value="">안 적기</option>
              {WEATHERS.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </label>
        </div>
      ) : (
        <label className="flex flex-col gap-1 font-bold">
          제목
          <input value={f.title} maxLength={ENTRY_LIMITS.title} onChange={(e) => set({ title: e.target.value })} className={`${field} font-normal`} />
        </label>
      )}
      <label className="flex flex-col gap-1 font-bold">
        내용
        <textarea
          value={f.body}
          maxLength={ENTRY_LIMITS.body}
          rows={8}
          onChange={(e) => set({ body: e.target.value })}
          placeholder={kind === 'diary' ? '오늘 하루는 어땠나요?' : ''}
          className={`${input} block resize-none py-2 font-normal leading-relaxed`}
        />
      </label>
      <fieldset className="flex flex-wrap gap-x-4">
        <legend className="font-bold">누구에게 보일까요?</legend>
        {ENTRY_SCOPES.map((s) => (
          <label key={s.id} className="flex min-h-[44px] items-center gap-1.5">
            <input type="radio" name="mh-scope" checked={f.scope === s.id} onChange={() => set({ scope: s.id })} className="h-5 w-5 accent-[#d98338]" />
            {s.label}
          </label>
        ))}
      </fieldset>
      <div className="flex items-center justify-end gap-2">
        <span className="mr-auto text-[12px] text-[#555]">
          {[...f.body].length.toLocaleString('ko-KR')}/{ENTRY_LIMITS.body.toLocaleString('ko-KR')}
        </span>
        <button type="button" className={small} disabled={busy} onClick={cancel}>
          취소
        </button>
        <button type="submit" disabled={busy || !ready} className="mh-point min-h-[44px] px-5">
          {entry ? '고치기' : '올리기'}
        </button>
      </div>
      <Alert>{error}</Alert>
    </form>
  );
}
