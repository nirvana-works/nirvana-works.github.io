'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { call } from './api';
import { playBgm } from './bgm';
import { SKINS, TUNE_NAMES, WALLS, avatarOf, unitLabel, type Home } from './homes';
import { MiniRoom } from './MiniRoom';
import { PhotoAlbum } from './PhotoAlbum';
import { IlchonPane, PostForm, PostList } from './SocialParts';
import type { HomeSocial } from './social';

const TABS = [
  { id: 'home', label: '홈' },
  { id: 'profile', label: '프로필' },
  { id: 'photos', label: '사진첩' },
  { id: 'guestbook', label: '방명록' },
] as const;
type Tab = (typeof TABS)[number]['id'] | 'ilchon'; // 일촌 화면은 왼쪽 버튼으로만 연다

const ILCHON_BUTTON = { none: '일촌 맺기', sent: '일촌 신청함', received: '일촌 신청이 왔어요', ilchon: '일촌 ♥' } as const;

function Heading({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <h3 className="border-b border-[#c9c9c9] pb-1 text-[14px] font-bold" style={{ color }}>
      {children}
    </h3>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => <p className="py-6 text-center text-[#555]">{children}</p>;

type Props = {
  home: Home;
  onClose: () => void;
  onSurf: (() => void) | null;
  onEdit: () => void;
  onVisit: (unit: number) => void; // 다른 집으로 가기
  onIlchonChanged: () => void;
};

// 그 시절 팝업창 크기의 미니홈피. 왼쪽 프로필, 오른쪽 본문, 오른쪽 끝에 세로 탭
export function MiniHomePopup({ home, onClose, onSurf, onEdit, onVisit, onIlchonChanged }: Props) {
  const [tab, setTab] = useState<Tab>('home');
  const [talking, setTalking] = useState(false);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const [social, setSocial] = useState<HomeSocial | null>(null);
  const [loadError, setLoadError] = useState('');
  const s = home.settings;
  const { accent, bg } = SKINS[s.skin];
  const wall = WALLS[s.wall].wall;
  const profile = [
    { label: '특기', value: s.skill },
    { label: '좋아하는 것', value: s.likes },
    { label: '싫어하는 것', value: s.dislikes },
  ].filter((p) => p.value);

  // 들어올 때(POST)만 방문을 세고, 글을 쓴 뒤 다시 읽을 때(GET)는 세지 않는다
  const load = useCallback(
    async (method: 'GET' | 'POST') => {
      try {
        const data = await call<{ social: HomeSocial }>(`/${home.unit}`, method);
        setSocial(data.social);
        setLoadError('');
      } catch (err) {
        setLoadError((err as Error).message);
      }
    },
    [home.unit],
  );
  useEffect(() => void load('POST'), [load]);
  const reload = () => load('GET');

  const relation = social?.relation;
  const ilchonLabel = relation && relation.state !== 'self' && relation.state !== 'unavailable' ? ILCHON_BUTTON[relation.state] : null;
  const loading = loadError ? (
    <div className="py-6 text-center">
      <p role="alert" className="font-bold text-seal">
        {loadError}
      </p>
      <button type="button" onClick={reload} className="mt-2 min-h-[44px] border border-[#8a8a8a] px-4 font-bold">
        다시 불러오기
      </button>
    </div>
  ) : (
    <Empty>불러오는 중</Empty>
  );

  // 창을 닫거나 다른 집으로 가면 음악을 끈다
  useEffect(() => () => stopRef.current?.(), []);

  function toggleBgm() {
    if (stopRef.current) {
      stopRef.current();
      stopRef.current = null;
      setPlaying(false);
    } else {
      stopRef.current = playBgm(s.tune);
      setPlaying(true);
    }
  }

  return (
    <div className="mh-window flex h-[min(90dvh,700px)] sm:h-[min(88dvh,600px)] flex-col border-2 border-ink font-sign" style={{ backgroundColor: bg }}>
      {/* 창 제목줄 */}
      <div className="flex h-11 shrink-0 items-center gap-2 border-b-2 border-ink bg-cube pl-3 text-white">
        <p className="min-w-0 flex-1 truncate text-[13px] font-bold">
          {unitLabel(home.unit)} {home.owner} 미니홈피
        </p>
        <button type="button" onClick={onClose} aria-label="닫기" className="grid h-full w-11 place-items-center border-l-2 border-ink bg-seal text-[18px] font-black leading-none">
          ✕
        </button>
      </div>

      <div className="flex min-h-0 flex-1 py-3 pl-3">
        {/* 다이어리처럼 점선을 두른 속지 */}
        <div className="flex min-w-0 flex-1 flex-col rounded-[10px] border border-[#7d7d7d] bg-[#f4f4f4] p-2.5">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 px-1 pb-2">
            <h2 className="text-[16px] font-bold" style={{ color: accent }}>
              {s.title}
            </h2>
            <p className="ml-auto text-[12px]">
              TODAY <b className="text-seal">{social ? social.today : '-'}</b> | TOTAL <b>{social ? social.total.toLocaleString('ko-KR') : '-'}</b>
            </p>
            {home.mine && (
              <button type="button" onClick={onEdit} className="min-h-[36px] border border-[#8a8a8a] bg-white px-3 text-[13px] font-bold hover:bg-sticker">
                꾸미기
              </button>
            )}
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto sm:flex-row sm:overflow-visible">
            <aside className={`${tab === 'home' ? 'flex' : 'hidden sm:flex'} shrink-0 gap-3 rounded-[8px] border border-[#c9c9c9] bg-white p-3 text-[13px] sm:w-[180px] sm:flex-col sm:overflow-y-auto`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={avatarOf(s.avatar).src} alt="" className="h-[92px] w-[92px] shrink-0 border border-[#c9c9c9] object-contain p-1 sm:h-[140px] sm:w-full" style={{ backgroundColor: wall }} />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <p className="font-bold">{home.owner}</p>
                {s.mood && (
                  <p>
                    오늘의 기분 <b style={{ color: accent }}>{s.mood}</b>
                  </p>
                )}
                {s.intro && <p className="break-words leading-relaxed text-[#444]">{s.intro}</p>}
                {ilchonLabel && (
                  <button type="button" onClick={() => setTab('ilchon')} className="mt-auto min-h-[40px] px-2 font-bold text-white" style={{ backgroundColor: accent }}>
                    {ilchonLabel}
                  </button>
                )}
                {onSurf && (
                  <button type="button" onClick={onSurf} className={`${ilchonLabel ? '' : 'mt-auto'} min-h-[40px] border border-[#8a8a8a] bg-[#f4f4f4] px-2 font-bold hover:bg-white`}>
                    파도타기
                  </button>
                )}
              </div>
            </aside>

            <div className="min-w-0 flex-1 rounded-[8px] border border-[#c9c9c9] bg-white p-3 text-[13px] sm:overflow-y-auto">
              {tab === 'home' && (
                <div className="flex flex-col gap-4">
                  <div>
                    <Heading color={accent}>미니룸</Heading>
                    <button type="button" onClick={() => setTalking((v) => !v)} aria-label={`${home.owner}에게 말 걸기`} className="relative mt-2 block w-full border border-[#8a8a8a]">
                      <MiniRoom room={s} id={`p-${home.unit}`} />
                      {talking && (
                        <span role="status" className="absolute left-[8%] top-[8%] max-w-[60%] rounded-[10px] border-2 border-ink bg-white px-3 py-1.5 text-left text-[14px] font-bold">
                          {s.hello || '안녕!'}
                        </span>
                      )}
                    </button>
                  </div>
                  <div>
                    <Heading color={accent}>일촌평</Heading>
                    {social ? (
                      <>
                        {social.canComment && <PostForm unit={home.unit} kind="comment" accent={accent} onDone={reload} />}
                        {!social.canComment && !home.mine && <p className="mt-2 text-[#555]">일촌평은 일촌만 쓸 수 있어요.</p>}
                        <PostList posts={social.comments} kind="comment" accent={accent} onDone={reload} />
                      </>
                    ) : (
                      loading
                    )}
                  </div>
                </div>
              )}

              {tab === 'profile' && (
                <>
                  <Heading color={accent}>프로필</Heading>
                  <dl className="mt-2">
                    {profile.map((p) => (
                      <div key={p.label} className="flex gap-3 border-b border-dotted border-[#c9c9c9] py-2.5">
                        <dt className="w-[84px] shrink-0 text-[#555]">{p.label}</dt>
                        <dd className="min-w-0 break-words font-bold">{p.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {profile.length === 0 && <Empty>아직 적은 프로필이 없어요.</Empty>}
                  <div className="mt-5">
                    <Heading color={accent}>일촌 {social ? `${social.ilchons.length}명` : ''}</Heading>
                    {!social && loading}
                    {social?.ilchons.length === 0 && <Empty>아직 일촌이 없어요.</Empty>}
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {social?.ilchons.map((i) => {
                        const label = `${i.title} ${i.nickname}`;
                        return (
                          <li key={label}>
                            {i.unit !== null ? (
                              <button type="button" onClick={() => onVisit(i.unit!)} className="min-h-[44px] border border-[#8a8a8a] bg-[#f4f4f4] px-3 font-bold hover:bg-white">
                                {label} ›
                              </button>
                            ) : (
                              <span className="inline-flex min-h-[44px] items-center border border-dashed border-[#8a8a8a] px-3">{label}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </>
              )}

              {tab === 'photos' && (
                <>
                  <Heading color={accent}>사진첩</Heading>
                  {social ? <PhotoAlbum photos={social.photos} mine={home.mine} accent={accent} onDone={reload} /> : loading}
                </>
              )}

              {tab === 'guestbook' && (
                <>
                  <Heading color={accent}>방명록</Heading>
                  {social ? (
                    <>
                      {social.canWrite && <PostForm unit={home.unit} kind="guest" accent={accent} onDone={reload} />}
                      <PostList posts={social.guestbook} kind="guest" accent={accent} onDone={reload} />
                    </>
                  ) : (
                    loading
                  )}
                </>
              )}

              {tab === 'ilchon' && relation && (
                <>
                  <Heading color={accent}>일촌</Heading>
                  <IlchonPane
                    unit={home.unit}
                    owner={home.owner}
                    relation={relation}
                    accent={accent}
                    onDone={async () => {
                      await reload();
                      onIlchonChanged();
                    }}
                  />
                </>
              )}
            </div>
          </div>

          <button type="button" onClick={toggleBgm} aria-pressed={playing} className="mt-2.5 flex h-10 shrink-0 items-center gap-2 border border-[#8a8a8a] bg-white px-3 text-left text-[13px]">
            <span aria-hidden className="w-4 text-center" style={{ color: accent }}>
              {playing ? '■' : '▶'}
            </span>
            <span className="truncate">
              BGM <b>{TUNE_NAMES[s.tune]}</b>
            </span>
            <span className="ml-auto shrink-0 text-[12px] text-[#555]">{playing ? '재생 중' : '눌러서 듣기'}</span>
          </button>
        </div>

        {/* 오른쪽 끝 세로 탭 */}
        <nav aria-label="미니홈피 메뉴" className="mt-10 flex w-[48px] shrink-0 flex-col gap-1 pr-1 sm:w-[66px] sm:pr-2">
          {TABS.map((t) => {
            const on = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                aria-current={on ? 'page' : undefined}
                onClick={() => setTab(t.id)}
                className="flex min-h-[52px] items-center justify-center rounded-r-[8px] border border-l-0 border-[#5a5a5a] px-1 text-[12px] font-bold leading-tight sm:min-h-[40px] sm:text-[13px]"
                style={on ? { backgroundColor: '#fff', color: accent } : { backgroundColor: accent, color: '#fff' }}
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
