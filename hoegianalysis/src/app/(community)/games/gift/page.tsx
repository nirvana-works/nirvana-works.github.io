export const metadata = { title: '산타 선물' };

// 산타 선물 게임(/gift)은 모임 자리의 큰 화면에 띄워 두는 게임이라 놀이터 안에 끼우지 않고 새 창으로 연다
export default function Page() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-[28px] font-black leading-tight">산타의 선물 배달</h1>
        <p className="text-[14px] text-inkMuted">
          큰 화면의 QR로 이름을 체크인해요. 산타 썰매가 달리는 동안 폰을 가장 많이 터치한 사람이 선물을 받고, 받은 사람은 다음 판에서 빠져요.
        </p>
      </header>
      <a
        href="/gift"
        target="_blank"
        rel="noopener"
        className="flex min-h-[64px] items-center justify-center rounded-[12px] border-2 border-ink bg-[#16352a] text-[20px] font-black text-white"
      >
        🎅 진행자 화면 열기 ↗
      </a>
    </div>
  );
}
