export type GiftPlayer = {
  id: string;
  name: string;
  taps: number;
  got: boolean;
  gave: boolean;
  gotRound: number;
  gaveRound: number;
  inLine: boolean;
};

export type GiftState = {
  serverNow: number;
  code: string;
  status: 'lobby' | 'running' | 'result' | 'done';
  roundNo: number;
  giverId: string | null;
  winnerId: string | null;
  startAt: number;
  endsAt: number;
  me: string | null;
  players: GiftPlayer[];
};

// 서버 시계와 내 시계의 차이 (서버 시각 - 내 시각)
export const clockOffset = (s: GiftState, receivedAt: number) => s.serverNow - receivedAt;
