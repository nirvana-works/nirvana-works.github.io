// 미니홈피의 모양과 고를 수 있는 재료. 서버(저장 검사)와 브라우저(그리기·꾸미기)가 같이 쓴다

// 가구 크기는 방(320×200) 밖으로 나가지 않게 막을 때 쓴다
export const ITEMS = {
  window: { name: '창문', w: 66, h: 56 },
  poster: { name: '포스터', w: 52, h: 64 },
  bed: { name: '침대', w: 122, h: 70 },
  sofa: { name: '소파', w: 112, h: 70 },
  desk: { name: '컴퓨터', w: 110, h: 88 },
  tv: { name: 'TV', w: 80, h: 76 },
  shelf: { name: '책장', w: 72, h: 120 },
  lamp: { name: '스탠드', w: 32, h: 94 },
  plant: { name: '화분', w: 40, h: 80 },
  guitar: { name: '기타', w: 40, h: 96 },
  tree: { name: '트리', w: 76, h: 122 },
  rug: { name: '러그', w: 128, h: 28 },
} as const;
export type ItemKind = keyof typeof ITEMS;
export type Item = { kind: ItemKind; x: number; y: number };

const art = (name: string) => `/hoegilab/${name}.webp`;

// cropped: 다리가 잘린 그림은 방 아래 끝에 붙인다
type Avatar = { name: string; src: string; h: number; cropped?: boolean };
export const AVATARS = {
  hello: { name: '인사', src: art('course-nup-1'), h: 128 },
  book: { name: '독서', src: art('course-nup-2'), h: 134 },
  detective: { name: '탐정', src: art('course-nup-5'), h: 128, cropped: true },
  party: { name: '파티', src: art('course-nup-9'), h: 142 },
  spoon: { name: '숟가락', src: art('poker-char-spoon'), h: 122 },
  cards: { name: '카드', src: art('poker-char-wave'), h: 122 },
  notice: { name: '확성기', src: art('nupjuk-megaphone'), h: 118 },
  chalk: { name: '분필', src: art('blocks-mascot-idle'), h: 122 },
  jump: { name: '점프', src: art('blocks-mascot-cheer'), h: 128 },
} satisfies Record<string, Avatar>;
export type AvatarId = keyof typeof AVATARS;
export const avatarOf = (id: AvatarId): Avatar => AVATARS[id];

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

// bg는 팝업 바탕, accent는 탭 색(흰 글자가 읽히는 진한 색)
export const SKINS = {
  blue: { name: '파랑', bg: '#a9c7d8', accent: '#25688c' },
  pink: { name: '분홍', bg: '#e8b9bd', accent: '#a3323f' },
  purple: { name: '보라', bg: '#c3bcdb', accent: '#5a4697' },
  green: { name: '초록', bg: '#b6ccb0', accent: '#3a6b35' },
  brown: { name: '갈색', bg: '#e6cf9c', accent: '#8a5310' },
  gray: { name: '회색', bg: '#c4c7cc', accent: '#474d57' },
} as const;
export type SkinId = keyof typeof SKINS;

// 순서가 bgm.ts의 멜로디 순서와 같다
export const TUNE_NAMES = ['첫인사', '종강의 밤', '새벽 도서관', '발자국'] as const;

// 회원이 꾸며서 저장하는 내용 전부
export type HomeSettings = {
  title: string;
  mood: string;
  intro: string;
  hello: string; // 넙죽이를 누르면 하는 말
  skill: string;
  likes: string;
  dislikes: string;
  skin: SkinId;
  tune: number;
  wall: WallId;
  floor: FloorId;
  avatar: AvatarId;
  avatarX: number;
  items: Item[];
};

export const TEXT_LIMITS = { title: 24, mood: 8, intro: 80, hello: 30, skill: 30, likes: 30, dislikes: 30 } as const;
export type TextKey = keyof typeof TEXT_LIMITS;
const TEXT_NAMES: Record<TextKey, string> = {
  title: '제목', mood: '오늘의 기분', intro: '소개', hello: '넙죽이 대사', skill: '특기', likes: '좋아하는 것', dislikes: '싫어하는 것',
};
export const MAX_ITEMS = 10;
export const ROOM = { w: 320, h: 200 } as const;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n)));
export const placeItem = (kind: ItemKind, x: number, y: number): Item => ({
  kind,
  x: clamp(x, 0, ROOM.w - ITEMS[kind].w),
  y: clamp(y, 0, ROOM.h - ITEMS[kind].h),
});
export const placeAvatar = (id: AvatarId, x: number) => clamp(x, -AVATARS[id].h * 0.15, ROOM.w - AVATARS[id].h * 0.85);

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
  const { skin, wall, floor, avatar, avatarX, tune, items } = b;
  if (!has(SKINS, skin) || !has(WALLS, wall) || !has(FLOORS, floor) || !has(AVATARS, avatar) || !finite(avatarX)) return bad;
  if (!finite(tune) || !Number.isInteger(tune) || tune < 0 || tune >= TUNE_NAMES.length || !Array.isArray(items)) return bad;
  if (items.length > MAX_ITEMS) return { ok: false, error: `가구는 ${MAX_ITEMS}개까지 놓을 수 있어요.` };
  const placed: Item[] = [];
  for (const it of items as (Partial<Item> | null)[]) {
    if (!it || !has(ITEMS, it.kind) || !finite(it.x) || !finite(it.y)) return bad;
    placed.push(placeItem(it.kind, it.x, it.y));
  }
  return { ok: true, value: { ...text, skin, wall, floor, avatar, avatarX: placeAvatar(avatar, avatarX), tune, items: placed } };
}

// 맨션에 걸리는 집 하나
export type Home = {
  unit: number;
  owner: string;
  mine: boolean;
  caretaker?: boolean;
  settings: HomeSettings;
};

export const CARETAKER_UNIT = 1;
export const MAX_UNIT = 400;
// 한 층에 두 집: 1→101호, 2→102호, 3→201호
export const unitLabel = (unit: number) => `${Math.ceil(unit / 2)}0${((unit - 1) % 2) + 1}호`;

const blank = { mood: '', intro: '', hello: '안녕!', skill: '', likes: '', dislikes: '' };

// 처음 입주할 때 깔려 있는 방. 방 번호에 따라 돌아가며 나온다
const STARTERS: HomeSettings[] = [
  {
    ...blank, title: '', skin: 'pink', tune: 1, wall: 'pink', floor: 'cherry', avatar: 'party', avatarX: 98,
    items: [{ kind: 'poster', x: 40, y: 26 }, { kind: 'tree', x: 228, y: 48 }, { kind: 'tv', x: 14, y: 100 }],
  },
  {
    ...blank, title: '', skin: 'purple', tune: 2, wall: 'lilac', floor: 'walnut', avatar: 'book', avatarX: 162,
    items: [{ kind: 'shelf', x: 18, y: 42 }, { kind: 'lamp', x: 104, y: 70 }, { kind: 'window', x: 226, y: 24 }],
  },
  {
    ...blank, title: '', skin: 'green', tune: 3, wall: 'green', floor: 'oak', avatar: 'detective', avatarX: 158,
    items: [{ kind: 'desk', x: 18, y: 86 }, { kind: 'poster', x: 134, y: 28 }, { kind: 'guitar', x: 270, y: 78 }],
  },
  {
    ...blank, title: '', skin: 'brown', tune: 0, wall: 'cream', floor: 'oak', avatar: 'spoon', avatarX: 148,
    items: [{ kind: 'window', x: 118, y: 22 }, { kind: 'bed', x: 14, y: 104 }, { kind: 'lamp', x: 274, y: 70 }],
  },
];

export function starterSettings(unit: number, nickname: string): HomeSettings {
  const base = STARTERS[unit % STARTERS.length];
  return { ...base, title: `${nickname}의 미니홈피`, items: base.items.map((it) => ({ ...it })) };
}

// 101호에는 늘 관리인이 산다. 첫 입주자가 와도 맨션이 비어 보이지 않게
export const CARETAKER: Home = {
  unit: CARETAKER_UNIT,
  owner: '관리인 넙죽이',
  mine: false,
  caretaker: true,
  settings: {
    title: '회기맨션 관리실', mood: '반가움', intro: '들어온 순서대로 인사합니다. 나갈 때도 인사합니다.', hello: '빈방 있어요. 구경하고 가세요!',
    skill: '손 흔들기', likes: '새로 온 입주민', dislikes: '읽고 답 없는 단톡방',
    skin: 'blue', tune: 0, wall: 'apricot', floor: 'oak', avatar: 'hello', avatarX: 152,
    items: [{ kind: 'rug', x: 100, y: 164 }, { kind: 'window', x: 26, y: 24 }, { kind: 'sofa', x: 14, y: 106 }, { kind: 'plant', x: 268, y: 92 }],
  },
};
