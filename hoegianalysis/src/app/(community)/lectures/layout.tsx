import { MembersOnly } from '@/components/member/MembersOnly';

// 강의도 학사포탈 안이라 회원 전용
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MembersOnly what="학사포탈" next="/lectures/baf504">
      {children}
    </MembersOnly>
  );
}
