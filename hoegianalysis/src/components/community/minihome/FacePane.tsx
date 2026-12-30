'use client';

import { useEffect, useRef, useState } from 'react';
import { call } from './api';
import type { Home } from './homes';
import { cropFace, loadFace } from './shrinkPhoto';

const button = 'min-h-[44px] rounded-[5px] border border-[#a3b1bb] bg-white px-4 font-bold hover:bg-[#f4f6f7] disabled:opacity-50';
const VIEW = 480; // 미리보기 캔버스 크기 (화면에는 줄어 보인다)
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Crop = { cx: number; cy: number; zoom: number };

// 프로필 사진 바꾸기: 사진을 고르고, 끌고 확대해 얼굴을 맞춘 뒤 올린다. 큰 사진은 기기 안에서 줄여 보낸다
export function FacePane({ home, onChanged, onClose }: { home: Home; onChanged: (home: Home) => void; onClose: () => void }) {
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [crop, setCrop] = useState<Crop>({ cx: 0, cy: 0, zoom: 1 });
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const viewRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  const side = photo ? Math.min(photo.width, photo.height) / crop.zoom : 1;

  // 사진 밖의 빈 곳이 보이지 않게 가운데 자리를 묶는다
  function move(next: (c: Crop) => Crop) {
    if (!photo) return;
    setCrop((c) => {
      const n = next(c);
      const half = Math.min(photo.width, photo.height) / n.zoom / 2;
      return { zoom: n.zoom, cx: clamp(n.cx, half, photo.width - half), cy: clamp(n.cy, half, photo.height - half) };
    });
  }

  useEffect(() => {
    const ctx = viewRef.current?.getContext('2d');
    if (!ctx || !photo) return;
    ctx.drawImage(photo, crop.cx - side / 2, crop.cy - side / 2, side, side, 0, 0, VIEW, VIEW);
  }, [photo, crop, side]);

  async function run(label: string, job: () => Promise<void>) {
    setBusy(label);
    setError('');
    try {
      await job();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy('');
  }

  const pick = (file: File) =>
    run('사진 여는 중', async () => {
      const loaded = await loadFace(file);
      setPhoto(loaded);
      setCrop({ cx: loaded.width / 2, cy: loaded.height / 2, zoom: 1 });
    });

  const upload = () =>
    run('올리는 중', async () => {
      const form = new FormData();
      form.set('face', await cropFace(photo!, crop.cx - side / 2, crop.cy - side / 2, side), 'face.jpg');
      onChanged((await call<{ home: Home }>('/face', 'POST', form)).home);
      onClose();
    });

  const reset = () =>
    run('바꾸는 중', async () => {
      onChanged((await call<{ home: Home }>('/face', 'DELETE')).home);
      onClose();
    });

  const by = (dx: number, dy: number) => move((c) => ({ ...c, cx: c.cx + dx * side, cy: c.cy + dy * side }));

  return (
    <div className="mt-3 flex flex-col items-center gap-3">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        aria-label="프로필 사진 파일"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ''; // 같은 사진을 다시 골라도 알아차리게
          if (file) void pick(file);
        }}
      />
      {photo ? (
        <>
          <p className="text-[#555]">사진을 끌어서 얼굴을 가운데에 맞춰 주세요.</p>
          <canvas
            ref={viewRef}
            width={VIEW}
            height={VIEW}
            tabIndex={0}
            role="img"
            aria-label="프로필 사진 미리보기. 끌거나 방향키로 옮겨요"
            className="aspect-square w-full max-w-[260px] cursor-grab touch-none rounded-[6px] border-[1.5px] border-[#a3b1bb]"
            onPointerDown={(e) => {
              if (drag.current) return;
              drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.id !== e.pointerId) return;
              const w = e.currentTarget.clientWidth;
              by((d.x - e.clientX) / w, (d.y - e.clientY) / w);
              drag.current = { id: d.id, x: e.clientX, y: e.clientY };
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={(e) => {
              const step = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[e.key];
              if (!step) return;
              e.preventDefault();
              by(step[0], step[1]);
            }}
          />
          <label className="flex w-full max-w-[260px] items-center gap-3 font-bold">
            확대
            <input type="range" min={1} max={4} step={0.05} value={crop.zoom} onChange={(e) => move((c) => ({ ...c, zoom: Number(e.target.value) }))} className="h-11 min-w-0 flex-1 accent-[#d98338]" />
          </label>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" disabled={busy !== ''} onClick={() => fileRef.current?.click()} className={button}>
              다른 사진
            </button>
            <button type="button" disabled={busy !== ''} onClick={upload} className="mh-point min-h-[44px] px-6">
              이 사진으로 하기
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-center leading-relaxed text-[#555]">큰 사진도 괜찮아요. 올릴 때 알아서 줄여 드려요.</p>
          <button type="button" disabled={busy !== ''} onClick={() => fileRef.current?.click()} className="mh-point min-h-[44px] px-6">
            사진 고르기
          </button>
          {home.face && (
            <button type="button" disabled={busy !== ''} onClick={reset} className={button}>
              내 캐릭터로 되돌리기
            </button>
          )}
        </>
      )}
      <button type="button" onClick={onClose} className="min-h-[44px] px-4 text-[#555] hover:underline">
        취소
      </button>
      {busy && <p role="status" className="font-bold">{busy}</p>}
      {error && (
        <p role="alert" className="text-center font-bold text-seal">
          {error}
        </p>
      )}
    </div>
  );
}
