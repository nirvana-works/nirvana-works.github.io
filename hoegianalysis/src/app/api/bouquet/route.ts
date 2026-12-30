import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { BouquetError, createBouquet } from '@/lib/bouquets';
import { getMember } from '@/lib/members';

export const dynamic = 'force-dynamic';

// 꽃다발 편지 만들기 (회원 전용). 돌려주는 id로 /bouquet/<id> 를 연다
export async function POST(req: Request) {
  try {
    const member = await getMember();
    const sender = member?.id ?? (isAdmin() ? 'admin' : process.env.NODE_ENV === 'development' ? 'dev' : null);
    if (!sender) return NextResponse.json({ error: '로그인하면 꽃다발을 만들 수 있어요' }, { status: 401 });
    const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
    return NextResponse.json({ id: await createBouquet(sender, body) }, { status: 201 });
  } catch (e) {
    if (e instanceof BouquetError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('bouquet create error:', e);
    return NextResponse.json({ error: '꽃다발을 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.' }, { status: 500 });
  }
}
