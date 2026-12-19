// 네컷부스 꾸미기: 애플펜슬 낙서와 스티커. 좌표는 결과 사진 크기에 대한 비율(0~1)로 저장해서
// 프레임·필터·모양을 바꿔도 같은 자리에 남는다. 굵기·스티커 크기는 사진 가로 길이에 대한 비율

export type Pt = { x: number; y: number; p: number };
export interface Stroke {
  kind: 'stroke';
  id: string;
  color: string;
  size: number;
  pts: Pt[];
}
export interface Sticker {
  kind: 'sticker';
  id: string;
  def: string;
  x: number;
  y: number;
  /** 가로 길이 대비 크기 */
  s: number;
  /** 회전(라디안) */
  r: number;
}
export type DecorItem = Stroke | Sticker;

export const PENS = [
  { id: 'ink', label: '먹색', color: '#1b1612' },
  { id: 'cream', label: '크림', color: '#fff6e2' },
  { id: 'orange', label: '주황', color: '#ff7a1a' },
  { id: 'red', label: '빨강', color: '#d63a2f' },
  { id: 'yellow', label: '노랑', color: '#ffd23f' },
  { id: 'teal', label: '청록', color: '#2a9d8f' },
];

export const SIZES = [
  { id: 's', label: '가늘게', v: 0.005 },
  { id: 'm', label: '보통', v: 0.01 },
  { id: 'l', label: '굵게', v: 0.02 },
];

// src가 있으면 그림(배경 없는 WebP), 없으면 이모지로 그린다. w는 처음 붙일 때 사진 가로 대비 크기
const C = '/booth/collage';
const X = '/booth/xmas/stickers';
/** xmas: 크리스마스 컨셉일 때 앞쪽에 보인다 (Gemini 스티커) */
export const STICKERS: { id: string; label: string; emoji: string; src?: string; w: number; xmas?: boolean }[] = [
  { id: 'x-bow-red', label: '빨간 리본', emoji: '🎀', src: `${X}/bow-red.webp`, w: 0.24, xmas: true },
  { id: 'x-bow-velvet', label: '벨벳 리본', emoji: '🎀', src: `${X}/bow-velvet.webp`, w: 0.24, xmas: true },
  { id: 'x-star', label: '금별', emoji: '⭐️', src: `${X}/star.webp`, w: 0.12, xmas: true },
  { id: 'x-reindeer', label: '루돌프', emoji: '🦌', src: `${X}/reindeer.webp`, w: 0.24, xmas: true },
  { id: 'x-hohoho', label: 'HO HO HO', emoji: '🎅', src: `${X}/hohoho.webp`, w: 0.24, xmas: true },
  { id: 'x-candycane', label: '지팡이 사탕', emoji: '🍭', src: `${X}/candycane.webp`, w: 0.14, xmas: true },
  { id: 'x-holly', label: '호랑가시', emoji: '🌿', src: `${X}/holly.webp`, w: 0.22, xmas: true },
  { id: 'x-bell', label: '방울', emoji: '🔔', src: `${X}/bell.webp`, w: 0.16, xmas: true },
  { id: 'tape-cream', label: '크림 테이프', emoji: '▭', src: `${C}/tape-cream.webp`, w: 0.3 },
  { id: 'tape-blue', label: '파란 테이프', emoji: '▭', src: `${C}/tape-blue.webp`, w: 0.3 },
  { id: 'tape-pink', label: '분홍 테이프', emoji: '▭', src: `${C}/tape-pink.webp`, w: 0.3 },
  { id: 'star', label: '별', emoji: '⭐️', src: `${C}/star.webp`, w: 0.2 },
  { id: 'heart', label: '하트', emoji: '❤️', src: `${C}/heart.webp`, w: 0.2 },
  { id: 'love', label: 'LOVE', emoji: '💌', src: `${C}/love.webp`, w: 0.32 },
  { id: 'photo', label: 'PHOTO', emoji: '📷', src: `${C}/photo.webp`, w: 0.3 },
  { id: 'ticket', label: '티켓', emoji: '🎟️', src: `${C}/ticket.webp`, w: 0.3 },
  { id: 'clip', label: '클립', emoji: '📎', src: `${C}/clip.webp`, w: 0.28 },
  { id: 'news', label: '신문 조각', emoji: '📰', src: `${C}/news.webp`, w: 0.3 },
  { id: 'arrow', label: '화살표', emoji: '➡️', src: `${C}/arrow.webp`, w: 0.3 },
  { id: 'circle', label: '동그라미', emoji: '⭕️', src: `${C}/circle.webp`, w: 0.24 },
  { id: 'shades', label: '선글라스', emoji: '🕶️', w: 0.2 },
  { id: 'sparkle', label: '반짝', emoji: '✨', w: 0.16 },
  { id: 'crown', label: '왕관', emoji: '👑', w: 0.18 },
  { id: 'fire', label: '불꽃', emoji: '🔥', w: 0.16 },
];
export const stickerDef = (id: string) => STICKERS.find((s) => s.id === id);
const STICKER_BY_ID = new Map(STICKERS.map((s) => [s.id, s]));

const images = new Map<string, HTMLImageElement>();
/** 그림 스티커를 미리 불러온다. 다 불러오면 onReady */
export function preloadStickers(onReady: () => void) {
  let waiting = 0;
  for (const s of STICKERS) {
    if (!s.src || images.has(s.id)) continue;
    const img = new Image();
    waiting++;
    img.onload = img.onerror = () => {
      if (--waiting === 0) onReady();
    };
    img.src = s.src;
    images.set(s.id, img);
  }
}
const readyImage = (id: string) => {
  const img = images.get(id);
  return img && img.complete && img.naturalWidth > 0 ? img : null;
};

/** 스티커 그림의 가로/세로 비율 (이모지·아직 안 불러온 그림은 1) */
export const stickerAspect = (id: string) => {
  const img = readyImage(id);
  return img ? img.naturalWidth / img.naturalHeight : 1;
};

export const uid = () => Math.random().toString(36).slice(2, 10);

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, W: number, H: number) {
  const pts = s.pts;
  const width = (p: number) => s.size * W * (0.45 + p * 0.9);
  ctx.save();
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (pts.length < 3) {
    for (const p of pts) {
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, width(p.p) / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // 점 사이 가운데를 이어 부드럽게, 구간마다 필압으로 굵기를 바꾼다
  let px = pts[0].x * W, py = pts[0].y * H;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const mx = ((a.x + b.x) / 2) * W, my = ((a.y + b.y) / 2) * H;
    ctx.beginPath();
    ctx.lineWidth = width(a.p);
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(a.x * W, a.y * H, mx, my);
    ctx.stroke();
    px = mx;
    py = my;
  }
  const last = pts[pts.length - 1];
  ctx.beginPath();
  ctx.lineWidth = width(last.p);
  ctx.moveTo(px, py);
  ctx.lineTo(last.x * W, last.y * H);
  ctx.stroke();
  ctx.restore();
}

function drawSticker(ctx: CanvasRenderingContext2D, st: Sticker, W: number, H: number) {
  const def = STICKER_BY_ID.get(st.def);
  if (!def) return;
  const size = st.s * W;
  ctx.save();
  ctx.translate(st.x * W, st.y * H);
  ctx.rotate(st.r);
  const img = readyImage(def.id);
  if (img) {
    const h = (size * img.naturalHeight) / img.naturalWidth;
    ctx.drawImage(img, -size / 2, -h / 2, size, h);
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${size * 0.85}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.fillText(def.emoji, 0, size * 0.04);
  }
  ctx.restore();
}

export function drawDecor(ctx: CanvasRenderingContext2D, W: number, H: number, items: DecorItem[], live: Stroke | null) {
  for (const it of items) {
    if (it.kind === 'stroke') drawStroke(ctx, it, W, H);
    else drawSticker(ctx, it, W, H);
  }
  if (live) drawStroke(ctx, live, W, H);
}

/** (x, y) 비율 좌표에 있는 가장 위 스티커 */
export function hitSticker(items: DecorItem[], x: number, y: number, W: number, H: number): Sticker | null {
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    if (it.kind !== 'sticker') continue;
    const d = Math.hypot((x - it.x) * W, (y - it.y) * H);
    if (d <= it.s * W * 0.6) return it;
  }
  return null;
}
