// 방명록·일기장·게시판 댓글 쓰기 - 원래 글을 볼 수 있는 회원만
import { asMember } from '@/lib/minihomeApi';
import { writeReply } from '@/lib/minihomeReplies';

export async function POST(request: Request) {
  return asMember('POST /api/minihome/replies', async (member) => writeReply(member, await request.json().catch(() => null)));
}
