'use client';

import { useState } from 'react';

// 회원 전용 DB에서 Bob 그림을 받아 보여 준다. 못 받으면(비회원·아직 안 올림) fallback을 그린다
export function BobImage({ src, alt, width, height, fallback }: { src: string; alt: string; width: number; height: number; fallback: React.ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="block object-cover object-top" style={{ width, height }} onError={() => setFailed(true)} />
  );
}
