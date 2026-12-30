// GET 사진 보기(회원만, ?size=thumb|full), PATCH 퍼가기 허용 바꾸기(주인), DELETE 지우기(주인·운영자)
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getMember } from '@/lib/members';
import { asMember, crashed, reply } from '@/lib/minihomeApi';
import { allowScrap, deletePhoto, getPhoto } from '@/lib/minihomePhotos';
import { getViewer } from '@/lib/minihomeSocial';

export const dynamic = 'force-dynamic';

type Ctx = { params: { id: string } };

export async function GET(request: Request, { params }: Ctx) {
  try {
    if (!(await getViewer()).allowed) return new NextResponse(null, { status: 401 });
    const size = new URL(request.url).searchParams.get('size') === 'thumb' ? 'thumb' : 'full';
    const data = await getPhoto(params.id, size);
    if (!data) return new NextResponse(null, { status: 404 });
    // 보는 사람 기기에만 하루 보관해 같은 사진을 다시 내려받지 않게 한다
    return new NextResponse(data as unknown as BodyInit, {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch (error) {
    return crashed('GET /api/minihome/photos/[id]', error);
  }
}

export async function PATCH(request: Request, { params }: Ctx) {
  return asMember('PATCH /api/minihome/photos/[id]', async (member) => allowScrap(params.id, member, await request.json().catch(() => null)));
}

export async function DELETE(_: Request, { params }: Ctx) {
  try {
    const member = await getMember();
    if (!member && !isAdmin()) return NextResponse.json({ error: '로그인해야 할 수 있어요.' }, { status: 401 });
    return reply(await deletePhoto(params.id, member));
  } catch (error) {
    return crashed('DELETE /api/minihome/photos/[id]', error);
  }
}
