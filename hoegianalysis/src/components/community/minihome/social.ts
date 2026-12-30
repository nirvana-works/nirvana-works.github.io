// 일촌·일촌평·방명록·방문자 수의 모양 (서버와 브라우저가 같이 쓴다)
export const SOCIAL_LIMITS = { comment: 40, guest: 200, title: 10 } as const;
// 사진첩 제한. 큰 사진은 폰에서 긴 변 1280px, 작은 사진은 320px 정사각형으로 줄여 보낸다
export const PHOTO_LIMITS = { perMember: 50, caption: 60, fullPx: 1280, thumbPx: 320, fullBytes: 600_000, thumbBytes: 80_000 } as const;
// 프로필 사진은 480px 정사각형 한 장
export const FACE_LIMITS = { px: 480, bytes: 120_000 } as const;
export type Photo = { id: string; caption: string; createdAt: string; canDelete: boolean };
export const photoUrl = (id: string, size: 'thumb' | 'full') => `/api/minihome/photos/${id}?size=${size}`;

export type PostKind = 'comment' | 'guest';

export type Post = {
  id: string;
  author: string;
  authorTitle: string | null; // 집주인과의 일촌명. 일촌이 아니면 null
  body: string | null; // 볼 수 없는 비밀글이면 null
  secret: boolean;
  createdAt: string;
  canDelete: boolean;
};

// 지금 보는 사람과 집주인의 사이. mine은 내 일촌명, theirs는 상대의 일촌명
export type Relation =
  | { state: 'self' }
  | { state: 'none' }
  | { state: 'unavailable' }
  | { state: 'sent' | 'received' | 'ilchon'; id: string; mine: string; theirs: string };

export type HomeSocial = {
  today: number;
  total: number;
  comments: Post[];
  guestbook: Post[];
  photos: Photo[];
  ilchons: { nickname: string; title: string; unit: number | null }[];
  relation: Relation;
  canWrite: boolean; // 로그인한 회원이면 방명록을 쓸 수 있다
  canComment: boolean; // 일촌평은 일촌만 (관리실은 누구나)
};

export type IlchonRequest = { id: string; nickname: string; mine: string; theirs: string };
