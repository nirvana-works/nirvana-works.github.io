import { FaceHeader } from '@/components/community/FaceHeader';
import { MinihomeBoard } from '@/components/community/minihome/MinihomeBoard';
import { getMember } from '@/lib/members';
import { listRequests } from '@/lib/minihomeSocial';
import { listHomes } from '@/lib/minihomes';

export const metadata = { title: '미니홈피' };
export const dynamic = 'force-dynamic';

export default async function MinihomePage() {
  const member = await getMember();
  const [homes, requests] = await Promise.all([listHomes(member?.id ?? null), member ? listRequests(member) : []]);

  return (
    <div className="flex flex-col gap-6">
      <FaceHeader href="/minihome" />
      <MinihomeBoard initialHomes={homes} nickname={member?.nickname ?? null} requests={requests} />
    </div>
  );
}
