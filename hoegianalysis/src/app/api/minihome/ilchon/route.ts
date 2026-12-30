// 일촌 신청 - 회원만
import { asMember } from '@/lib/minihomeApi';
import { requestIlchon } from '@/lib/minihomeSocial';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  return asMember('POST /api/minihome/ilchon', (member) => requestIlchon(member, body));
}
