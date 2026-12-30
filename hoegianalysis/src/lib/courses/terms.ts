import type { Course } from './types';
import { COURSES as WINTER_2026_COURSES, WINTER_2026_UPDATED } from './winter2026';
import { SPRING_2027_COURSES, SPRING_2027_UPDATED } from './spring2027';

// 개설과목 정보 안의 학기들. 새 학기는 데이터 파일을 만들고 여기에 한 덩어리를 더한다
export const TERMS = [
  {
    id: 'winter-2026',
    href: '/courses/winter-2026',
    name: '2026년 겨울학기 개설과목',
    title: '겨울학기 개설과목',
    en: 'Winter 2026',
    updated: WINTER_2026_UPDATED,
    courses: WINTER_2026_COURSES,
    trip: true, // 회기분석 해외현장연수 카드
    byProgram: false,
  },
  {
    id: 'spring-2027',
    href: '/courses/spring-2027',
    name: '2027년 봄학기 개설과목',
    title: '봄학기 개설과목',
    en: 'Spring 2027',
    updated: SPRING_2027_UPDATED,
    courses: SPRING_2027_COURSES,
    trip: false,
    byProgram: true, // 수강 대상을 과정(PMBA 등)별로 거른다
  },
] as const satisfies readonly { courses: Course[]; [k: string]: unknown }[];

export type TermId = (typeof TERMS)[number]['id'];
export const termOf = (id: string) => TERMS.find((t) => t.id === id);
