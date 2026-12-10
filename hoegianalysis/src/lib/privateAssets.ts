import { getDb } from './db';

// 회원 전용 그림. 저장소가 공개라 public/에 둘 수 없는 그림(예: CALLOS 발표의 Bob)을 DB에만 둔다.
// 받는 주소는 /api/private-assets/<이름> 이고 회원·운영자만 열린다. 올리기는 운영자만.
// 테이블은 이 파일에서 한 번만 만든다 (communityDb의 스키마 버전과 무관)

export const PRIVATE_ASSET_NAME = /^[a-z0-9][a-z0-9-]{0,60}\.(webp|png|jpe?g)$/;
export const PRIVATE_ASSET_MAX_BYTES = 2 * 1024 * 1024;
const MIME: Record<string, string> = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };

export const mimeFor = (name: string) => MIME[name.split('.').pop() ?? ''] ?? 'application/octet-stream';

let ready: Promise<void> | null = null;
function init(): Promise<void> {
  ready ??= getDb()
    .execute(
      `CREATE TABLE IF NOT EXISTS private_assets (
        name TEXT PRIMARY KEY,
        mime TEXT NOT NULL,
        data BLOB NOT NULL,
        updated_at TEXT NOT NULL
      )`,
    )
    .then(() => undefined)
    .catch((err) => {
      ready = null; // 실패하면 다음 요청에서 다시
      throw err;
    });
  return ready;
}

export async function getPrivateAsset(name: string): Promise<{ mime: string; data: Uint8Array; updatedAt: string } | null> {
  await init();
  const r = await getDb().execute({ sql: 'SELECT mime, data, updated_at FROM private_assets WHERE name = ?', args: [name] });
  const row = r.rows[0];
  if (!row) return null;
  const raw = row.data as ArrayBuffer | Uint8Array;
  return { mime: String(row.mime), data: raw instanceof Uint8Array ? raw : new Uint8Array(raw), updatedAt: String(row.updated_at) };
}

export async function putPrivateAsset(name: string, data: Uint8Array): Promise<void> {
  await init();
  await getDb().execute({
    sql: `INSERT INTO private_assets (name, mime, data, updated_at) VALUES (?, ?, ?, ?)
          ON CONFLICT(name) DO UPDATE SET mime = excluded.mime, data = excluded.data, updated_at = excluded.updated_at`,
    args: [name, mimeFor(name), data, new Date().toISOString()],
  });
}

export async function listPrivateAssets(): Promise<{ name: string; bytes: number; updatedAt: string }[]> {
  await init();
  const r = await getDb().execute('SELECT name, length(data) AS bytes, updated_at FROM private_assets ORDER BY name');
  return r.rows.map((row) => ({ name: String(row.name), bytes: Number(row.bytes), updatedAt: String(row.updated_at) }));
}
