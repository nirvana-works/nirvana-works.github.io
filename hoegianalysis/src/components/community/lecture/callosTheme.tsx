// CALLOS 발표 전용 테마: 확장 프로그램 화면(종이 콜라주)과 같은 종이색·찢은 종이·마스킹테이프·IBM Plex Sans KR
import { IBM_Plex_Sans_KR } from 'next/font/google';

export const callosFont = IBM_Plex_Sans_KR({ weight: ['400', '600', '700'], subsets: ['latin'], variable: '--font-callos' });

export const CALLOS_COLOR = {
  ink: '#2A2B2E',
  paper: '#F6EFE5',
  mustard: '#E2B33C',
  denim: '#4F7DB3',
  denimText: '#3E6898',
  kraft: '#BF9C77',
  alert: '#A8402F',
  pass: '#355C36',
  soft: '#4E4B45',
  rule: '#CFC7B8',
};

export const PAPER = (name: string) => `/hoegilab/callos/paper/${name}.webp`;

// 슬라이드 바탕: 종이 결 타일
export const CALLOS_SLIDE_STYLE: React.CSSProperties = {
  background: `${CALLOS_COLOR.paper} url(${PAPER('paper-tile')}) repeat`,
  backgroundSize: '700px',
  color: CALLOS_COLOR.ink,
  fontFamily: 'var(--font-callos), "Apple SD Gothic Neo", system-ui, sans-serif',
};

// 테두리: 왼쪽 위 CALLOS 글자, 오른쪽 위 테이프에 쪽 번호, 아래 얇은 선 + 진행 점
export function CallosChrome({ index, total, deckTitle }: { index: number; total: number; deckTitle: string }) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <>
      <div className="absolute left-[96px] top-[38px] flex items-baseline gap-3">
        <p className="text-[28px] font-bold leading-none tracking-[-0.03em]">CALLOS</p>
        <p className="text-[15px] font-semibold" style={{ color: CALLOS_COLOR.soft }}>
          운영평가 관리도구
        </p>
      </div>

      <div className="absolute right-[80px] top-[26px] h-[56px] w-[150px] rotate-[3deg]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PAPER('tape-1')} alt="" className="absolute inset-0 h-full w-full" />
        <span className="absolute inset-0 grid place-items-center text-[20px] font-bold tracking-[0.04em]">
          {pad(index + 1)} / {pad(total)}
        </span>
      </div>

      <div className="absolute inset-x-[96px] bottom-[30px] flex items-center justify-between gap-8 pt-[14px]" style={{ borderTop: `2px solid ${CALLOS_COLOR.rule}` }}>
        <p className="truncate text-[15px] font-semibold" style={{ color: CALLOS_COLOR.soft }}>
          {deckTitle}
        </p>
        <div className="flex shrink-0 gap-[7px]">
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className="h-[13px] w-[13px] rounded-full"
              style={{
                background: i === index ? CALLOS_COLOR.mustard : i < index ? CALLOS_COLOR.denim : '#FFFDF9',
                border: `2px solid ${i <= index ? 'transparent' : CALLOS_COLOR.rule}`,
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
