import { getDb } from './db';
import { SEEDS } from './scheduleSeed';

// Hoegilab 커뮤니티용 테이블. 기존 출석·정산 테이블은 건드리지 않고 새 테이블만 추가한다
let initPromise: Promise<void> | null = null;

// 스키마(테이블·컬럼)를 바꿀 때마다 이 값을 바꿔 주세요. 같은 값이 이미 기록돼 있으면 서버가 새로 켜질 때
// 수십 번의 테이블 확인을 건너뛰고 한 번만 확인한다 (원격 DB가 느릴 때 첫 방문이 오류 나던 문제를 줄이기 위해)
const SCHEMA_VERSION = '2026-12-30-minihome-diary';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function initCommunityDb(): Promise<void> {
  initPromise ??= ensureSchema().catch((err) => {
    initPromise = null; // 실패하면 다음 요청에서 재시도
    throw err;
  });
  return initPromise;
}

async function ensureSchema(): Promise<void> {
  const db = getDb();
  try {
    const r = await db.execute({ sql: "SELECT value FROM community_meta WHERE key = 'schema_version'", args: [] });
    if (r.rows[0]?.value === SCHEMA_VERSION) return; // 이미 이 버전으로 만들어져 있다
  } catch {
    // community_meta 가 아직 없으면 처음이니 아래에서 전부 만든다
  }
  // 첫 방문 때 일시적으로 실패해도 오류 화면이 뜨지 않도록 몇 번 더 시도한다
  let last: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      await runInit();
      await db.execute({
        sql: "INSERT INTO community_meta (key, value) VALUES ('schema_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        args: [SCHEMA_VERSION],
      });
      return;
    } catch (err) {
      last = err;
      await sleep(400 * (i + 1));
    }
  }
  throw last;
}

async function runInit(): Promise<void> {
  const db = getDb();
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS school_events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      place TEXT,
      memo TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_school_events_start ON school_events(start_date);

    CREATE TABLE IF NOT EXISTS wall_posts (
      id TEXT PRIMARY KEY,
      nickname TEXT NOT NULL,
      content TEXT NOT NULL,
      device_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      is_hidden INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_wall_posts_created ON wall_posts(created_at);
    CREATE INDEX IF NOT EXISTS idx_wall_posts_device ON wall_posts(device_id, created_at);

    -- 멤버 생일: 해마다 반복되니 연도 없이 월·일만
    CREATE TABLE IF NOT EXISTS member_birthdays (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      month INTEGER NOT NULL,
      day INTEGER NOT NULL,
      device_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_member_birthdays_md ON member_birthdays(month, day);

    -- 회기분석 수강신청: 행사 하나에 이름 하나. 같은 이름은 한 번만
    CREATE TABLE IF NOT EXISTS event_enrollments (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      name TEXT NOT NULL,
      device_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_event_enrollments_event ON event_enrollments(event_id, created_at);

    -- 개설과목 수강 예정: 과목 하나(course_key)에 이름 하나. 같은 이름은 과목마다 한 번만
    CREATE TABLE IF NOT EXISTS course_plans (
      id TEXT PRIMARY KEY,
      course_key TEXT NOT NULL,
      name TEXT NOT NULL,
      device_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_course_plans_course ON course_plans(course_key, created_at);

    -- 개설과목 댓글: 과목 하나(course_key)에 들은 사람들의 한마디
    CREATE TABLE IF NOT EXISTS course_comments (
      id TEXT PRIMARY KEY,
      course_key TEXT NOT NULL,
      nickname TEXT NOT NULL,
      body TEXT NOT NULL,
      device_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_course_comments_course ON course_comments(course_key, created_at);
    CREATE INDEX IF NOT EXISTS idx_course_comments_device ON course_comments(device_id, created_at);

    -- 공지 대자보: 글 모양(제목·본문·일시·장소) 또는 올린 포스터 이미지. 일정에서 올린 공지는 event_id로 이어진다
    CREATE TABLE IF NOT EXISTS notices (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      kicker TEXT,
      body TEXT,
      when_text TEXT,
      place TEXT,
      urgent INTEGER NOT NULL DEFAULT 0,
      event_id TEXT,
      image TEXT,
      image_mime TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_notices_created ON notices(created_at);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_notices_event ON notices(event_id) WHERE event_id IS NOT NULL;

    -- 선물 터치 게임: 방 하나(code)에 라운드마다 주는 사람 1명, 터치를 가장 많이 한 사람이 받는다
    CREATE TABLE IF NOT EXISTS gift_rooms (
      code TEXT PRIMARY KEY,
      host_key TEXT NOT NULL,
      status TEXT NOT NULL,
      round_no INTEGER NOT NULL DEFAULT 0,
      giver_id TEXT,
      winner_id TEXT,
      start_at INTEGER NOT NULL DEFAULT 0,
      ends_at INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS gift_players (
      id TEXT PRIMARY KEY,
      room_code TEXT NOT NULL,
      name TEXT NOT NULL,
      device_id TEXT NOT NULL,
      taps INTEGER NOT NULL DEFAULT 0,
      gave_round INTEGER NOT NULL DEFAULT 0,
      got_round INTEGER NOT NULL DEFAULT 0,
      joined_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_gift_players_room ON gift_players(room_code, joined_at);

    -- 마피아 게임: 방, 참가자, 밤 행동·낮 투표
    CREATE TABLE IF NOT EXISTS mafia_games (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      host_token TEXT NOT NULL,
      host_player_id TEXT,
      mode TEXT NOT NULL,
      phase TEXT NOT NULL,
      phase_ends_at INTEGER,
      day_no INTEGER NOT NULL DEFAULT 0,
      night_secs INTEGER NOT NULL,
      talk_secs INTEGER NOT NULL,
      vote_secs INTEGER NOT NULL,
      reveal_roles INTEGER NOT NULL DEFAULT 1,
      winner TEXT,
      last_event TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_mafia_games_code ON mafia_games(code, created_at);

    CREATE TABLE IF NOT EXISTS mafia_players (
      id TEXT PRIMARY KEY,
      game_id TEXT NOT NULL,
      name TEXT NOT NULL,
      token TEXT NOT NULL,
      role TEXT,
      alive INTEGER NOT NULL DEFAULT 1,
      joined_at INTEGER NOT NULL,
      UNIQUE(game_id, name)
    );

    CREATE TABLE IF NOT EXISTS mafia_actions (
      id TEXT PRIMARY KEY,
      game_id TEXT NOT NULL,
      day_no INTEGER NOT NULL,
      kind TEXT NOT NULL,
      actor_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      UNIQUE(game_id, day_no, kind, actor_id)
    );

    -- 인디언 포커: 방 하나에 대결 하나. 게임 상태는 JSON 한 덩어리로 두고 version으로 동시 변경을 막는다
    CREATE TABLE IF NOT EXISTS poker_games (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      mode TEXT NOT NULL,
      p1_name TEXT NOT NULL,
      p1_token TEXT NOT NULL,
      p2_name TEXT,
      p2_token TEXT,
      turn_secs INTEGER NOT NULL,
      state TEXT,
      version INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_poker_games_code ON poker_games(code);

    -- 넙죽이 배구: 두 사람이 직접 연결(WebRTC)하도록 연결 정보만 주고받는 방
    CREATE TABLE IF NOT EXISTS volley_rooms (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      host_name TEXT NOT NULL,
      host_token TEXT NOT NULL,
      guest_name TEXT,
      guest_token TEXT,
      target INTEGER NOT NULL,
      offer TEXT,
      answer TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_volley_rooms_code ON volley_rooms(code);

    -- 넙죽이 체스 방: 배구 방과 같은 구조 (연결 정보만 전달). target: 0 랜덤 · 1 방장 백 · 2 방장 흑
    CREATE TABLE IF NOT EXISTS chess_rooms (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      host_name TEXT NOT NULL,
      host_token TEXT NOT NULL,
      guest_name TEXT,
      guest_token TEXT,
      target INTEGER NOT NULL,
      offer TEXT,
      answer TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_chess_rooms_code ON chess_rooms(code);

    -- 렉시오: 방 하나에 한 판. 자리(seats)와 게임 상태는 JSON으로 두고 version으로 동시 변경을 막는다
    CREATE TABLE IF NOT EXISTS lexio_games (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      mode TEXT NOT NULL,
      max_players INTEGER NOT NULL,
      turn_secs INTEGER NOT NULL,
      seats TEXT NOT NULL,
      state TEXT,
      version INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_lexio_games_code ON lexio_games(code);

    -- 넙죽이 블록 점수판: 한 판마다 한 줄. 1~10등만 보여 준다
    CREATE TABLE IF NOT EXISTS blocks_scores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      score INTEGER NOT NULL,
      lines INTEGER NOT NULL,
      level INTEGER NOT NULL,
      device_id TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_blocks_scores_score ON blocks_scores(score DESC);

    -- 비둘기로 살아남기 랭킹: 맵(ddm, hoegi)마다 따로 센다
    CREATE TABLE IF NOT EXISTS pigeon_scores (
      id TEXT PRIMARY KEY,
      map TEXT NOT NULL,
      name TEXT NOT NULL,
      score INTEGER NOT NULL,
      day INTEGER NOT NULL,
      member_id TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_pigeon_scores_map ON pigeon_scores(map, score DESC);

    -- 회원: 가입하면 pending, 운영자가 승인하면 active. 비밀번호는 scrypt 해시만 저장
    CREATE TABLE IF NOT EXISTS members (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      cohort TEXT NOT NULL,
      nickname TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      failed_logins INTEGER NOT NULL DEFAULT 0,
      locked_until INTEGER,
      created_at TEXT NOT NULL,
      approved_at TEXT,
      last_login_at TEXT,
      message TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_members_status ON members(status, created_at);

    -- 로그인 상태: 쿠키에는 임의 토큰, 여기엔 그 해시만. 쓰는 동안 만료가 30일씩 늘어난다
    CREATE TABLE IF NOT EXISTS login_sessions (
      token_hash TEXT PRIMARY KEY,
      member_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_login_sessions_member ON login_sessions(member_id);

    -- 미니홈피: 회원 한 명에 하나. unit은 집 번호(1은 관리인), 꾸민 내용은 JSON 한 덩어리
    CREATE TABLE IF NOT EXISTS minihomes (
      member_id TEXT PRIMARY KEY,
      unit INTEGER NOT NULL UNIQUE,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- 일촌: 두 사람에 한 줄(pair는 두 회원 번호를 정렬해 이은 값). from_title은 신청한 사람의, to_title은 받은 사람의 일촌명
    CREATE TABLE IF NOT EXISTS minihome_ilchon (
      id TEXT PRIMARY KEY,
      pair TEXT NOT NULL UNIQUE,
      from_id TEXT NOT NULL,
      to_id TEXT NOT NULL,
      from_title TEXT NOT NULL,
      to_title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_minihome_ilchon_from ON minihome_ilchon(from_id, status);
    CREATE INDEX IF NOT EXISTS idx_minihome_ilchon_to ON minihome_ilchon(to_id, status);

    -- 일촌평(comment)과 방명록(guest). home_id는 집주인 회원 번호, 관리실은 'caretaker'
    CREATE TABLE IF NOT EXISTS minihome_posts (
      id TEXT PRIMARY KEY,
      home_id TEXT NOT NULL,
      author_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      body TEXT NOT NULL,
      secret INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_minihome_posts_home ON minihome_posts(home_id, kind, created_at);
    CREATE INDEX IF NOT EXISTS idx_minihome_posts_author ON minihome_posts(author_id, created_at);

    -- 일기장(diary)과 게시판(board). scope는 all·ilchon·me, day는 일기 날짜(한국)
    CREATE TABLE IF NOT EXISTS minihome_entries (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      weather TEXT NOT NULL,
      scope TEXT NOT NULL,
      day TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_minihome_entries_member ON minihome_entries(member_id, kind, created_at);

    -- 댓글. post_id는 방명록이나 일기·게시글 번호, home_id는 그 글이 있는 집주인
    CREATE TABLE IF NOT EXISTS minihome_replies (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL,
      home_id TEXT NOT NULL,
      author_id TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_minihome_replies_post ON minihome_replies(post_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_minihome_replies_author ON minihome_replies(author_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_minihome_replies_home ON minihome_replies(home_id);

    -- 방문 기록: 한 사람은 하루에 한 번만 센다 (한국 날짜)
    CREATE TABLE IF NOT EXISTS minihome_visits (
      home_id TEXT NOT NULL,
      visitor_id TEXT NOT NULL,
      day TEXT NOT NULL,
      PRIMARY KEY (home_id, visitor_id, day)
    );

    -- 미니홈피 사진첩: 폰에서 줄인 JPEG만 저장한다. bytes는 큰 사진+작은 사진 크기 (전체 용량 제한용)
    CREATE TABLE IF NOT EXISTS minihome_photos (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL,
      caption TEXT NOT NULL,
      bytes INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      thumb BLOB NOT NULL,
      full BLOB NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_minihome_photos_member ON minihome_photos(member_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_minihome_photos_bytes ON minihome_photos(bytes);

    -- 퍼간 사진: 사진을 복사하지 않고 원본을 가리킨다. 그래서 원본을 지우면 퍼간 곳에서도 사라진다
    CREATE TABLE IF NOT EXISTS minihome_scraps (
      photo_id TEXT NOT NULL,
      member_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (photo_id, member_id)
    );
    CREATE INDEX IF NOT EXISTS idx_minihome_scraps_member ON minihome_scraps(member_id, created_at);

    -- 미니홈피 프로필 사진: 회원 한 명에 한 장. id는 바꿀 때마다 새로 만든다
    CREATE TABLE IF NOT EXISTS minihome_faces (
      member_id TEXT PRIMARY KEY,
      id TEXT NOT NULL UNIQUE,
      data BLOB NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- 기본 데이터를 넣었는지 같은 한 번짜리 기록
    CREATE TABLE IF NOT EXISTS community_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // 학교 일정 분류(대외·기획·가치·TF·학사)와 누가 넣었는지(연속 추가 막기용) 컬럼
  const columns = await db.execute('PRAGMA table_info(school_events)');
  const names = new Set(columns.rows.map((r) => (r as unknown as { name: string }).name));
  if (!names.has('category')) {
    await db.execute('ALTER TABLE school_events ADD COLUMN category TEXT');
  }
  if (!names.has('device_id')) {
    await db.execute('ALTER TABLE school_events ADD COLUMN device_id TEXT');
  }

  // 낙서를 누른 자리에 붙이기 위한 위치(가로 %, 세로 px)와 낙서장 번호. 예전 낙서는 비어 있다
  const wallColumns = await db.execute('PRAGMA table_info(wall_posts)');
  const wallNames = new Set(wallColumns.rows.map((r) => (r as unknown as { name: string }).name));
  for (const [col, type] of [['pos_x', 'REAL'], ['pos_y', 'REAL'], ['sheet', 'INTEGER'], ['hidden_at', 'TEXT']] as const) {
    if (!wallNames.has(col)) await db.execute(`ALTER TABLE wall_posts ADD COLUMN ${col} ${type}`);
  }

  // 공지 분류(학교공지·회기분석·학생회)와 도장 여부. 예전 공지는 학교공지·도장 있음
  const noticeColumns = await db.execute('PRAGMA table_info(notices)');
  const noticeNames = new Set(noticeColumns.rows.map((r) => (r as unknown as { name: string }).name));
  if (!noticeNames.has('category')) await db.execute("ALTER TABLE notices ADD COLUMN category TEXT NOT NULL DEFAULT 'school'");
  if (!noticeNames.has('stamp')) await db.execute('ALTER TABLE notices ADD COLUMN stamp INTEGER NOT NULL DEFAULT 1');

  // 인디언 포커 시작 칩 (방을 만들 때 정한다). 예전 방은 20개
  const pokerColumns = await db.execute('PRAGMA table_info(poker_games)');
  const pokerNames = new Set(pokerColumns.rows.map((r) => (r as unknown as { name: string }).name));
  if (!pokerNames.has('start_chips')) {
    await db.execute('ALTER TABLE poker_games ADD COLUMN start_chips INTEGER NOT NULL DEFAULT 20');
  }

  // 회원가입 때 남기는 '교수님께 한마디'
  const memberColumns = await db.execute('PRAGMA table_info(members)');
  const memberNames = new Set(memberColumns.rows.map((r) => (r as unknown as { name: string }).name));
  if (!memberNames.has('message')) await db.execute('ALTER TABLE members ADD COLUMN message TEXT');

  // 사진 퍼가기 허용. 예전 사진은 주인이 허락한 적이 없으니 막아 둔다
  const photoColumns = await db.execute('PRAGMA table_info(minihome_photos)');
  if (!photoColumns.rows.some((r) => (r as unknown as { name: string }).name === 'scrap')) {
    await db.execute('ALTER TABLE minihome_photos ADD COLUMN scrap INTEGER NOT NULL DEFAULT 0');
  }

  for (const seed of SEEDS) await seedSchedule(seed.key, seed.events);
}

// 기본 일정 묶음을 한 번만 넣는다. 나중에 누가 지워도 다시 생기지 않도록 기록을 남긴다
async function seedSchedule(key: string, events: (typeof SEEDS)[number]['events']): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();
  // 서버 여러 대가 동시에 켜져도 한 곳만 넣도록, 기록을 먼저 차지한 쪽만 진행한다
  const claim = await db.execute({
    sql: 'INSERT OR IGNORE INTO community_meta (key, value) VALUES (?, ?)',
    args: [key, now],
  });
  if (claim.rowsAffected === 0) return;

  try {
    await db.batch(
      events.map((e) => ({
        sql: `INSERT INTO school_events (id, title, start_date, end_date, place, memo, category, created_at)
              VALUES (?, ?, ?, ?, NULL, NULL, ?, ?)`,
        args: [crypto.randomUUID(), e.title, e.start, e.end ?? e.start, e.category, now],
      })),
      'write',
    );
  } catch (err) {
    await db.execute({ sql: 'DELETE FROM community_meta WHERE key = ?', args: [key] }); // 다음에 다시 시도
    throw err;
  }
}
