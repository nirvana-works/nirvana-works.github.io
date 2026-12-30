// 일기장·게시판 한 쪽 읽기 - 회원만 (?kind=diary|board&page=1)
import { NextResponse } from 'next/server';
import { crashed } from '@/lib/minihomeApi';
import { listEntries } from '@/lib/minihomeEntries';
import { getViewer } from '@/lib/minihomeSocial';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: { unit: string } }) {
  try {
    const { allowed, member } = await getViewer();
    if (!allowed) return NextResponse.json({ error: '로그인해야 볼 수 있어요.' }, { status: 401 });
    const q = new URL(request.url).searchParams;
    const list = await listEntries(params.unit, member, q.get('kind'), q.get('page'));
    return list ? NextResponse.json(list) : NextResponse.json({ error: '없어진 미니홈피예요.' }, { status: 404 });
  } catch (error) {
    return crashed('GET /api/minihome/[unit]/entries', error);
  }
}
