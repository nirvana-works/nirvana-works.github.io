'use client';

import { useEffect, useRef, useState } from 'react';
import { fieldClass, primaryButtonClass, stickerButtonClass } from '@/components/community/formStyles';
import { BOUQUET_MESSAGE_MAX, BOUQUET_NAME_MAX } from '@/lib/bouquetTypes';
import { drawCard } from './card';

type Made = { url: string; image: string; file: File; to: string };

// 놀이터의 꽃다발 편지: 편지를 쓰면 QR 카드가 나온다
export function BouquetMaker() {
  const [to, setTo] = useState('');
  const [message, setMessage] = useState('');
  const [from, setFrom] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [made, setMade] = useState<Made | null>(null);
  const [canShare, setCanShare] = useState(false);
  const result = useRef<HTMLHeadingElement>(null);
  const pending = useRef<{ key: string; id: string } | null>(null); // 그림만 실패했을 때 편지를 두 번 저장하지 않게

  useEffect(() => {
    if (!made) return;
    setCanShare(!!navigator.canShare?.({ files: [made.file] }));
    result.current?.focus();
    return () => URL.revokeObjectURL(made.image);
  }, [made]);

  async function make(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote('');
    try {
      const letter = { to: to.trim(), message: message.trim(), from: from.trim() };
      const key = JSON.stringify(letter);
      if (pending.current?.key !== key) {
        const res = await fetch('/api/bouquet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: key });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error);
        pending.current = { key, id: data.id };
      }
      const url = `${window.location.origin}/bouquet/${pending.current.id}`;
      const blob = await drawCard(url, letter.to, letter.from);
      setMade({ url, image: URL.createObjectURL(blob), file: new File([blob], 'bouquet-qr.png', { type: 'image/png' }), to: letter.to });
    } catch (err) {
      setNote((err instanceof Error && /[가-힣]/.test(err.message) && err.message) || '꽃다발을 만들지 못했어요. 다시 눌러 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    if (!made) return;
    try {
      await navigator.share({ files: [made.file] });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setNote('보내기 창을 열지 못했어요. 그림을 저장해서 보내 주세요.');
    }
  }

  async function copy() {
    if (!made) return;
    try {
      await navigator.clipboard.writeText(made.url);
      setNote('링크를 복사했어요.');
    } catch {
      setNote(`링크를 직접 복사해 주세요: ${made.url}`);
    }
  }

  function again() {
    setMade(null);
    setTo('');
    setMessage('');
    setNote('');
    pending.current = null;
  }

  const status = (
    <p role="status" className="min-h-[22px] break-all text-[14px] font-bold">
      {note}
    </p>
  );

  if (made) {
    return (
      <section className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={made.image} alt={`${made.to}에게 보내는 꽃다발 QR 카드`} className="w-full rounded-[12px]" />
        <div className="flex flex-col gap-3">
          <h2 ref={result} tabIndex={-1} className="text-[22px] font-black leading-tight focus:outline-none">
            {made.to}에게 보낼 꽃다발이 완성됐어요
          </h2>
          <p className="text-[14px] leading-relaxed text-inkMuted">
            받는 사람이 QR을 찍으면 꽃이 피고, 다 피면 편지가 나와요. 회원이 아니어도 열 수 있어요.
          </p>
          {canShare && (
            <button type="button" onClick={share} className={primaryButtonClass}>
              QR 카드 보내기
            </button>
          )}
          <a href={made.image} download="bouquet-qr.png" className={stickerButtonClass}>
            그림으로 저장
          </a>
          <button type="button" onClick={copy} className={`${stickerButtonClass} !bg-white`}>
            링크 복사
          </button>
          <a href={made.url} target="_blank" rel="noopener" className={`${stickerButtonClass} !bg-white`}>
            받는 화면 미리 보기
          </a>
          <button type="button" onClick={again} className="h-11 text-[15px] font-bold underline underline-offset-4">
            하나 더 만들기
          </button>
          {status}
        </div>
      </section>
    );
  }

  return (
    <div className="grid items-start gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/bouquet/poster.webp"
        alt="rose, lily, I love you 같은 글자로 그린 꽃다발"
        width={966}
        height={1176}
        className="max-h-[42vh] w-full rounded-[12px] bg-black object-contain p-2 sm:max-h-none"
      />
      <form onSubmit={make} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-[15px] font-bold">
          To.
          <input required maxLength={BOUQUET_NAME_MAX} value={to} onChange={(e) => setTo(e.target.value)} placeholder="받는 사람" autoComplete="off" className={fieldClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-[15px] font-bold">
          <span className="flex justify-between">
            메시지
            <span className="font-normal text-inkMuted">
              {message.length}/{BOUQUET_MESSAGE_MAX}
            </span>
          </span>
          <textarea
            required
            rows={6}
            maxLength={BOUQUET_MESSAGE_MAX}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="꽃이 다 피면 이 글이 한 글자씩 나타나요"
            className={`${fieldClass} !h-auto resize-y py-2.5 font-normal leading-relaxed`}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[15px] font-bold">
          From.
          <input required maxLength={BOUQUET_NAME_MAX} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="보내는 사람" autoComplete="off" className={fieldClass} />
        </label>
        <button type="submit" disabled={busy} className={primaryButtonClass}>
          {busy ? '꽃다발 묶는 중…' : '꽃다발 만들기'}
        </button>
        <p className="text-[13px] leading-relaxed text-inkMuted">주소를 아는 사람은 누구나 편지를 볼 수 있어요. 비밀번호 같은 민감한 내용은 적지 마세요.</p>
        {status}
      </form>
    </div>
  );
}
