// 댓글 지우기 - 쓴 사람, 집주인, 운영자
import { asMemberOrAdmin } from '@/lib/minihomeApi';
import { deleteReply } from '@/lib/minihomeReplies';

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  return asMemberOrAdmin('DELETE /api/minihome/replies/[id]', (member) => deleteReply(params.id, member));
}
