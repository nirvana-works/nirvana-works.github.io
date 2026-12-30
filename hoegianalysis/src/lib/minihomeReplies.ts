import { randomUUID } from 'crypto';
import type { InValue } from '@libsql/client';
import { SOCIAL_LIMITS, type Reply } from '@/components/community/minihome/social';
import { isAdmin } from './adminAuth';
import { initCommunityDb } from './communityDb';
import { getDb } from './db';
import type { Member } from './members';

// 방명록·일기장·게시판이 같이 쓰는 댓글. 원래 글을 볼 수 있는 사람만 댓글도 보고 쓴다

const REPLY_COOLDOWN = 3_000;

type Done = { ok: true } | { ok: false; error: string; status: number };
const fail = (error: string, status: number): Done => ({ ok: false, error, status });

// 이 사람이 볼 수 있는 일기·게시글만 고르는 조건 (e = minihome_entries). 나만보기는 운영자에게도 보이지 않는다
export const VISIBLE = `(e.scope = 'all' OR e.member_id = ? OR (e.scope = 'ilchon' AND EXISTS (
  SELECT 1 FROM minihome_ilchon i WHERE i.status = 'accepted'
    AND ((i.from_id = e.member_id AND i.to_id = ?) OR (i.to_id = e.member_id AND i.from_id = ?)))))`;
export const visibleArgs = (viewerId: string | null): InValue[] => [viewerId ?? '', viewerId ?? '', viewerId ?? ''];

// 글 번호 → 댓글 (오래된 것부터)
export async function repliesFor(postIds: string[], viewerId: string | null): Promise<Map<string, Reply[]>> {
  const map = new Map<string, Reply[]>();
  if (postIds.length === 0) return map;
  await initCommunityDb();
  const r = await getDb().execute({
    sql: `SELECT r.id, r.post_id, r.home_id, r.author_id, r.body, r.created_at, m.nickname
          FROM minihome_replies r JOIN members m ON m.id = r.author_id AND m.status = 'active'
          WHERE r.post_id IN (${postIds.map(() => '?').join(', ')}) ORDER BY r.created_at`,
    args: postIds,
  });
  const admin = isAdmin();
  for (const row of r.rows) {
    const key = String(row.post_id);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push({
      id: String(row.id),
      author: String(row.nickname),
      body: String(row.body),
      createdAt: String(row.created_at),
      canDelete: admin || row.author_id === viewerId || row.home_id === viewerId,
    });
  }
  return map;
}

export async function writeReply(member: Member, input: unknown): Promise<Done> {
  const b = (input ?? {}) as Record<string, unknown>;
  const postId = typeof b.postId === 'string' ? b.postId : '';
  const body = typeof b.body === 'string' ? b.body.replace(/\s+/g, ' ').trim() : '';
  if (!body) return fail('댓글을 적어 주세요.', 400);
  if ([...body].length > SOCIAL_LIMITS.reply) return fail(`댓글은 ${SOCIAL_LIMITS.reply}자까지 쓸 수 있어요.`, 400);

  await initCommunityDb();
  const db = getDb();
  const [guest, entry] = await db.batch(
    [
      // 비밀 방명록에는 쓴 사람과 집주인만
      { sql: "SELECT home_id FROM minihome_posts WHERE id = ? AND kind = 'guest' AND (secret = 0 OR author_id = ? OR home_id = ?)", args: [postId, member.id, member.id] },
      { sql: `SELECT e.member_id AS home_id FROM minihome_entries e WHERE e.id = ? AND ${VISIBLE}`, args: [postId, ...visibleArgs(member.id)] },
    ],
    'read',
  );
  const homeId = guest.rows[0]?.home_id ?? entry.rows[0]?.home_id;
  if (!homeId) return fail('없어졌거나 볼 수 없는 글이에요.', 404);

  const now = Date.now();
  const r = await db.execute({
    sql: `INSERT INTO minihome_replies (id, post_id, home_id, author_id, body, created_at)
          SELECT ?, ?, ?, ?, ?, ?
          WHERE NOT EXISTS (SELECT 1 FROM minihome_replies WHERE author_id = ? AND created_at > ?)
            AND (EXISTS (SELECT 1 FROM minihome_posts WHERE id = ?) OR EXISTS (SELECT 1 FROM minihome_entries WHERE id = ?))`,
    args: [randomUUID(), postId, homeId, member.id, body, new Date(now).toISOString(), member.id, new Date(now - REPLY_COOLDOWN).toISOString(), postId, postId],
  });
  return r.rowsAffected > 0 ? { ok: true } : fail('방금 댓글을 남겼어요. 몇 초 뒤에 다시 써 주세요.', 429);
}

// 쓴 사람, 집주인, 운영자만 지운다
export async function deleteReply(id: string, member: Member | null): Promise<Done> {
  await initCommunityDb();
  const me = member?.id ?? '';
  const r = await getDb().execute({
    sql: 'DELETE FROM minihome_replies WHERE id = ? AND (? = 1 OR author_id = ? OR home_id = ?)',
    args: [id, isAdmin() ? 1 : 0, me, me],
  });
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 지워졌거나 지울 수 없는 댓글이에요.', 404);
}
