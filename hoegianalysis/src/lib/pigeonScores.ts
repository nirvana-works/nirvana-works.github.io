import { getDb } from './db';
import { initCommunityDb } from './communityDb';

// 비둘기로 살아남기 랭킹. 맵마다 따로 세고, 같은 회원은 20초에 한 번만 남길 수 있다
export const PIGEON_MAPS = ['ddm', 'hoegi'] as const;
export type PigeonMap = (typeof PIGEON_MAPS)[number];
export interface PigeonScore {
  id: string;
  name: string;
  score: number;
  day: number;
}

const MAX_SCORE = 200_000;
const COOLDOWN_MS = 20_000;

export const isPigeonMap = (v: unknown): v is PigeonMap => PIGEON_MAPS.includes(v as PigeonMap);

export async function topPigeonScores(map: PigeonMap, limit = 10): Promise<PigeonScore[]> {
  await initCommunityDb();
  const res = await getDb().execute({
    sql: 'SELECT id, name, score, day FROM pigeon_scores WHERE map = ? ORDER BY score DESC, created_at ASC LIMIT ?',
    args: [map, limit],
  });
  return res.rows.map((r) => ({ id: String(r.id), name: String(r.name), score: Number(r.score), day: Number(r.day) }));
}

export type PigeonEntry = { map: PigeonMap; name: string; score: number; day: number };

export function validatePigeonScore(body: unknown): { ok: true; value: PigeonEntry } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  if (!isPigeonMap(b.map)) return { ok: false, error: '맵이 올바르지 않아요.' };
  const name = typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ') : '';
  if (!name) return { ok: false, error: '이름을 적어 주세요.' };
  if ([...name].length > 12) return { ok: false, error: '이름은 12자까지예요.' };
  const { score, day } = b;
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 1 || score > MAX_SCORE) return { ok: false, error: '점수가 올바르지 않아요.' };
  if (typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day * 100 > score) return { ok: false, error: '점수가 올바르지 않아요.' };
  return { ok: true, value: { map: b.map, name, score, day } };
}

export async function submitPigeonScore(memberId: string, v: PigeonEntry): Promise<{ error: string } | { id: string; rank: number }> {
  await initCommunityDb();
  const db = getDb();
  const last = await db.execute({ sql: 'SELECT MAX(created_at) AS t FROM pigeon_scores WHERE member_id = ?', args: [memberId] });
  if (Date.now() - Number(last.rows[0]?.t ?? 0) < COOLDOWN_MS) return { error: '방금 기록했어요. 잠시 뒤에 다시 남겨 주세요.' };
  const id = crypto.randomUUID();
  await db.execute({
    sql: 'INSERT INTO pigeon_scores (id, map, name, score, day, member_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [id, v.map, v.name, v.score, v.day, memberId, Date.now()],
  });
  // 동점이면 먼저 남긴 사람이 위다
  const r = await db.execute({ sql: 'SELECT COUNT(*) AS c FROM pigeon_scores WHERE map = ? AND score >= ?', args: [v.map, v.score] });
  return { id, rank: Number(r.rows[0].c) };
}
