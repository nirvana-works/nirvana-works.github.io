import { MembersOnly } from '@/components/member/MembersOnly';

// 미니홈피는 회원 전용
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MembersOnly what="미니홈피" next="/minihome">
      {children}
    </MembersOnly>
  );
}
