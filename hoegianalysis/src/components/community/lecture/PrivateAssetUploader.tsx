'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

// 운영자 전용: 회원 전용 그림(DB 보관)을 올리는 칸. 파일 이름 그대로 /api/private-assets/<이름> 에 저장된다
export function PrivateAssetUploader({ expected, have }: { expected: string[]; have: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const missing = expected.filter((n) => !have.includes(n));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    const lines: string[] = [];
    for (const file of Array.from(files)) {
      const name = file.name.toLowerCase();
      const res = await fetch(`/api/private-assets/${encodeURIComponent(name)}`, { method: 'PUT', body: file });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      lines.push(res.ok ? `✓ ${name}` : `✗ ${name}: ${body.error ?? res.status}`);
    }
    setLog(lines);
    setBusy(false);
    router.refresh();
  }

  return (
    <section className="rounded-[14px] border-2 border-dashed border-ink bg-white/70 p-4 text-[13px]">
      <p className="font-black">운영자 · B안 Bob 그림 (회원 전용 DB)</p>
      <p className="mt-1 text-inkMuted">
        저장소에 없는 그림이라 여기서 한 번 올려야 배포본 B안에 Bob이 나와요. 회원만 볼 수 있어요.
      </p>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 font-latin">
        {expected.map((n) => (
          <li key={n} className={have.includes(n) ? '' : 'text-seal'}>
            {have.includes(n) ? '✓' : '·'} {n}
          </li>
        ))}
      </ul>
      <label className="mt-3 flex min-h-[44px] cursor-pointer items-center justify-center rounded-[10px] border-2 border-ink bg-sticker font-black">
        {busy ? '올리는 중…' : missing.length ? `그림 고르기 (남은 ${missing.length}장)` : '다시 올리기'}
        <input type="file" accept="image/webp,image/png,image/jpeg" multiple className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files)} />
      </label>
      {log.length > 0 && <p className="mt-2 whitespace-pre-line">{log.join('\n')}</p>}
    </section>
  );
}
