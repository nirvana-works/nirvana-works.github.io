'use client';

import { FLOORS, ROOM, WALLS, halfSize, type HomeSettings, type LookId } from './homes';
import { CX, CY, VIEW, anchor, backToFront, onWall, polygon, project, thingsOf, type Target, type Thing } from './roomSpace';
import sprites from './sprites.json';
import { useWander } from './useWander';

// 미니룸: 모서리에서 비스듬히 내려다본 방. 물건은 미리 찍어 둔 3D 이미지를 뒤에서부터 겹쳐 놓는다.
// 친구들 목록의 작은 칸과 미니홈피의 큰 그림이 같은 그림을 쓴다
type Frame = number[] | null; // 기준점에서 본 [왼쪽, 위, 폭, 높이]
const SPRITES = sprites as unknown as Record<string, { size?: number[]; at?: Frame[]; shadow?: Frame[] }>;
const { size: S, wall: H } = ROOM;
const T = 0.09; // 벽 두께
const HEAD = 97; // 발에서 정수리까지
const TRIM = '#fffaf0';
const FLOOR_PLANE = `matrix(${CX} ${CX / 2} ${-CX} ${CX / 2} 0 0)`;
const RIGHT_PLANE = `matrix(${CX} ${CX / 2} 0 ${-CY} 0 0)`;
const LEFT_PLANE = `matrix(${-CX} ${CX / 2} 0 ${-CY} 0 0)`;
const FLOOR_AREA = polygon([0, 0, 0], [S, 0, 0], [S, 0, S], [0, 0, S]);
const WALL_AREA = polygon([0, 0, 0], [S, 0, 0], [S, H, 0], [0, H, 0], [0, H, S], [0, 0, S]);

const file = (name: string) => `/minihome/${name}.webp`;
function Picture({ name, frame, x = 0, y = 0 }: { name: string; frame: Frame | undefined; x?: number; y?: number }) {
  if (!frame) return null;
  return <image href={file(name)} x={x + frame[0]} y={y + frame[1]} width={frame[2]} height={frame[3]} pointerEvents="none" />;
}
const Sprite = ({ name, dir, shadow = false, x, y }: { name: string; dir: number; shadow?: boolean; x: number; y: number }) => (
  <Picture name={`${name}-${dir}${shadow ? '-s' : ''}`} frame={SPRITES[name]?.[shadow ? 'shadow' : 'at']?.[dir]} x={x} y={y} />
);

// 사람은 두 다리·몸통·두 팔을 겹쳐 그린다. 오른팔은 든 팔과 내린 팔(왼팔을 뒤집은 것) 두 가지다.
// 가만히 있을 때는 손을 든 모습이고, useWander가 data-part를 찾아 움직인다. 기준점은 두 발 사이
type Part = 'body' | 'armup' | 'armdn' | 'legl' | 'legr';
type Rig = Record<Part, number[]> & { pivots: { armup: number[]; armdn: number[] } };
const PEOPLE = (sprites as unknown as { people: Record<LookId, Rig> }).people;
function Puppet({ look, flipped = false }: { look: LookId; flipped?: boolean }) {
  const rig = PEOPLE[look];
  const pic = (part: Part) => <Picture name={`${look}-${part}`} frame={rig[part]} />;
  const down = rig.pivots.armdn.join(' ');
  return (
    <g transform={flipped ? 'scale(-1 1)' : undefined}>
      <g data-part="legl" data-pivot={`-5 ${rig.legl[1] - 2}`}>{pic('legl')}</g>
      <g data-part="legr" data-pivot={`5 ${rig.legr[1] - 2}`}>{pic('legr')}</g>
      {pic('body')}
      <g data-part="armleft" data-pivot={down}>{pic('armdn')}</g>
      <g data-part="armright" transform="scale(-1 1)">
        <g data-part="armrest" data-pivot={down} opacity={0}>{pic('armdn')}</g>
      </g>
      <g data-part="armup" data-pivot={rig.pivots.armup.join(' ')}>{pic('armup')}</g>
    </g>
  );
}

// 사람만 따로: 프로필 사진(상반신)과 꾸미기 버튼(전신)
export function PersonPicture({ look, bust = false, className = '' }: { look: LookId; bust?: boolean; className?: string }) {
  return (
    <svg viewBox={bust ? '-30 -99 60 60' : '-30 -97 60 101'} className={className} aria-hidden>
      <Puppet look={look} />
    </svg>
  );
}

// 바닥이나 벽에서 물건이 차지하는 자리
function footprint(t: Thing): string {
  const [a, b] = halfSize(t.kind, t.dir);
  const [x0, x1, z0, z1] = [t.x - a, t.x + a, t.z - b, t.z + b];
  if (!onWall(t)) return polygon([x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]);
  return t.dir === 0 ? polygon([x0, z0, 0], [x1, z0, 0], [x1, z1, 0], [x0, z1, 0]) : polygon([0, z0, x0], [0, z0, x1], [0, z1, x1], [0, z1, x0]);
}
// 손가락으로 잡는 자리: 물건을 감싸는 상자의 겉모양
function grip(t: Thing): string {
  if (onWall(t)) return footprint(t);
  const [a, b] = halfSize(t.kind, t.dir);
  const h = t.kind === 'person' ? 0.95 : SPRITES[t.kind].size![1];
  const [x0, x1, z0, z1] = [t.x - a, t.x + a, t.z - b, t.z + b];
  return polygon([x0, h, z0], [x1, h, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [x0, h, z1]);
}

export type RoomLook = Pick<HomeSettings, 'wall' | 'floor' | 'person' | 'items'>;

type Props = {
  room: RoomLook;
  id: string; // 한 화면에 여러 방이 있어도 벽지 무늬가 섞이지 않게
  className?: string;
  alive?: boolean; // 사람이 방 안을 돌아다닌다
  // 꾸미기 화면에서만: 고른 물건의 자리를 표시하고, 누르면 알려 준다
  selected?: Target | null;
  bubble?: string; // 머리 위 말풍선. 사람을 따라다닌다
  small?: boolean; // 친구들 목록의 작은 칸
  onGrab?: (what: Target, e: React.PointerEvent<SVGElement>) => void;
};

export function MiniRoom({ room, id, className = '', alive = false, selected = null, bubble = '', small = false, onGrab }: Props) {
  const wall = WALLS[room.wall];
  const floor = FLOORS[room.floor].color;
  const things = thingsOf(room);
  const walls = things.filter(onWall);
  const rugs = things.filter((t) => t.kind === 'rug');
  const upright = things.filter((t) => t.kind !== 'rug' && !onWall(t));
  const me = things.find((t) => t.kind === 'person')!;
  // 사람이 at에 있을 때의 앞뒤 순서
  const orderAt = (at: Thing) => backToFront(upright.map((t) => (t.kind === 'person' ? at : t)));
  const { rootRef, bodyRef, shadowRef, bubbleRef, spot } = useWander(alive, me, things, (at) => orderAt(at).map((t) => t.key).join());
  const standing = orderAt(alive && spot ? { ...me, ...spot } : me);
  const chosen = things.find((t) => t.key === selected);

  const [px, py] = project(anchor(me));
  // transform은 늘 같은 값으로 두어, 움직이는 동안 다시 그려도 리액트가 자리를 되돌리지 않게 한다
  const home = `translate(${px} ${py})`;
  const walker = (
    <g key="person" ref={bodyRef} transform={home}>
      <Puppet look={room.person.look} flipped={me.dir === 1} />
    </g>
  );
  const walkerShadow = (
    <g key="person" ref={shadowRef} transform={home}>
      <Picture name="person-s" frame={SPRITES.person.shadow![0]} />
    </g>
  );

  const shadow = (t: Thing) => {
    if (t.kind === 'person') return walkerShadow;
    const [x, y] = project(anchor(t));
    return <Sprite key={t.key} name={t.kind} dir={t.dir} shadow x={x} y={y} />;
  };
  const draw = (t: Thing) => {
    if (alive && t.kind === 'person') return walker;
    const [x, y] = project(anchor(t));
    return (
      <g key={t.key}>
        {t.kind === 'person' ? <g transform={`translate(${x} ${y})`}><Puppet look={room.person.look} flipped={t.dir === 1} /></g> : <Sprite name={t.kind} dir={t.dir} x={x} y={y} />}
        {onGrab && <polygon points={grip(t)} fill="transparent" className="cursor-grab" onPointerDown={(e) => onGrab(t.key, e)} />}
      </g>
    );
  };

  const [rx, ry, rw, rh] = SPRITES.room.at![0]!;
  const picture = (
    <svg ref={rootRef} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="block w-full bg-[#fdf1da]" aria-hidden>
      <defs>
        <pattern id={`wall-${id}`} width=".3" height="2" patternUnits="userSpaceOnUse">
          <rect width=".3" height="2" fill={wall.wall} />
          <rect width=".15" height="2" fill={wall.stripe} />
        </pattern>
        <pattern id={`floor-${id}`} width="1.5" height=".5" patternUnits="userSpaceOnUse">
          <rect width="1.5" height=".5" fill={floor} />
          <rect width="1.5" height=".25" fill="#fff" opacity=".07" />
          <path d="M0 0H1.5M0 .25H1.5M.4 0V.25M1.15 .25V.5" stroke="#000" strokeOpacity=".2" strokeWidth=".009" />
        </pattern>
        <clipPath id={`onfloor-${id}`}>
          <polygon points={FLOOR_AREA} />
        </clipPath>
        <clipPath id={`onwall-${id}`}>
          <polygon points={WALL_AREA} />
        </clipPath>
      </defs>

      {/* 벽 두께가 보이는 윗면과 옆면, 바닥 옆면 */}
      <g fill={TRIM}>
        <polygon points={polygon([-T, H, S], [-T, H, -T], [S, H, -T], [S, H, 0], [0, H, 0], [0, H, S])} />
        <polygon points={polygon([-T, H, S], [0, H, S], [0, -0.12, S], [-T, -0.12, S])} />
        <polygon points={polygon([S, H, -T], [S, H, 0], [S, -0.12, 0], [S, -0.12, -T])} />
      </g>
      <polygon points={polygon([0, 0, S], [S, 0, S], [S, 0, 0], [S, -0.12, 0], [S, -0.12, S], [0, -0.12, S])} fill={floor} />
      {[LEFT_PLANE, RIGHT_PLANE].map((plane) => (
        <g key={plane} transform={plane}>
          <rect width={S} height={H} fill={`url(#wall-${id})`} />
          <rect width={S} height=".09" fill={TRIM} />
        </g>
      ))}
      <rect width={S} height={S} fill={`url(#floor-${id})`} transform={FLOOR_PLANE} />
      <image href="/minihome/room.webp" x={rx} y={ry} width={rw} height={rh} pointerEvents="none" />

      <g clipPath={`url(#onwall-${id})`}>{walls.map(shadow)}</g>
      {walls.map(draw)}
      {rugs.map(draw)}
      <g clipPath={`url(#onfloor-${id})`}>{standing.map(shadow)}</g>
      {chosen && <polygon points={footprint(chosen)} fill="#2B50E6" fillOpacity=".2" stroke="#2B50E6" strokeWidth="2" strokeDasharray="5 4" pointerEvents="none" />}
      {standing.map(draw)}
    </svg>
  );
  // 말풍선이 생기고 없어져도 방 그림은 그대로 남아야 움직임이 이어진다
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {picture}
      {bubble && (
        <span
          ref={bubbleRef}
          className={`mh-bubble ${small ? 'mh-bubble-small' : ''}`}
          style={{ left: `${((px - VIEW.x) / VIEW.w) * 100}%`, top: `${((py - HEAD - VIEW.y) / VIEW.h) * 100}%` }}
        >
          <span className={small ? 'line-clamp-2' : ''}>{bubble}</span>
        </span>
      )}
    </div>
  );
}
