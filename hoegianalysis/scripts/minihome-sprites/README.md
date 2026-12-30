# 미니룸 이미지 만들기

`public/minihome/`의 이미지와 `sprites.json`을 만드는 도구. 사이트가 돌아갈 때는 쓰지 않는다.

**제미나이 그림** (`art/`, 자홍색 배경): 침대·책상·소파·책장·창문·포스터·시계·선반·캐릭터. `cutout.py`가 오려서 좌우로 뒤집어 두 방향을 만들고, 캐릭터는 몸통·다리·내린 팔·든 팔로 나눈다. 캐릭터를 더하려면 `people-*.webp`처럼 같은 자세·자리의 4명 그림을 넣고 `cutout.py`의 `MORE`와 `homes.ts`의 `LOOKS`에 적는다. `mansion.webp`는 맨션 옥상·빈방·1층 현관으로 자른다.
**찍은 3D 모델** (`main.js`): 아직 그림이 없는 나머지 물건. Kenney의 [Furniture Kit](https://kenney.nl/assets/furniture-kit)(CC0)과 직접 만든 기타·트리.

1. Kenney 키트의 압축을 푼다. 이 폴더 밖의 빈 폴더에 `main.js`, `shoot.js`를 복사하고 `npm i three@0.170 esbuild`, `mkdir out`
2. `npx esbuild main.js --bundle --outfile=b.js` → `node shoot.js <키트 폴더>` (크롬 필요)
3. `python3 pack.py out <hoegianalysis 폴더>` → `python3 cutout.py <hoegianalysis 폴더>` (Pillow, opencv-python 필요. 순서대로)

그림만 바꿨으면 `cutout.py`만 다시 돌리면 된다.
