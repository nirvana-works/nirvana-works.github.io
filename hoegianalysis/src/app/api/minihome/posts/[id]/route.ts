// 일촌평·방명록 지우기 - 쓴 사람, 집주인, 운영자
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getMember } from '@/lib/members';
import { crashed, reply } from '@/lib/minihomeApi';
import { deletePost } from '@/lib/minihomeSocial';

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const member = await getMember();
    if (!member && !isAdmin()) return NextResponse.json({ error: '로그인해야 할 수 있어요.' }, { status: 401 });
    return reply(await deletePost(params.id, member));
  } catch (error) {
    return crashed('DELETE /api/minihome/posts/[id]', error);
  }
}
