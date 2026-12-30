import { CARETAKER_UNIT, MAX_UNIT, parseSettings, starterSettings, type Home, type HomeSettings } from '@/components/community/minihome/homes';
import { initCommunityDb } from './communityDb';
import { getDb } from './db';
import type { Member } from './members';

// 회기맨션의 회원 방. 회원 한 명에 방 하나이고, 이름은 늘 지금 별명으로 보여 준다

type Row = { member_id: string; unit: number; data: string; nickname: string };

function toHome(row: Row, viewerId: string | null): Home {
  let raw: unknown = null;
  try {
    raw = JSON.parse(row.data);
  } catch {
    // 읽을 수 없으면 아래에서 기본 방으로 보여 준다
  }
  const parsed = parseSettings(raw);
  return {
    unit: Number(row.unit),
    owner: row.nickname,
    mine: row.member_id === viewerId,
    settings: parsed.ok ? parsed.value : starterSettings(Number(row.unit), row.nickname),
  };
}

// 정지된 회원의 방은 보이지 않는다
export async function listHomes(viewerId: string | null): Promise<Home[]> {
  await initCommunityDb();
  const r = await getDb().execute(
    `SELECT h.member_id, h.unit, h.data, m.nickname FROM minihomes h
     JOIN members m ON m.id = h.member_id WHERE m.status = 'active' ORDER BY h.unit`,
  );
  return r.rows.map((row) => toHome(row as unknown as Row, viewerId));
}

export async function getMyHome(member: Member): Promise<Home | null> {
  await initCommunityDb();
  const r = await getDb().execute({ sql: 'SELECT member_id, unit, data FROM minihomes WHERE member_id = ?', args: [member.id] });
  return r.rows[0] ? toHome({ ...(r.rows[0] as unknown as Row), nickname: member.nickname }, member.id) : null;
}

type Result = { ok: true; home: Home } | { ok: false; error: string; status: number };

export async function moveIn(member: Member, unitInput: unknown, settings: HomeSettings): Promise<Result> {
  const unit = Number(unitInput);
  if (!Number.isInteger(unit) || unit <= CARETAKER_UNIT || unit > MAX_UNIT) return { ok: false, error: '없는 방이에요.', status: 400 };
  await initCommunityDb();
  const now = new Date().toISOString();
  // 같은 방을 동시에 고르거나 두 번 눌러도 한 번만 들어간다
  const r = await getDb().execute({
    sql: 'INSERT OR IGNORE INTO minihomes (member_id, unit, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
    args: [member.id, unit, JSON.stringify(settings), now, now],
  });
  if (r.rowsAffected === 0) {
    const own = await getDb().execute({ sql: 'SELECT 1 FROM minihomes WHERE member_id = ?', args: [member.id] });
    return own.rows.length > 0
      ? { ok: false, error: '이미 살고 있는 방이 있어요. 새로고침해 주세요.', status: 409 }
      : { ok: false, error: '방금 다른 사람이 입주한 방이에요. 다른 빈방을 골라 주세요.', status: 409 };
  }
  return { ok: true, home: { unit, owner: member.nickname, mine: true, settings } };
}

export async function redecorate(member: Member, settings: HomeSettings): Promise<Result> {
  await initCommunityDb();
  const r = await getDb().execute({
    sql: 'UPDATE minihomes SET data = ?, updated_at = ? WHERE member_id = ? RETURNING unit',
    args: [JSON.stringify(settings), new Date().toISOString(), member.id],
  });
  const row = r.rows[0];
  if (!row) return { ok: false, error: '아직 입주한 방이 없어요.', status: 404 };
  return { ok: true, home: { unit: Number(row.unit), owner: member.nickname, mine: true, settings } };
}

export async function moveOut(member: Member): Promise<void> {
  await initCommunityDb();
  // 방에 남은 글, 사진, 방문 기록도 함께 지운다. 일촌은 사람 사이의 일이라 남는다
  await getDb().batch(
    [
      { sql: 'DELETE FROM minihomes WHERE member_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_photos WHERE member_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_posts WHERE home_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_visits WHERE home_id = ?', args: [member.id] },
    ],
    'write',
  );
}
