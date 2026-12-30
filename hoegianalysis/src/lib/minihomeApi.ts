import { NextResponse } from 'next/server';
import { isAdmin } from './adminAuth';
import { getMember, type Member } from './members';

type Outcome = { ok: true } | { ok: false; error: string; status: number };

// 미니홈피 API의 공통 틀: 회원 확인 → 실행 → 결과나 오류를 JSON으로
export async function asMember(what: string, run: (member: Member) => Promise<Outcome>) {
  try {
    const member = await getMember();
    if (!member) return NextResponse.json({ error: '로그인해야 할 수 있어요.' }, { status: 401 });
    return reply(await run(member));
  } catch (error) {
    return crashed(what, error);
  }
}

// 회원이 아니어도 운영자면 할 수 있는 일 (남의 글 지우기)
export async function asMemberOrAdmin(what: string, run: (member: Member | null) => Promise<Outcome>) {
  try {
    const member = await getMember();
    if (!member && !isAdmin()) return NextResponse.json({ error: '로그인해야 할 수 있어요.' }, { status: 401 });
    return reply(await run(member));
  } catch (error) {
    return crashed(what, error);
  }
}

export function reply(r: Outcome) {
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.error }, { status: r.status });
}

export function crashed(what: string, error: unknown) {
  console.error(`${what} error:`, error);
  return NextResponse.json({ error: '처리하지 못했어요. 다시 시도해 주세요.' }, { status: 500 });
}
