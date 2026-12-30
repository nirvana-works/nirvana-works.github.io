// 비둘기로 살아남기 랭킹: 맵별 1~10등 보기, 이름 남기기 (남기기는 회원만)
import { NextRequest, NextResponse } from 'next/server';
import { getMember } from '@/lib/members';
import { isPigeonMap, submitPigeonScore, topPigeonScores, validatePigeonScore } from '@/lib/pigeonScores';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const map = request.nextUrl.searchParams.get('map');
  if (!isPigeonMap(map)) return NextResponse.json({ error: '맵이 올바르지 않아요.' }, { status: 400 });
  try {
    const [scores, member] = await Promise.all([topPigeonScores(map), getMember()]);
    return NextResponse.json({ scores, me: member?.nickname ?? null });
  } catch (error) {
    console.error('GET /api/pigeon/scores error:', error);
    return NextResponse.json({ error: '랭킹을 불러오지 못했어요.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const member = await getMember();
    if (!member) return NextResponse.json({ error: '로그인해야 이름을 남길 수 있어요.' }, { status: 401 });
    const parsed = validatePigeonScore(await request.json().catch(() => null));
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
    const res = await submitPigeonScore(member.id, parsed.value);
    if ('error' in res) return NextResponse.json({ error: res.error }, { status: 429 });
    return NextResponse.json({ ...res, scores: await topPigeonScores(parsed.value.map) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/pigeon/scores error:', error);
    return NextResponse.json({ error: '점수를 남기지 못했어요. 다시 시도해 주세요.' }, { status: 500 });
  }
}
