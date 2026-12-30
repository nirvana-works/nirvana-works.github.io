// 일촌평·방명록 지우기 - 쓴 사람, 집주인, 운영자
import { asMemberOrAdmin } from '@/lib/minihomeApi';
import { deletePost } from '@/lib/minihomeSocial';

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  return asMemberOrAdmin('DELETE /api/minihome/posts/[id]', (member) => deletePost(params.id, member));
}
