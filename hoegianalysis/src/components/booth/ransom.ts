// 협박편지처럼 글자마다 다른 종이 조각에서 오려 붙인 글씨.
// 같은 글은 늘 같은 모양이 나오도록 글 내용으로 난수 씨앗을 만든다 (화면·사진 둘 다 이걸 쓴다)

export interface RansomGlyph {
  ch: string;
  bg: string;
  fg: string;
  font: 'serif' | 'display' | 'mono' | 'sans';
  rot: number; // 도
  scale: number;
  dy: number; // 글자 크기 대비
  pad: number; // 글자 크기 대비
}

const PAPERS: [string, string][] = [
  ['#efe4cc', '#1d1a16'], // 크림
  ['#e4dfd2', '#1d1a16'], // 신문지
  ['#1d1b19', '#f4efe4'], // 검은 종이
  ['#8aa6c8', '#16243a'], // 더스티 블루
  ['#f1c9cc', '#3d1c22'], // 분홍
  ['#e9cd72', '#2a2112'], // 노랑
  ['#fbfaf5', '#b8322a'], // 흰 종이 빨간 글씨
];
const FONTS: RansomGlyph['font'][] = ['serif', 'display', 'mono', 'sans', 'serif', 'display'];

function seedOf(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function ransom(text: string, salt = ''): RansomGlyph[] {
  const r = rng(seedOf(salt + text));
  let lastPaper = -1;
  return [...text].map((ch) => {
    let p = Math.floor(r() * PAPERS.length);
    if (p === lastPaper) p = (p + 1) % PAPERS.length;
    lastPaper = p;
    return {
      ch,
      bg: PAPERS[p][0],
      fg: PAPERS[p][1],
      font: FONTS[Math.floor(r() * FONTS.length)],
      rot: (r() - 0.5) * 12,
      scale: 0.88 + r() * 0.3,
      dy: (r() - 0.5) * 0.14,
      pad: 0.1 + r() * 0.08,
    };
  });
}

export interface FontSet {
  serif: string;
  display: string;
  mono: string;
  sans: string;
}

/** 캔버스에 협박편지 글씨를 (cx, cy) 가운데 맞춰 그린다. 넘치면 글자를 줄인다 */
export function drawRansom(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, size: number, maxW: number, fonts: FontSet) {
  const glyphs = ransom(text.trim());
  if (!glyphs.length) return;
  const gap = size * 0.08;
  const measure = (s: number) =>
    glyphs.map((g) => {
      const fs = s * g.scale;
      ctx.font = `700 ${fs}px ${fonts[g.font]}`;
      const tw = g.ch === ' ' ? fs * 0.35 : ctx.measureText(g.ch).width;
      return { fs, w: g.ch === ' ' ? tw : tw + fs * g.pad * 2 };
    });
  let s = size;
  let m = measure(s);
  let total = m.reduce((a, b) => a + b.w + gap, -gap);
  while (total > maxW && s > 16) {
    s *= 0.92;
    m = measure(s);
    total = m.reduce((a, b) => a + b.w + gap, -gap);
  }
  let x = cx - total / 2;
  glyphs.forEach((g, i) => {
    const { fs, w } = m[i];
    if (g.ch !== ' ') {
      const h = fs * (1 + g.pad * 2.2);
      ctx.save();
      ctx.translate(x + w / 2, cy + g.dy * fs);
      ctx.rotate((g.rot * Math.PI) / 180);
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = fs * 0.08;
      ctx.shadowOffsetY = fs * 0.03;
      ctx.fillStyle = g.bg;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = g.fg;
      ctx.font = `700 ${fs}px ${fonts[g.font]}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(g.ch, 0, fs * 0.04);
      ctx.restore();
    }
    x += w + gap;
  });
}
