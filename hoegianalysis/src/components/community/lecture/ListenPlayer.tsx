'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SlideCanvas } from './SlideCanvas';
import { BAF504, BAF504_SCENES, CHAPTERS, chapterScript, fullScript, sceneScript, type Scene } from '@/lib/lectures/baf504';

// 「틀어놓고 듣는 강의」 플레이어: 장면마다 요점이 하나씩 켜지고, 자막(과 브라우저 음성)이 끝나면 다음 장면으로 넘어간다.
// 장면 그림은 1600×900 회기랩 포스터 캔버스(SlideCanvas)에 그린다.

const SCENES = BAF504_SCENES;

// 챕터 색 → 회기랩 포스터 색 (태그 스티커 바탕, 글자색)
const TONES = {
  white: { bg: 'bg-white', fg: 'text-ink' },
  cube: { bg: 'bg-cube', fg: 'text-white' },
  sticker: { bg: 'bg-sticker', fg: 'text-ink' },
  seal: { bg: 'bg-seal', fg: 'text-white' },
  blue: { bg: 'bg-stickerBlue', fg: 'text-white' },
  ink: { bg: 'bg-ink', fg: 'text-white' },
} as const;
const chapterOf = (s: Scene) => CHAPTERS.findIndex((c) => c.id === s.ch);
const tone = (s: Scene) => TONES[CHAPTERS[chapterOf(s)].tone];
const isChapterStart = (i: number) => i === 0 || SCENES[i - 1].ch !== SCENES[i].ch;
const sayOf = sceneScript;

// 이어 듣기: 전체 이어서(끝나면 처음부터) / 이 챕터만 반복 / 장면마다 멈춤
type Mode = 'all' | 'chapter' | 'scene';

const sentences = (t: string) => (t.match(/[^.?!]+[.?!]?\s*/g) ?? [t]).map((x) => x.trim()).filter(Boolean);
const estimate = (t: string, speed: number) => t.length / 4.6 / speed; // 초

// 일레븐랩스(Anna Kim, Multilingual v2)로 만든 장면별 음성. 길이(초)는 자막·요점 타이밍에 쓴다.
const audioSrc = (i: number) => `/lectures/baf504/${String(i + 1).padStart(2, '0')}.mp3`;
// 문장마다 실제 음성에서 말이 시작되는 시각(초). 문장 사이 쉬는 구간을 찾아 뽑았다.
const SUB_AT: number[][] = [
  [0, 4.19, 6.43, 10.17, 17.73, 22.89, 29.13],
  [0, 2.31, 8.59, 16.65, 26.07, 31.13],
  [0, 2.23, 3.75, 10.73, 13.11, 17.57, 26.03, 32.41, 34.11],
  [0, 3.73, 9.17, 11.73, 17.49, 23.01, 38.99],
  [0, 6.65, 16.35, 18.57, 30.31, 36.51],
  [0, 3.29, 5.79, 11.81, 21.63, 24.35, 26.97, 33.69, 38.07],
  [0, 3.77, 9.49, 21.03, 26.55, 32.91, 39.71, 44.49],
  [0, 4.75, 14.73, 19.61, 24.83, 28.13],
  [0, 4.41, 6.65, 19.85, 22.85, 30.51, 39.09],
  [0, 2.13, 4.27, 9.81, 13.77, 18.39, 24.75, 31.05, 42.19, 45.41],
  [0, 4.15, 11.45, 16.25, 25.15, 28.85, 34.61],
  [0, 3.45, 5.15, 7.67, 15.73, 21.15, 24.39, 34.17, 38.49, 44.05, 45.97, 49.03],
  [0, 1.79, 6.37, 10.03, 20.23, 24.13, 27.27, 33.15, 41.75, 58.51],
  [0, 2.01, 6.59, 11.23, 17.99, 26.09, 34.93, 37.41, 46.77],
  [0, 2.71, 12.79, 16.17, 20.75, 28.43, 37.27, 47.57],
  [0, 2.01, 4.07, 5.87, 15.87, 20.91, 35.61, 49.81],
  [0, 3.43, 13.75, 20.87, 28.55, 33.49, 40.21, 45.69],
  [0, 2.39, 9.41, 13.71, 20.09, 23.55, 25.43, 38.39, 51.21, 58.17],
  [0, 2.41, 5.91, 17.65, 28.71, 32.79, 42.03],
  [0, 3.53, 9.03, 15.77, 25.09, 30.25, 32.61, 37.71, 40.79, 42.93],
  [0, 6.61, 12.99, 20.33, 22.51, 27.31, 38.01, 42.49, 44.97],
  [0, 4.21, 15.11, 19.49, 22.99, 32.87],
  [0, 3.77, 7.69, 9.33, 16.95, 25.77, 31.63, 43.75, 47.23, 57.23, 61.07],
  [0, 1.93, 4.79, 16.09, 18.75, 20.25, 27.15, 28.73, 44.79],
  [0, 4.13, 6.65, 13.35, 16.71, 29.61, 33.39, 45.57],
  [0, 7.47, 13.05, 27.07, 35.57, 41.77],
  [0, 2.69, 6.25, 13.73, 25.45, 27.55, 37.31],
  [0, 3.85, 13.15, 25.67, 30.57, 32.81, 39.91],
  [0, 3.55, 7.55, 17.09, 26.85, 35.81, 46.51, 56.07],
  [0, 1.89, 11.81, 19.45, 31.83, 34.27],
  [0, 3.57, 5.19, 11.73, 19.67, 31.83, 38.39, 46.57, 51.15, 57.19],
  [0, 2.07, 15.87, 20.57, 24.79, 31.27, 41.61, 53.61],
  [0, 3.49, 5.75, 7.79, 16.35, 27.43, 29.55, 42.25],
  [0, 1.77, 5.29, 7.21, 23.07, 29.15, 30.45, 32.63, 42.75, 45.35, 51.77],
  [0, 2.17, 3.83, 6.21, 18.07, 19.77, 29.35, 35.11, 43.61, 46.15, 54.37],
  [0, 2.89, 10.35, 13.41, 21.81, 28.03, 31.97, 43.17],
  [0, 5.79, 18.55, 24.23, 30.87, 44.67, 53.27, 58.15],
  [0, 2.43, 12.09, 21.67, 27.99, 33.39, 49.99],
  [0, 1.85, 3.41, 5.99, 16.73, 36.75],
  [0, 3.05, 10.91, 15.47, 22.55, 25.07, 34.51, 39.63],
];
const AUDIO_SEC = [38.3, 37.2, 36.8, 46.6, 39.5, 46.3, 46.9, 41.6, 44.4, 48.1, 37.1, 58.1, 68.2, 55.1, 53.0, 53.9, 53.1, 65.0, 48.3, 55.8, 49.9, 41.6, 68.1, 53.7, 53.6, 55.4, 45.8, 48.6, 60.6, 51.1, 65.0, 58.6, 57.9, 59.5, 60.4, 52.4, 63.3, 54.0, 48.3, 41.0];

// <b>, <sub>가 든 원본 문장 그대로 (정적 데이터만 들어온다)
function Rich({ html, className = '' }: { html: string; className?: string }) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const RICH = '[&_b]:rounded-[6px] [&_b]:bg-sticker/80 [&_b]:px-[6px] [&_b]:font-black [&_sub]:text-[0.65em]';

export function ListenPlayer() {
  const [idx, setIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [voice, setVoice] = useState(true);
  const [mode, setMode] = useState<Mode>('all');
  const [revealed, setRevealed] = useState(99);
  const [sub, setSub] = useState('');
  const [run, setRun] = useState(0); // 같은 장면을 처음부터 다시 틀 때 올린다
  const [copied, setCopied] = useState('');
  const [listOpen, setListOpen] = useState(false);
  // 일시정지한 장면 번호. 다시 재생하면 이 장면은 멈춘 자리부터 이어 듣는다
  const pausedAt = useRef(-1);
  const [barFrom, setBarFrom] = useState(0); // 진행 막대를 이어서 그릴 시작 지점(초)
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const scene = SCENES[idx];
  const say = sayOf(idx);
  const itemCount = (scene.q ? 1 : 0) + (scene.steps?.length ?? 0) + (scene.pts?.length ?? 0) + (scene.cards?.length ?? 0) + (scene.table ? 1 : 0) + (scene.ans ? 1 : 0) + (scene.key ? 1 : 0);
  const duration = voice ? AUDIO_SEC[idx] / speed : estimate(say, speed);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 장면 재생: 요점 순서대로 켜기 + 자막/음성 + 끝나면 다음 장면
  useEffect(() => {
    const ss = sentences(say);
    if (!playing) {
      // 일시정지면 보던 자막과 요점을 그대로 둔다
      if (pausedAt.current === idx) return;
      setRevealed(99);
      setSub(ss[0] ?? '');
      return;
    }
    const resume = pausedAt.current === idx;
    pausedAt.current = -1;
    if (!resume) setBarFrom(0);
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(() => alive && fn(), ms));

    setRevealed(0);
    // 요점 k번째가 켜지는 문장 번호: 요점을 문장들 사이에 고르게 놓되, 마지막 요점은 마지막 문장에서 켜진다
    const n = ss.length;
    const sentenceOf = (k: number) => Math.min(n - 1, Math.floor(((k + 1) * n) / (itemCount + 1)));
    const timedReveals = () => {
      for (let k = 0; k < itemCount; k++) {
        const at = ss.slice(0, sentenceOf(k)).reduce((x, t) => x + t.length, 0) / say.length;
        later(() => setRevealed((r) => Math.max(r, k + 1)), at * duration * 1000 + 300);
      }
    };

    const finish = () => {
      setRevealed(99);
      later(() => {
        const m = modeRef.current;
        if (m === 'scene') return setPlaying(false);
        const last = idx === SCENES.length - 1;
        if (m === 'chapter' && (last || SCENES[idx + 1].ch !== scene.ch)) {
          // 이 챕터의 첫 장면으로 돌아간다
          let j = idx;
          while (j > 0 && SCENES[j - 1].ch === scene.ch) j--;
          setIdx(j);
        } else setIdx(last ? 0 : idx + 1);
        setRun((n) => n + 1);
      }, 1500 / speed);
    };

    // 자막을 문장 길이 비율로 시간만 따라 넘긴다 (소리를 끈 때, 재생이 막힌 때)
    const timedSubs = () => {
      let acc = 0;
      ss.forEach((t) => {
        const at = acc;
        later(() => setSub(t), at * 1000);
        acc += (t.length / say.length) * duration;
      });
    };

    const a = audioRef.current;
    let tick: ReturnType<typeof setInterval> | undefined;
    if (voice && a) {
      if (!(resume && a.src.endsWith(audioSrc(idx)))) a.src = audioSrc(idx);
      a.playbackRate = speed;
      a.onended = () => alive && finish();
      // 자막은 오디오의 실제 재생 위치를 보고 고른다
      const at = SUB_AT[idx];
      const syncSub = () => {
        const t = a.currentTime;
        let k = 0;
        while (k + 1 < at.length && at[k + 1] <= t) k++;
        setSub(ss[Math.min(k, ss.length - 1)] ?? '');
        // 화면 요점도 지금 읽는 문장까지만 켠다
        let shown = 0;
        while (shown < itemCount && sentenceOf(shown) <= k) shown++;
        setRevealed((r) => Math.max(r, shown));
      };
      if (resume) syncSub();
      else setSub(ss[0] ?? '');
      tick = setInterval(() => alive && syncSub(), 100);
      // 자동 재생이 막히거나 파일을 못 읽으면 소리 없이 시간만 흘려 넘긴다
      const fallback = () => {
        if (tick) clearInterval(tick);
        timedSubs();
        timedReveals();
        later(finish, duration * 1000);
      };
      a.onerror = fallback;
      a.play().catch(fallback);
    } else {
      timedSubs();
      timedReveals();
      later(finish, duration * 1000);
    }

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      if (tick) clearInterval(tick);
      if (a) {
        a.onended = null;
        a.onerror = null;
        a.pause();
      }
    };
    // run: 같은 장면 다시 틀기
  }, [idx, playing, speed, voice, run, scene, say, itemCount, duration]);

  const go = useCallback((i: number) => {
    setStarted(true);
    pausedAt.current = -1;
    setBarFrom(0);
    setIdx(Math.max(0, Math.min(SCENES.length - 1, i)));
    setRun((n) => n + 1);
  }, []);
  // 이전/다음: 빠르게 연달아 눌러도 한 칸씩 움직이도록 직전 값에서 센다
  const step = useCallback((d: number) => {
    setStarted(true);
    pausedAt.current = -1;
    setBarFrom(0);
    setIdx((i) => Math.max(0, Math.min(SCENES.length - 1, i + d)));
    setRun((n) => n + 1);
  }, []);

  const start = () => {
    // iOS 사파리는 사용자가 누른 그 순간에 재생을 한 번 시작해야 소리가 풀린다
    const a = audioRef.current;
    if (voice && a) {
      if (!(pausedAt.current === idx && a.src.endsWith(audioSrc(idx)))) a.src = audioSrc(idx);
      a.play().catch(() => {});
    }
    setStarted(true);
    setPlaying(true);
    setRun((n) => n + 1);
  };
  const toggle = () => {
    if (!started || !playing) return start();
    pausedAt.current = idx;
    const a = audioRef.current;
    if (voice && a) setBarFrom(a.currentTime / speed);
    setPlaying(false);
  };

  // 단축키: 스페이스 = 재생/정지, ←/→ = 이전/다음
  const keyRef = useRef({ toggle, step });
  keyRef.current = { toggle, step };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      const k = keyRef.current;
      if (e.code === 'Space') {
        e.preventDefault();
        k.toggle();
      } else if (e.key === 'ArrowRight') k.step(1);
      else if (e.key === 'ArrowLeft') k.step(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const copyScript = async (which: 'all' | 'chapter') => {
    const text = which === 'all' ? fullScript() : chapterScript(scene.ch);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which === 'all' ? '전체 대본 복사됨!' : `${CHAPTERS[chapterOf(scene)].name} 대본 복사됨!`);
    } catch {
      setCopied('복사 실패');
    }
    setTimeout(() => setCopied(''), 2500);
  };

  const btn = 'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] border-2 border-ink px-3 text-[14px] font-bold shadow-[0_3px_0_#000] active:translate-y-[2px] active:shadow-[0_1px_0_#000]';

  return (
    <div className="flex flex-col gap-3">
      <audio ref={audioRef} preload="auto" className="hidden" />
      {/* 화면 */}
      <div className="relative overflow-hidden rounded-[14px] border-2 border-ink shadow-[0_5px_0_#000]">
        <SlideCanvas index={idx} total={SCENES.length} deckTitle={`${BAF504.title} — ${BAF504.subtitle}`}>
          <SceneView scene={scene} index={idx} revealed={revealed} />
        </SlideCanvas>
        {/* 장면 진행 막대 */}
        <div className="absolute inset-x-0 bottom-0 h-[5px] bg-ink/10">
          <div
            key={`${idx}-${run}-${playing}`}
            className="h-full bg-cube"
            style={playing ? { width: '100%', animation: `hl-grow ${duration}s linear -${barFrom}s` } : { width: `${Math.min(100, (barFrom / duration) * 100)}%` }}
          />
        </div>
        {!started && (
          <div className="absolute inset-0 grid place-items-center bg-lime/90 p-4 text-center">
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              <p className="font-latin text-[11px] font-semibold tracking-[0.2em] text-seal sm:text-[13px]">BAF504 · FINAL REVIEW</p>
              <h2 className="text-[20px] font-black leading-tight sm:text-[30px]">투자분석 기말 대비 강의</h2>
              <p className="text-[12px] text-inkMuted sm:text-[14px]">
                {CHAPTERS.length}개 챕터 · {SCENES.length}개 장면 · 약 35분 · 끝까지 자동으로 이어집니다
              </p>
              <button type="button" onClick={start} className={`${btn} mt-1 bg-sticker px-6 text-[16px]`}>
                ▶ 시작하기
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 자막 */}
      <div aria-live="polite" className="grid min-h-[96px] place-items-center rounded-[12px] border-2 border-ink bg-ink px-5 py-4 text-center text-white sm:px-8">
        {/* keep-all: 한국어를 글자 중간이 아니라 어절 단위로 끊는다. balance: 줄 길이를 고르게 */}
        <p className="max-w-[34em] text-[16px] font-bold leading-[1.6] tracking-[-0.01em] [text-wrap:balance] [word-break:keep-all] sm:text-[19px]">{sub}</p>
      </div>

      {/* 조작 */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => step(-1)} className={`${btn} bg-white`} aria-label="이전 장면">
          ⏮ 이전
        </button>
        <button type="button" onClick={toggle} className={`${btn} min-w-[104px] bg-cube text-white`}>
          {playing ? '⏸ 일시정지' : '▶ 재생'}
        </button>
        <button type="button" onClick={() => step(1)} className={`${btn} bg-white`} aria-label="다음 장면">
          다음 ⏭
        </button>
        <label className={`${btn} cursor-pointer bg-white`}>
          속도
          <select value={speed} onChange={(e) => setSpeed(+e.target.value)} className="bg-transparent font-latin font-semibold outline-none">
            {[0.8, 1, 1.2, 1.5].map((v) => (
              <option key={v} value={v}>
                {v.toFixed(1)}×
              </option>
            ))}
          </select>
        </label>
        <label className={`${btn} cursor-pointer ${voice ? 'bg-sticker' : 'bg-white'}`}>
          <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} className="accent-ink" /> 소리 읽기
        </label>
        <label className={`${btn} cursor-pointer bg-white`}>
          이어 듣기
          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)} className="bg-transparent font-bold outline-none">
            <option value="all">전체 자동 이어서</option>
            <option value="chapter">이 챕터만 반복</option>
            <option value="scene">장면마다 멈춤</option>
          </select>
        </label>
        <button type="button" onClick={() => copyScript('chapter')} className={`${btn} bg-white`}>
          📋 이 챕터 대본 복사
        </button>
        <button type="button" onClick={() => copyScript('all')} className={`${btn} bg-white`}>
          📋 전체 대본 복사
        </button>
        {copied && <span className="text-[13px] font-bold text-cube">{copied}</span>}
      </div>

      {/* 챕터 바로가기: 누르면 그 챕터부터 끝까지(또는 반복 설정대로) 이어서 재생 */}
      <nav aria-label="챕터" className="flex flex-wrap gap-1.5">
        {CHAPTERS.map((c, ci) => {
          const first = SCENES.findIndex((x) => x.ch === c.id);
          const cur = scene.ch === c.id;
          const tt = TONES[c.tone];
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                go(first);
                if (!playing) start();
              }}
              className={`min-h-[40px] rounded-full border-2 border-ink px-3 text-[13px] font-black ${cur ? `${tt.bg} ${tt.fg} shadow-[0_3px_0_#000]` : 'bg-white'}`}
            >
              <span className="font-latin">{ci}</span> {c.name}
            </button>
          );
        })}
      </nav>

      {/* 장면 목록 */}
      <section className="rounded-[14px] border-2 border-ink bg-white">
        <button type="button" onClick={() => setListOpen((o) => !o)} className="flex min-h-[48px] w-full items-center justify-between px-4 text-left text-[15px] font-black">
          <span>
            장면 목록 <span className="font-latin text-[13px] font-semibold text-inkMuted">{String(idx + 1).padStart(2, '0')} / {SCENES.length}</span>
          </span>
          <span aria-hidden className={`transition-transform ${listOpen ? 'rotate-90' : ''}`}>
            ›
          </span>
        </button>
        {listOpen && (
          <ol className="flex flex-col gap-1.5 border-t-2 border-ink p-2">
            {SCENES.map((s, i) => {
              const t = tone(s);
              return (
                <li key={i}>
                  {isChapterStart(i) && <p className="mb-1 mt-2 px-2.5 font-latin text-[11px] font-semibold tracking-[0.15em] text-seal">CHAPTER {chapterOf(s)} · {CHAPTERS[chapterOf(s)].name}</p>}
                  <button
                    type="button"
                    onClick={() => {
                      go(i);
                      if (!playing) start();
                    }}
                    className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-[10px] border-2 px-2.5 py-1.5 text-left text-[14px] ${i === idx ? 'border-ink bg-[#FFF6D6] font-black' : 'border-transparent hover:border-ink/30'}`}
                  >
                    <span className="w-6 shrink-0 text-right font-latin text-[12px] font-semibold text-inkMuted">{i + 1}</span>
                    <span className={`shrink-0 rounded-full border-2 border-ink px-2 py-px text-[11px] font-black ${t.bg} ${t.fg}`}>{s.tag}</span>
                    <span className="min-w-0 truncate">{s.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <p className="text-[12.5px] leading-relaxed text-inkMuted">
        ※ 목소리는 일레븐랩스 음성(Anna)으로 미리 녹음해 두었어요. &ldquo;소리 읽기&rdquo;를 끄면 자막만 넘어갑니다. 이어 듣기 &ldquo;전체 자동 이어서&rdquo;면 챕터가 끝나도 다음 챕터로 넘어갑니다. 단축키: 스페이스 = 재생/정지, ←/→ = 이전/다음.
      </p>
    </div>
  );
}

/* ───────────────────────── 장면 한 장 (1600×900 캔버스 기준 크기) ───────────────────────── */

function SceneView({ scene: s, index, revealed }: { scene: Scene; index: number; revealed: number }) {
  const t = tone(s);
  const c = chapterOf(s);
  let n = 0; // 요점이 켜지는 순번
  const on = () => (n++ < revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3');
  // 글이 많을수록 글자를 줄인다 (1600×900 안에 들어가도록)
  const load = (s.q ? 1.5 : 0) + (s.steps?.length ?? 0) + (s.pts?.length ?? 0) + (s.table ? 3 : 0) + (s.ans ? 1 : 0) + (s.f ? 1 : 0) + (s.cards ? 4 : 0);
  const dense = load >= 7;
  const body = s.table ? 'text-[24px]' : dense ? 'text-[26px]' : load >= 5 ? 'text-[29px]' : 'text-[32px]';

  return (
    <div className="flex h-full gap-12">
      <div className={`flex min-w-0 flex-1 flex-col justify-center ${dense ? 'gap-[14px]' : 'gap-5'}`}>
        <div>
          <p className="flex items-center gap-3">
            <span className={`inline-block rounded-full border-[3px] border-ink px-5 py-1 text-[22px] font-black ${t.bg} ${t.fg}`}>{s.tag}</span>
            {isChapterStart(index) && <span className="font-latin text-[18px] font-semibold tracking-[0.18em] text-seal">CHAPTER {c} · {CHAPTERS[c].name}</span>}
          </p>
          <h2 className={`${dense ? 'mt-2 text-[44px]' : 'mt-3 text-[52px]'} font-black leading-[1.15] tracking-[-0.03em]`}>{s.title}</h2>
        </div>

        {s.q && (
          <div className={`rounded-[14px] border-[3px] border-dashed border-ink bg-white/70 px-5 py-2.5 text-[23px] font-bold leading-[1.4] transition-all duration-500 ${on()}`}>
            <span className="mr-2 rounded-[6px] bg-ink px-2 py-0.5 text-[18px] font-black text-white">문제</span>
            <Rich html={s.q} className="[&_sub]:text-[0.65em]" />
          </div>
        )}

        {s.f && (
          <div className="self-start rounded-[16px] border-[3px] border-ink bg-white px-7 py-2.5 text-[34px] font-black shadow-[0_6px_0_#000]">
            <Rich html={s.f} className="[&_sub]:text-[0.6em]" />
          </div>
        )}

        {s.steps && (
          <ol className={`flex flex-col ${dense ? 'gap-[8px]' : 'gap-[12px]'}`}>
            {s.steps.map((x, i) => (
              <li key={i} className={`flex gap-4 ${body} font-bold leading-[1.38] transition-all duration-500 ${on()}`}>
                <span aria-hidden className={`grid h-[1.35em] w-[1.35em] shrink-0 place-items-center rounded-full border-[3px] border-ink font-latin text-[0.8em] font-semibold ${t.bg} ${t.fg}`}>
                  {i + 1}
                </span>
                <Rich html={x} className={RICH} />
              </li>
            ))}
          </ol>
        )}

        {s.cards && (
          <div className="grid grid-cols-2 gap-4">
            {s.cards.map(([h, cb], i) => (
              <div key={i} className={`rounded-[18px] border-[3px] border-ink bg-white px-5 py-3 shadow-[0_6px_0_#000] transition-all duration-500 ${on()}`}>
                <p className="text-[27px] font-black">{h}</p>
                <p className="mt-1.5 text-[21px] font-bold leading-[1.42]">
                  <Rich html={cb} className={RICH} />
                </p>
              </div>
            ))}
          </div>
        )}

        {s.table && (
          <table className={`w-full border-collapse text-center text-[23px] font-bold transition-opacity duration-500 ${on()}`}>
            <thead>
              <tr>
                {s.table.h.map((h) => (
                  <th key={h} className="border-[3px] border-ink bg-cube px-3 py-1.5 text-white">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.table.r.map((r, i) => (
                <tr key={i}>
                  {r.map((cell, j) => (
                    <td key={j} className="border-[3px] border-ink bg-white px-3 py-1">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {s.pts && (
          <ul className={`flex flex-col ${dense ? 'gap-[8px]' : 'gap-[12px]'}`}>
            {s.pts.map((x, i) => (
              <li key={i} className={`flex gap-4 ${body} font-bold leading-[1.38] transition-all duration-500 ${on()}`}>
                <span aria-hidden className={`mt-[0.4em] h-[16px] w-[16px] shrink-0 rounded-[5px] border-[3px] border-ink ${t.bg}`} />
                <Rich html={x} className={RICH} />
              </li>
            ))}
          </ul>
        )}

        {s.ans && (
          <div className={`self-start rounded-[14px] border-[3px] border-ink bg-sticker px-5 py-2 text-[25px] font-black leading-[1.35] shadow-[0_5px_0_#000] transition-all duration-500 ${on()}`}>
            ✔ <Rich html={s.ans} className="[&_sub]:text-[0.65em]" />
          </div>
        )}

        {s.key && (
          <p className={`self-start border-b-[6px] border-sticker text-[24px] font-black transition-all duration-500 ${on()}`}>
            <span className="mr-2 font-latin text-[16px] font-semibold tracking-[0.15em] text-seal">한 줄로 기억하기</span>
            {s.key}
          </p>
        )}
      </div>

      {s.svg && <div className="flex w-[32%] shrink-0 items-center">{VIZ[s.svg]}</div>}
    </div>
  );
}

/* ───────────────────────── 그림 3장 (포스터 색으로 다시 그림) ───────────────────────── */

const axes = (
  <>
    <line x1="30" y1="200" x2="282" y2="200" stroke="#000" strokeWidth="3" />
    <line x1="30" y1="200" x2="30" y2="16" stroke="#000" strokeWidth="3" />
  </>
);

const VIZ: Record<NonNullable<Scene['svg']>, React.ReactNode> = {
  cal: (
    <svg viewBox="0 0 300 230" className="w-full rounded-[18px] border-[3px] border-ink bg-white p-2 shadow-[0_6px_0_#000]" fontWeight={700}>
      {axes}
      <path d="M60 190 Q90 80 220 50" stroke="#4c5230" fill="none" strokeWidth="2.5" strokeDasharray="6 5" />
      <line x1="30" y1="160" x2="260" y2="25" stroke="#2B50E6" strokeWidth="5" />
      <circle cx="150" cy="92" r="8" fill="#F2D80E" stroke="#000" strokeWidth="2.5" />
      <text x="160" y="104" fontSize="14">탄젠트 P</text>
      <circle cx="30" cy="160" r="6" fill="#c8322b" />
      <text x="40" y="178" fontSize="13">r_f</text>
      <text x="150" y="20" fill="#2B50E6" fontSize="13">CAL (기울기 = Sharpe)</text>
      <text x="268" y="218" fontSize="13">σ</text>
      <text x="36" y="28" fontSize="13">E[r]</text>
    </svg>
  ),
  sml: (
    <svg viewBox="0 0 300 230" className="w-full rounded-[18px] border-[3px] border-ink bg-white p-2 shadow-[0_6px_0_#000]" fontWeight={700}>
      {axes}
      <line x1="30" y1="150" x2="270" y2="40" stroke="#2B50E6" strokeWidth="5" />
      <circle cx="160" cy="58" r="8" fill="#F2D80E" stroke="#000" strokeWidth="2.5" />
      <text x="62" y="44" fontSize="13">α&gt;0 저평가(매수)</text>
      <circle cx="190" cy="128" r="8" fill="#c8322b" stroke="#000" strokeWidth="2.5" />
      <text x="168" y="156" fill="#c8322b" fontSize="13">α&lt;0 고평가</text>
      <circle cx="30" cy="150" r="6" fill="#000" />
      <text x="40" y="168" fontSize="13">r_f</text>
      <circle cx="150" cy="95" r="6" fill="#fff" stroke="#000" strokeWidth="2.5" />
      <text x="90" y="116" fontSize="12">시장(β=1)</text>
      <text x="270" y="218" fontSize="13">β</text>
      <text x="246" y="36" fill="#2B50E6" fontSize="14">SML</text>
    </svg>
  ),
  emh: (
    <svg viewBox="0 0 300 230" className="w-full" fontWeight={800}>
      <rect x="10" y="10" width="280" height="210" rx="16" fill="#fff" stroke="#000" strokeWidth="3" />
      <rect x="40" y="52" width="220" height="156" rx="16" fill="#4C78F5" stroke="#000" strokeWidth="3" />
      <rect x="76" y="98" width="148" height="96" rx="16" fill="#F2D80E" stroke="#000" strokeWidth="3" />
      <text x="150" y="146" textAnchor="middle" fontSize="18">Weak</text>
      <text x="150" y="168" textAnchor="middle" fontSize="12">과거가격</text>
      <text x="150" y="82" textAnchor="middle" fill="#fff" fontSize="14">Semi-strong (+공개정보)</text>
      <text x="150" y="38" textAnchor="middle" fontSize="14">Strong (+내부정보)</text>
    </svg>
  ),
};
