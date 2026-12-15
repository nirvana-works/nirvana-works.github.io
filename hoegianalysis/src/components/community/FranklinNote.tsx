// 포트폴리오 '화폐로 보는 인물 평전' 썸네일: 100달러 지폐 속 프랭클린 초상 사진을
// 회기랩 색(라임·큐브 파랑)으로 바꾸고, 지폐처럼 보이도록 겹 테두리·물결 무늬(기요셰)·
// 초상 둘레 장식 고리·모서리 액면을 얹었다.
// 미국 지폐 복제 규정상 실제 크기의 75% 미만·한 면만 쓰므로 썸네일 크기로만 쓴다

const INK = '#1a1a1a';
const BLUE = '#2B50E6';

// 지폐 바탕의 물결선: 위상만 조금씩 다른 사인 곡선을 겹쳐 기요셰 느낌을 낸다
function wave(y: number, amp: number, phase: number) {
  let d = `M0 ${y}`;
  for (let x = 0; x <= 84; x += 3) {
    d += ` L${x} ${(y + amp * Math.sin((x / 84) * Math.PI * 4 + phase)).toFixed(2)}`;
  }
  return d;
}

const WAVES = Array.from({ length: 14 }, (_, i) => wave(4 + i * 6, 2.2, i * 0.7));

export function FranklinNote({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 84" className={className} role="img" aria-label="회기랩 색으로 바꾼 100달러 지폐 속 프랭클린 초상">
      <defs>
        <clipPath id="fn-oval">
          <ellipse cx="42" cy="44" rx="28" ry="32" />
        </clipPath>
        <clipPath id="fn-inner">
          <rect x="3" y="3" width="78" height="78" rx="3" />
        </clipPath>
      </defs>

      {/* 바탕: 라임 종이 + 파란 물결 무늬 */}
      <rect width="84" height="84" fill="#DDE5A6" />
      <g clipPath="url(#fn-inner)" fill="none" stroke={BLUE} strokeWidth="0.5" opacity="0.45">
        {WAVES.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      {/* 겹 테두리 */}
      <rect x="2.5" y="2.5" width="79" height="79" rx="3.5" fill="none" stroke={INK} strokeWidth="1.6" />
      <rect x="5.5" y="5.5" width="73" height="73" rx="2" fill="none" stroke={INK} strokeWidth="0.6" strokeDasharray="1.2 1" />

      {/* 초상 둘레 장식 고리 (톱니 모양) */}
      <ellipse cx="42" cy="44" rx="31" ry="35" fill="none" stroke={BLUE} strokeWidth="2.4" strokeDasharray="1 1.1" />

      {/* 초상: 실제 100달러 앞면(퍼블릭 도메인, Wikimedia Commons)을 두 색으로 바꾼 사진 */}
      <ellipse cx="42" cy="44" rx="28" ry="32" fill={BLUE} />
      <image href="/hoegilab/franklin-duo.webp" x="8" y="10" width="68" height="68" clipPath="url(#fn-oval)" preserveAspectRatio="xMidYMid slice" />
      <ellipse cx="42" cy="44" rx="28" ry="32" fill="none" stroke={INK} strokeWidth="2" />

      {/* 모서리 액면 */}
      <g fontFamily="var(--font-latin), sans-serif" fontWeight="900" fill={INK} stroke="#DDE5A6" strokeWidth="1.6" paintOrder="stroke">
        <text x="7" y="15" fontSize="9">100</text>
        <text x="77" y="77" fontSize="9" textAnchor="end">100</text>
      </g>
    </svg>
  );
}
