import { useEffect, useRef, useState } from 'react';
import { ROOM } from './homes';
import { CX, VIEW, isFree, type Thing } from './roomSpace';

// 방 안의 사람이 가구를 피해 산책하다가, 멈춰서 쉬고, 손을 흔든다.
// 그림이 앞모습뿐이라 몸은 늘 앞을 보고, 가는 쪽으로 기울며 발을 내디딘다.
// 움직임은 화면 요소에 바로 써서 부드럽게 하고, 가구 앞뒤가 바뀔 때만 다시 그린다
const SPEED = 0.36; // 1초에 가는 칸
const ACCEL = 0.7; // 출발하고 멈출 때 서서히
const STRIDE = 0.15; // 한 걸음의 길이 (칸)
const EDGE = 0.22;

type Spot = { x: number; z: number };

function clearLine(from: Spot, to: Spot, me: Thing, all: Thing[]): boolean {
  const n = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 0.06);
  for (let i = 1; i <= n; i++) if (!isFree({ ...me, x: from.x + ((to.x - from.x) * i) / n, z: from.z + ((to.z - from.z) * i) / n }, all)) return false;
  return true;
}

// 가구에 막히지 않고 곧게 갈 수 있는 곳. 뒷걸음질처럼 보이지 않게 되도록 옆이나 앞으로 간다
function pickGoal(at: Spot, me: Thing, all: Thing[]): Spot | null {
  const rnd = () => EDGE + Math.random() * (ROOM.size - EDGE * 2);
  let spare: Spot | null = null;
  for (let i = 0; i < 60; i++) {
    const to = { x: rnd(), z: rnd() };
    const far = Math.hypot(to.x - at.x, to.z - at.z);
    if (far < 0.5 || far > 1.8 || !clearLine(at, to, me, all)) continue;
    const across = Math.abs(to.x - to.z - (at.x - at.z));
    const away = at.x + at.z - (to.x + to.z);
    if (away < across * 0.8) return to;
    spare ??= to;
  }
  return spare;
}

// 한 발의 움직임. u가 0~1이면 바닥을 딛고 뒤로 밀려나고, 1~2면 들려서 앞으로 나간다
function foot(u: number): { reach: number; lift: number } {
  const t = ((u % 2) + 2) % 2;
  if (t < 1) return { reach: 0.5 - t, lift: 0 };
  return { reach: -0.5 * Math.cos((t - 1) * Math.PI), lift: Math.sin((t - 1) * Math.PI) };
}

export function useWander(alive: boolean, me: Thing, all: Thing[], orderOf: (person: Thing) => string) {
  const rootRef = useRef<SVGSVGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGGElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null); // 앞뒤 순서를 정할 때 쓰는 지금 자리
  const latest = useRef({ me, all, orderOf });
  latest.current = { me, all, orderOf };
  // 방을 새로 꾸미면 처음 자리에서 다시 시작한다
  const roomKey = JSON.stringify(all);

  useEffect(() => {
    setSpot(null);
    if (!alive || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { me: start } = latest.current;
    const at: Spot = { x: start.x, z: start.z };
    const flip = start.dir === 1 ? -1 : 1;
    let mode: 'wave' | 'rest' | 'walk' = 'wave';
    let until = 0;
    let goal: Spot = at;
    let order = '';
    let speed = 0;
    let steps = 0; // 지금까지 걸은 걸음 수 (발은 간 거리만큼만 움직여 미끄러지지 않는다)
    let raise = 1; // 손을 얼마나 들었는지
    let lean = 0;
    let last = 0;
    let frame = 0;
    let bubbleHalf = 0;
    let bubbleAt = 0; // 말풍선 크기를 잰 때

    const parts = new Map<string, SVGElement>();
    const part = (name: string) => {
      let el = parts.get(name);
      if (!el?.isConnected) {
        el = bodyRef.current?.querySelector<SVGElement>(`[data-part="${name}"]`) ?? undefined;
        if (el) parts.set(name, el);
      }
      return el;
    };
    const turn = (name: string, angle: number, dx = 0, dy = 0) => {
      const el = part(name);
      el?.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${angle.toFixed(2)} ${el.dataset.pivot})`);
    };
    // 왼팔·오른팔이 흔들리는 각도와, 오른손을 든 정도(0 내림 ~ 1 듦)
    const arms = (left: number, right: number, up: number, wave: number) => {
      turn('armleft', left);
      const raised = up > 0.5;
      turn('armrest', right + Math.min(1, up * 2) * 70);
      turn('armup', wave + (1 - Math.max(0, up * 2 - 1)) * 38);
      part('armrest')?.setAttribute('opacity', raised ? '0' : '1');
      part('armup')?.setAttribute('opacity', raised ? '1' : '0');
    };
    const place = (tilt: number, lift: number, stretch: number, now: number) => {
      const x = (at.x - at.z) * CX;
      const y = ((at.x + at.z) * CX) / 2;
      bodyRef.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${(y - lift).toFixed(2)}) rotate(${tilt.toFixed(2)}) scale(${(2 - stretch).toFixed(4)} ${stretch.toFixed(4)})`);
      shadowRef.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      const bubble = bubbleRef.current;
      const width = rootRef.current?.clientWidth;
      if (!bubble || !width) return;
      if (now - bubbleAt > 400) {
        bubbleHalf = bubble.offsetWidth / 2;
        bubbleAt = now;
      }
      // 말풍선은 방 그림 밖으로 나가지 않고, 꼬리만 사람을 가리킨다
      const px = ((x - VIEW.x) / VIEW.w) * width;
      const left = Math.max(bubbleHalf + 4, Math.min(width - bubbleHalf - 4, px));
      bubble.style.left = `${left.toFixed(1)}px`;
      bubble.style.top = `${(((y - 97 - VIEW.y) / VIEW.h) * width * (VIEW.h / VIEW.w)).toFixed(1)}px`;
      bubble.style.setProperty('--tail', `${(px - left).toFixed(1)}px`);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (!until) until = now + 1500 + Math.random() * 2000;

      const [dx, dz] = [goal.x - at.x, goal.z - at.z];
      const left = Math.hypot(dx, dz);
      let side = 0; // 화면에서 가는 방향
      let down = 0;
      if (mode === 'walk') {
        speed = Math.min(SPEED, speed + ACCEL * dt, Math.max(0.05, Math.sqrt(2 * ACCEL * left)));
        const go = Math.min(left, speed * dt);
        if (left > 0.0001) {
          side = (dx - dz) / left;
          down = (dx + dz) / left;
          at.x += (dx / left) * go;
          at.z += (dz / left) * go;
        }
        steps += go / STRIDE;
        if (left - go < 0.003) {
          mode = Math.random() < 0.55 ? 'wave' : 'rest';
          until = now + 1800 + Math.random() * 2600;
        }
      } else {
        speed = Math.max(0, speed - ACCEL * 2 * dt);
        if (now > until) {
          const next = pickGoal(at, latest.current.me, latest.current.all);
          if (next) {
            goal = next;
            mode = 'walk';
          } else {
            mode = mode === 'rest' ? 'wave' : 'rest';
            until = now + 2500;
          }
        }
      }

      const gait = Math.min(1, speed / (SPEED * 0.5)); // 출발과 멈춤에서는 보폭이 작다
      const ease = (rate: number) => 1 - Math.exp(-rate * dt);
      lean += (side * 2 * gait - lean) * ease(6);
      const wantUp = mode === 'wave' ? 1 : 0;
      raise += Math.sign(wantUp - raise) * Math.min(Math.abs(wantUp - raise), dt * 3.2);

      const L = foot(steps);
      const R = foot(steps + 1);
      for (const [name, f] of [['legl', flip === 1 ? L : R], ['legr', flip === 1 ? R : L]] as const) {
        // 옆으로 갈 때는 다리가 벌어지고, 앞뒤로 갈 때는 발이 위아래로 엇갈린다
        const x = f.reach * STRIDE * CX * side * flip * gait;
        const y = (f.reach * STRIDE * CX * down * gait) / 2;
        turn(name, (-x / 26) * (180 / Math.PI), 0, y - f.lift * 2.8 * gait);
      }
      const swing = Math.sin(steps * Math.PI) * 9 * gait;
      const breath = Math.sin(now / 620);
      arms(swing + breath, -swing + breath, raise * raise * (3 - 2 * raise), mode === 'wave' ? 11 * Math.sin(now / 120) : 0);
      // 발이 스칠 때 몸이 살짝 올라간다
      const bob = Math.abs(Math.sin(steps * Math.PI)) * 1.3 * gait;
      place(lean, bob, 1 + breath * 0.005 * (1 - gait), now);

      const o = latest.current.orderOf({ ...latest.current.me, ...at });
      if (o !== order) {
        order = o;
        setSpot({ ...at });
      }
    };

    // 화면에 보이는 방만 움직인다
    const seen = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entries[entries.length - 1].isIntersecting) frame = requestAnimationFrame(tick);
    });
    if (rootRef.current) seen.observe(rootRef.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      // 손을 든 처음 모습으로 돌려놓는다
      at.x = start.x;
      at.z = start.z;
      place(0, 0, 1, 0);
      turn('legl', 0);
      turn('legr', 0);
      arms(0, 0, 1, 0);
    };
  }, [alive, roomKey]);

  return { rootRef, bodyRef, shadowRef, bubbleRef, spot };
}
