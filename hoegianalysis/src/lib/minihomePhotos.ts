import { randomUUID } from 'crypto';
import { PHOTO_LIMITS, type Photo } from '@/components/community/minihome/social';
import { isAdmin } from './adminAuth';
import { isJpeg } from './boothPhotos';
import { initCommunityDb } from './communityDb';
import { getDb } from './db';
import type { Member } from './members';

// 미니홈피 사진첩. 사진은 다른 기능과 같은 DB에 들어가므로, DB가 가득 차 사이트 전체가 멈추지 않게 전체 용량을 묶는다
// (Turso 무료 한도 5GB 가운데 2GB까지만)
const TOTAL_BYTES = 2_000_000_000;

type Done = { ok: true } | { ok: false; error: string; status: number };
const fail = (error: string, status: number): Done => ({ ok: false, error, status });

export async function listPhotos(ownerId: string, viewerId: string | null): Promise<Photo[]> {
  await initCommunityDb();
  const r = await getDb().execute({
    sql: 'SELECT id, caption, created_at FROM minihome_photos WHERE member_id = ? ORDER BY created_at DESC',
    args: [ownerId],
  });
  const canDelete = ownerId === viewerId || isAdmin();
  return r.rows.map((row) => ({ id: String(row.id), caption: String(row.caption), createdAt: String(row.created_at), canDelete }));
}

// 정지된 회원의 사진은 보이지 않는다
export async function getPhoto(id: string, size: 'thumb' | 'full'): Promise<Uint8Array | null> {
  await initCommunityDb();
  const column = size === 'thumb' ? 'thumb' : 'full';
  const r = await getDb().execute({
    sql: `SELECT p.${column} AS data FROM minihome_photos p JOIN members m ON m.id = p.member_id WHERE p.id = ? AND m.status = 'active'`,
    args: [id],
  });
  const raw = r.rows[0]?.data as ArrayBuffer | Uint8Array | undefined;
  if (!raw) return null;
  return raw instanceof Uint8Array ? raw : new Uint8Array(raw);
}

export async function addPhoto(member: Member, form: FormData | null): Promise<Done> {
  const full = form?.get('full');
  const thumb = form?.get('thumb');
  const rawCaption = form?.get('caption');
  if (!(full instanceof Blob) || !(thumb instanceof Blob)) return fail('사진을 골라 주세요.', 400);
  if (full.size > PHOTO_LIMITS.fullBytes || thumb.size > PHOTO_LIMITS.thumbBytes) return fail('사진이 너무 커요.', 413);
  const caption = typeof rawCaption === 'string' ? rawCaption.replace(/\s+/g, ' ').trim() : '';
  if ([...caption].length > PHOTO_LIMITS.caption) return fail(`설명은 ${PHOTO_LIMITS.caption}자까지 쓸 수 있어요.`, 400);
  const fullData = new Uint8Array(await full.arrayBuffer());
  const thumbData = new Uint8Array(await thumb.arrayBuffer());
  if (!isJpeg(fullData) || !isJpeg(thumbData)) return fail('사진 파일만 올릴 수 있어요.', 400);

  await initCommunityDb();
  const db = getDb();
  const bytes = fullData.byteLength + thumbData.byteLength;
  // 여러 장을 동시에 보내도 제한을 넘지 않게, 검사와 저장을 한 문장으로 한다
  const r = await db.execute({
    sql: `INSERT INTO minihome_photos (id, member_id, caption, bytes, created_at, thumb, full)
          SELECT ?, ?, ?, ?, ?, ?, ?
          WHERE EXISTS (SELECT 1 FROM minihomes WHERE member_id = ?)
            AND (SELECT COUNT(*) FROM minihome_photos WHERE member_id = ?) < ?
            AND (SELECT COALESCE(SUM(bytes), 0) FROM minihome_photos) + ? <= ?`,
    args: [
      randomUUID(), member.id, caption, bytes, new Date().toISOString(), thumbData, fullData,
      member.id, member.id, PHOTO_LIMITS.perMember, bytes, TOTAL_BYTES,
    ],
  });
  if (r.rowsAffected > 0) return { ok: true };

  const why = await db.execute({
    sql: `SELECT (SELECT COUNT(*) FROM minihomes WHERE member_id = ?) AS homes, (SELECT COUNT(*) FROM minihome_photos WHERE member_id = ?) AS photos`,
    args: [member.id, member.id],
  });
  if (Number(why.rows[0].homes) === 0) return fail('먼저 빈방에 입주해 주세요.', 403);
  if (Number(why.rows[0].photos) >= PHOTO_LIMITS.perMember) return fail(`사진은 ${PHOTO_LIMITS.perMember}장까지예요. 지난 사진을 지우고 올려 주세요.`, 409);
  return fail('회기맨션의 사진 창고가 가득 찼어요. 운영자에게 알려 주세요.', 507);
}

export async function deletePhoto(id: string, member: Member | null): Promise<Done> {
  await initCommunityDb();
  const r = await getDb().execute({
    sql: 'DELETE FROM minihome_photos WHERE id = ? AND (? = 1 OR member_id = ?)',
    args: [id, isAdmin() ? 1 : 0, member?.id ?? ''],
  });
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 지워졌거나 지울 수 없는 사진이에요.', 404);
}
