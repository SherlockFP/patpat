"""PATPAT boss kit A: the MACERA bosses of acts 4-7 and what they throw (src/runner/bosses_bossesa.js). Same toolkit and bake as bosses.py.
Run:  /home/user/bpyenv/bin/python scripts/blender/bossesa.py [preview_dir [key,key]]
Metres, Y up, front +Z (the face the player sees), origin bottom centre."""
import sys, os, math, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast
from cast import *   # noqa
from bosses import blob, eye, brows

OUT = os.path.join(ROOT, 'assets-src', 'bossesa')
C.update({k: lin(v) for k, v in dict(clay='D9653B', dclay='A8462A', stone='C9B8A8', dstone='8F7F78', basket='B87938', dbasket='7E4E22',
    melon='3FA64B', dmelon='1F6B34', flesh='FF5A5F', shell='14B3B8', dshell='0C6F86', leg='2B2350', rockm='B9A3B8', drockm='8A7390',
    cact='3FA86A', weed='C99A4E', walrus='B5745E', dwalrus='8A4F45', muzzle='E7B9A0', tusk='FFF6DA', icea='BFF0FF', iceb='7FD4F5', gold='FFC634').items()})

def srgb(c): return np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def lin_(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def envelope(m, y0, prof, n, cols):
    """a lathe painted in vertical gores: the balloon"""
    for i in range(n):
        a0, a1 = TAU * i / n, TAU * (i + 1) / n
        v = [(r * math.sin(a), y0 + y, r * math.cos(a)) for r, y in prof for a in (a0, a1)]
        m.add(v, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(prof) - 1)], cols[i % len(cols)], recalc=False)

# 4) BALON AGA: a grumpy hot-air balloon with a great moustache; his basket is heavy with rocks
def balon():
    m = Model(31, lod=.8)
    prof = [(.55, 0), (1.35, .55), (2.2, 1.45), (2.55, 2.45), (2.3, 3.45), (1.45, 4.15), (.02, 4.45)]
    envelope(m, 2.0, prof, 16, ['coral', 'cream', 'teal', 'cream'])
    m.ring((0, 2.0, 0), .58, .58, .16, 'mustard', n=12, m=4)
    m.gem((0, 6.6, 0), (.3, .35, .3), 'mustard')
    for sx in (-1, 1):
        eye(m, sx * .62, 5.0, 2.5, .4)
        m.tube([(sx * 1.2, 5.85, 2.3), (sx * .15, 5.4, 2.72)], [.17, .15], 'black', n=5)                    # scowl
        m.tube([(sx * .05, 4.22, 2.7), (sx * .8, 4.0, 2.65), (sx * 1.55, 4.25, 2.2), (sx * 1.75, 4.8, 1.9)], [.36, .32, .2, .02], 'dbrown', n=7)   # moustache
    m.ball((0, 4.5, 2.62), (.38, .34, .3), 'clay', n=9, m=4)                                             # nose
    for sx in (-1, 1):
        for sz in (-1, 1): m.tube([(sx * .75, 1.15, sz * .75), (sx * .4, 2.05, sz * .4)], [.07, .07], 'dbrown', n=4)
    m.loft([(0, .78, .78, .25), (1.05, 1.0, 1.0, .3)], 'basket')
    m.ring((0, 1.05, 0), 1.05, 1.05, .14, 'dbasket', n=14, m=4)
    m.ring((0, .5, 0), .95, .95, .08, 'dbasket', n=14, m=4)
    for x, z, r in ((-.45, .3, .42), (.35, .45, .34), (.3, -.4, .46)): blob(m, (x, 1.2, z), (r, r * .8, r), 'dstone', n=12, k=(.8, 1.2))
    for sx in (-1, 1):                                                                                   # sandbags
        m.tube([(sx * 1.05, 1.0, .2), (sx * 1.45, .75, .25)], [.04, .04], 'dbrown', n=3)
        blob(m, (sx * 1.55, .5, .25), (.3, .38, .3), 'tan', n=14)
    return m

def balon_rock():
    m = Model(32, lod=.8)
    blob(m, (0, .9, 0), (.95, .85, .95), 'dstone', n=26, k=(.75, 1.15))
    blob(m, (.1, 1.45, .2), (.5, .35, .45), 'clay', n=12, k=(.8, 1.2))
    return m

def balon_door():   # a round stone door, its axle across the road so it rolls at you
    m = Model(33, lod=.8)
    m.tube([(-.45, 1.0, 0), (.45, 1.0, 0)], 1.0, 'stone', n=14)
    for sx in (-1, 1):
        m.tube([(sx * .45, 1.0, 0), (sx * .48, 1.0, 0)], .62, 'dstone', n=14)
        m.tube([(sx * .48, 1.0, 0), (sx * .53, 1.0, 0)], .2, 'clay', n=8)
    for i in range(6):
        a = i * TAU / 6
        m.box((0, 1.0 + math.cos(a) * .84, math.sin(a) * .84), (.98, .18, .18), 'dstone', rot=(a, 0, 0))
    return m

def balon_pots():   # a row of clay pots across the road: jump it
    m = Model(34, lod=.8)
    for i in range(6):
        x = (i - 2.5) * 1.22
        m.lathe([(.22, 0), (.5, .28), (.45, .62), (.2, .82), (.3, .98)], 'clay' if i % 2 else 'dclay', at=(x, 0, .12 * (i % 3 - 1)), n=7)
        m.ring((x, .42, .12 * (i % 3 - 1)), .5, .5, .05, 'cream', n=7, m=3)
    return m

def balon_jar():   # the one jar you send back up to him
    m = Model(35, lod=.8)
    m.lathe([(.35, 0), (.8, .45), (.75, 1.05), (.32, 1.4), (.45, 1.65)], 'clay', n=12)
    m.ring((0, .75, 0), .82, .82, .09, 'teal', n=14, m=4)
    m.ring((0, 1.65, 0), .45, .45, .09, 'mustard', n=12, m=4)
    for sx in (-1, 1): m.tube([(sx * .4, 1.45, 0), (sx * .85, 1.35, 0), (sx * .7, .95, 0)], [.1, .1, .1], 'dclay', n=5)
    return m

# 5) PAZAR AGASI: a walking market stall under a striped tent, all moustache and watermelons
def pazar():
    m = Model(41, lod=.8)
    for sx in (-1, 1):
        m.tube([(sx * .75, 1.3, 0), (sx * .85, .5, .1)], [.38, .34], 'navy', n=8)
        blob(m, (sx * .9, .3, .35), (.55, .32, .75), 'dbrown', n=20)
    m.loft([(1.15, 1.6, .9, .3), (2.55, 1.75, 1.0, .35)], 'basket')
    for x in (-1.1, -.37, .37, 1.1): m.box((x, 1.85, 1.0), (.12, 1.3, .08), 'dbasket')
    m.loft([(2.55, 1.95, 1.2, .3), (2.8, 1.95, 1.2, .3)], 'cream')                                          # the counter
    blob(m, (0, 3.6, .25), (1.1, .95, .85), 'skin', n=50)                                                     # the man behind it
    for sx in (-1, 1):
        eye(m, sx * .42, 3.9, 1.12, .27)
        m.tube([(sx * .06, 3.35, 1.22), (sx * .8, 3.1, 1.15), (sx * 1.5, 3.55, .85)], [.3, .27, .02], 'black', n=6)
    brows(m, .46, 4.26, 1.1, .34)
    m.ball((0, 3.55, 1.2), (.24, .23, .2), 'clay', n=8, m=4)
    for sx in (-1, 1):
        for sz in (-.85, .55): m.tube([(sx * 1.8, 2.75, sz), (sx * 1.85, 4.55, sz)], [.11, .11], 'dbrown', n=5)
    for i in range(8):                                                                                       # the striped tent: a wide roof with a scalloped hem
        x0, x1 = -2.4 + i * .6, -1.8 + i * .6
        col = 'red' if i % 2 == 0 else 'cream'
        v = [(x0, 4.45, 1.15), (x1, 4.45, 1.15), (x1 * .35, 5.75, -.1), (x0 * .35, 5.75, -.1), (x0, 4.45, -1.3), (x1, 4.45, -1.3)]
        m.add(v, [(0, 1, 2, 3), (3, 2, 5, 4)], col, recalc=False)
        m.poly([(-.3, 0), (-.15, -.3), (.15, -.3), (.3, 0)], col, ((x0 + x1) / 2, 4.46, 1.16))
    for sx in (-1, 1): m.add([(sx * 2.4, 4.45, 1.15), (sx * 2.4, 4.45, -1.3), (sx * .84, 5.75, -.1)], [(0, 1, 2)], 'red', recalc=False)
    m.gem((0, 5.95, -.1), .28, 'mustard')
    for x, y, r, c in ((-1.3, 3.1, .42, 'melon'), (1.35, 3.05, .36, 'melon'), (1.0, 3.0, .26, 'orange'), (-.85, 2.98, .24, 'orange')):
        m.ball((x, y, .6), r, c, n=9, m=4)
    return m

def pazar_arm():
    m = Model(42, lod=.8)
    m.tube([(0, 1.6, 0), (.4, 1.0, .1), (.35, .5, .35)], [.34, .28, .26], 'teal', n=8)
    m.ring((.36, .55, .33), .25, .25, .1, 'cream', n=10, m=4)
    blob(m, (.34, .3, .42), (.34, .32, .34), 'skin', n=22)
    return m

def pazar_melon():
    m = Model(43, lod=.8)
    m.tube([(-.95, .85, 0), (-.6, .85, 0), (0, .85, 0), (.6, .85, 0), (.95, .85, 0)], [0, .68, .85, .68, 0], 'melon', n=14)
    for x, r in ((-.38, .81), (0, .86), (.38, .81)): m.ring((0, .85, 0), r, r, .0 + .05, 'dmelon', n=14, m=3, rot=(0, 0, math.pi / 2))
    return m

def pazar_crates():   # a knocked-over row of fruit crates: jump it
    m = Model(44, lod=.8)
    for i in range(6):
        x = (i - 2.5) * 1.22
        m.box((x, .36, 0), (1.08, .72, .8), 'basket', rot=(0, (i % 3 - 1) * .12, 0))
        m.box((x, .36, .42), (1.1, .14, .06), 'cream', rot=(0, (i % 3 - 1) * .12, 0))
        for dx in (-.24, .24): m.ball((x + dx, .8, .05 * (i % 2)), .26, 'orange' if i % 2 else 'red', n=7, m=3)
    return m

def pazar_pad():   # the awning you bounce off
    m = Model(45, lod=.8)
    for i in range(6):
        x0, x1 = -1.5 + i * .5, -1.0 + i * .5
        m.add([(x0, .15, 1.0), (x1, .15, 1.0), (x1, 1.05, -.7), (x0, 1.05, -.7)], [(0, 1, 2, 3)], 'teal' if i % 2 == 0 else 'white', recalc=False, ao=False)
        m.poly([(-.25, 0), (-.12, -.22), (.12, -.22), (.25, 0)], 'teal' if i % 2 == 0 else 'white', ((x0 + x1) / 2, .16, 1.01))
    for sx in (-1, 1):
        m.tube([(sx * 1.5, 0, -.7), (sx * 1.5, 1.05, -.7)], [.09, .09], 'dbrown', n=5)
        m.tube([(sx * 1.5, 0, 1.0), (sx * 1.5, .2, 1.0)], [.09, .09], 'dbrown', n=5)
    m.tube([(-1.55, 1.05, -.7), (1.55, 1.05, -.7)], [.1, .1], 'mustard', n=6)
    return m

# 6) KAYA BOCEGI: a horned beetle balancing on his own giant boulder
def bocek_ball():   # its own model: it rolls under him
    m = Model(51, lod=.8)
    blob(m, (0, 1.75, 0), (1.75, 1.75, 1.75), 'rockm', n=60, k=(.9, 1.08))
    for i in range(7):
        y = 1 - 2 * (i + .5) / 7; a = i * 2.39996; q = math.sqrt(1 - y * y)
        blob(m, (1.5 * q * math.sin(a), 1.75 + 1.5 * y, 1.5 * q * math.cos(a)), (.5, .5, .5), 'drockm', n=12, k=(.8, 1.2))
    return m

def bocek():
    m = Model(52, lod=.8)
    for sx in (-1, 1):
        for dz in (.55, -.05, -.65):
            m.tube([(sx * .7, 1.0, dz * .8), (sx * 1.6, 1.05, dz * 1.4), (sx * 1.85, .05, dz * 1.7)], [.2, .16, .1], 'leg', n=5)
            m.ball((sx * 1.85, .12, dz * 1.7), (.22, .14, .26), 'leg', n=6, m=3)
    blob(m, (0, 1.55, -.45), (1.35, 1.1, 1.3), 'shell', n=55, k=(.96, 1.04))                                    # wing cases
    m.tube([(0, 2.66, -.35), (0, 2.4, -1.2), (0, 1.6, -1.72)], [.09, .09, .07], 'dshell', n=4)
    for x, z in ((-.7, -.2), (.7, -.2), (-.55, -1.05), (.55, -1.05)): m.gem((x, 2.45 + .1 * z, z), .2, 'mustard')
    blob(m, (0, 1.55, .72), (.95, .8, .65), 'dshell', n=36)                                                      # head
    for sx in (-1, 1):
        eye(m, sx * .42, 1.8, 1.4, .32)
        m.tube([(sx * .55, 1.1, 1.2), (sx * .35, .8, 1.75), (sx * .05, .95, 1.9)], [.18, .13, .0], 'orange', n=6)    # pincers
        m.tube([(sx * .55, 2.2, .9), (sx * 1.15, 2.95, 1.0)], [.07, .06], 'leg', n=4)
        m.ball((sx * 1.18, 3.0, 1.0), .17, 'orange', n=7, m=4)
    brows(m, .45, 2.2, 1.36, .36, 'leg')
    m.tube([(0, 2.15, 1.1), (0, 2.95, 1.45), (0, 3.7, 1.25), (0, 4.0, .85)], [.34, .24, .15, 0], 'orange', n=8)   # the horn
    return m

def bocek_cactus():
    m = Model(53, lod=.8)
    m.tube([(0, 0, 0), (0, 1.6, 0), (0, 2.0, 0)], [.48, .45, 0], 'cact', n=9)
    for sx, y in ((-1, .7), (1, 1.0)): m.tube([(sx * .3, y, 0), (sx * .85, y + .1, 0), (sx * .85, y + .75, 0), (sx * .85, y + .95, 0)], [.22, .22, .2, 0], 'cact', n=7)
    for i in range(10):
        a = i * 2.39996; y = .3 + i * .15
        m.spike((math.sin(a) * .42, y, math.cos(a) * .42), (math.sin(a) * .72, y + .08, math.cos(a) * .72), .07, 'cream', n=3)
    m.gem((0, 2.02, 0), .2, 'pink')
    return m

def bocek_weed():   # a windrow of tumbleweeds: jump it
    m = Model(54, lod=.8)
    for i in range(6):
        x = (i - 2.5) * 1.22
        blob(m, (x, .42, 0), (.36, .34, .36), 'weed', n=14, k=(.7, 1.1))
        for j in range(2):
            m.ring((x, .42, 0), .5, .5, .055, 'dbasket' if j % 2 else 'weed', n=7, m=3, rot=(j * 1.1 + i, j * .7, j * 1.9))
    return m

# 7) MORS KAPTAN: a huge walrus in a sea captain's cap
def mors():
    m = Model(61, lod=.8)
    blob(m, (0, 1.65, -.35), (2.0, 1.65, 1.6), 'walrus', n=70, k=(.96, 1.04))
    blob(m, (0, 1.45, .85), (1.3, 1.2, .5), 'muzzle', n=28)                                                       # belly
    for sx in (-1, 1): blob(m, (sx * .9, .22, -1.85), (.7, .22, .7), 'dwalrus', n=18)                             # tail fins
    m.ring((0, 2.6, .25), 1.4, 1.2, .2, 'navy', n=18, m=4)
    m.disc((0, 2.45, 1.64), .26, .28, 'gold', n=8, ao=False)
    return m

def mors_head():   # origin at the chin
    m = Model(62, lod=.8)
    blob(m, (0, 1.15, 0), (1.25, 1.1, 1.0), 'walrus', n=44)
    for sx in (-1, 1):
        eye(m, sx * .5, 1.55, .92, .26)
        blob(m, (sx * .46, .8, .9), (.6, .48, .45), 'muzzle', n=30)                                              # whisker pads
        for x, y in ((.3, .85), (.55, .95), (.7, .72), (.45, .65)): m.gem((sx * x, y, 1.34), .05, 'dwalrus')
        m.tube([(sx * .36, .6, 1.05), (sx * .52, -.3, 1.35), (sx * .5, -1.25, 1.3), (sx * .32, -1.75, 1.0)], [.24, .2, .13, 0], 'tusk', n=8)
    brows(m, .52, 1.92, .9, .36, 'dwalrus')
    m.ball((0, 1.12, 1.28), (.3, .22, .2), 'dwalrus', n=9, m=4)
    m.loft([(1.95, .85, .75, .3), (2.2, .85, .75, .3)], 'navy')                                                 # the cap
    m.loft([(2.2, 1.0, .9, .4), (2.6, 1.15, 1.0, .45), (2.75, .7, .6, .3)], 'white')
    m.poly([(-.75, 0), (-.5, -.22), (.5, -.22), (.75, 0)], 'black', (0, 2.0, .95), pitch=-.5)
    m.disc((0, 2.12, .77), .2, .22, 'gold', n=8, ao=False)
    return m

def mors_arm():
    m = Model(63, lod=.8)
    m.tube([(0, 1.5, 0), (.35, .95, .15), (.6, .4, .45)], [.42, .4, .45], 'dwalrus', n=8)
    blob(m, (.65, .28, .6), (.6, .28, .55), 'dwalrus', n=24)
    for dx, dz in ((-.3, .45), (.05, .6), (.42, .45)): blob(m, (.65 + dx, .14, .6 + dz), (.2, .14, .26), 'walrus', n=10)
    return m

def mors_cube():   # a block of ice sliding at you
    m = Model(64, lod=.8)
    m.rbox((0, .85, 0), (1.7, 1.7, 1.5), 'iceb', b=.3)
    m.rbox((-.25, 1.35, .3), (.9, .9, 1.0), 'icea', b=.22)
    for sx in (-1, 1): m.disc((sx * .3, .7, .77), .13, .16, 'navy', n=8)
    return m

def mors_pipe():   # an ice organ pipe rising out of the lane
    m = Model(65, lod=.8)
    for x, h, r, c in ((0, 2.2, .5, 'icea'), (-.62, 1.5, .34, 'iceb'), (.62, 1.75, .34, 'iceb')):
        m.tube([(x, 0, 0), (x, h, 0)], [r, r], c, n=10, caps=(False, True))
        m.ring((x, h, 0), r, r, .08, 'white', n=10, m=3)
        m.disc((x, h - .42, r * .97), r * .5, .14, 'navy', n=8, ao=False)
    return m

KIT = dict(balon=2400, balon_rock=200, balon_door=450, balon_pots=950, balon_jar=500,
           pazar=2200, pazar_arm=350, pazar_melon=350, pazar_crates=600, pazar_pad=200,
           bocek=2000, bocek_ball=700, bocek_cactus=250, bocek_weed=950,
           mors=900, mors_head=1300, mors_arm=300, mors_cube=200, mors_pipe=350)

def main():
    argv = sys.argv[1:]; prev = argv[0] if argv else None
    only = argv[1].split(',') if len(argv) > 1 else list(KIT)
    os.makedirs(OUT, exist_ok=True)
    man_path = os.path.join(OUT, 'kit.json')
    man = {e['key']: e for e in json.load(open(man_path))} if os.path.exists(man_path) else {}
    done = {}
    for key in only:
        m = globals()[key]()
        lo = min(v[1] for t in m.tris for v in t)                                       # 6 cm grid and coarse shades: the pack is half the bytes, nothing to see on a phone
        m.tris = [[tuple(round(c * 16) / 16 for c in (x, y - lo, z)) for x, y, z in t] for t in m.tris]
        flat = [i for i, t in enumerate(m.tris) if np.linalg.norm(np.cross(np.subtract(t[1], t[0]), np.subtract(t[2], t[0]))) < 1e-6]
        for i in flat[::-1]: del m.tris[i], m.cols[i], m.flags[i], m.bones[i]          # (the grid closed them)
        P, N, Col = shade(m, True)
        Col = lin_(np.round(srgb(Col) * 11) / 11)
        print(key, len(m.tris), np.round(P.reshape(-1, 3).min(0), 2), np.round(P.reshape(-1, 3).max(0), 2), 'lo', round(lo, 2))
        assert len(m.tris) <= KIT[key], f'{key}: {len(m.tris)} tris > {KIT[key]}'
        assert all(np.isfinite(a).all() for a in (P, N, Col)) and 0 <= Col.min() <= Col.max() <= 1
        export_static(os.path.join(OUT, key + '.glb'), key, P, N, Col)
        V = P.reshape(-1, 3)
        man[key] = dict(key=key, height_m=round(float(V[:, 1].max()), 2), radius_m=round(float(np.hypot(V[:, 0], V[:, 2]).max()), 2), tris=len(m.tris), kind='prop', theme='boss')
        done[key] = (P, Col)
    json.dump([man[k] for k in KIT if k in man], open(man_path, 'w'), indent=1)
    if not prev: return
    os.makedirs(prev, exist_ok=True); tiles = []
    for key, (P, Col) in done.items():
        f = os.path.join(prev, f'tile_{key}.png')
        render(f, [(P, Col, (0, 0, 0))], (400, 400), samples=10, view=(.45, .3, 1), label=key, fill=1.15); tiles.append(f)
    sheet(os.path.join(prev, 'sheet.png'), tiles, 5)

if __name__ == '__main__':
    main()
