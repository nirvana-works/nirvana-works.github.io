// 꽃다발 편지 (브라우저 코드에서도 쓴다)
export type BouquetLetter = { to: string; from: string; message: string };

export const BOUQUET_NAME_MAX = 16;
export const BOUQUET_MESSAGE_MAX = 200;
export const BOUQUET_ID = /^[A-Za-z0-9]{12}$/;
