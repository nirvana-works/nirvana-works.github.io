import { PHOTO_LIMITS } from './social';

// 고른 사진을 기기 안에서 줄인다. 새로 그린 그림이라 원본에 있던 촬영 위치 같은 정보는 남지 않는다
export type Shrunk = { full: Blob; thumb: Blob };

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('사진을 줄이지 못했어요.'))), 'image/jpeg', quality));
}

// 용량에 맞을 때까지 화질을 조금씩 낮춘다
async function fit(canvas: HTMLCanvasElement, maxBytes: number): Promise<Blob> {
  for (const q of [0.8, 0.65, 0.5, 0.35]) {
    const blob = await toJpeg(canvas, q);
    if (blob.size <= maxBytes) return blob;
  }
  throw new Error('사진을 충분히 줄이지 못했어요. 다른 사진으로 올려 주세요.');
}

function draw(img: HTMLImageElement, w: number, h: number, sx: number, sy: number, sw: number, sh: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('이 브라우저에서는 사진을 줄일 수 없어요.');
  ctx.fillStyle = '#fff'; // 투명한 그림은 흰 바탕으로
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  return canvas;
}

export async function shrinkPhoto(file: File): Promise<Shrunk> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try {
      await img.decode(); // 폰으로 찍은 사진의 회전 정보도 브라우저가 반영해 준다
    } catch {
      throw new Error(`${file.name}: 열 수 없는 형식이에요. JPG나 PNG로 올려 주세요.`);
    }
    const { naturalWidth: w, naturalHeight: h } = img;
    const scale = Math.min(1, PHOTO_LIMITS.fullPx / Math.max(w, h));
    const full = await fit(draw(img, Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)), 0, 0, w, h), PHOTO_LIMITS.fullBytes);
    const side = Math.min(w, h);
    const t = PHOTO_LIMITS.thumbPx;
    const thumb = await fit(draw(img, t, t, (w - side) / 2, (h - side) / 2, side, side), PHOTO_LIMITS.thumbBytes);
    return { full, thumb };
  } finally {
    URL.revokeObjectURL(url);
  }
}
