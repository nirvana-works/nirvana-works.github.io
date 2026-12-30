// POST 이 사진을 내 사진첩으로 퍼가기, DELETE 퍼온 사진을 내 사진첩에서 빼기 - 회원만
import { asMember } from '@/lib/minihomeApi';
import { dropScrap, scrapPhoto } from '@/lib/minihomePhotos';

type Ctx = { params: { id: string } };

export async function POST(_: Request, { params }: Ctx) {
  return asMember('POST /api/minihome/photos/[id]/scrap', (member) => scrapPhoto(params.id, member));
}

export async function DELETE(_: Request, { params }: Ctx) {
  return asMember('DELETE /api/minihome/photos/[id]/scrap', (member) => dropScrap(params.id, member));
}
