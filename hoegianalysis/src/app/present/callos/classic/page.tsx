import { Presenter } from '@/components/community/lecture/Presenter';

export const metadata = { title: 'CALLOS 발표 A안 · Hoegilab' };

// A안(회기랩 디자인, Bob 없음). 회원 전용 게이트는 상위 present/callos/layout.tsx가 맡는다
export default function CallosClassicPresentPage() {
  return <Presenter deck="callos-classic" backHref="/portfolio/callos?v=classic" backLabel="발표 자료" />;
}
