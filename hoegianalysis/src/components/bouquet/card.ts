import QRCode from 'qrcode';

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('image'));
    i.src = src;
  });

// 카톡으로 보내거나 인쇄할 QR 카드 그림 (1080×1620). 편지 내용은 넣지 않는다: 찍어야 읽을 수 있게
export async function drawCard(url: string, to: string, from: string): Promise<Blob> {
  const W = 1080, H = 1620, QR = 330, x = 80, y = H - QR - 80;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  const img = await load('/bouquet/poster.webp');
  const h = 1090, w = (img.width / img.height) * h;
  g.drawImage(img, (W - w) / 2, 40, w, h);

  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, url, { width: QR, margin: 3, errorCorrectionLevel: 'M', color: { dark: '#3b0c1c', light: '#ffffff' } });
  g.drawImage(qr, x, y, QR, QR);

  const font = getComputedStyle(document.querySelector('.hl-root') ?? document.body).fontFamily;
  const left = x + QR + 50, room = W - left - 60;
  const line = (text: string, size: number, weight: number, color: string, top: number) => {
    let s = size;
    do g.font = `${weight} ${s}px ${font}`;
    while (g.measureText(text).width > room && (s -= 2) > 20);
    g.fillStyle = color;
    g.fillText(text, left, top);
  };
  g.textBaseline = 'alphabetic';
  line(`To. ${to}`, 58, 900, '#ffb9c8', y + 62);
  line(`From. ${from}`, 40, 700, '#f6e9ec', y + 130);
  line('카메라로 찍으면', 40, 700, '#f6e9ec', y + QR - 66);
  line('꽃이 피어나요', 40, 700, '#f6e9ec', y + QR - 12);

  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), 'image/png'));
}
