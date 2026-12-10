import { MembersOnly } from '@/components/member/MembersOnly';

// 발표 모드·인쇄 화면도 포트폴리오 글이라 회원 전용 (팀원 얼굴 사진이 들어 있다).
// 로컬 개발 서버(npm run dev)에서만 로그인 없이 바로 열어 리허설할 수 있다. 배포된 사이트는 그대로 회원 전용
export default function Layout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === 'development') return <>{children}</>;
  return (
    <MembersOnly what="포트폴리오" next="/portfolio/callos">
      {children}
    </MembersOnly>
  );
}
