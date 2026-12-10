import { Presenter } from '@/components/community/lecture/Presenter';

export const metadata = { title: 'CALLOS 발표 C안 · Hoegilab' };

// C안(출근길 시안: 지하철 사진 + 흑백 스티커). 회원 전용 게이트는 상위 present/callos/layout.tsx가 맡는다
export default function CallosCommutePresentPage() {
  return <Presenter deck="callos-commute" backHref="/portfolio/callos?v=commute" backLabel="발표 자료" />;
}
