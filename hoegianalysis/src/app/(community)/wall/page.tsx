import { redirect } from 'next/navigation';

// 미리 만들어 둔 페이지로 두면 배포판의 응답에 옮겨갈 주소가 빠져서, 요청마다 서버가 답하게 한다
export const dynamic = 'force-dynamic';

// 낙서 벽은 놀이터 안으로 옮겼다. 예전 주소로 들어와도 그대로 열리게 한다
export default function Page() {
  redirect('/games/wall');
}
