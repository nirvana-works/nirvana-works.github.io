// 내 일기장·게시판에 쓰기 - 미니홈피가 있는 회원만
import { asMember } from '@/lib/minihomeApi';
import { writeEntry } from '@/lib/minihomeEntries';

export async function POST(request: Request) {
  return asMember('POST /api/minihome/entries', async (member) => writeEntry(member, await request.json().catch(() => null)));
}
