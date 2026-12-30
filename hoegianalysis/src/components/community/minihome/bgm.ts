// 미니홈피 배경음악: 파일 없이 브라우저가 직접 내는 짧은 멜로디(직접 지은 곡)를 되풀이한다
// 숫자는 가운데 도에서 반음 몇 칸인지, null은 쉼
type Tune = { beat: number; lead: (number | null)[]; bass: number[] };

const TUNES: Tune[] = [
  { beat: 0.26, lead: [4, 7, 12, null, 11, 7, 9, null, 5, 9, 12, null, 11, 9, 7, null], bass: [-12, -5, -7, -5] },
  { beat: 0.19, lead: [9, 9, 12, 14, 16, null, 14, 12, 9, 12, 7, null, 5, 7, 9, null], bass: [-15, -8, -7, -5] },
  { beat: 0.38, lead: [0, null, 7, 3, null, 10, 8, null, 5, null, 8, 7, null, 3, 2, null], bass: [-12, -9, -7, -5] },
  { beat: 0.3, lead: [0, null, 3, null, 6, 5, 3, null, 0, null, -2, null, 3, 2, 0, null], bass: [-12, -14, -16, -17] },
];

export const tuneSeconds = (index: number) => TUNES[index % TUNES.length].beat * TUNES[index % TUNES.length].lead.length;

// 재생을 시작하고 멈추는 함수를 돌려준다. 브라우저 규칙상 누른 순간에 불러야 소리가 난다
export function playBgm(index: number): () => void {
  const tune = TUNES[index % TUNES.length];
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0.12;
  master.connect(ctx.destination);

  const note = (semi: number, at: number, length: number, type: OscillatorType, volume: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = 261.63 * 2 ** (semi / 12);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + length);
  };

  let step = 0;
  let next = ctx.currentTime + 0.05;
  const schedule = () => {
    while (next < ctx.currentTime + 1.5) {
      const semi = tune.lead[step % tune.lead.length];
      if (semi !== null) note(semi, next, tune.beat * 1.8, 'triangle', 1);
      if (step % 4 === 0) note(tune.bass[(step / 4) % tune.bass.length], next, tune.beat * 3.6, 'sine', 0.8);
      step += 1;
      next += tune.beat;
    }
  };
  schedule();
  const timer = setInterval(schedule, 400);
  return () => {
    clearInterval(timer);
    void ctx.close();
  };
}
