export type Day = '월' | '화' | '수' | '목' | '금' | '토';
export type FieldKey = '금융' | '회계' | '금융/회계' | 'IT경영' | '기술/조직/전략' | '경영경제' | '마케팅' | '생산전략 및 경영과학' | '기타(연수/연구)';

export interface Course {
  id: number;
  key?: string; // 댓글·수강 예정 이름표를 직접 정할 때 (없으면 과목명·교수로 만든다)
  name: string;
  sub: string | null; // <> 안의 부제
  en?: string | null; // 영어 과목명
  section?: string | null; // 분반
  lang?: string | null; // 영어강의 여부
  professor: string;
  credits: number; // 학점 (L:L:C의 마지막 값)
  field: FieldKey;
  days: Day[];
  time: string[]; // 요일별 수업 시간
  target: string | null; // 수강 대상 (등록 첫날 기준)
  note: string; // 비고 (강의일자 제외)
  dates: string[]; // 강의 일자
  extra: string[]; // 연수 기간·장소 같은 추가 안내
}
