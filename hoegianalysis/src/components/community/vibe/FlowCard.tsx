'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

// 장 하나를 페이지 안의 카드로 보여 준다. 16:9 틀 없이 내용 길이만큼만 높아진다.
// 내용은 폭 1408px 기준 크기로 써 두었고, 카드 폭에 맞춰 통째로 줄이거나 늘린다
const BASE_W = 1408;

export function FlowCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ scale: 0, h: 0 });

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const scale = o.offsetWidth / BASE_W;
      setBox({ scale, h: i.offsetHeight * scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      className={`relative overflow-hidden rounded-[22px] border-[3px] border-ink bg-lime shadow-[0_8px_0_#000] ${className}`}
      style={{ backgroundImage: 'radial-gradient(rgba(0,0,0,0.07) 1.6px, transparent 1.6px)', backgroundSize: '20px 20px' }}
    >
      <div ref={outer} style={{ height: box.h || undefined }}>
        <div
          ref={inner}
          className="break-keep px-14 py-12 text-ink [text-wrap:pretty] [&_h2]:[text-wrap:balance]"
          style={{ width: BASE_W, transform: `scale(${box.scale})`, transformOrigin: 'top left', visibility: box.scale ? 'visible' : 'hidden' }}
        >
          <div className="flex flex-col">{children}</div>
        </div>
      </div>
    </div>
  );
}
