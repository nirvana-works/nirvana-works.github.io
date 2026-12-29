// 2027 봄학기 개설과목 (원본: 2027_1.Spring_Semester_Course_Offerings_Guide, 2026.12.24 기준)
// 엑셀 SPRING_2027 시트의 F(분반) · G,H(과목명) · I(학점: L:L:C의 마지막 값) · J(교수) · K(분야) · L(영어)
// · M,N(요일·시간) · P(주차) · Q(강의실) · R(비고) · S(수강 대상) · T,U(이후 신청 가능 시점) 열을 옮겼다.
// 학과별로 중복된 같은 강좌는 하나로 합쳤다. key는 댓글·수강 예정이 붙는 이름표라서 바꾸지 않는다.
import type { Course } from './types';

export const SPRING_2027_UPDATED = '2026.12.24';

export const SPRING_2027_COURSES: Course[] = [
 {
  "id": 1,
  "key": "2027S:확률 및 통계@신은철",
  "name": "확률 및 통계",
  "sub": null,
  "en": "Probability and Statistics",
  "section": null,
  "professor": "신은철",
  "credits": 3,
  "field": "경영경제",
  "lang": "영어강의",
  "days": [
   "금"
  ],
  "time": [
   "금 13:00~16:00"
  ],
  "target": "ME Only",
  "note": "CC.50011 대체, · 경영공학부 석박사과정 학생만 가능 (ME Only)",
  "dates": [],
  "extra": []
 },
 {
  "id": 2,
  "key": "2027S:미시경제분석@황성하",
  "name": "미시경제분석",
  "sub": null,
  "en": "Microeconomic Analysis",
  "section": null,
  "professor": "황성하",
  "credits": 3,
  "field": "경영경제",
  "lang": "영어강의",
  "days": [
   "화"
  ],
  "time": [
   "화 13:00~16:00"
  ],
  "target": "ME Only",
  "note": "학사.대학원 상호인정, ME Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 3,
  "key": "2027S:경영경제수학@인영환",
  "name": "경영경제수학",
  "sub": null,
  "en": "Mathematics for Management and Economics",
  "section": null,
  "professor": "인영환",
  "credits": 3,
  "field": "경영경제",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 16:00~17:30"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 4,
  "key": "2027S:마케팅이론@김종엽",
  "name": "마케팅이론",
  "sub": null,
  "en": "Marketing Theory",
  "section": null,
  "professor": "김종엽",
  "credits": 3,
  "field": "마케팅",
  "lang": "영어강의",
  "days": [
   "월"
  ],
  "time": [
   "월 09:00~12:00"
  ],
  "target": "ME Only",
  "note": "(경공,기경)석박사 과정 학생만 가능",
  "dates": [],
  "extra": []
 },
 {
  "id": 5,
  "key": "2027S:시계열분석 및 예측@전덕빈",
  "name": "시계열분석 및 예측",
  "sub": null,
  "en": "Time series analysis and Forecasting",
  "section": null,
  "professor": "전덕빈",
  "credits": 3,
  "field": "생산전략 및 경영과학",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 13:00~14:30"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 6,
  "key": "2027S:조직행태론@한주훈",
  "name": "조직행태론",
  "sub": null,
  "en": "Organizational Behavior",
  "section": null,
  "professor": "한주훈",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 09:00~12:00"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 7,
  "key": "2027S:IT경영론@이희석",
  "name": "IT경영론",
  "sub": null,
  "en": "IT Management",
  "section": null,
  "professor": "이희석",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 09:00~12:00"
  ],
  "target": "ME Only",
  "note": "경영공학부 석박사과정 학생만 가능 (ME Only)",
  "dates": [],
  "extra": []
 },
 {
  "id": 8,
  "key": "2027S:경영데이터 분석을 위한 머신러닝I@김아현",
  "name": "경영데이터 분석을 위한 머신러닝I",
  "sub": null,
  "en": "Machine Learning for Business Data Analysis I",
  "section": null,
  "professor": "김아현",
  "credits": 3,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 10:30~12:00"
  ],
  "target": "ME Only",
  "note": "경영공학부 석박사과정 학생만 가능 (ME Only)",
  "dates": [],
  "extra": []
 },
 {
  "id": 9,
  "key": "2027S:게임이론 및 응용@인영환",
  "name": "게임이론 및 응용",
  "sub": null,
  "en": "Game Theory and Applications",
  "section": null,
  "professor": "인영환",
  "credits": 3,
  "field": "경영경제",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 14:30~16:00"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 10,
  "key": "2027S:재무론 I@강장구",
  "name": "재무론 I",
  "sub": null,
  "en": "Theory of Finance I",
  "section": null,
  "professor": "강장구",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 09:00~12:00"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 11,
  "key": "2027S:마케팅 모형론@김예원",
  "name": "마케팅 모형론",
  "sub": null,
  "en": "Quantitative Models for Marketing Decisions",
  "section": null,
  "professor": "김예원",
  "credits": 3,
  "field": "마케팅",
  "lang": "영어강의",
  "days": [
   "목"
  ],
  "time": [
   "목 09:00~12:00"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 12,
  "key": "2027S:자산가격실증연구@신승훈",
  "name": "자산가격실증연구",
  "sub": null,
  "en": "Empirical Asset Pricing",
  "section": null,
  "professor": "신승훈",
  "credits": 3,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 13:00~14:30"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 13,
  "key": "2027S:생산전략론@정학진",
  "name": "생산전략론",
  "sub": null,
  "en": "Operations Strategy",
  "section": null,
  "professor": "정학진",
  "credits": 3,
  "field": "생산전략 및 경영과학",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 16:00~19:00"
  ],
  "target": "ME Only",
  "note": "홀수 격년개설",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 14,
  "key": "2027S:연구고급논제@강충한",
  "name": "연구고급논제",
  "sub": null,
  "en": "Classical Readings in Information System Research",
  "section": null,
  "professor": "강충한",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "금"
  ],
  "time": [
   "금 09:00~12:00"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 15,
  "key": "2027S:회계학고급연구@오형일",
  "name": "회계학고급연구",
  "sub": null,
  "en": "Advanced Topics in Accounting Research",
  "section": null,
  "professor": "오형일",
  "credits": 3,
  "field": "회계",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 10:30~12:00"
  ],
  "target": "ME Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 16,
  "key": "2027S:경영공학특수논제<연구논문 설계 및 개발>@박상찬",
  "name": "경영공학특수논제",
  "sub": "연구논문 설계 및 개발",
  "en": "Special Topics in Management Engineering",
  "section": null,
  "professor": "박상찬",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "금"
  ],
  "time": [
   "금 13:00~16:00"
  ],
  "target": "ME Only",
  "note": "ME Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 17,
  "key": "2027S:논문연구(석사)@학과교수",
  "name": "논문연구(석사)",
  "sub": null,
  "en": "Thesis for Graduate Students",
  "section": null,
  "professor": "학과교수",
  "credits": 0,
  "field": "기타(연수/연구)",
  "lang": null,
  "days": [],
  "time": [],
  "target": "ME/IMMS Only",
  "note": "ME Only / IMMS Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 18,
  "key": "2027S:논문연구(박사)@학과교수",
  "name": "논문연구(박사)",
  "sub": null,
  "en": "Thesis for Doctoral Students",
  "section": null,
  "professor": "학과교수",
  "credits": 0,
  "field": "기타(연수/연구)",
  "lang": null,
  "days": [],
  "time": [],
  "target": "ME Only",
  "note": "ME Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 19,
  "key": "2027S:세미나(석사)#A@김상원",
  "name": "세미나(석사)",
  "sub": null,
  "en": "Seminar for Graduate Students",
  "section": "A",
  "professor": "김상원",
  "credits": 0,
  "field": "생산전략 및 경영과학",
  "lang": "영어·한국어",
  "days": [
   "목"
  ],
  "time": [
   "목 16:00~17:30"
  ],
  "target": "ME Only",
  "note": "분야: 경제,IT경영,기술/조직/전략, 생산전략 및 경영과학, 마케팅 · 국내타대학 학점교류생 수강불가",
  "dates": [],
  "extra": []
 },
 {
  "id": 20,
  "key": "2027S:세미나(석사)#B@문서연/오형일",
  "name": "세미나(석사)",
  "sub": null,
  "en": "Seminar for Graduate Students",
  "section": "B",
  "professor": "문서연/오형일",
  "credits": 0,
  "field": "금융/회계",
  "lang": "영어·한국어",
  "days": [
   "목"
  ],
  "time": [
   "목 16:00~17:30"
  ],
  "target": "ME Only",
  "note": "분야: 금융,회계 /국내타대학 학점교류생 수강불가",
  "dates": [],
  "extra": []
 },
 {
  "id": 21,
  "key": "2027S:세미나(박사)#A@김상원",
  "name": "세미나(박사)",
  "sub": null,
  "en": "Seminar for Doctoral Students",
  "section": "A",
  "professor": "김상원",
  "credits": 0,
  "field": "생산전략 및 경영과학",
  "lang": "영어·한국어",
  "days": [
   "목"
  ],
  "time": [
   "목 16:00~17:30"
  ],
  "target": "ME Only",
  "note": "분야: 경제,IT경영,기술/조직/전략, 생산전략 및 경영과학, 마케팅 · 국내타대학 학점교류생 수강불가",
  "dates": [],
  "extra": []
 },
 {
  "id": 22,
  "key": "2027S:세미나(박사)#B@문서연/오형일",
  "name": "세미나(박사)",
  "sub": null,
  "en": "Seminar for Doctoral Students",
  "section": "B",
  "professor": "문서연/오형일",
  "credits": 0,
  "field": "금융/회계",
  "lang": "영어·한국어",
  "days": [
   "목"
  ],
  "time": [
   "목 16:00~17:30"
  ],
  "target": "ME Only",
  "note": "분야: 금융,회계 /국내타대학 학점교류생 수강불가",
  "dates": [],
  "extra": []
 },
 {
  "id": 23,
  "key": "2027S:경영통계분석#KB@정학진",
  "name": "경영통계분석",
  "sub": null,
  "en": "Management Statistical Analysis",
  "section": "KB",
  "professor": "정학진",
  "credits": 3,
  "field": "생산전략 및 경영과학",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 14:30~16:00"
  ],
  "target": "KMBA/TMBA/IMBA Only",
  "note": "KMBA/TMBA/IMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 24,
  "key": "2027S:경제전략론@이기은",
  "name": "경제전략론",
  "sub": null,
  "en": "Economics of Strategy",
  "section": null,
  "professor": "이기은",
  "credits": 3,
  "field": "경영경제",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 14:30~16:00"
  ],
  "target": "KMBA/TMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 25,
  "key": "2027S:거시경제분석#K@강태수",
  "name": "거시경제분석",
  "sub": null,
  "en": "Macroeconomic Analysis",
  "section": "K",
  "professor": "강태수",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "화"
  ],
  "time": [
   "화 19:00~22:00"
  ],
  "target": "KMBA/TMBA/PMBA Only",
  "note": "KMBA/TMBA/PMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 26,
  "key": "2027S:리더십과 조직관리#KA@김태현",
  "name": "리더십과 조직관리",
  "sub": null,
  "en": "Leadership and Organization Management",
  "section": "KA",
  "professor": "김태현",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 09:00~10:30"
  ],
  "target": "KMBA/TMBA/IMBA Only",
  "note": "KMBA/TMBA/IMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 27,
  "key": "2027S:리더십과 조직관리#KB@김태현",
  "name": "리더십과 조직관리",
  "sub": null,
  "en": "Leadership and Organization Management",
  "section": "KB",
  "professor": "김태현",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 13:00~14:30"
  ],
  "target": "KMBA/TMBA/IMBA Only",
  "note": "KMBA/TMBA/IMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 28,
  "key": "2027S:경영전략#KA@백윤석",
  "name": "경영전략",
  "sub": null,
  "en": "Strategic Management",
  "section": "KA",
  "professor": "백윤석",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 10:30~12:00"
  ],
  "target": "KMBA/TMBA/IMBA Only",
  "note": "KMBA/TMBA/IMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 29,
  "key": "2027S:사내기업가정신과 신사업개발@최병철",
  "name": "사내기업가정신과 신사업개발",
  "sub": null,
  "en": "Corporate Entrepreneurship and New Business Development",
  "section": null,
  "professor": "최병철",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": "영어강의",
  "days": [
   "목"
  ],
  "time": [
   "목 16:00~19:00"
  ],
  "target": "KMBA/TMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 30,
  "key": "2027S:벤처성장관리#K@진병채",
  "name": "벤처성장관리",
  "sub": null,
  "en": "Managing Venture Growth",
  "section": "K",
  "professor": "진병채",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 19:00~22:00"
  ],
  "target": "KMBA/TMBA/PMBA/IMBA Only",
  "note": "KMBA/TMBA/PMBA/IMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 31,
  "key": "2027S:마케팅 커뮤니케이션 전략#K@이찬진",
  "name": "마케팅 커뮤니케이션 전략",
  "sub": null,
  "en": "Marketing Communication Strategies",
  "section": "K",
  "professor": "이찬진",
  "credits": 3,
  "field": "마케팅",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 19:00~22:00"
  ],
  "target": "KMBA/TMBA/PMBA Only",
  "note": "KMBA/TMBA/PMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 32,
  "key": "2027S:생산경영@Cong Yang (양 콩)",
  "name": "생산경영",
  "sub": null,
  "en": "Operations Management",
  "section": null,
  "professor": "Cong Yang (양 콩)",
  "credits": 3,
  "field": "생산전략 및 경영과학",
  "lang": "영어강의",
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 13:00~14:30"
  ],
  "target": "KMBA/TMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 33,
  "key": "2027S:경영정보시스템#K@이병태",
  "name": "경영정보시스템",
  "sub": null,
  "en": "Management Information System",
  "section": "K",
  "professor": "이병태",
  "credits": 3,
  "field": "IT경영",
  "lang": "영어강의",
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 09:00~10:30"
  ],
  "target": "KMBA/TMBA/IMBA Only",
  "note": "KMBA/TMBA/IMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 34,
  "key": "2027S:기술 및 산업분석@윤여선",
  "name": "기술 및 산업분석",
  "sub": null,
  "en": "Technology and Industry Analysis",
  "section": null,
  "professor": "윤여선",
  "credits": 3,
  "field": "마케팅",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "KMBA/TMBA/IMBA Only",
  "note": "KMBA/TMBA/IMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 35,
  "key": "2027S:벤처기업과 벤처캐피탈#K@백용욱",
  "name": "벤처기업과 벤처캐피탈",
  "sub": null,
  "en": "Venture Capital",
  "section": "K",
  "professor": "백용욱",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": "영어강의",
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "KMBA/TMBA/PMBA/IMBA/FMBA/DFMBA Only",
  "note": "KMBA/TMBA/PMBA/IMBA/FMBA/DFMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 36,
  "key": "2027S:디지털 전략#K@안재현",
  "name": "디지털 전략",
  "sub": null,
  "en": "Digital strategy",
  "section": "K",
  "professor": "안재현",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 14:30~16:00"
  ],
  "target": "KMBA/TMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 37,
  "key": "2027S:미디어 소비자 심리학과 광고@박병호",
  "name": "미디어 소비자 심리학과 광고",
  "sub": null,
  "en": "Media Consumer Psychology and Advertisement",
  "section": null,
  "professor": "박병호",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 13:00~14:30"
  ],
  "target": "KMBA/TMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 38,
  "key": "2027S:경영 특수논제 II<뉴로경영>#KA@박병호",
  "name": "경영 특수논제 II",
  "sub": "뉴로경영",
  "en": "Special Topics in Management II (Neuro Management)",
  "section": "KA",
  "professor": "박병호",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 14:30~16:00"
  ],
  "target": "KMBA/TMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 39,
  "key": "2027S:경영분석 및 자문@학과교수",
  "name": "경영분석 및 자문",
  "sub": null,
  "en": "Business Analysis and Consulting",
  "section": null,
  "professor": "학과교수",
  "credits": 3,
  "field": "기타(연수/연구)",
  "lang": null,
  "days": [],
  "time": [],
  "target": "KMBA/TMBA/IMBA Only",
  "note": "KMBA/TMBA Only / IMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 40,
  "key": "2027S:재무회계#KB@류충렬",
  "name": "재무회계",
  "sub": null,
  "en": "Financial Accounting",
  "section": "KB",
  "professor": "류충렬",
  "credits": 3,
  "field": "회계",
  "lang": "영어강의",
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 10:30~12:00"
  ],
  "target": "KMBA/TMBA/IMBA Only",
  "note": "KMBA/TMBA/IMBA공동수강 / KMBA/TMBA/IMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 41,
  "key": "2027S:녹색기업가치평가와 사회적 금융@박광우",
  "name": "녹색기업가치평가와 사회적 금융",
  "sub": null,
  "en": "Green Firm Valuation and Social Finance",
  "section": null,
  "professor": "박광우",
  "credits": 1.5,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 10:30~12:00"
  ],
  "target": "FMBA/IMBA/KMBA Only",
  "note": "FMBA/IMBA/KMBA 공동수강",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)",
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 42,
  "key": "2027S:국제경영#P@이재호",
  "name": "국제경영",
  "sub": null,
  "en": "International Business",
  "section": "P",
  "professor": "이재호",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "KMBA/TMBA/PMBA Only",
  "note": "KMBA/TMBA/PMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 43,
  "key": "2027S:경영통계분석#X@김상원",
  "name": "경영통계분석",
  "sub": null,
  "en": "Management Statistical Analysis",
  "section": "X",
  "professor": "김상원",
  "credits": 3,
  "field": "생산전략 및 경영과학",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 09:00~12:00"
  ],
  "target": "EMBA Only",
  "note": "EMBA Only - 1년차",
  "dates": [],
  "extra": [
   "강의실 103호"
  ]
 },
 {
  "id": 44,
  "key": "2027S:경영경제학#X@이창양",
  "name": "경영경제학",
  "sub": null,
  "en": "Managerial Economics",
  "section": "X",
  "professor": "이창양",
  "credits": 3,
  "field": "경영경제",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 13:30~16:30"
  ],
  "target": "EMBA Only",
  "note": "EMBA Only - 2년차",
  "dates": [],
  "extra": [
   "강의실 101호"
  ]
 },
 {
  "id": 45,
  "key": "2027S:경영전략#X@백용욱",
  "name": "경영전략",
  "sub": null,
  "en": "Strategic Management",
  "section": "X",
  "professor": "백용욱",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 09:00~12:00"
  ],
  "target": "EMBA Only",
  "note": "EMBA Only - 2년차",
  "dates": [],
  "extra": [
   "강의실 101호"
  ]
 },
 {
  "id": 46,
  "key": "2027S:마케팅#X@윤여선",
  "name": "마케팅",
  "sub": null,
  "en": "Marketing",
  "section": "X",
  "professor": "윤여선",
  "credits": 3,
  "field": "마케팅",
  "lang": null,
  "days": [
   "금"
  ],
  "time": [
   "금 15:00~18:00"
  ],
  "target": "EMBA Only",
  "note": "EMBA Only - 1년차",
  "dates": [],
  "extra": [
   "강의실 103호"
  ]
 },
 {
  "id": 47,
  "key": "2027S:생산경영 및 공급사슬관리#X@김보원",
  "name": "생산경영 및 공급사슬관리",
  "sub": null,
  "en": "Operations Management & SCM",
  "section": "X",
  "professor": "김보원",
  "credits": 3,
  "field": "생산전략 및 경영과학",
  "lang": null,
  "days": [
   "금"
  ],
  "time": [
   "금 15:00~18:00"
  ],
  "target": "EMBA Only",
  "note": "EMBA Only - 2년차",
  "dates": [],
  "extra": [
   "강의실 101호"
  ]
 },
 {
  "id": 48,
  "key": "2027S:회계 및 재무제표분석#X@오형일",
  "name": "회계 및 재무제표분석",
  "sub": null,
  "en": "Accounting & Financial Statement Analysis",
  "section": "X",
  "professor": "오형일",
  "credits": 3,
  "field": "회계",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 13:30~16:30"
  ],
  "target": "EMBA Only",
  "note": "EMBA Only - 1년차",
  "dates": [],
  "extra": [
   "강의실 103호"
  ]
 },
 {
  "id": 49,
  "key": "2027S:경영통계분석#PA@김상원",
  "name": "경영통계분석",
  "sub": null,
  "en": "Management Statistical Analysis",
  "section": "PA",
  "professor": "김상원",
  "credits": 3,
  "field": "생산전략 및 경영과학",
  "lang": null,
  "days": [
   "화"
  ],
  "time": [
   "화 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "PMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 50,
  "key": "2027S:경영통계분석#PB@김상원",
  "name": "경영통계분석",
  "sub": null,
  "en": "Management Statistical Analysis",
  "section": "PB",
  "professor": "김상원",
  "credits": 3,
  "field": "생산전략 및 경영과학",
  "lang": null,
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "PMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 51,
  "key": "2027S:리더십과 조직관리#PB@한주훈",
  "name": "리더십과 조직관리",
  "sub": null,
  "en": "Leadership and Organization Management",
  "section": "PB",
  "professor": "한주훈",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "PMBA Only, 전공필수",
  "dates": [],
  "extra": []
 },
 {
  "id": 52,
  "key": "2027S:경영전략#PA@이지환",
  "name": "경영전략",
  "sub": null,
  "en": "Strategic Management",
  "section": "PA",
  "professor": "이지환",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "화"
  ],
  "time": [
   "화 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "PMBA Only, 전공필수",
  "dates": [],
  "extra": []
 },
 {
  "id": 53,
  "key": "2027S:경영전략#PB@이지환",
  "name": "경영전략",
  "sub": null,
  "en": "Strategic Management",
  "section": "PB",
  "professor": "이지환",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "PMBA Only, 전공필수",
  "dates": [],
  "extra": []
 },
 {
  "id": 54,
  "key": "2027S:마케팅#PA@윤여선",
  "name": "마케팅",
  "sub": null,
  "en": "Marketing",
  "section": "PA",
  "professor": "윤여선",
  "credits": 3,
  "field": "마케팅",
  "lang": null,
  "days": [
   "화"
  ],
  "time": [
   "화 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "PMBA Only, 1년차 전공필수",
  "dates": [],
  "extra": []
 },
 {
  "id": 55,
  "key": "2027S:마케팅#PB@윤태중",
  "name": "마케팅",
  "sub": null,
  "en": "Marketing",
  "section": "PB",
  "professor": "윤태중",
  "credits": 3,
  "field": "마케팅",
  "lang": null,
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "PMBA Only, 1년차 전공필수",
  "dates": [],
  "extra": []
 },
 {
  "id": 56,
  "key": "2027S:기술경영 및 전략#P@백윤석",
  "name": "기술경영 및 전략",
  "sub": null,
  "en": "Strategic Management of Technology",
  "section": "P",
  "professor": "백윤석",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "수강신청기간: PMBA Only",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 57,
  "key": "2027S:현장적용프로젝트@학과교수",
  "name": "현장적용프로젝트",
  "sub": null,
  "en": "Capstone Project Study",
  "section": null,
  "professor": "학과교수",
  "credits": 3,
  "field": "기타(연수/연구)",
  "lang": null,
  "days": [],
  "time": [],
  "target": "PMBA Only",
  "note": "PMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 58,
  "key": "2027S:기업재무#P@이인무",
  "name": "기업재무",
  "sub": null,
  "en": "Corporate Finance",
  "section": "P",
  "professor": "이인무",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "PMBA Only, 전공필수",
  "dates": [],
  "extra": []
 },
 {
  "id": 59,
  "key": "2027S:재무제표분석#P@서정연",
  "name": "재무제표분석",
  "sub": null,
  "en": "Financial Statement Analysis",
  "section": "P",
  "professor": "서정연",
  "credits": 3,
  "field": "회계",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "PMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 60,
  "key": "2027S:금융시장리스크관리#D@김수헌",
  "name": "금융시장리스크관리",
  "sub": null,
  "en": "Financial Market Risk Management",
  "section": "D",
  "professor": "김수헌",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 14:00~17:00"
  ],
  "target": "DFMBA/PMBA Only",
  "note": "DFMBA/PMBA 공동수강 (@여의도캠퍼스) / DFMBA/PMBA 공동수강",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)",
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 61,
  "key": "2027S:소셜 미디어 및 네트워크 분석#L@임하경",
  "name": "소셜 미디어 및 네트워크 분석",
  "sub": null,
  "en": "Social Media and Network Analysis",
  "section": "L",
  "professor": "임하경",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 13:30~16:30"
  ],
  "target": "IMMS Only",
  "note": "*** 경영공학부 석박사과정 학생 수강 불가",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 62,
  "key": "2027S:비즈니스 애널리틱스와 데이터 마이닝#L@박성혁",
  "name": "비즈니스 애널리틱스와 데이터 마이닝",
  "sub": null,
  "en": "Business Analytics and Data Mining",
  "section": "L",
  "professor": "박성혁",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "IMMS Only",
  "note": "IMMS Only",
  "dates": [],
  "extra": [
   "강의실 도곡"
  ]
 },
 {
  "id": 63,
  "key": "2027S:비즈니스 응용을 위한 인공지능@신동혁",
  "name": "비즈니스 응용을 위한 인공지능",
  "sub": null,
  "en": "Artificial Intelligence for Business Applications",
  "section": null,
  "professor": "신동혁",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 13:30~16:30"
  ],
  "target": "IMMS Only",
  "note": "*** IT경영 특수논제 I 「데이터사이언스를 위한 AI와 ML」 기 수강자는 수강 불가",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 64,
  "key": "2027S:IT경영 고급연구방법론#L@강금석",
  "name": "IT경영 고급연구방법론",
  "sub": null,
  "en": "Advanced Research Methods in IT Management",
  "section": "L",
  "professor": "강금석",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 09:00~12:00"
  ],
  "target": "IMMS Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 65,
  "key": "2027S:IT경영 특수논제 Ⅰ<인공지능을 활용한 스마트 경영 - 원리와 응용>#LA@민대기",
  "name": "IT경영 특수논제 Ⅰ",
  "sub": "인공지능을 활용한 스마트 경영 - 원리와 응용",
  "en": "Special Topics in IT Management I",
  "section": "LA",
  "professor": "민대기",
  "credits": 3,
  "field": "IT경영",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 09:00~12:00"
  ],
  "target": "IMMS Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 66,
  "key": "2027S:개별연구(석사)@학과교수",
  "name": "개별연구(석사)",
  "sub": null,
  "en": "Independent Study for Graduate Students",
  "section": null,
  "professor": "학과교수",
  "credits": 3,
  "field": "기타(연수/연구)",
  "lang": null,
  "days": [],
  "time": [],
  "target": "IMMS Only",
  "note": "IMMS Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 67,
  "key": "2027S:린스타트업@이지환",
  "name": "린스타트업",
  "sub": null,
  "en": "Lean Startup for Social Ventures",
  "section": null,
  "professor": "이지환",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 16:00~17:30"
  ],
  "target": "IMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 68,
  "key": "2027S:사회적 기업가정신@배종태",
  "name": "사회적 기업가정신",
  "sub": null,
  "en": "Social Entrepreneurship",
  "section": null,
  "professor": "배종태",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 13:00~14:30"
  ],
  "target": "IMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 69,
  "key": "2027S:소셜 이슈 분석과 미션 수립@장대철",
  "name": "소셜 이슈 분석과 미션 수립",
  "sub": null,
  "en": "Analyzing Social Issues and Developing Mission",
  "section": null,
  "professor": "장대철",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 13:00~14:30"
  ],
  "target": "IMBA Only",
  "note": "IMBA(소셜벤처) 1년차 (필수) 수강 과목",
  "dates": [],
  "extra": []
 },
 {
  "id": 70,
  "key": "2027S:녹색경영론@박형건",
  "name": "녹색경영론",
  "sub": null,
  "en": "Green Business Theory",
  "section": null,
  "professor": "박형건",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "목"
  ],
  "time": [
   "목 16:00~19:00"
  ],
  "target": "IMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 71,
  "key": "2027S:녹색사업 재무타당성 평가@백태영",
  "name": "녹색사업 재무타당성 평가",
  "sub": null,
  "en": "Green Business Financial Feasibility Assessment",
  "section": null,
  "professor": "백태영",
  "credits": 3,
  "field": "회계",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "IMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 72,
  "key": "2027S:창업실습Ⅰ: 아이디어 창출#A@STAFF",
  "name": "창업실습Ⅰ: 아이디어 창출",
  "sub": null,
  "en": "Entrepreneurship Lab I: Ideation",
  "section": "A",
  "professor": "STAFF",
  "credits": 1.5,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "금"
  ],
  "time": [
   "금 09:00~10:30"
  ],
  "target": "IMBA Only",
  "note": "IMBA 1년차 필수",
  "dates": [],
  "extra": []
 },
 {
  "id": 73,
  "key": "2027S:창업실습 Ⅲ: 사업모형 개발#A@STAFF",
  "name": "창업실습 Ⅲ: 사업모형 개발",
  "sub": null,
  "en": "Entrepreneurship Lab III: Developing Business Model",
  "section": "A",
  "professor": "STAFF",
  "credits": 1.5,
  "field": "기술/조직/전략",
  "lang": null,
  "days": [
   "금"
  ],
  "time": [
   "금 10:30~12:00"
  ],
  "target": "IMBA Only",
  "note": "IMBA 2년차 필수",
  "dates": [],
  "extra": []
 },
 {
  "id": 74,
  "key": "2027S:금융윤리와 사회책임#F@신왕건",
  "name": "금융윤리와 사회책임",
  "sub": null,
  "en": "Ethics and Social Responsibility of Finance",
  "section": "F",
  "professor": "신왕건",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "FMBA Only",
  "note": "",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)",
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 75,
  "key": "2027S:기업재무#F@Dierker Martin(디어커 마틴)",
  "name": "기업재무",
  "sub": null,
  "en": "Corporate Finance",
  "section": "F",
  "professor": "Dierker Martin(디어커 마틴)",
  "credits": 3,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 13:00~14:30"
  ],
  "target": "FMBA Only",
  "note": "FMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 76,
  "key": "2027S:재무회계#F@류충렬",
  "name": "재무회계",
  "sub": null,
  "en": "Financial Accounting",
  "section": "F",
  "professor": "류충렬",
  "credits": 3,
  "field": "회계",
  "lang": "영어강의",
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 13:00~14:30"
  ],
  "target": "FMBA Only",
  "note": "FMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 77,
  "key": "2027S:투자분석#F@이인무",
  "name": "투자분석",
  "sub": null,
  "en": "Investment Analysis",
  "section": "F",
  "professor": "이인무",
  "credits": 3,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 14:30~16:00"
  ],
  "target": "FMBA Only",
  "note": "FMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 78,
  "key": "2027S:금융프로그래밍@변석준",
  "name": "금융프로그래밍",
  "sub": null,
  "en": "Financial Accounting",
  "section": null,
  "professor": "변석준",
  "credits": 1.5,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 14:30~16:00"
  ],
  "target": "FMBA Only",
  "note": "FMBA Only",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)"
  ]
 },
 {
  "id": 79,
  "key": "2027S:현장적용프로젝트 연구@학과교수",
  "name": "현장적용프로젝트 연구",
  "sub": null,
  "en": "Field Application Project Research",
  "section": null,
  "professor": "학과교수",
  "credits": 3,
  "field": "기타(연수/연구)",
  "lang": null,
  "days": [],
  "time": [],
  "target": "FMBA/DFMBA Only",
  "note": "FMBA Only / DFMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 80,
  "key": "2027S:채권분석#Q@엄영호",
  "name": "채권분석",
  "sub": null,
  "en": "Analysis of Fixed Income Securities",
  "section": "Q",
  "professor": "엄영호",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 16:00~19:00"
  ],
  "target": "FMBA/MFE Only",
  "note": "FMBA/MFE 공동수강",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)",
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 81,
  "key": "2027S:퀀트 및 팩터투자전략#Q@어지원",
  "name": "퀀트 및 팩터투자전략",
  "sub": null,
  "en": "Quant and Factor Investment Strategy",
  "section": "Q",
  "professor": "어지원",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "금"
  ],
  "time": [
   "금 13:30~16:30"
  ],
  "target": "FMBA/MFE Only",
  "note": "FMBA/MFE 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 82,
  "key": "2027S:대체투자@조훈",
  "name": "대체투자",
  "sub": null,
  "en": "Alternative Investment",
  "section": null,
  "professor": "조훈",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "DFMBA/FMBA Only",
  "note": "DFMBA/FMBA 공동수강",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)",
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 83,
  "key": "2027S:금융 CEO의 역할과 금융산업의 미래#D@박광우",
  "name": "금융 CEO의 역할과 금융산업의 미래",
  "sub": null,
  "en": "The Role of CEOs and the Future of the Financial Services Industry",
  "section": "D",
  "professor": "박광우",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "DFMBA/FMBA Only",
  "note": "DFMBA/FMBA 공동수강",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)",
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 84,
  "key": "2027S:경영통계분석#F@하유성",
  "name": "경영통계분석",
  "sub": null,
  "en": "Management Statistical Analysis",
  "section": "F",
  "professor": "하유성",
  "credits": 3,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "금"
  ],
  "time": [
   "금 09:00~12:00"
  ],
  "target": "FMBA Only",
  "note": "FMBA Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 85,
  "key": "2027S:투자분석#Q@신승훈",
  "name": "투자분석",
  "sub": null,
  "en": "Investment Analysis",
  "section": "Q",
  "professor": "신승훈",
  "credits": 3,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 09:00~10:30"
  ],
  "target": "MFE Only",
  "note": "MFE Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 86,
  "key": "2027S:금융공학프로그래밍 III@김아현",
  "name": "금융공학프로그래밍 III",
  "sub": null,
  "en": "Computer Programming for Financial Engineering III",
  "section": null,
  "professor": "김아현",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 14:30~16:00"
  ],
  "target": "MFE Only",
  "note": "MFE Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 87,
  "key": "2027S:금융공학 연구방법 I#QA@이재람",
  "name": "금융공학 연구방법 I",
  "sub": null,
  "en": "Research Methods in Financial Engineering I",
  "section": "QA",
  "professor": "이재람",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "MFE Only",
  "note": "논문학기(4학기째) 수강, MFE Only · 2027년 8월 졸업 예정자만 수강 가능",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)"
  ]
 },
 {
  "id": 88,
  "key": "2027S:금융공학 연구방법 II#QA@조훈",
  "name": "금융공학 연구방법 II",
  "sub": null,
  "en": "Research Methods in Financial Engineering II",
  "section": "QA",
  "professor": "조훈",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "MFE Only",
  "note": "논문학기(4학기째) 수강, MFE Only",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)"
  ]
 },
 {
  "id": 89,
  "key": "2027S:금융해석학@전준기",
  "name": "금융해석학",
  "sub": null,
  "en": "Stochastic Calculus for Finance",
  "section": null,
  "professor": "전준기",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 10:30~12:00"
  ],
  "target": "MFE Only",
  "note": "",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 },
 {
  "id": 90,
  "key": "2027S:선물 및 옵션#Q@류혁선",
  "name": "선물 및 옵션",
  "sub": null,
  "en": "Futures and Options",
  "section": "Q",
  "professor": "류혁선",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 13:00~14:30"
  ],
  "target": "MFE Only",
  "note": "MFE Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 91,
  "key": "2027S:포트폴리오 최적화 및 운영@최현수",
  "name": "포트폴리오 최적화 및 운영",
  "sub": null,
  "en": "Portfolio Optimization and Management",
  "section": null,
  "professor": "최현수",
  "credits": 1.5,
  "field": "금융",
  "lang": "영어강의",
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 09:00~10:30"
  ],
  "target": "MFE Only",
  "note": "",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)",
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 92,
  "key": "2027S:이자율기간구조@엄영호",
  "name": "이자율기간구조",
  "sub": null,
  "en": "Term Structure of Interest Rates",
  "section": null,
  "professor": "엄영호",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 16:00~19:00"
  ],
  "target": "MFE Only",
  "note": "",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)",
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 93,
  "key": "2027S:경제시장지표 분석 및 예측@강태수",
  "name": "경제시장지표 분석 및 예측",
  "sub": null,
  "en": "Analysis of Economic Indicators and Forecasting",
  "section": null,
  "professor": "강태수",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 13:00~14:30"
  ],
  "target": "MFE Only",
  "note": "",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)",
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 94,
  "key": "2027S:금융시장미시구조@김수헌",
  "name": "금융시장미시구조",
  "sub": null,
  "en": "Financial Market Microstructure",
  "section": null,
  "professor": "김수헌",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 09:00~10:30"
  ],
  "target": "MFE Only",
  "note": "",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)",
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 95,
  "key": "2027S:상품 및 통화거래기법@황근호",
  "name": "상품 및 통화거래기법",
  "sub": null,
  "en": "Commodity and FX Trading",
  "section": null,
  "professor": "황근호",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 16:00~17:30"
  ],
  "target": "MFE Only",
  "note": "*** 선수과목: BAF.60003 선물 및 옵션 (이수자에 한하여 수강 가능)",
  "dates": [],
  "extra": [
   "후반기 수업 (9~16주)",
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 96,
  "key": "2027S:금융공학고급논제<금융강화학습>#QB@황근호",
  "name": "금융공학고급논제",
  "sub": "금융강화학습",
  "en": "Advanced Topics in Financial Engineering",
  "section": "QB",
  "professor": "황근호",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "화",
   "목"
  ],
  "time": [
   "화·목 13:00~14:30"
  ],
  "target": "MFE Only",
  "note": "",
  "dates": [],
  "extra": [
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 97,
  "key": "2027S:금융공학특수논제<사례로 보는 금융공학 실무>#QA@김세종",
  "name": "금융공학특수논제",
  "sub": "사례로 보는 금융공학 실무",
  "en": "Special Topics in Financial Engineering",
  "section": "QA",
  "professor": "김세종",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "화"
  ],
  "time": [
   "화 16:00~19:00"
  ],
  "target": "MFE Only",
  "note": "",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)",
   "3일차부터 누구나 신청 가능"
  ]
 },
 {
  "id": 98,
  "key": "2027S:논문연구(석사)@학과교수~9",
  "name": "논문연구(석사)",
  "sub": null,
  "en": "Thesis for Graduate Students",
  "section": null,
  "professor": "학과교수",
  "credits": 9,
  "field": "기타(연수/연구)",
  "lang": null,
  "days": [],
  "time": [],
  "target": "MFE Only",
  "note": "MFE Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 99,
  "key": "2027S:경영통계분석#Q@이창주",
  "name": "경영통계분석",
  "sub": null,
  "en": "Management Statistical Analysis",
  "section": "Q",
  "professor": "이창주",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "월",
   "수"
  ],
  "time": [
   "월·수 10:30~12:00"
  ],
  "target": "MFE Only",
  "note": "MFE Only",
  "dates": [],
  "extra": []
 },
 {
  "id": 100,
  "key": "2027S:재무회계#D@안성진",
  "name": "재무회계",
  "sub": null,
  "en": "Financial Accounting",
  "section": "D",
  "professor": "안성진",
  "credits": 3,
  "field": "회계",
  "lang": null,
  "days": [
   "화"
  ],
  "time": [
   "화 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청&변경기간: DFMBA Only, 1년차 필수",
  "dates": [],
  "extra": [
   "강의실 여의도"
  ]
 },
 {
  "id": 101,
  "key": "2027S:디지털금융 프로그래밍#DA@변석준",
  "name": "디지털금융 프로그래밍",
  "sub": null,
  "en": "Digital Finance Programming",
  "section": "DA",
  "professor": "변석준",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청&변경기간: DFMBA Only, 1년차 필수",
  "dates": [],
  "extra": [
   "강의실 여의도"
  ]
 },
 {
  "id": 102,
  "key": "2027S:디지털금융 프로그래밍#DB@변석준",
  "name": "디지털금융 프로그래밍",
  "sub": null,
  "en": "Digital Finance Programming",
  "section": "DB",
  "professor": "변석준",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청&변경기간: DFMBA Only, 1년차 필수",
  "dates": [],
  "extra": [
   "강의실 여의도"
  ]
 },
 {
  "id": 103,
  "key": "2027S:핀테크창업과 신사업개발@STAFF",
  "name": "핀테크창업과 신사업개발",
  "sub": null,
  "en": "Fintech Startup and New Business Development",
  "section": null,
  "professor": "STAFF",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 09:00~12:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청기간: DFMBA Only, 2년차 필수",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)",
   "강의실 여의도"
  ]
 },
 {
  "id": 104,
  "key": "2027S:금융공학 인공지능 및 기계학습#D@김소정",
  "name": "금융공학 인공지능 및 기계학습",
  "sub": null,
  "en": "Artificial Intelligence and Machine Learning for Financial Engineering",
  "section": "D",
  "professor": "김소정",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 09:00~12:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청기간: DFMBA Only",
  "dates": [],
  "extra": [
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 105,
  "key": "2027S:창업과 법@류혁선",
  "name": "창업과 법",
  "sub": null,
  "en": "Startup and Law",
  "section": null,
  "professor": "류혁선",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청기간: DFMBA Only",
  "dates": [],
  "extra": [
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 106,
  "key": "2027S:알고리즘 거래와 고빈도 금융@황근호",
  "name": "알고리즘 거래와 고빈도 금융",
  "sub": null,
  "en": "Algorithmic Trading and High Frequancy Finance",
  "section": null,
  "professor": "황근호",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "월"
  ],
  "time": [
   "월 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청기간: DFMBA Only",
  "dates": [],
  "extra": [
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 107,
  "key": "2027S:블록체인기술과 활용서비스#DA@이병욱",
  "name": "블록체인기술과 활용서비스",
  "sub": null,
  "en": "Blockchain technology and Application Service",
  "section": "DA",
  "professor": "이병욱",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청기간: DFMBA Only",
  "dates": [],
  "extra": [
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 108,
  "key": "2027S:퀀트 및 팩터투자전략#D@이인무",
  "name": "퀀트 및 팩터투자전략",
  "sub": null,
  "en": "Quant and Factor Investment Strategy",
  "section": "D",
  "professor": "이인무",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "화"
  ],
  "time": [
   "화 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청기간: DFMBA Only",
  "dates": [],
  "extra": [
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 109,
  "key": "2027S:클라우드 컴퓨팅 실습#DA@정우성",
  "name": "클라우드 컴퓨팅 실습",
  "sub": null,
  "en": "Cloud Computing Laboratory",
  "section": "DA",
  "professor": "정우성",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "수"
  ],
  "time": [
   "수 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청기간: DFMBA Only",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)",
   "강의실 여의도",
   "2027.02.25(목) 09:30부터 누구나 신청 가능"
  ]
 },
 {
  "id": 110,
  "key": "2027S:디지털금융 특수논제<LLM 및 RAG 언어모델>#DA@이재훈",
  "name": "디지털금융 특수논제",
  "sub": "LLM 및 RAG 언어모델",
  "en": "Special Topics in Digital Finance",
  "section": "DA",
  "professor": "이재훈",
  "credits": 1.5,
  "field": "금융",
  "lang": null,
  "days": [
   "화"
  ],
  "time": [
   "화 19:00~22:00"
  ],
  "target": "DFMBA Only",
  "note": "DFMBA Only",
  "dates": [],
  "extra": [
   "전반기 수업 (1~8주)",
   "강의실 여의도"
  ]
 },
 {
  "id": 111,
  "key": "2027S:경영통계분석#D@김수헌",
  "name": "경영통계분석",
  "sub": null,
  "en": "Management Statistical Analysis",
  "section": "D",
  "professor": "김수헌",
  "credits": 3,
  "field": "금융",
  "lang": null,
  "days": [
   "토"
  ],
  "time": [
   "토 09:00~12:00"
  ],
  "target": "DFMBA Only",
  "note": "수강신청&변경기간: DFMBA Only, 1년차 필수",
  "dates": [],
  "extra": [
   "강의실 여의도"
  ]
 },
 {
  "id": 112,
  "key": "2027S:벤처기업과 벤처캐피탈(홍릉 캠퍼스 진행)#K@백용욱",
  "name": "벤처기업과 벤처캐피탈(홍릉 캠퍼스 진행)",
  "sub": null,
  "en": "Venture Capital",
  "section": "K",
  "professor": "백용욱",
  "credits": 3,
  "field": "기술/조직/전략",
  "lang": "영어강의",
  "days": [
   "목"
  ],
  "time": [
   "목 19:00~22:00"
  ],
  "target": "KMBA/TMBA/PMBA/IMBA/FMBA/DFMBA Only",
  "note": "KMBA/TMBA/PMBA/IMBA/FMBA/DFMBA 공동수강",
  "dates": [],
  "extra": [
   "수강변경기간부터 누구나 신청 가능"
  ]
 }
];
