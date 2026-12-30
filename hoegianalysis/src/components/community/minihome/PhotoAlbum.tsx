'use client';

import { useEffect, useRef, useState } from 'react';
import { call } from './api';
import { shrinkPhoto, type Shrunk } from './shrinkPhoto';
import { PHOTO_LIMITS, photoUrl, type Photo } from './social';

const PER_PICK = 10; // 한 번에 고를 수 있는 장수
const button = 'min-h-[44px] rounded-[5px] border border-[#a3b1bb] bg-[#f4f6f7] px-3 text-[13px] font-bold hover:bg-white disabled:opacity-50';
const solid = 'min-h-[44px] rounded-[5px] px-4 text-[13px] font-bold text-white disabled:opacity-50';

type Pending = Shrunk & { key: number; preview: string; caption: string; scrap: boolean };

const day = (iso: string) => new Date(iso).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });

// 사진첩: 작은 사진 목록 → 누르면 큰 사진. 집주인은 여기서 올리고 지우고, 놀러 온 사람은 퍼간다
type Props = { photos: Photo[]; mine: boolean; accent: string; onDone: () => Promise<void>; onVisit: (unit: number) => void };

export function PhotoAlbum({ photos, mine, accent, onDone, onVisit }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const keyRef = useRef(0);
  const previews = useRef(new Set<string>());

  // 창을 닫으면 미리보기 메모리를 돌려준다
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const room = PHOTO_LIMITS.perMember - photos.length - pending.length;
  const index = photos.findIndex((p) => p.id === openId);
  const open = photos[index];

  async function pick(files: File[]) {
    setError('');
    const allowed = files.slice(0, Math.max(0, Math.min(PER_PICK, room)));
    const problems: string[] = [];
    if (files.length > allowed.length) problems.push(`한 번에 ${PER_PICK}장, 모두 ${PHOTO_LIMITS.perMember}장까지라 ${allowed.length}장만 골랐어요.`);
    for (const [i, file] of allowed.entries()) {
      setBusy(`사진 줄이는 중 ${i + 1}/${allowed.length}`);
      try {
        const small = await shrinkPhoto(file);
        const preview = URL.createObjectURL(small.thumb);
        previews.current.add(preview);
        const key = keyRef.current++;
        setPending((list) => [...list, { ...small, key, preview, caption: '', scrap: true }]);
      } catch (err) {
        problems.push((err as Error).message);
      }
    }
    setBusy('');
    setError(problems.join(' '));
  }

  function drop(p: Pending) {
    URL.revokeObjectURL(p.preview);
    previews.current.delete(p.preview);
    setPending((list) => list.filter((x) => x.key !== p.key));
  }

  // 한 장씩 보낸다. 중간에 실패하면 이미 올라간 것은 빼고 남은 것만 화면에 둔다
  async function upload() {
    setError('');
    const queue = pending;
    try {
      for (const [i, p] of queue.entries()) {
        setBusy(`올리는 중 ${i + 1}/${queue.length}`);
        const form = new FormData();
        form.set('full', p.full, 'full.jpg');
        form.set('thumb', p.thumb, 'thumb.jpg');
        form.set('caption', p.caption);
        form.set('scrap', p.scrap ? '1' : '0');
        await call('/photos', 'POST', form);
        drop(p);
      }
    } catch (err) {
      setError((err as Error).message);
    }
    await onDone();
    setBusy('');
  }

  async function change(label: string, job: () => Promise<unknown>) {
    setError('');
    setBusy(label);
    try {
      await job();
      await onDone();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy('');
  }

  function remove(photo: Photo) {
    const ask = photo.from
      ? '퍼온 사진을 내 사진첩에서 뺄까요?'
      : `이 사진을 지울까요? ${photo.takers.length > 0 ? '퍼간 사진첩에서도 사라지고, ' : ''}되돌릴 수 없어요.`;
    if (!window.confirm(ask)) return;
    void change('지우는 중', async () => {
      await call(`/photos/${photo.id}${photo.from ? '/scrap' : ''}`, 'DELETE');
      setOpenId(null);
    });
  }

  const alert = error && (
    <p role="alert" className="mt-2 font-bold text-seal">
      {error}
    </p>
  );

  if (open)
    return (
      <div className="mt-2">
        <div className="mb-2 flex items-center gap-2">
          <button type="button" className={button} onClick={() => setOpenId(null)}>
            ‹ 목록
          </button>
          <span className="ml-auto text-[12px] text-[#555]">
            {index + 1}/{photos.length}
          </span>
          <button type="button" className={button} disabled={index === 0} onClick={() => setOpenId(photos[index - 1].id)}>
            이전
          </button>
          <button type="button" className={button} disabled={index === photos.length - 1} onClick={() => setOpenId(photos[index + 1].id)}>
            다음
          </button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={open.id}
          src={photoUrl(open.id, 'full')}
          alt={open.caption || '사진'}
          className="max-h-[44dvh] min-h-[160px] w-full border border-[#c9c9c9] bg-[#f0f0f0] object-contain"
        />
        <div className="mt-2 flex items-start gap-2">
          <div className="min-w-0 flex-1">
            {open.caption && <p className="break-words font-bold leading-relaxed">{open.caption}</p>}
            <p className="text-[12px] text-[#555]">{day(open.createdAt)}</p>
            {open.from &&
              (open.from.unit === null ? (
                <p className="text-[12px] text-[#555]">{open.from.nickname}님에게서 퍼옴</p>
              ) : (
                <button type="button" onClick={() => onVisit(open.from!.unit!)} className="min-h-[36px] text-left text-[12px] text-[#555] underline underline-offset-2 hover:text-ink">
                  {open.from.nickname}님의 미니홈피에서 퍼옴
                </button>
              ))}
          </div>
          {open.canScrap && (
            <button
              type="button"
              className={solid}
              style={{ backgroundColor: accent }}
              disabled={busy !== ''}
              onClick={() => change('퍼가는 중', () => call(`/photos/${open.id}/scrap`, 'POST'))}
            >
              퍼가기
            </button>
          )}
          {open.canDelete && (
            <button type="button" className={`${button} text-seal`} disabled={busy !== ''} onClick={() => remove(open)}>
              {open.from ? '빼기' : '지우기'}
            </button>
          )}
        </div>
        {mine && !open.from && (
          <label className="flex min-h-[44px] items-center gap-2">
            <input
              type="checkbox"
              checked={open.scrap}
              disabled={busy !== ''}
              onChange={(e) => {
                const scrap = e.target.checked;
                void change('바꾸는 중', () => call(`/photos/${open.id}`, 'PATCH', { scrap }));
              }}
              className="h-5 w-5 accent-[#d98338]"
            />
            퍼가기 허용 <span className="text-[12px] text-[#555]">끄면 이미 퍼간 곳에서도 안 보여요</span>
          </label>
        )}
        {open.takers.length > 0 && (
          <ul aria-label="퍼간 사람" className="mt-2 flex flex-col gap-1 border-t border-dotted border-[#a3b1bb] pt-2">
            {open.takers.map((name, i) => (
              <li key={i} className="break-words">
                퍼가요~♡ <b>{name}</b>
              </li>
            ))}
          </ul>
        )}
        {busy && (
          <p role="status" className="mt-2 font-bold" style={{ color: accent }}>
            {busy}
          </p>
        )}
        {alert}
      </div>
    );

  return (
    <div className="mt-2">
      {mine && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = ''; // 같은 사진을 다시 골라도 알아차리게
                if (files.length > 0) void pick(files);
              }}
            />
            <button type="button" className={button} disabled={busy !== '' || room <= 0} onClick={() => fileRef.current?.click()}>
              + 사진 고르기
            </button>
            <span className="text-[12px] text-[#555]">
              {photos.length}/{PHOTO_LIMITS.perMember}장
            </span>
          </div>
          {pending.length > 0 && (
            <div className="mt-3 border border-[#c9c9c9] bg-[#f7f7f7] p-2.5">
              <ul className="flex flex-col gap-2">
                {pending.map((p) => (
                  <li key={p.key} className="flex flex-wrap items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.preview} alt="" className="h-14 w-14 shrink-0 border border-[#c9c9c9] object-cover" />
                    <input
                      aria-label="사진 설명"
                      value={p.caption}
                      maxLength={PHOTO_LIMITS.caption}
                      disabled={busy !== ''}
                      placeholder="설명 (안 써도 돼요)"
                      onChange={(e) => setPending((list) => list.map((x) => (x.key === p.key ? { ...x, caption: e.target.value } : x)))}
                      className="h-11 min-w-0 flex-1 border border-[#8a8a8a] bg-white px-2.5 text-[16px] placeholder:text-[#6b6b6b]"
                    />
                    <button type="button" aria-label="이 사진 빼기" disabled={busy !== ''} onClick={() => drop(p)} className="grid h-11 w-9 shrink-0 place-items-center text-[#555] hover:text-seal">
                      ✕
                    </button>
                    <label className="flex min-h-[40px] w-full items-center gap-2">
                      <input
                        type="checkbox"
                        checked={p.scrap}
                        disabled={busy !== ''}
                        onChange={(e) => {
                          const scrap = e.target.checked;
                          setPending((list) => list.map((x) => (x.key === p.key ? { ...x, scrap } : x)));
                        }}
                        className="h-5 w-5 accent-[#d98338]"
                      />
                      친구들이 퍼가도 돼요
                    </label>
                  </li>
                ))}
              </ul>
              <button type="button" disabled={busy !== ''} onClick={upload} className={`${solid} mt-2.5 w-full`} style={{ backgroundColor: accent }}>
                {pending.length}장 올리기
              </button>
            </div>
          )}
          {busy && (
            <p role="status" className="mt-2 font-bold" style={{ color: accent }}>
              {busy}
            </p>
          )}
        </>
      )}
      {alert}
      {photos.length === 0 && pending.length === 0 && !busy && <p className="py-6 text-center text-[#555]">아직 사진이 없어요.</p>}
      <ul className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
        {photos.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpenId(p.id)} aria-label={p.caption ? `사진 크게 보기: ${p.caption}` : '사진 크게 보기'} className="relative block w-full border border-[#c9c9c9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl(p.id, 'thumb')} alt="" loading="lazy" className="aspect-square w-full bg-[#f0f0f0] object-cover" />
              {p.from && <span className="absolute bottom-0 left-0 bg-[#2f3438]/75 px-1.5 py-0.5 text-[11px] font-bold text-white">퍼옴</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
