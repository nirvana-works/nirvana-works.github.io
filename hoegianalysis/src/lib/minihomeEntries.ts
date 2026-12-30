import { randomUUID } from 'crypto';
import { ENTRY_LIMITS, ENTRY_SCOPES, WEATHERS, type Entry, type EntryKind, type EntryPage, type EntryScope } from '@/components/community/minihome/social';
import { isAdmin } from './adminAuth';
import { initCommunityDb } from './communityDb';
import { getDb } from './db';
import type { Member } from './members';
import { repliesFor, VISIBLE, visibleArgs } from './minihomeReplies';
import { clean, homeIdOf, today } from './minihomeSocial';

// 미니홈피 일기장과 게시판. 글은 집주인만 쓰고, 공개 범위에 든 사람이 읽고 댓글을 단다

type Fail = { ok: false; error: string; status: number };
type Done = { ok: true } | Fail;
const fail = (error: string, status: number): Fail => ({ ok: false, error, status });

const WRITE_COOLDOWN = 3_000;
const isKind = (v: unknown): v is EntryKind => v === 'diary' || v === 'board';

export async function listEntries(unit: unknown, viewer: Member | null, kind: unknown, pageInput: unknown): Promise<EntryPage | null> {
  const homeId = await homeIdOf(unit);
  if (!homeId || !isKind(kind)) return null;
  await initCommunityDb();
  const db = getDb();
  const where = `e.member_id = ? AND e.kind = ? AND ${VISIBLE}`;
  const args = [homeId, kind, ...visibleArgs(viewer?.id ?? null)];
  const count = await db.execute({ sql: `SELECT COUNT(*) AS n FROM minihome_entries e WHERE ${where}`, args });
  const total = Number(count.rows[0].n);
  const size = ENTRY_LIMITS.perPage[kind];
  const pages = Math.max(1, Math.ceil(total / size));
  const asked = Math.floor(Number(pageInput));
  const page = asked >= 1 ? Math.min(asked, pages) : 1; // 마지막 글을 지워 쪽이 줄어도 빈 쪽이 나오지 않게
  const r = await db.execute({
    sql: `SELECT e.id, e.title, e.body, e.weather, e.scope, e.day, e.created_at FROM minihome_entries e WHERE ${where}
          ORDER BY ${kind === 'diary' ? 'e.day DESC, ' : ''}e.created_at DESC LIMIT ? OFFSET ?`,
    args: [...args, size, (page - 1) * size],
  });
  const replies = await repliesFor(r.rows.map((row) => String(row.id)), viewer?.id ?? null);
  const entries: Entry[] = r.rows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    body: String(row.body),
    weather: String(row.weather),
    scope: row.scope as EntryScope,
    day: String(row.day),
    createdAt: String(row.created_at),
    canDelete: viewer?.id === homeId || isAdmin(),
    replies: replies.get(String(row.id)) ?? [],
  }));
  return { entries, page, pages, total };
}

type Fields = { title: string; body: string; weather: string; scope: EntryScope; day: string };

function read(kind: EntryKind, input: unknown): { ok: true; fields: Fields } | Fail {
  const b = (input ?? {}) as Record<string, unknown>;
  const body = clean(b.body, true);
  if (!body) return fail('내용을 적어 주세요.', 400);
  if ([...body].length > ENTRY_LIMITS.body) return fail(`내용은 ${ENTRY_LIMITS.body.toLocaleString('ko-KR')}자까지 쓸 수 있어요.`, 400);
  const scope = ENTRY_SCOPES.find((s) => s.id === b.scope)?.id;
  if (!scope) return fail('누구에게 보일지 골라 주세요.', 400);
  if (kind === 'board') {
    const title = clean(b.title);
    if (!title) return fail('제목을 적어 주세요.', 400);
    if ([...title].length > ENTRY_LIMITS.title) return fail(`제목은 ${ENTRY_LIMITS.title}자까지 쓸 수 있어요.`, 400);
    return { ok: true, fields: { title, body, weather: '', scope, day: today() } };
  }
  const weather = WEATHERS.find((w) => w === b.weather) ?? '';
  const day = typeof b.day === 'string' ? b.day : '';
  const real = /^(19|20)\d\d-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day)) && new Date(day).toISOString().startsWith(day);
  if (!real) return fail('날짜를 다시 골라 주세요.', 400);
  if (day > today()) return fail('아직 오지 않은 날의 일기는 쓸 수 없어요.', 400);
  return { ok: true, fields: { title: '', body, weather, scope, day } };
}

export async function writeEntry(member: Member, input: unknown): Promise<Done> {
  const kind = (input as { kind?: unknown } | null)?.kind;
  if (!isKind(kind)) return fail('어디에 쓸 글인지 알 수 없어요.', 400);
  const parsed = read(kind, input);
  if (!parsed.ok) return parsed;
  const f = parsed.fields;
  await initCommunityDb();
  const db = getDb();
  const now = Date.now();
  const r = await db.execute({
    sql: `INSERT INTO minihome_entries (id, member_id, kind, title, body, weather, scope, day, created_at)
          SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?
          WHERE EXISTS (SELECT 1 FROM minihomes WHERE member_id = ?)
            AND (SELECT COUNT(*) FROM minihome_entries WHERE member_id = ?) < ?
            AND NOT EXISTS (SELECT 1 FROM minihome_entries WHERE member_id = ? AND created_at > ?)`,
    args: [
      randomUUID(), member.id, kind, f.title, f.body, f.weather, f.scope, f.day, new Date(now).toISOString(),
      member.id, member.id, ENTRY_LIMITS.perMember, member.id, new Date(now - WRITE_COOLDOWN).toISOString(),
    ],
  });
  if (r.rowsAffected > 0) return { ok: true };
  const why = await db.execute({
    sql: 'SELECT (SELECT COUNT(*) FROM minihomes WHERE member_id = ?) AS homes, (SELECT COUNT(*) FROM minihome_entries WHERE member_id = ?) AS entries',
    args: [member.id, member.id],
  });
  if (Number(why.rows[0].homes) === 0) return fail('먼저 미니홈피를 만들어 주세요.', 403);
  if (Number(why.rows[0].entries) >= ENTRY_LIMITS.perMember) return fail('글이 가득 찼어요. 지난 글을 지우고 써 주세요.', 409);
  return fail('방금 글을 올렸어요. 몇 초 뒤에 다시 써 주세요.', 429);
}

export async function editEntry(id: string, member: Member, input: unknown): Promise<Done> {
  await initCommunityDb();
  const db = getDb();
  const old = await db.execute({ sql: 'SELECT kind, day FROM minihome_entries WHERE id = ? AND member_id = ?', args: [id, member.id] });
  const kind = old.rows[0]?.kind;
  if (!isKind(kind)) return fail('내가 쓴 글만 고칠 수 있어요.', 404);
  const parsed = read(kind, input);
  if (!parsed.ok) return parsed;
  const f = parsed.fields;
  await db.execute({
    sql: 'UPDATE minihome_entries SET title = ?, body = ?, weather = ?, scope = ?, day = ? WHERE id = ? AND member_id = ?',
    args: [f.title, f.body, f.weather, f.scope, kind === 'diary' ? f.day : old.rows[0].day, id, member.id],
  });
  return { ok: true };
}

// 집주인과 운영자만. 댓글도 함께 지운다
export async function deleteEntry(id: string, member: Member | null): Promise<Done> {
  await initCommunityDb();
  const [r] = await getDb().batch(
    [
      { sql: 'DELETE FROM minihome_entries WHERE id = ? AND (? = 1 OR member_id = ?)', args: [id, isAdmin() ? 1 : 0, member?.id ?? ''] },
      { sql: 'DELETE FROM minihome_replies WHERE post_id = ? AND NOT EXISTS (SELECT 1 FROM minihome_entries WHERE id = ?)', args: [id, id] },
    ],
    'write',
  );
  return r.rowsAffected > 0 ? { ok: true } : fail('이미 지워졌거나 지울 수 없는 글이에요.', 404);
}
