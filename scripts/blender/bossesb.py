"""PATPAT boss kit B: the MACERA bosses of acts 8 (candy), 9 (neon) and 10 (the Yeti's props). Same toolkit and bake as bosses.py.
Run:  /home/user/bpyenv/bin/python scripts/blender/bossesb.py [preview_dir [key,key]]
Metres, Y up, front +Z (the face the player sees), origin bottom centre. Limbs are their own models (src/runner/bosses.js hangs them on)."""
import sys, os, math, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosses import *   # noqa  (blob, eye, brows + the cast toolkit)

OUT = os.path.join(ROOT, 'assets-src', 'bossesb')
C.update({k: lin(v) for k, v in dict(gpink='FF5DA2', gteal='22C9B8', gyel='FFD23A', gvio='9B6BE8', ggreen='5FD46A', gred='E8334A', dred='A81E3A', sugar='FFF6FA',
    boxp='6A35C9', boxd='35176E', ncyan='22E6FF', npink='FF2BD6', nlime='9CFF4A', vinyl='2A1D4F', paper='FFF1CF', paperd='E9CF98', wax='D7263D', leather='9A5B33', dleather='62391F',
    coal='33211D', lava='FF6A1A', hot='FFC23A').items()})

def box(m, at, size, col, **k):
    m.rbox(at, size, col, **k)

# ---------- 8) SAKIZ AGA: a walking gumball machine, a grumpy red pasha with a glass head full of gumballs ----------
def b8_body():
    m = Model(81, lod=.5)
    for sx in (-1, 1): blob(m, (sx * .85, .3, .35), (.6, .32, .75), 'boxp', n=12)                      # violet shoes
    m.tube([(0, .45, 0), (0, .8, 0), (0, 2.15, 0), (0, 2.45, 0)], [1.15, 1.45, 1.15, 1.2], 'gred', n=12)   # the red foot of the machine: face here
    m.ring((0, .82, 0), 1.46, 1.46, .16, 'gyel', n=12, m=3)
    m.ring((0, 2.45, 0), 1.3, 1.3, .22, 'gyel', n=12, m=3)
    for sx in (-1, 1): eye(m, sx * .42, 1.9, 1.32, .27)
    brows(m, .45, 2.28, 1.34, .36)
    box(m, (0, 1.2, 1.34), (.95, .2, .14), 'black')                                                     # the coin slot is his mouth
    for sx in (-1, 1): m.tube([(sx * .12, 1.36, 1.38), (sx * .55, 1.45, 1.36), (sx * .85, 1.7, 1.2)], [.17, .12, .02], 'dred', n=6)   # moustache
    blob(m, (0, 3.9, 0), (1.45, 1.45, 1.45), 'sugar', n=24)                                             # glass core
    cols = ['gpink', 'gteal', 'gyel', 'gvio', 'ggreen', 'sugar']
    for i in range(34):                                                                                 # the gumballs
        y = 1 - 2 * (i + .5) / 34; a = i * 2.39996; q = math.sqrt(1 - y * y)
        if y < -.82 or q * math.cos(a) < -.45: continue                                                    # (his back is never seen)
        blob(m, (1.58 * q * math.sin(a), 3.9 + 1.52 * y, 1.58 * q * math.cos(a)), (.5, .5, .5), cols[(i * 5) % 6], n=7)
    m.tube([(0, 5.25, 0), (0, 5.55, 0), (0, 5.85, 0)], [1.0, .85, .25], 'gred', n=12)                    # fez-like lid
    m.ring((0, 5.28, 0), 1.02, 1.02, .12, 'gyel', n=14, m=4)
    blob(m, (0, 6.05, 0), (.3, .3, .3), 'gyel', n=8)
    m.tube([(0, 6.15, 0), (.65, 6.0, .25), (.85, 5.45, .45)], [.07, .06, .05], 'boxd', n=5)              # tassel
    blob(m, (.87, 5.3, .46), (.2, .28, .2), 'boxp', n=8)
    return m

def b8_arm():   # origin low, the shoulder at y 1.7
    m = Model(82, lod=.5)
    for i in range(6):
        t0, t1 = i / 6, (i + 1) / 6
        p = lambda t: (.6 * math.sin(t * 2.2), 1.7 - 1.1 * t, .5 * t)
        m.tube([p(t0), p(t1)], [.26, .26], 'sugar' if i % 2 else 'gred', n=8)
    blob(m, (.5, .55, .55), (.55, .5, .52), 'sugar', n=16)
    blob(m, (.1, .65, .85), (.22, .2, .22), 'sugar', n=8)
    return m

def b8_ball():  # a giant gumball, its axle across the road
    m = Model(83, lod=.5)
    blob(m, (0, .98, 0), (.98, .98, .98), 'gpink', n=30, k=(1, 1))
    m.ring((0, .98, 0), .99, .99, .09, 'sugar', n=18, m=4)
    for x, y, z in ((.45, 1.7, .55), (-.55, .5, .68), (-.3, 1.55, -.75), (.6, .55, -.6)): blob(m, (x, y, z), (.16, .16, .16), 'gyel', n=6)
    return m

def b8_low():   # a candy cane lying across the road, 7.4 m
    m = Model(84, lod=.5)
    n = 10
    for i in range(n):
        m.tube([(-3.7 + 7.4 * i / n, .5, 0), (-3.7 + 7.4 * (i + 1) / n, .5, 0)], .45, 'gred' if i % 2 else 'sugar', n=10, caps=(i == 0, i == n - 1))
    for sx in (-1, 1): blob(m, (sx * 3.7, .5, 0), (.5, .58, .58), 'gteal', n=18)
    return m

def b8_spike():  # candy canes that burst out of the lane
    m = Model(85, lod=.5)
    for x, z, h, d in ((-.5, .1, 1.9, -1), (.45, -.1, 1.6, 1), (.02, .4, 1.15, 1)):
        pts = [(x, h * .72 * i / 4, z) for i in range(5)] + [(x + d * .34 * (1 - math.cos(a)), h * .72 + .34 * math.sin(a), z) for a in (.7, 1.6, 2.5, 3.1)]
        for i in range(len(pts) - 1): m.tube([pts[i], pts[i + 1]], [.17, .17], 'gred' if i % 2 else 'sugar', n=7, caps=(i == 0, i == len(pts) - 2))
    return m

def b8_sweet():  # a little jelly creature: gather them, they stick to the ball
    m = Model(86, lod=.5)
    m.tube([(0, 0, 0), (0, .25, 0), (0, .7, 0), (0, 1.0, 0), (0, 1.15, 0)], [.55, .68, .56, .36, 0], 'ggreen', n=11)
    for sx in (-1, 1):
        eye(m, sx * .22, .68, .62, .16)
        blob(m, (sx * .38, 1.02, 0), (.18, .2, .18), 'ggreen', n=14)
    m.poly([(-.16, .05), (0, -.08), (.16, .05)], 'black', (0, .4, .69))
    blob(m, (0, 1.22, 0), (.2, .2, .2), 'gred', n=16)
    return m

# ---------- 9) BAS BABA: a walking boombox, two big speakers, a screen face, headphone ears ----------
def speaker(m, x, y, z):
    m.ring((x, y, z), .86, .86, .13, 'ncyan', n=12, m=3, rot=(math.pi / 2, 0, 0))
    m.disc((x, y, z + .02), .8, .8, 'boxd', n=12, ao=False)
    m.ring((x, y, z + .05), .52, .52, .07, 'npink', n=10, m=3, rot=(math.pi / 2, 0, 0))
    m.hull([(x + .33 * math.cos(i * TAU / 10), y + .33 * math.sin(i * TAU / 10), z + .03) for i in range(10)][::2] + [(x, y, z + .34)], 'vinyl')
    m.gem((x - .1, y + .12, z + .32), .08, 'sugar')

def b9_body():
    m = Model(91, lod=.5)
    for sx in (-1, 1):
        m.tube([(sx * .95, 1.4, 0), (sx * 1.0, .5, .1)], [.34, .3], 'boxd', n=8)
        blob(m, (sx * 1.02, .32, .35), (.6, .34, .8), 'npink', n=12)                                      # sneakers
        m.tube([(sx * 1.02, .06, -.3), (sx * 1.02, .06, 1.05)], [.14, .14], 'sugar', n=6, flat=.6)
    box(m, (0, 2.75, 0), (5.0, 2.9, 1.5), 'boxp', b=.3)
    box(m, (0, 4.27, 0), (4.6, .22, 1.2), 'ncyan', b=.08)
    for sx in (-1, 1):
        speaker(m, sx * 1.55, 2.6, .8)
        for y in (3.85, ): m.gem((sx * 2.1, y, .78), .14, 'gyel'); m.gem((sx * 1.65, y, .78), .14, 'nlime')
        m.tube([(sx * 2.0, 4.3, -.2), (sx * 2.65, 5.65, -.3)], [.08, .06], 'ncyan', n=5)                  # antennas
        blob(m, (sx * 2.68, 5.72, -.3), (.22, .22, .22), 'npink', n=8)
    box(m, (0, 3.35, .72), (1.45, 1.2, .18), 'black')                                                    # the screen
    for sx in (-1, 1):
        m.disc((sx * .34, 3.45, .83), .24, .29, 'ncyan', n=10, ao=False)
        m.disc((sx * .3, 3.4, .84), .11, .14, 'black', n=8, ao=False)
    brows(m, .36, 3.82, .88, .3, 'npink')
    for i, h in enumerate((.18, .34, .55, .42, .62, .3, .2)):                                            # equaliser mouth
        m.box((-.6 + i * .2, 1.72 + h / 2, .8), (.13, h, .1), ('nlime', 'gyel', 'npink')[i % 3])
    m.tube([(-1.5, 4.35, 0), (-1.3, 5.0, 0), (0, 5.3, 0), (1.3, 5.0, 0), (1.5, 4.35, 0)], [.17] * 5, 'sugar', n=8)   # headband
    for sx in (-1, 1): m.tube([(sx * 1.25, 4.62, 0), (sx * 1.75, 4.62, 0)], [.46, .46], 'npink', n=10)
    return m

def b9_arm():
    m = Model(92, lod=.5)
    m.tube([(0, 1.7, 0), (.4, 1.0, .1), (.35, .55, .35)], [.24, .2, .2], 'boxd', n=8)
    blob(m, (0, 1.7, 0), (.36, .36, .36), 'ncyan', n=10)
    blob(m, (.35, .45, .42), (.52, .48, .5), 'sugar', n=16)                                              # white gloves
    blob(m, (-.02, .6, .7), (.2, .18, .2), 'sugar', n=8)
    m.ring((.37, .9, .25), .3, .3, .11, 'npink', n=10, m=4)
    return m

def b9_ball():  # a vinyl record, rolling at you
    m = Model(93, lod=.5)
    m.tube([(-.22, .98, 0), (.22, .98, 0)], .98, 'vinyl', n=12)
    for sx in (-1, 1):
        m.tube([(sx * .22, .98, 0), (sx * .25, .98, 0)], .72, 'ncyan', n=12)
        m.tube([(sx * .25, .98, 0), (sx * .27, .98, 0)], .62, 'vinyl', n=12)
        m.tube([(sx * .27, .98, 0), (sx * .29, .98, 0)], .38, 'npink', n=8)
        for a in (0, 2.1, 4.2): m.gem((sx * .3, .98 + .22 * math.cos(a), .22 * math.sin(a)), .08, 'gyel')
    m.ring((0, .98, 0), .99, .99, .06, 'npink', n=12, m=3, rot=(0, 0, math.pi / 2))
    return m

def b9_low():   # a laser bar on two emitters, 7.4 m
    m = Model(94, lod=.5)
    m.tube([(-3.5, .5, 0), (3.5, .5, 0)], .2, 'sugar', n=8)
    for i in range(8): m.tube([(-3.3 + i * .87, .5, 0), (-2.9 + i * .87, .5, 0)], .36, 'npink' if i % 2 else 'ncyan', n=6)
    for sx in (-1, 1):
        box(m, (sx * 3.7, .55, 0), (.5, 1.1, .7), 'boxp')
        blob(m, (sx * 3.7, 1.2, 0), (.24, .24, .24), 'nlime', n=14)
    return m

def b9_spike():  # equaliser columns that shoot up out of the lane
    m = Model(95, lod=.5)
    cols = ('nlime', 'gyel', 'npink')
    for x, n in ((-.55, 4), (0, 6), (.55, 3)):
        for i in range(n): m.box((x, .17 + i * .36, 0), (.48, .28, .6), cols[min(2, i // 2)])
    return m

# ---------- 10) the Yeti's things (the Yeti himself is the game's own model) ----------
def b10_letter():  # the invitation
    m = Model(101, lod=.5)
    box(m, (0, .8, 0), (2.4, 1.6, .16), 'paper', b=.05)
    m.poly([(-1.16, .75), (0, -.08), (1.16, .75)][::-1], 'paperd', (0, .8, .1))
    for sx in (-1, 1): m.tube([(sx * 1.14, .06, .1), (0, .78, .11)], [.025, .025], 'paperd', n=4)
    pts = [(0, -.3), (.3, -.02), (.32, .18), (.17, .28), (0, .14), (-.17, .28), (-.32, .18), (-.3, -.02)]
    m.poly(pts, 'wax', (0, .75, .14))
    for x, y in ((-1.12, .08), (1.12, .08), (-1.12, 1.52), (1.12, 1.52)): m.gem((x, y, .09), .09, 'gyel')
    return m

def b10_satchel():
    m = Model(102, lod=.5)
    box(m, (0, .55, 0), (1.3, 1.1, .65), 'leather', b=.2)
    box(m, (0, .92, .08), (1.36, .48, .66), 'dleather', b=.12)
    m.gem((0, .72, .45), .13, 'gyel')
    for x, a in ((-.35, .3), (.3, -.25)): box(m, (x, 1.3, -.08), (.55, .55, .06), 'paper', rot=(0, 0, a), b=.02)
    return m

def b10_ember():   # a burning rock out of the sky
    m = Model(103, lod=.5)
    blob(m, (0, .75, 0), (.8, .75, .8), 'coal', n=18, k=(.8, 1.15))
    for a in range(6):
        t = a * TAU / 6
        m.tube([(.55 * math.sin(t), .35, .55 * math.cos(t)), (.78 * math.sin(t + .3), .85, .78 * math.cos(t + .3)), (.4 * math.sin(t + .7), 1.3, .4 * math.cos(t + .7))], [.1, .13, .04], 'lava', n=5)
    for x, h, c in ((0, 2.3, 'lava'), (.3, 1.9, 'hot'), (-.32, 1.75, 'hot')): m.spike((x, 1.2, 0), (x * 1.6, h, -.15), .3, c, n=5)
    return m

def b10_crack():   # a lava crack across the road: jump it
    m = Model(104, lod=.5)
    xs = [-3.7 + i * .74 for i in range(11)]
    zs = [.0, .3, -.15, .25, -.3, .1, -.2, .3, -.1, .2, 0]
    for col, w, y in (('coal', .75, .05), ('lava', .45, .12)):
        for i in range(10):
            m.hull([(xs[i], 0, zs[i] - w), (xs[i], 0, zs[i] + w), (xs[i + 1], 0, zs[i + 1] - w), (xs[i + 1], 0, zs[i + 1] + w), (xs[i], y, zs[i]), (xs[i + 1], y, zs[i + 1])], col, ao=False)
    for i in range(1, 10, 3):
        m.spike((xs[i], 0, zs[i] + .7), (xs[i] + .1, .55, zs[i] + .9), .22, 'coal', n=4)
        m.spike((xs[i], .05, zs[i]), (xs[i], .6, zs[i]), .2, 'lava', n=4)
    return m

KIT = dict(b8_body=2600, b8_arm=500, b8_ball=500, b8_low=600, b8_spike=600, b8_sweet=500,
           b9_body=2600, b9_arm=500, b9_ball=600, b9_low=700, b9_spike=700,
           b10_letter=300, b10_satchel=300, b10_ember=400, b10_crack=600)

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
        print(key, len(m.tris))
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
        render(f, [(P, Col, (0, 0, 0))], (400, 400), samples=8, view=(.45, .3, 1), label=key, fill=1.15); tiles.append(f)
    sheet(os.path.join(prev, 'sheet.png'), tiles, 5)

if __name__ == '__main__':
    main()
