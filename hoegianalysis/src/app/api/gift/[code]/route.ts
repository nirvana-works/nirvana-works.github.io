import { NextResponse } from 'next/server';
import { GiftError, control, getState, join, tap } from '@/lib/gift';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store' };
const fail = (e: unknown) => {
  if (e instanceof GiftError) return NextResponse.json({ error: e.message }, { status: e.status });
  console.error('gift api error:', e);
  return NextResponse.json({ error: '문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.' }, { status: 500 });
};

// 방 상태 (진행자 화면·폰 모두 이걸 계속 읽는다)
export async function GET(request: Request, { params }: { params: { code: string } }) {
  try {
    const dev = new URL(request.url).searchParams.get('d') ?? undefined;
    return NextResponse.json(await getState(params.code, dev), { headers });
  } catch (e) {
    return fail(e);
  }
}

// action: join(이름 체크인) · tap(터치 묶음) · start/reset/kick(진행자)
export async function POST(request: Request, { params }: { params: { code: string } }) {
  try {
    const b = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;
    let out: unknown;
    if (b.action === 'join') out = await join(params.code, b.name, b.deviceId);
    else if (b.action === 'tap') out = await tap(params.code, b.deviceId, b.n);
    else out = await control(params.code, b.hostKey, b);
    return NextResponse.json(out, { headers });
  } catch (e) {
    return fail(e);
  }
}
