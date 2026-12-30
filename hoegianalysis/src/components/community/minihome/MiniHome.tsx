'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { call } from './api';
import { playBgm, tuneSeconds } from './bgm';
import { MOODS, SKINS, TEXT_LIMITS, TUNE_NAMES, WALLS, type Home, type SkinId } from './homes';
import { EntryBoard } from './EntryBoard';
import { FacePane } from './FacePane';
import { MiniRoom, PersonPicture } from './MiniRoom';
import { PhotoAlbum } from './PhotoAlbum';
import { ProfilePane } from './ProfilePane';
import { IlchonPane, PostForm, PostList } from './SocialParts';
import type { HomeSocial } from './social';

const TABS = [
  { id: 'home', label: '홈', color: '#fff' },
  { id: 'profile', label: '프로필', color: '#cfe3ec' },
  { id: 'diary', label: '일기장', color: '#f6cfd3' },
  { id: 'photos', label: '사진첩', color: '#fae0b4' },
  { id: 'board', label: '게시판', color: '#cfe6cf' },
  { id: 'guestbook', label: '방명록', color: '#dcd5ef' },
] as const;
type Tab = (typeof TABS)[number]['id'] | 'ilchon' | 'face'; // 일촌과 프로필 사진 화면은 왼쪽 버튼으로만 연다

const ILCHON_BUTTON = { none: '일촌 맺기', sent: '일촌 신청함', received: '일촌 신청이 왔어요', ilchon: '일촌 ♥' } as const;
const plain = 'rounded-[5px] border border-[#a3b1bb] bg-white font-bold hover:bg-[#f4f6f7]';
const POINT = '#b4530c'; // 숫자에 쓰는 주황

export const skinVars = (skin: SkinId) =>
  ({ '--mh-a': SKINS[skin].check[0], '--mh-b': SKINS[skin].check[1], '--mh-cover': SKINS[skin].cover }) as React.CSSProperties;

const Heading = ({ children }: { children: React.ReactNode }) => <h3 className="border-b border-dotted border-[#93a4b0] pb-1.5 text-[14px] font-bold">{children}</h3>;
const Empty = ({ children }: { children: React.ReactNode }) => <p className="py-6 text-center text-[#555]">{children}</p>;
const Rings = ({ className }: { className: string }) => (
  <span aria-hidden className={`pointer-events-none absolute z-10 flex flex-col gap-3.5 ${className}`}>
    {[0, 1, 2].map((i) => (
      <span key={i} className="mh-ring" />
    ))}
  </span>
);

type Props = {
  home: Home;
  neighbors: Home[]; // 파도타기로 갈 수 있는 집
  homeward: React.ReactNode; // 내 자리로 돌아가는 버튼
  requests: React.ReactNode; // 받은 일촌 신청
  onClose: () => void;
  onEdit: () => void;
  onVisit: (unit: number) => void; // 다른 집으로 가기
  onIlchonChanged: () => void;
  onChanged: (home: Home) => void; // 기분이나 생각을 바꿨을 때
};

// 그 시절 미니홈피: 스프링 다이어리를 펼친 모양. 창은 화면 안에 들어오고, 넘치는 내용만 속지 안에서 넘긴다. 왼쪽 프로필, 오른쪽 본문, 오른쪽 끝에 견출지 탭
export function MiniHome({ home, neighbors, homeward, requests, onClose, onEdit, onVisit, onIlchonChanged, onChanged }: Props) {
  const [tab, setTab] = useState<Tab>('home');
  const [writing, setWriting] = useState(false); // 프로필 적는 중
  const [saying, setSaying] = useState(false);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const [social, setSocial] = useState<HomeSocial | null>(null);
  const [loadError, setLoadError] = useState('');
  const s = home.settings;
  const { accent } = SKINS[s.skin];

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

  // 누르면 잠깐 인사하고, 다시 오늘의 생각으로 돌아간다
  useEffect(() => {
    if (!saying) return;
    const timer = setTimeout(() => setSaying(false), 4000);
    return () => clearTimeout(timer);
  }, [saying]);

  const relation = social?.relation;
  const ilchonLabel = relation && relation.state !== 'self' && relation.state !== 'unavailable' ? ILCHON_BUTTON[relation.state] : null;
  const ilchons = social?.ilchons.filter((i) => i.unit !== null && neighbors.some((h) => h.unit === i.unit)) ?? [];
  const others = neighbors.filter((h) => !ilchons.some((i) => i.unit === h.unit));
  const loading = loadError ? (
    <div className="py-6 text-center">
      <p role="alert" className="font-bold text-seal">
        {loadError}
      </p>
      <button type="button" onClick={reload} className={`${plain} mt-2 min-h-[44px] px-4`}>
        다시 불러오기
      </button>
    </div>
  ) : (
    <Empty>불러오는 중</Empty>
  );

  // 다른 페이지나 다른 집으로 가면 음악을 끈다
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

  const player = (place: string) => (
    <button type="button" onClick={toggleBgm} aria-pressed={playing} className={`${place} items-center gap-2.5 rounded-[8px] border-[1.5px] border-[#a3b1bb] bg-white/95 px-3 text-left text-[13px]`}>
      <span aria-hidden className="w-3 text-center text-[#5b6b77]">
        {playing ? '■' : '▶'}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate">
          <b>♪ BGM</b> <span className="text-[#a3b1bb]">|</span> {TUNE_NAMES[s.tune]}
        </span>
        <span aria-hidden className="mt-1 block h-[5px] overflow-hidden rounded-full bg-[#cfd6da]">
          {playing && <span className="mh-progress block h-full rounded-full bg-[#f6a95f]" style={{ animationDuration: `${tuneSeconds(s.tune)}s` }} />}
        </span>
      </span>
      <span className="shrink-0 text-[12px] text-[#555]">{playing ? '끄기' : '듣기'}</span>
    </button>
  );

  const counter = (
    <p className="whitespace-nowrap text-[12px] text-[#555]">
      TODAY <b style={{ color: POINT }}>{social ? social.today : '-'}</b> <span className="text-[#a3b1bb]">|</span> TOTAL <b style={{ color: POINT }}>{social ? social.total.toLocaleString('ko-KR') : '-'}</b>
    </p>
  );

  return (
    <div className="mh-window flex h-[min(96dvh,800px)] flex-col font-sign sm:h-[min(94dvh,800px)]" style={skinVars(s.skin)}>
      <div className="flex h-11 shrink-0 items-center gap-2 pl-4 sm:h-[60px] sm:gap-3 sm:pr-2">
        <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-[#4d5d69]">
          {home.owner}님의 미니홈피
        </p>
        {homeward}
        {player('hidden h-11 w-[280px] sm:flex')}
        <button type="button" onClick={onClose} aria-label="닫기" className="grid h-11 w-11 shrink-0 place-items-center text-[17px] font-bold text-[#5b6b77] hover:text-ink">
          ✕
        </button>
      </div>

      {player('mx-3 mb-2.5 flex h-11 shrink-0 sm:hidden')}
      <div className="flex min-h-0 flex-1 pb-2.5 pl-3 sm:pb-4 sm:pl-5">
        <div className="mh-cover flex min-w-0 flex-1 p-2.5 pl-3 sm:p-3">
          <Rings className="-left-[9px] top-[12%] w-[26px] sm:hidden" />
          <Rings className="-left-[9px] bottom-[12%] w-[26px] sm:hidden" />

          <div className="mh-page flex min-h-0 min-w-0 flex-1 flex-col sm:contents">
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 pl-5 sm:relative sm:flex-row sm:gap-4 sm:overflow-visible sm:p-0">
              {/* 폰에서는 제목이 맨 위에 온다 */}
              <div className="sm:hidden">
                <h2 className="break-words text-[17px] font-bold">{s.title}</h2>
                <div className="mt-1">{counter}</div>
              </div>

              <aside className={`${tab === 'home' ? 'flex' : 'hidden sm:flex'} mh-side shrink-0 flex-col text-[13px] sm:w-[204px]`}>
                <div className="flex min-h-0 flex-1 flex-col gap-2.5 sm:overflow-y-auto sm:p-4">
                  <div className="hidden border-b border-dotted border-[#93a4b0] pb-2 text-center sm:block">{counter}</div>
                  <Mood home={home} onChanged={onChanged} />
                  <div className="flex gap-3 sm:flex-1 sm:flex-col sm:gap-2.5">
                    <div className="relative h-[104px] w-[104px] shrink-0 rounded-[6px] border border-[#a3b1bb] bg-white p-1 sm:aspect-square sm:h-auto sm:w-full">
                      <div className="h-full overflow-hidden rounded-[3px]" style={{ backgroundColor: WALLS[s.wall].wall }}>
                        {home.face ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={`/api/minihome/face/${home.face}`} alt={`${home.owner} 프로필 사진`} className="h-full w-full object-cover" />
                        ) : (
                          <PersonPicture look={s.person.look} bust className="h-full w-full" />
                        )}
                      </div>
                      {home.mine && (
                        <button type="button" onClick={() => setTab('face')} className="absolute inset-x-1 bottom-1 min-h-[36px] rounded-b-[3px] bg-[#2f3438]/70 text-[12px] font-bold text-white hover:bg-[#2f3438]/85">
                          사진 바꾸기
                        </button>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      {s.intro && <p className="break-words leading-relaxed text-[#444]">{s.intro}</p>}
                      {home.mine && !s.intro && (
                        <button
                          type="button"
                          onClick={() => {
                            setTab('profile');
                            setWriting(true);
                          }}
                          className={`${plain} min-h-[44px] px-2`}
                        >
                          프로필 적기
                        </button>
                      )}
                      <p className="mt-auto border-dotted border-[#93a4b0] font-bold sm:border-t sm:pt-2.5">{home.owner}</p>
                      {ilchonLabel && (
                        <button type="button" onClick={() => setTab('ilchon')} className="min-h-[40px] rounded-[5px] px-2 font-bold text-white" style={{ backgroundColor: accent }}>
                          {ilchonLabel}
                        </button>
                      )}
                      {neighbors.length > 0 && (
                        <span className="relative block">
                          <select aria-label="파도타기" value="" onChange={(e) => onVisit(Number(e.target.value))} className="h-10 w-full appearance-none rounded-[5px] border border-[#a3b1bb] bg-white pl-2.5 pr-9 text-[16px] sm:text-[13px]">
                            <option value="" disabled>
                              파도타기
                            </option>
                            {ilchons.length > 0 && (
                              <optgroup label="일촌">
                                {ilchons.map((i) => (
                                  <option key={i.unit} value={i.unit!}>
                                    {i.title} {i.nickname}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            {others.length > 0 && (
                              <optgroup label="회기랩 친구들">
                                {others.map((h) => (
                                  <option key={h.unit} value={h.unit}>
                                    {h.owner}
                                    {h.mine ? ' (나)' : ''}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </select>
                          <span aria-hidden className="mh-point pointer-events-none absolute inset-y-0 right-0 grid w-8 place-items-center !rounded-l-none text-[10px]">
                            ▼
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </aside>

              <Rings className="left-[195px] top-[13%] hidden w-[34px] sm:flex" />
              <Rings className="bottom-[13%] left-[195px] hidden w-[34px] sm:flex" />

              <div className="mh-main min-w-0 flex-1 text-[13px]">
                <div className="sm:h-full sm:overflow-y-auto sm:p-4">
                  <h2 className="mb-2.5 hidden break-words text-[19px] font-bold sm:block">{s.title}</h2>

                  {tab === 'home' && (
                    <div className="flex flex-col gap-3 sm:gap-3.5">
                      {requests}
                      <p className="hidden flex-wrap items-center gap-x-1 rounded-[6px] bg-[#eef1f3] px-3 text-[#444] sm:flex">
                        <span className="mr-1">최근 게시물</span>
                        {[
                          { id: 'diary', label: '일기장', count: social?.entries.diary },
                          { id: 'photos', label: '사진첩', count: social?.photos.length },
                          { id: 'board', label: '게시판', count: social?.entries.board },
                          { id: 'guestbook', label: '방명록', count: social?.guestbook.length },
                        ].map((c) => (
                          <button key={c.id} type="button" onClick={() => setTab(c.id as Tab)} className="min-h-[40px] px-1.5 hover:underline">
                            {c.label} <b style={{ color: POINT }}>({c.count ?? '-'})</b>
                          </button>
                        ))}
                      </p>

                      {home.mine && <Thought home={home} onChanged={onChanged} />}
                      <div className="overflow-hidden rounded-[7px] border-[1.5px] border-[#a3b1bb] bg-[#fdf1da]">
                        <button type="button" onClick={() => setSaying(true)} aria-label={`${home.owner}에게 말 걸기`} className="mx-auto block w-full max-w-[min(440px,46dvh)]">
                          <MiniRoom alive room={s} bubble={saying ? s.hello || '안녕!' : s.thought} id={`p-${home.unit}`} />
                        </button>
                        {home.mine && (
                          <p className="flex justify-end border-t border-[#c3ccd2] bg-[#f4f6f7]">
                            <button type="button" onClick={onEdit} className="min-h-[40px] px-4 font-bold hover:underline">
                              미니룸 꾸미기
                            </button>
                          </p>
                        )}
                      </div>

                      <div>
                        <Heading>일촌평</Heading>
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
                      <Heading>프로필</Heading>
                      <ProfilePane home={home} editing={writing} onEditing={setWriting} onChanged={onChanged} />
                      <div className="mt-5">
                        <Heading>일촌 {social ? `${social.ilchons.length}명` : ''}</Heading>
                        {!social && loading}
                        {social?.ilchons.length === 0 && <Empty>아직 일촌이 없어요.</Empty>}
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {social?.ilchons.map((i) => {
                            const label = `${i.title} ${i.nickname}`;
                            return (
                              <li key={label}>
                                {i.unit !== null ? (
                                  <button type="button" onClick={() => onVisit(i.unit!)} className={`${plain} min-h-[44px] px-3`}>
                                    {label} ›
                                  </button>
                                ) : (
                                  <span className="inline-flex min-h-[44px] items-center rounded-[5px] border border-dashed border-[#a3b1bb] px-3">{label}</span>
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
                      <Heading>사진첩</Heading>
                      {social ? <PhotoAlbum photos={social.photos} mine={home.mine} accent={accent} onDone={reload} onVisit={onVisit} /> : loading}
                    </>
                  )}

                  {(tab === 'diary' || tab === 'board') && (
                    <>
                      <Heading>{tab === 'diary' ? '일기장' : '게시판'}</Heading>
                      <EntryBoard key={tab} unit={home.unit} kind={tab} mine={home.mine} canWrite={social?.canWrite ?? false} accent={accent} onChanged={reload} />
                    </>
                  )}

                  {tab === 'guestbook' && (
                    <>
                      <Heading>방명록</Heading>
                      {social ? (
                        <>
                          {social.canWrite && <PostForm unit={home.unit} kind="guest" accent={accent} onDone={reload} />}
                          <PostList posts={social.guestbook} kind="guest" canReply={social.canWrite} accent={accent} onDone={reload} />
                        </>
                      ) : (
                        loading
                      )}
                    </>
                  )}

                  {tab === 'face' && home.mine && (
                    <>
                      <Heading>프로필 사진</Heading>
                      <FacePane home={home} onChanged={onChanged} onClose={() => setTab('home')} />
                    </>
                  )}

                  {tab === 'ilchon' && relation && (
                    <>
                      <Heading>일촌</Heading>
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
            </div>
          </div>
        </div>

        {/* 오른쪽 끝 견출지 탭 */}
        <nav aria-label="미니홈피 메뉴" className="relative z-10 -ml-3 mt-7 flex w-[44px] shrink-0 flex-col gap-1.5 pr-1 sm:-ml-3 sm:w-[56px] sm:pr-3">
          {TABS.map((t) => {
            const on = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                aria-current={on ? 'page' : undefined}
                onClick={() => setTab(t.id)}
                className={`flex max-h-[76px] min-h-[52px] flex-1 items-center justify-center rounded-r-[9px] border-[1.5px] border-l-0 border-[#93a4b0] text-[13px] font-bold ${on ? '' : 'ml-1.5'}`}
                style={{ backgroundColor: on ? '#fff' : t.color === '#fff' ? '#eef1f3' : t.color }}
              >
                <span className="mh-tab">{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

const saveMine = (change: { mood?: string; thought?: string }) => call<{ home: Home }>('', 'PATCH', change).then((d) => d.home);

// 오늘의 기분: 내 집에서는 바로 골라 바꾼다
function Mood({ home, onChanged }: { home: Home; onChanged: (home: Home) => void }) {
  const [error, setError] = useState('');
  const mood = home.settings.mood;
  if (!home.mine) return mood ? <p>오늘의 기분 <b style={{ color: POINT }}>{mood}</b></p> : null;
  const choices = mood && !(MOODS as readonly string[]).includes(mood) ? [mood, ...MOODS] : MOODS;
  return (
    <div>
      <label className="flex items-center gap-2">
        <span className="shrink-0">오늘의 기분</span>
        <select
          value={mood}
          onChange={async (e) => {
            setError('');
            try {
              onChanged(await saveMine({ mood: e.target.value }));
            } catch (err) {
              setError((err as Error).message);
            }
          }}
          className="h-10 min-w-0 flex-1 rounded-[5px] border border-[#a3b1bb] bg-white px-1 text-[16px] sm:text-[13px]"
        >
          <option value="">고르기</option>
          {choices.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      {error && <p role="alert" className="mt-1 font-bold text-seal">{error}</p>}
    </div>
  );
}

// 오늘의 생각: 적으면 방 안의 내 머리 위에 말풍선으로 뜬다
function Thought({ home, onChanged }: { home: Home; onChanged: (home: Home) => void }) {
  const saved = home.settings.thought;
  const [text, setText] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(thought: string) {
    setBusy(true);
    setError('');
    try {
      const next = await saveMine({ thought });
      setText(next.settings.thought);
      onChanged(next);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(text);
      }}
    >
      <label className="font-bold" htmlFor="mh-thought">
        오늘은 무슨 생각을 하시나요?
      </label>
      <div className="mt-1.5 flex flex-wrap justify-end gap-1.5">
        <input
          id="mh-thought"
          value={text}
          maxLength={TEXT_LIMITS.thought}
          onChange={(e) => setText(e.target.value)}
          placeholder="적으면 말풍선이 떠요"
          className="h-11 min-w-0 flex-[1_1_100%] rounded-[5px] border border-[#a3b1bb] bg-white px-2.5 text-[16px] placeholder:text-[#6b6b6b] sm:flex-[1_1_0%]"
        />
        <button type="submit" disabled={busy || text.trim() === saved} className="mh-point min-h-[44px] shrink-0 px-4">
          등록
        </button>
        {saved && (
          <button type="button" disabled={busy} onClick={() => save('')} className={`${plain} min-h-[44px] shrink-0 px-3 disabled:opacity-50`}>
            지우기
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-1 font-bold text-seal">{error}</p>}
    </form>
  );
}
