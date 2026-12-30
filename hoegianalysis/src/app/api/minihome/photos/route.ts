// 내 사진첩에 한 장 올리기 - 방이 있는 회원만. 본문은 폰에서 줄인 큰 사진(full)·작은 사진(thumb)과 설명(caption)
import { asMember } from '@/lib/minihomeApi';
import { addPhoto } from '@/lib/minihomePhotos';

export async function POST(request: Request) {
  return asMember('POST /api/minihome/photos', async (member) => addPhoto(member, await request.formData().catch(() => null)));
}
