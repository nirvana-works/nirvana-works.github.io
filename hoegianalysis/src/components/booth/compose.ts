// 네컷부스: 찍은 컷 4장을 레트로 사진관 느낌의 한 장(세로 네컷 / 2x2)으로 합친다. 모두 캔버스에서 그린다.
// 필름·인화지 프레임은 코드로 그리고, 콜라주 프레임은 Gemini 그림(신문지, 찢은 종이, 마스킹테이프)을 붙인다

import { ASSET, XMAS_FRAMES, readyImg } from './assets';
import { drawRansom } from './ransom';
import { chartLines, conceptOf, type ConceptId, type Placard } from './concepts';

export type LayoutId = 'strip' | 'grid';
export type FrameId = 'collage' | 'film' | 'paper' | 'sepia' | 'white' | 'rose';
export type FilterId = 'none' | 'retro' | 'mono' | 'sepia' | 'soft';
export interface Effects {
  /** 마지막 컷 오른쪽 아래 주황 날짜 도장 */
  date: boolean;
  /** 필름 입자 */
  grain: boolean;
  /** 컷 모서리 빛샘 */
  leak: boolean;
}

type Rect = { x: number; y: number; w: number; h: number };
export interface LayoutSpec {
  W: number;
  H: number;
  side: number;
  cells: Rect[];
  footTop: number;
  /** 한 컷의 가로/세로 비율 */
  aspect: number;
}

export const LAYOUTS: { id: LayoutId; label: string }[] = [
  { id: 'strip', label: '세로 네컷' },
  { id: 'grid', label: '2 × 2' },
];

export function layoutSpec(id: LayoutId): LayoutSpec {
  if (id === 'strip') {
    // 컷은 3:2 가로. 양옆 여백은 필름 구멍 자리
    const W = 1200, side = 100, top = 100, g = 40;
    const cw = W - 2 * side, ch = Math.round((cw * 2) / 3);
    const cells = [0, 1, 2, 3].map((i) => ({ x: side, y: top + i * (ch + g), w: cw, h: ch }));
    const footTop = top + 4 * ch + 3 * g;
    return { W, H: footTop + 400, side, cells, footTop, aspect: cw / ch };
  }
  // 2x2: 컷은 3:4 세로
  const W = 1800, side = 110, top = 110, g = 44;
  const cw = (W - 2 * side - g) / 2, ch = Math.round((cw * 4) / 3);
  const cells = [0, 1, 2, 3].map((i) => ({ x: side + (i % 2) * (cw + g), y: top + Math.floor(i / 2) * (ch + g), w: cw, h: ch }));
  const footTop = top + 2 * ch + g;
  return { W, H: footTop + 380, side, cells, footTop, aspect: cw / ch };
}

export const FRAMES: Record<FrameId, { label: string; bg: string; fg: string; sub: string; swatch: string; film?: boolean; paper?: boolean }> = {
  collage: { label: '콜라주', bg: '#e4dfd2', fg: '#1d1a16', sub: '#3f5a80', swatch: `url(${ASSET.newsprint}) center / 300% #e4dfd2` },
  film: {
    label: '필름',
    bg: '#151210',
    fg: '#f3e7d0',
    sub: '#ff8a2a',
    film: true,
    swatch: 'radial-gradient(circle at 50% 22%, #f3e7d0 0 3px, transparent 4px), radial-gradient(circle at 50% 78%, #f3e7d0 0 3px, transparent 4px), #151210',
  },
  paper: { label: '인화지', bg: '#efe3c8', fg: '#3b2e20', sub: '#8a7556', paper: true, swatch: '#efe3c8' },
  sepia: { label: '세피아', bg: '#3b2a1d', fg: '#f1e1c3', sub: '#c8a477', paper: true, swatch: '#3b2a1d' },
  rose: { label: '로즈', bg: '#e6c5bd', fg: '#5a2d27', sub: '#956660', paper: true, swatch: '#e6c5bd' },
  white: { label: '화이트', bg: '#fbf9f4', fg: '#1d1d1d', sub: '#8f8f8f', swatch: '#fbf9f4' },
};

export const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'retro', label: '레트로' },
  { id: 'none', label: '원본' },
  { id: 'mono', label: '흑백' },
  { id: 'sepia', label: '세피아' },
  { id: 'soft', label: '뽀샤시' },
];

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
const lut = (fn: (v: number) => number) => {
  const l = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) l[i] = fn(i);
  return l;
};
const softCurve = (v: number) => 255 * Math.pow(v / 255, 0.8) * 0.9 + 24;
const SOFT = [lut((v) => softCurve(v) + 6), lut(softCurve), lut((v) => softCurve(v) + 2)];
const CONTRAST = lut((v) => (v - 128) * 1.15 + 128);
// 레트로: 검정이 살짝 들뜨고(바랜 느낌) 노랗게, 파랑은 눌러 준다
const RETRO = [lut((v) => 22 + v * 0.9), lut((v) => 16 + v * 0.86), lut((v) => 30 + v * 0.7)];

function applyFilter(ctx: CanvasRenderingContext2D, w: number, h: number, filter: FilterId) {
  if (filter === 'none') return;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const y = r * 0.299 + g * 0.587 + b * 0.114;
    if (filter === 'mono') {
      d[i] = d[i + 1] = d[i + 2] = CONTRAST[y | 0];
    } else if (filter === 'sepia') {
      const c = CONTRAST[y | 0];
      d[i] = clamp(c * 0.94 + 42);
      d[i + 1] = clamp(c * 0.84 + 26);
      d[i + 2] = clamp(c * 0.62 + 14);
    } else if (filter === 'retro') {
      // 채도를 25% 빼고 바랜 색으로
      d[i] = RETRO[0][(r * 0.75 + y * 0.25) | 0];
      d[i + 1] = RETRO[1][(g * 0.75 + y * 0.25) | 0];
      d[i + 2] = RETRO[2][(b * 0.75 + y * 0.25) | 0];
    } else {
      d[i] = SOFT[0][r];
      d[i + 1] = SOFT[1][g];
      d[i + 2] = SOFT[2][b];
    }
  }
  ctx.putImageData(img, 0, 0);
  if (filter === 'retro' || filter === 'sepia' || filter === 'mono') {
    // 가장자리가 어두운 옛날 렌즈 느낌
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(20,10,0,0.38)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }
}

/** src를 w×h 칸에 가운데 기준으로 꽉 채워(cover) 그린 새 캔버스 */
export function coverCanvas(src: HTMLCanvasElement, w: number, h: number, filter: FilterId = 'none'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  const ctx = c.getContext('2d', { willReadFrequently: filter !== 'none' })!;
  const sa = src.width / src.height, ra = c.width / c.height;
  let sw = src.width, sh = src.height;
  if (sa > ra) sw = sh * ra;
  else sh = sw / ra;
  ctx.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
  applyFilter(ctx, c.width, c.height, filter);
  return c;
}

// ---- 필름 입자: 회색 잡음 타일 하나를 만들어 두고 overlay로 덮는다 ----
let noiseTile: HTMLCanvasElement | null = null;
function noise(): HTMLCanvasElement {
  if (noiseTile) return noiseTile;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 110;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return (noiseTile = c);
}

function overlayNoise(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, alpha: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = alpha;
  ctx.fillStyle = ctx.createPattern(noise(), 'repeat')!;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// ---- 빛샘: 컷마다 다른 모서리에 주황 빛 ----
const LEAK_AT: [number, number][] = [[0, 0], [1, 0.15], [0.05, 1], [1, 0.9]];
function lightLeak(ctx: CanvasRenderingContext2D, r: Rect, i: number) {
  const [fx, fy] = LEAK_AT[i % 4];
  const cx = r.x + fx * r.w, cy = r.y + fy * r.h, rad = Math.max(r.w, r.h) * 0.75;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
  g.addColorStop(0, 'rgba(255,150,60,0.6)');
  g.addColorStop(0.35, 'rgba(255,70,30,0.25)');
  g.addColorStop(1, 'rgba(255,60,30,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.restore();
}

// ---- 날짜 도장: 옛날 필름 카메라의 주황 7세그먼트 숫자 ----
const SEG: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd',
};
function segDigit(ctx: CanvasRenderingContext2D, ch: string, x: number, y: number, h: number) {
  const w = h * 0.55, t = h * 0.13, half = h / 2;
  const R: Record<string, [number, number, number, number]> = {
    a: [x + t, y, w - 2 * t, t],
    b: [x + w - t, y + t, t, half - 1.5 * t],
    c: [x + w - t, y + half + 0.5 * t, t, half - 1.5 * t],
    d: [x + t, y + h - t, w - 2 * t, t],
    e: [x, y + half + 0.5 * t, t, half - 1.5 * t],
    f: [x, y + t, t, half - 1.5 * t],
    g: [x + t, y + half - t / 2, w - 2 * t, t],
  };
  for (const s of SEG[ch] ?? '') ctx.fillRect(...R[s]);
}
export function dateStamp(ctx: CanvasRenderingContext2D, text: string, right: number, bottom: number, h: number) {
  const adv = h * 0.72, gap = h * 0.45;
  const width = [...text].reduce((s, c) => s + (c === ' ' ? gap : c === "'" ? h * 0.3 : adv), 0);
  let x = 0;
  const y = 0;
  ctx.save();
  // 도장 왼쪽 위를 원점으로 옮긴 뒤 살짝 기울인다 (원점 기준으로 기울여야 자리가 안 밀린다)
  ctx.translate(right - width, bottom - h);
  ctx.transform(1, 0, -0.14, 1, h * 0.14, 0);
  ctx.fillStyle = '#ffa033';
  ctx.shadowColor = 'rgba(255,100,0,0.9)';
  ctx.shadowBlur = h * 0.5;
  ctx.globalAlpha = 0.92;
  for (const c of text) {
    if (c === ' ') x += gap;
    else if (c === "'") {
      ctx.fillRect(x + h * 0.06, y, h * 0.12, h * 0.3);
      x += h * 0.3;
    } else {
      segDigit(ctx, c, x, y, h);
      x += adv;
    }
  }
  ctx.restore();
}
/** 2026.12.12 → '26 12 12 */
export const stampText = (date: string) => {
  const [y, m, d] = date.split('.');
  return `'${y.slice(2)} ${m} ${d}`;
};

// ---- 필름 테두리: 양옆 구멍과 주황 컷 번호 ----
function filmEdges(ctx: CanvasRenderingContext2D, L: LayoutSpec, F: (typeof FRAMES)[FrameId], mono: string) {
  const hw = L.side * 0.34, hh = hw * 0.72, step = hh * 2.3;
  ctx.fillStyle = '#efe6d4';
  for (const cx of [L.side / 2, L.W - L.side / 2]) {
    for (let y = step / 2; y < L.H - hh; y += step) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(cx - hw / 2, y, hw, hh, hh * 0.25);
      else ctx.rect(cx - hw / 2, y, hw, hh);
      ctx.fill();
    }
  }
  const fs = Math.round(L.W * 0.016);
  ctx.fillStyle = F.sub;
  ctx.font = `600 ${fs}px ${mono}`;
  ctx.textBaseline = 'top';
  L.cells.forEach((r, i) => {
    ctx.textAlign = 'left';
    ctx.fillText(`▸ ${i + 1}A`, r.x + 4, r.y + r.h + fs * 0.35);
    ctx.textAlign = 'right';
    ctx.fillText('STUDIO 400', r.x + r.w - 4, r.y + r.h + fs * 0.35);
  });
}

export interface ComposeInput {
  /** 크리스마스 프레임 id (XMAS_FRAMES). 없거나 파일이 없으면 기본 카드 프레임 */
  xmasFrame?: string;
  concept: ConceptId;
  placard: Placard;
  layout: LayoutId;
  frame: FrameId;
  filter: FilterId;
  effects: Effects;
  caption: string;
  date: string;
  serif: string;
  mono: string;
  display: string;
  sans: string;
  /** 좁고 굵은 숫자 (Oswald) */
  cond: string;
  /** 분필 손글씨 (나눔손글씨 펜) */
  hand: string;
  /** 크리스마스: 클래식 세리프 (Cormorant Garamond) */
  classic: string;
  shots: (HTMLCanvasElement | null)[];
  versions: number[];
}

const cellCache = new Map<string, HTMLCanvasElement>();

export function compose(out: HTMLCanvasElement, p: ComposeInput) {
  const L = layoutSpec(p.layout);
  const F = FRAMES[p.frame];
  out.width = L.W;
  out.height = L.H;
  const ctx = out.getContext('2d')!;
  if (p.concept === 'mugshot') return composeMugshot(ctx, L, p);
  if (p.concept === 'xmas') {
    const fr = XMAS_FRAMES.find((f) => f.id === p.xmasFrame);
    const keyed = fr && keyedFrame(p.layout === 'strip' ? fr.strip : fr.grid);
    if (keyed) return composeXmasFrame(ctx, L, p, keyed);
    const style = XMAS_STYLES.find((x) => x.id === p.xmasFrame)?.id ?? 'ribbon';
    return composeXmas(ctx, L, p, style);
  }
  ctx.fillStyle = F.bg;
  ctx.fillRect(0, 0, L.W, L.H);
  if (p.frame === 'collage') return composeCollage(ctx, L, p);
  if (F.paper) overlayNoise(ctx, 0, 0, L.W, L.H, 0.35);
  if (F.film) filmEdges(ctx, L, F, p.mono);

  const radius = F.film ? Math.round(L.W * 0.006) : Math.round(L.W * 0.004);
  L.cells.forEach((r, i) => {
    ctx.save();
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(r.x, r.y, r.w, r.h, radius);
    else ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    const shot = p.shots[i];
    if (shot) {
      const key = `${i}|${p.versions[i]}|${p.layout}|${p.filter}`;
      let cell = cellCache.get(key);
      if (!cell) {
        for (const k of cellCache.keys()) if (k.startsWith(`${i}|`)) cellCache.delete(k);
        cell = coverCanvas(shot, r.w, r.h, p.filter);
        cellCache.set(key, cell);
      }
      ctx.drawImage(cell, r.x, r.y, r.w, r.h);
      if (p.effects.leak) lightLeak(ctx, r, i);
    } else {
      ctx.fillStyle = F.sub;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.restore();
    // 인화지 프레임은 사진 둘레에 가는 선
    if (F.paper || p.frame === 'white') {
      ctx.save();
      ctx.strokeStyle = F.fg;
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
      ctx.restore();
    }
  });

  if (p.effects.grain) L.cells.forEach((r) => overlayNoise(ctx, r.x, r.y, r.w, r.h, 0.22));

  if (p.effects.date) {
    const last = L.cells[3];
    const h = Math.round(last.h * 0.065);
    dateStamp(ctx, stampText(p.date), last.x + last.w - h * 0.9, last.y + last.h - h * 0.8, h);
  }

  // 아래 문구와 날짜
  const footH = L.H - L.footTop;
  const cx = L.W / 2;
  const capSize = Math.round(L.W * (p.layout === 'strip' ? 0.066 : 0.05));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = F.fg;
  const caption = p.caption.trim();
  let s = capSize;
  ctx.font = `700 ${s}px ${p.serif}`;
  while (s > 24 && ctx.measureText(caption).width > L.W - 2 * L.side - 40) {
    s -= 4;
    ctx.font = `700 ${s}px ${p.serif}`;
  }
  ctx.fillText(caption, cx, L.footTop + footH * 0.4);
  ctx.fillStyle = F.sub;
  const sub = Math.round(capSize * 0.3);
  ctx.font = `500 ${sub}px ${p.mono}`;
  ctx.fillText(`${p.date.replace(/\./g, '. ')}   ·   PHOTO STUDIO`, cx, L.footTop + footH * 0.66);
}

// ---- 콜라주 프레임: 신문지 바탕, 대각선 파란 종이, 흰 테두리 사진을 살짝 비뚤게 테이프로 붙이고, 문구는 협박편지 ----
const CELL_TILT = [-1.3, 1.0, -0.7, 1.4];
const TAPES = [ASSET.tapeCream, ASSET.tapeBlue, ASSET.tapePink, ASSET.tapeCream];

function cellImage(p: ComposeInput, i: number, r: Rect) {
  const shot = p.shots[i];
  if (!shot) return null;
  const key = `${i}|${p.versions[i]}|${p.layout}|${p.filter}`;
  let cell = cellCache.get(key);
  if (!cell) {
    for (const k of cellCache.keys()) if (k.startsWith(`${i}|`)) cellCache.delete(k);
    cell = coverCanvas(shot, r.w, r.h, p.filter);
    cellCache.set(key, cell);
  }
  return cell;
}

function drawImageRot(ctx: CanvasRenderingContext2D, img: HTMLImageElement, cx: number, cy: number, w: number, rad: number, alpha = 1) {
  const h = (w * img.naturalHeight) / img.naturalWidth;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rad);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function composeCollage(ctx: CanvasRenderingContext2D, L: LayoutSpec, p: ComposeInput) {
  const news = readyImg(ASSET.newsprint);
  if (news) {
    const pat = ctx.createPattern(news, 'repeat')!;
    pat.setTransform(new DOMMatrix().scale(L.W / 1500));
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, L.W, L.H);
  }
  // 대각선으로 지나가는 찢은 파란 종이
  const band = readyImg(ASSET.paperBlue2);
  if (band) {
    const ang = -Math.atan2(L.H, L.W) * (p.layout === 'strip' ? 0.92 : 0.8);
    const bw = Math.hypot(L.W, L.H) * 0.95;
    drawImageRot(ctx, band, L.W * 0.5, L.H * 0.47, bw, ang);
  }

  const m = Math.round(L.W * 0.014);
  L.cells.forEach((r, i) => {
    const rot = (CELL_TILT[i] * Math.PI) / 180;
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    ctx.rotate(rot);
    ctx.shadowColor = 'rgba(20,14,6,0.32)';
    ctx.shadowBlur = L.W * 0.016;
    ctx.shadowOffsetY = L.W * 0.005;
    ctx.fillStyle = '#fbfaf5';
    ctx.fillRect(-r.w / 2 - m, -r.h / 2 - m, r.w + 2 * m, r.h + 2 * m);
    ctx.shadowColor = 'transparent';
    const cell = cellImage(p, i, r);
    if (cell) {
      ctx.drawImage(cell, -r.w / 2, -r.h / 2, r.w, r.h);
      if (p.effects.leak) lightLeak(ctx, { x: -r.w / 2, y: -r.h / 2, w: r.w, h: r.h }, i);
      if (p.effects.grain) overlayNoise(ctx, -r.w / 2, -r.h / 2, r.w, r.h, 0.22);
    } else {
      ctx.fillStyle = '#d8d1c2';
      ctx.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
    }
    if (p.effects.date && i === 3) {
      const h = Math.round(r.h * 0.065);
      dateStamp(ctx, stampText(p.date), r.w / 2 - h * 0.9, r.h / 2 - h * 0.8, h);
    }
    ctx.restore();
    // 마스킹테이프: 컷마다 위쪽 모서리를 번갈아 붙인다
    const tape = readyImg(TAPES[i]);
    if (tape) {
      const left = i % 2 === 0;
      const tx = r.x + (left ? r.w * 0.12 : r.w * 0.88);
      drawImageRot(ctx, tape, tx, r.y - m * 0.2, Math.min(r.w * 0.34, L.W * 0.24), ((left ? -28 : 24) * Math.PI) / 180, 0.95);
    }
  });

  // 아래 문구(협박편지)와 크림 종이 위 날짜
  const footH = L.H - L.footTop;
  const cx = L.W / 2;
  const capSize = Math.round(L.W * (p.layout === 'strip' ? 0.075 : 0.055));
  drawRansom(ctx, p.caption, cx, L.footTop + footH * 0.42, capSize, L.W - 2 * L.side, {
    serif: p.serif,
    mono: p.mono,
    display: p.display,
    sans: p.sans,
  });
  const scrap = readyImg(ASSET.paperCream);
  const dy = L.footTop + footH * 0.74;
  if (scrap) drawImageRot(ctx, scrap, cx, dy, L.W * 0.46, -0.03);
  ctx.save();
  ctx.translate(cx, dy);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#3b3024';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.round(capSize * 0.3)}px ${p.mono}`;
  ctx.fillText(`${p.date.replace(/\./g, '. ')}  ·  PHOTO BOOTH`, 0, 0);
  ctx.restore();
}

// ---- 머그샷: 시안처럼 크림 벽, 짙은 올리브 키 눈금(18 17 16 …), 주황 이름표, 초록 펠트 팻말에 분필 글씨 ----
export const MUG = { bg: '#ede4d3', ink: '#3a443d', orange: '#e3682b', green: '#2e4a3b', chalk: '#f1ede4', yellow: '#f2b21e' };

function heightChart(ctx: CanvasRenderingContext2D, r: Rect, cond: string) {
  const pad = r.h * 0.05;
  const fs = Math.max(16, Math.round(r.h * 0.075));
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `700 ${fs}px ${cond}`;
  for (const l of chartLines()) {
    const y = r.y + pad + l.t * (r.h - 2 * pad);
    const th = l.major ? Math.max(4, r.h * 0.01) : Math.max(2, r.h * 0.005);
    const len = r.w * (l.major ? 0.22 : 0.13);
    const lx = r.x + (l.major ? fs * 1.35 : 0);
    // 사진 위에서도 보이게 밝은 테두리를 먼저 깐다
    for (const [color, extra] of [['rgba(237,228,211,0.55)', th * 0.9], [MUG.ink, 0]] as const) {
      ctx.fillStyle = color;
      ctx.fillRect(lx, y - (th + extra) / 2, r.x + len - lx, th + extra);
      ctx.fillRect(r.x + r.w - len, y - (th + extra) / 2, len, th + extra);
    }
    if (l.major) {
      ctx.lineWidth = fs * 0.14;
      ctx.strokeStyle = 'rgba(237,228,211,0.7)';
      ctx.strokeText(l.label, r.x + fs * 0.12, y);
      ctx.fillStyle = MUG.ink;
      ctx.fillText(l.label, r.x + fs * 0.12, y);
    }
  }
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rad: number) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, rad);
  else ctx.rect(x, y, w, h);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, weight: string, size: number, font: string, maxW: number) {
  let s = size;
  ctx.font = `${weight} ${s}px ${font}`;
  while (s > 14 && ctx.measureText(text).width > maxW) {
    s -= 2;
    ctx.font = `${weight} ${s}px ${font}`;
  }
  return s;
}

/** 초록 펠트 팻말: 위에 분필 죄목(크게), 아래 명조 이름, 맨 아래 사건번호 */
export function drawPlacard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pl: { crime: string; name: string; caseNo: string; date?: string },
  f: { hand: string; serif: string; cond: string },
) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,30,20,0.3)';
  ctx.shadowBlur = h * 0.06;
  ctx.shadowOffsetY = h * 0.03;
  ctx.fillStyle = MUG.green;
  roundRect(ctx, x, y, w, h, h * 0.02);
  ctx.fill();
  ctx.restore();
  // 펠트 사진 (Gemini) + 바느질 선
  const felt = readyImg(ASSET.mugFelt);
  if (felt) {
    ctx.save();
    roundRect(ctx, x, y, w, h, h * 0.02);
    ctx.clip();
    const pat = ctx.createPattern(felt, 'repeat')!;
    pat.setTransform(new DOMMatrix().translate(x, y).scale(Math.max(0.5, h / 500)));
    ctx.fillStyle = pat;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  } else overlayNoise(ctx, x, y, w, h, 0.28);
  ctx.save();
  ctx.strokeStyle = 'rgba(241,237,228,0.3)';
  ctx.lineWidth = Math.max(2, h * 0.012);
  ctx.setLineDash([h * 0.035, h * 0.025]);
  const inset = h * 0.06;
  ctx.strokeRect(x + inset, y + inset, w - 2 * inset, h - 2 * inset);
  ctx.restore();
  const cx = x + w / 2;
  const inner = w * 0.88;
  ctx.save();
  ctx.fillStyle = MUG.chalk;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.95;
  const crime = pl.crime.trim() || '죄목 미상';
  const name = pl.name.trim() || '익명의 피의자';
  fitText(ctx, crime, '400', Math.round(h * 0.42), f.hand, inner);
  ctx.fillText(crime, cx, y + h * 0.36);
  fitText(ctx, name, '700', Math.round(h * 0.19), f.serif, inner);
  ctx.fillText(name, cx, y + h * 0.69);
  ctx.globalAlpha = 0.6;
  ctx.font = `500 ${Math.round(h * 0.08)}px ${f.cond}`;
  ctx.fillText(`${pl.date ? `${pl.date}   ·   ` : ''}CASE No. ${pl.caseNo}`, cx, y + h * 0.88);
  ctx.restore();
}

function composeMugshot(ctx: CanvasRenderingContext2D, L: LayoutSpec, p: ComposeInput) {
  const labels = conceptOf('mugshot').cellLabels ?? [];
  ctx.fillStyle = MUG.bg;
  ctx.fillRect(0, 0, L.W, L.H);
  // 바탕: 키 재는 벽 사진 (Gemini). 화면을 꽉 채우게 잘라 그린다
  const wall = readyImg(ASSET.mugWallPlain);
  if (wall) {
    const s = Math.max(L.W / wall.naturalWidth, L.H / wall.naturalHeight);
    ctx.drawImage(wall, (L.W - wall.naturalWidth * s) / 2, (L.H - wall.naturalHeight * s) / 2, wall.naturalWidth * s, wall.naturalHeight * s);
  } else overlayNoise(ctx, 0, 0, L.W, L.H, 0.12);

  // 위 여백: 머리글
  const hs = Math.round(L.side * 0.34);
  ctx.font = `500 ${hs}px ${p.cond}`;
  ctx.textBaseline = 'middle';
  const head = (text: string, right: boolean) => {
    const tw = ctx.measureText(text).width;
    const x0 = right ? L.W - L.side - tw : L.side;
    ctx.fillStyle = 'rgba(237,228,211,0.92)';
    ctx.fillRect(x0 - hs * 0.35, L.side / 2 - hs * 0.7, tw + hs * 0.7, hs * 1.4);
    ctx.fillStyle = MUG.ink;
    ctx.textAlign = 'left';
    ctx.fillText(text, x0, L.side / 2);
  };
  head('NCUT BOOTH  ·  MUGSHOT', false);
  head(`No. ${p.placard.caseNo}`, true);

  L.cells.forEach((r, i) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    const cell = cellImage(p, i, r);
    if (cell) {
      ctx.drawImage(cell, r.x, r.y, r.w, r.h);
      if (p.effects.leak) lightLeak(ctx, r, i);
      if (p.effects.grain) overlayNoise(ctx, r.x, r.y, r.w, r.h, 0.2);
    } else {
      ctx.fillStyle = '#d9cdb6';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    heightChart(ctx, r, p.cond);
    // 이름표
    const ls = Math.round(r.h * 0.06);
    const tag = `${String(i + 1).padStart(2, '0')}  ${labels[i] ?? ''}`;
    ctx.font = `700 ${ls}px ${p.cond}`;
    const tw = ctx.measureText(tag).width + ls * 1.1;
    ctx.fillStyle = MUG.orange;
    ctx.fillRect(r.x + r.w - tw - ls * 0.5, r.y + ls * 0.5, tw, ls * 1.6);
    ctx.fillStyle = MUG.chalk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, r.x + r.w - tw / 2 - ls * 0.5, r.y + ls * 1.32);
    ctx.restore();
  });

  if (p.effects.date) {
    const last = L.cells[3];
    const h = Math.round(last.h * 0.065);
    dateStamp(ctx, stampText(p.date), last.x + last.w - h * 0.9, last.y + last.h - h * 0.8, h);
  }

  // 아래: 초록 펠트 팻말
  const footH = L.H - L.footTop;
  const pw = Math.min(L.W - 2 * L.side, L.W * 0.74);
  const ph = footH * 0.72;
  drawPlacard(ctx, (L.W - pw) / 2, L.footTop + (footH - ph) * 0.55, pw, ph, { ...p.placard, date: p.date }, p);
}

// ---- 크리스마스 인생네컷: Gemini 프레임의 초록 칸을 지우고 그 밑에 사진 ----
const keyedCache = new Map<string, HTMLCanvasElement>();
/** 형광 초록을 투명하게. 가장자리는 초록 정도에 따라 반투명, 초록 번짐도 뺀다 */
export function keyedFrame(src: string): HTMLCanvasElement | null {
  const hit = keyedCache.get(src);
  if (hit) return hit;
  const img = readyImg(src);
  if (!img) return null;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height);
  const a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i], g = a[i + 1], b = a[i + 2];
    const spill = g - Math.max(r, b);
    if (spill <= 40) continue;
    // 40~140 사이에서 서서히 투명해진다
    const t = Math.min(1, (spill - 40) / 100);
    a[i + 3] = Math.round(a[i + 3] * (1 - t));
    a[i + 1] = Math.max(r, b) + (g - Math.max(r, b)) * (1 - t) * 0.3;
  }
  x.putImageData(d, 0, 0);
  keyedCache.set(src, c);
  return c;
}

function composeXmasFrame(ctx: CanvasRenderingContext2D, L: LayoutSpec, p: ComposeInput, frame: HTMLCanvasElement) {
  ctx.fillStyle = XMAS.cream;
  ctx.fillRect(0, 0, L.W, L.H);
  L.cells.forEach((r, i) => {
    // 제미나이가 칸을 조금 비뚤게 그려도 빈틈이 안 보이게 사방으로 4% 더 깐다
    const bx = r.w * 0.04, by = r.h * 0.04;
    const rr = { x: r.x - bx, y: r.y - by, w: r.w + 2 * bx, h: r.h + 2 * by };
    const cell = cellImage(p, i, r);
    if (cell) {
      ctx.drawImage(cell, rr.x, rr.y, rr.w, rr.h);
      if (p.effects.leak) lightLeak(ctx, rr, i);
      if (p.effects.grain) overlayNoise(ctx, rr.x, rr.y, rr.w, rr.h, 0.2);
    } else {
      ctx.fillStyle = '#e4d6bf';
      ctx.fillRect(rr.x, rr.y, rr.w, rr.h);
    }
  });
  ctx.drawImage(frame, 0, 0, L.W, L.H);
  const fr = XMAS_FRAMES.find((f) => f.id === p.xmasFrame);
  if (fr) classicTitle(ctx, p, L.W * fr.text.x, L.H * fr.text.y, L.W * fr.text.w, (L.H - L.footTop) * 0.36, fr.text.color);
  if (p.effects.date) {
    const last = L.cells[3];
    const h = Math.round(last.h * 0.065);
    dateStamp(ctx, stampText(p.date), last.x + last.w - h * 0.9, last.y + last.h - h * 0.8, h);
  }
}

/** 클래식한 아래 글씨: 이탤릭 세리프 Merry Christmas + 양옆 가는 선이 있는 작은 대문자 줄 */
function classicTitle(ctx: CanvasRenderingContext2D, p: ComposeInput, cx: number, cy: number, maxW: number, size: number, color: string) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const s = fitText(ctx, 'Merry Christmas', 'italic 500', size, p.classic, maxW);
  ctx.fillText('Merry Christmas', cx, cy);
  const sub = `NCUT BOOTH  ·  ${p.date}`;
  const ss = Math.round(s * 0.24);
  ctx.font = `600 ${ss}px ${p.classic}`;
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${Math.round(ss * 0.28)}px`;
  } catch {
    /* 글자 간격을 못 바꾸는 브라우저 */
  }
  const y2 = cy + s * 0.62;
  ctx.globalAlpha = 0.85;
  ctx.fillText(sub, cx, y2);
  const tw = ctx.measureText(sub).width;
  ctx.lineWidth = Math.max(1, ss * 0.07);
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + d * (tw / 2 + ss * 0.8), y2);
    ctx.lineTo(cx + d * (tw / 2 + ss * 3.2), y2);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- 크리스마스 기본 프레임 5가지 (코드로 그린다): 캔디 줄무늬, 버건디, 세이지, 모눈 리본, 체크 ----
export const XMAS = { red: '#a8322b', burgundy: '#7e1d1d', wine: '#5e1414', green: '#2f5a3f', sage: '#a3b385', cream: '#f8f1e3', ink: '#2b302c', gold: '#d9a441' };
export type XmasStyle = 'candy' | 'burgundy' | 'sage' | 'ribbon' | 'plaid';
export const XMAS_STYLES: { id: XmasStyle; label: string }[] = [
  { id: 'ribbon', label: '모눈 리본' },
  { id: 'candy', label: '캔디' },
  { id: 'burgundy', label: '버건디' },
  { id: 'sage', label: '세이지' },
  { id: 'plaid', label: '체크' },
];

/** 0~1 사이 고정된 난수 (다시 그려도 같은 자리) */
const seeded = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function bow(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color = XMAS.red) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(60,10,10,0.55)';
  ctx.lineWidth = s * 0.04;
  // 꼬리
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(d * s * 0.35, s * 0.95);
    ctx.lineTo(d * s * 0.18, s * 0.85);
    ctx.lineTo(d * s * 0.08, s * 0.98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // 고리
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(d * s * 0.3, -s * 0.55, d * s * 0.85, -s * 0.35, d * s * 0.7, s * 0.05);
    ctx.bezierCurveTo(d * s * 0.6, s * 0.3, d * s * 0.25, s * 0.15, 0, 0);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.14, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot: number, color = XMAS.gold) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,20,0.5)';
  ctx.lineWidth = r * 0.06;
  ctx.stroke();
  ctx.restore();
}

function snowflake(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, r * 0.1);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.25, -r * 0.8);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.25, -r * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

/** 가장자리를 따라 빙글빙글 도는 빨간 리본 (시안의 손으로 그린 리본 선) */
function curlyRibbon(ctx: CanvasRenderingContext2D, L: LayoutSpec) {
  const m = L.side * 0.42;
  const pts: [number, number, number, number][] = []; // x, y, 법선 x, 법선 y
  const edges: [number, number, number, number, number, number][] = [
    [m, m, L.W - m, m, 0, -1],
    [L.W - m, m, L.W - m, L.H - m, 1, 0],
    [L.W - m, L.H - m, m, L.H - m, 0, 1],
    [m, L.H - m, m, m, -1, 0],
  ];
  const step = 4;
  for (const [x0, y0, x1, y1, nx, ny] of edges) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    for (let d = 0; d < len; d += step) pts.push([x0 + ((x1 - x0) * d) / len, y0 + ((y1 - y0) * d) / len, nx, ny]);
  }
  const a = L.side * 0.2;
  const period = L.side * 1.05;
  ctx.save();
  ctx.strokeStyle = '#c0282b';
  ctx.lineWidth = Math.max(3, L.side * 0.055);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y, nx, ny], i) => {
    const s = i * step;
    // 가끔만 고리를 만든다: 고리 세기가 천천히 출렁인다
    const loop = 0.4 + 1.1 * Math.max(0, Math.sin((s / period) * 0.23));
    const ph = (s / period) * Math.PI * 2;
    const tx = -ny, ty = nx;
    const ox = nx * a * Math.sin(ph) + tx * a * loop * Math.cos(ph);
    const oy = ny * a * Math.sin(ph) + ty * a * loop * Math.cos(ph);
    if (i === 0) ctx.moveTo(x + ox, y + oy);
    else ctx.lineTo(x + ox, y + oy);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawXmasBg(ctx: CanvasRenderingContext2D, L: LayoutSpec, style: XmasStyle) {
  const { W, H } = L;
  if (style === 'candy') {
    const sw = W / 22;
    ctx.fillStyle = XMAS.cream;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#b3242a';
    for (let x = 0; x < W; x += sw * 2) ctx.fillRect(x, 0, sw, H);
    overlayNoise(ctx, 0, 0, W, H, 0.12);
  } else if (style === 'burgundy') {
    ctx.fillStyle = XMAS.burgundy;
    ctx.fillRect(0, 0, W, H);
    overlayNoise(ctx, 0, 0, W, H, 0.22);
    for (let i = 0; i < 26; i++) {
      snowflake(ctx, seeded(i) * W, seeded(i + 40) * H, W * (0.012 + seeded(i + 80) * 0.02), 'rgba(248,241,227,0.55)');
    }
  } else if (style === 'sage') {
    ctx.fillStyle = XMAS.sage;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(248,241,227,0.55)';
    const sw = W / 60;
    for (let x = 0; x < W; x += sw * 3) ctx.fillRect(x, 0, sw * 0.5, H);
    overlayNoise(ctx, 0, 0, W, H, 0.14);
  } else if (style === 'ribbon') {
    ctx.fillStyle = '#fbfaf6';
    ctx.fillRect(0, 0, W, H);
    const g = W / 26;
    ctx.strokeStyle = 'rgba(120,130,140,0.22)';
    ctx.lineWidth = Math.max(1, W / 900);
    ctx.beginPath();
    for (let x = 0; x <= W; x += g) (ctx.moveTo(x, 0), ctx.lineTo(x, H));
    for (let y = 0; y <= H; y += g) (ctx.moveTo(0, y), ctx.lineTo(W, y));
    ctx.stroke();
  } else {
    // 타탄 체크: 빨강 바탕에 초록·크림 띠
    ctx.fillStyle = '#a32a2a';
    ctx.fillRect(0, 0, W, H);
    const u = W / 14;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = XMAS.green;
    for (let x = 0; x < W; x += u * 2) ctx.fillRect(x, 0, u * 0.8, H);
    for (let y = 0; y < H; y += u * 2) ctx.fillRect(0, y, W, u * 0.8);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = XMAS.cream;
    for (let x = u * 1.35; x < W; x += u * 2) ctx.fillRect(x, 0, u * 0.08, H);
    for (let y = u * 1.35; y < H; y += u * 2) ctx.fillRect(0, y, W, u * 0.08);
    ctx.globalAlpha = 1;
    overlayNoise(ctx, 0, 0, W, H, 0.15);
  }
}

function composeXmas(ctx: CanvasRenderingContext2D, L: LayoutSpec, p: ComposeInput, style: XmasStyle) {
  drawXmasBg(ctx, L, style);
  if (style === 'ribbon') curlyRibbon(ctx, L);
  const light = style === 'ribbon';
  const mat = style === 'candy' || style === 'plaid' || style === 'ribbon';

  L.cells.forEach((r, i) => {
    const rad = Math.min(r.w, r.h) * 0.07;
    const pad = Math.round(Math.min(r.w, r.h) * 0.035);
    ctx.save();
    ctx.shadowColor = 'rgba(40,10,5,0.28)';
    ctx.shadowBlur = pad * 1.4;
    ctx.shadowOffsetY = pad * 0.4;
    ctx.fillStyle = mat ? XMAS.cream : 'rgba(248,241,227,0.95)';
    roundRect(ctx, r.x - (mat ? pad : pad * 0.35), r.y - (mat ? pad : pad * 0.35), r.w + (mat ? 2 * pad : pad * 0.7), r.h + (mat ? 2 * pad : pad * 0.7), rad + pad * 0.6);
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRect(ctx, r.x, r.y, r.w, r.h, rad);
    ctx.clip();
    const cell = cellImage(p, i, r);
    if (cell) {
      ctx.drawImage(cell, r.x, r.y, r.w, r.h);
      if (p.effects.leak) lightLeak(ctx, r, i);
      if (p.effects.grain) overlayNoise(ctx, r.x, r.y, r.w, r.h, 0.2);
    } else {
      ctx.fillStyle = '#e4d6bf';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.restore();
  });

  if (p.effects.date) {
    const last = L.cells[3];
    const h = Math.round(last.h * 0.065);
    dateStamp(ctx, stampText(p.date), last.x + last.w - h * 0.9, last.y + last.h - h * 0.8, h);
  }

  // 장식
  const c0 = L.cells[0];
  const s0 = Math.min(c0.w, c0.h);
  if (style === 'candy') {
    star(ctx, c0.x + s0 * 0.02, c0.y + s0 * 0.04, s0 * 0.11, -0.3);
    star(ctx, c0.x + s0 * 0.16, c0.y - s0 * 0.02, s0 * 0.06, 0.4);
    const c3 = L.cells[3];
    star(ctx, c3.x + c3.w - s0 * 0.02, c3.y + c3.h - s0 * 0.05, s0 * 0.1, 0.2);
  }
  if (style === 'ribbon' || style === 'sage' || style === 'plaid') bow(ctx, L.W / 2, Math.max(L.side * 0.45, c0.y - s0 * 0.02), Math.min(L.side * 0.9, s0 * 0.2), style === 'sage' ? XMAS.burgundy : XMAS.red);
  if (style === 'burgundy') {
    const c1 = L.cells[1];
    bow(ctx, c1.x + c1.w - s0 * 0.04, c1.y + s0 * 0.02, s0 * 0.14, '#c8363a');
  }

  // 아래: Merry Christmas
  const footH = L.H - L.footTop;
  const cx = L.W / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (style === 'candy' || style === 'plaid') {
    // 크림색 라벨 위에
    const lw = Math.min(L.W - 2 * L.side, L.W * 0.78), lh = footH * 0.66;
    ctx.save();
    ctx.shadowColor = 'rgba(40,10,5,0.3)';
    ctx.shadowBlur = lh * 0.08;
    ctx.fillStyle = XMAS.cream;
    roundRect(ctx, cx - lw / 2, L.footTop + (footH - lh) * 0.5, lw, lh, lh * 0.12);
    ctx.fill();
    ctx.restore();
  }
  const color = light || style === 'candy' || style === 'plaid' ? XMAS.burgundy : XMAS.cream;
  classicTitle(ctx, p, cx, L.footTop + footH * 0.46, L.W * 0.66, footH * 0.36, color);
  ctx.restore();
}

/** 결과 사진 위 (x, y) 가 몇 번째 컷인지. 없으면 -1 */
export function cellAt(layout: LayoutId, x: number, y: number): number {
  return layoutSpec(layout).cells.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
}
