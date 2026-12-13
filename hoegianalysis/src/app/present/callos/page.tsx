import { Presenter } from '@/components/community/lecture/Presenter';

export const metadata = { title: 'CALLOS 발표 · Hoegilab' };

export default function CallosPresentPage() {
  return <Presenter deck="callos" backHref="/portfolio/callos" backLabel="발표 자료" />;
}
