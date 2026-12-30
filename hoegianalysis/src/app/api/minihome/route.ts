// 내 미니홈피 - 회원만. POST 입주(빈방 고르기), PUT 꾸미기 저장, PATCH 오늘의 기분·생각만 바꾸기, DELETE 이사 나가기
import { NextResponse } from 'next/server';
import { parseSettings } from '@/components/community/minihome/homes';
import { getMember } from '@/lib/members';
import { getMyHome, moveIn, moveOut, redecorate } from '@/lib/minihomes';

export const dynamic = 'force-dynamic';

const needLogin = () => NextResponse.json({ error: '로그인해야 할 수 있어요.' }, { status: 401 });

function failed(method: string, error: unknown) {
  console.error(`${method} /api/minihome error:`, error);
  return NextResponse.json({ error: '저장하지 못했어요. 다시 시도해 주세요.' }, { status: 500 });
}

async function save(request: Request, method: 'POST' | 'PUT') {
  try {
    const member = await getMember();
    if (!member) return needLogin();
    const body = (await request.json().catch(() => null)) as { unit?: unknown; settings?: unknown } | null;
    const parsed = parseSettings(body?.settings);
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
    const result = method === 'POST' ? await moveIn(member, body?.unit, parsed.value) : await redecorate(member, parsed.value);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json({ home: result.home });
  } catch (error) {
    return failed(method, error);
  }
}

export const POST = (request: Request) => save(request, 'POST');
export const PUT = (request: Request) => save(request, 'PUT');

export async function PATCH(request: Request) {
  try {
    const member = await getMember();
    if (!member) return needLogin();
    const body = (await request.json().catch(() => null)) as { mood?: unknown; thought?: unknown } | null;
    const home = await getMyHome(member);
    if (!home) return NextResponse.json({ error: '아직 입주한 방이 없어요.' }, { status: 404 });
    const text = (['mood', 'thought'] as const).filter((k) => typeof body?.[k] === 'string');
    const parsed = parseSettings({ ...home.settings, ...Object.fromEntries(text.map((k) => [k, body![k]])) });
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
    const result = await redecorate(member, parsed.value);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json({ home: result.home });
  } catch (error) {
    return failed('PATCH', error);
  }
}

export async function DELETE() {
  try {
    const member = await getMember();
    if (!member) return needLogin();
    await moveOut(member);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failed('DELETE', error);
  }
}
