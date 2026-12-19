'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'react-qr-code';
import type { GiftState } from './giftTypes';

const KEY = 'gift-host';

// 진행자(큰 화면): QR 체크인 → 산타 썰매가 터치 1등에게 선물을 배달한다
export default function GiftHost() {
  const [room, setRoom] = useState<{ code: string; hostKey: string } | null>(null);
  const [state, setState] = useState<GiftState | null>(null);
  const [err, setErr] = useState('');
  const [origin, setOrigin] = useState('');
  const offset = useRef(0);
  const [, force] = useState(0);
  const sleighY = useRef(50);
  const stateRef = useRef<GiftState | null>(null);
  stateRef.current = state;

  useEffect(() => {
    setOrigin(window.location.origin);
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (saved?.code && saved?.hostKey) setRoom(saved);
    } catch {}
  }, []);

  const createRoom = async () => {
    setErr('');
    const r = await fetch('/api/gift', { method: 'POST' });
    const j = await r.json();
    if (!r.ok) return setErr(j.error ?? '방을 만들지 못했어요.');
    localStorage.setItem(KEY, JSON.stringify(j));
    setState(null);
    setRoom(j);
  };

  // 방 상태 읽기 (진행 중엔 빠르게)
  useEffect(() => {
    if (!room) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const t0 = Date.now();
        const r = await fetch(`/api/gift/${room.code}`, { cache: 'no-store' });
        const j = await r.json();
        if (r.status === 404) {
          localStorage.removeItem(KEY);
          setRoom(null);
          return;
        }
        if (r.ok && !stop) {
          offset.current = j.serverNow - (t0 + Date.now()) / 2;
          setState(j);
        }
      } catch {}
      if (!stop) timer = setTimeout(tick, stateRef.current?.status === 'running' ? 450 : 1500);
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [room]);

  // 썰매 움직임: 화면을 부드럽게 다시 그린다
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      force((n) => (n + 1) % 1e6);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const act = useCallback(
    async (body: Record<string, unknown>) => {
      if (!room) return;
      setErr('');
      const r = await fetch(`/api/gift/${room.code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, hostKey: room.hostKey }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setErr(j.error ?? '문제가 생겼어요.');
    },
    [room],
  );

  if (!room || !state) {
    return (
      <Shell>
        <div className="flex min-h-screen flex-col items-center justify-center gap-5 p-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gift/card.jpg" alt="Merry Christmas 2027" className="max-h-[68vh] rounded-md border-2 border-[#2f4a38] shadow-xl" />
          {room ? (
            <p className="text-[#2f4a38]/70">불러오는 중…</p>
          ) : (
            <button onClick={createRoom} className="rounded-full border-2 border-[#2f4a38] bg-[#9e2b2b] px-10 py-3 text-[22px] font-black text-[#f6ecd3]">
              방 만들기
            </button>
          )}
          {err && <p className="text-[#9e2b2b]">{err}</p>}
        </div>
      </Shell>
    );
  }

  const now = Date.now() + offset.current;
  const byId = new Map(state.players.map((p) => [p.id, p]));
  const giver = state.giverId ? byId.get(state.giverId) : null;
  const winner = state.winnerId ? byId.get(state.winnerId) : null;
  const joinUrl = `${origin}/gift/${state.code}`;
  const pairs = state.players
    .filter((p) => p.gotRound > 0)
    .sort((a, b) => a.gotRound - b.gotRound)
    .map((to) => ({ to, from: state.players.find((q) => q.gaveRound === to.gotRound) }));

  const inRound = state.status === 'running' || state.status === 'result';
  const line = inRound ? state.players.filter((p) => p.inLine) : [];
  const maxTaps = Math.max(1, ...line.map((p) => p.taps));
  const countdown = state.status === 'running' ? Math.ceil((state.startAt - now) / 1000) : 0;
  const started = state.status === 'running' && now >= state.startAt;
  const prog = state.status === 'result' ? 1 : started ? Math.min(1, (now - state.startAt) / (state.endsAt - state.startAt)) : 0;
  const timeLeft = state.status === 'running' ? Math.max(0, Math.ceil((state.endsAt - now) / 1000)) : 0;

  // 썰매가 향할 줄: 결과가 나면 당첨자, 진행 중엔 지금 1등
  let targetIdx = -1;
  if (line.length) {
    if (state.status === 'result' && winner) targetIdx = line.findIndex((p) => p.id === winner.id);
    else if (started && Math.max(...line.map((p) => p.taps)) > 0) {
      const top = Math.max(...line.map((p) => p.taps));
      targetIdx = line.findIndex((p) => p.taps === top);
    }
  }
  const targetY = targetIdx >= 0 ? ((targetIdx + 0.5) / line.length) * 100 : 50;
  sleighY.current += (targetY - sleighY.current) * (state.status === 'result' ? 0.18 : 0.09);
  const sleighX = 32 + prog * 15; // % (왼쪽 주는 사람 → 오른쪽 줄 앞)

  return (
    <Shell>
      <div className="flex min-h-screen flex-col gap-3 p-4 md:p-6">
        <header className="flex items-center justify-between gap-4 text-[#2f4a38]">
          <h1 className="text-[28px] font-black text-[#9e2b2b]">Merry Christmas · 산타의 선물 배달</h1>
          <div className="flex items-center gap-2 text-[15px]">
            <span className="rounded-full border border-[#2f4a38]/40 px-3 py-1">체크인 {state.players.length}명</span>
            <span className="rounded-full border border-[#2f4a38]/40 px-3 py-1">남은 받을 사람 {state.players.filter((p) => !p.got).length}명</span>
          </div>
        </header>

        {state.status === 'lobby' || state.status === 'done' ? (
          <div className="grid flex-1 gap-6 md:grid-cols-[auto_320px_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/gift/card.jpg" alt="" className="hidden max-h-[calc(100vh-170px)] rounded-md border-2 border-[#2f4a38] shadow-lg md:block" />
            <div className="flex flex-col items-center gap-3 self-start rounded-2xl border-2 border-[#2f4a38] bg-[#f6ecd3] p-5 text-center">
              <p className="text-[15px] font-bold text-[#2f4a38]">폰으로 QR을 찍고 이름을 입력하세요</p>
              {origin && <QRCode value={joinUrl} size={240} />}
              <p className="text-[34px] font-black tracking-[0.3em] text-[#9e2b2b]">{state.code}</p>
              <p className="break-all text-[12px] text-black/50">{joinUrl}</p>
            </div>
            <div className="flex flex-col gap-4 text-[#2f4a38]">
              {state.status === 'done' && (
                <p className="rounded-xl border-2 border-[#2f4a38] bg-[#f6ecd3] p-4 text-[20px] font-black text-[#9e2b2b]">
                  🎄 모든 선물 배달이 끝났어요!
                  {state.players.some((p) => !p.got) && ` (못 받은 사람: ${state.players.filter((p) => !p.got).map((p) => p.name).join(', ')})`}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {state.players.length === 0 && <p className="text-[#2f4a38]/60">아직 아무도 체크인하지 않았어요.</p>}
                {state.players.map((p) => (
                  <span key={p.id} className={`group flex items-center gap-1 rounded-full px-4 py-2 text-[18px] font-bold ${p.got ? 'bg-[#2f4a38]/15 line-through' : 'border-2 border-[#2f4a38] bg-[#f6ecd3]'}`}>
                    {p.name}
                    {state.status === 'lobby' && (
                      <button onClick={() => act({ action: 'kick', playerId: p.id })} className="ml-1 hidden text-[14px] text-[#9e2b2b] group-hover:inline" aria-label={`${p.name} 내보내기`}>
                        ✕
                      </button>
                    )}
                  </span>
                ))}
              </div>
              <PairList pairs={pairs} />
            </div>
          </div>
        ) : (
          <>
        <div className="text-center text-[#2f4a38]">
          {state.status === 'running' && !started && <p className="text-[clamp(48px,9vw,110px)] font-black leading-none">{Math.max(1, countdown)}</p>}
          {started && state.status === 'running' && <p className="text-[clamp(20px,3vw,36px)] font-black">폰을 마구 터치하세요! · {timeLeft}초</p>}
          {state.status === 'result' && (
            <p className="mx-auto inline-block rounded-2xl border-2 border-[#2f4a38] bg-[#f6ecd3] px-6 py-3 text-[clamp(20px,3vw,40px)] font-black text-[#9e2b2b]">
              🎉 {winner ? `${winner.name} 님이 ${giver?.name} 님의 선물을 받았어요!` : '받을 사람이 없어요'}
            </p>
          )}
        </div>
          <div className="relative overflow-hidden rounded-2xl border-[3px] border-[#2f4a38] shadow-lg" style={{ background: '#1f3b4d url(/gift/bg.jpg) center bottom / cover no-repeat', height: 'calc(100vh - 250px)', minHeight: 340 }}>
            {/* 눈 내리는 밤하늘 느낌의 바닥선 */}
            {/* 주는 사람 */}
            <div className="absolute left-3 top-1/2 flex w-[14%] -translate-y-1/2 flex-col items-center gap-2 rounded-xl bg-[#10222f]/75 px-1 py-3 text-center text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/gift/gift.png" alt="" className="w-[clamp(56px,7vw,110px)] drop-shadow-lg" />
              <span className="text-[13px] text-white/70">주는 사람</span>
              <span className="break-keep text-[clamp(20px,3vw,40px)] font-black leading-tight">{giver?.name}</span>
            </div>
            {/* 받을 줄 */}
            <div className="absolute inset-y-2 right-3 flex w-[34%] flex-col justify-between">
              {line.map((p) => {
                const isWin = state.status === 'result' && p.id === state.winnerId;
                return (
                  <div key={p.id} className={`relative flex min-h-0 flex-1 items-center overflow-hidden rounded-lg px-3 ${isWin ? 'bg-[#e8c36a] text-[#3a1010]' : 'bg-[#10222f]/70 text-white backdrop-blur-[1px]'}`} style={{ margin: '1px 0' }}>
                    <div className="absolute inset-y-0 left-0 bg-white/20" style={{ width: `${(p.taps / maxTaps) * 100}%`, transition: 'width .3s' }} />
                    <span className="relative z-10 truncate text-[clamp(13px,1.8vw,24px)] font-bold">{p.name}</span>
                    <span className="relative z-10 ml-auto pl-2 text-[clamp(12px,1.5vw,20px)] tabular-nums opacity-80">{p.taps}</span>
                  </div>
                );
              })}
            </div>
            {/* 썰매 */}
            <div
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 select-none leading-none"
              style={{ left: `${sleighX}%`, top: `${sleighY.current}%`, transform: `translate(-50%, -50%) rotate(${(targetY - sleighY.current) * -0.06}deg)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/gift/sleigh.png" alt="" draggable={false} style={{ width: 'clamp(220px, 31vw, 520px)' }} />
            </div>
          </div>
          </>
        )}

        <footer className="flex flex-wrap items-center gap-3">
          {(state.status === 'lobby' || state.status === 'result') && (
            <button
              onClick={() => act({ action: 'start' })}
              disabled={state.players.length < 2}
              className="rounded-full border-2 border-[#2f4a38] bg-[#9e2b2b] px-8 py-3 text-[20px] font-black text-[#f6ecd3] disabled:opacity-40"
            >
              {state.status === 'lobby' ? (state.roundNo === 0 ? '게임 시작' : '다음 선물') : '다음 선물'}
            </button>
          )}
          {state.status !== 'running' && state.roundNo > 0 && (
            <button
              onClick={() => confirm('모두 처음부터 다시 시작할까요? (체크인한 사람은 그대로예요)') && act({ action: 'reset' })}
              className="rounded-full border-2 border-[#2f4a38]/60 px-5 py-3 text-[15px] font-bold"
            >
              처음부터 다시
            </button>
          )}
          <button
            onClick={() => confirm('새 방을 만들까요? 지금 방은 닫혀요.') && createRoom()}
            className="rounded-full border border-[#2f4a38]/30 px-4 py-3 text-[13px] text-[#2f4a38]/60"
          >
            새 방
          </button>
          {state.status === 'result' && pairs.length > 0 && <PairList pairs={pairs} inline />}
          {err && <span className="text-[#9e2b2b]">{err}</span>}
        </footer>
      </div>
    </Shell>
  );
}

function PairList({ pairs, inline }: { pairs: { to: { name: string }; from?: { name: string } }[]; inline?: boolean }) {
  if (!pairs.length) return null;
  return (
    <div className={inline ? 'flex flex-wrap gap-2 text-[14px] text-[#2f4a38]' : 'rounded-xl border border-[#2f4a38]/40 p-4 text-[#2f4a38]'}>
      {!inline && <p className="mb-2 text-[14px] font-bold text-[#2f4a38]/70">지금까지 전달된 선물</p>}
      <ul className={inline ? 'flex flex-wrap gap-2' : 'flex flex-col gap-1 text-[17px]'}>
        {pairs.map((x, i) => (
          <li key={i} className={inline ? 'rounded-full border border-[#2f4a38]/40 px-3 py-1' : ''}>
            🎁 {x.from?.name ?? '?'} → {x.to.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#ece1c8] font-body text-[#2f4a38]">{children}</div>;
}
