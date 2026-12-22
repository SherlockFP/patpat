"""PATPAT boss kit: the MACERA act bosses, their limbs and what they throw. Same toolkit and bake as cast.py.
Run:  /home/user/bpyenv/bin/python scripts/blender/bosses.py [preview_dir [key,key]]
Metres, Y up, front +Z (the face the player sees), origin bottom centre. Limbs are their own models (src/runner/bosses.js hangs them on)."""
import sys, os, math, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast
from cast import *   # noqa

OUT = os.path.join(ROOT, 'assets-src', 'bosses')
C.update({k: lin(v) for k, v in dict(snowb='DCEBFF', bark='8A5332', dbark='5C3320', moss='4FA24A', leaf='2F8F55', lleaf='7BC95A',
    wool='FFF3DC', woold='EBD6AE', horn='C9924E', dhorn='8F6030', gold='FFC634', hay='F2C14E', dhay='C98F2A', cape='D8342F', capd='9E2030', face='7A5C58').items()})

def blob(m, at, r, col, n=60, k=(.95, 1.05)):
    """a soft faceted ball: points on a squashed sphere, hulled"""
    pts = []
    for i in range(n):
        y = 1 - 2 * (i + .5) / n; a = i * 2.39996; q = math.sqrt(1 - y * y); j = m.rng.uniform(*k)
        pts.append((r[0] * q * math.sin(a) * j, r[1] * y * j, r[2] * q * math.cos(a) * j))
    m.hull(pts, col, at=at)

def eye(m, x, y, z, r, white='white'):
    m.disc((x, y, z), r, r * 1.1, white, n=10, ao=False)
    m.disc((x * .9, y - r * .12, z + .03), r * .48, r * .56, 'black', n=8, ao=False)

def brows(m, x, y, z, w, col='black'):
    for sx in (-1, 1):
        m.tube([(sx * (x + w), y + w * .55, z), (sx * (x - w * .7), y - w * .2, z + .05)], [w * .28, w * .22], col, n=5)

# 1) KARTOPCU: a hill of a snow brute with a red pail for a helmet
def kartopcu():
    m = Model(5, lod=.9)
    for sx in (-1, 1): blob(m, (sx * 1.0, .45, .15), (.75, .5, .85), 'hide', n=26)          # blue boots
    blob(m, (0, 2.0, 0), (1.85, 1.6, 1.45), 'snow', n=80)                                    # belly
    blob(m, (0, 3.75, .15), (1.25, 1.05, 1.05), 'snowb', n=60)                               # head
    m.ring((0, 3.0, .1), 1.3, 1.15, .24, 'scarf', n=18, m=6)
    m.tube([(.7, 3.0, 1.2), (1.0, 2.2, 1.55), (1.05, 1.5, 1.6)], [.3, .28, .24], 'scarf', n=6, flat=.45)
    for sx in (-1, 1): eye(m, sx * .42, 3.95, 1.19, .27)
    brows(m, .45, 4.35, 1.14, .34)
    m.tube([(0, 3.65, 1.1), (0, 3.55, 1.95)], [.24, 0], 'orange', n=7, caps=(True, False))    # carrot
    for i, x in enumerate((-.5, -.25, 0, .25, .5)): m.gem((x, 3.22 - .12 * (abs(x) > .3), 1.08 - .1 * abs(x)), .09, 'black')   # coal frown
    for y in (2.35, 1.75): m.gem((0, y, 1.46), .17, 'navy')
    m.tube([(0, 4.45, .05), (0, 5.45, -.05)], [1.05, .72], 'red', n=12)                       # the pail
    m.ring((0, 4.52, .05), 1.06, 1.06, .12, 'mustard', n=14, m=5)
    m.ring((0, 5.42, -.05), .72, .72, .08, 'grey', n=14, m=4)
    return m

def kartopcu_arm():
    m = Model(6, lod=.9)
    blob(m, (0, 1.95, 0), (.55, .55, .55), 'snow', n=26)
    m.tube([(0, 2.0, 0), (.25, 1.2, .1), (.2, .8, .25)], [.42, .36, .34], 'snowb', n=8)
    blob(m, (.2, .62, .3), (.68, .62, .66), 'blue', n=40)                                     # mitten
    m.ring((.21, 1.1, .25), .4, .4, .16, 'cream', n=12, m=5)
    blob(m, (-.35, .75, .6), (.28, .25, .28), 'blue', n=16)
    return m

# 2) ORMAN BEKCISI: a walking old stump with a pine crown for antlers
def bekci():
    m = Model(11, lod=.9)
    for sx in (-1, 1):
        for dz, x in ((.75, .8), (-.6, 1.25)):
            m.tube([(sx * .6, 1.25, 0), (sx * x, .55, dz * .7), (sx * (x + .35), .02, dz * 1.35)], [.55, .34, .1], 'dbark', n=7)
    m.tube([(0, .8, 0), (0, 2.1, 0), (0, 3.4, 0), (0, 4.25, 0)], [1.45, 1.2, 1.28, 1.42], 'bark', n=11)
    m.tube([(0, 4.2, 0), (0, 4.36, 0)], [1.3, 1.25], 'tan', n=11)                              # the sawn top, with rings
    for r in (.95, .55): m.ring((0, 4.37, 0), r, r, .05, 'brown', n=14, m=4)
    for i in range(9):
        a = i * TAU / 9 + .2
        m.tube([(math.sin(a) * 1.36, 1.0 + .1 * (i % 3), math.cos(a) * 1.36), (math.sin(a) * 1.3, 2.3 + .35 * (i % 2), math.cos(a) * 1.3)], [.14, .05], 'dbark', n=4)
    m.ring((0, 3.95, 0), 1.4, 1.4, .2, 'moss', n=16, m=5)
    for sx in (-1, 1):                                                                          # hollow owl eyes, lamp yellow
        m.disc((sx * .52, 3.05, 1.27), .46, .5, 'black', n=10, ao=False)
        m.disc((sx * .5, 3.05, 1.31), .3, .33, 'glow', n=10, ao=False)
        m.disc((sx * .45, 3.0, 1.34), .12, .16, 'black', n=8, ao=False)
        m.tube([(sx * 1.1, 3.75, 1.05), (sx * .12, 3.4, 1.42)], [.22, .17], 'moss', n=6)          # moss brows
    m.spike((0, 2.85, 1.2), (0, 2.25, 1.85), .26, 'mustard', n=5)                                  # beak
    m.poly([(-.7, .1), (-.35, -.2), (0, .05), (.35, -.2), (.7, .1), (.4, -.5), (-.4, -.5)], 'black', (0, 1.95, 1.3))
    for sx in (-1, 1):                                                                           # branch antlers with pine tufts
        m.tube([(sx * .8, 4.1, 0), (sx * 1.55, 4.85, -.1), (sx * 2.15, 5.7, -.15)], [.34, .24, .1], 'dbark', n=7)
        m.tube([(sx * 1.5, 4.8, -.1), (sx * 1.3, 5.75, .05)], [.18, .07], 'dbark', n=6)
        for x, y, s in ((2.2, 5.6, .8), (1.3, 5.7, .62)):
            for j, (dy, r, c) in enumerate(((0, 1, 'leaf'), (.42, .74, 'moss'), (.8, .48, 'lleaf'))):
                m.tube([(sx * x, y + dy * s, -.1), (sx * x, y + (dy + .6) * s, -.1)], [r * s, 0], c, n=8, caps=(True, False))
    for x, y, z, r in ((-1.25, 2.3, .65, .36), (-1.35, 1.75, .6, .24), (1.3, 1.5, .55, .3)):       # mushrooms
        m.tube([(x, y - .25, z), (x, y, z + .1)], [.1, .1], 'cream', n=6)
        m.tube([(x, y - .05, z + .1), (x, y + r * .7, z + .1)], [r, 0], 'red', n=9, caps=(True, False))
    return m

def bekci_arm():
    m = Model(12, lod=.9)
    m.tube([(0, 2.5, 0), (.55, 1.7, .15), (.45, .75, .45)], [.4, .3, .34], 'bark', n=8)
    for dx, dz in ((-.35, .25), (.2, .5), (.5, .05)): m.tube([(.45, .8, .45), (.45 + dx, .02, .45 + dz)], [.22, .05], 'dbark', n=5)
    blob(m, (.3, 2.45, 0), (.62, .45, .6), 'leaf', n=22, k=(.85, 1.15))
    blob(m, (.55, 2.75, .1), (.4, .32, .4), 'lleaf', n=18, k=(.85, 1.15))
    return m

# 3) BOYNUZ KRAL: a fat woolly ram on his hind legs, crown and red cape
def kral():
    m = Model(17, lod=.9)
    m.hull([(-1.3, 3.4, -1.0), (1.3, 3.4, -1.0), (-2.5, .15, -1.7), (2.5, .15, -1.7), (-2.2, .15, -1.1), (2.2, .15, -1.1), (-1.0, 3.3, -.7), (1.0, 3.3, -.7)], 'cape')
    for sx in (-1, 1):
        m.tube([(sx * .75, 1.3, .1), (sx * .9, .55, .35)], [.55, .4], 'face', n=9)
        blob(m, (sx * .92, .3, .5), (.5, .32, .6), 'black', n=20)                                  # hooves
    blob(m, (0, 2.15, 0), (1.65, 1.45, 1.25), 'wool', n=90, k=(.86, 1.14))                          # wool body
    for i in range(9):
        a = -1.9 + i * .475
        blob(m, (math.sin(a) * 1.15, 3.2 - .12 * abs(a), math.cos(a) * .9), (.45, .4, .42), 'woold' if i % 2 else 'wool', n=18, k=(.85, 1.15))   # ruff
    m.ring((0, 1.55, .02), 1.5, 1.2, .16, 'capd', n=20, m=5)
    m.disc((0, 1.62, 1.4), .36, .36, 'gold', n=10, ao=False)
    return m

def kral_head():   # origin at the chin: it lowers its horns to charge
    m = Model(18, lod=.9)
    m.hull([(-.85, 1.6, -.5), (.85, 1.6, -.5), (-.95, 1.5, .5), (.95, 1.5, .5), (-.45, .05, .75), (.45, .05, .75), (-.55, .15, 0), (.55, .15, 0), (-.5, .7, 1.05), (.5, .7, 1.05), (0, 1.95, .1)], 'face')
    blob(m, (0, 1.85, -.1), (.85, .45, .65), 'wool', n=26, k=(.85, 1.15))
    for sx in (-1, 1):
        eye(m, sx * .46, 1.25, .93, .24)
        pts = []
        for i in range(12):                                                                        # curled horn: out, back, down, forward
            a = -.5 + i * .42; r = .95 - i * .03
            pts.append((sx * (.85 + i * .075), 1.35 + math.cos(a) * r * .95 - .2, -.15 - math.sin(a) * r * .8))
        m.tube(pts, [.42 - i * .028 for i in range(12)], ['horn', 'dhorn'] * 5 + ['horn'], n=8)
        m.disc((sx * .2, .48, 1.08), .09, .13, 'black', n=7, ao=False)
    brows(m, .48, 1.55, .92, .32, 'woold')
    m.poly([(-.3, .06), (0, -.06), (.3, .06), (0, .0)], 'black', (0, .22, .82))
    m.tube([(0, 2.15, -.05), (0, 2.55, -.05)], [.55, .6], 'gold', n=10, caps=(True, False))
    for i in range(6):
        a = i * TAU / 6
        m.spike((math.sin(a) * .55, 2.5, math.cos(a) * .55 - .05), (math.sin(a) * .68, 3.05, math.cos(a) * .68 - .05), .17, 'gold', n=4)
    m.gem((0, 2.36, .55), .15, 'cyan')
    return m

# what they throw
def boss_log():   # lies across the road (x), 7.4 m
    m = Model(21, lod=.9)
    m.tube([(-3.7, .55, 0), (3.7, .55, 0)], .55, 'bark', n=10)
    for sx in (-1, 1):
        m.tube([(sx * 3.7, .55, 0), (sx * 3.74, .55, 0)], .42, 'tan', n=10)
        m.tube([(sx * 3.74, .55, 0), (sx * 3.76, .55, 0)], .2, 'brown', n=8)
    for x in (-2.4, -.3, 1.9):
        m.tube([(x, .9, 0), (x + .25, 1.35, .1)], [.18, .08], 'dbark', n=6)
        blob(m, (x - .7, 1.02, 0), (.55, .16, .45), 'moss', n=16)
    return m

def boss_bale():   # a round hay bale, its axle across the road so it rolls at you
    m = Model(22, lod=.9)
    m.tube([(-.85, .95, 0), (.85, .95, 0)], .95, 'hay', n=14)
    for sx in (-1, 1):
        m.tube([(sx * .85, .95, 0), (sx * .88, .95, 0)], .66, 'dhay', n=14)
        m.tube([(sx * .88, .95, 0), (sx * .9, .95, 0)], .34, 'hay', n=10)
    for x in (-.42, .42): m.tube([(x - .09, .95, 0), (x + .09, .95, 0)], .99, 'red', n=14, caps=(False, False))
    return m

def boss_root():   # a root spike that bursts out of the lane
    m = Model(23, lod=.9)
    for x, z, h, r in ((0, 0, 2.0, .5), (-.55, .2, 1.25, .34), (.55, -.15, 1.45, .36), (.15, .45, .8, .26)):
        m.tube([(x, 0, z), (x * 1.1, h * .6, z * 1.1), (x * 1.45, h, z * 1.3)], [r, r * .55, 0], ['dbark', 'tan'], n=7, caps=(True, False))
    return m

KIT = dict(kartopcu=2600, kartopcu_arm=700, bekci=2600, bekci_arm=500, kral=2400, kral_head=1800, boss_log=600, boss_bale=600, boss_root=300)

def main():
    argv = sys.argv[1:]; prev = argv[0] if argv else None
    only = argv[1].split(',') if len(argv) > 1 else list(KIT)
    os.makedirs(OUT, exist_ok=True)
    man_path = os.path.join(OUT, 'kit.json')
    man = {e['key']: e for e in json.load(open(man_path))} if os.path.exists(man_path) else {}
    done = {}
    for key in only:
        m = globals()[key]()
        lo = min(v[1] for t in m.tris for v in t); m.tris = [[(x, y - lo, z) for x, y, z in t] for t in m.tris]
        P, N, Col = shade(m, True)
        assert len(m.tris) <= KIT[key], f'{key}: {len(m.tris)} tris > {KIT[key]}'
        assert all(np.isfinite(a).all() for a in (P, N, Col)) and 0 <= Col.min() <= Col.max() <= 1
        export_static(os.path.join(OUT, key + '.glb'), key, P, N, Col)
        V = P.reshape(-1, 3)
        man[key] = dict(key=key, height_m=round(float(V[:, 1].max()), 2), radius_m=round(float(np.hypot(V[:, 0], V[:, 2]).max()), 2), tris=len(m.tris), kind='prop', theme='boss')
        print(key, len(m.tris), np.round(V.min(0), 2), np.round(V.max(0), 2))
        done[key] = (P, Col)
    json.dump([man[k] for k in KIT if k in man], open(man_path, 'w'), indent=1)
    if not prev: return
    os.makedirs(prev, exist_ok=True); tiles = []
    for key, (P, Col) in done.items():
        f = os.path.join(prev, f'tile_{key}.png')
        render(f, [(P, Col, (0, 0, 0))], (400, 400), samples=10, view=(.45, .3, 1), label=key, fill=1.15); tiles.append(f)
    sheet(os.path.join(prev, 'sheet.png'), tiles, 3)

if __name__ == '__main__':
    main()
