// CALLOS 시연 영상: 영상 파일은 저장소(공개)에 두지 않고 Google Drive에 둔다.
// Drive에서 공유 범위를 팀원으로 정해 두면, 그 계정으로 로그인한 브라우저에서만 재생된다.
// 영상을 Drive에 올린 뒤 파일 ID(링크의 /file/d/<ID>/ 부분)를 아래에 넣는다.
export const CALLOS_DEMO_DRIVE_ID = '';

export function DemoVideo({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  if (!CALLOS_DEMO_DRIVE_ID) {
    return (
      <div className={`grid aspect-video place-items-center bg-[#2A2B2E] text-center text-[#FBF8F2] ${className}`} style={style}>
        <div>
          <p className="text-[64px] leading-none" aria-hidden>
            ▶
          </p>
          <p className="mt-5 text-[30px] font-bold">CALLOS 시연 영상 · 3분</p>
          <p className="mt-2 text-[20px] opacity-75">Google Drive 링크를 넣으면 여기서 바로 재생돼요</p>
        </div>
      </div>
    );
  }
  return (
    <iframe
      src={`https://drive.google.com/file/d/${CALLOS_DEMO_DRIVE_ID}/preview`}
      title="CALLOS 시연 영상"
      allow="autoplay; fullscreen"
      allowFullScreen
      className={`block aspect-video border-0 bg-black ${className}`}
      style={style}
    />
  );
}
