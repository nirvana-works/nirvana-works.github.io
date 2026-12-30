# art/의 그림(자홍색 배경)을 오려 public/minihome에 넣고 sprites.json에 더한다. pack.py 다음에 실행
# 실행: python3 cutout.py <hoegianalysis 폴더>
import json, os, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
root = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
dst, table = f'{root}/public/minihome', f'{root}/src/components/community/minihome/sprites.json'
sprites = json.load(open(table))
PX = 3       # 화면 1 = 이미지 3픽셀
C = 70.7107  # 방 한 칸이 화면 가로로 차지하는 길이 (roomSpace.ts의 CX)

def cut(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    m = np.clip(np.minimum(a[..., 0], a[..., 2]) - a[..., 1], 0, 255) / 255  # 자홍색이 섞인 정도
    raw = 1 - np.where(m < 0.2, 0, m)
    alpha = np.clip((raw - 0.42) / 0.5, 0, 1)
    k = np.maximum(raw, 0.3)[..., None]
    f = np.where(raw[..., None] < 1, (a - (1 - k) * np.array([255, 0, 255])) / k, a)
    # 가장자리에 남은 자홍빛은 이웃한 초록값에 맞춰 뺀다
    near = np.asarray(Image.fromarray((alpha * 255).astype('uint8')).filter(ImageFilter.MinFilter(7))) < 250
    lim = f[..., 1] + 28
    for c in (0, 2): f[..., c] = np.where(near & (np.minimum(f[..., 0], f[..., 2]) > lim), np.minimum(f[..., c], lim + (12 if c == 0 else 0)), f[..., c])
    return Image.fromarray(np.dstack([np.clip(f, 0, 255), alpha * 255]).astype('uint8'))

def save(name, im, box, origin, s, q=90):
    """그림의 box 부분을 줄여 저장하고, 기준점 origin에서 본 [왼쪽, 위, 폭, 높이]를 돌려준다 (s = 그림 1픽셀의 화면 크기)"""
    part = im.crop(box)
    w, h = max(1, round(part.width * s * PX)), max(1, round(part.height * s * PX))
    p = np.asarray(part).astype(np.float32); p[..., :3] *= p[..., 3:] / 255
    chans = [Image.fromarray(p[..., i]).resize((w, h), Image.LANCZOS) for i in range(4)]
    r = np.dstack([np.asarray(c) for c in chans]); al = np.clip(r[..., 3:], 0, 255)
    rgb = np.where(al > 0.5, r[..., :3] * 255 / np.maximum(al, 0.5), 0)
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al]).astype('uint8')).save(f'{dst}/{name}.webp', quality=q, method=5)
    return [round(v, 1) for v in ((box[0] - origin[0]) * s, (box[1] - origin[1]) * s, (box[2] - box[0]) * s, (box[3] - box[1]) * s)]

def flip(name, at):
    from PIL import ImageOps
    a, b = name
    ImageOps.mirror(Image.open(f'{dst}/{a}.webp')).save(f'{dst}/{b}.webp', quality=92, method=5)
    return [round(-at[0] - at[2], 1), at[1], at[2], at[3]]

iso = lambda x, z: ((x - z) * C, (x + z) * C / 2)
def soft(name, polys, blur, alpha):
    """흐린 그림자. 좌표는 기준점에서 본 화면 좌표"""
    xs = [x for p in polys for x, _ in p]; ys = [y for p in polys for _, y in p]
    l, t, r, b = min(xs) - blur * 3, min(ys) - blur * 3, max(xs) + blur * 3, max(ys) + blur * 3
    m = Image.new('L', (round(r - l), round(b - t)), 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([(x - l, y - t) for x, y in p], fill=alpha)
    m = m.filter(ImageFilter.GaussianBlur(blur)); im = Image.new('RGBA', m.size, (62, 34, 30, 0)); im.putalpha(m)
    im.save(f'{dst}/{name}.webp', quality=60, method=5)
    return [round(l, 1), round(t, 1), m.width, m.height]

# 좌표는 2000×2000 원본을 1932로 줄여 본 화면에서 쟀다
K = 2000 / 1932
furniture, wall = cut(f'{here}/art/furniture.webp'), cut(f'{here}/art/wall.webp')
# box: 오릴 곳, dir: 그림이 보는 방향, front: 바닥에 닿는 맨 앞 모서리, size: [가로, 높이, 깊이](칸), extra: 앞으로 더 나온 만큼(의자)
S = 0.185
FLOOR = {
    'bed': dict(box=(195, 240, 950, 905), dir=0, front=(467, 890), size=[0.68, 0.62, 1.23]),
    'desk': dict(box=(1115, 230, 1720, 915), dir=0, front=(1517, 901), size=[0.97, 0.85, 0.77], extra=0.32),
    'sofa': dict(box=(228, 1138, 918, 1718), dir=1, front=(462, 1700), size=[1.1, 0.58, 0.58]),
    'shelf': dict(box=(1230, 1070, 1605, 1737), dir=0, front=(1487, 1723), size=[0.64, 1.12, 0.275]),
}
for name, o in FLOOR.items():
    w, h, d = o['size']; ex = o.get('extra', 0)
    a, b = (w, d - ex) if o['dir'] == 0 else (d - ex, w)
    ox, oy = iso(a / 2 - (ex / 2 if o['dir'] else 0), b / 2 - (0 if o['dir'] else ex / 2))  # 자리 한가운데 → 맨 앞 모서리
    s = S / K
    origin = (o['front'][0] * K - ox / s, o['front'][1] * K - oy / s)
    k = o['dir']; at = [None, None]
    at[k] = save(f'{name}-{k}', furniture, tuple(round(v * K) for v in o['box']), origin, s)
    at[1 - k] = flip((f'{name}-{k}', f'{name}-{1 - k}'), at[k])
    sh = []
    for q in (0, 1):
        x, z = (w / 2, d / 2) if q == 0 else (d / 2, w / 2)
        x, z = x - 0.03, z - 0.03
        base = [iso(-x, -z), iso(x, -z), iso(x, z), iso(-x, z)]
        far = 0.16 * min(h, 1)
        sh.append(soft(f'{name}-{q}-s', [base, [(px + far * 80, py - far * 12) for px, py in base]], 5, 95))
    sprites[name] = {'size': o['size'], 'at': at, 'shadow': sh}

WALL = {
    'window': dict(box=(285, 268, 855, 1082), dir=1, mid=(570, 677), s=0.13, size=[1.0, 0.86, 0.1]),
    'poster': dict(box=(1212, 350, 1545, 970), dir=0, mid=(1379, 660), s=0.12, size=[0.53, 0.64, 0.05]),
    'clock': dict(box=(414, 1242, 733, 1632), dir=1, mid=(574, 1437), s=0.095, size=[0.38, 0.38, 0.05]),
    'rack': dict(box=(1080, 1198, 1647, 1665), dir=0, mid=(1427, 1440), s=0.115, size=[0.72, 0.5, 0.2]),
}
for name, o in WALL.items():
    s = o['s'] / K; box = tuple(round(v * K) for v in o['box']); origin = (o['mid'][0] * K, o['mid'][1] * K); k = o['dir']
    at = [None, None]; at[k] = save(f'{name}-{k}', wall, box, origin, s); at[1 - k] = flip((f'{name}-{k}', f'{name}-{1 - k}'), at[k])
    sh = []
    for q in (0, 1):  # 벽 그림자는 물건 모양을 살짝 밀어 흐린 것
        im = Image.open(f'{dst}/{name}-{q}.webp').getchannel('A'); im = im.resize((im.width // PX, im.height // PX))
        m = Image.new('L', (im.width + 24, im.height + 24), 0); m.paste(im.point(lambda v: v * 85 // 255), (12, 12)); m = m.filter(ImageFilter.GaussianBlur(2.6))
        r = Image.new('RGBA', m.size, (62, 34, 30, 0)); r.putalpha(m); r.save(f'{dst}/{name}-{q}-s.webp', quality=60, method=5)
        sh.append([round(at[q][0] - 12 + 3, 1), round(at[q][1] - 12 + 4, 1), m.width, m.height])
    sprites[name] = {'size': o['size'], 'at': at, 'shadow': sh}

# 캐릭터: 몸통·두 다리·내린 팔·흔드는 팔로 나눈다. 걸을 때는 내린 팔을 좌우로 뒤집어 두 팔로 쓴다
def sheet(file):
    a = np.asarray(cut(f'{here}/art/{file}.webp')).copy(); a[985:, :, 3] = 0  # 오른쪽 아래의 별 표시를 뺀다
    return a
people = sheet('people')
Y, X = np.mgrid[0:people.shape[0], 0:people.shape[1]]
P = 0.133
# up: 든 팔, down: 내린 팔 = (윤곽, 도는 축, 팔 뒤에 있는 머리카락의 자리). hair: 머리카락 색
WHO = {
    'hoodie': dict(x=(135, 528), hem=782, mid=313,
        up=([(397, 592), (423, 602), (430, 588), (445, 579), (449, 570), (449, 515), (528, 515), (528, 610), (480, 676), (396, 676)], (402, 632), None),
        down=([(135, 602), (227, 602), (231, 618), (237, 638), (235, 660), (229, 690), (222, 715), (218, 734), (205, 744), (205, 790), (135, 790)], (230, 622), None)),
    'knit': dict(x=(588, 982), hem=781, mid=771, hair=lambda f: f.max(-1) < 150,
        up=([(852, 594), (878, 602), (885, 588), (900, 578), (907, 568), (908, 558), (905, 541), (911, 536), (918, 539), (923, 551), (936, 526), (945, 523), (985, 520), (985, 610), (940, 676), (852, 676)], (856, 632), [(864, 500), (931, 500), (931, 577), (864, 577)]),
        down=([(588, 599), (684, 599), (692, 625), (698, 642), (696, 665), (690, 690), (682, 715), (677, 739), (664, 748), (664, 790), (588, 790)], (689, 620), None)),
    'dress': dict(x=(1042, 1446), hem=845, mid=1232, hair=lambda f: f[..., 2] < f[..., 0] * 0.6,
        up=([(1296, 592), (1310, 585), (1330, 590), (1342, 599), (1349, 605), (1369, 583), (1369, 541), (1374, 536), (1382, 538), (1387, 553), (1403, 526), (1412, 524), (1446, 530), (1446, 565), (1411, 596), (1396, 618), (1381, 645), (1366, 655), (1345, 658), (1318, 659), (1303, 655), (1298, 630)], (1303, 618),
            [(1298, 500), (1380, 500), (1393, 540), (1404, 575), (1430, 662), (1303, 662)]),
        down=([(1167, 591), (1166, 620), (1165, 645), (1161, 668), (1160, 679), (1147, 702), (1131, 720), (1119, 740), (1109, 752), (1103, 772), (1094, 779), (1087, 773), (1085, 761), (1075, 771), (1062, 779), (1054, 777), (1056, 762), (1067, 745), (1084, 728), (1091, 722), (1099, 700), (1111, 675), (1123, 662), (1120, 653), (1125, 645), (1123, 630), (1127, 618), (1139, 605), (1154, 594)], (1160, 612),
            [(1083, 585), (1168, 585), (1163, 680), (1150, 698), (1106, 690), (1084, 655)])),
    'curly': dict(x=(1508, 1904), hem=787, mid=1688,
        up=([(1771, 592), (1796, 600), (1805, 585), (1820, 579), (1824, 570), (1824, 520), (1904, 515), (1904, 610), (1860, 676), (1770, 676)], (1776, 632), None),
        down=([(1508, 602), (1599, 602), (1606, 618), (1615, 645), (1611, 680), (1603, 705), (1597, 725), (1594, 740), (1580, 748), (1580, 790), (1508, 790)], (1606, 622), None)),
}
# 더 그려 온 16명은 첫 그림과 자리와 자세가 같아서, 몸과 팔이 갈리는 선만 따로 쟀다 (어깨 → 겨드랑이 순서)
COLS = [dict(x=(120, 540), mid=313, up=0, dn=0), dict(x=(570, 990), mid=771, up=456, dn=453), dict(x=(1040, 1450), mid=1232, up=919, dn=919), dict(x=(1480, 1905), mid=1688, up=1376, dn=1376)]
dark = lambda f: f.max(-1) < 150
HAND = [(908, 558), (905, 541), (911, 536), (918, 539), (923, 551), (936, 526), (945, 523)]  # 머리카락과 맞닿은 손의 윤곽 (둘째 자리)
def person(col, hem, up, down, over=None, behind=None, outer=None, **more):
    c = COLS[col]; u, d = c['up'], c['dn']
    over = over or [(u + 423, 585), (u + 440, 560), (u + 445, 515)]
    outer = outer or [(d + 130, 690), (d + 198, 602)]
    return dict(x=c['x'], mid=c['mid'], hem=hem, seams=(up, down), **({'hair': dark} if behind else {}), **more,
        up=([up[2], up[1], up[0], *over, (u + 528, 515), (u + 528, 610), (u + 484, 684), (up[2][0] + 8, up[2][1] + 14)], (up[1][0] + 8, 632), behind),
        down=([*down, (d + 210, 790), (d + 130, 790), *outer], (down[2][0] - 5, 622), None))
MORE = {
    'people-campus': {
        'cardigan': person(0, 792, [(391, 586), (392, 630), (396, 663)], [(227, 600), (231, 615), (235, 640), (233, 665), (229, 700), (222, 725), (217, 735), (205, 752)]),
        'varsity': person(1, 790, [(846, 586), (846, 630), (852, 665)], [(688, 600), (690, 618), (694, 648), (688, 680), (680, 710), (674, 728), (663, 740), (652, 760)],
            over=[(879, 604), (884, 595), (895, 586), (903, 574), (908, 566), *HAND], behind=[(890, 500), (934, 500), (933, 545), (922, 572), (908, 587), (886, 590)]),
        'vest': person(2, 791, [(1311, 586), (1311, 630), (1316, 661)], [(1149, 602), (1150, 625), (1150, 650), (1149, 680), (1146, 705), (1138, 720), (1130, 735), (1118, 756)]),
        'overall': person(3, 800, [(1768, 588), (1766, 630), (1768, 661)], [(1606, 597), (1612, 615), (1612, 650), (1611, 690), (1605, 712), (1600, 725), (1590, 745)]),
    },
    'people-winter': {
        'beanie': person(0, 797, [(393, 590), (393, 640), (400, 662)], [(230, 602), (230, 625), (229, 650), (226, 680), (222, 705), (216, 725), (212, 735), (200, 756)]),
        'nordic': person(1, 786, [(853, 588), (851, 630), (853, 668)], [(690, 598), (693, 620), (697, 645), (696, 680), (688, 705), (680, 725), (672, 735), (660, 752)],
            over=[(870, 599), (881, 606), (885, 596), (893, 588), (900, 578), (907, 570), *HAND], behind=[(872, 575), (914, 555), (908, 600), (897, 626), (885, 630), (872, 606)],
            outer=[(583, 672), (640, 664), (650, 648), (659, 632), (670, 614), (682, 602)]),
        'duffle': person(2, 846, [(1312, 599), (1311, 630), (1316, 668)], [(1149, 602), (1151, 625), (1151, 650), (1149, 690), (1143, 710), (1135, 725), (1130, 738), (1116, 760)],
            over=[(1322, 598), (1342, 588), (1359, 560), (1364, 515)]),
        'fleece': person(3, 798, [(1776, 588), (1772, 630), (1780, 674)], [(1608, 598), (1607, 625), (1606, 650), (1604, 680), (1597, 710), (1592, 730), (1587, 746), (1580, 768)],
            over=[(1790, 595), (1799, 597), (1801, 592), (1807, 579), (1815, 571), (1825, 569), (1825, 545), (1831, 537), (1838, 541), (1842, 551), (1855, 528), (1862, 522)],
            behind=[(1810, 500), (1850, 500), (1849, 552), (1838, 572), (1808, 580)]),
    },
    'people-y2k': {
        'leather': person(0, 793, [(395, 586), (394, 630), (398, 662)], [(226, 600), (229, 620), (230, 660), (229, 690), (225, 710), (219, 725), (210, 745), (200, 760)]),
        'track': person(1, 783, [(853, 588), (850, 630), (852, 665)], [(690, 598), (694, 625), (694, 650), (692, 680), (684, 705), (676, 728), (664, 742), (652, 762)],
            over=[(880, 604), (886, 591), (898, 581), (906, 571), *HAND], behind=[(885, 500), (931, 500), (929, 560), (918, 580), (885, 583)]),
        'cap': person(2, 792, [(1311, 586), (1308, 630), (1311, 669)], [(1145, 602), (1156, 625), (1158, 640), (1155, 680), (1150, 708), (1142, 712), (1130, 730), (1115, 760)]),
        'stripe': person(3, 851, [(1770, 588), (1766, 630), (1766, 657)], [(1608, 600), (1616, 625), (1617, 645), (1613, 680), (1608, 702), (1600, 720), (1590, 745), (1580, 760)]),
    },
    'people-fun': {
        'pajama': person(0, 794, [(392, 588), (393, 630), (396, 661)], [(225, 600), (231, 625), (232, 655), (229, 690), (224, 705), (217, 725), (208, 745)]),
        'labcoat': person(1, 864, [(852, 592), (849, 630), (851, 662)], [(688, 600), (693, 625), (693, 665), (690, 690), (684, 708), (676, 725), (662, 745), (655, 760)],
            over=[(866, 600), (879, 606), (884, 592), (897, 580), (905, 570), *HAND]),
        'suit': person(2, 799, [(1312, 588), (1310, 630), (1314, 665)], [(1146, 600), (1149, 625), (1150, 660), (1149, 690), (1143, 710), (1134, 730), (1124, 754)]),
        'dino': person(3, 838, [(1772, 592), (1768, 630), (1772, 668)], [(1605, 600), (1611, 625), (1613, 655), (1610, 690), (1603, 710), (1596, 730), (1590, 742), (1576, 762)],
            over=[(1799, 588), (1816, 567), (1823, 547), (1836, 534), (1846, 515)], tail=[(1784, 800), (1870, 800), (1870, 900), (1790, 890), (1779, 868)]),
    },
}
def inside_of(poly):
    m = Image.new('L', (people.shape[1], people.shape[0]), 0); ImageDraw.Draw(m).polygon(poly, fill=255); return np.asarray(m) > 0
def along(line, w):
    m = Image.new('L', (people.shape[1], people.shape[0]), 0); ImageDraw.Draw(m).line(line, fill=255, width=w, joint='curve'); return np.asarray(m) > 0
def grow(mask, n): return np.asarray(Image.fromarray(mask.astype('uint8') * 255).filter(ImageFilter.MaxFilter(n))) > 0
rig = {}
for file, who in {'people': WHO, **MORE}.items():
  people = sheet(file)
  for name, o in who.items():
      x0, x1 = o['x']; inside = (X >= x0) & (X < x1)
      tail = inside_of(o['tail']) if 'tail' in o else np.zeros_like(X, bool)  # 꼬리는 다리가 아니라 몸에 붙는다
      legs = inside & (Y >= o['hem']) & ~tail
      body = people.copy(); body[~inside | legs, 3] = 0
      origin = (o['mid'], 962)
      parts = {'body': body}
      pivots = {}
      for part, (poly, pivot, behind) in (('armup', o['up']), ('armdn', o['down'])):
          arm = inside_of(poly) & (people[..., 3] > 0)
          side = X > min(x for x, _ in poly) if part == 'armup' else X < max(x for x, _ in poly)
          hide = (grow(arm, 5) if 'hair' in o or part == 'armup' else arm) & side & (np.hypot(X - pivot[0], Y - pivot[1]) > 14)
          for line in o.get('seams', ()): hide &= ~along(line, 11)  # 맞닿는 선에서는 몸을 팔 밑에 조금 남겨 틈을 막는다
          if behind:  # 팔이 비킨 자리에 뒤쪽 머리카락을 채운다
              hole = hide & inside_of(behind)
              src = body.astype(np.float32); known = (inside & ~hide & (body[..., 3] > 200) & o['hair'](src)).astype(np.float32)
              for _ in range(8):
                  den = cv2.blur(known, (19, 19)); num = cv2.blur(src[..., :3] * known[..., None], (19, 19))
                  ok = hole & (known == 0) & (den > 0.01)
                  src[ok, :3] = num[ok] / den[ok][:, None]; known[ok] = 1
              filled = hole & (known > 0)
              body[filled, :3] = np.clip(src[filled, :3], 0, 255); body[filled, 3] = 255
              hide &= ~filled
          body[hide, 3] = 0
          a = people.copy(); a[~arm, 3] = 0; parts[part] = a
          pivots[part] = [round((pivot[0] - origin[0]) * P, 1), round((pivot[1] - origin[1]) * P, 1)]
      for leg, side in (('legl', X < o['mid']), ('legr', X >= o['mid'])):
          l = people.copy(); l[tail, 3] = 0; l[o['hem'] - 22:o['hem']] = l[o['hem'] + 2]  # 몸통 밑으로 조금 이어 붙여 틈이 보이지 않게
          l[~(inside & side & (Y >= o['hem'] - 22)), 3] = 0; parts[leg] = l
      at = {}
      for part, arr in parts.items():
          im = Image.fromarray(arr); b = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
          at[part] = save(f'{name}-{part}', im, (b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2), origin, P)
      rig[name] = {**at, 'pivots': pivots}
sprites['people'] = rig
oval = [(14 * np.cos(t) + 4, 6.5 * np.sin(t)) for t in np.linspace(0, 6.28, 24)]
sprites['person'] = {'shadow': [soft('person-s', [oval], 3, 110)]}
json.dump(sprites, open(table, 'w'), separators=(',', ':'))

# 회기맨션: 옥상과 1층 현관은 그림을 쓰고, 층은 사는 집 수만큼 화면에서 쌓는다
m = Image.open(f'{here}/art/mansion.webp').convert('RGB')
def shrink_to(im, w, name): im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{dst}/{name}.webp', quality=88, method=6)
shrink_to(m.crop((110, 92, 1390, 652)), 1280, 'mansion-roof')
shrink_to(m.crop((835, 1058, 1239, 1402)), 606, 'mansion-empty')
b = np.asarray(m).astype(np.float32).copy()
def spread(x0, x1, y0, y1):  # 양쪽 가장자리 색을 이어 자리를 메운다 (방과 문패 지우기)
    l, r = b[y0:y1, x0 - 6:x0].mean(1), b[y0:y1, x1:x1 + 6].mean(1); k = np.linspace(0, 1, x1 - x0)[None, :, None]
    b[y0:y1, x0:x1] = l[:, None] * (1 - k) + r[:, None] * k
spread(298, 455, 1800, 1856); spread(1048, 1206, 1800, 1856)
tone = np.array([np.interp(np.arange(1446, 1797), (1446, 1600, 1796), c) for c in ((239, 239, 234), (224, 223, 220), (202, 197, 195))]).T
for x0, x1 in ((170, 574), (924, 1330)):  # 1층의 두 방을 벽으로. 현관 쪽은 서서히 섞는다
    keep = np.interp(np.arange(x0, x1), (x0, x0 + 1, x1 - 6, x1) if x0 < 500 else (x0, x0 + 6, x1 - 1, x1), (0, 0, 0, 1) if x0 < 500 else (1, 0, 0, 0))[None, :, None]
    b[1446:1797, x0:x1] = b[1446:1797, x0:x1] * keep + tone[:, None] * (1 - keep)
shrink_to(Image.fromarray(b.clip(0, 255).astype('uint8')).crop((110, 1446, 1390, 1888)), 1280, 'mansion-lobby')
json.dump(sprites, open(table, 'w'), separators=(',', ':'))
