'use client';

import { useEffect, useRef, useState } from 'react';

// 회기분석 모토(/we-can)의 포스터를 발표 마지막 장 크기(1600×900 캔버스)로 옮긴 것.
// 원본 WeCanPoster는 화면 폭(vw)에 맞춰 글자 크기가 바뀌어서, 고정 크기 캔버스에는 따로 둔다
const SCRAMBLED = ['#c8322b', '#FFFFFF', '#2fbf6a', '#FF8F2E', '#8fb0ff', '#c8322b', '#F2D80E', '#2fbf6a', '#FFFFFF'];
const SOLVED = '#F2D80E';

const rise = (delay: number) => ({ animation: `word-rise 0.7s cubic-bezier(.2,1.3,.4,1) ${delay}s both` });

type Phase = 'idle' | 'solving' | 'solved';

export function WeCanSlide() {
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const timer = useRef<number>(0);

  useEffect(() => {
    setPhase('idle');
    return () => clearTimeout(timer.current);
  }, [run]);

  function solve() {
    if (phase !== 'idle') return;
    setPhase('solving');
    timer.current = window.setTimeout(() => setPhase('solved'), 1300);
  }

  const solving = phase !== 'idle';

  return (
    <section
      key={run}
      aria-label="We can do it. We can make everything we imagine."
      className="relative grid min-h-[720px] grid-cols-[1fr_520px] py-16 items-center gap-16 overflow-hidden rounded-[28px] border-[4px] border-ink bg-cube px-20 text-white shadow-[0_10px_0_#000]"
      style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.16) 2px, transparent 2px)', backgroundSize: '26px 26px' }}
    >
      <div>
        <p className="mb-8 inline-block -rotate-1 rounded-full border-[3px] border-ink bg-white px-5 py-1.5 font-latin text-[18px] font-semibold tracking-[0.18em] text-ink">
          HOEGI ANALYSIS · MOTTO
        </p>
        <p aria-hidden className="text-[150px] font-black leading-[0.98] tracking-[-0.035em]">
          <span className="inline-block" style={rise(0.1)}>We</span> <span className="inline-block" style={rise(0.3)}>can</span>
          <br />
          <span className="inline-block text-sticker [text-shadow:7px_7px_0_#000]" style={rise(0.55)}>
            do
          </span>{' '}
          <span className="inline-block text-sticker [text-shadow:7px_7px_0_#000]" style={rise(0.75)}>
            it.
          </span>
        </p>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={solve}
          disabled={solving}
          aria-label="큐브를 눌러 맞추기"
          className={`relative block aspect-square w-full -rotate-2 rounded-[24px] border-[4px] border-ink bg-ink p-[9px] shadow-[0_9px_0_rgba(0,0,0,0.55)] ${
            phase === 'idle' ? 'cursor-pointer [animation:cube-wiggle_2.4s_ease-in-out_2.2s_infinite]' : 'cursor-default'
          } ${phase === 'solving' ? '[animation:cube-spin_1.15s_ease-in-out_both]' : ''}`}
        >
          <span className="grid h-full w-full grid-cols-3 grid-rows-3 overflow-hidden rounded-[15px]" style={{ gap: phase === 'solved' ? 0 : 9, transition: 'gap 0.4s ease-out' }}>
            {SCRAMBLED.map((c, i) => (
              <span
                key={i}
                style={{
                  backgroundColor: solving ? SOLVED : c,
                  borderRadius: phase === 'solved' ? 0 : 13,
                  boxShadow: phase === 'solved' ? 'inset 0 0 0 1px rgba(0,0,0,0.08)' : 'none',
                  transition: `background-color 0.35s ${solving ? i * 0.09 : 0}s, border-radius 0.4s`,
                  animation: `sticker-pop 0.45s cubic-bezier(.3,1.6,.5,1) ${1.0 + i * 0.09}s both`,
                }}
              />
            ))}
          </span>

          {phase === 'solved' && (
            <span aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center text-[60px] font-black leading-[1.12] tracking-[-0.02em] text-ink">
              <span className="block">
                <span className="inline-block" style={rise(0.05)}>We</span> <span className="inline-block" style={rise(0.17)}>can</span>
              </span>
              <span className="block">
                <span className="inline-block" style={rise(0.29)}>make</span>
              </span>
              <span className="relative my-1.5 block">
                <span className="relative inline-block" style={rise(0.45)}>
                  <span className="absolute inset-0 origin-left rounded-[8px] bg-ink [animation:swipe-in_0.45s_ease-out_0.6s_both]" />
                  <span className="relative px-3.5 text-sticker [animation:ink-flip_0.01s_linear_0.75s_both]">everything</span>
                </span>
              </span>
              <span className="block">
                <span className="inline-block" style={rise(0.75)}>we</span>{' '}
                <span className="inline-block border-b-[8px] border-seal" style={rise(0.87)}>
                  imagine.
                </span>
              </span>
            </span>
          )}
        </button>

        {phase === 'idle' && (
          <span aria-hidden className="pointer-events-none absolute -right-3 -top-5 rotate-6 rounded-full border-[3px] border-ink bg-white px-4 py-1.5 font-latin text-[18px] font-semibold text-ink [animation:word-rise_0.6s_ease-out_1.9s_both]">
            TAP ME 👆
          </span>
        )}

        {phase === 'solved' && (
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="absolute -bottom-16 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border-[3px] border-ink bg-white px-5 py-1.5 text-[17px] font-black text-ink [animation:word-rise_0.6s_ease-out_1.7s_both]"
          >
            ↻ Replay
          </button>
        )}
      </div>
    </section>
  );
}
