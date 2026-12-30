// 커뮤니티 메뉴 = 루빅스 큐브의 여섯 면. 순서가 곧 면 번호이고, 큐브를 돌리는 순서다
export type FaceColor = 'yellow' | 'blue' | 'white';
export type FaceArt = 'megaphone' | 'calendar' | 'pencil' | 'house' | 'gamepad' | 'grade' | 'professor' | 'nupjuk';

// 학사포탈 안의 세부 페이지. 새 페이지는 여기에 한 줄씩 추가한다
export const PORTAL_PAGES = [
  { href: '/attendance', name: '출석 성적표', en: 'Report Card', blurb: '날짜별 출석부. 개근은 숨길 수 없습니다', image: null },
  { href: '/courses', name: '개설과목 정보', en: 'Courses', blurb: '2026 겨울학기, 2027 봄학기. 친구들이 듣는 과목과 수업 리뷰도 봅니다', image: '/hoegilab/course-nup-2.webp' },
  { href: '/lectures/baf504', name: 'BAF504 투자분석 기말 대비', en: 'Final Review', blurb: '틀어 놓고 듣는 강의. 마코위츠, CAPM, 트레이너-블랙, 효율적 시장', image: null },
  { href: '/we-can', name: '회기분석 모토', en: 'Our Motto', blurb: 'We can do it. We can make everything we imagine.', image: null },
] as const;

// 교수님의 공간 안의 세부 페이지. 가입 승인(/office/approvals)은 목록에 두지 않고 운영자에게만 구석 링크로 보인다
export const OFFICE_PAGES = [
  { href: '/professor', name: '교수 소개', en: 'Professor', blurb: '회기분석을 이끄는 교수님을 소개합니다', image: '/hoegilab/professor.webp' },
  { href: '/portfolio', name: '포트폴리오', en: 'Portfolio', blurb: '관심사와 연구 과제를 하나씩 쌓아 두는 곳', image: null },
] as const;

export const MENUS = [
  { href: '/notice', short: '공지', name: '공지사항', en: 'Notice', blurb: '번개와 탐방 소식. 교수님이 직접 붙입니다', color: 'yellow', art: 'megaphone' },
  { href: '/schedule', short: '일정', name: '학교 일정', en: 'Calendar', blurb: '축제, 시험, 방학. 학교 행사 달력', color: 'blue', art: 'calendar' },
  { href: '/minihome', short: '미니홈피', name: '미니홈피', en: 'Mini Home', blurb: '회기맨션에 모여 사는 우리들. 방을 누르면 미니홈피가 열립니다', color: 'white', art: 'house' },
  { href: '/games', short: '놀이', name: '놀이터', en: 'Playground', blurb: '낙서 벽과 폰으로 같이 노는 게임들', color: 'yellow', art: 'gamepad' },
  { href: '/office', short: '교수님', name: '교수님의 공간', en: "Professor's Room", blurb: '교수님 소개와 포트폴리오', color: 'blue', art: 'professor', children: OFFICE_PAGES },
  { href: '/portal', short: '학사', name: '학사포탈', en: 'Academic Portal', blurb: '출석 성적표, 개설과목 같은 학사 정보를 모아 둔 곳', color: 'white', art: 'nupjuk', children: PORTAL_PAGES },
] as const satisfies readonly {
  href: string;
  short: string;
  name: string;
  en: string;
  blurb: string;
  color: FaceColor;
  art: FaceArt;
  children?: readonly { href: string }[]; // 이 면 안에 들어 있는 세부 페이지
}[];

export type Menu = (typeof MENUS)[number];
export type MenuHref = Menu['href'];

export function menuIndex(href: MenuHref): number {
  return MENUS.findIndex((m) => m.href === href);
}
