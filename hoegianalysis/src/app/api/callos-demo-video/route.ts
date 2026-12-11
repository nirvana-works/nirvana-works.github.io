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
  const id = (process.env.CALLOS_DEMO_DRIVE_ID || '').trim();
  return NextResponse.json({ id: /^[\w-]{10,100}$/.test(id) ? id : '' }, { headers: { 'Cache-Control': 'private, no-store' } });
}
