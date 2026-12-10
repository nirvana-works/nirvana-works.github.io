import { readFile } from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getMember } from '@/lib/members';
import { getPrivateAsset, mimeFor, PRIVATE_ASSET_MAX_BYTES, PRIVATE_ASSET_NAME, putPrivateAsset } from '@/lib/privateAssets';

export const dynamic = 'force-dynamic';

const DEV = process.env.NODE_ENV === 'development';

// 회원 전용 그림 받기. 로컬 개발 서버에서는 로그인 없이, DB에 없으면 git에 안 올리는 로컬 폴더(public/hoegilab/callos/bob)에서 찾는다
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const name = params.name;
  if (!PRIVATE_ASSET_NAME.test(name)) return new NextResponse('not found', { status: 404 });
  if (!DEV && !isAdmin() && !(await getMember())) return new NextResponse('members only', { status: 401 });

  const asset = await getPrivateAsset(name);
  if (asset) {
    return new NextResponse(asset.data as unknown as BodyInit, {
      headers: { 'Content-Type': asset.mime, 'Cache-Control': 'private, max-age=86400', ETag: `"${asset.updatedAt}"` },
    });
  }
  if (DEV) {
    try {
      const file = await readFile(path.join(process.cwd(), 'public/hoegilab/callos/bob', name));
      return new NextResponse(file as unknown as BodyInit, { headers: { 'Content-Type': mimeFor(name), 'Cache-Control': 'no-store' } });
    } catch {
      /* 없으면 아래 404 */
    }
  }
  return new NextResponse('not found', { status: 404 });
}

// 운영자만 올리기: 본문은 그림 파일 그대로
export async function PUT(req: Request, { params }: { params: { name: string } }) {
  if (!isAdmin()) return NextResponse.json({ error: '운영자만 올릴 수 있어요' }, { status: 403 });
  const name = params.name;
  if (!PRIVATE_ASSET_NAME.test(name)) return NextResponse.json({ error: '파일 이름은 영문 소문자·숫자·- 와 .webp/.png/.jpg 만 돼요' }, { status: 400 });
  const data = new Uint8Array(await req.arrayBuffer());
  if (data.byteLength === 0 || data.byteLength > PRIVATE_ASSET_MAX_BYTES) return NextResponse.json({ error: '파일이 비었거나 2MB를 넘어요' }, { status: 400 });
  await putPrivateAsset(name, data);
  return NextResponse.json({ ok: true, name, bytes: data.byteLength });
}
