'use client';

import { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import { chartLines, CRIME_IDEAS, type Placard } from './concepts';
import { ASSET, INTRO_BOARD } from './assets';

// 네컷부스 화면 조각: 머그샷 인트로(팻말 든 고양이 사진), 촬영 중 키 눈금·팻말, QR 받기

/** 키 재는 줄 (화면용). 시안처럼 18 17 16 … 두 자리 숫자 */
export function HeightChart({ className = '' }: { className?: string }) {
  return (
    <div className={`bt-chart ${className}`} aria-hidden>
      {chartLines().map((l) => (
        <div key={l.cm} className="bt-chart-line" data-major={l.major} style={{ top: `${5 + l.t * 90}%` }}>
          {l.major && <span>{l.label}</span>}
        </div>
      ))}
    </div>
  );
}

/** 초록 펠트 팻말: 분필 손글씨 죄목, 명조 이름 */
export function PlacardView({ placard, className = '', showNo = true }: { placard: Placard; className?: string; showNo?: boolean }) {
  return (
    <div className={`bt-placard ${className}`}>
      <div className="bt-placard-crime">{placard.crime.trim() || '죄목 미상'}</div>
      <div className="bt-placard-name">{placard.name.trim() || '익명의 피의자'}</div>
      {showNo && <div className="bt-placard-no">CASE No. {placard.caseNo}</div>}
    </div>
  );
}

/** 대기 화면: Gemini로 만든 머그샷 고양이 사진. 빈 팻말에 분필 글씨로 죄목이 바뀌어 쓰이고, 그때마다 플래시가 터진다. 어디든 누르면 시작 */
export function MugshotIntro({ caseNo, onStart }: { caseNo: string; onStart: () => void }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setK((v) => v + 1), 3200);
    return () => clearInterval(t);
  }, []);
  const crime = CRIME_IDEAS[k % CRIME_IDEAS.length];
  // 팻말 글씨 자리(사진 너비의 15%)에 들어가게 글자 수로 크기를 정한다
  const crimeSize = Math.min(2.7, (INTRO_BOARD.width * 100 * 1.05) / Math.max(crime.length, 4));
  return (
    <div className="bt-intro" onPointerDown={onStart} role="button" aria-label="화면을 터치해서 시작">
      <div className="bt-intro-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ASSET.mugIntro} alt="" draggable={false} />
        <div className="bt-intro-chalk" key={`c${k}`} style={{ left: `${INTRO_BOARD.cx * 100}%`, top: `${INTRO_BOARD.crimeY * 100}%`, fontSize: `${crimeSize}cqw` }}>
          {crime}
        </div>
        <div className="bt-intro-chalk bt-intro-chalk-name" key={`n${k}`} style={{ left: `${INTRO_BOARD.cx * 100}%`, top: `${INTRO_BOARD.nameY * 100}%` }}>
          네컷부스 · No. {caseNo.slice(-3)}
        </div>
      </div>
      <div className="bt-intro-flash" key={`f${k}`} />
      <div className="bt-intro-side">
        <b>오늘의 피의자</b>
        <span>바로 당신</span>
        <i>정면 · 왼쪽 · 오른쪽 · 억울</i>
      </div>
      <footer className="bt-intro-tap">화면을 터치해서 촬영 시작</footer>
    </div>
  );
}

/** 그림 파일이 실제로 있는지 화면에서 확인한다 (Gemini 그림이 오기 전엔 없다) */
function useImageExists(src: string) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    const im = new Image();
    im.onload = () => setOk(im.naturalWidth > 0);
    im.onerror = () => setOk(false);
    im.src = src;
  }, [src]);
  return ok;
}

/** 크리스마스 대기 화면: 빈티지 산타 포스터 + 활판 인쇄 느낌 글씨. 어디든 누르면 시작 */
export function XmasIntro({ onStart }: { onStart: () => void }) {
  const poster = useImageExists(ASSET.xmasPoster);
  return (
    <div className="bt-intro bt-xintro" onPointerDown={onStart} role="button" aria-label="화면을 터치해서 시작">
      <div className="bt-xstars bt-xstars-top" aria-hidden />
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="bt-xposter-img" src={ASSET.xmasPoster} alt="" draggable={false} />
      )}
      <div className="bt-xbill" data-solo={!poster}>
        <p className="bt-xbill-box">NCUT BOOTH</p>
        <h2 className="bt-xbill-big">
          CHRISTMAS
          <br />
          PHOTO
        </h2>
        <p className="bt-xbill-mid">크리스마스 네컷</p>
        <p className="bt-xbill-tag">ONE NIGHT ONLY</p>
        <p className="bt-xbill-date">DEC 25</p>
        <div className="bt-xstars" aria-hidden />
        <p className="bt-xbill-small">FOUR CUTS · FRAMES · STICKERS · QR</p>
      </div>
      <footer className="bt-intro-tap">화면을 터치해서 촬영 시작</footer>
    </div>
  );
}

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** 앱 설치 안내 (/booth?install=1). Chrome·Edge는 설치 창을 바로 띄우고, Safari는 홈 화면에 추가하는 법을 보여 준다 */
export function InstallSheet({ onClose }: { onClose: () => void }) {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [done, setDone] = useState(false);
  const [env, setEnv] = useState({ ios: false, installed: false });
  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const installed = matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches;
    setEnv({ ios, installed });
    const w = window as Window & { __btInstall?: InstallEvent };
    if (w.__btInstall) setEvt(w.__btInstall);
    const on = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
    };
    window.addEventListener('beforeinstallprompt', on);
    window.addEventListener('appinstalled', () => setDone(true));
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);
  const install = async () => {
    if (!evt) return;
    await evt.prompt();
    const r = await evt.userChoice;
    if (r.outcome === 'accepted') setDone(true);
  };
  return (
    <div className="bt-modal bt-install" onPointerDown={(e) => e.stopPropagation()} onClick={onClose}>
      <div className="bt-sheet" onClick={(e) => e.stopPropagation()}>
        <p className="bt-sheet-kicker">앱으로 설치</p>
        {env.installed || done ? (
          <p className="bt-install-msg">설치됐어요. 홈 화면의 <b>네컷부스</b> 아이콘으로 열면 전체 화면으로 떠요.</p>
        ) : evt ? (
          <>
            <p className="bt-install-msg">앱 스토어 없이 이 기기에 바로 설치돼요.</p>
            <button className="bt-primary" onClick={install}>
              네컷부스 설치하기
            </button>
          </>
        ) : env.ios ? (
          <ol className="bt-install-steps">
            <li>
              Safari 위쪽(아이폰은 아래쪽)의 <b>공유 버튼</b> <span aria-hidden>⎋</span> 을 눌러요
            </li>
            <li>
              <b>홈 화면에 추가</b>를 눌러요
            </li>
            <li>
              오른쪽 위 <b>추가</b>를 누르면 끝
            </li>
          </ol>
        ) : (
          <ol className="bt-install-steps">
            <li>Chrome이나 Edge로 이 화면을 열어요</li>
            <li>
              주소창 오른쪽의 <b>설치 아이콘</b>(⊕ 또는 모니터 모양)을 눌러요
            </li>
            <li>
              <b>설치</b>를 누르면 끝
            </li>
          </ol>
        )}
        <button className="bt-secondary" onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  );
}

/** QR 받기 */
export function ShareSheet({
  state,
  url,
  message,
  kicker,
  onRetry,
  onClose,
  onRestart,
}: {
  state: 'uploading' | 'done' | 'error';
  url?: string;
  message?: string;
  kicker: string;
  onRetry: () => void;
  onClose: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="bt-modal" onClick={() => state !== 'uploading' && onClose()}>
      <div className="bt-sheet" onClick={(e) => e.stopPropagation()}>
        <p className="bt-sheet-kicker">{kicker}</p>
        {state === 'uploading' && (
          <div className="bt-sheet-wait">
            <span className="bt-spin" />
            <p>사진을 올리는 중이에요…</p>
          </div>
        )}
        {state === 'done' && url && (
          <>
            <div className="bt-qr">
              <QRCode value={url} size={240} bgColor="#fbf7ef" fgColor="#2e4a3b" style={{ width: '100%', height: 'auto' }} />
            </div>
            <p className="bt-sheet-text">
              폰 카메라로 QR을 찍으면 사진을 받아요.
              <br />
              여러 명이 같은 QR을 찍어도 돼요.
            </p>
            <small className="bt-sheet-small">사진은 24시간 뒤에 자동으로 지워져요</small>
            <button className="bt-primary" onClick={onRestart}>
              새로 찍기
            </button>
            <button className="bt-ghost" onClick={onClose}>
              닫기
            </button>
          </>
        )}
        {state === 'error' && (
          <>
            <p className="bt-sheet-text">{message ?? '사진을 올리지 못했어요'}</p>
            <button className="bt-primary" onClick={onRetry}>
              다시 시도
            </button>
            <button className="bt-ghost" onClick={onClose}>
              닫기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
