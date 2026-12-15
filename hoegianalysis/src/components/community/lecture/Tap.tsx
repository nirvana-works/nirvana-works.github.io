'use client';

import { useState, type ReactNode } from 'react';

// 발표 중 눌러야 나오는 칸. 누르기 전에는 자리만 잡아 두고(크기 그대로) 점선 덮개를 보여 준다
export function Tap({ children, label = '눌러서 보기', className = '' }: { children: ReactNode; label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`relative ${className}`}>
      <div className={open ? '[animation:pop-in_0.5s_cubic-bezier(.3,1.5,.5,1)_both]' : 'invisible'} aria-hidden={!open}>
        {children}
      </div>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="absolute inset-0 grid place-items-center rounded-[18px] border-[3px] border-dashed border-ink bg-white/45 transition-colors hover:bg-white/80"
        >
          <span className="rounded-full border-[3px] border-ink bg-sticker px-6 py-2 text-[24px] font-black shadow-[0_5px_0_#000]">👆 {label}</span>
        </button>
      )}
    </div>
  );
}
