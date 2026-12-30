import sprites from './sprites.json';

// 미니홈피의 모양과 고를 수 있는 재료. 서버(저장 검사)와 브라우저(그리기·꾸미기)가 같이 쓴다

// 바닥 가구와 벽걸이. 크기와 그림 위치는 sprites.json에 있다
export const FLOOR_ITEMS = {
  bed: '침대', sofa: '소파', armchair: '안락의자', desk: '컴퓨터', table: '테이블', tv: 'TV', shelf: '책장', fridge: '냉장고',
  speaker: '스피커', lamp: '스탠드', plant: '화분', guitar: '기타', tree: '트리', rug: '러그',
} as const;
export const WALL_ITEMS = { window: '창문', poster: '포스터', clock: '시계', rack: '선반', trophy: '곰 장식' } as const;
export const ITEM_NAMES = { ...FLOOR_ITEMS, ...WALL_ITEMS };
export type ItemKind = keyof typeof ITEM_NAMES;
export const isWallItem = (kind: string): kind is keyof typeof WALL_ITEMS => Object.prototype.hasOwnProperty.call(WALL_ITEMS, kind);

// 바닥 물건: x는 오른쪽 아래, z는 왼쪽 아래로 커진다. dir는 보는 방향이고, 그림이 있는 만큼만 돌아간다
// 벽걸이: dir 0은 오른쪽 벽, 1은 왼쪽 벽. x는 구석에서 잰 거리, z는 바닥에서 잰 높이
export type Spot = { x: number; z: number; dir: number };
export type Item = Spot & { kind: ItemKind };

export const LOOKS = {
  hoodie: '파란 후드티', knit: '노란 니트', dress: '분홍 원피스', curly: '초록 맨투맨',
  cardigan: '회색 카디건', varsity: '야구 점퍼', vest: '하늘색 조끼', overall: '멜빵바지',
  beanie: '패딩 조끼', nordic: '눈꽃 스웨터', duffle: '떡볶이 코트', fleece: '털 점퍼',
  leather: '가죽 재킷', track: '트레이닝복', cap: '노란 티셔츠', stripe: '줄무늬 티',
  pajama: '체크 잠옷', labcoat: '실험 가운', suit: '남색 정장', dino: '공룡 옷',
} as const;
export type LookId = keyof typeof LOOKS;
export type Person = Spot & { look: LookId };

export const WALLS = {
  apricot: { name: '살구', wall: '#ffe3b8', stripe: '#ffd59a' },
  cream: { name: '크림', wall: '#fff0c2', stripe: '#ffe6a3' },
  pink: { name: '분홍', wall: '#f7c6cf', stripe: '#f1b2be' },
  lilac: { name: '연보라', wall: '#d9d2ee', stripe: '#cbc2e6' },
  green: { name: '연두', wall: '#cfe0c3', stripe: '#c0d5b2' },
  sky: { name: '하늘', wall: '#c9e4f0', stripe: '#b5d8e8' },
} as const;
export type WallId = keyof typeof WALLS;

export const FLOORS = {
  oak: { name: '참나무', color: '#c98a55' },
  walnut: { name: '호두나무', color: '#7a5a44' },
  cherry: { name: '체리목', color: '#8d4a4a' },
  mint: { name: '민트 장판', color: '#8fbfae' },
  gray: { name: '회색 장판', color: '#a7a9ad' },
} as const;
export type FloorId = keyof typeof FLOORS;

// 다이어리 색. check는 바깥 체크무늬 두 색, cover는 겉장, accent는 글자와 버튼(흰 글자가 읽히는 진한 색)
export const SKINS = {
  blue: { name: '파랑', check: ['#d6e9f3', '#eaf5fa'], cover: '#d3dde3', accent: '#25688c' },
  pink: { name: '분홍', check: ['#f7dbe0', '#fdeef1'], cover: '#ecd9dc', accent: '#a3323f' },
  purple: { name: '보라', check: ['#e2dcf2', '#f1eefa'], cover: '#dedbe8', accent: '#5a4697' },
  green: { name: '초록', check: ['#d9ead2', '#ecf6e8'], cover: '#d9e2d6', accent: '#3a6b35' },
  brown: { name: '갈색', check: ['#f4e6c8', '#fcf5e5'], cover: '#e8dfce', accent: '#8a5310' },
  gray: { name: '회색', check: ['#dfe3e8', '#f0f2f4'], cover: '#d8dce0', accent: '#474d57' },
} as const;
export type SkinId = keyof typeof SKINS;

// 순서가 bgm.ts의 멜로디 순서와 같다
export const TUNE_NAMES = ['첫인사', '종강의 밤', '새벽 도서관', '발자국'] as const;

// 회원이 꾸며서 저장하는 내용 전부
export type HomeSettings = {
  title: string;
  mood: string;
  thought: string; // 오늘의 생각. 적으면 사람 머리 위에 말풍선으로 뜬다
  intro: string;
  hello: string; // 방 안의 사람을 누르면 하는 말
  skill: string;
  likes: string;
  dislikes: string;
  birthday: string;
  town: string;
  job: string;
  mbti: string;
  blood: string;
  craze: string;
  party: string;
  future: string;
  skin: SkinId;
  tune: number;
  wall: WallId;
  floor: FloorId;
  person: Person;
  items: Item[];
};

export const TEXT_LIMITS = { title: 24, mood: 8, thought: 40, intro: 80, hello: 30, skill: 30, likes: 30, dislikes: 30, birthday: 12, town: 20, job: 30, mbti: 4, blood: 4, craze: 30, party: 30, future: 30 } as const;
export type TextKey = keyof typeof TEXT_LIMITS;
const TEXT_NAMES: Record<TextKey, string> = {
  title: '제목', mood: '오늘의 기분', thought: '오늘의 생각', intro: '소개', hello: '한마디', skill: '특기', likes: '좋아하는 것', dislikes: '싫어하는 것',
  birthday: '생일', town: '사는 동네', job: '하는 일', mbti: 'MBTI', blood: '혈액형', craze: '요즘 빠진 것', party: '회식 때 나는', future: '10년 뒤 나는',
};

// 프로필 탭에 적는 칸. 모두 비워 둘 수 있고, 적은 것만 보인다
export type ProfileKey = 'intro' | 'birthday' | 'town' | 'job' | 'mbti' | 'blood' | 'skill' | 'likes' | 'dislikes' | 'craze' | 'party' | 'future';
type ProfileField = { key: ProfileKey; label: string; hint?: string; choices?: readonly string[] };
const field = (key: ProfileKey, more: Omit<ProfileField, 'key' | 'label'> = {}): ProfileField => ({ key, label: TEXT_NAMES[key], ...more });
const MBTI = ['E', 'I'].flatMap((a) => ['N', 'S'].flatMap((b) => ['F', 'T'].flatMap((c) => ['J', 'P'].map((d) => a + b + c + d))));
export const PROFILE_GROUPS: { label: string; fields: ProfileField[] }[] = [
  { label: '기본 정보', fields: [field('birthday', { hint: '예: 3월 14일' }), field('town', { hint: '예: 회기동' }), field('job', { hint: '예: 낮엔 회사원, 밤엔 대학원생' }), field('mbti', { choices: MBTI }), field('blood', { choices: ['A형', 'B형', 'O형', 'AB형'] })] },
  { label: '취향', fields: [field('skill', { hint: '예: 엑셀 단축키' }), field('likes', { hint: '예: 비 오는 날 파전' }), field('dislikes', { hint: '예: 팀플 무임승차' }), field('craze', { hint: '예: 러닝' })] },
  { label: '회기인 문답', fields: [field('party', { hint: '예: 1차만 간다더니 3차까지' }), field('future', { hint: '예: 제주도에서 카페 사장' })] },
];
export const PROFILE_KEYS: ProfileKey[] = ['intro', ...PROFILE_GROUPS.flatMap((g) => g.fields.map((f) => f.key))];
// 미니홈피에서 바로 고르는 기분
export const MOODS = ['기쁨 ^_^', '설렘 *^^*', '평온 -_-', '졸림 zZ', '배고픔 ㅠ', '우울 ㅜㅜ', '버닝 =3', '멘붕 @_@'] as const;
export const MAX_ITEMS = 14;

// 방 크기 (칸). 바닥은 3×3, 벽 높이는 1.55
export const ROOM = { size: 3, wall: 1.55 } as const;
type Sprite = { size?: number[]; at?: unknown[] };
const PERSON_HALF = 0.14;

// 가운데에서 가장자리까지: 바닥 물건은 [x쪽, z쪽], 벽걸이는 [가로, 세로]
export function halfSize(kind: ItemKind | 'person', dir: number): [number, number] {
  if (kind === 'person') return [PERSON_HALF, PERSON_HALF];
  const [w, h, d] = (sprites as Record<string, Sprite>)[kind].size!;
  if (isWallItem(kind)) return [w / 2, h / 2];
  return dir % 2 ? [d / 2, w / 2] : [w / 2, d / 2];
}

// 돌릴 수 있는 방향의 수. 사람은 좌우 두 가지
export const dirCount = (kind: ItemKind | 'person'): number => (kind === 'person' ? 2 : (sprites as Record<string, Sprite>)[kind].at!.length);

const clamp = (n: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, n)) * 1000) / 1000;

// 방 밖으로 나가지 않게 자리를 맞춘다
export function fitSpot(kind: ItemKind | 'person', at: Spot): Spot {
  const onWall = kind !== 'person' && isWallItem(kind);
  const dir = Math.abs(Math.round(at.dir)) % dirCount(kind);
  const [a, b] = halfSize(kind, dir);
  const x = clamp(at.x, a + 0.04, ROOM.size - a - 0.04);
  return { x, z: onWall ? clamp(at.z, b + 0.12, ROOM.wall - b - 0.03) : clamp(at.z, b + 0.04, ROOM.size - b - 0.04), dir };
}

const has = <T extends object>(table: T, key: unknown): key is keyof T => typeof key === 'string' && Object.prototype.hasOwnProperty.call(table, key);
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

// 저장하기 전 검사. 정해진 재료와 글자 수만 받는다
export function parseSettings(body: unknown): { ok: true; value: HomeSettings } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const text = {} as Record<TextKey, string>;
  for (const key of Object.keys(TEXT_LIMITS) as TextKey[]) {
    const v = typeof b[key] === 'string' ? (b[key] as string).replace(/\s+/g, ' ').trim() : '';
    if ([...v].length > TEXT_LIMITS[key]) return { ok: false, error: `${TEXT_NAMES[key]}: ${TEXT_LIMITS[key]}자까지 쓸 수 있어요.` };
    text[key] = v;
  }
  if (!text.title) return { ok: false, error: '미니홈피 제목을 적어 주세요.' };

  const bad = { ok: false as const, error: '꾸미기 내용이 올바르지 않아요. 새로고침한 뒤 다시 해 주세요.' };
  const { skin, wall, floor, tune, items } = b;
  const p = (b.person ?? {}) as Partial<Person>;
  const isSpot = <V extends Partial<Spot>>(v: V): v is V & Spot => finite(v.x) && finite(v.z) && finite(v.dir);
  if (!has(SKINS, skin) || !has(WALLS, wall) || !has(FLOORS, floor)) return bad;
  if (!has(LOOKS, p.look) || !isSpot(p)) return bad;
  if (!finite(tune) || !Number.isInteger(tune) || tune < 0 || tune >= TUNE_NAMES.length || !Array.isArray(items)) return bad;
  if (items.length > MAX_ITEMS) return { ok: false, error: `물건은 ${MAX_ITEMS}개까지 놓을 수 있어요.` };
  const placed: Item[] = [];
  for (const it of items as (Partial<Item> | null)[]) {
    if (!it || !has(ITEM_NAMES, it.kind) || !isSpot(it)) return bad;
    placed.push({ kind: it.kind, ...fitSpot(it.kind, it) });
  }
  const person = { look: p.look, ...fitSpot('person', p) };
  return { ok: true, value: { ...text, skin, wall, floor, person, tune, items: placed } };
}

// 미니홈피 하나. unit은 집마다 다른 번호
export type Home = {
  unit: number;
  owner: string;
  mine: boolean;
  caretaker?: boolean;
  face?: string | null; // 올린 프로필 사진의 번호. 없으면 캐릭터를 보여 준다
  settings: HomeSettings;
};

export const CARETAKER_UNIT = 1;

const blank = { mood: '', thought: '', intro: '', hello: '안녕!', skill: '', likes: '', dislikes: '', birthday: '', town: '', job: '', mbti: '', blood: '', craze: '', party: '', future: '' };

const put = (kind: ItemKind, x: number, z: number, dir = 0): Item => ({ kind, x, z, dir });

// 처음 만들 때 깔려 있는 방. 돌아가며 나온다
const STARTERS: HomeSettings[] = [
  {
    ...blank, title: '', skin: 'pink', tune: 1, wall: 'pink', floor: 'oak',
    person: { look: 'knit', x: 1.9, z: 1.7, dir: 0 },
    items: [put('window', 1.55, 0.95, 1), put('poster', 0.75, 0.95), put('rack', 2.1, 0.95), put('rug', 1.7, 1.7), put('tree', 0.36, 0.36), put('sofa', 2.0, 0.35), put('tv', 0.2, 1.55, 1), put('plant', 0.2, 2.6)],
  },
  {
    ...blank, title: '', skin: 'purple', tune: 2, wall: 'lilac', floor: 'oak',
    person: { look: 'dress', x: 1.9, z: 1.9, dir: 0 },
    items: [put('window', 1.0, 0.95, 1), put('clock', 1.2, 1.15), put('rack', 2.2, 1.0), put('rug', 1.8, 1.8), put('bed', 0.4, 0.68), put('shelf', 1.25, 0.18), put('sofa', 0.35, 2.1, 1), put('plant', 2.75, 0.25)],
  },
  {
    ...blank, title: '', skin: 'green', tune: 3, wall: 'green', floor: 'oak',
    person: { look: 'curly', x: 1.6, z: 2.0, dir: 0 },
    items: [put('window', 1.2, 0.95, 1), put('poster', 1.0, 0.98), put('clock', 1.9, 1.15), put('desk', 1.0, 0.44), put('guitar', 1.8, 0.2), put('shelf', 2.5, 0.18), put('armchair', 0.35, 1.7, 1), put('plant', 0.2, 2.6)],
  },
  {
    ...blank, title: '', skin: 'brown', tune: 0, wall: 'cream', floor: 'oak',
    person: { look: 'hoodie', x: 1.9, z: 1.8, dir: 0 },
    items: [put('window', 1.9, 0.95, 1), put('poster', 1.2, 0.95), put('rack', 2.2, 0.98), put('rug', 1.8, 1.7), put('bed', 0.4, 0.68), put('desk', 1.4, 0.44), put('lamp', 2.1, 0.14), put('sofa', 0.35, 2.1, 1)],
  },
];

export function starterSettings(unit: number, nickname: string): HomeSettings {
  const base = STARTERS[unit % STARTERS.length];
  return { ...base, title: `${nickname}의 미니홈피`, person: { ...base.person }, items: base.items.map((it) => ({ ...it })) };
}

// 관리인의 집은 늘 있다. 첫 회원이 와도 구경할 집이 있게
export const CARETAKER: Home = {
  unit: CARETAKER_UNIT,
  owner: '관리인',
  mine: false,
  caretaker: true,
  settings: {
    ...blank, title: '관리인의 미니홈피', mood: '반가움', thought: '오늘은 누가 놀러 올까?', intro: '들어온 순서대로 인사합니다. 나갈 때도 인사합니다.', hello: '천천히 구경하고 가세요!',
    skill: '손 흔들기', likes: '새로 온 친구', dislikes: '읽고 답 없는 단톡방', job: '미니홈피 지킴이', craze: '방명록 답글 달기', party: '제일 먼저 와서 불 켜는 사람',
    skin: 'blue', tune: 0, wall: 'apricot', floor: 'oak',
    person: { look: 'curly', x: 1.8, z: 1.8, dir: 0 },
    items: [put('window', 1.6, 0.95, 1), put('clock', 0.5, 1.12), put('rack', 2.25, 0.98), put('rug', 1.7, 1.75), put('desk', 0.95, 0.44), put('sofa', 2.2, 0.35), put('tv', 0.2, 1.6, 1), put('plant', 0.2, 2.5)],
  },
};
