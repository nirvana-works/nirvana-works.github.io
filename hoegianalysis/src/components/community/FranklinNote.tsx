// 포트폴리오 '화폐로 보는 인물 평전' 썸네일: 100달러 지폐 속 프랭클린 초상 사진을
// 회기랩 색(라임·큐브 파랑)으로 바꾸고, 점선 지폐 테두리·액면·'회' 도장을 얹었다.
// 미국 지폐 복제 규정상 실제 크기의 75% 미만·한 면만 쓰므로 썸네일 크기로만 쓴다
export function FranklinNote({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 84" className={className} role="img" aria-label="회기랩 색으로 바꾼 100달러 지폐 속 프랭클린 초상">
      {/* 지폐 바탕 + 점 무늬 */}
      <defs>
        <pattern id="fn-dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.9" fill="#1a1a1a" opacity="0.18" />
        </pattern>
        <clipPath id="fn-oval">
          <ellipse cx="42" cy="45" rx="23" ry="27" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="84" height="84" fill="#DDE5A6" />
      <rect x="0" y="0" width="84" height="84" fill="url(#fn-dots)" />
      {/* 지폐 테두리 장식 */}
      <rect x="4" y="4" width="76" height="76" rx="5" fill="none" stroke="#1a1a1a" strokeWidth="2" strokeDasharray="3 2" />

      {/* 초상 타원 */}
      <ellipse cx="42" cy="45" rx="23" ry="27" fill="#2B50E6" stroke="#1a1a1a" strokeWidth="2.5" />
      {/* 실제 100달러 앞면(퍼블릭 도메인, Wikimedia Commons)의 초상을 라임·파랑 두 색으로 바꾼 사진 */}
      <image href="/hoegilab/franklin-duo.webp" x="9" y="16" width="57" height="57" clipPath="url(#fn-oval)" preserveAspectRatio="xMidYMid slice" />
      <ellipse cx="42" cy="45" rx="23" ry="27" fill="none" stroke="#1a1a1a" strokeWidth="2.5" />

      {/* 모서리 액면 */}
      <g fontFamily="var(--font-latin), sans-serif" fontWeight="900" fill="#1a1a1a">
        <text x="8" y="16" fontSize="10">100</text>
        <text x="76" y="78" fontSize="10" textAnchor="end">100</text>
      </g>
      {/* 회기랩 도장 */}
      <g transform="rotate(-14 70 18)">
        <circle cx="70" cy="18" r="8" fill="#fff" stroke="#c8322b" strokeWidth="1.8" />
        <text x="70" y="21" fontSize="8" textAnchor="middle" fontWeight="900" fill="#c8322b">회</text>
      </g>
    </svg>
  );
}
