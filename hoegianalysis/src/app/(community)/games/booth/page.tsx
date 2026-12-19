export const metadata = { title: '네컷부스' };

// 네컷부스(/booth)는 아이패드에 띄워 두는 전체 화면 부스라 놀이터 안에 끼우지 않고 새 창으로 연다.
// 앱 설치는 /booth?install=1 에서 안내한다 (설치는 /booth 자기 화면에서만 할 수 있어서)
export default function Page() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-[28px] font-black leading-tight">네컷부스 · 크리스마스</h1>
        <p className="text-[14px] text-inkMuted">
          아이패드나 노트북 카메라로 네 컷을 찍고, 크리스마스 프레임과 스티커로 꾸민 뒤 QR로 폰에 받아 가요. 사진은 24시간 뒤 지워져요.
        </p>
      </header>
      <a
        href="/booth"
        target="_blank"
        rel="noopener"
        className="group block overflow-hidden rounded-[12px] border-2 border-ink bg-[#ece1c8]"
      >
        <div className="flex items-center justify-between gap-4 p-6">
          <div>
            <p className="text-[13px] font-bold tracking-[0.2em] text-[#9e2b2b]">NCUT BOOTH</p>
            <p className="mt-1 text-[34px] font-black leading-none text-[#3d5c47]">CHRISTMAS PHOTO</p>
            <p className="mt-3 text-[15px] font-bold text-ink">눌러서 새 창으로 열기 ↗</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/booth/icon-192.png" alt="" className="h-20 w-20 rounded-[18px] border-2 border-ink transition-transform group-hover:-rotate-3" />
        </div>
      </a>
      <a
        href="/booth?install=1"
        target="_blank"
        rel="noopener"
        className="flex min-h-[52px] items-center justify-center rounded-[12px] border-2 border-ink bg-ink text-[16px] font-bold text-white"
      >
        앱으로 다운받기
      </a>
      <p className="text-[13px] text-inkMuted">
        앱 스토어 없이 홈 화면에 설치돼요. 아이패드는 Safari에서 열어야 해요. 설치하면 주소창 없이 전체 화면으로 열려요.
      </p>
    </div>
  );
}
