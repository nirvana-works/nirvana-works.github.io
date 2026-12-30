import { randomBytes } from 'crypto';
import { BOUQUET_ID, BOUQUET_MESSAGE_MAX, BOUQUET_NAME_MAX, type BouquetLetter } from './bouquetTypes';
import { getDb } from './db';

// 꽃다발 편지: 놀이터에서 회원이 편지를 쓰면 /bouquet/<id> 주소가 생기고, 받는 사람은 로그인 없이 연다.
// 테이블은 이 파일에서 한 번만 만든다 (communityDb의 스키마 버전과 무관)

const PER_DAY = 30; // 한 사람이 하루에 만들 수 있는 수

export class BouquetError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

let ready: Promise<void> | null = null;
function init(): Promise<void> {
  ready ??= getDb()
    .executeMultiple(
      `CREATE TABLE IF NOT EXISTS bouquets (
        id TEXT PRIMARY KEY,
        to_name TEXT NOT NULL,
        from_name TEXT NOT NULL,
        message TEXT NOT NULL,
        sender TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_bouquets_sender ON bouquets(sender, created_at);`,
    )
    .catch((err) => {
      ready = null; // 실패하면 다음 요청에서 다시
      throw err;
    });
  return ready;
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
const newId = () => Array.from(randomBytes(12), (b) => ALPHABET[b % ALPHABET.length]).join('');

function clean(v: unknown, what: string, limit: number, multiline = false): string {
  let s = typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim() : '';
  s = multiline ? s.replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  if (!s) throw new BouquetError(`${what} 적어 주세요`);
  if (s.length > limit) throw new BouquetError(`${what} ${limit}자까지만 적을 수 있어요`);
  return s;
}

export async function createBouquet(sender: string, b: Record<string, unknown>): Promise<string> {
  const to = clean(b.to, '받는 사람을', BOUQUET_NAME_MAX);
  const message = clean(b.message, '메시지를', BOUQUET_MESSAGE_MAX, true);
  const from = clean(b.from, '보내는 사람을', BOUQUET_NAME_MAX);
  await init();
  const db = getDb();
  const day = new Date(Date.now() - 24 * 3600_000).toISOString();
  const r = await db.execute({ sql: 'SELECT COUNT(*) AS n FROM bouquets WHERE sender = ? AND created_at >= ?', args: [sender, day] });
  if (Number(r.rows[0]?.n) >= PER_DAY) throw new BouquetError(`꽃다발은 하루에 ${PER_DAY}개까지 만들 수 있어요`, 429);
  const id = newId();
  await db.execute({
    sql: 'INSERT INTO bouquets (id, to_name, from_name, message, sender, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    args: [id, to, from, message, sender, new Date().toISOString()],
  });
  return id;
}

export async function getBouquet(id: string): Promise<BouquetLetter | null> {
  if (!BOUQUET_ID.test(id)) return null;
  await init();
  const r = await getDb().execute({ sql: 'SELECT to_name, from_name, message FROM bouquets WHERE id = ?', args: [id] });
  const row = r.rows[0];
  return row ? { to: String(row.to_name), from: String(row.from_name), message: String(row.message) } : null;
}
