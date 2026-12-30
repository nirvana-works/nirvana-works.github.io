// POST 신청 수락(받은 사람만), DELETE 거절·취소·일촌 끊기(둘 중 누구나)
import { asMember } from '@/lib/minihomeApi';
import { acceptIlchon, removeIlchon } from '@/lib/minihomeSocial';

type Ctx = { params: { id: string } };

export const POST = (_: Request, { params }: Ctx) => asMember('POST /api/minihome/ilchon/[id]', (m) => acceptIlchon(params.id, m));
export const DELETE = (_: Request, { params }: Ctx) => asMember('DELETE /api/minihome/ilchon/[id]', (m) => removeIlchon(params.id, m));
