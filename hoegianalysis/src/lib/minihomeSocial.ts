import { randomUUID } from 'crypto';
import { CARETAKER_UNIT } from '@/components/community/minihome/homes';
import { SOCIAL_LIMITS, type HomeSocial, type IlchonRequest, type Post, type PostKind, type Relation } from '@/components/community/minihome/social';
import { isAdmin } from './adminAuth';
import { initCommunityDb } from './communityDb';
import { getDb } from './db';
import { getMember, type Member } from './members';
import { listPhotos } from './minihomePhotos';
import { repliesFor, VISIBLE, visibleArgs } from './minihomeReplies';

// 미니홈피에서 서로 노는 기능: 방문자 수, 일촌, 일촌평, 방명록

const CARETAKER_ID = 'caretaker';
const POST_COOLDOWN = 5_000;
const LIST_LIMIT = 100;

type Fail = { ok: false; error: string; status: number };
type Done = { ok: true } | Fail;
const fail = (error: string, status: number): Fail => ({ ok: false, error, status });

export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const pairOf = (a: string, b: string) => [a, b].sort().join(':');

// 글자 수를 세기 전에 다듬는다. 방명록만 줄바꿈을 살린다
export function clean(v: unknown, multiline = false): string {
  if (typeof v !== 'string') return '';
  return multiline ? v.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim() : v.replace(/\s+/g, ' ').trim();
}

// 화면(MembersOnly)과 같은 기준: 회원, 운영자, 로컬 개발 서버
export async function getViewer(): Promise<{ allowed: boolean; member: Member | null }> {
  const member = await getMember();
  return { allowed: !!member || isAdmin() || process.env.NODE_ENV === 'development', member };
}

// 집 번호 → 집주인. 없는 집이거나 정지된 회원이면 null
export async function homeIdOf(unitInput: unknown): Promise<string | null> {
  const unit = Number(unitInput);
  if (!Number.isInteger(unit)) return null;
  if (unit === CARETAKER_UNIT) return CARETAKER_ID;
  await initCommunityDb();
  const r = await getDb().execute({
    sql: "SELECT h.member_id FROM minihomes h JOIN members m ON m.id = h.member_id WHERE h.unit = ? AND m.status = 'active'",
    args: [unit],
  });
  return r.rows[0] ? String(r.rows[0].member_id) : null;
}

export async function recordVisit(unit: unknown, member: Member | null): Promise<void> {
  const homeId = await homeIdOf(unit);
  if (!homeId || !member || member.id === homeId) return; // 자기 집은 세지 않는다
  await initCommunityDb();
  await getDb().execute({
    sql: 'INSERT OR IGNORE INTO minihome_visits (home_id, visitor_id, day) VALUES (?, ?, ?)',
    args: [homeId, member.id, today()],
  });
}

type IlchonRow = { id: string; from_id: string; to_id: string; from_title: string; to_title: string; status: string; nickname: string; unit: number | null };

export async function getSocial(unit: unknown, member: Member | null): Promise<HomeSocial | null> {
  const homeId = await homeIdOf(unit);
  if (!homeId) return null;
  await initCommunityDb();
  const db = getDb();
  const postSql = `SELECT p.id, p.author_id, p.body, p.secret, p.created_at, m.nickname
    FROM minihome_posts p JOIN members m ON m.id = p.author_id
    WHERE p.home_id = ? AND p.kind = ? AND m.status = 'active' ORDER BY p.created_at DESC LIMIT ${LIST_LIMIT}`;
  const [counts, comments, guests, ties, entries] = await db.batch(
    [
      { sql: 'SELECT COUNT(*) AS total, COALESCE(SUM(day = ?), 0) AS today FROM minihome_visits WHERE home_id = ?', args: [today(), homeId] },
      { sql: postSql, args: [homeId, 'comment'] },
      { sql: postSql, args: [homeId, 'guest'] },
      {
        // 집주인이 낀 일촌과 신청 전부. nickname·unit은 상대 쪽
        sql: `SELECT i.id, i.from_id, i.to_id, i.from_title, i.to_title, i.status, m.nickname, h.unit
              FROM minihome_ilchon i
              JOIN members m ON m.id = CASE WHEN i.from_id = ? THEN i.to_id ELSE i.from_id END
              LEFT JOIN minihomes h ON h.member_id = m.id
              WHERE (i.from_id = ? OR i.to_id = ?) AND m.status = 'active' ORDER BY i.created_at`,
        args: [homeId, homeId, homeId],
      },
      // 볼 수 있는 일기와 게시글 수
      { sql: `SELECT e.kind, COUNT(*) AS n FROM minihome_entries e WHERE e.member_id = ? AND ${VISIBLE} GROUP BY e.kind`, args: [homeId, ...visibleArgs(member?.id ?? null)] },
    ],
    'read',
  );

  const photos = homeId === CARETAKER_ID ? [] : await listPhotos(homeId, member?.id ?? null);
  const rows = ties.rows as unknown as IlchonRow[];
  // 집주인의 일촌인 회원 번호 → 그 사람의 일촌명
  const titles = new Map<string, string>();
  const ilchons: HomeSocial['ilchons'] = [];
  for (const r of rows) {
    if (r.status !== 'accepted') continue;
    const otherIsFrom = r.from_id !== homeId;
    const title = otherIsFrom ? r.from_title : r.to_title;
    titles.set(otherIsFrom ? r.from_id : r.to_id, title);
    ilchons.push({ nickname: r.nickname, title, unit: r.unit === null ? null : Number(r.unit) });
  }

  const isOwner = member?.id === homeId;
  const admin = isAdmin();
  let relation: Relation = { state: 'none' };
  if (!member || homeId === CARETAKER_ID) relation = { state: 'unavailable' };
  else if (isOwner) relation = { state: 'self' };
  else {
    const r = rows.find((x) => x.from_id === member.id || x.to_id === member.id);
    if (r) {
      const sentByMe = r.from_id === member.id;
      relation = {
        state: r.status === 'accepted' ? 'ilchon' : sentByMe ? 'sent' : 'received',
        id: r.id,
        mine: sentByMe ? r.from_title : r.to_title,
        theirs: sentByMe ? r.to_title : r.from_title,
      };
    }
  }

  const replies = await repliesFor(guests.rows.map((r) => String(r.id)), member?.id ?? null);
  const entryCount = (kind: string) => Number(entries.rows.find((r) => r.kind === kind)?.n ?? 0);

  const toPost = (row: Record<string, unknown>): Post => {
    const authorId = String(row.author_id);
    const secret = Number(row.secret) === 1;
    const isAuthor = member?.id === authorId;
    const hidden = secret && !isAuthor && !isOwner;
    return {
      id: String(row.id),
      author: String(row.nickname),
      authorTitle: titles.get(authorId) ?? null,
      // 비밀글 내용과 댓글은 쓴 사람과 집주인에게만 보낸다
      body: hidden ? null : String(row.body),
      replies: hidden ? [] : (replies.get(String(row.id)) ?? []),
      secret,
      createdAt: String(row.created_at),
      canDelete: isAuthor || isOwner || admin,
    };
  };

  return {
    today: Number(counts.rows[0].today),
    total: Number(counts.rows[0].total),
    comments: comments.rows.map((r) => toPost(r as unknown as Record<string, unknown>)),
    guestbook: guests.rows.map((r) => toPost(r as unknown as Record<string, unknown>)),
    photos,
    entries: { diary: entryCount('diary'), board: entryCount('board') },
    ilchons,
    relation,
    canWrite: member !== null,
    canComment: member !== null && (homeId === CARETAKER_ID || relation.state === 'ilchon'),
  };
}

// ---------- 일촌평·방명록 ----------

export async function writePost(unit: unknown, member: Member, input: unknown): Promise<Done> {
  const b = (input ?? {}) as Record<string, unknown>;
  if (b.kind !== 'comment' && b.kind !== 'guest') return fail('어디에 쓸 글인지 알 수 없어요.', 400);
  const kind: PostKind = b.kind;
  const body = clean(b.body, kind === 'guest');
  if (!body) return fail('내용을 적어 주세요.', 400);
  if ([...body].length > SOCIAL_LIMITS[kind]) return fail(`${SOCIAL_LIMITS[kind]}자까지 쓸 수 있어요.`, 400);

  const homeId = await homeIdOf(unit);
  if (!homeId) return fail('없어진 미니홈피예요.', 404);
  const db = getDb();
  await initCommunityDb();
  if (kind === 'comment' && homeId !== CARETAKER_ID) {
    const tie = await db.execute({
      sql: "SELECT 1 FROM minihome_ilchon WHERE pair = ? AND status = 'accepted'",
      args: [pairOf(homeId, member.id)],
    });
    if (tie.rows.length === 0) return fail('일촌평은 일촌만 쓸 수 있어요.', 403);
  }

  // 연달아 눌러 도배되지 않게, 바로 앞 글과 간격이 있을 때만 넣는다
  const now = Date.now();
  const r = await db.execute({
    sql: `INSERT INTO minihome_posts (id, home_id, author_id, kind, body, secret, created_at)
          SELECT ?, ?, ?, ?, ?, ?, ?
          WHERE NOT EXISTS (SELECT 1 FROM minihome_posts WHERE author_id = ? AND created_at > ?)`,
    args: [
      randomUUID(), homeId, member.id, kind, body, kind === 'guest' && b.secret === true ? 1 : 0, new Date(now).toISOString(),
      member.id, new Date(now - POST_COOLDOWN).toISOString(),
    ],
  });
  return r.rowsAffected > 0 ? { ok: true } : fail('방금 글을 남겼어요. 몇 초 뒤에 다시 써 주세요.', 429);
}

// 쓴 사람, 집주인, 운영자만 지운다
export async function deletePost(id: string, member: Member | null): Promise<Done> {
  await initCommunityDb();
  const me = member?.id ?? '';
  const [r] = await getDb().batch(
    [
      { sql: 'DELETE FROM minihome_posts WHERE id = ? AND (? = 1 OR author_id = ? OR home_id = ?)', args: [id, isAdmin() ? 1 : 0, me, me] },
      { sql: 'DELETE FROM minihome_replies WHERE post_id = ? AND NOT EXISTS (SELECT 1 FROM minihome_posts WHERE id = ?)', args: [id, id] },
    ],
    'write',
  );
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 지워졌거나 지울 수 없는 글이에요.', 404);
}

// ---------- 일촌 ----------

export async function listRequests(member: Member): Promise<IlchonRequest[]> {
  await initCommunityDb();
  const r = await getDb().execute({
    sql: `SELECT i.id, i.from_title, i.to_title, m.nickname FROM minihome_ilchon i JOIN members m ON m.id = i.from_id
          WHERE i.to_id = ? AND i.status = 'pending' AND m.status = 'active' ORDER BY i.created_at`,
    args: [member.id],
  });
  return r.rows.map((row) => ({
    id: String(row.id),
    nickname: String(row.nickname),
    mine: String(row.to_title),
    theirs: String(row.from_title),
  }));
}

export async function requestIlchon(member: Member, input: unknown): Promise<Done> {
  const b = (input ?? {}) as Record<string, unknown>;
  const mine = clean(b.mine);
  const theirs = clean(b.theirs);
  if (!mine || !theirs) return fail('일촌명을 둘 다 적어 주세요.', 400);
  if ([...mine].length > SOCIAL_LIMITS.title || [...theirs].length > SOCIAL_LIMITS.title) return fail(`일촌명은 ${SOCIAL_LIMITS.title}자까지예요.`, 400);
  const homeId = await homeIdOf(b.unit);
  if (!homeId || homeId === CARETAKER_ID) return fail('일촌을 신청할 수 없는 집이에요.', 404);
  if (homeId === member.id) return fail('나와는 일촌을 맺을 수 없어요.', 400);
  await initCommunityDb();
  const r = await getDb().execute({
    sql: `INSERT OR IGNORE INTO minihome_ilchon (id, pair, from_id, to_id, from_title, to_title, status, created_at)
          VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
    args: [randomUUID(), pairOf(member.id, homeId), member.id, homeId, mine, theirs, new Date().toISOString()],
  });
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 일촌이거나 신청이 오간 사이예요. 창을 닫았다가 다시 열어 주세요.', 409);
}

// 신청을 받은 사람만 수락할 수 있다
export async function acceptIlchon(id: string, member: Member): Promise<Done> {
  await initCommunityDb();
  const r = await getDb().execute({
    sql: "UPDATE minihome_ilchon SET status = 'accepted' WHERE id = ? AND to_id = ? AND status = 'pending'",
    args: [id, member.id],
  });
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 처리됐거나 취소된 신청이에요.', 404);
}

// 거절, 신청 취소, 일촌 끊기. 둘 중 누구나 할 수 있다
export async function removeIlchon(id: string, member: Member): Promise<Done> {
  await initCommunityDb();
  const r = await getDb().execute({
    sql: 'DELETE FROM minihome_ilchon WHERE id = ? AND (from_id = ? OR to_id = ?)',
    args: [id, member.id, member.id],
  });
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 처리된 일촌이에요.', 404);
}
