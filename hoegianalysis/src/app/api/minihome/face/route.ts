// 내 프로필 사진 - 미니홈피가 있는 회원만. POST 올리기(폰에서 줄인 정사각형 사진), DELETE 캐릭터로 되돌리기
import { NextResponse } from 'next/server';
import { getMember, type Member } from '@/lib/members';
import { crashed, reply } from '@/lib/minihomeApi';
import { clearFace, setFace } from '@/lib/minihomeFaces';
import { getMyHome } from '@/lib/minihomes';

type Outcome = Awaited<ReturnType<typeof setFace>>;

async function change(what: string, run: (member: Member) => Promise<Outcome>) {
  try {
    const member = await getMember();
    if (!member) return NextResponse.json({ error: '로그인해야 할 수 있어요.' }, { status: 401 });
    const r = await run(member);
    return r.ok ? NextResponse.json({ home: await getMyHome(member) }) : reply(r);
  } catch (error) {
    return crashed(what, error);
  }
}

export const POST = (request: Request) => change('POST /api/minihome/face', async (member) => setFace(member, await request.formData().catch(() => null)));
export const DELETE = () => change('DELETE /api/minihome/face', clearFace);
