import { randomBytes } from 'crypto';
import { getDb } from './db';

// 네컷부스(/booth)에서 찍은 사진. 아이패드가 올리고, 폰은 QR 주소(/booth/p/<id>)로 받아 간다.
// 로그인 없이 누구나 올릴 수 있으니 크기·개수를 묶고, 하루가 지나면 지운다.
// 테이블은 이 파일에서 한 번만 만든다 (communityDb의 스키마 버전과 무관)

export const BOOTH_PHOTO_ID = /^[A-Za-z0-9]{12}$/;
export const BOOTH_MAX_BYTES = 4 * 1024 * 1024;
export const BOOTH_TTL_HOURS = 24;
const MAX_ROWS = 300; // 이보다 많으면 오래된 것부터 지운다

let ready: Promise<void> | null = null;
function init(): Promise<void> {
  ready ??= getDb()
    .execute(
      `CREATE TABLE IF NOT EXISTS booth_photos (
        id TEXT PRIMARY KEY,
        data BLOB NOT NULL,
        created_at TEXT NOT NULL
      )`,
    )
    .then(() => undefined)
    .catch((err) => {
      ready = null; // 실패하면 다음 요청에서 다시
      throw err;
    });
  return ready;
}

const cutoff = () => new Date(Date.now() - BOOTH_TTL_HOURS * 3600_000).toISOString();

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
function newId(): string {
  const bytes = randomBytes(12);
  let s = '';
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length];
  return s;
}

export const isJpeg = (d: Uint8Array) => d.length > 3 && d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff;

export async function putBoothPhoto(data: Uint8Array): Promise<string> {
  await init();
  const db = getDb();
  await db.execute({ sql: 'DELETE FROM booth_photos WHERE created_at < ?', args: [cutoff()] });
  await db.execute({
    sql: `DELETE FROM booth_photos WHERE id IN (
            SELECT id FROM booth_photos ORDER BY created_at DESC LIMIT -1 OFFSET ?)`,
    args: [MAX_ROWS - 1],
  });
  const id = newId();
  await db.execute({
    sql: 'INSERT INTO booth_photos (id, data, created_at) VALUES (?, ?, ?)',
    args: [id, data, new Date().toISOString()],
  });
  return id;
}

export async function getBoothPhoto(id: string): Promise<{ data: Uint8Array; createdAt: string } | null> {
  await init();
  const r = await getDb().execute({
    sql: 'SELECT data, created_at FROM booth_photos WHERE id = ? AND created_at >= ?',
    args: [id, cutoff()],
  });
  const row = r.rows[0];
  if (!row) return null;
  const raw = row.data as ArrayBuffer | Uint8Array;
  return { data: raw instanceof Uint8Array ? raw : new Uint8Array(raw), createdAt: String(row.created_at) };
}

export async function boothPhotoExists(id: string): Promise<boolean> {
  await init();
  const r = await getDb().execute({
    sql: 'SELECT 1 FROM booth_photos WHERE id = ? AND created_at >= ?',
    args: [id, cutoff()],
  });
  return r.rows.length > 0;
}
