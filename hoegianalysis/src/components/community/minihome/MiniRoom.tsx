import { FLOORS, ITEMS, WALLS, avatarOf, type HomeSettings, type ItemKind } from './homes';

// 미니룸: 320×200 방 하나. 맨션의 작은 칸과 팝업의 큰 그림이 같은 그림을 쓴다
const FLOOR_Y = 150;
const K = '#1c1c1c';
const o = { stroke: K, strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const DRAWINGS: Record<ItemKind, React.ReactNode> = {
  window: (
    <g {...o}>
      <rect width="66" height="56" rx="3" fill="#fff" />
      <rect x="6" y="6" width="54" height="44" fill="#8fd0f0" />
      <circle cx="46" cy="18" r="6" fill="#fff3a8" stroke="none" />
      <path d="M33 6v44M6 28h54" />
      <path d="M-4 0h74" strokeWidth="5" />
      <path d="M0 1q3 28-6 52h16q8-24 6-52zM66 1q-3 28 6 52H56q-8-24-6-52z" fill="#ef7f6b" />
    </g>
  ),
  bed: (
    <g {...o}>
      <path d="M0 0h10v70H0zM112 28h10v42h-10z" fill="#9a6236" />
      <rect x="10" y="38" width="102" height="22" fill="#fff" />
      <rect x="14" y="26" width="32" height="15" rx="7" fill="#fff" />
      <path d="M44 34h68v26H40q-2-20 4-26z" fill="#5d9be0" />
      <path d="M44 42h68" stroke="#fff" />
    </g>
  ),
  desk: (
    <g {...o}>
      <path d="M8 50v38M100 50v38" strokeWidth="6" />
      <rect y="42" width="110" height="10" fill="#d99a5b" />
      <path d="M24 36h34v6H24z" fill="#cfcab8" />
      <rect x="14" width="54" height="38" rx="4" fill="#e9e4d2" />
      <rect x="20" y="6" width="42" height="26" rx="2" fill="#2c4a7a" />
      <path d="M26 14h20M26 21h28" stroke="#8df0b0" />
      <rect x="78" y="10" width="20" height="32" fill="#e9e4d2" />
      <path d="M82 18h12M82 24h12" />
    </g>
  ),
  lamp: (
    <g {...o}>
      <path d="M16 26v66" strokeWidth="4" />
      <path d="M4 94h24" strokeWidth="6" />
      <path d="M8 0h16l8 28H0z" fill="#ffd84d" />
    </g>
  ),
  plant: (
    <g {...o}>
      <path d="M20 52Q14 20 2 12q22 0 20 34Q22 10 38 0q2 26-14 50" fill="#58b368" />
      <path d="M6 50h30l-5 30H11z" fill="#e0764a" />
    </g>
  ),
  poster: (
    <g {...o}>
      <rect width="52" height="64" fill="#fff" />
      <rect x="6" y="6" width="40" height="38" fill="#4c78f5" />
      <path d="m26 11 4 10h10l-8 6 3 11-9-7-9 7 3-11-8-6h10z" fill="#ffd84d" strokeWidth="1.5" />
      <path d="M12 52h28M18 58h16" />
    </g>
  ),
  tv: (
    <g {...o}>
      <path d="M24 0l14 16L54 2" fill="none" />
      <rect x="4" y="16" width="72" height="46" rx="6" fill="#c5553f" />
      <rect x="11" y="22" width="44" height="33" rx="6" fill="#bfe8ea" />
      <circle cx="66" cy="31" r="3.5" fill="#fff" />
      <circle cx="66" cy="44" r="3.5" fill="#fff" />
      <rect y="62" width="80" height="14" fill="#9a6236" />
    </g>
  ),
  sofa: (
    <g {...o}>
      <path d="M12 62v8M100 62v8" strokeWidth="6" />
      <path d="M10 32V12Q10 0 22 0h68q12 0 12 12v20z" fill="#ef7f6b" />
      <rect x="8" y="30" width="96" height="24" rx="4" fill="#f79a86" />
      <path d="M56 30v24" />
      <path d="M0 26q0-8 8-8t8 8v36H0zM96 26q0-8 8-8t8 8v36H96z" fill="#ef7f6b" />
    </g>
  ),
  shelf: (
    <g {...o}>
      <rect width="72" height="120" fill="#9a6236" />
      <path d="M6 6h60v30H6zM6 43h60v30H6zM6 80h60v32H6z" fill="#5f3b20" />
      <path d="M10 12h9v24h-9zM32 14h8v22h-8zM46 49h9v24h-9zM10 88h12v24H10z" fill="#ef7f6b" />
      <path d="M19 9h10v27H19zM12 47h8v26h-8zM40 84h10v28H40z" fill="#5d9be0" />
      <path d="M44 10h9v26h-9zM22 52h12v21H22zM26 86h9v26h-9z" fill="#ffd84d" />
    </g>
  ),
  rug: <ellipse cx="64" cy="14" rx="64" ry="14" fill="#5d9be0" {...o} />,
  guitar: (
    <g {...o}>
      <path d="M16 0h8v50h-8z" fill="#5f3b20" />
      <path d="M20 40c14-4 16 10 11 18 14 12 5 36-11 36S-5 70 9 58C4 50 6 36 20 40z" fill="#e59a3c" />
      <circle cx="20" cy="62" r="6" fill="#3a2414" />
      <path d="M12 80h16" />
    </g>
  ),
  tree: (
    <g {...o}>
      <path d="M32 104h12v18H32z" fill="#9a6236" />
      <path d="M38 10 58 44H48l18 30H54l22 32H0l22-32H10l18-30H18z" fill="#3d8f57" />
      <path d="m38 0 3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#ffd84d" strokeWidth="1.5" />
      <g strokeWidth="1.5">
        <circle cx="32" cy="42" r="4" fill="#e5484d" />
        <circle cx="46" cy="62" r="4" fill="#ffd84d" />
        <circle cx="24" cy="78" r="4" fill="#8fd0f0" />
        <circle cx="54" cy="94" r="4" fill="#e5484d" />
      </g>
    </g>
  ),
};

export type Target = number | 'avatar';
export type RoomLook = Pick<HomeSettings, 'wall' | 'floor' | 'avatar' | 'avatarX' | 'items'>;

type Props = {
  room: RoomLook;
  id: string; // 한 화면에 여러 방이 있어도 벽지 무늬가 섞이지 않게
  className?: string;
  // 꾸미기 화면에서만: 고른 물건에 점선을 두르고, 누르면 알려 준다
  selected?: Target | null;
  onGrab?: (what: Target, e: React.PointerEvent<SVGElement>) => void;
};

export function MiniRoom({ room, id, className = '', selected = null, onGrab }: Props) {
  const avatar = avatarOf(room.avatar);
  const wall = WALLS[room.wall];
  const avatarY = (avatar.cropped ? 200 : 192) - avatar.h;
  const box = (what: Target, x: number, y: number, w: number, h: number) =>
    onGrab && (
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="transparent"
        stroke={selected === what ? '#2B50E6' : 'none'}
        strokeWidth="2.5"
        strokeDasharray="6 4"
        className="cursor-grab"
        onPointerDown={(e) => onGrab(what, e)}
      />
    );

  return (
    <svg viewBox="0 0 320 200" className={`block w-full ${className}`} aria-hidden>
      <defs>
        <pattern id={`wall-${id}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill={wall.wall} />
          <rect width="12" height="24" fill={wall.stripe} />
        </pattern>
      </defs>
      <rect width="320" height={FLOOR_Y} fill={`url(#wall-${id})`} />
      <rect y={FLOOR_Y} width="320" height={200 - FLOOR_Y} fill={FLOORS[room.floor].color} />
      <path d="M0 166h320M0 184h320M70 150v16M210 150v16M130 166v18M280 166v18M40 184v16M190 184v16" stroke={K} strokeOpacity=".18" strokeWidth="2" />
      <rect y={FLOOR_Y - 7} width="320" height="7" fill="#fff" stroke={K} strokeWidth="2" />
      {room.items.map((it, i) => (
        <g key={i} transform={`translate(${it.x} ${it.y})`}>
          {DRAWINGS[it.kind]}
          {box(i, 0, 0, ITEMS[it.kind].w, ITEMS[it.kind].h)}
        </g>
      ))}
      <image href={avatar.src} x={room.avatarX} y={avatarY} height={avatar.h} width={avatar.h} preserveAspectRatio="xMidYMax meet" />
      {box('avatar', room.avatarX + avatar.h * 0.18, avatarY, avatar.h * 0.64, avatar.h)}
    </svg>
  );
}
