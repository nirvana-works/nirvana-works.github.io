import { NextResponse } from 'next/server';
import { BOOTH_MAX_BYTES, isJpeg, putBoothPhoto } from '@/lib/boothPhotos';

export const dynamic = 'force-dynamic';

// 네컷부스 사진 올리기: 본문은 JPEG 파일 그대로. 돌려주는 id로 /booth/p/<id> 를 만든다
export async function POST(req: Request) {
  const data = new Uint8Array(await req.arrayBuffer());
  if (data.byteLength === 0 || data.byteLength > BOOTH_MAX_BYTES) {
    return NextResponse.json({ error: '사진이 비었거나 너무 커요' }, { status: 400 });
  }
  if (!isJpeg(data)) return NextResponse.json({ error: 'JPEG 사진만 올릴 수 있어요' }, { status: 400 });
  const id = await putBoothPhoto(data);
  return NextResponse.json({ id });
}
