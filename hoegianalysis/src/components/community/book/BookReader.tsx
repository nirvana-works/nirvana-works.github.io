'use client';

import { useRouter } from 'next/navigation';
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import styles from './book.module.css';

// 본문 조각. p의 text에 있는 [1] 같은 표시는 notes의 주석으로 이어진다
export type Figure = {
  t: 'fig';
  src: string;
  w: number;
  h: number;
  alt: string;
  caption: string;
  credit?: string; // 그림 밑에 작게 붙는 출처·이용 조건
  maxWidth?: number; // 이보다 크게 보여 주지 않는다. 정하면 눌러서 크게 보기도 꺼진다
  reserve?: number; // 같은 쪽에 남겨 둘 줄 수 (설명, 제목 자리)
};
export type Block = { t: 'p'; text: string; keep?: boolean } | { t: 'h'; text: string } | Figure;
type Credit = { name: string; credit: string; urls: string[] };
type Props = {
  series: string;
  title: string;
  heading?: string; // 첫 쪽의 큰 제목. 없으면 title
  subtitle?: string;
  sections: Block[][]; // 절마다 새 쪽에서 시작한다
  notes?: string[];
  credits?: Credit[];
  signoff?: string;
  closeHref: string;
};

// 책 한 면. flow는 본문 몇 번째 쪽, end는 면지(표지 안쪽 종이), blank는 빈 쪽
type Leaf = { kind: 'flow'; n: number } | { kind: 'end' } | { kind: 'blank' };
type Geo = { vw: number; vh: number; two: boolean; pw: number; ph: number; tw: number; th: number; mx: number; mt: number; fs: number };
type Stage = 'closed' | 'moving' | 'open';

const GAP = 80;
const NOTE = /(\[\d+\])/;
const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function measure(vw: number, vh: number): Geo {
  const short = vh < 500; // 가로로 눕힌 휴대폰
  const two = vw > vh * 1.1 && (vw >= 900 || (short && vw >= 640));
  const edge = two ? 14 : 7; // 책장 바깥으로 보이는 표지
  const pw = Math.floor(two ? vw / 2 - edge : vw - edge);
  const ph = Math.floor(vh - edge * 2);
  const fs = two ? clamp(Math.min(pw / 34, ph / 36), 16, 23) : clamp(vw / 22, 16, 21);
  const tw = Math.floor(Math.min(pw - (two ? pw * 0.24 : 56), fs * 33));
  const mt = Math.round(short ? 40 : two ? ph * 0.12 : 68);
  // 줄 높이의 배수로 맞춰 마지막 줄이 잘리지 않게 한다
  const line = Math.round(fs * 1.85);
  const th = Math.max(line * 4, Math.floor((ph - mt - (short ? 38 : two ? ph * 0.12 : 64)) / line) * line);
  return { vw, vh, two, pw, ph, tw, th, mx: Math.round((pw - tw) / 2), mt, fs };
}

// 덮여 있을 때의 작은 책 크기. 화면이 아무리 길쭉해도 책 비율에 가깝게
function closedSize({ vw, vh, two }: Geo) {
  const open = (two ? vw / 2 : vw) / vh;
  const ratio = clamp(open, 0.68, 0.84);
  const h = Math.min(vh * 0.6, (vw * 0.7) / ratio);
  return { w: h * ratio, h };
}

// 지폐의 초상 테두리에서 따온 기요셰 무늬. 가운데 초상 자리는 비워 둔다
function Rosette({ className }: { className?: string }) {
  const paths = useMemo(() => {
    const make = (r: number, amp: number, k: number, phase: number) => {
      let d = '';
      for (let i = 0; i <= 360; i++) {
        const t = (i / 360) * Math.PI * 2;
        const q = r + amp * Math.sin(k * t + phase);
        d += `${i ? 'L' : 'M'}${(100 + q * 0.82 * Math.cos(t)).toFixed(1)} ${(120 + q * Math.sin(t)).toFixed(1)}`;
      }
      return `${d}Z`;
    };
    const out: string[] = [];
    for (let i = 0; i < 9; i++) out.push(make(94, 13, 18, (i / 9) * Math.PI * 2));
    for (let i = 0; i < 6; i++) out.push(make(73, 6, 30, (i / 6) * Math.PI * 2));
    return out;
  }, []);
  return (
    <svg viewBox="0 0 200 240" className={className} fill="none" stroke="currentColor" aria-hidden>
      {paths.map((d, i) => (
        <path key={i} d={d} strokeWidth=".55" />
      ))}
      <ellipse cx="100" cy="120" rx="52" ry="63.5" strokeWidth="1.6" />
      <ellipse cx="100" cy="120" rx="49" ry="60.5" strokeWidth=".5" />
    </svg>
  );
}

export function BookReader({ series, title, heading, subtitle, sections, notes = [], credits = [], signoff, closeHref }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const measurer = useRef<HTMLDivElement>(null);
  const stageEl = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const leafEl = useRef<HTMLDivElement>(null);
  const castL = useRef<HTMLDivElement>(null);
  const castR = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const p = useRef(0);
  const drag = useRef<{ x: number; y: number; lastX: number; lastT: number; v: number; dir: 0 | 1 | -1; hit: HTMLElement | null } | null>(null);

  const [geo, setGeo] = useState<Geo | null>(null);
  const [counts, setCounts] = useState<number[]>([1]); // 절마다의 쪽수
  const [popup, setPopup] = useState<{ note: number } | { fig: Figure } | null>(null);
  const popupRef = useRef(popup);
  popupRef.current = popup;
  const count = counts.reduce((a, b) => a + b, 0);
  const [view, setView] = useState(0);
  const [turn, setTurn] = useState<number | null>(null); // 넘어가는 중인 장: view i와 i+1 사이
  const [stage, setStage] = useState<Stage>('closed');
  const turnRef = useRef<number | null>(null);
  const viewRef = useRef(0);
  const stageRef = useRef<Stage>('closed');
  viewRef.current = view;
  stageRef.current = stage;

  // 펼침면 목록. 넓은 화면은 두 쪽씩(첫 왼쪽은 면지), 좁은 화면은 한 쪽씩
  const views = useMemo(() => {
    const flow: Leaf[] = Array.from({ length: count }, (_, n) => ({ kind: 'flow', n }));
    if (!geo?.two) return flow.map((r) => [null, r] as [Leaf | null, Leaf]);
    const all: Leaf[] = [{ kind: 'end' }, ...flow];
    if (all.length % 2) all.push({ kind: 'blank' });
    const out: [Leaf | null, Leaf][] = [];
    for (let i = 0; i < all.length; i += 2) out.push([all[i], all[i + 1]]);
    return out;
  }, [count, geo?.two]);
  const last = views.length - 1;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (!d.open) d.showModal();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    const size = () => setGeo(measure(d.clientWidth, d.clientHeight));
    size();
    const ro = new ResizeObserver(size);
    ro.observe(d);
    return () => {
      ro.disconnect();
      root.style.overflow = prev;
      cancelAnimationFrame(raf.current);
      if (d.open) d.close();
    };
  }, []);

  // 글꼴과 화면 크기에 따라 전체 쪽수를 다시 센다
  useIsoLayout(() => {
    if (!geo) return;
    const run = () => {
      const m = measurer.current;
      if (!m) return;
      const next = Array.from(m.children, (c) => Math.max(1, Math.round((c.scrollWidth + GAP) / (geo.tw + GAP))));
      setCounts((prev) => (prev.length === next.length && prev.every((n, i) => n === next[i]) ? prev : next));
    };
    run();
    let live = true;
    document.fonts.ready.then(() => live && run());
    document.fonts.addEventListener('loadingdone', run);
    return () => {
      live = false;
      document.fonts.removeEventListener('loadingdone', run);
    };
  }, [geo]);

  // 화면을 돌리면 읽던 쪽 근처로
  const wasTwo = useRef<boolean | null>(null);
  useEffect(() => {
    if (!geo) return;
    if (wasTwo.current !== null && wasTwo.current !== geo.two) setView((v) => (geo.two ? Math.floor((v + 1) / 2) : Math.max(0, v * 2 - 1)));
    wasTwo.current = geo.two;
  }, [geo]);
  useEffect(() => setView((v) => Math.min(v, last)), [last]);

  // 넘기는 정도(0~1)를 종이 조각들의 각도로. 바깥쪽 조각이 먼저 들려 종이가 휜다
  const paint = useCallback((value: number) => {
    p.current = value;
    const strips = leafEl.current?.querySelectorAll<HTMLElement>('[data-strip]');
    if (strips?.length) {
      const lag = 0.42;
      const angleAt = (k: number) => -180 * clamp(value * (1 + lag) - lag * (1 - k / (strips.length - 1)));
      // 그늘은 조각의 양 끝 값을 이어서 띠가 보이지 않게 한다
      const shadeAt = (k: number) => (Math.sin((-angleAt(k) * Math.PI) / 180) * 0.34).toFixed(3);
      strips.forEach((s, k) => {
        s.style.transform = `rotateY(${(angleAt(k) - (k ? angleAt(k - 1) : 0)).toFixed(3)}deg)`;
        s.style.setProperty('--s0', shadeAt(k - 0.5));
        s.style.setProperty('--s1', shadeAt(k + 0.5));
      });
    }
    if (castR.current) castR.current.style.opacity = String(clamp(1 - value) * (value > 0 ? 0.75 : 0));
    if (castL.current) castL.current.style.opacity = String(clamp((value - 0.45) * 1.8) * (value < 1 ? 0.6 : 0));
  }, []);

  const animate = useCallback((from: number, to: number, ms: number, step: (v: number) => void, done: () => void) => {
    cancelAnimationFrame(raf.current);
    if (reduced() || from === to) {
      step(to);
      done();
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = clamp((now - t0) / ms);
      step(from + (to - from) * ease(t));
      if (t < 1) raf.current = requestAnimationFrame(tick);
      else done();
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  const begin = useCallback((i: number, at: number) => {
    p.current = at;
    turnRef.current = i;
    setTurn(i);
  }, []);

  const settle = useCallback((i: number, to: number) => {
    cancelAnimationFrame(raf.current);
    turnRef.current = null;
    viewRef.current = i + to;
    setTurn(null);
    setView(i + to);
  }, []);

  useIsoLayout(() => {
    paint(turn === null ? 0 : p.current);
  }, [turn, geo, paint]);

  const target = useRef(0);
  const go = useCallback(
    (dir: 1 | -1) => {
      if (stageRef.current !== 'open') return;
      if (turnRef.current !== null) settle(turnRef.current, target.current); // 빠르게 연달아 넘기기
      const i = dir > 0 ? viewRef.current : viewRef.current - 1;
      if (i < 0 || i >= last) return;
      const from = dir > 0 ? 0 : 1;
      target.current = 1 - from;
      begin(i, from);
      animate(from, 1 - from, 850, paint, () => settle(i, 1 - from));
    },
    [animate, begin, last, paint, settle],
  );

  // 표지 여닫기: 작은 책이 커지면서 펼쳐진다
  const pose = useCallback(
    (v: number) => {
      const s = stageEl.current;
      if (!s || !geo) return;
      const { w, h } = closedSize(geo);
      const sx = w / (geo.two ? geo.vw / 2 : geo.vw);
      const sy = h / geo.vh;
      const kx = sx + (1 - sx) * v;
      const ky = sy + (1 - sy) * v;
      s.style.transform = `translateX(${geo.two ? (-geo.vw / 4) * sx * (1 - v) : 0}px) scale(${kx}, ${ky})`;
      // 표지 비율을 책답게 맞추느라 눌린 만큼 제목은 도로 편다
      s.style.setProperty('--unsquash', (kx / ky).toFixed(4));
      if (cover.current) {
        const a = -180 * clamp(v * 1.12);
        cover.current.style.transform = `rotateY(${a}deg)`;
      }
    },
    [geo],
  );
  useIsoLayout(() => {
    if (stage !== 'moving') pose(stage === 'open' ? 1 : 0);
  }, [stage, pose]);

  const open = useCallback(() => {
    if (stageRef.current !== 'closed') return;
    stageRef.current = 'moving';
    setStage('moving');
    animate(0, 1, 1300, pose, () => setStage('open'));
  }, [animate, pose]);

  const close = useCallback(() => {
    const leave = () => router.push(closeHref, { scroll: false });
    if (stageRef.current === 'closed') return leave();
    if (stageRef.current === 'moving') return;
    if (turnRef.current !== null) settle(turnRef.current, target.current);
    stageRef.current = 'moving';
    setStage('moving');
    animate(1, 0, 800, pose, leave);
  }, [animate, closeHref, pose, router, settle]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // 브라우저가 Esc로 책을 바로 닫아 버리는 경우가 있어 직접 처리한다
      if (e.key === 'Escape') {
        e.preventDefault();
        if (popupRef.current) setPopup(null);
        else close();
        return;
      }
      if (popupRef.current) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        if (stageRef.current === 'closed') open();
        else go(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        go(-1);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [close, go, open]);

  // 손가락을 따라 넘기기. 거의 안 움직였으면 누른 쪽으로 한 장
  const down = (e: React.PointerEvent) => {
    if (stage !== 'open' || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    if (turnRef.current !== null) settle(turnRef.current, target.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastT: e.timeStamp, v: 0, dir: 0, hit: (e.target as HTMLElement).closest<HTMLElement>('[data-note],[data-zoom]') };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !geo) return;
    const dx = e.clientX - d.x;
    if (!d.dir) {
      if (Math.abs(dx) < 8) return;
      const dir = dx < 0 ? 1 : -1;
      const i = dir > 0 ? viewRef.current : viewRef.current - 1;
      if (i < 0 || i >= last) return;
      d.dir = dir;
      begin(i, dir > 0 ? 0 : 1);
    }
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.v = (e.clientX - d.lastX) / dt;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    const amount = clamp((-dx * d.dir) / (geo.two ? geo.pw * 1.7 : geo.pw * 1.1));
    paint(d.dir > 0 ? amount : 1 - amount);
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !geo) return;
    if (!d.dir) {
      if (e.type !== 'pointerup' || Math.hypot(e.clientX - d.x, e.clientY - d.y) >= 8) return;
      if (d.hit?.dataset.note) return setPopup({ note: Number(d.hit.dataset.note) });
      if (d.hit?.dataset.zoom) {
        const fig = sections.flat().find((b): b is Figure => b.t === 'fig' && b.src === d.hit?.dataset.zoom);
        return setPopup(fig ? { fig } : null);
      }
      go(e.clientX > geo.vw * (geo.two ? 0.5 : 0.35) ? 1 : -1);
      return;
    }
    const i = turnRef.current;
    if (i === null) return;
    const done = d.dir > 0 ? p.current : 1 - p.current;
    const flick = -d.v * d.dir;
    const finish = e.type === 'pointerup' && flick > -0.2 && (done > 0.3 || flick > 0.35);
    const to = (d.dir > 0) === finish ? 1 : 0;
    target.current = to;
    animate(p.current, to, 220 + 480 * Math.abs(to - p.current), paint, () => settle(i, to));
  };

  // 주석 표시를 작은 번호로. 누르면 주석이 뜬다
  const inline = (text: string) =>
    notes.length === 0
      ? text
      : text.split(NOTE).map((part, i) => {
          const n = i % 2 ? Number(part.slice(1, -1)) : 0;
          return n && notes[n - 1] ? (
            <sup key={i} data-note={n} className={styles.ref}>
              {n}
            </sup>
          ) : (
            part
          );
        });

  // 그림이 늦게 떠도 쪽수가 바뀌지 않게 크기를 미리 정한다
  const figure = (b: Figure) => {
    if (!geo) return null;
    const line = Math.round(geo.fs * 1.85);
    const reserve = b.reserve ?? (geo.vh < 500 ? 4 : b.credit ? 6 : 5);
    const maxH = Math.max(line * 3, geo.th - line * reserve);
    const w = Math.floor(Math.min(geo.tw, b.maxWidth ?? Infinity, (maxH * b.w) / b.h));
    return (
      <figure key={b.src}>
        <img src={b.src} alt="" draggable={false} data-zoom={b.maxWidth ? undefined : b.src} style={{ width: w, height: Math.round((w * b.h) / b.w) }} />
        <figcaption>
          {b.caption}
          {b.credit && <span className={styles.credit}>{b.credit}</span>}
        </figcaption>
      </figure>
    );
  };

  const block = (b: Block) => {
    if (b.t === 'fig') return figure(b);
    if (b.t === 'h')
      return (
        <h3 key={b.text} className={styles.sectionHead}>
          {b.text}
        </h3>
      );
    return (
      <p key={b.text} className={b.keep ? styles.keep : undefined}>
        {inline(b.text)}
      </p>
    );
  };

  const flows = sections.map((blocks, s) => {
    const opener = s === 0 && (
      <header className={styles.opener}>
        <p>{series}</p>
        <h2>{heading ?? title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </header>
    );
    const lastBlock = blocks[blocks.length - 1];
    if (!signoff || s < sections.length - 1 || lastBlock.t !== 'p')
      return (
        <Fragment key={s}>
          {opener}
          {blocks.map(block)}
        </Fragment>
      );
    return (
      <Fragment key={s}>
        {opener}
        {blocks.slice(0, -1).map(block)}
        {/* 맺음 날짜만 다음 쪽에 홀로 남지 않게 마지막 문단과 묶는다 */}
        <div className={styles.keep}>
          <p>{inline(lastBlock.text)}</p>
          <p className={styles.signoff}>{signoff}</p>
        </div>
      </Fragment>
    );
  });
  if (notes.length)
    flows.push(
      <Fragment key="notes">
        <h3 className={styles.sectionHead}>인물 주석</h3>
        <ol className={styles.notes}>
          {notes.map((t, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </Fragment>,
    );
  if (credits.length)
    flows.push(
      <Fragment key="credits">
        <h3 className={styles.sectionHead}>그림 출처</h3>
        <ul className={styles.notes}>
          {credits.map((c) => (
            <li key={c.name}>
              {c.name}: {c.credit}
              {c.urls.map((u) => (
                <span key={u} className={styles.url}>
                  {u}
                </span>
              ))}
            </li>
          ))}
        </ul>
      </Fragment>,
    );

  // 전체에서 n번째 쪽이 몇 번째 절의 몇 번째 쪽인지
  const locate = (n: number) => {
    let s = 0;
    while (s < counts.length - 1 && n >= counts[s]) n -= counts[s++];
    return { s, n };
  };

  const flowStyle = geo ? { width: geo.tw, height: geo.th, columnWidth: geo.tw, columnGap: GAP } : undefined;

  const page = (leaf: Leaf | null, side: 'l' | 'r') => {
    if (!geo || !leaf) return <div className={`${styles.page} ${styles.blankBack}`} style={geo ? { width: geo.pw, height: geo.ph } : undefined} />;
    const at = leaf.kind === 'flow' ? locate(leaf.n) : null;
    return (
      <div className={`${styles.page} ${side === 'l' ? styles.left : styles.right} ${leaf.kind === 'end' ? styles.endpaper : ''}`} style={{ width: geo.pw, height: geo.ph }}>
        {leaf.kind === 'end' && <Rosette className={styles.endRosette} />}
        {leaf.kind === 'flow' && at && (
          <>
            {leaf.n > 0 && (
              <div className={styles.running} style={{ left: geo.mx, width: geo.tw, top: geo.mt * 0.46 }}>
                {geo.two ? (side === 'l' ? series : title) : `${series} · ${title}`}
              </div>
            )}
            <div className={styles.clip} style={{ left: geo.mx, top: geo.mt, width: geo.tw, height: geo.th }}>
              <div className={styles.flow} style={{ ...flowStyle, transform: `translateX(${-at.n * (geo.tw + GAP)}px)` }}>
                {flows[at.s]}
              </div>
            </div>
            <div className={styles.folio} style={{ left: geo.mx, width: geo.tw }}>
              {leaf.n + 1}
            </div>
          </>
        )}
      </div>
    );
  };

  const strips = geo?.two ? 14 : 9;
  const strip = (k: number, front: Leaf, back: Leaf | null): React.ReactNode => {
    if (!geo || k >= strips) return null;
    const w = geo.pw / strips;
    return (
      <div data-strip className={styles.strip} style={{ left: k ? w : 0, width: w }}>
        <div className={styles.face} style={{ width: w + 0.7 }}>
          <div style={{ position: 'absolute', left: -k * w }}>{page(front, 'r')}</div>
          <i className={styles.shade} />
        </div>
        <div className={`${styles.face} ${styles.back}`} style={{ width: w + 0.7 }}>
          <div style={{ position: 'absolute', left: -(geo.pw - (k + 1) * w) }}>{page(back, 'l')}</div>
          <i className={styles.shade} />
        </div>
        {strip(k + 1, front, back)}
      </div>
    );
  };

  const shownL = views[Math.min(turn ?? view, last)][0];
  const shownR = views[Math.min(turn === null ? view : turn + 1, last)][1];
  const read = last ? view / last : 1;
  const vars = geo
    ? ({ '--fs': `${geo.fs}px`, '--lh': `${Math.round(geo.fs * 1.85)}px`, '--th': `${geo.th}px`, '--u': `${Math.min(geo.pw, geo.ph * 0.8) / 100}px`, '--half': `${geo.two ? geo.vw / 2 : geo.vw}px` } as React.CSSProperties)
    : undefined;

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      data-stage={stage}
      aria-label={`${series}, ${title}`}
      style={vars}
      onCancel={(e) => {
        e.preventDefault();
        if (popup) setPopup(null);
        else close();
      }}
      onClose={() => {
        // 뒤로 가기 동작 등으로 브라우저가 닫았을 때도 목록으로 돌아간다
        if (dialog.current && !dialog.current.open) router.push(closeHref, { scroll: false });
      }}
      onClick={(e) => {
        if (stage === 'closed' && e.target === e.currentTarget) close();
      }}
    >
      {/* 화면 낭독기는 쪽 나눔 없이 전체 글을 읽는다 */}
      <article className={styles.srOnly}>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {sections.flat().map((b, i) =>
          b.t === 'h' ? (
            <h2 key={i}>{b.text}</h2>
          ) : (
            <p key={i}>{b.t === 'p' ? b.text : [`${b.alt}.`, b.caption, b.credit].filter(Boolean).join(' ')}</p>
          ),
        )}
        {signoff && <p>{signoff}</p>}
        {notes.length > 0 && <h2>인물 주석</h2>}
        {notes.map((t, i) => (
          <p key={i}>
            [{i + 1}] {t}
          </p>
        ))}
        {credits.length > 0 && <h2>그림 출처</h2>}
        {credits.map((c) => (
          <p key={c.name}>{[`${c.name}: ${c.credit}`, ...c.urls].join(' ')}</p>
        ))}
      </article>

      {geo && (
        <>
          <div className={styles.measure} aria-hidden>
            <div ref={measurer}>
              {flows.map((f, i) => (
                <div key={i} className={styles.flow} style={flowStyle}>
                  {f}
                </div>
              ))}
            </div>
          </div>

          <div
            ref={stageEl}
            className={`${styles.stage} ${geo.two ? styles.two : styles.one}`}
            style={{ width: geo.vw, height: geo.vh }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            aria-hidden={stage !== 'open'}
          >
            {geo.two && stage === 'open' && (
              <div className={`${styles.board} ${styles.boardL}`} aria-hidden>
                <div className={styles.stackL} style={{ width: 2 + read * 8 }} />
                <div className={styles.slotL}>
                  {page(shownL, 'l')}
                  <div ref={castL} className={styles.castL} />
                </div>
              </div>
            )}
            <div className={`${styles.board} ${styles.boardR}`} aria-hidden>
              <div className={styles.stackR} style={{ width: 2 + (1 - read) * (geo.two ? 8 : 3) }} />
              <div className={styles.slotR}>
                {page(shownR, 'r')}
                <div ref={castR} className={styles.castR} />
              </div>
            </div>
            {turn !== null && turn < last && (
              <div ref={leafEl} className={styles.leaf} style={{ left: geo.two ? geo.vw / 2 : 0, width: geo.pw, height: geo.ph }} aria-hidden>
                {strip(0, views[turn][1], views[turn + 1][0])}
              </div>
            )}
            {stage !== 'open' && (
              <div ref={cover} className={styles.cover} aria-hidden>
                <div className={styles.coverFront}>
                  <div className={styles.coverArt}>
                    <Rosette className={styles.rosette} />
                    <p className={styles.coverTitle}>
                      화폐로 보는
                      <br />
                      인물 평전
                    </p>
                    <p className={styles.coverSub}>{title}</p>
                  </div>
                </div>
                <div className={styles.coverBack}>
                  <div className={`${styles.page} ${styles.left} ${styles.endpaper}`} style={{ width: geo.pw, height: geo.ph }}>
                    <Rosette className={styles.endRosette} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {stage === 'closed' && (
            <>
              <button type="button" className={styles.openHit} style={{ width: closedSize(geo).w, height: closedSize(geo).h }} onClick={open} autoFocus>
                <span className={styles.srOnly}>{title} 책 펼치기</span>
              </button>
              <p className={styles.hint} style={{ top: geo.vh / 2 + closedSize(geo).h / 2 + 24 }} aria-hidden>
                책을 누르면 펼쳐져요
              </p>
              <button type="button" className={styles.dismiss} onClick={close}>
                닫기
              </button>
            </>
          )}
          {stage === 'open' && (
            <>
              <button type="button" className={styles.ribbon} onClick={close}>
                덮기
              </button>
              <button type="button" className={`${styles.nav} ${styles.prev}`} onClick={() => go(-1)} disabled={view === 0} aria-label="앞 장으로">
                ‹
              </button>
              <button type="button" className={`${styles.nav} ${styles.next}`} onClick={() => go(1)} disabled={view >= last} aria-label="다음 장으로">
                ›
              </button>
            </>
          )}
          {popup && (
            <div className={'fig' in popup ? styles.zoom : styles.notePop} onClick={() => setPopup(null)}>
              {'fig' in popup ? (
                <img src={popup.fig.src} alt={popup.fig.alt} style={{ width: `max(${popup.fig.w >= 1400 ? 640 : 0}px, min(96vw, ${popup.fig.w}px, ${Math.round((geo.vh * 0.94 * popup.fig.w) / popup.fig.h)}px))` }} />
              ) : (
                <p role="note">{notes[popup.note - 1]}</p>
              )}
              <button type="button" className={styles.popClose} autoFocus>
                닫기
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
