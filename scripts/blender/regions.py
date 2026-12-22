"""PATPAT region kit: the 30 models the new regions are missing. Same toolkit and bake as cast.py / skins.py (Cycles AO in COLOR_0, one material).
Run:  /home/user/bpyenv/bin/python scripts/blender/regions.py [preview_dir [key,key]]
Metres, Y up, front +Z, origin bottom centre. Models with named parts (awning, plate, wings, floes, loads ...) carry several nodes under one root."""
import sys, os, math, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skins, cast
from skins import SM, PIV, export_nodes, check, ghost_ball
from cast import *   # noqa
from mathutils import Vector, Euler

OUT = os.path.join(ROOT, 'assets-src', 'regions')
C.update({k: lin(v) for k, v in dict(
    plank='B98354', dplank='7C4C2C', roof='B4553E', droof='7E3A32', stone='C9C2B4', dstone='8F8A9A', tufa='D2A878', dtufa='9C6E48', travert='F1EAD8', turq='2EA3B4', dturq='0C5866',
    navy2='24334F', funnel='D8483A', steel='8D98AA', dsteel='4E586C', hazard='FFC02E', salt='F4E4E6', pinkf='F58FB0', pinkd='D9577F', flame='FFB347', clay2='CF8350',
    night='3B3450', lant='FFC65A', iceb='8FD3F2', ice2='CDEBFA', ice3='5FA8DA', orgpipe='62B8EA', rail='B8BEC8', coal='2A2B34', dtrav='D9C7A4', turql='5CCBD2', dturq2='1C7F92', pinkd2='D9577F', orgpipe2='3E92D2', icetip='B9F4FF', saltd='E9A9BC', silver='D5DCE6', cube1='F0606E', cube2='D8404F', cube3='A82C40', gearhole='B87A14', night2='5A3F3A', gift1='E04F5F', gift2='4FB3E8', gift3='F2B233', sand='E8BC7A').items()})

def hq(m, x0, x1, z0, z1, y, col, **k):
    """flat quad facing up"""
    m.add([(x0, y, z0), (x0, y, z1), (x1, y, z1), (x1, y, z0)], [(0, 1, 2, 3)], col, recalc=False, ao=False, **k)

def win(m, at, w, h, side=0, fr='cream', pane='pane'):
    m.plate(at, w + .28, h + .28, fr, side=side)
    a = list(at); a[0 if side else 2] += (side if side else 1) * .014
    m.plate(tuple(a), w, h, pane, side=side, ao=False)

def revolve(m, loop, col, n=10, at=(0, 0, 0), rot=None, jit=0, rng=None):
    """closed lathe: loop = [(r, y)] a closed cross-section polygon (first != last), r > 0 everywhere"""
    q = len(loop); v = []
    for r, y in loop:
        v += [(r * (1 + (rng.uniform(-jit, jit) if jit and rng else 0)) * math.sin(TAU * (i + .5) / n), y, r * (1 + 0) * math.cos(TAU * (i + .5) / n)) for i in range(n)]
    fs = [(a * n + i, a * n + (i + 1) % n, ((a + 1) % q) * n + (i + 1) % n, ((a + 1) % q) * n + i) for a in range(q) for i in range(n)]
    m.add(v, fs, col, rot=rot, at=at)

def Q(m, pts, col, out, **k):
    """one flat polygon whose front looks along `out`"""
    n = (Vector(pts[1]) - Vector(pts[0])).cross(Vector(pts[2]) - Vector(pts[0]))
    m.add(pts if n.dot(Vector(out)) > 0 else pts[::-1], [range(len(pts))], col, recalc=False, **k)

def blob(m, at, r, col='snow', n=5, **k):
    m.ball(at, r, col, n=n, m=3, **k)

def snowroof(m, y, hx, hz, h, drip, at=(0, 0), th=.3):
    """thick snow on a gable roof (ridge along x); the lower rim hangs down in lobes"""
    ox, oz = at; q = len(drip); v = []
    for i, d in enumerate(drip):
        x = ox + hx * (2 * i / (q - 1) - 1)
        v += [(x, y - d, oz + hz), (x, y + th * .7, oz + hz * .98), (x, y + h + th, oz), (x, y + th * .7, oz - hz * .98), (x, y - drip[(i + 2) % q], oz - hz)]
    m.add(v, [(i * 5 + j, i * 5 + 5 + j, i * 5 + 6 + j, i * 5 + 1 + j) for i in range(q - 1) for j in range(4)] + [range(5)[::-1], [(q - 1) * 5 + j for j in range(5)]], 'snow')

def basin(m, cx, cz, rx, rz, h, n, ledges):
    """half-moon pool: a stack of rounded lips, water inside, flat back"""
    pr = [(.84, 0, None)]
    for i in range(ledges):
        y0, y1 = h * i / ledges, h * (i + 1) / ledges; o = .9 + .1 * (i + 1) / ledges
        pr += [(o * .955, y0 + (y1 - y0) * .5, 'travert'), (o * 1.03, y0 + (y1 - y0) * .72, 'dtrav'), (o, y1, 'snow')]
        if i < ledges - 1: pr += [(.9 + .1 * (i + 1) / ledges - .06, y1 + .02, 'snow')]
    pr += [(.87, h, 'snow'), (.84, h - .16, 'dturq2')]
    P = lambda k, y, i: (cx + rx * k * math.cos(math.pi * i / n), y, cz + rz * k * math.sin(math.pi * i / n))
    for (k0, y0, _), (k1, y1, c) in zip(pr, pr[1:]):
        v = [P(k0, y0, i) for i in range(n + 1)] + [P(k1, y1, i) for i in range(n + 1)]
        m.add(v, [(i + 1, i, n + 1 + i, n + 2 + i) for i in range(n)], c, recalc=False)
    m.add([P(.845, h - .14, i) for i in range(n + 1)], [range(n + 1)[::-1]], 'turq', recalc=False, ao=False)
    if ledges > 1: m.add([P(.5, h - .13, i) for i in range(1, n)], [range(n - 1)[::-1]], 'turql', recalc=False, ao=False)

def w8(m, x, y, z, r, w, hub='mustard'):
    sx = 1 if x > 0 else -1
    m.lathe([(r, -w / 2), (r, w / 2)], 'black', at=(x, y, z), n=8, rot=(0, 0, math.pi / 2))
    m.tube([(x + sx * w / 2, y, z), (x + sx * (w / 2 + .07), y, z)], [r * .5, 0], hub, n=6, caps=(False, False))

# ============================================================================================== yayla
def yayla_house():
    m = SM(101)
    m.rbox((0, .45, 0), (4.7, .9, 3.9), 'stone', b=.22)
    for x, y, w in ((-1.9, .3, .7), (1.3, .62, .8), (1.95, .25, .5), (-1.1, .66, .6)): m.plate((x, y, 1.96), w, .26, 'dstone')
    m.rbox((0, 1.9, 0), (4.2, 2.0, 3.4), 'plank', b=.14)
    m.rbox((0, 3.55, 0), (4.5, 1.3, 3.7), 'plank', b=.14)
    for y in (1.35, 1.9, 2.45):
        m.plate((0, y, 1.715), 4.0, .09, 'dplank')
        for sx in (-1, 1): m.plate((sx * 2.115, y, 0), 3.2, .09, 'dplank', side=sx)
    for y in (3.15, 3.6, 4.0):
        m.plate((0, y, 1.865), 4.3, .09, 'dplank')
        for sx in (-1, 1): m.plate((sx * 2.265, y, 0), 3.5, .09, 'dplank', side=sx)
    m.hull([(sx * 2.7, 4.1, sz * 2.35) for sx in (-1, 1) for sz in (-1, 1)] + [(sx * 2.7, 5.3, 0) for sx in (-1, 1)], 'roof')
    snowroof(m, 4.2, 2.62, 2.4, 1.16, (.05, .3, .1, .38, .12, .3, .05))
    m.box((-1.45, 5.0, -.7), (.6, 1.3, .6), 'stone'); m.box((-1.45, 5.72, -.7), (.78, .24, .78), 'snow')
    for y, z, xs in ((1.95, 1.72, (-1.25, 1.25)), (3.62, 1.87, (-1.5, 1.5))):
        for x in xs:
            win(m, (x, y, z), .7, .75, pane='glow')
            for s_ in (-1, 1): m.plate((x + s_ * .6, y, z + .02), .3, 1.0, 'red')
        for x in xs:
            if y < 3: m.box((x, 1.33, z + .14), (1.0, .2, .28), 'dplank'); [m.gem((x + d, 1.48, z + .18), (.14, .15, .12), c) for d, c in ((-.3, 'coral'), (0, 'hazard'), (.3, 'coral'))]
    m.plate((0, 1.55, 1.73), 1.0, 1.35, 'dplank'); m.plate((0, 1.5, 1.745), .76, 1.15, 'teal'); m.gem((.26, 1.45, 1.75), .06, 'hazard')
    m.plate((0, 3.5, 1.88), .8, 1.0, 'teal')
    m.box((0, 2.98, 2.35), (2.3, .16, 1.0), 'dplank')
    for x in (-1.05, -.35, .35, 1.05): m.box((x, 3.3, 2.8), (.11, .55, .1), 'plank')
    m.box((0, 3.62, 2.8), (2.3, .12, .16), 'dplank'); m.box((0, 3.72, 2.8), (2.34, .12, .24), 'snow')
    return m

def serender():
    m = SM(102)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box((sx * 1.0, .58, sz * 1.0), (.34, 1.16, .34), 'dplank', taper=(.8, .8))
            m.lathe([(0, 1.1), (.58, 1.15), (.5, 1.3)], 'stone', at=(sx * 1.0, 0, sz * 1.0), n=6)   # round disc caps
    m.rbox((0, 1.5, 0), (2.9, .22, 2.9), 'dplank', b=.06)
    m.rbox((0, 2.55, 0), (2.5, 1.9, 2.5), 'plank', b=.1)
    for y in (2.0, 2.5, 3.0):
        m.plate((0, y, 1.255), 2.4, .1, 'dplank')
        for sx in (-1, 1): m.plate((sx * 1.255, y, 0), 2.4, .1, 'dplank', side=sx)
    m.plate((-.5, 2.35, 1.265), .85, 1.15, 'dplank'); m.plate((-.5, 2.35, 1.28), .62, .95, 'teal'); win(m, (.62, 2.5, 1.27), .4, .4, pane='glow')
    m.hull([(sx * 1.85, 3.45, sz * 1.85) for sx in (-1, 1) for sz in (-1, 1)] + [(0, 4.4, 0)], 'roof')
    n = 12
    pts = [(math.copysign(min(1, 1.35 * abs(math.sin(a))), math.sin(a)), math.copysign(min(1, 1.35 * abs(math.cos(a))), math.cos(a))) for a in (TAU * i / n for i in range(n))]
    v = [(x * 1.8, 3.5 - (.05, .28, .12)[i % 3], z * 1.8) for i, (x, z) in enumerate(pts)] + [(x * 1.72, 3.78, z * 1.72) for x, z in pts] + [(0, 4.78, 0)]
    m.add(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)], 'snow')
    for x in (.2, .55, .9): m.gem((x, 3.12, 1.62), (.1, .26, .1), 'hazard')                      # corn drying under the eaves
    for sx in (-1, 1): m.tube([(-.5 + sx * .3, .75, 2.1), (-.5 + sx * .3, 2.0, 1.4)], [.06, .06], 'dplank', n=3)
    for k in range(3): m.box((-.5, 1.0 + k * .36, 1.96 - k * .2), (.6, .09, .1), 'plank')
    return m

def stone_bridge():
    m = SM(103); W = 8.0; z0 = W / 2; A, ha, E = 20.0, 11.5, 27.0
    yi = lambda x: ha * math.sqrt(max(0, 1 - (x / A) ** 2))
    deck = lambda x: 1.2 + 12.4 * math.cos(math.pi / 2 * min(1, abs(x) / (E + 1.5)))
    a_ = [A * math.sin(math.pi / 2 * i / 5) for i in range(6)]; xs = [-E] + [-x for x in a_[:0:-1]] + a_ + [E]
    for i, (a, b) in enumerate(zip(xs, xs[1:])):
        for sz in (-1, 1):
            Q(m, [(a, yi(a), sz * z0), (b, yi(b), sz * z0), (b, deck(b), sz * z0), (a, deck(a), sz * z0)], 'stone', (0, 0, sz))
            zi, zo = sz * (z0 - .55), sz * (z0 + .22); pa, pb = deck(a) + 1.05, deck(b) + 1.05                        # parapet, snow on top
            Q(m, [(a, deck(a) - .3, zo), (b, deck(b) - .3, zo), (b, pb, zo), (a, pa, zo)], 'dstone', (0, 0, sz))
            Q(m, [(a, deck(a), zi), (b, deck(b), zi), (b, pb, zi), (a, pa, zi)], 'dstone', (0, 0, -sz))
            for (z2, d2), (z3, d3), o in (((zo + sz * .16, -.2), (zo, .3), (0, 0, sz)), ((zo, .3), (zi, .3), (0, 1, 0)), ((zi, .3), (zi - sz * .14, -.1), (0, 0, -sz))):
                Q(m, [(a, pa + d2, z2), (b, pb + d2, z2), (b, pb + d3, z3), (a, pa + d3, z3)], 'snow', o)
        Q(m, [(a, deck(a), -z0), (b, deck(b), -z0), (b, deck(b), z0), (a, deck(a), z0)], ('stone', 'travert')[i % 2], (0, 1, 0))
        if 0 < i < len(xs) - 2: Q(m, [(a, yi(a), -z0), (b, yi(b), -z0), (b, yi(b), z0), (a, yi(a), z0)], 'dstone', (0, -1, 0))
    n = 13                                                                                              # wedge stones of the arch, every second one stands proud
    for i in range(n):
        t0, t1 = math.pi * (i + .04) / n, math.pi * (i + .96) / n; k = i % 2; o = 1.7 if i != n // 2 else 2.3
        p = [(A * math.cos(t), ha * math.sin(t)) for t in (t0, t1)] + [((A + o) * math.cos(t), (ha + o) * math.sin(t)) for t in (t1, t0)]
        for sz in (-1, 1):
            d = z0 + (.62 if i == n // 2 else .5 if k else .3); f = [(x, y, sz * d) for x, y in p]; g = [(x, y, sz * (z0 - .1)) for x, y in p]
            Q(m, f, 'hazard' if i == n // 2 else ('travert', 'dstone')[k], (0, 0, sz))
            for j in (0, 2): Q(m, [f[j], f[j + 1], g[j + 1], g[j]], ('travert', 'dstone')[k], (0, -1, 0) if j == 0 else (0, 1, 0))
            if k:
                for j, s_ in ((1, -1), (3, 1)): Q(m, [f[j], f[(j + 1) % 4], g[(j + 1) % 4], g[j]], 'dstone', (s_, 0, 0))
    for sx in (-1, 1):                                                                                  # stepped feet, crown lamps, icicles
        Q(m, [(sx * E, 0, -z0), (sx * E, 0, z0), (sx * E, deck(E), z0), (sx * E, deck(E), -z0)], 'stone', (sx, 0, 0))
        m.tube([(0, deck(0) + 1, sx * (z0 - .2)), (0, deck(0) + 3.2, sx * (z0 - .2))], [.2, .16], 'navy2', n=4, caps=(False, False)); m.hull([(x, deck(0) + y, sx * (z0 - .2) + z) for y, k in ((3.0, .3), (4.0, .5)) for x in (-k, k) for z in (-k, k)] + [(0, deck(0) + 4.6, sx * (z0 - .2))], 'lant', ao=False)
        for sz in (-1, 1): m.box((sx * 24.2, 1.7, sz * (z0 + .1)), (3.4, 3.4, 1.8), 'dstone', taper=(.75, .6)); m.box((sx * 24.2, 3.5, sz * (z0 + .1)), (2.9, .4, 1.4), 'snow')
    for x, z, l in ((-9, 3.4, 1.8), (-5.5, 3.8, 2.4), (-2, 3.3, 1.5), (3, 3.7, 2.2), (6.5, 3.3, 1.6), (10, 3.7, 2.0)): m.spike((x, yi(x) + .1, z), (x, yi(x) - l, z), .4, 'iceb', n=3)
    return m

# ============================================================================================== teras
def terrace_module():
    m = SM(104)
    basin(m, 0, 0, 6.0, 4.4, 2.0, 7, 2)
    Q(m, [(-5.8, 0, 0), (5.8, 0, 0), (5.8, 2, 0), (-5.8, 2, 0)], 'travert', (0, 0, -1)); Q(m, [(-5.6, 2, 0), (5.6, 2, 0), (5.2, 2, .4), (-5.2, 2, .4)], 'snow', (0, 1, 0)); Q(m, [(-5.2, 2, .4), (5.2, 2, .4), (5.2, 1.8, .42), (-5.2, 1.8, .42)], 'dturq2', (0, 0, 1))
    basin(m, -2.7, 2.9, 2.5, 2.5, 1.25, 5, 1); basin(m, 2.6, 2.9, 2.9, 2.2, .7, 5, 1)
    for a, l in ((.12, .9), (.5, 1.0), (.88, .9)):                      # drip folds
        t = math.pi * a; x, z = math.cos(t), math.sin(t); m.spike((6.0 * x, 1.75, 4.4 * z), (5.95 * x, 1.75 - l, 4.36 * z), .3, 'snow', n=3)
    return m

def bath_house():
    m = SM(105)
    m.rbox((0, 1.0, 0), (5.2, 2.0, 3.6), 'tufa', b=.18)
    m.rbox((0, 2.1, 0), (5.4, .26, 3.8), 'dtufa', b=.08)
    for x in (-1.3, 1.3):
        m.lathe([(1.12, 2.2), (1.1, 2.65)], 'tufa', at=(x, 0, 0), n=10, caps=False)
        m.lathe([(1.2, 2.6), (1.12, 2.95), (.75, 3.4), (0, 3.62)], 'snow', at=(x, 0, 0), n=10, caps=False)
        for a in (-1.0, -.35, .35, 1.0): m.disc((x + 1.0 * math.sin(a), 3.13, 1.0 * math.cos(a)), .17, .17, 'cyan', n=6, yaw=a, pitch=-.75, ao=False)
        m.disc((x, 3.4, .74), .15, .15, 'cyan', n=6, pitch=-.95, ao=False)
    m.lathe([(.42, 2.2), (.36, 3.3), (.46, 3.45)], 'dstone', at=(0, 0, -1.1), n=6)
    for x, y, z, r in ((0, 3.6, -1.1, .42), (.3, 4.0, -1.1, .34), (.1, 4.4, -1.15, .22)): blob(m, (x, y, z), (r, r * .85, r), 'white', ao=False)
    m.plate((0, .85, 1.81), 1.5, 1.7, 'cream'); m.disc((0, 1.7, 1.812), .75, .42, 'cream', n=10); m.plate((0, .8, 1.825), 1.05, 1.6, 'dplank'); m.disc((0, 1.6, 1.826), .525, .34, 'dplank', n=8)
    for x in (-1.75, 1.75): win(m, (x, 1.15, 1.81), .6, .6, pane='glow'); m.plate((x, .5, 1.815), 1.3, .22, 'turq')
    for sx in (-1, 1): m.plate((sx * 2.61, .5, 0), 3.0, .22, 'turq', side=sx)
    m.rbox((0, .15, 2.05), (2.0, .3, .5), 'dstone', b=.08)
    return m

# ============================================================================================== bogaz
def ferry_ice():
    m = SM(106)
    hull = lambda sc, y, zf, zb, w: [(sx * w * sc, y, sz) for sx in (-1, 1) for sz in (-zb, zb)] + [(0, y, zf), (0, y, -zf)]
    m.hull([(sx * 2.4, 0, z) for sx in (-1, 1) for z in (-8, 8)] + [(0, 0, 10.5), (0, 0, -10.5)] + [(sx * 4.4, 2.0, z) for sx in (-1, 1) for z in (-11, 11)] + [(0, 2.0, 14.5), (0, 2.0, -14.5)], 'navy2')
    m.hull([(sx * 4.4, 1.95, z) for sx in (-1, 1) for z in (-11, 11)] + [(0, 1.95, 14.5), (0, 1.95, -14.5)] + [(sx * 4.6, 2.9, z) for sx in (-1, 1) for z in (-11.3, 11.3)] + [(0, 2.9, 15.0), (0, 2.9, -15.0)], 'cream')
    for sx in (-1, 1):
        m.box((sx * 4.1, 3.45, 0), (.4, 1.1, 24), 'cream')   # bulwark
        for z in (-9, -4.5, 0, 4.5, 9): m.rbox((sx * 3.9, 4.3, z), (.55, 3.0, .55), 'steel', b=.12)
    m.rbox((0, 6.2, 0), (9.0, .6, 25), 'cream', b=.18); m.cap((0, 6.5, 0), 4.2, 11.8, .4, drip=(.1, .2, .1, .15))
    m.rbox((0, 7.1, 0), (7.4, 1.6, 15), 'cream', b=.3)
    for sx in (-1, 1):
        for z in (-6, -3.6, -1.2, 1.2, 3.6, 6): win(m, (sx * 3.715, 7.1, z), 1.4, .8, side=sx)
    m.rbox((0, 8.25, 0), (7.8, .3, 15.4), 'funnel', b=.1); m.cap((0, 8.4, 0), 3.7, 7.3, .35, drip=(.15, .05, .2, .1))
    m.rbox((0, 8.8, 5.6), (4.6, 1.3, 3.6), 'cream', b=.3); m.rbox((0, 9.5, 5.6), (5.0, .3, 4.0), 'funnel', b=.1)
    for x in (-1.5, 0, 1.5): win(m, (x, 8.85, 7.425), .95, .6)
    m.lathe([(1.5, 8.3), (1.3, 9.6), (1.15, 11.0)], 'funnel', at=(0, 0, -3.2), n=10, sz=.8)
    m.lathe([(1.15, 10.7), (1.15, 11.4)], 'black', at=(0, 0, -3.2), n=10, sz=.8); m.lathe([(1.2, 10.3), (1.2, 10.55)], 'white', at=(0, 0, -3.2), n=10, sz=.8)
    m.cap((0, 11.5, -3.2), 1.1, .9, .22, drip=(.05,))
    for sx in (-1, 1):
        m.plate((sx * 4.64, 2.45, 0), 21, .3, 'funnel', side=sx)
        for z in (-7, 0, 7): m.disc((sx * 4.34, 3.5, z), .5, .5, 'orange', n=8, yaw=sx * math.pi / 2); m.disc((sx * 4.36, 3.5, z), .26, .26, 'white', n=6, yaw=sx * math.pi / 2)     # life rings
        for z in (-5.6, -1.9, 1.9, 5.6): m.disc((sx * 3.72, 1.2, z), .34, .34, 'glow', n=6, yaw=sx * math.pi / 2, pitch=.72, ao=False)
    for x, y, z, r_ in ((.1, 12.0, -3.8, .75), (.4, 13.1, -4.8, .95), (.2, 14.3, -6.2, .7)): blob(m, (x, y, z), (r_, r_ * .85, r_), 'white', n=6, ao=False)
    m.tube([(0, 9.6, 5.6), (0, 12.6, 5.4)], [.14, .1], 'navy2', n=4)                                  # mast and bunting down to the bow
    a, b = Vector((0, 12.4, 5.5)), Vector((0, 6.9, 12.0))
    for k in range(9):
        p, q = a.lerp(b, k / 9), a.lerp(b, (k + .8) / 9); sag = Vector((0, -.9 * math.sin(math.pi * (k + .5) / 9), 0)); d = (p + q) / 2 + Vector((0, -.95, 0)); f = [tuple(v + sag) for v in (p, q, d)]
        for o in (f, [(x + .05, y, z) for x, y, z in f[::-1]]): m.add(o, [(0, 1, 2)], ('coral', 'hazard', 'teal')[k % 3], recalc=False, ao=False)
    for x, z in ((-2.6, 9.6), (2.2, 10.6)): m.gem((x, 7.2, z), (.3, .3, .55), 'white'); m.gem((x, 7.55, z + .3), (.16, .18, .3), 'white'); m.spike((x, 7.5, z + .5), (x, 7.45, z + .8), .07, 'orange', n=3)   # two gulls
    return m

def ice_floe():
    m = SM(107); rng = random.Random(7)
    for nm, cx, rad, n in (('floe_a', -6.5, 2.9, 8), ('floe_b', 0, 2.4, 7), ('floe_c', 6.5, 3.1, 9)):
        m.bone = nm; PIV[('ice_floe', nm)] = (cx, 0, 0)
        pts = [(rad * k * math.cos(a), rad * k * .85 * math.sin(a)) for a, k in ((TAU * (i + rng.uniform(-.25, .25)) / n, rng.uniform(.78, 1.08)) for i in range(n))]
        ring = lambda y, k, d=0: [(cx + x * k, y + d * (i % 2), z * k) for i, (x, z) in enumerate(pts)]
        for lo, hi, c in ((ring(0, .8), ring(.3, 1.0), 'ice3'), (ring(.3, 1.0), ring(.62, .97), 'iceb'), (ring(.62, .97), ring(.68, .84), 'ice2')):
            m.add(lo + hi, [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)], c, recalc=False)
        m.add(ring(.68, .84), [range(n)[::-1]], 'ice2', recalc=False)
        o = Vector((cx + rad * .12, 0, -rad * .08)); sn = [(o.x + (x - cx) * .62, y, o.z + z * .62) for x, y, z in ring(.68, 1)]
        m.add(sn + [(o.x + (x - o.x) * .8, .9, o.z + (z - o.z) * .8) for x, y, z in sn], [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)] + [range(n, 2 * n)[::-1]], 'snow', recalc=False)
        m.add([(cx - rad * .62, .7, rad * .3), (cx - rad * .5, .7, rad * .38), (cx - rad * .08, .7, rad * .62), (cx - rad * .1, .7, rad * .55)], [(0, 1, 2, 3)], 'ice3', recalc=False, ao=False)
    return m

def mooring_bollard():
    m = SM(108); s = len(m.tris)
    m.lathe([(.37, 0), (.17, .12), (.16, .44), (.37, .54), (.3, .74), (0, .8)], 'navy2', n=6, caps=False, recalc=False)
    m.paint(s, 'funnel', lambda c, n: c.y > .55); m.paint(s, 'snow', lambda c, n: n.y > .85 and c.y > .7)
    s = len(m.tris); m.lathe([(.13, .13), (.3, .17), (.27, .27), (.11, .33)], 'sand', n=6, caps=False, recalc=False); m.xform(s, (.1, 0, .12))   # rope loop, hanging a little askew
    return m

# ============================================================================================== pazar
def awning_stall():
    m = SM(109)
    m.box((0, .55, 0), (2.8, 1.1, 1.3), 'plank'); m.box((0, 1.15, .15), (3.0, .14, 1.5), 'dplank')
    for k in range(4): m.plate((-1.05 + k * .7, .55, .655), .5, .8, ('teal', 'cream')[k % 2])
    for sx in (-1, 1): m.box((sx * 1.4, 1.8, .65), (.14, 1.6, .14), 'dplank')
    m.box((0, 2.1, -.7), (3.0, 2.2, .12), 'dplank')
    for x, c in ((-.9, 'gift1'), (0, 'orange'), (.9, 'green')):
        m.box((x, 1.36, .25), (.7, .26, .6), 'wood', rot=(.2, 0, 0))
        for dx, dz in ((-.17, .1), (.17, .1), (0, .38)): m.gem((x + dx, 1.55 - dz * .12, .12 + dz), (.19, .17, .17), c)
    m.bone = 'awning'; PIV[('awning_stall', 'awning')] = (0, 3.0, -.75)
    for k in range(6):
        x = -1.5 + (k + .5) * .5; col = 'funnel' if k % 2 == 0 else 'cream'
        m.hull([(x - .25, 3.1, -.75), (x + .25, 3.1, -.75), (x - .25, 2.85, -.75), (x + .25, 2.85, -.75), (x - .25, 2.62, 1.05), (x + .25, 2.62, 1.05), (x - .24, 2.28, 1.14), (x + .24, 2.28, 1.14), (x, 2.12, 1.15)], col)
    return m

def lantern_string():
    m = SM(110); sag = 1.0; H = 4.0
    cy = lambda x: H - sag * (1 - (x / 4) ** 2)
    xs = [-4, -3, -1.5, 0, 1.5, 3, 4]
    m.tube([(x, cy(x), 0) for x in xs], [.07] * len(xs), 'dsteel', n=3)
    for k, x in enumerate((-3, -2, -1, 0, 1, 2, 3)):
        c = ('lant', 'red', 'orange', 'lant', 'red', 'orange', 'lant')[k]; y = cy(x)
        m.tube([(x, y, 0), (x, y - .3, 0)], [.05, .05], 'dsteel', n=3, caps=(False, False))
        m.ball((x, y - .78, 0), (.4, .46, .4), c, n=6, m=3, ao=False)
    return m

def food_cart():
    m = SM(111)
    m.box((0, .74, 0), (1.7, .6, 1.05), 'coral', taper=(1.06, 1.06))
    for k in range(3): m.plate((-.48 + k * .48, .74, .555), .24, .5, 'cream')
    m.box((0, 1.08, 0), (1.84, .1, 1.2), 'cream')
    for sx in (-1, 1): m.tube([(sx * .82, 1.1, .48), (sx * .82, 2.0, .48)], [.05, .05], 'hazard', n=3, caps=(False, False)); m.tube([(sx * .82, 1.1, -.48), (sx * .82, 2.0, -.48)], [.05, .05], 'hazard', n=3, caps=(False, False))
    m.plate((0, 1.5, -.47), 1.6, .8, 'pane', ao=False)
    # goods: loaves and a steaming pot
    for x, z in ((-.6, .3), (-.3, .1), (-.05, .32)): blob(m, (x, 1.23, z), (.21, .12, .13), 'bread', ao=False)
    m.lathe([(.2, 1.12), (.25, 1.42)], 'steel', at=(.48, 0, .15), n=6, caps=False, recalc=False); m.topdisc(1.415, .245, 'funnel', at=(.48, 0, .15), n=6)
    for x, y, r in ((.98, 2.05, .16), (1.05, 2.36, .2)): blob(m, (x, y, .1), r, 'white', ao=False)
    m.tube([(.9, 1.1, .1), (.95, 1.95, .1)], [.07, .07], 'dsteel', n=4, caps=(False, True))
    for k in range(5):                                                                                 # tent roof with a scalloped rim
        x0, x1 = -1.0 + k * .4, -.6 + k * .4; c = ('funnel', 'cream')[k % 2]
        for sz in (-1, 1):
            Q(m, [(x0, 1.92, sz * .8), (x1, 1.92, sz * .8), (x1 * .8, 2.3, 0), (x0 * .8, 2.3, 0)], c, (0, 1, sz * .5))
            Q(m, [(x0, 1.92, sz * .8), (x1, 1.92, sz * .8), ((x0 + x1) / 2, 1.7, sz * .82)], c, (0, 0, sz))
    for sx in (-1, 1): Q(m, [(sx, 1.92, -.8), (sx, 1.92, .8), (sx * .8, 2.3, 0)], 'funnel', (sx, .3, 0))
    m.hull([(sx * .72, 2.22, sz * .22) for sx in (-1, 1) for sz in (-1, 1)] + [(sx * .6, 2.42, 0) for sx in (-1, 1)], 'snow')
    for sx in (-1, 1): w8(m, sx * .92, .42, 0, .42, .15, 'mustard'); m.tube([(sx * .4, .7, .5), (sx * .4, .62, 1.35)], [.05, .05], 'dplank', n=3, caps=(False, False))
    m.tube([(-.46, .62, 1.33), (.46, .62, 1.33)], [.06, .06], 'dplank', n=4); m.box((0, .24, .42), (.1, .48, .1), 'dsteel')
    return m

def market_wall():
    m = SM(112)
    def shop(x, z, k, side=0, full=True):
        """a 4 m wide front in its own colour; side=1 turns it towards +X"""
        s = len(m.tris); c, aw = (('teal', 'hazard'), ('coral', 'cream'), ('purple', 'pinkf'), ('blue', 'hazard'))[k % 4]
        m.plate((0, 2.65, .02), 3.8, 5.0, c)
        m.plate((0, 1.45, .04), 3.0, 1.9, 'glow' if k % 3 else 'lant', ao=False)
        if full:
            m.plate((0, 2.15, .07), 3.0, .5, 'steel'); Q(m, [(-1.6, .85, .6), (1.6, .85, .6), (1.6, .95, .04), (-1.6, .95, .04)], 'plank', (0, 1, .1)); Q(m, [(-1.6, .1, .55), (1.6, .1, .55), (1.6, .85, .6), (-1.6, .85, .6)], 'dplank', (0, 0, 1))
            for dx, g in ((-.95, 'gift1'), (0, 'gift3'), (.95, 'green')): m.gem((dx, 1.05, .32), (.42, .34, .24), g)
        else: m.plate((0, .75, .06), 3.0, 1.1, 'dsteel')
        w = 3.6 / 3
        for i in range(3):
            a = -1.8 + i * w; col = aw if i % 2 == 0 else 'white'
            Q(m, [(a, 3.15, .03), (a + w, 3.15, .03), (a + w, 2.65, 1.15), (a, 2.65, 1.15)], col, (0, 1, .5)); Q(m, [(a, 2.65, 1.15), (a + w, 2.65, 1.15), (a + w / 2, 2.2, 1.18)], col, (0, 0, 1))
        m.plate((0, 4.1, .04), 1.7, 1.25, 'cream'); m.plate((0, 4.1, .06), 1.3, .9, 'pane', ao=False)
        m.xform(s, (0, side * math.pi / 2, 0), (x, 0, z))
    def block(x, z, hx, hz):
        m.rbox((x, 2.6, z), (2 * hx, 5.2, 2 * hz), 'tufa', b=.35)
    def roof(x, z, hx, hz):
        m.hull([(x + sx * (hx + .25), y, z + sz * (hz + .25)) for sx in (-1, 1) for sz in (-1, 1) for y in (5.15, 5.6)], 'dtufa')
        m.hull([(x + sx * (hx + .1), 5.55, z + sz * (hz + .1)) for sx in (-1, 1) for sz in (-1, 1)] + [(x + sx * (hx - .3), 6.0, z + sz * (hz - .5)) for sx in (-1, 1) for sz in (-1, 1)], 'snow')
    m.bone = 'wall_straight'; PIV[('market_wall', 'wall_straight')] = (-12, 0, 0)
    block(-12, 0, 8, 1.5); roof(-12, 0, 8, 1.5)
    for k in range(4): shop(-18 + k * 4, 1.5, k)
    m.bone = 'wall_corner'; PIV[('market_wall', 'wall_corner')] = (12, 0, 0)
    m.box((10.4, 2.6, 0), (12.8, 5.2, 3.0), 'tufa'); block(18.5, -7, 2, 8.5); roof(10.4, 0, 6.1, 1.5); roof(18.5, -7, 2, 8.5)
    for k in range(3): shop(6 + k * 4, 1.5, k + 1, full=k == 1)
    for k in range(2): shop(20.5, -3.5 - k * 5.5, k + 2, side=1, full=False)
    return m

# ============================================================================================== ayna
def salt_cone():
    m = SM(113)
    for x, z, r, h in ((0, -.1, .95, 1.5), (-.78, .42, .6, .85), (.62, .5, .5, .62)):
        s = len(m.tris); m.lathe([(r, 0), (r * .5, h * .62), (0, h)], 'salt', at=(x, 0, z), n=6, caps=False); m.grad(s, 'saltd', 'white', 0, h * .75)
    m.tube([(.42, .5, .42), (.95, 1.25, .75)], [.05, .05], 'dplank', n=3, caps=(False, False))
    Q(m, [(.2, .55, .5), (.48, .7, .28), (.56, .4, .5), (.3, .2, .72)], 'steel', (.3, .5, 1))
    for x, y, z in ((-.02, 1.06, .24), (-.76, .56, .74), (-.12, .5, .62)):                               # sparkles
        m.poly([(-.05, 0), (0, -.1), (.05, 0), (0, .1)], 'cyan', (x, y, z), pitch=-.55)
    return m

def flamingo():
    m = SM(114); pk, pd = 'pinkf', 'pinkd'
    m.ball((0, .82, -.02), (.25, .22, .4), pk, n=7, m=4, rot=(-.12, 0, 0))
    m.spike((0, .84, -.28), (0, .92, -.62), .15, pd, n=4)
    m.tube([(0, .88, .28), (0, 1.02, .5), (0, 1.2, .46), (0, 1.36, .32), (0, 1.46, .42)], [.11, .085, .065, .065, .07], pk, n=5, caps=(False, False))
    m.ball((0, 1.47, .48), (.11, .1, .14), pk, n=6, m=3)
    m.tube([(0, 1.46, .56), (0, 1.43, .72)], [.075, .06], 'cream', n=4); m.spike((0, 1.43, .71), (0, 1.29, .77), .065, 'black', n=4)
    for sx in (-1, 1): m.disc((sx * .102, 1.49, .53), .028, .032, 'black', n=5, yaw=sx * 1.1)
    m.tube([(.07, .68, 0), (.08, .34, .04), (.07, .02, .0)], [.05, .032, .04], pd, n=4, caps=(False, False))
    m.hull([(.07, .06, -.03), (-.05, 0, .17), (.07, 0, .21), (.19, 0, .17), (.07, 0, -.08)], pd)
    m.tube([(-.08, .68, 0), (-.08, .58, .26), (-.09, .42, -.02)], [.05, .04, .035], pd, n=4, caps=(False, True))
    for nm, sx in (('wingL', 1), ('wingR', -1)):
        m.bone = nm; PIV[('flamingo', nm)] = (sx * .24, .95, -.05)
        m.ball((sx * .25, .86, -.08), (.08, .19, .36), pd, n=6, m=3, rot=(-.2, 0, sx * -.12)); m.spike((sx * .27, .84, -.3), (sx * .22, .86, -.64), .09, 'black', n=4)
    return m

def wood_pier():
    m = SM(115)
    for k in range(6): m.box((0, 1.0, -2.5 + k), (2.4, .2, .95), 'plank' if k % 2 == 0 else 'dplank')
    for sx in (-1, 1): m.box((sx * 1.0, .8, 0), (.22, .24, 6), 'dplank')
    for x, z, w, l in ((-.95, -1.8, .3, 1.0), (.9, .6, .35, 1.3)): m.hull([(x + sx * w, 1.1, z + sz * l * (.7 if sx > 0 else 1)) for sx in (-1, 1) for sz in (-1, 1)] + [(x, 1.2, z)], 'snow')
    for sx in (-1, 1):
        for z in (-2.4, 2.4): m.box((sx * 1.0, .5, z), (.34, 1.0, .34), 'dplank')
    return m

# ============================================================================================== bozkir
def wagon_passenger():
    m = SM(116)
    m.box((0, .62, 0), (1.7, .34, 3.7), 'navy2')
    m.rbox((0, 1.27, 0), (2.0, 1.05, 3.6), 'funnel', b=.22); m.rbox((0, 2.08, 0), (2.0, .57, 3.6), 'cream', b=.22)
    for sx in (-1, 1):
        for z in (-1.15, 0, 1.15): m.plate((sx * 1.01, 2.08, z), .8, .42, 'glow' if z else 'pane', side=sx, ao=False)
        m.plate((sx * 1.012, 1.5, 0), 3.0, .1, 'hazard', side=sx)
        for sz in (-1, 1): m.disc((sx * .62, 1.05, sz * 1.82), .16, .16, 'glow', n=7, yaw=0 if sz > 0 else math.pi, ao=False); m.plate((sx * .54, 2.08, 1.815), .42, .36, 'pane', ao=False) if sz > 0 else None
        for z in (-1.15, .95): wheel(m, sx * .9, .52 if z < 0 else .42, z, .52 if z < 0 else .42, .26)
    m.plate((0, 1.45, 1.812), .74, 1.5, 'cream'); m.plate((0, 1.45, 1.825), .54, 1.32, 'teal'); m.plate((0, 1.8, 1.84), .34, .38, 'pane', ao=False)
    m.hull([(sx * 1.08, 2.35, sz * 1.88) for sx in (-1, 1) for sz in (-1, 1)] + [(sx * .8, 2.62, sz * 1.6) for sx in (-1, 1) for sz in (-1, 1)], 'funnel')
    m.cap((0, 2.6, 0), .9, 1.68, .26, drip=(.05, .16, .04, .2))
    return m

def wagon_cargo():
    m = SM(117)
    m.box((0, .62, 0), (1.7, .34, 3.7), 'navy2'); m.rbox((0, .98, 0), (2.0, .3, 3.6), 'dplank', b=.1)
    for sx in (-1, 1):
        for z in (-1.15, .95): w8(m, sx * .9, .52 if z < 0 else .42, z, .52 if z < 0 else .42, .26)
    for sx in (-1, 1): m.box((sx * .96, 1.25, 0), (.08, .3, 3.5), 'steel')
    m.bone = 'load_coal'; PIV[('wagon_cargo', 'load_coal')] = (0, 1.1, 0)
    for dx, dz, r in ((-.4, -.9, .6), (.45, -.8, .62), (-.3, .3, .72), (.4, 1.0, .6)): m.ball((dx, 1.2 + r * .5, dz), (r, r * .85, r), 'coal', n=5, m=3)
    m.bone = 'load_wood'; PIV[('wagon_cargo', 'load_wood')] = (0, 1.1, 0)
    for k, (x, y) in enumerate(((-.6, 1.4), (0, 1.4), (.6, 1.4), (-.3, 1.85), (.3, 1.85))): m.tube([(x, y, -1.5), (x, y, 1.5)], [.28, .28], 'wood' if k % 2 else 'plank', n=5)
    m.bone = 'load_gifts'; PIV[('wagon_cargo', 'load_gifts')] = (0, 1.1, 0)
    for x, z, s_, c, r in ((-.4, -.7, 1.0, 'gift1', 'cream'), (.35, .7, .9, 'gift2', 'hazard')):
        m.rbox((x, 1.13 + s_ / 2, z), (s_, s_, s_), c, b=.08); m.box((x, 1.13 + s_ / 2, z), (s_ + .02, s_ + .02, .14), r); m.box((x, 1.14 + s_, z), (.14, .05, s_ + .02), r)
    m.bone = 'load_tank'; PIV[('wagon_cargo', 'load_tank')] = (0, 1.1, 0)
    s = len(m.tris)
    m.lathe([(0, -1.6), (.72, -1.5), (.84, -1.2), (.84, 1.2), (.72, 1.5), (0, 1.6)], 'cream', at=(0, 2.0, 0), n=8, rot=(math.pi / 2, 0, 0))
    m.paint(s, 'funnel', lambda c, n: abs(c.z) > 1.2)
    m.box((0, 2.9, 0), (.4, .2, .4), 'dsteel')
    return m

def rail_section():
    m = SM(118)
    m.box((0, .06, 0), (1.9, .12, 6), 'stone')
    for k in range(6): m.box((0, .18, -2.5 + k), (1.6, .13, .26), 'dplank')
    for sx in (-1, 1): m.box((sx * .52, .3, 0), (.12, .14, 6), 'rail')
    return m

def signal_post():
    m = SM(119)
    m.lathe([(.28, 0), (.16, .4), (.14, 3.4)], 'dsteel', n=6)
    m.rbox((0, 3.0, .25), (.9, 1.3, .36), 'navy2', b=.1)
    m.ball((0, 3.35, .45), (.22, .22, .1), 'red', n=6, m=3, ao=False); m.ball((0, 2.7, .45), (.22, .22, .1), 'green', n=6, m=3, ao=False)
    m.bone = 'arm'; PIV[('signal_post', 'arm')] = (0, 3.9, 0)
    m.box((.9, 3.9, 0), (1.9, .34, .14), 'funnel'); m.plate((1.3, 3.9, .08), .28, .34, 'white'); m.plate((.6, 3.9, .08), .28, .34, 'white')
    m.box((0, 3.9, 0), (.3, .5, .3), 'dsteel')
    return m

# ============================================================================================== orgu / fabrika / fener
def organ_pipe():
    m = SM(120); n = 6
    pr = [(.58, 0), (.48, .28), (.46, 2.2), (.6, 2.32), (.6, 2.54), (.42, 2.62), (.24, 3.0)]
    P = lambda r, y: [(r * math.sin(TAU * (i + .5) / n), y, r * math.cos(TAU * (i + .5) / n)) for i in range(n)]
    for j, ((r0, y0), (r1, y1)) in enumerate(zip(pr, pr[1:])):
        for i in range(n):
            v = P(r0, y0) + P(r1, y1); c = ('ice2', ('orgpipe', 'orgpipe2')[i % 2], 'ice2', 'cyan', 'white', 'icetip')[j]
            m.add([v[i], v[(i + 1) % n], v[n + (i + 1) % n], v[n + i]], [(0, 1, 2, 3)], c, recalc=False, ao=j < 3)
    m.add(P(.24, 3.0), [range(n)], 'white', recalc=False, ao=False)
    m.plate((0, .72, .42), .4, .34, 'dturq', ao=False); m.plate((0, .97, .425), .4, .12, 'white', ao=False)          # the mouth of the pipe
    return m

def press_gate():
    m = SM(121)
    m.rbox((0, .35, 0), (19, .7, 4.5), 'dsteel', b=.2)
    for x in (-8.7, -2.95, 2.95, 8.7):
        m.rbox((x, 3.2, 0), (1.6, 5.8, 3.2), 'steel', b=.3)
        for k in range(3): Q(m, [(x - .5, 1.0 + k * .8, 1.62), (x + .5, 1.4 + k * .8, 1.62), (x + .5, 1.8 + k * .8, 1.62), (x - .5, 1.4 + k * .8, 1.62)], ('hazard', 'coal', 'hazard')[k], (0, 0, 1))
    m.rbox((0, 6.4, 0), (19.2, 1.3, 3.6), 'hazard', b=.3); m.cap((0, 7.05, 0), 9.4, 1.7, .4, drip=(.12, .3, .1, .22, .08, .26))
    for i, (x, c) in enumerate(((-5.85, 'gift1'), (0, 'purple'), (5.85, 'gift2'))):
        m.rbox((x, 7.1, 1.75), (3.6, 3.1, .5), c, b=.4); m.box((x, 8.7, 1.75), (3.0, .26, .62), 'snow')
        m.disc((x, 7.1, 2.012), 1.36, 1.36, 'cream', n=10, ao=False)
        Q(m, [(x - 1.9, .715, 1.9), (x + 1.9, .715, 1.9), (x + 1.9, .715, -1.9), (x - 1.9, .715, -1.9)], c, (0, 1, 0))
    k = .95; h = [(k * math.sin(TAU * i / 6), 7.1 + k * math.cos(TAU * i / 6)) for i in range(6)]          # a cube drawn as three rhombs
    for ids, c in (((5, 0, 1), 'cube1'), ((1, 2, 3), 'cube3'), ((3, 4, 5), 'cube2')): Q(m, [(h[j][0] - 5.85, h[j][1], 2.03) for j in ids] + [(-5.85, 7.1, 2.03)], c, (0, 0, 1), ao=False)
    m.disc((0, 7.1, 2.03), 1.05, 1.05, 'coal', n=12); m.disc((0, 7.1, 2.045), .66, .66, 'silver', n=10)
    for a in (0, TAU / 6, TAU / 3): Q(m, [(math.cos(a + d) * .66, 7.1 + math.sin(a + d) * .66, 2.06) for d in (-.13, .13, math.pi - .13, math.pi + .13)], 'coal', (0, 0, 1), ao=False)
    m.disc((0, 7.1, 2.075), .24, .24, 'hazard', n=7, ao=False)
    m.disc((5.85, 7.1, 2.03), 1.0, 1.0, 'iceb', n=12, ao=False); m.disc((5.75, 7.2, 2.045), .84, .84, 'white', n=11, ao=False)      # the snowball, with its face
    for sx in (-1, 1): m.disc((5.8 + sx * .3, 7.25, 2.06), .11, .16, 'black', n=6)
    m.poly([(-.2, 0), (0, -.17), (.2, 0)], 'coal', (5.8, 6.98, 2.06))
    for i, x in enumerate((-5.85, 0, 5.85)):
        m.bone = f'plate_{i}'; PIV[('press_gate', f'plate_{i}')] = (x, 5.4, 0)
        m.rbox((x, 4.8, 0), (4.1, .7, 2.8), 'dsteel', b=.14)
        for j in range(4): Q(m, [(x - 1.9 + j * .95, 4.5, 1.42), (x - 1.5 + j * .95, 4.5, 1.42), (x - 1.1 + j * .95, 5.1, 1.42), (x - 1.5 + j * .95, 5.1, 1.42)], 'hazard', (0, 0, 1))
        m.tube([(x, 5.0, 0), (x, 6.0, 0)], [.55, .55], 'silver', n=6, caps=(False, False))
    return m

def conveyor():
    m = SM(122)
    m.rbox((0, .75, 0), (1.7, .4, 6.0), 'dsteel', b=.12)
    for sx in (-1, 1): m.box((sx * .95, .95, 0), (.12, .25, 6.0), 'steel')
    for z in (-3, 3): m.lathe([(.28, -.7), (.28, .7)], 'steel', at=(0, .75, z), n=8, rot=(0, 0, math.pi / 2))
    for k in range(12): hq(m, -.72, .72, -3 + k * .5, -3 + k * .5 + .25, .97, 'hazard' if k % 2 == 0 else 'coal')
    for sx in (-1, 1):
        for z in (-2.4, 2.4): m.box((sx * .7, .27, z), (.18, .54, .18), 'dsteel')
    return m

def gear():
    m = SM(123); n = 10; pts = []
    for i in range(n):
        a = TAU * i / n; w = TAU / n
        for t, r in ((.06, 1.0), (.4, 1.0), (.62, .76)): pts.append((r * math.cos(a + t * w), r * math.sin(a + t * w)))
    m.extrude(pts, .6, 'hazard', at=(0, 1.0, 0))
    m.lathe([(.34, 0), (.26, .1)], 'dsteel', at=(0, 1.0, .3), n=6, rot=(math.pi / 2, 0, 0), caps=True)
    for k in range(5): m.disc((.54 * math.sin(TAU * k / 5), 1 + .54 * math.cos(TAU * k / 5), .305), .13, .13, 'gearhole', n=6)
    for i, tr in enumerate(m.tris):      # no baked shade on the big flat faces: their long triangles would smear it
        if len({round(p[2], 3) for p in tr}) == 1: m.flags[i] = False
    return m

def buoy():
    m = SM(124)
    s = len(m.tris)
    m.lathe([(0, 0), (.6, 0), (.84, .2), (.84, .5), (.48, .64), (.35, 1.07), (.22, 1.5)], 'funnel', n=6)
    m.paint(s, 'cream', lambda c, n: .2 < c.y < .5 and skins.sector(6, c) % 2 or .7 < c.y < 1.0); m.paint(s, 'navy2', lambda c, n: c.y < .2)
    m.lathe([(0, 1.5), (.32, 1.5), (.32, 1.56)], 'dsteel', n=6)
    for a in range(3): m.tube([(.26 * math.sin(a * TAU / 3), 1.56, .26 * math.cos(a * TAU / 3)), (.26 * math.sin(a * TAU / 3), 1.92, .26 * math.cos(a * TAU / 3))], [.06, .06], 'dsteel', n=3)
    m.ball((0, 1.72, 0), (.2, .2, .2), 'glow', n=6, m=3, ao=False)
    m.lathe([(.34, 1.9), (.12, 2.02), (0, 2.05)], 'dsteel', n=6)
    return m

def breakwater_block():
    m = SM(125); k = math.sqrt(8) / 3; dirs = [(0, 1, 0)] + [(k * math.cos(a), -1 / 3, k * math.sin(a)) for a in (.5, .5 + TAU / 3, .5 + 2 * TAU / 3)]
    L = 1.05; cy = L / 3 + .1
    for d in dirs: m.tube([(0, cy, 0), (d[0] * L, cy + d[1] * L, d[2] * L)], [.3, .4], 'stone', n=5)
    m.ball((0, cy, 0), .42, 'dstone', n=6, m=3)
    m.lathe([(.44, -.06), (.42, .08), (.2, .2)], 'snow', at=(0, cy + L, 0), n=5)
    return m

# ============================================================================================== yeralti
def stone_door():
    m = SM(126); rng = random.Random(3)
    m.box((0, .2, 0), (3.2, .4, 1.2), 'dtufa')
    revolve(m, [(.34, -.3), (1.25, -.3), (1.5, 0), (1.25, .3), (.34, .3)], 'tufa', n=10, at=(0, 1.55, 0), rot=(math.pi / 2, 0, 0), jit=.05, rng=rng)
    for k in range(5):                                                                                    # chiselled rays on the millstone
        a = TAU * (k + .25) / 5; u, w = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)); o = Vector((0, 1.55, .315))
        Q(m, [tuple(o + u * .5 + w * .09), tuple(o + u * 1.12), tuple(o + u * .5 - w * .09)], 'dtufa', (0, 0, 1))
    for sx in (-1, 1): m.box((sx * 1.75, 1.9, 0), (.44, 3.2, 1.0), 'dstone')
    m.box((0, 3.65, 0), (4.1, .5, 1.1), 'stone')
    m.hull([(sx * 2.1, 3.85, sz * .6) for sx in (-1, 1) for sz in (-1, 1)] + [(sx * 1.6, 4.25, sz * .35) for sx in (-1, 1) for sz in (-1, 1)] + [(sx * 2.18, 3.8, sz * .68) for sx in (-1, 1) for sz in (-1, 1)], 'snow')
    return m

def carved_arch():
    """tunnel ring seen from the inside: every face looks at the axis. Joins its neighbour at z = +-4"""
    m = SM(127); W, hw, N, L = 3.0, 2.2, 8, 4.0
    cont = [(-W, 0), (-W, hw)] + [(-W * math.cos(math.pi * i / N), hw + W * math.sin(math.pi * i / N)) for i in range(1, N)] + [(W, hw), (W, 0)]
    q = len(cont); axis = lambda *p: Vector((0, 1.6, 0)) - Vector((sum(v[0] for v in p) / len(p), sum(v[1] for v in p) / len(p), 0))
    def wall(a, b, z0, z1, col): p = [(*a, z0), (*b, z0), (*b, z1), (*a, z1)]; Q(m, p, col, axis(*p))
    for i, (a, b) in enumerate(zip(cont, cont[1:])):
        for j, (z0, z1) in enumerate(((-L, -1.5), (-1.5, 1.5), (1.5, L))):
            if j == 1 and i in (0, q - 2): continue                                                      # niche wall below
            wall(a, b, z0, z1, 'tufa' if i in (0, q - 2) else ('dtufa', 'tufa')[(i + j) % 2])
    for sx in (-1, 1):
        o = [(-1.0, .7), (-1.0, 1.45), (0, 2.05), (1.0, 1.45), (1.0, .7)]; X = sx * W; B = sx * (W + .75); v = (-sx, 0, 0)
        for p in ([(-1.5, 0), (1.5, 0), (1.0, .7), (-1.0, .7)], [(-1.5, 0), (-1.0, .7), (-1.0, 1.45), (-1.5, hw)], [(1.5, 0), (1.0, .7), (1.0, 1.45), (1.5, hw)], [(-1.5, hw), (-1.0, 1.45), (0, 2.05), (0, hw)], [(1.5, hw), (1.0, 1.45), (0, 2.05), (0, hw)]):
            Q(m, [(X, y, z) for z, y in p], 'tufa', v)
        Q(m, [(B, y, z * .8) for z, y in o], 'lant', v, ao=False)                                         # lamp light on the niche back
        for (z0, y0), (z1, y1) in zip(o, o[1:] + o[:1]):
            p = [(X, y0, z0), (X, y1, z1), (B, y1, z1 * .8), (B, y0, z0 * .8)]; Q(m, p, 'night2', Vector((0, 1.2, 0)) - Vector((0, (y0 + y1) / 2, (z0 + z1) / 2)))
        m.lathe([(.12, .7), (.24, .9)], 'hazard', at=(sx * (W + .38), 0, 0), n=6); m.gem((sx * (W + .38), 1.1, 0), (.12, .26, .12), 'white', ao=False); Q(m, [(sx * (W + .36), .92, -.13), (sx * (W + .36), .92, .13), (sx * (W + .36), 1.42, 0)], 'flame', v, ao=False)
        Q(m, [(X, hw - .02, -L), (X, hw - .02, L), (X - sx * .22, hw + .1, L), (X - sx * .22, hw + .1, -L)], 'dtufa', (-sx * .5, -1, 0)); Q(m, [(X - sx * .22, hw + .1, -L), (X - sx * .22, hw + .1, L), (X - sx * .1, hw + .3, L), (X - sx * .1, hw + .3, -L)], 'cream', (-sx, 1, 0))
        for z in (-3.2, 3.2) :                                                                          # carved suns between the ribs
            m.disc((sx * (W - .015), 1.35, z * .97), .48, .48, 'cream', n=8, yaw=-sx * math.pi / 2); m.disc((sx * (W - .03), 1.35, z * .97), .24, .24, 'roof', n=6, yaw=-sx * math.pi / 2)
    for z in (-2.05, 2.05):                                                                             # two ribs of wedge stones
        for i, (a, b) in enumerate(zip(cont, cont[1:])):
            f = lambda p: (lambda d: (p[0] + d.x, p[1] + d.y))(Vector((-p[0], (hw - p[1]) if p[1] > hw else 0, 0)).normalized() * .38)
            ia, ib = f(a), f(b); c = ('dstone', 'stone')[i % 2]; m_ = axis((*ia, 0), (*ib, 0))
            Q(m, [(*ia, z - .3), (*ib, z - .3), (*ib, z + .3), (*ia, z + .3)], c, m_)
            for s_ in (-1, 1): Q(m, [(*a, z + s_ * .3), (*b, z + s_ * .3), (*ib, z + s_ * .3), (*ia, z + s_ * .3)], c, (0, 0, s_))
    return m

def clay_jar():
    m = SM(128); n = 8; s = len(m.tris)
    m.lathe([(.27, 0), (.42, .16), (.49, .4)], 'clay2', n=n, caps=False, recalc=False)
    P = lambda r, y, o: [(r * math.sin(TAU * (i + .5 + o) / n), y, r * math.cos(TAU * (i + .5 + o) / n)) for i in range(n)]
    a, b = P(.49, .4, 0), P(.45, .66, .5)                                                                  # painted zigzag: a ring of up and down triangles
    for i in range(n):
        j = (i + 1) % n; m.add([a[i], a[j], b[i]], [(0, 1, 2)], 'cream', recalc=False); m.add([b[i], a[j], b[j]], [(0, 1, 2)], 'teal', recalc=False)
    m.lathe([(.45, .66), (.26, .84), (.27, .88), (.36, 1.0)], 'clay2', n=n, caps=False, phase=1.0, recalc=False); m.topdisc(.995, .35, 'dplank', n=n)
    m.paint(s, 'roof', lambda c, q: c.y > .93)
    for sx in (-1, 1): m.tube([(sx * .27, .87, 0), (sx * .5, .84, 0), (sx * .44, .62, 0)], [.05, .055, .05], 'roof', n=3, caps=(False, False))
    return m

def torch_niche():
    m = SM(129); zf, zb = .16, -.1
    o = [(-.46, 0), (-.46, .5), (-.26, .74), (0, .84), (.26, .74), (.46, .5), (.46, 0)]; i_ = [(-.28, .16), (-.28, .46), (-.16, .6), (0, .67), (.16, .6), (.28, .46), (.28, .16)]
    for k in range(6):
        c = ('dstone', 'stone')[k % 2]; a, b, d, e = o[k], o[k + 1], i_[k + 1], i_[k]; mid = Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .35, 0))
        Q(m, [(*a, zf), (*b, zf), (*d, zf), (*e, zf)], c, (0, 0, 1)); Q(m, [(*a, zf), (*b, zf), (*b, -.16), (*a, -.16)], c, mid)
        Q(m, [(*e, zf), (*d, zf), (*d, zb), (*e, zb)], 'dtufa', Vector((0, .4, 0)) - Vector(((e[0] + d[0]) / 2, (e[1] + d[1]) / 2, 0)))
    Q(m, [(*p, zb) for p in i_], 'lant', (0, 0, 1), ao=False)
    m.box((0, .08, .06), (.78, .16, .42), 'stone')
    m.lathe([(.07, .16), (.17, .24)], 'hazard', at=(0, 0, .08), n=6, caps=False, recalc=False); m.topdisc(.238, .168, 'dplank', at=(0, 0, .08), n=6)
    m.gem((0, .37, .1), (.11, .2, .1), 'orange', ao=False); m.gem((0, .33, .16), (.06, .12, .07), 'glow', ao=False)
    return m

def globe_rim():
    """one of 16 wedges, centred on +Z at the arena's own radius: brass lip inside, wood deck, painted plinth outside"""
    m = SM(130); a0 = TAU / 32
    pr = [(8.5, 0, None), (8.5, .7, 'dplank'), (8.42, .8, 'hazard'), (8.5, 1.1, 'glow'), (8.85, 1.1, 'hazard'), (8.95, .96, 'brass'), (9.7, .92, 'plank'), (9.72, .86, 'dplank'), (10.45, .84, 'wood'),
          (10.6, 1.0, 'cream'), (10.95, .95, 'snow'), (11.0, .75, 'cream'), (10.85, .7, 'dplank'), (10.85, .25, 'funnel'), (11.0, .2, 'hazard'), (11.0, 0, 'dplank')]
    P = lambda r, y, s: (r * math.sin(s * a0), y, r * math.cos(s * a0))
    for (r0, y0, _), (r1, y1, c) in zip(pr, pr[1:]):
        Q(m, [P(r0, y0, -1), P(r0, y0, 1), P(r1, y1, 1), P(r1, y1, -1)], c, (0, r1 - r0, y0 - y1) if r1 != r0 or y1 != y0 else (0, 1, 0))
    c = 10.85 * math.cos(a0)
    m.poly([(-.5, 0), (0, -.17), (.5, 0), (0, .17)], 'cream', (0, .475, c + .02)); m.gem((0, .475, c + .03), (.16, .1, .07), 'hazard')
    Q(m, [P(8.49, .2, .7), P(8.49, .2, -.7), P(8.49, .5, -.7), P(8.49, .5, .7)], 'hazard', (0, 0, -1)); m.poly([(-.25, 0), (0, -.1), (.25, 0), (0, .1)], 'funnel', (0, .35, 8.49 * math.cos(a0) - .03), yaw=math.pi)
    for s_ in (-.95, 0): Q(m, [P(8.98, .966, s_), P(9.7, .926, s_), P(9.7, .926, s_ + .05), P(8.98, .966, s_ + .05)], 'dplank', (0, 1, 0), ao=False); Q(m, [P(9.75, .866, s_ + .4), P(10.44, .846, s_ + .4), P(10.44, .846, s_ + .45), P(9.75, .866, s_ + .45)], 'dplank', (0, 1, 0), ao=False)
    return m

KIT = dict(yayla_house=(yayla_house, 'yayla', 480), serender=(serender, 'yayla', 360), stone_bridge=(stone_bridge, 'yayla', 700), terrace_module=(terrace_module, 'teras', 260), bath_house=(bath_house, 'teras', 460),
    ferry_ice=(ferry_ice, 'bogaz', 1400), ice_floe=(ice_floe, 'bogaz', 270), mooring_bollard=(mooring_bollard, 'bogaz', 90), awning_stall=(awning_stall, 'pazar', 320), lantern_string=(lantern_string, 'pazar', 280),
    food_cart=(food_cart, 'pazar', 340), market_wall=(market_wall, 'arena carsi', 400), salt_cone=(salt_cone, 'ayna', 70), flamingo=(flamingo, 'ayna', 260), wood_pier=(wood_pier, 'ayna', 160),
    wagon_passenger=(wagon_passenger, 'bozkir', 420), wagon_cargo=(wagon_cargo, 'bozkir', 700), rail_section=(rail_section, 'bozkir', 110), signal_post=(signal_post, 'bozkir', 150), organ_pipe=(organ_pipe, 'orgu', 80),
    press_gate=(press_gate, 'fabrika', 620), conveyor=(conveyor, 'fabrika', 180), gear=(gear, 'fabrika', 160), buoy=(buoy, 'fener', 170), breakwater_block=(breakwater_block, 'fener', 120),
    stone_door=(stone_door, 'yeralti', 180), carved_arch=(carved_arch, 'yeralti', 340), clay_jar=(clay_jar, 'yeralti', 140), torch_niche=(torch_niche, 'yeralti', 90), globe_rim=(globe_rim, 'arena kure', 56))
for c, v in (('dgrey', '4A5168'), ('metal', '9AA6BA'), ('brass', 'D9A441'), ('wood', 'B5763F'), ('dwood', '6E4128')): C.setdefault(c, lin(v))

def main():
    argv = sys.argv[1:]; prev = argv[0] if argv else None
    only = argv[1].split(',') if len(argv) > 1 else list(KIT)
    os.makedirs(OUT, exist_ok=True)
    man_path = os.path.join(OUT, 'kit.json')
    man = {e['key']: e for e in json.load(open(man_path))} if os.path.exists(man_path) else {}
    done = {}
    for key in only:
        fn, region, budget = KIT[key]
        for k in [k for k in PIV if k[0] == key]: del PIV[k]
        m = fn(); m.bones = ['body' if b == 'root' else b for b in m.bones]
        lo = min(v[1] for t in m.tris for v in t)
        m.tris = [[(x, y - lo, z) for x, y, z in t] for t in m.tris]
        for k in [k for k in PIV if k[0] == key]: x, y, z = PIV[k]; PIV[k] = (x, y - lo, z)
        P, N, Col = shade(m, True)
        if len(m.tris) > budget: print('!! OVER BUDGET', key, len(m.tris), budget)
        assert all(np.isfinite(a).all() for a in (P, N, Col)) and 0 <= Col.min() <= Col.max() <= 1 and abs(P[:, :, 1].min()) < .005
        path = os.path.join(OUT, key + '.glb')
        if len(set(m.bones)) > 1: export_nodes(path, key, m, P, N, Col)
        else: export_static(path, key, P, N, Col)
        names = check(path, key, len(m.tris)) if len(set(m.bones)) > 1 else []
        V = P.reshape(-1, 3)
        man[key] = dict(key=key, height_m=round(float(V[:, 1].max()), 2), radius_m=round(float(np.hypot(V[:, 0], V[:, 2]).max()), 2), tris=len(m.tris), region=region)
        print(key, len(m.tris), np.round(V.min(0), 1), np.round(V.max(0), 1), names)
        done[key] = (m, P, Col)
    json.dump([man[k] for k in KIT if k in man], open(man_path, 'w'), indent=1)
    if not prev: return
    os.makedirs(prev, exist_ok=True); tiles = []
    vw = tuple(float(v) for v in os.environ.get('VIEW', '.55,.38,1').split(','))
    for key, (m, P, Col) in done.items():
        f = os.path.join(prev, f'tile_{key}.png')
        items = [(P, Col, (0, 0, 0))]
        if key in ('ice_floe', 'market_wall'):   # parts of one file, moved closer together (the corner stands behind the straight wall)
            bn = np.array(m.bones); items = [(P[bn == L], Col[bn == L], o) for L, o in ((('floe_a', (.6, 0, 0)), ('floe_b', (0, 0, 0)), ('floe_c', (-.4, 0, 0))) if key == 'ice_floe' else (('wall_straight', (12, 0, 14)), ('wall_corner', (-12, 0, 0))))]
        if key == 'wagon_cargo':   # the four swappable loads side by side instead of on top of each other
            bn = np.array(m.bones); items = [(P[(bn == 'body') | (bn == L)], Col[(bn == 'body') | (bn == L)], (i * 2.6 - 3.9, 0, 0)) for i, L in enumerate(('load_coal', 'load_wood', 'load_gifts', 'load_tank'))]
        render(f, items, (400, 400), samples=12, view=vw, label=f"{key}  {man[key]['tris']} tris  {man[key]['height_m']}m", fill=1.2); tiles.append(f)
    if len(only) == len(KIT): sheet(os.path.join(prev, 'sheet.png'), tiles, 6)
    for key, (m, P, Col) in done.items():
        render(os.path.join(prev, f'px60_{key}.png'), [(P, Col, (0, 0, 0))], (76, 76), samples=24)
    if len(only) == len(KIT): sheet(os.path.join(prev, 'px60.png'), [os.path.join(prev, f'px60_{k}.png') for k in KIT], 15)

if __name__ == '__main__':
    main()
