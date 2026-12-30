// 프로필 사진 보기 - 회원만
import { NextResponse } from 'next/server';
import { crashed } from '@/lib/minihomeApi';
import { getFace } from '@/lib/minihomeFaces';
import { getViewer } from '@/lib/minihomeSocial';

export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    if (!(await getViewer()).allowed) return new NextResponse(null, { status: 401 });
    const data = await getFace(params.id);
    if (!data) return new NextResponse(null, { status: 404 });
    return new NextResponse(data as unknown as BodyInit, {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch (error) {
    return crashed('GET /api/minihome/face/[id]', error);
  }
}
