// 네컷부스 콜라주 그림 (사용자가 Gemini로 만든 그림을 배경 없이 잘라 public/booth/collage/ 에 둠)

const D = '/booth/collage';
export const ASSET = {
  newsprint: `${D}/newsprint.webp`,
  camera: `${D}/camera.webp`,
  cat: `${D}/cat.webp`,
  paperBlue: `${D}/paper-blue.webp`,
  paperBlue2: `${D}/paper-blue2.webp`,
  paperCream: `${D}/paper-cream.webp`,
  paperCream2: `${D}/paper-cream2.webp`,
  paperPink: `${D}/paper-pink.webp`,
  paperNews: `${D}/paper-news.webp`,
  tapeCream: `${D}/tape-cream.webp`,
  tapeBlue: `${D}/tape-blue.webp`,
  tapePink: `${D}/tape-pink.webp`,
  // 머그샷 (Gemini 사진: 키 재는 벽, 초록 펠트)
  mugWall: '/booth/mugshot/wall.webp',
  mugWallPlain: '/booth/mugshot/wall-plain.webp',
  mugFelt: '/booth/mugshot/felt.webp',
  mugIntro: '/booth/mugshot/intro.webp',
  // 크리스마스 인트로의 선물 상자 더미 (Gemini, 배경 지운 것). 없으면 CSS 상자로 그린다
  xmasGifts: '/booth/xmas/gifts.webp',
  // 인트로 산타 포스터 (사용자가 준 그림. 공개 저장소에 안 올리려고 .gitignore. 없으면 글씨 포스터만)
  xmasPoster: '/booth/xmas/poster.jpg',
} as const;

/**
 * 크리스마스 인생네컷 프레임 (Gemini). 사진 들어갈 네 칸이 형광 초록(#00FF00)으로 비어 있는 그림.
 * 초록을 지우고 그 밑에 사진을 깐다. 칸 자리는 exports/xmas-templates 의 템플릿과 같다.
 * 파일이 없는 프레임은 고르는 칸에 안 나온다. 새 프레임은 여기 한 줄 더하면 된다
 */
type XmasText = { x: number; y: number; w: number; color: string };
/** text: 그림에서 글씨를 지운 자리에 클래식 글씨를 쓸 자리 (가운데 x, y와 최대 너비, 사진 크기 대비 비율) */
export const XMAS_FRAMES: { id: string; label: string; strip: string; grid: string; text: XmasText }[] = [
  { id: 'g-candy', label: '캔디 리본', strip: '/booth/xmas/candy-strip.webp', grid: '', text: { x: 0.5, y: 0.935, w: 0.5, color: '#9a1e24' } },
  { id: 'g-letter', label: '크리스마스 편지', strip: '/booth/xmas/letter-strip.webp', grid: '', text: { x: 0.33, y: 0.935, w: 0.5, color: '#5a3b28' } },
  { id: 'g-ginger', label: '진저브레드', strip: '/booth/xmas/ginger-strip.webp', grid: '', text: { x: 0.5, y: 0.935, w: 0.52, color: '#fff4e2' } },
  { id: 'g-market', label: '크리스마스 마켓', strip: '/booth/xmas/market-strip.webp', grid: '', text: { x: 0.5, y: 0.94, w: 0.36, color: '#f2d58c' } },
  { id: 'g-ornament', label: '오너먼트', strip: '/booth/xmas/ornament-strip.webp', grid: '', text: { x: 0.5, y: 0.935, w: 0.44, color: '#8a1c1f' } },
];
export const XMAS_FRAME_SRCS = XMAS_FRAMES.flatMap((f) => [f.strip, f.grid]).filter(Boolean);


/** intro.webp(3200×2000) 안 빈 팻말에서 앞발에 안 가리는 글씨 자리 (비율) */
export const INTRO_BOARD = { cx: 0.4963, crimeY: 0.63, nameY: 0.72, width: 0.15 };
export const INTRO_ASPECT = 3200 / 2000;

const cache = new Map<string, HTMLImageElement>();

/** 다 불러온 그림만 돌려준다 (아직이면 null) */
export function readyImg(src: string): HTMLImageElement | null {
  const im = cache.get(src);
  return im && im.complete && im.naturalWidth > 0 ? im : null;
}

export function loadImages(srcs: string[]): Promise<void> {
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise<void>((res) => {
          let im = cache.get(src);
          if (im?.complete) return res();
          if (!im) {
            im = new Image();
            im.src = src;
            cache.set(src, im);
          }
          im.addEventListener('load', () => res(), { once: true });
          im.addEventListener('error', () => res(), { once: true });
        }),
    ),
  ).then(() => undefined);
}
