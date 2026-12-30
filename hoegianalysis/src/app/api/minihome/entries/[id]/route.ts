// PATCH 고치기(집주인), DELETE 지우기(집주인, 운영자)
import { asMember, asMemberOrAdmin } from '@/lib/minihomeApi';
import { deleteEntry, editEntry } from '@/lib/minihomeEntries';

type Ctx = { params: { id: string } };

export async function PATCH(request: Request, { params }: Ctx) {
  return asMember('PATCH /api/minihome/entries/[id]', async (member) => editEntry(params.id, member, await request.json().catch(() => null)));
}

export async function DELETE(_: Request, { params }: Ctx) {
  return asMemberOrAdmin('DELETE /api/minihome/entries/[id]', (member) => deleteEntry(params.id, member));
}
