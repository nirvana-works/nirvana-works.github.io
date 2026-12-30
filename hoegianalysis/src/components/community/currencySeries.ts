// 연재 '화폐로 보는 인물 평전'. 새 글을 올리면 episodes 끝에 한 줄 추가한다
export const CURRENCY_SERIES = {
  title: '화폐로 보는 인물 평전',
  subtitle: '지폐 속 인물을 따라 읽는 경제·역사 이야기',
  href: '/portfolio/currency',
  episodes: [
    { slug: 'intro', title: '서론', date: '2026년 12월 25일' },
    { slug: 'franklin', title: '1장 벤저민 프랭클린: 100달러의 얼굴은 왜 대통령이 아닐까', date: '2026년 12월 25일' },
    { slug: 'washington', title: '2장 조지 워싱턴: 1달러의 얼굴은 왜 권력을 내려놓았을까', date: '2026년 12월 30일' },
  ],
};

// 바로 다음 글. 책 끝의 '이어서 읽기'에 쓴다. 마지막 글이면 없다
export function nextEpisode(slug: string) {
  const { episodes, href } = CURRENCY_SERIES;
  const next = episodes[episodes.findIndex((e) => e.slug === slug) + 1];
  if (!next) return undefined;
  const [title, subtitle] = next.title.split(': ');
  return { href: `${href}/${next.slug}`, title, subtitle };
}
