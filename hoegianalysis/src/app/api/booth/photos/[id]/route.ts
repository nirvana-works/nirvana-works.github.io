import { NextResponse } from 'next/server';
import { BOOTH_PHOTO_ID, getBoothPhoto } from '@/lib/boothPhotos';

export const dynamic = 'force-dynamic';

// 네컷부스 사진 받기. ?dl=1 이면 파일로 내려받게 한다
export async function GET(req: Request, { params }: { params: { id: string } }) {
  if (!BOOTH_PHOTO_ID.test(params.id)) return new NextResponse('not found', { status: 404 });
  const photo = await getBoothPhoto(params.id);
  if (!photo) return new NextResponse('not found', { status: 404 });
  const headers: Record<string, string> = {
    'Content-Type': 'image/jpeg',
    'Cache-Control': 'private, max-age=3600',
  };
  if (new URL(req.url).searchParams.get('dl')) {
    headers['Content-Disposition'] = `attachment; filename="ncut-${photo.createdAt.slice(0, 10)}.jpg"`;
  }
  return new NextResponse(photo.data as unknown as BodyInit, { headers });
}
