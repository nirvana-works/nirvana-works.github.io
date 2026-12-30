// 어느 집의 일촌평·방명록·방문자 수. GET은 보기만, POST는 방문을 센 뒤 보여 준다
import { NextResponse } from 'next/server';
import { crashed } from '@/lib/minihomeApi';
import { getSocial, getViewer, recordVisit } from '@/lib/minihomeSocial';

export const dynamic = 'force-dynamic';

type Ctx = { params: { unit: string } };

async function show(unit: string, visiting: boolean) {
  try {
    const { allowed, member } = await getViewer();
    if (!allowed) return NextResponse.json({ error: '회원만 볼 수 있어요.' }, { status: 401 });
    if (visiting) await recordVisit(unit, member);
    const social = await getSocial(unit, member);
    if (!social) return NextResponse.json({ error: '없어진 미니홈피예요.' }, { status: 404 });
    return NextResponse.json({ social }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return crashed('/api/minihome/[unit]', error);
  }
}

export const GET = (_: Request, { params }: Ctx) => show(params.unit, false);
export const POST = (_: Request, { params }: Ctx) => show(params.unit, true);
