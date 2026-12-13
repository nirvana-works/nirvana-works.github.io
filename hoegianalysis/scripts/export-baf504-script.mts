// BAF504 듣는 강의 대본을 챕터별 txt로 뽑는다 (일레븐랩스에 구간별로 넣기용).
// 실행: node scripts/export-baf504-script.mts  → exports/baf504-elevenlabs/
import { mkdirSync, writeFileSync } from 'node:fs';
import { CHAPTERS, BAF504_SCENES, chapterScript } from '../src/lib/lectures/baf504.ts';

const out = 'exports/baf504-elevenlabs';
mkdirSync(out, { recursive: true });
const rows: string[] = [];
let total = 0;
CHAPTERS.forEach((c, i) => {
  const text = chapterScript(c.id);
  const pages = BAF504_SCENES.map((s, k) => (s.ch === c.id ? k + 1 : 0)).filter(Boolean);
  const name = `${String(i).padStart(2, '0')}_${c.name.replace(/[\s~·:]+/g, '_')}.txt`;
  writeFileSync(`${out}/${name}`, text + '\n');
  total += text.length;
  rows.push(`| ${name} | ${pages[0]}~${pages[pages.length - 1]}쪽 | ${text.length.toLocaleString()}자 |`);
});
writeFileSync(
  `${out}/README.md`,
  `# BAF504 듣는 강의 · 일레븐랩스용 챕터별 대본\n\n| 파일 | 페이지 | 글자 수(공백 포함) |\n|---|---|---|\n${rows.join('\n')}\n| 합계 | | ${total.toLocaleString()}자 |\n`,
);
console.log(rows.join('\n') + `\n합계 ${total}`);
