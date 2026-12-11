'use client';

import { useEffect, useState } from 'react';

// CALLOS 시연 영상: 영상 파일은 Google Drive에 두고(공유: 링크가 있는 모든 사용자),
// 파일 ID는 공개 저장소·JS 번들에 넣지 않는다. 회원 확인을 거친 /api/callos-demo-video 가 ID를 알려 준다.
export function DemoVideo({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  const [id, setId] = useState<string | null>(null); // null = 불러오는 중, '' = 없음
  const [locked, setLocked] = useState(false); // 회원이 아니라서 못 받음
  useEffect(() => {
    let live = true;
    fetch('/api/callos-demo-video', { cache: 'no-store' })
      .then((r) => {
        if (r.status === 401 && live) setLocked(true);
        return r.ok ? r.json() : { id: '' };
      })
      .then((d: { id?: string }) => live && setId(d.id || ''))
      .catch(() => live && setId(''));
    return () => {
      live = false;
    };
  }, []);

  if (!id) {
    return (
      <div className={`grid aspect-video place-items-center bg-[#2A2B2E] text-center text-[#FBF8F2] ${className}`} style={style}>
        <div>
          <p className="text-[64px] leading-none" aria-hidden>
            ▶
          </p>
          <p className="mt-5 text-[30px] font-bold">CALLOS 시연 영상 · 3분</p>
          <p className="mt-2 text-[20px] opacity-75">{id === null ? '영상을 불러오는 중이에요' : locked ? '회기랩 회원으로 로그인하면 여기서 재생돼요' : '영상을 준비하고 있어요'}</p>
        </div>
      </div>
    );
  }
  return (
    <iframe
      src={`https://drive.google.com/file/d/${id}/preview`}
      title="CALLOS 시연 영상"
      allow="autoplay; fullscreen"
      allowFullScreen
      className={`block aspect-video border-0 bg-black ${className}`}
      style={style}
    />
  );
}
