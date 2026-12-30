import { ROOM, dirCount, fitSpot, halfSize, isWallItem, type HomeSettings, type ItemKind, type Spot } from './homes';

// 비스듬히 내려다보는 방의 계산: 방 좌표 ↔ 화면 좌표, 부딪힘, 그리는 순서
export type Target = number | 'person';
export type Thing = Spot & { key: Target; kind: ItemKind | 'person' };

export const UNIT = 100; // 한 칸 = 화면 100
export const CX = Math.SQRT1_2 * UNIT;
export const CY = Math.cos(Math.PI / 6) * UNIT;
export const VIEW = { x: -232, y: -156, w: 464, h: 396 } as const;

type Point = [x: number, y: number, z: number];
export const project = ([x, y, z]: Point): [number, number] => [(x - z) * CX, ((x + z) * CX) / 2 - y * CY];
export const polygon = (...points: Point[]) => points.map((p) => project(p).map((n) => n.toFixed(1)).join(',')).join(' ');

export const onWall = (t: { kind: Thing['kind'] }) => t.kind !== 'person' && isWallItem(t.kind);
// 물건의 기준점 (바닥 가운데, 벽걸이는 한가운데)
export const anchor = (t: Thing): Point => (!onWall(t) ? [t.x, 0, t.z] : t.dir === 0 ? [t.x, t.z, 0] : [0, t.z, t.x]);

export const thingsOf = (room: Pick<HomeSettings, 'items' | 'person'>): Thing[] => [
  ...room.items.map((it, key) => ({ ...it, key })),
  { x: room.person.x, z: room.person.z, dir: room.person.dir, kind: 'person' as const, key: 'person' as const },
];

function overlaps(a: Thing, b: Thing): boolean {
  if (onWall(a) !== onWall(b) || (onWall(a) && a.dir !== b.dir)) return false;
  const [aw, ad] = halfSize(a.kind, a.dir);
  const [bw, bd] = halfSize(b.kind, b.dir);
  return Math.abs(a.x - b.x) < aw + bw - 0.02 && Math.abs(a.z - b.z) < ad + bd - 0.02;
}
// 러그는 깔개라 무엇과도 겹칠 수 있다
export const isFree = (t: Thing, all: Thing[]) => t.kind === 'rug' || all.every((o) => o.key === t.key || o.kind === 'rug' || !overlaps(t, o));

// 화면에서 (dx, dy)만큼 끌었을 때 갈 자리. 막히면 한 방향으로만이라도 움직이고, 그것도 안 되면 null
export function dragTo(t: Thing, from: Spot, pointer: { start: [number, number]; now: [number, number] }, all: Thing[]): Spot | null {
  const dx = pointer.now[0] - pointer.start[0];
  const dy = pointer.now[1] - pointer.start[1];
  const snap = (v: number) => Math.round(v * 20) / 20;
  const tryAt = (s: Spot) => {
    const spot = fitSpot(t.kind, s);
    return isFree({ ...t, ...spot }, all) ? spot : null;
  };
  if (onWall(t)) {
    // 구석을 넘어가면 옆 벽으로 옮겨 붙는다
    const [ax, ay] = project(anchor({ ...t, ...from }));
    const [sx, sy] = [ax + dx, ay + dy];
    const along = Math.abs(sx) / CX;
    return tryAt({ dir: sx >= 0 ? 0 : 1, x: snap(along), z: snap(((along * CX) / 2 - sy) / CY) });
  }
  const a = dx / CX;
  const b = (dy * 2) / CX;
  const next = { x: snap(from.x + (a + b) / 2), z: snap(from.z + (b - a) / 2), dir: t.dir };
  return tryAt(next) ?? tryAt({ ...next, x: t.x }) ?? tryAt({ ...next, z: t.z });
}

// 다음 방향으로 돌린다. 벽걸이는 맞은편 벽으로 간다. 자리가 좁으면 그다음 방향을 본다
export function turned(t: Thing, all: Thing[]): Spot | null {
  const count = dirCount(t.kind);
  for (let i = 1; i < count; i++) {
    const spot = fitSpot(t.kind, { x: t.x, z: t.z, dir: (t.dir + i) % count });
    if (isFree({ ...t, ...spot }, all)) return spot;
  }
  return null;
}

// 새 물건을 놓을 빈자리. 가운데에서 가까운 곳부터 찾는다
export function findSpot(kind: ItemKind, all: Thing[]): Spot | null {
  const wall = isWallItem(kind);
  const spots: Spot[] = [];
  for (const dir of wall ? [0, 1] : [0])
    for (let x = 0.1; x < ROOM.size; x += 0.1) for (let z = 0.1; z < (wall ? ROOM.wall : ROOM.size); z += 0.1) spots.push(fitSpot(kind, { x, z, dir }));
  const mid = wall ? 0.95 : ROOM.size / 2;
  const far = (s: Spot) => Math.hypot(s.x - ROOM.size / 2, s.z - mid);
  return spots.sort((a, b) => far(a) - far(b)).find((s) => isFree({ ...s, kind, key: -1 }, all)) ?? null;
}

// 뒤에 있는 물건부터 앞의 물건까지
export function backToFront(all: Thing[]): Thing[] {
  const rest = [...all].sort((a, b) => a.x + a.z - b.x - b.z);
  const behind = (a: Thing, b: Thing) => {
    const [aw, ad] = halfSize(a.kind, a.dir);
    const [bw, bd] = halfSize(b.kind, b.dir);
    return a.x + aw <= b.x - bw + 0.03 || a.z + ad <= b.z - bd + 0.03;
  };
  const out: Thing[] = [];
  while (rest.length > 0) {
    const i = rest.findIndex((t) => rest.every((o) => o === t || !behind(o, t) || behind(t, o)));
    out.push(...rest.splice(Math.max(0, i), 1));
  }
  return out;
}

