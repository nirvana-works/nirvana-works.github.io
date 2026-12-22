// 일촌평·방명록 쓰기 - 회원만 (일촌평은 일촌만)
import { asMember } from '@/lib/minihomeApi';
import { writePost } from '@/lib/minihomeSocial';

export async function POST(request: Request, { params }: { params: { unit: string } }) {
  const body = await request.json().catch(() => null);
  return asMember('POST /api/minihome/[unit]/posts', (member) => writePost(params.unit, member, body));
}
