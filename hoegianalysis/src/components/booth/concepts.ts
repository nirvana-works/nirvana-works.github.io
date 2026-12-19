// 네컷부스 컨셉: 찍기 전에 고르는 테마. 컨셉마다 결과 사진 모양, 찍을 때 지시, 입력칸이 다르다.
// 새 컨셉은 여기 CONCEPTS에 더하고 compose.ts에 그리는 함수를 붙인다

export type ConceptId = 'basic' | 'mugshot' | 'xmas';

export interface Concept {
  id: ConceptId;
  label: string;
  desc: string;
  /** 화면 포인트 색 */
  accent: string;
  /** 정해진 순서로 지시하는 컨셉이면 4컷 지시문 (없으면 랜덤 포즈 미션) */
  orders?: string[];
  /** 결과 사진의 컷 이름표 */
  cellLabels?: string[];
  /** 사진에 들어가는 두 칸 (Placard의 name, crime 칸을 같이 쓴다) */
  fields?: { name: string; namePh: string; text: string; textPh: string; ideas: string[]; mission: string };
}

export const CRIME_IDEAS = ['회식 무단 이탈', '2차 도주', '귀여움 과다', '단톡방 읽씹', '법카 과다 사용', '노래방 마이크 독점'];
export const WISH_IDEAS = ['메리 크리스마스!', '올해도 고마웠어', '내년에도 잘 부탁해', '산타님 저 착했어요', '눈 오면 연락해', '케이크는 내가 살게'];

/** 지금은 크리스마스만 쓴다. 머그샷·기본 네컷은 아래 OFF_CONCEPTS에 남겨 두고 다시 켜려면 CONCEPTS로 옮긴다 */
export const CONCEPTS: Concept[] = [
  {
    id: 'xmas',
    label: '크리스마스',
    desc: '크리스마스 프레임 인생네컷. 찍고 나서 프레임을 골라요',
    accent: '#b3312b',
  },
];

export const OFF_CONCEPTS: Concept[] = [
  {
    id: 'mugshot',
    label: '머그샷',
    desc: '키 재는 줄 앞에서 찰칵. 이름과 죄목을 팻말에 적어요',
    accent: '#e3682b',
    orders: ['정면을 보세요', '왼쪽으로 돌아서세요', '오른쪽으로 돌아서세요', '억울한 표정!'],
    cellLabels: ['정면', '왼쪽', '오른쪽', '억울'],
    fields: { name: '피의자 이름', namePh: '김회기', text: '죄목', textPh: '회식 무단 이탈', ideas: CRIME_IDEAS, mission: '수사관 지시' },
  },
  {
    id: 'basic',
    label: '기본 네컷',
    desc: '필름·인화지 프레임과 랜덤 포즈 미션',
    accent: '#2e4a3b',
  },
];

export const conceptOf = (id: ConceptId) => [...CONCEPTS, ...OFF_CONCEPTS].find((c) => c.id === id) ?? CONCEPTS[0];

/** 머그샷 팻말 */
export interface Placard {
  name: string;
  crime: string;
  caseNo: string;
}

/** 사건번호: 날짜 + 세 자리 */
export function newCaseNo(date: string) {
  return `${date.replace(/\./g, '')}-${String(Math.floor(Math.random() * 900) + 100)}`;
}

/** 키 재는 줄: 위가 195cm, 아래가 135cm. 5cm마다 줄, 10cm마다 굵은 줄과 숫자(시안처럼 18, 17 … 두 자리) */
export const CHART = { top: 195, bottom: 135, step: 5 };
export function chartLines() {
  const out: { cm: number; label: string; t: number; major: boolean }[] = [];
  for (let cm = CHART.top; cm >= CHART.bottom; cm -= CHART.step) {
    out.push({ cm, label: String(cm / 10), t: (CHART.top - cm) / (CHART.top - CHART.bottom), major: cm % 10 === 0 });
  }
  return out;
}
