'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { GiftState } from './giftTypes';

const DEV_KEY = 'gift-device';
const NAME_KEY = 'gift-name';

// 폰 화면: 이름으로 체크인 → 라운드가 시작되면 화면을 계속 터치
export default function GiftPhone({ code }: { code: string }) {
  const [deviceId, setDeviceId] = useState('');
  const [name, setName] = useState('');
  const [state, setState] = useState<GiftState | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState(0); // 이번 라운드 내가 누른 횟수 (화면용)
  const offset = useRef(0);
  const pending = useRef(0);
  const [, force] = useState(0);
  const stateRef = useRef<GiftState | null>(null);
  stateRef.current = state;
  const lastRound = useRef(0);

  useEffect(() => {
    let id = localStorage.getItem(DEV_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DEV_KEY, id);
    }
    setDeviceId(id);
    setName(localStorage.getItem(NAME_KEY) ?? '');
  }, []);

  useEffect(() => {
    if (!deviceId) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const t0 = Date.now();
        const r = await fetch(`/api/gift/${code}?d=${encodeURIComponent(deviceId)}`, { cache: 'no-store' });
        const j = await r.json();
        if (!r.ok) setErr(j.error ?? '');
        else if (!stop) {
          offset.current = j.serverNow - (t0 + Date.now()) / 2;
          setErr('');
          setState(j);
        }
      } catch {}
      if (!stop) timer = setTimeout(tick, stateRef.current?.status === 'running' ? 600 : 1500);
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [code, deviceId]);

  // 카운트다운 숫자가 부드럽게 바뀌도록
  useEffect(() => {
    const t = setInterval(() => force((n) => (n + 1) % 1e6), 200);
    return () => clearInterval(t);
  }, []);

  // 모아 둔 터치를 0.3초마다 서버로
  useEffect(() => {
    if (!deviceId) return;
    const t = setInterval(() => {
      const n = pending.current;
      if (!n) return;
      pending.current = 0;
      fetch(`/api/gift/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'tap', deviceId, n }),
        keepalive: true,
      }).catch(() => {});
    }, 300);
    return () => clearInterval(t);
  }, [code, deviceId]);

  useEffect(() => {
    if (state && state.roundNo !== lastRound.current) {
      lastRound.current = state.roundNo;
      setMine(0);
    }
  }, [state]);

  const join = async () => {
    setBusy(true);
    setErr('');
    try {
      const r = await fetch(`/api/gift/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join', name, deviceId }),
      });
      const j = await r.json();
      if (!r.ok) setErr(j.error ?? '체크인하지 못했어요.');
      else {
        localStorage.setItem(NAME_KEY, name.trim());
        const s = await fetch(`/api/gift/${code}?d=${encodeURIComponent(deviceId)}`, { cache: 'no-store' }).then((x) => x.json());
        setState(s);
      }
    } catch {
      setErr('네트워크를 확인해 주세요.');
    }
    setBusy(false);
  };

  const onTap = useCallback(() => {
    pending.current += 1;
    setMine((m) => m + 1);
    if (navigator.vibrate) navigator.vibrate(8);
  }, []);

  const me = state?.players.find((p) => p.id === state.me);
  const now = Date.now() + offset.current;

  if (!state) return <Frame>{err ? <Msg big="😢" text={err} /> : <Msg big="🎄" text="불러오는 중…" />}</Frame>;

  // 아직 체크인 전
  if (!me) {
    return (
      <Frame>
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gift/card.jpg" alt="Merry Christmas" className="max-h-[36vh] rounded-md border-2 border-[#2f4a38] shadow-lg" />
          <h1 className="text-[24px] font-black text-[#9e2b2b]">선물 받으러 체크인!</h1>
          <p className="text-[14px] text-[#2f4a38]/70">방 코드 {state.code}</p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && name.trim() && join()}
            placeholder="내 이름"
            maxLength={12}
            className="w-full max-w-xs rounded-xl border-2 border-[#2f4a38] bg-[#f6ecd3] px-4 py-3 text-center text-[22px] font-bold text-[#2f4a38] placeholder:text-[#2f4a38]/40"
          />
          <button disabled={!name.trim() || busy} onClick={join} className="w-full max-w-xs rounded-full border-2 border-[#2f4a38] bg-[#9e2b2b] py-3 text-[20px] font-black text-[#f6ecd3] disabled:opacity-40">
            체크인
          </button>
          {err && <p className="text-[#9e2b2b]">{err}</p>}
        </div>
      </Frame>
    );
  }

  const giver = state.players.find((p) => p.id === state.giverId);
  const winner = state.players.find((p) => p.id === state.winnerId);
  const isGiver = state.giverId === me.id;

  if (state.status === 'lobby') {
    return (
      <Frame>
        <Msg big="🎁" text={`${me.name} 님, 체크인 완료!`} sub={`${state.players.length}명 모였어요. 진행자가 시작할 때까지 기다려 주세요.`} />
      </Frame>
    );
  }
  if (state.status === 'done') {
    return (
      <Frame>
        <Msg big={me.got ? '🎄' : '🥲'} text="모든 선물 배달이 끝났어요" sub={me.got ? '선물 잘 받으셨죠? 메리 크리스마스!' : '아쉽게도 이번엔 선물이 없었어요.'} />
      </Frame>
    );
  }

  if (state.status === 'result') {
    const won = state.winnerId === me.id;
    return (
      <Frame>
        <Msg
          big={won ? '🎉' : isGiver ? '🎁' : '🎅'}
          text={won ? `${giver?.name} 님의 선물을 받았어요!` : isGiver ? `${winner?.name ?? '아무도'} 님이 선물을 받아 갔어요` : `${winner?.name ?? '아무도'} 님이 선물을 받았어요`}
          sub={won ? '이제 다음 게임부터는 구경만 해요.' : '다음 라운드를 기다려 주세요.'}
        />
      </Frame>
    );
  }

  // 라운드 진행 중
  const started = now >= state.startAt;
  const secs = Math.max(0, Math.ceil((state.endsAt - now) / 1000));
  const canTap = !isGiver && !me.got && me.inLine; // inLine: 라운드 시작 전에 체크인한 받을 수 있는 사람

  if (!started) {
    const c = Math.max(1, Math.ceil((state.startAt - now) / 1000));
    return (
      <Frame>
        <Msg
          big={String(c)}
          text={isGiver ? '이번엔 내가 선물을 주는 사람!' : canTap ? `${giver?.name} 님의 선물을 노려라!` : me.got ? '이미 선물을 받았어요. 응원해 주세요!' : '이번 라운드는 구경만 해요'}
        />
      </Frame>
    );
  }

  if (!canTap) {
    return (
      <Frame>
        <Msg
          big={isGiver ? '🎁' : '👀'}
          text={isGiver ? '내 선물이 달려가고 있어요!' : me.got ? '이미 선물을 받았어요' : '이번 라운드는 구경만 해요'}
          sub={`남은 시간 ${secs}초 · 큰 화면을 보세요`}
        />
      </Frame>
    );
  }

  return (
    <Frame>
      <p className="text-center text-[15px] font-bold text-[#2f4a38]/80">{giver?.name} 님의 선물 · 남은 시간 {secs}초</p>
      <button
        onPointerDown={(e) => {
          e.preventDefault();
          onTap();
        }}
        className="my-3 flex min-h-[60vh] w-full flex-1 touch-manipulation select-none flex-col items-center justify-center gap-3 text-[#9e2b2b] active:scale-[0.96]"
        style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/gift/gift.png" alt="" draggable={false} className="w-[62%] max-w-[300px] drop-shadow-xl" />
        <span className="text-[32px] font-black">마구 터치!</span>
        <span className="text-[56px] font-black tabular-nums text-[#2f4a38]">{mine}</span>
      </button>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div style={{ background: '#ece1c8 url(/gift/frame.jpg) center top / 100% 100% no-repeat fixed' }} className="flex min-h-screen flex-col px-9 pb-14 pt-16 font-body text-[#2f4a38]">{children}</div>;
}

function Msg({ big, text, sub }: { big: string; text: string; sub?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <p className="text-[84px] font-black leading-none">{big}</p>
      <p className="text-[22px] font-black">{text}</p>
      {sub && <p className="text-[15px] text-[#2f4a38]/70">{sub}</p>}
    </div>
  );
}
