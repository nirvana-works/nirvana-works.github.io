'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { BouquetLetter } from '@/lib/bouquetTypes';

// 받는 사람 화면: 먼저 이름이 적힌 표지, 누르면 꽃이 피고 편지가 써진다.
// 꽃다발은 public/bouquet/flowers.html 이 그리고, 편지는 postMessage로 넘긴다
export function BouquetOpen({ letter }: { letter: BouquetLetter }) {
  const [open, setOpen] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  const send = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'bouquet-letter', ...letter }, window.location.origin);
  }, [letter]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'bouquet-ready') send();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [send]);

  if (open) {
    return (
      <iframe ref={frame} src="/bouquet/flowers.html" title="글자로 그린 꽃다발과 편지" onLoad={send} className="h-full w-full border-0" />
    );
  }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-6 text-center">
      <h1 className="text-[34px] font-bold leading-snug">
        <span className="text-[#ffb9c8]">{letter.to}</span>에게
        <br />
        꽃다발이 도착했어요
      </h1>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-14 rounded-[8px] bg-[#e9a3b2] px-8 font-body text-[17px] font-bold text-[#2a0d14] hover:bg-[#f3b7c4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        꽃다발 받기
      </button>
    </div>
  );
}
