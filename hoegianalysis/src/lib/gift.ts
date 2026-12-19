import { randomUUID } from 'crypto';
import { getDb } from './db';
import { initCommunityDb } from './communityDb';

// 선물 터치 게임: 한 라운드에 주는 사람 1명, 받을 수 있는 사람들이 폰을 터치해서 가장 많이 누른 사람이 선물을 받는다.
// 이미 받은 사람은 다음 라운드부터 받는 줄에서 빠진다. 시간이 되면 첫 조회 때 결과를 확정한다(서버 타이머 없음)

export class GiftError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export const COUNTDOWN_MS = 3500;
export const ROUND_MS = 15000;
const MAX_TAPS_PER_CALL = 40;

type Row = Record<string, unknown>;
const num = (v: unknown) => Number(v ?? 0);

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const newCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');

const cleanName = (v: unknown) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, 12);

async function db() {
  await initCommunityDb();
  return getDb();
}

export async function createRoom() {
  const d = await db();
  const hostKey = randomUUID();
  for (let i = 0; i < 8; i++) {
    const code = newCode();
    const taken = await d.execute({ sql: 'SELECT 1 FROM gift_rooms WHERE code = ?', args: [code] });
    if (taken.rows.length) continue;
    await d.execute({
      sql: "INSERT INTO gift_rooms (code, host_key, status, created_at) VALUES (?, ?, 'lobby', ?)",
      args: [code, hostKey, Date.now()],
    });
    return { code, hostKey };
  }
  throw new GiftError('방을 만들지 못했어요. 다시 시도해 주세요.', 500);
}

async function getRoom(code: string): Promise<Row> {
  const d = await db();
  const r = await d.execute({ sql: 'SELECT * FROM gift_rooms WHERE code = ?', args: [code.toUpperCase()] });
  if (!r.rows[0]) throw new GiftError('없는 방이에요. 코드를 다시 확인해 주세요.', 404);
  return r.rows[0] as unknown as Row;
}

async function getPlayers(code: string): Promise<Row[]> {
  const d = await db();
  const r = await d.execute({ sql: 'SELECT * FROM gift_players WHERE room_code = ? ORDER BY joined_at, id', args: [code] });
  return r.rows as unknown as Row[];
}

// 이번 라운드에 받을 수 있는 사람: 아직 못 받았고, 주는 사람이 아니고, 라운드 시작 전에 체크인한 사람
const isCandidate = (p: Row, room: Row) =>
  num(p.got_round) === 0 && p.id !== room.giver_id && num(p.joined_at) <= num(room.start_at);

// 시간이 지났으면 결과를 확정한다. 동시에 여러 번 불려도 한 번만 반영된다
async function settle(code: string) {
  const room = await getRoom(code);
  if (room.status !== 'running' || Date.now() < num(room.ends_at)) return;
  const players = await getPlayers(code);
  const cands = players.filter((p) => isCandidate(p, room));
  let winner: Row | null = null;
  if (cands.length) {
    const top = Math.max(...cands.map((p) => num(p.taps)));
    const tied = cands.filter((p) => num(p.taps) === top);
    winner = tied[Math.floor(Math.random() * tied.length)];
  }
  const d = await db();
  const claim = await d.execute({
    sql: "UPDATE gift_rooms SET status = 'result', winner_id = ? WHERE code = ? AND status = 'running' AND round_no = ?",
    args: [winner ? String(winner.id) : null, code, num(room.round_no)],
  });
  if (!claim.rowsAffected) return;
  if (winner) {
    await d.execute({ sql: 'UPDATE gift_players SET got_round = ? WHERE id = ?', args: [num(room.round_no), String(winner.id)] });
  }
  if (room.giver_id) {
    await d.execute({ sql: 'UPDATE gift_players SET gave_round = ? WHERE id = ?', args: [num(room.round_no), String(room.giver_id)] });
  }
}

export async function getState(code: string, deviceId?: string) {
  code = code.toUpperCase();
  await settle(code);
  const room = await getRoom(code);
  const players = await getPlayers(code);
  const running = room.status === 'running';
  return {
    serverNow: Date.now(),
    code,
    status: String(room.status),
    roundNo: num(room.round_no),
    giverId: (room.giver_id as string | null) ?? null,
    winnerId: (room.winner_id as string | null) ?? null,
    startAt: num(room.start_at),
    endsAt: num(room.ends_at),
    me: deviceId ? ((players.find((p) => p.device_id === deviceId)?.id as string | undefined) ?? null) : null,
    players: players.map((p) => ({
      id: String(p.id),
      name: String(p.name),
      taps: num(p.taps),
      got: num(p.got_round) > 0,
      gave: num(p.gave_round) > 0,
      gotRound: num(p.got_round),
      gaveRound: num(p.gave_round),
      // 이번 라운드 줄에 서 있는 사람 (진행 중/결과 단계일 때만 의미 있다)
      inLine: room.status === 'lobby' ? num(p.got_round) === 0 : isCandidate(p, room) || (!running && p.id === room.winner_id),
    })),
  };
}

export async function join(code: string, nameRaw: unknown, deviceId: unknown) {
  code = code.toUpperCase();
  const name = cleanName(nameRaw);
  const dev = String(deviceId ?? '').slice(0, 64);
  if (!name) throw new GiftError('이름을 입력해 주세요.');
  if (!dev) throw new GiftError('기기 정보를 읽지 못했어요. 새로고침 해 주세요.');
  await getRoom(code);
  const d = await db();
  const players = await getPlayers(code);
  const same = players.find((p) => p.name === name);
  const mine = players.find((p) => p.device_id === dev);
  if (same && mine && same.id !== mine.id) throw new GiftError('이미 체크인된 이름이에요. 다른 이름으로 해 주세요.', 409);
  if (same) {
    // 같은 이름으로 다시 들어오면 그 사람으로 이어받는다 (폰을 바꿨거나 새로고침한 경우)
    await d.execute({ sql: 'UPDATE gift_players SET device_id = ? WHERE id = ?', args: [dev, String(same.id)] });
    return { playerId: String(same.id) };
  }
  if (mine) {
    await d.execute({ sql: 'UPDATE gift_players SET name = ? WHERE id = ?', args: [name, String(mine.id)] });
    return { playerId: String(mine.id) };
  }
  if (players.length >= 60) throw new GiftError('자리가 다 찼어요.', 409);
  const id = randomUUID();
  await d.execute({
    sql: 'INSERT INTO gift_players (id, room_code, name, device_id, joined_at) VALUES (?, ?, ?, ?, ?)',
    args: [id, code, name, dev, Date.now()],
  });
  return { playerId: id };
}

export async function tap(code: string, deviceId: unknown, nRaw: unknown) {
  code = code.toUpperCase();
  const n = Math.max(0, Math.min(MAX_TAPS_PER_CALL, Math.floor(Number(nRaw) || 0)));
  if (!n) return { ok: true };
  const room = await getRoom(code);
  const now = Date.now();
  if (room.status !== 'running' || now < num(room.start_at) - 200 || now > num(room.ends_at) + 600) return { ok: true };
  const d = await db();
  // 받을 수 있는 사람만 점수가 오른다 (주는 사람·이미 받은 사람의 터치는 무시)
  await d.execute({
    sql: `UPDATE gift_players SET taps = taps + ?
          WHERE room_code = ? AND device_id = ? AND got_round = 0 AND id != ? AND joined_at <= ?`,
    args: [n, code, String(deviceId ?? ''), String(room.giver_id ?? ''), num(room.start_at)],
  });
  return { ok: true };
}

export async function control(code: string, hostKey: unknown, body: Record<string, unknown>) {
  code = code.toUpperCase();
  const room = await getRoom(code);
  if (!hostKey || hostKey !== room.host_key) throw new GiftError('진행자만 할 수 있어요.', 403);
  const d = await db();
  const action = String(body.action ?? '');

  if (action === 'start') {
    await settle(code);
    const cur = await getRoom(code);
    if (cur.status === 'running') throw new GiftError('라운드가 진행 중이에요.');
    const players = await getPlayers(code);
    if (players.length < 2) throw new GiftError('두 명 이상 체크인해야 해요.');
    // 주는 사람: 아직 안 줬고, 받을 사람이 자기 말고 남아 있는 사람 중에서 무작위
    const notReceived = players.filter((p) => num(p.got_round) === 0);
    const givers = players.filter((p) => num(p.gave_round) === 0 && notReceived.some((q) => q.id !== p.id));
    if (!givers.length) {
      await d.execute({ sql: "UPDATE gift_rooms SET status = 'done', giver_id = NULL, winner_id = NULL WHERE code = ?", args: [code] });
      return { ok: true };
    }
    const giver = givers[Math.floor(Math.random() * givers.length)];
    const now = Date.now();
    await d.execute({ sql: 'UPDATE gift_players SET taps = 0 WHERE room_code = ?', args: [code] });
    await d.execute({
      sql: "UPDATE gift_rooms SET status = 'running', round_no = round_no + 1, giver_id = ?, winner_id = NULL, start_at = ?, ends_at = ? WHERE code = ?",
      args: [String(giver.id), now + COUNTDOWN_MS, now + COUNTDOWN_MS + ROUND_MS, code],
    });
    return { ok: true };
  }

  if (action === 'reset') {
    await d.execute({ sql: 'UPDATE gift_players SET taps = 0, gave_round = 0, got_round = 0 WHERE room_code = ?', args: [code] });
    await d.execute({
      sql: "UPDATE gift_rooms SET status = 'lobby', round_no = 0, giver_id = NULL, winner_id = NULL, start_at = 0, ends_at = 0 WHERE code = ?",
      args: [code],
    });
    return { ok: true };
  }

  if (action === 'kick') {
    if (room.status === 'running') throw new GiftError('라운드가 끝난 뒤에 내보낼 수 있어요.');
    await d.execute({ sql: 'DELETE FROM gift_players WHERE id = ? AND room_code = ?', args: [String(body.playerId ?? ''), code] });
    return { ok: true };
  }

  throw new GiftError('알 수 없는 동작이에요.');
}
