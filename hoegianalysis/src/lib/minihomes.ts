import { CARETAKER_UNIT, parseSettings, starterSettings, type Home, type HomeSettings } from '@/components/community/minihome/homes';
import { initCommunityDb } from './communityDb';
import { getDb } from './db';
import type { Member } from './members';

// 회원 미니홈피. 회원 한 명에 하나이고, 이름은 늘 지금 별명으로 보여 준다

type Row = { member_id: string; unit: number; data: string; nickname: string; face: string | null };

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
    face: row.face,
    settings: parsed.ok ? parsed.value : starterSettings(Number(row.unit), row.nickname),
  };
}

// 정지된 회원의 방은 보이지 않는다
export async function listHomes(viewerId: string | null): Promise<Home[]> {
  await initCommunityDb();
  const r = await getDb().execute(
    `SELECT h.member_id, h.unit, h.data, m.nickname, f.id AS face FROM minihomes h
     JOIN members m ON m.id = h.member_id LEFT JOIN minihome_faces f ON f.member_id = h.member_id WHERE m.status = 'active' ORDER BY h.unit`,
  );
  return r.rows.map((row) => toHome(row as unknown as Row, viewerId));
}

export async function getMyHome(member: Member): Promise<Home | null> {
  await initCommunityDb();
  const r = await getDb().execute({ sql: 'SELECT h.member_id, h.unit, h.data, f.id AS face FROM minihomes h LEFT JOIN minihome_faces f ON f.member_id = h.member_id WHERE h.member_id = ?', args: [member.id] });
  return r.rows[0] ? toHome({ ...(r.rows[0] as unknown as Row), nickname: member.nickname }, member.id) : null;
}

type Result = { ok: true; home: Home } | { ok: false; error: string; status: number };

export async function moveIn(member: Member, settings: HomeSettings): Promise<Result> {
  await initCommunityDb();
  const now = new Date().toISOString();
  // 비어 있는 가장 앞 번호를 준다. 동시에 만들면 번호가 겹쳐 안 들어가니 다시 고른다
  for (let i = 0; i < 5; i++) {
    const own = await getMyHome(member);
    if (own) return { ok: false, error: '이미 미니홈피가 있어요. 새로고침해 주세요.', status: 409 };
    const used = new Set((await getDb().execute('SELECT unit FROM minihomes')).rows.map((r) => Number(r.unit)));
    let unit = CARETAKER_UNIT + 1;
    while (used.has(unit)) unit++;
    const r = await getDb().execute({
      sql: 'INSERT OR IGNORE INTO minihomes (member_id, unit, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      args: [member.id, unit, JSON.stringify(settings), now, now],
    });
    if (r.rowsAffected > 0) return { ok: true, home: { unit, owner: member.nickname, mine: true, settings } };
  }
  return { ok: false, error: '지금 만드는 사람이 많아요. 잠시 뒤 다시 해 주세요.', status: 409 };
}

export async function redecorate(member: Member, settings: HomeSettings): Promise<Result> {
  await initCommunityDb();
  const r = await getDb().execute({
    sql: 'UPDATE minihomes SET data = ?, updated_at = ? WHERE member_id = ?',
    args: [JSON.stringify(settings), new Date().toISOString(), member.id],
  });
  const home = r.rowsAffected > 0 ? await getMyHome(member) : null;
  return home ? { ok: true, home } : { ok: false, error: '아직 미니홈피가 없어요.', status: 404 };
}

export async function moveOut(member: Member): Promise<void> {
  await initCommunityDb();
  // 방에 남은 글, 사진, 방문 기록도 함께 지운다. 일촌은 사람 사이의 일이라 남는다
  await getDb().batch(
    [
      { sql: 'DELETE FROM minihomes WHERE member_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_scraps WHERE member_id = ? OR photo_id IN (SELECT id FROM minihome_photos WHERE member_id = ?)', args: [member.id, member.id] },
      { sql: 'DELETE FROM minihome_photos WHERE member_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_faces WHERE member_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_replies WHERE home_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_entries WHERE member_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_posts WHERE home_id = ?', args: [member.id] },
      { sql: 'DELETE FROM minihome_visits WHERE home_id = ?', args: [member.id] },
    ],
    'write',
  );
}
