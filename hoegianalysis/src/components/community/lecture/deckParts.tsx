// 강의·발표 슬라이드에 함께 쓰는 포스터 부품 (1600×900 캔버스 기준 크기)

import type { ReactNode } from 'react';

export type Slide = { title: string; part: string; body: ReactNode };

/* ───────────────────────── 포스터 부품 ───────────────────────── */

// 노란 형광펜 (원본의 노랑 강조)
export function Mark({ children }: { children: ReactNode }) {
  return <span className="bg-sticker px-[0.18em] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">{children}</span>;
}

// 파랑 글씨 (원본의 주황 강조)
export function Blue({ children }: { children: ReactNode }) {
  return <span className="text-cube">{children}</span>;
}

export function Kicker({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <p className={`mb-5 inline-flex ${center ? "self-center" : "self-start"} rounded-full border-[3px] border-ink bg-white px-5 py-1.5 font-latin text-[17px] font-semibold tracking-[0.16em]`}>
      {children}
    </p>
  );
}

export function H2({ children, size = 52, className = '' }: { children: ReactNode; size?: number; className?: string }) {
  return (
    <h2 className={`mb-7 font-black leading-[1.22] tracking-[-0.02em] ${className}`} style={{ fontSize: size }}>
      {children}
    </h2>
  );
}

export type Tone = 'white' | 'yellow' | 'blue' | 'ink' | 'red' | 'olive';
export const TONE_BG: Record<Tone, string> = {
  white: 'bg-white text-ink',
  yellow: 'bg-sticker text-ink',
  blue: 'bg-cube text-white',
  ink: 'bg-ink text-white',
  red: 'bg-seal text-white',
  olive: 'bg-inkMuted text-white',
};

export function Card({ tone = 'white', className = '', children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return <div className={`rounded-[18px] border-[3px] border-ink shadow-[0_6px_0_#000] ${TONE_BG[tone]} ${className}`}>{children}</div>;
}

// 카드 위의 색 딱지 (원본의 색 띠 대신)
export function Chip({ tone, children, className = '' }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center rounded-full border-[3px] border-ink px-3.5 py-0.5 text-[16px] font-black ${TONE_BG[tone]} ${className}`}>{children}</span>;
}

// 노란 말풍선 박스 (원본의 노랑 테두리 콜아웃)
export function Callout({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <Card tone="yellow" className={`px-6 py-4 text-[21px] leading-[1.6] ${className}`}>
      {children}
    </Card>
  );
}

export function Foot({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`mt-3 text-[15px] leading-[1.55] text-inkMuted ${className}`}>{children}</p>;
}

export function Sub({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`text-inkMuted ${className}`}>{children}</span>;
}

// 3×3 스티커 큐브 (포스터의 루빅스 큐브)
export function StickerCube({ center, className = '' }: { center: ReactNode; className?: string }) {
  const tones: Tone[] = ['blue', 'yellow', 'white', 'yellow', 'white', 'blue', 'white', 'blue', 'yellow'];
  return (
    <div className={`grid grid-cols-3 gap-3 rounded-[34px] border-[4px] border-ink bg-ink p-3 shadow-[0_14px_0_rgba(0,0,0,0.25)] ${className}`}>
      {tones.map((t, i) => (
        <div key={i} className={`grid aspect-square place-items-center rounded-[16px] ${TONE_BG[t]}`}>
          {i === 4 ? center : null}
        </div>
      ))}
    </div>
  );
}
