// 구글 글꼴 서버가 가끔 확장자 없는 주소(https://fonts.gstatic.com/l/font?kit=...)를 주는데,
// Next 14.2.5의 next/font는 주소 끝의 .woff2를 꼭 찾다가 "Cannot read properties of null (reading '1')"로 빌드를 멈춘다.
// 확장자가 없으면 woff2로 보도록 그 한 줄만 고친다 (next/font는 늘 woff2를 받도록 요청한다). Next를 올려서 필요 없어지면 지운다.
const fs = require('fs');

const file = require.resolve('next/dist/compiled/@next/font/dist/google/loader.js');
const before = '.exec(googleFontFileUrl)[1]';
const after = ".exec(googleFontFileUrl)?.[1] ?? 'woff2'";
const code = fs.readFileSync(file, 'utf8');

if (code.includes(after)) console.log('next/font 고침: 이미 되어 있음');
else if (code.includes(before)) {
  fs.writeFileSync(file, code.replace(before, () => after));
  console.log('next/font 고침: 완료');
} else console.warn('next/font 고침: 고칠 줄을 못 찾았어요. Next 판이 바뀌었다면 이 파일이 아직 필요한지 확인하세요.');
