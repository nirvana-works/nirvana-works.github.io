'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'react-qr-code';
import {
  cellAt,
  compose,
  coverCanvas,
  FILTERS,
  FRAMES,
  LAYOUTS,
  layoutSpec,
  XMAS_STYLES,
  type Effects,
  type FilterId,
  type FrameId,
  type LayoutId,
} from './compose';
import { drawDecor, hitSticker, PENS, preloadStickers, SIZES, STICKERS, stickerAspect, stickerDef, uid, type DecorItem, type Sticker, type Stroke } from './decor';
import { pickMissions } from './missions';
import { ASSET, XMAS_FRAMES, XMAS_FRAME_SRCS, loadImages, readyImg } from './assets';
import { InstallSheet, MugshotIntro, XmasIntro, ShareSheet, HeightChart, PlacardView } from './Scenes';
import { CONCEPTS, conceptOf, newCaseNo, type ConceptId, type Placard } from './concepts';

// 네컷부스: 아이패드 카메라로 4컷을 찍어 컨셉(머그샷, 기본 네컷 …)에 맞는 한 장으로 만들고,
// 펜·스티커로 꾸민 뒤 QR로 각자의 폰에 보낸다

type Phase = 'ready' | 'shooting' | 'review';
type Share =
  | { state: 'idle' }
  | { state: 'uploading' }
  | { state: 'done'; url: string }
  | { state: 'error'; message: string };
type Drag =
  | { kind: 'move'; id: string; dx: number; dy: number }
  | { kind: 'scale'; id: string; cx: number; cy: number; d0: number; a0: number; s0: number; r0: number };

const TIMERS = [3, 5, 10];
const EMPTY: (HTMLCanvasElement | null)[] = [null, null, null, null];
const EFFECTS: { id: keyof Effects; label: string }[] = [
  { id: 'date', label: '날짜 도장' },
  { id: 'grain', label: '필름 입자' },
  { id: 'leak', label: '빛샘' },
];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function today() {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

// ---- 소리: 카운트다운 삑, 셔터 찰칵 (파일 없이 Web Audio로 만든다) ----
let ac: AudioContext | null = null;
function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ac) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ac = new C();
  }
  if (ac.state === 'suspended') void ac.resume();
  return ac;
}
function beep(freq: number, dur = 0.09, vol = 0.18) {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + dur + 0.02);
}
function shutterSound() {
  const a = audio();
  if (!a) return;
  const len = Math.floor(a.sampleRate * 0.12);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const s = a.createBufferSource();
  s.buffer = buf;
  const g = a.createGain();
  g.gain.value = 0.5;
  s.connect(g).connect(a.destination);
  s.start();
}

export default function PhotoBooth() {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const outRef = useRef<HTMLCanvasElement>(null);
  const baseRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const shotsRef = useRef<(HTMLCanvasElement | null)[]>([...EMPTY]);
  const abortRef = useRef(false);
  const uploadedRef = useRef<{ key: string; url: string } | null>(null);
  const liveRef = useRef<Stroke | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const historyRef = useRef<DecorItem[][]>([]);
  const rafRef = useRef(0);

  const [phase, setPhase] = useState<Phase>('ready');
  const [conceptId, setConceptId] = useState<ConceptId>('xmas');
  const concept = conceptOf(conceptId);
  const mug = conceptId === 'mugshot';
  /** 사진에 이름·문구를 적는 컨셉 (머그샷, 크리스마스 카드) */
  const fields = concept.fields;
  // 사건번호는 화면에서 만든다 (서버 렌더와 어긋나지 않게)
  const [placard, setPlacard] = useState<Placard>({ name: '', crime: '', caseNo: '' });
  const [layout, setLayout] = useState<LayoutId>('strip');
  const [timer, setTimer] = useState(5);
  const [frame, setFrame] = useState<FrameId>('film');
  const [xmasFrame, setXmasFrame] = useState('ribbon');
  const [filter, setFilter] = useState<FilterId>('retro');
  const [effects, setEffects] = useState<Effects>({ date: true, grain: true, leak: false });
  const [caption, setCaption] = useState('우리의 네컷');
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  // 컷마다 새로 찍을 때 1씩 오른다 (합성 캐시 열쇠). 0으로 되돌리지 않는다
  const [versions, setVersions] = useState([0, 0, 0, 0]);
  const [current, setCurrent] = useState(-1);
  const [count, setCount] = useState(0);
  const [flash, setFlash] = useState(0);
  const [camError, setCamError] = useState<string | null>(null);
  const [share, setShare] = useState<Share>({ state: 'idle' });
  const [fonts, setFonts] = useState({ serif: 'serif', mono: 'monospace', display: 'sans-serif', sans: 'sans-serif', cond: 'sans-serif', hand: 'cursive', classic: 'serif' });
  const [intro, setIntro] = useState(true);
  // 놀이터의 '앱으로 다운받기'로 열면 (?install=1) 설치 안내를 띄운다
  const [installOpen, setInstallOpen] = useState(false);
  useEffect(() => {
    const keep = (e: Event) => {
      e.preventDefault();
      (window as Window & { __btInstall?: Event }).__btInstall = e;
    };
    window.addEventListener('beforeinstallprompt', keep);
    if (new URLSearchParams(location.search).get('install') === '1') setInstallOpen(true);
    return () => window.removeEventListener('beforeinstallprompt', keep);
  }, []);
  const lastTouchRef = useRef(0);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [date] = useState(today);
  const [missionOn, setMissionOn] = useState(false);
  const [missions, setMissions] = useState<string[]>([]);
  // 꾸미기
  const [tab, setTab] = useState<'frame' | 'decor'>('frame');
  const [tool, setTool] = useState<'pen' | 'move'>('pen');
  const [pen, setPen] = useState(PENS[0].color);
  const [size, setSize] = useState(SIZES[1].v);
  const [items, setItems] = useState<DecorItem[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [baseRev, setBaseRev] = useState(0);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const spec = layoutSpec(layout);

  // 미션은 화면에서 처음 뽑는다 (서버 렌더와 어긋나지 않게)
  useEffect(() => {
    setMissions(pickMissions());
    setPlacard((p) => ({ ...p, caseNo: newCaseNo(today()) }));
  }, []);
  const pickConcept = (id: ConceptId) => {
    setConceptId(id);
    setFilter('retro');
  };
  useEffect(() => preloadStickers(() => setBaseRev((r) => r + 1)), []);
  // 콜라주 프레임 그림을 불러오면 결과 사진을 다시 그린다
  const [assetsRev, setAssetsRev] = useState(0);
  useEffect(() => {
    void loadImages([...Object.values(ASSET), ...XMAS_FRAME_SRCS]).then(() => setAssetsRev((r) => r + 1));
  }, []);

  // ---- 카메라 ----
  useEffect(() => {
    let cancelled = false;
    (async () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamError('이 브라우저에서는 카메라를 쓸 수 없어요. https 주소를 Safari로 열어 주세요.');
        return;
      }
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } },
        });
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        const v = videoRef.current;
        if (v) {
          v.srcObject = s;
          await v.play().catch(() => undefined);
        }
        setCamError(null);
      } catch {
        if (!cancelled) setCamError('카메라를 켜지 못했어요. 브라우저 설정에서 카메라를 허용해 주세요.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [facing]);

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  // ---- 화면 꺼짐 막기 (지원하는 기기만) ----
  useEffect(() => {
    type WakeLock = { release: () => Promise<void> };
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLock> } };
    let lock: WakeLock | null = null;
    const take = () => {
      if (document.visibilityState === 'visible') nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => undefined);
    };
    take();
    document.addEventListener('visibilitychange', take);
    return () => {
      document.removeEventListener('visibilitychange', take);
      void lock?.release().catch(() => undefined);
    };
  }, []);

  // ---- 사진 위 글꼴 (page.tsx가 --bt-serif / --bt-mono 로 넘겨준다) ----
  useEffect(() => {
    const cs = getComputedStyle(rootRef.current ?? document.documentElement);
    const serif = `${cs.getPropertyValue('--bt-serif').trim() || 'serif'}, "AppleMyungjo", serif`;
    const mono = `${cs.getPropertyValue('--bt-mono').trim() || 'monospace'}, ui-monospace, monospace`;
    const display = `${cs.getPropertyValue('--font-display').trim() || 'sans-serif'}, "Apple SD Gothic Neo", sans-serif`;
    const sans = `${cs.getPropertyValue('--font-body').trim() || 'sans-serif'}, "Apple SD Gothic Neo", sans-serif`;
    const cond = `${cs.getPropertyValue('--bt-cond').trim() || 'sans-serif'}, "Arial Narrow", sans-serif`;
    const hand = `${cs.getPropertyValue('--bt-hand').trim() || 'cursive'}, "Apple SD Gothic Neo", cursive`;
    const classic = `${cs.getPropertyValue('--bt-classic').trim() || 'serif'}, ${cs.getPropertyValue('--bt-serif').trim() || 'serif'}, "Times New Roman", serif`;
    Promise.all([
      document.fonts.load(`700 80px ${serif}`, '우리의 네컷'),
      document.fonts.load(`500 30px ${mono}`, '2026 PHOTO'),
      document.fonts.load(`400 80px ${display}`, '우리의 네컷'),
      document.fonts.load(`700 80px ${sans}`, '우리의 네컷'),
      document.fonts.load(`700 80px ${cond}`, '0123456789 CASE'),
      document.fonts.load(`400 80px ${hand}`, '회식 무단 이탈 2차 도주'),
      document.fonts.load(`italic 500 80px ${classic}`, 'Merry Christmas'),
      document.fonts.load(`600 80px ${classic}`, 'NCUT BOOTH 2026'),
    ])
      .catch(() => undefined)
      .then(() => setFonts({ serif, mono, display, sans, cond, hand, classic }));
  }, []);

  // ---- 무대 크기에 맞춰 화면 비율 유지 ----
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const aspect = phase === 'review' ? spec.W / spec.H : spec.aspect;
  let fw = box.w, fh = fw / aspect;
  if (fh > box.h) {
    fh = box.h;
    fw = fh * aspect;
  }

  // ---- 결과: 바탕(사진+프레임)을 따로 그려 두고, 그 위에 낙서·스티커를 얹는다 ----
  const paint = useCallback(() => {
    const out = outRef.current, base = baseRef.current;
    if (!out || !base) return;
    if (out.width !== base.width) out.width = base.width;
    if (out.height !== base.height) out.height = base.height;
    const ctx = out.getContext('2d')!;
    ctx.drawImage(base, 0, 0);
    drawDecor(ctx, base.width, base.height, itemsRef.current, liveRef.current);
  }, []);
  const schedulePaint = () => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      paint();
    });
  };

  useEffect(() => {
    if (phase !== 'review') return;
    baseRef.current ??= document.createElement('canvas');
    compose(baseRef.current, { concept: conceptId, placard, layout, frame, xmasFrame, filter, effects, caption, date, ...fonts, shots: shotsRef.current, versions });
    setBaseRev((r) => r + 1);
  }, [phase, conceptId, placard, layout, frame, xmasFrame, filter, effects, caption, date, fonts, versions, assetsRev]);

  useEffect(() => {
    if (phase === 'review') paint();
  }, [phase, baseRev, items, paint]);

  const grab = useCallback((): HTMLCanvasElement | null => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return null;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const x = c.getContext('2d')!;
    if (facing === 'user') {
      // 화면에 보이던 그대로(거울) 남긴다
      x.translate(c.width, 0);
      x.scale(-1, 1);
    }
    x.drawImage(v, 0, 0);
    return c;
  }, [facing]);

  const run = async (indices: number[]) => {
    if (camError) return;
    audio(); // 사용자가 누른 순간에 소리를 깨워 둔다 (iOS)
    abortRef.current = false;
    setShare({ state: 'idle' });
    setSelected(null);
    setPhase('shooting');
    for (const i of indices) {
      setCurrent(i);
      // 지시를 읽을 틈을 조금 준다
      if (concept.orders || missionOn) await sleep(900);
      for (let n = timer; n > 0 && !abortRef.current; n--) {
        setCount(n);
        beep(n === 1 ? 990 : 660);
        await sleep(1000);
      }
      if (abortRef.current) break;
      setCount(0);
      shutterSound();
      setFlash((f) => f + 1);
      const c = grab();
      if (c) {
        shotsRef.current[i] = c;
        setVersions((v) => v.map((x, k) => (k === i ? x + 1 : x)));
      }
      await sleep(900);
    }
    setCurrent(-1);
    setCount(0);
    setPhase(shotsRef.current.every(Boolean) ? 'review' : 'ready');
  };

  const clearDecor = () => {
    setItems([]);
    historyRef.current = [];
    setSelected(null);
  };

  const startAll = () => {
    shotsRef.current = [...EMPTY];
    uploadedRef.current = null;
    clearDecor();
    setTab('frame');
    void run([0, 1, 2, 3]);
  };

  const restart = () => {
    shotsRef.current = [...EMPTY];
    uploadedRef.current = null;
    clearDecor();
    setTab('frame');
    setMissions(pickMissions());
    setPlacard({ name: '', crime: '', caseNo: newCaseNo(today()) });
    setShare({ state: 'idle' });
    setPhase('ready');
  };

  // ---- 대기 화면: 처음, 그리고 아무도 안 만진 지 90초가 지나면 돌아간다 ----
  const startFromIntro = () => {
    audio(); // 첫 터치에 소리를 깨워 둔다 (iOS)
    lastTouchRef.current = Date.now();
    setIntro(false);
  };
  useEffect(() => {
    const touch = () => (lastTouchRef.current = Date.now());
    window.addEventListener('pointerdown', touch);
    return () => window.removeEventListener('pointerdown', touch);
  }, []);
  useEffect(() => {
    if (intro || phase === 'shooting' || share.state === 'uploading') return;
    const t = setInterval(() => {
      if (Date.now() - lastTouchRef.current < 90_000) return;
      restart();
      setIntro(true);
    }, 5000);
    return () => clearInterval(t);
    // restart는 매번 새로 만들어지지만 하는 일은 같다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro, phase, share.state]);

  // ---- 결과 사진 위 손가락·펜 ----
  const norm = (clientX: number, clientY: number) => {
    const r = outRef.current!.getBoundingClientRect();
    return { x: (clientX - r.left) / r.width, y: (clientY - r.top) / r.height };
  };
  const pressure = (e: PointerEvent) => (e.pointerType === 'pen' ? Math.max(0.08, e.pressure) : 0.5);
  // 손가락·펜이 사진 밖으로 나가도 계속 따라가게 붙잡는다 (붙잡을 수 없는 포인터면 그냥 넘어간다)
  const capture = (e: React.PointerEvent<HTMLElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 무시 */
    }
  };
  const pushHistory = () => {
    historyRef.current.push(itemsRef.current);
    if (historyRef.current.length > 60) historyRef.current.shift();
  };
  const updateSticker = (id: string, patch: Partial<Sticker>) =>
    setItems((its) => its.map((it) => (it.kind === 'sticker' && it.id === id ? { ...it, ...patch } : it)));

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tab !== 'decor') return;
    capture(e);
    const n = norm(e.clientX, e.clientY);
    if (tool === 'pen') {
      setSelected(null);
      liveRef.current = { kind: 'stroke', id: uid(), color: pen, size, pts: [{ ...n, p: pressure(e.nativeEvent) }] };
      schedulePaint();
      return;
    }
    const base = baseRef.current!;
    const hit = hitSticker(itemsRef.current, n.x, n.y, base.width, base.height);
    if (hit) {
      pushHistory();
      setSelected(hit.id);
      dragRef.current = { kind: 'move', id: hit.id, dx: n.x - hit.x, dy: n.y - hit.y };
    } else {
      setSelected(null);
      dragRef.current = null;
    }
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const live = liveRef.current;
    if (live) {
      const evs = e.nativeEvent.getCoalescedEvents?.() ?? [];
      for (const ev of evs.length ? evs : [e.nativeEvent]) live.pts.push({ ...norm(ev.clientX, ev.clientY), p: pressure(ev) });
      schedulePaint();
      return;
    }
    const d = dragRef.current;
    if (d?.kind === 'move') {
      const n = norm(e.clientX, e.clientY);
      updateSticker(d.id, { x: n.x - d.dx, y: n.y - d.dy });
    }
  };
  const onUp = () => {
    const live = liveRef.current;
    if (live) {
      liveRef.current = null;
      pushHistory();
      setItems((its) => [...its, live]);
    }
    dragRef.current = null;
  };

  // 사진 꾸미기가 아닐 때 컷을 누르면 그 컷만 다시 찍는다
  const onOutClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (tab !== 'frame') return;
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    const i = cellAt(layout, ((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height);
    if (i >= 0) void run([i]);
  };

  // 선택한 스티커의 오른쪽 아래 손잡이: 끌면 크기·각도가 바뀐다
  const onHandleDown = (e: React.PointerEvent<HTMLDivElement>, st: Sticker) => {
    e.stopPropagation();
    capture(e);
    const r = outRef.current!.getBoundingClientRect();
    const cx = r.left + st.x * r.width, cy = r.top + st.y * r.height;
    pushHistory();
    dragRef.current = {
      kind: 'scale',
      id: st.id,
      cx,
      cy,
      d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
      a0: Math.atan2(e.clientY - cy, e.clientX - cx),
      s0: st.s,
      r0: st.r,
    };
  };
  const onHandleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d?.kind !== 'scale') return;
    const dist = Math.hypot(e.clientX - d.cx, e.clientY - d.cy);
    const ang = Math.atan2(e.clientY - d.cy, e.clientX - d.cx);
    updateSticker(d.id, { s: Math.min(0.9, Math.max(0.04, (d.s0 * dist) / d.d0)), r: d.r0 + ang - d.a0 });
  };

  const addSticker = (def: string) => {
    pushHistory();
    const id = uid();
    setItems((its) => [
      ...its,
      { kind: 'sticker', id, def, x: 0.5, y: 0.42, s: (stickerDef(def)?.w ?? 0.2) * (layout === 'strip' ? 1 : 0.7), r: (Math.random() - 0.5) * 0.5 },
    ]);
    setSelected(id);
    setTool('move');
  };
  const undo = () => {
    const prev = historyRef.current.pop();
    if (prev) setItems(prev);
    setSelected(null);
  };
  const removeSelected = () => {
    if (!selected) return;
    pushHistory();
    setItems((its) => its.filter((it) => it.id !== selected));
    setSelected(null);
  };
  const wipe = () => {
    if (!items.length) return;
    pushHistory();
    setItems([]);
    setSelected(null);
  };

  const sel = tab === 'decor' ? (items.find((it) => it.kind === 'sticker' && it.id === selected) as Sticker | undefined) : undefined;

  // ---- 저장·보내기 ----
  const toBlob = () =>
    new Promise<Blob>((res, rej) => outRef.current?.toBlob((b) => (b ? res(b) : rej(new Error('사진을 만들지 못했어요'))), 'image/jpeg', 0.9));

  // 크리스마스 프레임 고르는 칸의 미리보기: 실제 찍은 사진으로 각 프레임을 작게 그려 둔다
  const [xmasThumbs, setXmasThumbs] = useState<Record<string, string>>({});
  useEffect(() => {
    if (conceptId !== 'xmas' || phase !== 'review') return;
    const t = setTimeout(() => {
      const big = document.createElement('canvas');
      const small = document.createElement('canvas');
      const out: Record<string, string> = {};
      const ids = [...XMAS_STYLES.map((x) => x.id as string), ...XMAS_FRAMES.filter((f) => readyImg(layout === 'strip' ? f.strip : f.grid)).map((f) => f.id)];
      for (const id of ids) {
        compose(big, { concept: 'xmas', placard, layout, frame, xmasFrame: id, filter, effects, caption, date, ...fonts, shots: shotsRef.current, versions });
        small.width = 160;
        small.height = Math.round((160 * big.height) / big.width);
        small.getContext('2d')!.drawImage(big, 0, 0, small.width, small.height);
        out[id] = small.toDataURL('image/jpeg', 0.8);
      }
      setXmasThumbs(out);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conceptId, phase, layout, filter, effects, fonts, versions, assetsRev]);

  const composeKey = `${conceptId}|${xmasFrame}|${JSON.stringify(placard)}|${versions.join(',')}|${layout}|${frame}|${filter}|${JSON.stringify(effects)}|${caption}|${JSON.stringify(items)}`;

  const sendQr = async () => {
    setSelected(null);
    if (uploadedRef.current?.key === composeKey) {
      setShare({ state: 'done', url: uploadedRef.current.url });
      return;
    }
    setShare({ state: 'uploading' });
    try {
      const blob = await toBlob();
      const r = await fetch('/api/booth/photos', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
      const j = (await r.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!r.ok || !j.id) throw new Error(j.error ?? '사진을 올리지 못했어요');
      const url = `${location.origin}/booth/p/${j.id}`;
      uploadedRef.current = { key: composeKey, url };
      setShare({ state: 'done', url });
    } catch (err) {
      setShare({ state: 'error', message: err instanceof Error ? err.message : '사진을 올리지 못했어요' });
    }
  };

  const saveHere = async () => {
    const blob = await toBlob();
    const file = new File([blob], `ncut-${date.replace(/\./g, '')}.jpg`, { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };

  const mission = current < 0 ? undefined : concept.orders ? concept.orders[current] : missionOn ? missions[current] : undefined;
  const setField = (k: 'name' | 'crime', v: string) => setPlacard((p) => ({ ...p, [k]: v }));
  const placardFields = fields && (
    <>
      <Field label={fields.name}>
        <input className="bt-input" value={placard.name} maxLength={12} placeholder={fields.namePh} onChange={(e) => setField('name', e.target.value)} />
      </Field>
      <Field label={fields.text}>
        <input className="bt-input" value={placard.crime} maxLength={16} placeholder={fields.textPh} onChange={(e) => setField('crime', e.target.value)} />
        <div className="bt-chips bt-ideas">
          {fields.ideas.map((c) => (
            <button key={c} className="bt-chip" aria-pressed={placard.crime === c} onClick={() => setField('crime', c)}>
              {c}
            </button>
          ))}
        </div>
      </Field>
    </>
  );

  return (
    <div className="bt-root" ref={rootRef} data-concept={conceptId}>
      <section className="bt-stage" ref={stageRef}>
        <div className="bt-frame" ref={frameRef} style={{ width: fw, height: fh }} data-review={phase === 'review'}>
          <video
            ref={videoRef}
            className={`bt-video${facing === 'user' ? ' bt-mirror' : ''}`}
            style={{ display: phase === 'review' ? 'none' : 'block' }}
            playsInline
            muted
            autoPlay
          />
          {phase === 'review' && (
            <canvas
              ref={outRef}
              className="bt-out"
              data-tool={tab === 'decor' ? tool : 'retake'}
              onClick={onOutClick}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            />
          )}
          {sel && (
            <div
              className="bt-sel"
              style={{
                left: sel.x * fw,
                top: sel.y * fh,
                width: sel.s * fw * 1.15,
                height: (sel.s * fw * 1.15) / stickerAspect(sel.def),
                transform: `translate(-50%, -50%) rotate(${sel.r}rad)`,
              }}
            >
              <button className="bt-sel-x" aria-label="스티커 지우기" onClick={removeSelected}>
                ✕
              </button>
              <div
                className="bt-sel-handle"
                aria-label="크기·각도 바꾸기"
                onPointerDown={(e) => onHandleDown(e, sel)}
                onPointerMove={onHandleMove}
                onPointerUp={() => (dragRef.current = null)}
                onPointerCancel={() => (dragRef.current = null)}
              />
            </div>
          )}
          {mug && phase !== 'review' && (
            <>
              <HeightChart />
              <PlacardView placard={placard} className="bt-live-placard" />
            </>
          )}
          {phase === 'shooting' && (
            <div className="bt-badge">
              {current + 1} <span>/ 4</span>
            </div>
          )}
          {phase === 'shooting' && mission && (
            <div className="bt-mission" key={current}>
              <small>{fields ? `${fields.mission} ${current + 1}` : `MISSION ${current + 1}`}</small>
              {mission}
            </div>
          )}
          {count > 0 && (
            <div className="bt-count" key={`${current}-${count}`}>
              <span>{count}</span>
            </div>
          )}
          {camError && phase !== 'review' && <div className="bt-error">{camError}</div>}
        </div>
      </section>
      {flash > 0 && <div className="bt-flash" key={flash} />}

      <aside className="bt-panel">
        <header className="bt-sign">
          <h1>네컷부스</h1>
          <small>{concept.label} · 4 CUTS</small>
        </header>

        {phase !== 'review' && (
          <div className="bt-thumbs">
            {[0, 1, 2, 3].map((i) => (
              <Thumb key={i} shot={shotsRef.current[i]} version={versions[i]} aspect={spec.aspect} n={i + 1} active={i === current} />
            ))}
          </div>
        )}

        {phase === 'ready' && (
          <>
            {CONCEPTS.length > 1 && (
            <Field label="컨셉">
              <div className="bt-concepts">
                {CONCEPTS.map((c) => (
                  <button
                    key={c.id}
                    className="bt-concept"
                    aria-pressed={conceptId === c.id}
                    style={{ '--c': c.accent } as React.CSSProperties}
                    onClick={() => pickConcept(c.id)}
                  >
                    <b>{c.label}</b>
                    <span>{c.desc}</span>
                  </button>
                ))}
              </div>
            </Field>
            )}
            {placardFields}
            <Field label="모양">
              <Seg options={LAYOUTS.map((l) => ({ id: l.id, label: l.label }))} value={layout} onChange={setLayout} />
            </Field>
            <Field label="타이머">
              <Seg options={TIMERS.map((t) => ({ id: t, label: `${t}초` }))} value={timer} onChange={setTimer} />
            </Field>
            {conceptId === 'basic' && (
            <Field
              label="포즈 미션"
              extra={
                <button className="bt-toggle" aria-pressed={missionOn} onClick={() => setMissionOn((v) => !v)}>
                  {missionOn ? '켜짐' : '꺼짐'}
                </button>
              }
            >
              {missionOn && (
                <div className="bt-missions">
                  <ol>
                    {missions.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ol>
                  <button className="bt-reroll" onClick={() => setMissions(pickMissions())}>
                    🎲 다시 뽑기
                  </button>
                </div>
              )}
            </Field>
            )}
            <button className="bt-secondary" onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}>
              카메라 바꾸기 ({facing === 'user' ? '앞' : '뒤'})
            </button>
            <div className="bt-spacer" />
            <p className="bt-hint">
              {concept.orders ? `${fields?.mission ?? '지시'}에 따라 ${timer}초마다 한 컷씩, ${concept.cellLabels?.join('·')} 4컷을 찍어요.` : `${timer}초 카운트다운마다 한 컷씩, 모두 4컷을 찍어요.`}
            </p>
            <button className="bt-primary" onClick={startAll} disabled={!!camError}>
              촬영 시작
            </button>
          </>
        )}

        {phase === 'shooting' && (
          <>
            <p className="bt-hint bt-big">{current + 1}번째 컷 찍는 중이에요</p>
            {mission && <p className="bt-now">“{mission}”</p>}
            <div className="bt-spacer" />
            <button className="bt-ghost" onClick={() => (abortRef.current = true)}>
              그만 찍기
            </button>
          </>
        )}

        {phase === 'review' && (
          <>
            <Seg
              options={[
                { id: 'frame', label: '프레임' },
                { id: 'decor', label: '펜 · 스티커' },
              ]}
              value={tab}
              onChange={(t) => {
                setTab(t);
                setSelected(null);
              }}
            />

            {tab === 'frame' && (
              <>
                {placardFields}
                {conceptId === 'xmas' && (
                  <Field label="크리스마스 프레임">
                    <div className="bt-xframes">
                      {[...XMAS_STYLES, ...XMAS_FRAMES.filter((f) => readyImg(layout === 'strip' ? f.strip : f.grid))].map((f) => (
                        <button key={f.id} className="bt-xframe" aria-pressed={xmasFrame === f.id} onClick={() => setXmasFrame(f.id)}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {xmasThumbs[f.id] ? <img src={xmasThumbs[f.id]} alt="" /> : <span className="bt-xframe-blank" />}
                          <b>{f.label}</b>
                        </button>
                      ))}
                    </div>
                  </Field>
                )}
                {conceptId === 'basic' && (
                <Field label="프레임">
                  <div className="bt-swatches">
                    {(Object.keys(FRAMES) as FrameId[]).map((id) => (
                      <button
                        key={id}
                        className="bt-swatch"
                        style={{ background: FRAMES[id].swatch }}
                        aria-pressed={frame === id}
                        aria-label={FRAMES[id].label}
                        title={FRAMES[id].label}
                        onClick={() => setFrame(id)}
                      />
                    ))}
                  </div>
                </Field>
                )}
                <Field label="필터">
                  <div className="bt-chips">
                    {FILTERS.map((f) => (
                      <button key={f.id} className="bt-chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                        {f.label}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="효과">
                  <div className="bt-chips">
                    {EFFECTS.map((f) => (
                      <button
                        key={f.id}
                        className="bt-chip"
                        aria-pressed={effects[f.id]}
                        onClick={() => setEffects((e) => ({ ...e, [f.id]: !e[f.id] }))}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="모양">
                  <Seg options={LAYOUTS.map((l) => ({ id: l.id, label: l.label }))} value={layout} onChange={setLayout} />
                </Field>
                {conceptId === 'basic' && (
                  <Field label="문구">
                    <input className="bt-input" value={caption} maxLength={20} onChange={(e) => setCaption(e.target.value)} />
                  </Field>
                )}
                <p className="bt-hint">사진에서 한 컷을 누르면 그 컷만 다시 찍어요.</p>
              </>
            )}

            {tab === 'decor' && (
              <>
                <Seg
                  options={[
                    { id: 'pen', label: '✎ 펜' },
                    { id: 'move', label: '✥ 스티커 옮기기' },
                  ]}
                  value={tool}
                  onChange={(t) => {
                    setTool(t);
                    if (t === 'pen') setSelected(null);
                  }}
                />
                <Field label="펜 색">
                  <div className="bt-swatches">
                    {PENS.map((p) => (
                      <button
                        key={p.id}
                        className="bt-swatch bt-swatch-sm"
                        style={{ background: p.color }}
                        aria-pressed={pen === p.color}
                        aria-label={p.label}
                        onClick={() => {
                          setPen(p.color);
                          setTool('pen');
                          setSelected(null);
                        }}
                      />
                    ))}
                  </div>
                </Field>
                <Field label="굵기">
                  <Seg options={SIZES.map((s) => ({ id: s.v, label: s.label }))} value={size} onChange={setSize} />
                </Field>
                <Field label="스티커 (누르면 붙어요)">
                  <div className="bt-stickers">
                    {[...STICKERS].sort((a, b) => Number(conceptId === 'xmas' ? !!b.xmas : 0) - Number(conceptId === 'xmas' ? !!a.xmas : 0)).map((s) => (
                      <button key={s.id} className="bt-sticker" aria-label={s.label} onClick={() => addSticker(s.id)}>
                        {s.src ? <img src={s.src} alt="" /> : s.emoji}
                      </button>
                    ))}
                  </div>
                </Field>
                <div className="bt-row">
                  <button className="bt-secondary" onClick={undo} disabled={!historyRef.current.length}>
                    ↶ 되돌리기
                  </button>
                  <button className="bt-secondary" onClick={wipe} disabled={!items.length}>
                    모두 지우기
                  </button>
                </div>
                <p className="bt-hint">애플펜슬로 그리면 누르는 힘에 따라 굵기가 달라져요. 스티커는 끌어서 옮기고, 오른쪽 아래 점으로 크기·각도를 바꿔요.</p>
              </>
            )}

            <div className="bt-spacer" />
            <button className="bt-primary" onClick={sendQr}>
              QR로 폰에 보내기
            </button>
            <div className="bt-row">
              <button className="bt-secondary" onClick={saveHere}>
                이 아이패드에 저장
              </button>
              <button className="bt-secondary" onClick={restart}>
                처음부터
              </button>
            </div>
          </>
        )}
      </aside>

      {share.state !== 'idle' && (
        <ShareSheet
          state={share.state}
          url={share.state === 'done' ? share.url : undefined}
          message={share.state === 'error' ? share.message : undefined}
          kicker={mug ? '사건 기록 발급' : conceptId === 'xmas' ? '카드 나왔어요' : '사진 나왔어요'}
          onRetry={sendQr}
          onClose={() => setShare({ state: 'idle' })}
          onRestart={restart}
        />
      )}
      {installOpen && <InstallSheet onClose={() => setInstallOpen(false)} />}
      {intro && (conceptId === 'xmas' ? <XmasIntro onStart={startFromIntro} /> : <MugshotIntro caseNo={placard.caseNo} onStart={startFromIntro} />)}
    </div>
  );
}

function Field({ label, extra, children }: { label: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="bt-label">
        <span>{label}</span>
        {extra}
      </div>
      {children}
    </div>
  );
}

function Seg<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="bt-seg">
      {options.map((o) => (
        <button key={String(o.id)} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Thumb({
  shot,
  version,
  aspect,
  n,
  active,
}: {
  shot: HTMLCanvasElement | null;
  version: number;
  aspect: number;
  n: number;
  active: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = 200;
    c.height = Math.round(200 / aspect);
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    if (shot) ctx.drawImage(coverCanvas(shot, c.width, c.height), 0, 0);
  }, [shot, version, aspect]);
  return (
    <div className="bt-thumb" data-active={active}>
      <canvas ref={ref} />
      {!shot && <span>{n}</span>}
    </div>
  );
}
