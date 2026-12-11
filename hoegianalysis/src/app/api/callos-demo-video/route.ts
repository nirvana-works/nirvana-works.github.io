import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getMember } from '@/lib/members';

export const dynamic = 'force-dynamic';

// CALLOS 시연 영상의 Google Drive 파일 ID를 회원에게만 알려 준다.
// ID는 공개 저장소에 두지 않고 Vercel 환경 변수 CALLOS_DEMO_DRIVE_ID 에 둔다
export async function GET() {
  if (process.env.NODE_ENV !== 'development' && !isAdmin() && !(await getMember())) {
    return NextResponse.json({ error: 'members only' }, { status: 401 });
  }
  // 값에 따옴표·공백이 붙었거나 Drive 링크 전체를 넣어도 파일 ID만 골라낸다
  const raw = (process.env.CALLOS_DEMO_DRIVE_ID || '').trim().replace(/^['"]+|['"]+$/g, '').trim();
  const id = raw.match(/\/d\/([\w-]{10,100})/)?.[1] ?? raw.match(/[?&]id=([\w-]{10,100})/)?.[1] ?? raw;
  const ok = /^[\w-]{10,100}$/.test(id);
  // reason: 회원에게만 보이는 진단용 (missing = 이 배포에 변수가 없음, invalid = 값 모양이 이상함)
  return NextResponse.json(ok ? { id } : { id: '', reason: raw ? 'invalid' : 'missing' }, { headers: { 'Cache-Control': 'private, no-store' } });
}
