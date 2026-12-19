import { NextResponse } from 'next/server';
import { GiftError, createRoom } from '@/lib/gift';

export const dynamic = 'force-dynamic';

// 선물 게임 방 만들기
export async function POST() {
  try {
    return NextResponse.json(await createRoom(), { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (e instanceof GiftError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('gift create error:', e);
    return NextResponse.json({ error: '문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.' }, { status: 500 });
  }
}
