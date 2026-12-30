# 찍은 PNG의 빈 여백을 잘라 webp로 줄이고, 위치표 sprites.json을 만든다
# 실행: python3 pack.py <out 폴더> <hoegianalysis 폴더>
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
out, root = sys.argv[1], sys.argv[2]
dst = f'{root}/public/minihome'
os.makedirs(dst, exist_ok=True)
log = json.load(open(f'{out}/log.json'))
S = 100  # 화면 1칸 = 100
def pack(name, frame, q):
    if not frame: return None
    a = Image.open(f'{out}/{name}.png').convert('RGBA')
    l, r, b, t = frame
    k = (r - l) / a.width
    box = a.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    if not box: return None
    a.crop(box).save(f'{dst}/{name}.webp', quality=q, method=6)
    # 바닥 기준점에서 본 [왼쪽, 위, 폭, 높이]
    return [round(v * S, 1) for v in (l + box[0] * k, -t + box[1] * k, (box[2] - box[0]) * k, (box[3] - box[1]) * k)]
def entry(item):
    name, v = item
    e = {'size': v['size']} if v['size'] else {}
    e['at'] = [pack(f'{name}-{k}', f, 88) for k, f in enumerate(v['frames'])]
    if v['size']: e['shadow'] = [pack(f'{name}-{k}-s', f, 60) for k, f in enumerate(v['frames'])]
    return name, e
with ThreadPoolExecutor(6) as pool:
    sprites = dict(pool.map(entry, [i for i in log.items() if i[0] not in ('lit', 'room')]))
# 방의 명암은 검은 막으로 바꾼다 (밝을수록 투명). 섞기 효과 없이 어느 브라우저에서나 같게 보인다
r = Image.open(f'{out}/room.png').convert('RGBA')
g, al = r.convert('L'), r.getchannel('A')
dark = g.point([round(255 * (1 - (v / 255) ** 0.55)) for v in range(256)])
from PIL import ImageChops
m = Image.new('RGBA', r.size, (45, 22, 30, 0)); m.putalpha(ImageChops.multiply(dark, al))
m.save(f'{dst}/room.webp', quality=80, method=6)
b = log['room']
sprites['room'] = {'at': [[round(v * S, 1) for v in (b['l'], -b['t'], b['r'] - b['l'], b['t'] - b['b'])]]}
json.dump(sprites, open(f'{root}/src/components/community/minihome/sprites.json', 'w'), separators=(',', ':'))
print(len(os.listdir(dst)), 'files', sum(os.path.getsize(f'{dst}/{f}') for f in os.listdir(dst)) // 1024, 'KB')
