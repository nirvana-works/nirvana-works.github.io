'use client';

import { useState } from 'react';
import { call } from './api';
import { SOCIAL_LIMITS, type Post, type PostKind, type Relation, type Reply } from './social';

export const small = 'min-h-[44px] rounded-[5px] border border-[#a3b1bb] bg-[#f4f6f7] px-3 text-[13px] font-bold hover:bg-white disabled:opacity-50';
const solid = 'min-h-[44px] rounded-[5px] px-4 text-[13px] font-bold text-white disabled:opacity-50';
export const input = 'w-full rounded-[5px] border border-[#a3b1bb] bg-white px-2.5 text-[16px] placeholder:text-[#6b6b6b]';

export function when(iso: string): string {
  const d = new Date(iso);
  const opt = { timeZone: 'Asia/Seoul' } as const;
  return `${d.toLocaleDateString('ko-KR', { ...opt, month: '2-digit', day: '2-digit' })} ${d.toLocaleTimeString('ko-KR', { ...opt, hour: '2-digit', minute: '2-digit', hour12: false })}`;
}

export const Alert = ({ children }: { children: string }) =>
  children ? (
    <p role="alert" className="mt-1.5 font-bold text-seal">
      {children}
    </p>
  ) : null;

// 보내는 동안 버튼을 막고 오류 문장을 보관한다
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(job: () => Promise<unknown>): Promise<boolean> {
    if (busy) return false;
    setBusy(true);
    setError('');
    try {
      await job();
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}

// 일촌평 한 줄 또는 방명록 쓰기
export function PostForm({ unit, kind, accent, onDone }: { unit: number; kind: PostKind; accent: string; onDone: () => Promise<void> }) {
  const [body, setBody] = useState('');
  const [secret, setSecret] = useState(false);
  const { busy, error, run } = useAction();
  const name = kind === 'comment' ? '일촌평' : '방명록';

  return (
    <form
      className="mt-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!body.trim()) return;
        const sent = await run(async () => {
          await call(`/${unit}/posts`, 'POST', { kind, body, secret });
        });
        if (!sent) return;
        setBody('');
        setSecret(false);
        await onDone();
      }}
    >
      {kind === 'comment' ? (
        <div className="flex gap-1.5">
          <input aria-label={name} value={body} maxLength={SOCIAL_LIMITS.comment} onChange={(e) => setBody(e.target.value)} placeholder="일촌평 한마디" className={`${input} h-11 min-w-0 flex-1`} />
          <button type="submit" disabled={busy || !body.trim()} className="mh-point min-h-[44px] shrink-0 px-4 text-[13px]">
            등록
          </button>
        </div>
      ) : (
        <>
          <textarea aria-label={name} value={body} maxLength={SOCIAL_LIMITS.guest} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="다녀간 흔적을 남겨 주세요" className={`${input} block resize-none py-2`} />
          <div className="mt-1.5 flex items-center gap-3">
            <label className="flex min-h-[44px] items-center gap-2 font-bold">
              <input type="checkbox" checked={secret} onChange={(e) => setSecret(e.target.checked)} className="h-5 w-5" />
              비밀이야
            </label>
            <span className="ml-auto text-[12px] text-[#555]">
              {[...body].length}/{SOCIAL_LIMITS.guest}
            </span>
            <button type="submit" disabled={busy || !body.trim()} className="mh-point min-h-[44px] px-4 text-[13px]">
              등록
            </button>
          </div>
        </>
      )}
      <Alert>{error}</Alert>
    </form>
  );
}

// 글 하나에 달린 댓글과 댓글 쓰기 (방명록·일기장·게시판)
export function Replies({ postId, replies, canWrite, accent, onDone }: { postId: string; replies: Reply[]; canWrite: boolean; accent: string; onDone: () => Promise<void> }) {
  const [writing, setWriting] = useState(false);
  const [body, setBody] = useState('');
  const { busy, error, run } = useAction();
  if (replies.length === 0 && !canWrite) return null;

  async function remove(r: Reply) {
    if (!window.confirm('이 댓글을 지울까요? 되돌릴 수 없어요.')) return;
    if (await run(() => call(`/replies/${r.id}`, 'DELETE'))) await onDone();
  }

  return (
    <div className="border-t border-dotted border-[#b4bfc6] bg-[#f7f9fa] px-2.5 py-1">
      {replies.length > 0 && (
        <ul aria-label="댓글">
          {replies.map((r) => (
            <li key={r.id} className="flex items-start gap-1">
              <p className="min-w-0 flex-1 break-words py-1.5 leading-relaxed">
                <span aria-hidden className="text-[#66717a]">└ </span>
                <b style={{ color: accent }}>{r.author}</b> {r.body} <span className="whitespace-nowrap text-[12px] text-[#66717a]">({when(r.createdAt)})</span>
              </p>
              {r.canDelete && (
                <button type="button" disabled={busy} onClick={() => remove(r)} aria-label={`${r.author}의 댓글 지우기`} className="grid h-8 w-8 shrink-0 place-items-center text-[14px] text-[#555] hover:text-seal">
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canWrite &&
        (writing ? (
          <form
            className="flex gap-1.5 py-1.5"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!body.trim()) return;
              if (!(await run(() => call('/replies', 'POST', { postId, body })))) return;
              setBody('');
              setWriting(false);
              await onDone();
            }}
          >
            <input autoFocus aria-label="댓글" value={body} maxLength={SOCIAL_LIMITS.reply} onChange={(e) => setBody(e.target.value)} placeholder="댓글 쓰기" className={`${input} h-11 min-w-0 flex-1`} />
            <button type="submit" disabled={busy || !body.trim()} className="mh-point min-h-[44px] shrink-0 px-4 text-[13px]">
              등록
            </button>
          </form>
        ) : (
          <button type="button" onClick={() => setWriting(true)} className="min-h-[36px] text-[12px] font-bold text-[#4d5d69] hover:underline">
            댓글 달기
          </button>
        ))}
      <Alert>{error}</Alert>
    </div>
  );
}

type ListProps = { posts: Post[]; kind: PostKind; canReply?: boolean; accent: string; onDone: () => Promise<void> };

export function PostList({ posts, kind, canReply = false, accent, onDone }: ListProps) {
  const { busy, error, run } = useAction();

  async function remove(post: Post) {
    if (!window.confirm('이 글을 지울까요? 되돌릴 수 없어요.')) return;
    if (await run(() => call(`/posts/${post.id}`, 'DELETE'))) await onDone();
  }
  const trash = (p: Post) =>
    p.canDelete && (
      <button type="button" disabled={busy} onClick={() => remove(p)} aria-label={`${p.author}의 글 지우기`} className="grid h-8 w-8 shrink-0 place-items-center text-[14px] text-[#555] hover:text-seal">
        ✕
      </button>
    );

  if (posts.length === 0)
    return <p className="py-6 text-center text-[#555]">{kind === 'comment' ? '아직 일촌평이 없어요.' : '아직 방명록이 없어요. 첫 글의 주인공이 되어 보세요.'}</p>;

  return (
    <>
      <Alert>{error}</Alert>
      <ul className={`mt-2 flex flex-col ${kind === 'comment' ? 'rounded-[6px] border border-[#c3ccd2] px-2.5' : 'gap-3'}`}>
        {posts.map((p) =>
          kind === 'comment' ? (
            <li key={p.id} className="flex items-start gap-1 border-b border-dotted border-[#b4bfc6] last:border-b-0">
              <p className="min-w-0 flex-1 break-words py-1.5 leading-relaxed">
                <b style={{ color: accent }}>
                  [{p.authorTitle && `${p.authorTitle} `}
                  {p.author}]
                </b>{' '}
                {p.body} <span className="whitespace-nowrap text-[12px] text-[#66717a]">({when(p.createdAt)})</span>
              </p>
              {trash(p)}
            </li>
          ) : (
            <li key={p.id} className="overflow-hidden rounded-[6px] border border-[#c3ccd2]">
              <div className="flex min-h-[36px] items-center gap-2 bg-[#eef2f4] pl-2.5">
                <b className="min-w-0 break-words py-1.5">
                  {p.author}
                  {p.authorTitle && <span style={{ color: accent }}> ({p.authorTitle})</span>}
                </b>
                <span className="ml-auto shrink-0 py-2 pr-1 text-[12px] text-[#555]">{when(p.createdAt)}</span>
                {trash(p)}
              </div>
              <p className={`whitespace-pre-wrap break-words px-2.5 py-3 leading-relaxed ${p.body === null ? 'text-[#555]' : ''}`}>
                {p.secret && <b style={{ color: accent }}>🔒 비밀이야{p.body !== null && ' '}</b>}
                {p.body}
              </p>
              <Replies postId={p.id} replies={p.replies} canWrite={canReply && p.body !== null} accent={accent} onDone={onDone} />
            </li>
          ),
        )}
      </ul>
    </>
  );
}

// 집주인과 나의 일촌 상태: 신청, 취소, 받기·거절, 끊기
export function IlchonPane({ unit, owner, relation, accent, onDone }: { unit: number; owner: string; relation: Relation; accent: string; onDone: () => Promise<void> }) {
  const [mine, setMine] = useState('');
  const [theirs, setTheirs] = useState('');
  const { busy, error, run } = useAction();

  if (relation.state === 'self' || relation.state === 'unavailable') return null;

  if (relation.state === 'none')
    return (
      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run(() => call('/ilchon', 'POST', { unit, mine, theirs }))) await onDone();
        }}
      >
        <p className="leading-relaxed">서로를 부를 일촌명을 정해 주세요. {owner}님이 받아 주면 일촌이 되고 일촌평을 쓸 수 있어요.</p>
        <label className="flex flex-col gap-1 font-bold">
          {owner}님에게 나는
          <input required value={mine} maxLength={SOCIAL_LIMITS.title} onChange={(e) => setMine(e.target.value)} placeholder="예: 회식메이트" className={`${input} h-11 font-normal`} />
        </label>
        <label className="flex flex-col gap-1 font-bold">
          나에게 {owner}님은
          <input required value={theirs} maxLength={SOCIAL_LIMITS.title} onChange={(e) => setTheirs(e.target.value)} placeholder="예: 족보요정" className={`${input} h-11 font-normal`} />
        </label>
        <button type="submit" disabled={busy || !mine.trim() || !theirs.trim()} className={solid} style={{ backgroundColor: accent }}>
          일촌 신청하기
        </button>
        <Alert>{error}</Alert>
      </form>
    );

  const remove = async (ask?: string) => {
    if (ask && !window.confirm(ask)) return;
    if (await run(() => call(`/ilchon/${relation.id}`, 'DELETE'))) await onDone();
  };

  return (
    <div className="mt-3 flex flex-col gap-3">
      <p className="leading-relaxed">
        {relation.state === 'sent' && `${owner}님이 받아 주기를 기다리고 있어요.`}
        {relation.state === 'received' && `${owner}님이 일촌을 신청했어요.`}
        {relation.state === 'ilchon' && `${owner}님과 일촌이에요.`}
      </p>
      <Titles owner={owner} mine={relation.mine} theirs={relation.theirs} accent={accent} />
      <div className="flex flex-wrap gap-2">
        {relation.state === 'received' && (
          <button
            type="button"
            disabled={busy}
            className={solid}
            style={{ backgroundColor: accent }}
            onClick={async () => {
              if (await run(() => call(`/ilchon/${relation.id}`, 'POST'))) await onDone();
            }}
          >
            일촌 맺기
          </button>
        )}
        <button type="button" disabled={busy} className={small} onClick={() => remove(relation.state === 'ilchon' ? `${owner}님과 일촌을 끊을까요?` : undefined)}>
          {{ sent: '신청 취소', received: '거절', ilchon: '일촌 끊기' }[relation.state]}
        </button>
      </div>
      <Alert>{error}</Alert>
    </div>
  );
}

export function Titles({ owner, mine, theirs, accent }: { owner: string; mine: string; theirs: string; accent?: string }) {
  return (
    <p className="break-words leading-relaxed">
      나는 <b style={{ color: accent }}>{mine}</b>, {owner}님은 <b style={{ color: accent }}>{theirs}</b>
    </p>
  );
}

// 받은 일촌 신청 한 건 (내 미니홈피 위쪽)
export function RequestCard({ id, nickname, mine, theirs, onDone }: { id: string; nickname: string; mine: string; theirs: string; onDone: () => void }) {
  const { busy, error, run } = useAction();
  const answer = async (method: 'POST' | 'DELETE') => {
    if (await run(() => call(`/ilchon/${id}`, method))) onDone();
  };
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[10px] border-[1.5px] border-[#93a4b0] bg-white p-3 text-[14px]">
      <div className="min-w-[180px] flex-1">
        <p className="font-bold">{nickname}님이 일촌을 신청했어요</p>
        <Titles owner={nickname} mine={mine} theirs={theirs} />
      </div>
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={() => answer('POST')} className="mh-point min-h-[44px] px-4">
          일촌 맺기
        </button>
        <button type="button" disabled={busy} onClick={() => answer('DELETE')} className="min-h-[44px] rounded-[5px] border border-[#a3b1bb] bg-white px-4 font-bold disabled:opacity-50">
          거절
        </button>
      </div>
      <Alert>{error}</Alert>
    </li>
  );
}
