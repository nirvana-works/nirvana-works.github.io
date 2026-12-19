// 네컷부스 포즈 미션: 컷마다 하나씩, 찍기 전에 화면 위에 띄운다. 한 번 찍을 때 4개를 겹치지 않게 뽑는다

export const MISSIONS = [
  '브이! ✌️',
  '깜짝 놀란 표정',
  '옆 사람 볼 콕',
  '손으로 하트',
  '세상 진지한 표정',
  '윙크 한 번',
  '서로 바라보기',
  '손가락으로 액자 만들기',
  '최대한 못생기게',
  '졸업사진 포즈',
  '턱 괴고 고민 중',
  '머리 위로 큰 하트',
  '메롱',
  '다 같이 만세',
  '눈 감고 자는 척',
  '손가락 총 빵!',
  '꽃받침',
  '어깨동무',
  '90년대 증명사진',
  '화난 척하기',
  '볼 빵빵하게',
  '고양이 손 냥냥',
  '엄지 척',
  '쉿! 조용히',
  '카메라 쳐다보지 않기',
  '웃음 참기',
] as const;

export function pickMissions(n = 4): string[] {
  const pool = [...MISSIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
