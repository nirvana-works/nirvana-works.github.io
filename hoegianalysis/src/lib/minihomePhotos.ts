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

// 사진첩에 있는 장수: 올린 사진 + 퍼온 사진 (회원 번호가 두 번 들어간다)
const COUNT = `((SELECT COUNT(*) FROM minihome_photos WHERE member_id = ?)
  + (SELECT COUNT(*) FROM minihome_scraps s JOIN minihome_photos p ON p.id = s.photo_id WHERE s.member_id = ? AND p.scrap = 1))`;

// 올린 사진과 퍼온 사진을 함께, 새것부터. 주인이 퍼가기를 막은 사진은 이미 퍼간 곳에서도 보이지 않는다
export async function listPhotos(ownerId: string, viewerId: string | null): Promise<Photo[]> {
  await initCommunityDb();
  const [list, taken] = await getDb().batch(
    [
      {
        sql: `SELECT id, caption, scrap, created_at, member_id, NULL AS nickname, NULL AS unit FROM minihome_photos WHERE member_id = ?
              UNION ALL
              SELECT p.id, p.caption, p.scrap, s.created_at, p.member_id, m.nickname, h.unit
              FROM minihome_scraps s
              JOIN minihome_photos p ON p.id = s.photo_id AND p.scrap = 1
              JOIN members m ON m.id = p.member_id AND m.status = 'active'
              LEFT JOIN minihomes h ON h.member_id = p.member_id
              WHERE s.member_id = ?
              ORDER BY created_at DESC`,
        args: [ownerId, ownerId],
      },
      {
        sql: `SELECT s.photo_id, s.member_id, m.nickname FROM minihome_scraps s JOIN members m ON m.id = s.member_id AND m.status = 'active'
              WHERE s.photo_id IN (SELECT id FROM minihome_photos WHERE member_id = ? UNION SELECT photo_id FROM minihome_scraps WHERE member_id = ?)
              ORDER BY s.created_at`,
        args: [ownerId, ownerId],
      },
    ],
    'read',
  );
  const admin = isAdmin();
  return list.rows.map((row) => {
    const takers = taken.rows.filter((t) => t.photo_id === row.id);
    const scrap = Number(row.scrap) === 1;
    return {
      id: String(row.id),
      caption: String(row.caption),
      createdAt: String(row.created_at),
      canDelete: ownerId === viewerId || (admin && row.nickname === null),
      scrap,
      canScrap: scrap && viewerId !== null && row.member_id !== viewerId && !takers.some((t) => t.member_id === viewerId),
      from: row.nickname === null ? null : { nickname: String(row.nickname), unit: row.unit === null ? null : Number(row.unit) },
      takers: takers.map((t) => String(t.nickname)),
    };
  });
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
    sql: `INSERT INTO minihome_photos (id, member_id, caption, bytes, created_at, thumb, full, scrap)
          SELECT ?, ?, ?, ?, ?, ?, ?, ?
          WHERE EXISTS (SELECT 1 FROM minihomes WHERE member_id = ?)
            AND ${COUNT} < ?
            AND (SELECT COALESCE(SUM(bytes), 0) FROM minihome_photos) + ? <= ?`,
    args: [
      randomUUID(), member.id, caption, bytes, new Date().toISOString(), thumbData, fullData, form?.get('scrap') === '1' ? 1 : 0,
      member.id, member.id, member.id, PHOTO_LIMITS.perMember, bytes, TOTAL_BYTES,
    ],
  });
  if (r.rowsAffected > 0) return { ok: true };

  const why = await db.execute({
    sql: `SELECT (SELECT COUNT(*) FROM minihomes WHERE member_id = ?) AS homes, ${COUNT} AS photos`,
    args: [member.id, member.id, member.id],
  });
  if (Number(why.rows[0].homes) === 0) return fail('먼저 미니홈피를 만들어 주세요.', 403);
  if (Number(why.rows[0].photos) >= PHOTO_LIMITS.perMember) return fail(`사진은 ${PHOTO_LIMITS.perMember}장까지예요. 지난 사진을 지우고 올려 주세요.`, 409);
  return fail('사진 창고가 가득 찼어요. 운영자에게 알려 주세요.', 507);
}

// 원본을 지우면 퍼간 기록도 함께 지운다
export async function deletePhoto(id: string, member: Member | null): Promise<Done> {
  await initCommunityDb();
  const [r] = await getDb().batch(
    [
      { sql: 'DELETE FROM minihome_photos WHERE id = ? AND (? = 1 OR member_id = ?)', args: [id, isAdmin() ? 1 : 0, member?.id ?? ''] },
      { sql: 'DELETE FROM minihome_scraps WHERE photo_id = ? AND NOT EXISTS (SELECT 1 FROM minihome_photos WHERE id = ?)', args: [id, id] },
    ],
    'write',
  );
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 지워졌거나 지울 수 없는 사진이에요.', 404);
}

// ---------- 퍼가기 ----------

export async function allowScrap(id: string, member: Member, input: unknown): Promise<Done> {
  const scrap = (input as { scrap?: unknown } | null)?.scrap;
  if (typeof scrap !== 'boolean') return fail('퍼가기를 허용할지 골라 주세요.', 400);
  await initCommunityDb();
  const r = await getDb().execute({ sql: 'UPDATE minihome_photos SET scrap = ? WHERE id = ? AND member_id = ?', args: [scrap ? 1 : 0, id, member.id] });
  return r.rowsAffected > 0 ? { ok: true } : fail('내가 올린 사진만 바꿀 수 있어요.', 404);
}

export async function scrapPhoto(id: string, member: Member): Promise<Done> {
  await initCommunityDb();
  const db = getDb();
  const r = await db.execute({
    sql: `INSERT OR IGNORE INTO minihome_scraps (photo_id, member_id, created_at)
          SELECT p.id, ?, ? FROM minihome_photos p JOIN members m ON m.id = p.member_id
          WHERE p.id = ? AND p.scrap = 1 AND p.member_id <> ? AND m.status = 'active'
            AND EXISTS (SELECT 1 FROM minihomes WHERE member_id = ?)
            AND ${COUNT} < ?`,
    args: [member.id, new Date().toISOString(), id, member.id, member.id, member.id, member.id, PHOTO_LIMITS.perMember],
  });
  if (r.rowsAffected > 0) return { ok: true };

  const why = await db.execute({
    sql: `SELECT (SELECT COUNT(*) FROM minihomes WHERE member_id = ?) AS homes, ${COUNT} AS photos,
                 (SELECT COUNT(*) FROM minihome_scraps WHERE photo_id = ? AND member_id = ?) AS taken`,
    args: [member.id, member.id, member.id, id, member.id],
  });
  const w = why.rows[0];
  if (Number(w.homes) === 0) return fail('먼저 미니홈피를 만들어 주세요.', 403);
  if (Number(w.taken) > 0) return fail('이미 퍼간 사진이에요.', 409);
  if (Number(w.photos) >= PHOTO_LIMITS.perMember) return fail(`사진은 ${PHOTO_LIMITS.perMember}장까지예요. 지난 사진을 지우고 퍼가 주세요.`, 409);
  return fail('퍼갈 수 없는 사진이에요.', 403);
}

export async function dropScrap(id: string, member: Member): Promise<Done> {
  await initCommunityDb();
  const r = await getDb().execute({ sql: 'DELETE FROM minihome_scraps WHERE photo_id = ? AND member_id = ?', args: [id, member.id] });
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 뺀 사진이에요.', 404);
}
