import { randomUUID } from 'crypto';
import { FACE_LIMITS } from '@/components/community/minihome/social';
import { isJpeg } from './boothPhotos';
import { initCommunityDb } from './communityDb';
import { getDb } from './db';
import type { Member } from './members';

// 미니홈피 프로필 사진. 회원 한 명에 한 장이고, 바꾸면 번호(id)도 바뀌어 예전 사진이 화면에 남지 않는다

type Done = { ok: true } | { ok: false; error: string; status: number };
const fail = (error: string, status: number): Done => ({ ok: false, error, status });

export async function setFace(member: Member, form: FormData | null): Promise<Done> {
  const face = form?.get('face');
  if (!(face instanceof Blob)) return fail('사진을 골라 주세요.', 400);
  if (face.size > FACE_LIMITS.bytes) return fail('사진이 너무 커요.', 413);
  const data = new Uint8Array(await face.arrayBuffer());
  if (!isJpeg(data)) return fail('사진 파일만 올릴 수 있어요.', 400);
  await initCommunityDb();
  const r = await getDb().execute({
    sql: `INSERT INTO minihome_faces (member_id, id, data, updated_at)
          SELECT ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM minihomes WHERE member_id = ?)
          ON CONFLICT(member_id) DO UPDATE SET id = excluded.id, data = excluded.data, updated_at = excluded.updated_at`,
    args: [member.id, randomUUID(), data, new Date().toISOString(), member.id],
  });
  return r.rowsAffected > 0 ? { ok: true } : fail('먼저 미니홈피를 만들어 주세요.', 403);
}

export async function clearFace(member: Member): Promise<Done> {
  await initCommunityDb();
  await getDb().execute({ sql: 'DELETE FROM minihome_faces WHERE member_id = ?', args: [member.id] });
  return { ok: true };
}

// 정지된 회원의 사진은 보이지 않는다
export async function getFace(id: string): Promise<Uint8Array | null> {
  await initCommunityDb();
  const r = await getDb().execute({
    sql: "SELECT f.data FROM minihome_faces f JOIN members m ON m.id = f.member_id WHERE f.id = ? AND m.status = 'active'",
    args: [id],
  });
  const raw = r.rows[0]?.data as ArrayBuffer | Uint8Array | undefined;
  if (!raw) return null;
  return raw instanceof Uint8Array ? raw : new Uint8Array(raw);
}
