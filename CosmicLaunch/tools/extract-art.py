#!/usr/bin/env python3
"""Cut extra sprites from the rocktupgrade library into src/art-extra.js.

usage: python3 tools/extract-art.py [library folder] [debug folder]
The source sheets are only read. src/art.js (the first sprite set) is untouched.
"""
import sys, glob, io, base64, json, os
from collections import deque
import numpy as np
from PIL import Image

LIB = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/Downloads/rocktupgrade')
DEBUG = sys.argv[2] if len(sys.argv) > 2 else None
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = {}

def sheets(p): return sorted(glob.glob(f'{LIB}/{p}/**/*.png', recursive=True))
def load(p, i=0): return Image.open(sheets(p)[i]).convert('RGB')

def key(im, tol=26, seeds='all'):
    """Flood the paper colour in from the borders, so white inside a sprite survives."""
    a = np.asarray(im).astype(int); h, w, _ = a.shape
    seen = np.zeros((h, w), bool); q = deque()
    edge = [(0, x) for x in range(w)]
    if seeds == 'all': edge += [(h-1, x) for x in range(w)] + [(y, 0) for y in range(h)] + [(y, w-1) for y in range(h)]
    for e in edge:
        if not seen[e]: seen[e] = True; q.append(e)
    paper = a[0, 0]
    keep = np.abs(a - paper).max(2) > tol
    for e in edge:
        if keep[e]: seen[e] = False
    q = deque(e for e in edge if not keep[e])
    while q:
        y, x = q.popleft()
        for v, u in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
            if 0 <= v < h and 0 <= u < w and not seen[v, u] and not keep[v, u]:
                seen[v, u] = True; q.append((v, u))
    rgba = np.dstack([a, np.where(seen, 0, 255)]).astype('uint8')
    return Image.fromarray(rgba)

def largest(im, grow=3):
    """Keep the biggest island (plus anything within a few pixels of it)."""
    solid = np.asarray(im)[..., 3] > 0; h, w = solid.shape
    near = solid.copy()
    for _ in range(grow): near[1:] |= near[:-1]; near[:-1] |= near[1:]; near[:, 1:] |= near[:, :-1]; near[:, :-1] |= near[:, 1:]
    seen = np.zeros((h, w), int); best = (0, 0); n = 0
    for y, x in zip(*np.where(near)):
        if seen[y, x]: continue
        n += 1; size = 0; q = deque([(y, x)]); seen[y, x] = n
        while q:
            v, u = q.popleft(); size += solid[v, u]
            for a, b in ((v-1, u), (v+1, u), (v, u-1), (v, u+1)):
                if 0 <= a < h and 0 <= b < w and near[a, b] and not seen[a, b]: seen[a, b] = n; q.append((a, b))
        best = max(best, (size, n))
    p = np.asarray(im).copy(); p[..., 3] = np.where((seen == best[1]) & solid, 255, 0)
    return Image.fromarray(p)

def trim(im):
    al = np.asarray(im)[..., 3] > 0
    ys, xs = np.where(al.sum(1) > 1)[0], np.where(al.sum(0) > 1)[0]
    return im.crop((xs[0], ys[0], xs[-1]+1, ys[-1]+1))

def fit(im, w=None, h=None):
    s = w / im.width if w else h / im.height
    size = max(1, round(im.width*s)), max(1, round(im.height*s))
    a = im.convert('RGBa').resize(size, Image.BOX).convert('RGBA')
    p = np.asarray(a).copy(); p[..., 3] = np.where(p[..., 3] > 120, 255, 0)
    return Image.fromarray(p)

def cell(im, cols, rows, c, r, pad=0):
    w, h = im.width/cols, im.height/rows
    return im.crop((int(c*w)+pad, int(r*h)+pad, int((c+1)*w)-pad, int((r+1)*h)-pad))

def add(name, im, colors=48):
    al = im.getchannel('A') if im.mode == 'RGBA' else None
    q = im.convert('RGB').quantize(colors-1, dither=0).convert('RGB')
    if al: q = q.convert('RGBA'); q.putalpha(al)
    b = io.BytesIO(); q.save(b, 'PNG', optimize=True)
    out[name] = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
    if DEBUG: os.makedirs(DEBUG, exist_ok=True); q.save(f'{DEBUG}/{name}.png')
    print(f'{name:12} {q.width}x{q.height} {len(b.getvalue())}')

def sprite(name, im, tol=26, one=False, **size):
    k = key(im, tol); add(name, fit(trim(largest(k) if one else k), **size))

# ---- horizon strips -------------------------------------------------------
city = load('08_*/02_*', 0)
sky = city.crop((2, 296, 1454, 516)).resize((726, 110), Image.BOX).convert('RGBA')
p = np.asarray(sky).copy(); bayer = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
for y in range(110):
    f = min(1, max(0, (y-4)/38))
    p[y, :, 3] = np.where(np.tile(bayer[y % 4], 182)[:726] < f, 255, 0)
add('skyline', Image.fromarray(p), 40)
add('blocks', fit(trim(key(city.crop((0, 536, 1456, 784)), 30)), w=728), 40)
mt = load('08_*/02_*', 1).crop((4, 228, 1452, 504))
a = np.asarray(mt).astype(int)
f = key(mt.crop((0, 0, mt.width, mt.height)), 34, 'top')
add('range', fit(trim(f), w=724), 40)
sea = load('08_*/03_*', 1).crop((12, 300, 1444, 488))
add('cloudsea', sea.resize((716, 94), Image.BOX), 40)
cu = load('08_*/03_*', 1)
for i, (l, r) in enumerate([(30, 432), (440, 725), (730, 1100), (1125, 1420)]):
    sprite(f'cumulus{i}', cu.crop((l, 555, r, 760)), 14, w=round((r-l)*.52))

# ---- yard -----------------------------------------------------------------
kid = fit(trim(key(load('04_*').crop((330, 110, 420, 222)), 40)), h=34)
k = np.asarray(kid).copy(); h, w = k.shape[:2]
ramps = dict(hair=[(43,20,24),(92,44,32),(143,74,40)], skin=[(110,52,38),(214,134,84),(255,205,150)],
             shirt=[(92,20,40),(214,56,44),(255,232,196)], pants=[(20,30,66),(38,76,150),(84,140,214)],
             shoe=[(24,20,40),(196,60,48),(255,250,230)], steel=[(26,34,58),(120,140,164),(232,242,248)])
if DEBUG: kid.save(f'{DEBUG}/kid_raw.png') if os.path.isdir(DEBUG) else None
body = w*.60
for y in range(h):
    for x in range(w):
        if not k[y, x, 3]: continue
        v = int(k[y, x, :3].mean()); t = y/h
        part = 'steel' if x > body and t > .42 else 'hair' if t < .27 else 'skin' if t < .5 else 'shirt' if t < .72 else 'pants' if t < .9 else 'shoe'
        if part == 'skin' and v < 70: part = 'hair'
        k[y, x, :3] = ramps[part][0 if v < 70 else 1 if v < 170 else 2]
kid = Image.fromarray(k); kid = kid.crop((0, 0, w, h)); add('kid', kid, 32)

fly = load('05_World/Flight*', 0)
def tint(im, dark, light):
    a = np.asarray(im).astype(float); v = (a[..., :3].mean(2)/255)[..., None]
    rgb = np.array(dark)*(1-v)+np.array(light)*v
    return Image.fromarray(np.dstack([rgb, a[..., 3]]).astype('uint8'))
add('airballoon', tint(fit(trim(largest(key(cell(fly, 5, 4, 3, 1, 8), 26))), h=64), (96, 22, 48), (255, 214, 120)), 24)
add('plane', tint(fit(trim(largest(key(cell(fly, 5, 4, 2, 1, 4), 26))), w=96), (40, 58, 96), (255, 255, 255)), 24)
add('kite', tint(fit(trim(largest(key(cell(fly, 5, 4, 4, 0, 8), 26))), h=46), (100, 20, 60), (255, 170, 90)), 24)

# ---- upgrade and reward icons ----------------------------------------------
ic = load('06_UI/Upgrades')
names = [['i_nozzle','i_body','i_bottle','i_can','i_clamp','i_rail'],['i_spring','i_gauge','i_shield','i_cool','i_weight','i_wheel'],
         ['i_meter','i_peak','i_mix','i_coins','i_gear','i_magnet'],['i_spark',None,None,None,None,None]]
bx, by = [1262/14, 1532/14], None
W, H = ic.size
for r, row in enumerate(names):
    for c, n in enumerate(row):
        if not n: continue
        cx, cy = (0.0865+c*.1652)*W, (.172+r*.2165)*H
        sprite(n, ic.crop((int(cx-72), int(cy-68), int(cx+72), int(cy+68))), 26, h=40)
col = load('06_UI/Collectibles', 0)
sprite('blueprint', cell(col, 5, 4, 3, 1, 10), h=34)
sprite('loot', cell(col, 5, 4, 3, 3, 4), w=60)
ms = load('06_UI/Altitude*', 1)
medal = fit(trim(key(cell(ms, 5, 4, 4, 3, 8), 30)), h=40)
add('medal_g', medal)
lum = np.asarray(medal).astype(float)[..., :3].mean(2)/255
for n, d, l in (('medal_s', (70, 84, 112), (250, 253, 255)), ('medal_b', (92, 36, 28), (255, 190, 120))):
    g = np.asarray(medal).copy(); g[..., :3] = (np.array(d)*(1-lum[..., None])+np.array(l)*lum[..., None]); add(n, Image.fromarray(g))
fin = load('03_Components/Fins', 0)
sprite('finart0', cell(fin, 5, 4, 0, 0, 6), h=30); sprite('finart2', cell(fin, 5, 4, 2, 0, 6), h=30); sprite('finart3', cell(fin, 5, 4, 0, 1, 6), h=30)

# ---- map previews and future silhouettes -----------------------------------
def thumb(name, p, i, box): add('w_'+name, load(p, i).crop(box).resize((84, 56), Image.BOX), 28)
thumb('city', '08_*/02_*', 0, (560, 310, 836, 494))
thumb('peaks', '08_*/02_*', 1, (270, 236, 624, 472))
thumb('clouds', '08_*/03_*', 1, (560, 200, 854, 396))
thumb('strato', '08_*/04_*', 0, (520, 330, 756, 487))
thumb('edge', '08_*/04_*', 2, (560, 240, 875, 450))
thumb('orbit', '08_*/05_*', 0, (420, 200, 960, 560))
thumb('moon', '08_*/06_*', 0, (420, 330, 760, 500))
thumb('solar', '08_*/08_*', 0, (560, 340, 890, 520))
thumb('stars', '08_*/08_*', 0, (30, 330, 270, 490))
thumb('galaxy', '08_*/08_*', 1, (30, 320, 350, 530))
rk = lambda n, p, i, c, r, **s: sprite(n, cell(load(p, i), 4, 3, c, r, 6), 40, one=True, **s)
rk('r_comb', '01_Rockets/02_*', 0, 0, 2, h=56); rk('r_nuke', '01_Rockets/03_*', 1, 3, 0, h=52)
rk('r_warp', '01_Rockets/04_*', 1, 2, 2, h=48); rk('r_sub', '01_Rockets/05_*', 1, 3, 1, h=54)
rk('l_nuke', '02_Launchers/03_*', 0, 3, 1, h=48); rk('l_warp', '02_Launchers/04_*', 1, 2, 1, h=48); rk('l_ring', '02_Launchers/05_*', 1, 3, 0, h=52)

# ---- late game: worlds to pass, ships and gates of the last two eras ------------
cel = load('05_World/Cel*', 1)
grid = ['moon','earth','mars','ice','jupiter','saturn','neptune','sun','ice2','lava','alien','rock','comet','veil','star','hole','galaxy','pulsar','bloom','ember']
for i, n in enumerate(grid):
    sprite('b_'+n, cell(cel, 5, 4, i % 5, i // 5, 6), 18 if n in ('veil', 'comet') else 26, h=62 if n != 'saturn' else 56)
wr = load('01_Rockets/04_*', 1); sprite('ship_w', cell(wr, 4, 3, 2, 2, 4), 40, h=112)
sb = load('01_Rockets/05_*', 2)
for n, c, r in (('ship_z0', 1, 0), ('ship_z1', 1, 1), ('ship_z2', 2, 2)): sprite(n, cell(sb, 4, 3, c, r, 4), 40, one=(n == 'ship_z0'), h=104 if n != 'ship_z2' else 124)
pg = load('02_Launchers/04_*', 1); sprite('gate_w', cell(pg, 4, 3, 2, 1, 4), 40, one=True, w=190)
pr = load('02_Launchers/05_*', 1)
for n, c, r in (('gate_z', 3, 1), ('gate_z2', 3, 0)): sprite(n, cell(pr, 4, 3, c, r, 4), 40, one=True, h=150)
mv = load('08_*/10*', 0)
def wthumb(name, im): add('w_'+name, im.resize((84, 56), Image.BOX), 28)
wthumb('web', mv.crop((560, 300, 890, 520))); wthumb('far', load('08_*/08_*', 1).crop((760, 320, 1120, 540))); wthumb('wall', load('08_*/09*', 1).crop((480, 290, 980, 540)))

open(f'{HERE}/src/art-extra.js', 'w').write('Object.assign(art,' + json.dumps(out, separators=(',', ':')) + ')\n')
print('total', sum(map(len, out.values())))
