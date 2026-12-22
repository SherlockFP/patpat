"""PATPAT skin kit: 11 ride / hat models for the next skin round. Reuses the cast.py toolkit (Model, Cycles AO bake, GLB writer, previews).
Run:  /home/user/bpyenv/bin/python scripts/blender/skins.py [preview_dir [key,key]]
Units: 1 = ball radius R. Y up, front +Z. Several named nodes per GLB (one mesh each, one shared material, COLOR_0 RGBA: alpha < 1 only on glass).
Origin: bottom centre of the model; the wrap-around skins (kaplumbaga, baykus) are authored for a ball of radius 1 centred at (0, 1, 0) and keep that origin; kaplumbaga's `shell` node replaces that ball and may turn with it
(= ball bottom). A node whose name is in PIV carries its pivot as node translation (vertices are relative to it)."""
import sys, os, math, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast
from cast import *   # noqa
from mathutils import Vector, Euler

OUT = os.path.join(ROOT, 'assets-src', 'skins')
C.update({k: lin(v) for k, v in dict(
    glass='DDF3FA', teadk='B3240F', tealt='E94F16', enamel='2F6FD6', enameld='234FA0', slipper='D8485E', wool='7A4FB3', woodb='C98A5A', duckyel='FFCB2E',
    beak='FF8A2A', hat='4FC3F7', rust='C4562E', owl='8A6146', owll='E0BC90', amber='FFC107', loco='2B4254', brass='D9A441', bus='FFC02E', gram='7A4526',
    record='1B1B22', scarf2='D8343A', cardi='2E7D5B', turt='A6D86B', shella='4FA84E', shellb='2C6E45', shellrim='E8CB78', teahi='FA7F2A', pinkl='FFB0B8', pinkd='B8345A', duckor='FFB52E', cell='2C5FC4', cell2='4C8AE8', silver='D5DCE6', stone2='3A3F4C').items()})
PIV = {}   # (key, node) -> pivot

class SM(Model):
    def __init__(s, seed=1):
        super().__init__(seed, lod=.99); s.alpha = []; s.a = 1.0
    def add(s, *a, **k):
        n = len(s.tris); super().add(*a, **k); s.alpha += [s.a] * (len(s.tris) - n)
    def xform(s, start, rot=(0, 0, 0), at=(0, 0, 0)):
        R = Euler(rot).to_matrix()
        for i in range(start, len(s.tris)):
            s.tris[i] = [tuple(R @ Vector(p) + Vector(at)) for p in s.tris[i]]
    def grad(s, start, c0, c1, y0, y1):
        for i in range(start, len(s.tris)):
            y = sum(p[1] for p in s.tris[i]) / 3
            t = min(1, max(0, (y - y0) / (y1 - y0))); s.cols[i] = C[c0] * (1 - t) + C[c1] * t
    def topdisc(s, y, r, col, at=(0, 0, 0), n=12, rx=1, rz=1):
        s.add([(r * rx * math.sin(TAU * i / n), y, r * rz * math.cos(TAU * i / n)) for i in range(n)], [range(n)], col, at=at, recalc=False, ao=False)
    def shell(s, outer, inner, col, **k):
        """closed thick lathe: outer profile up, inner profile down (poles added)"""
        pr = [(0, outer[0][1])] + list(outer) + list(inner) + [(0, inner[-1][1])]
        s.lathe(pr, col, **k)

def wheelN(m, name, x, y, z, r, w, hub='mustard', n=10):
    m.bone = name; wheel(m, x, y, z, r, w, hub, n); PIV[(m.key, name)] = (x, y, z)

# ---------------------------------------------------------------------------------------------- 1 tulip tea glass
def sector(n, c):
    """which side of an n-sided lathe a centroid belongs to"""
    return int(math.floor(math.atan2(c.x, c.z) / TAU * n - .5)) % n

def fluff(m, start, at, k=.1):
    """push the vertices of a ball / tube in and out so it reads as chunky wool"""
    o = Vector(at)
    def f(p):
        h = math.sin(p[0] * 37.1 + p[1] * 51.7 + p[2] * 23.3) * k
        return tuple(o + (Vector(p) - o) * (1 + h))
    for i in range(start, len(m.tris)): m.tris[i] = [f(p) for p in m.tris[i]]

def smile(m, y, z, w, d, col='mouth', r=.02, bow=.03):
    """a curved line, thick enough for a phone; bow = how far the ends sit back on a round face"""
    m.tube([(-w, y, z - bow), (-w * .5, y - d, z), (w * .5, y - d, z), (w, y, z - bow)], [r * .7, r, r, r * .7], col, n=3, ao=False)

def football():
    """32 plates of a truncated icosahedron on the unit sphere, a hexagon on top: a turtle shell that rolls any way"""
    g = (1 + 5 ** .5) / 2; V = [Vector(p) for a in (-1, 1) for b in (-g, g) for p in ((0, a, b), (a, b, 0), (b, 0, a))]
    near = lambda a, b: abs((a - b).length - 2) < .01
    F = [(i, j, k) for i in range(12) for j in range(i) for k in range(j) if near(V[i], V[j]) and near(V[j], V[k]) and near(V[i], V[k])]
    rot = sum((V[i] for i in F[0]), Vector()).normalized().rotation_difference(Vector((0, 1, 0)))
    cut = lambda i, j: (rot @ (V[i] * 2 + V[j])).normalized()
    pl = [[cut(i, j) for i in f for j in f if i != j] for f in F] + [[cut(i, j) for j in range(12) if near(V[i], V[j])] for i in range(12)]
    res = []
    for p in pl:                                                     # order the corners counter-clockwise seen from outside
        c = sum(p, Vector()) / len(p); u = (p[0] - c).normalized(); w = c.normalized().cross(u)
        res.append(sorted(p, key=lambda q: math.atan2((q - c).dot(w), (q - c).dot(u))))
    return res

def passenger(m, i, at, yaw):
    """one of six round heads: grandma, baker, penguin, child, skier, yeti. Unshaded so they glow out of the dark cabin"""
    s = len(m.tris); r = .2
    m.ball((0, 0, 0), (r, r * 1.02, r * .95), ('skin', 'skin2', 'navy', 'skin', 'skin2', 'fur')[i], n=7, m=4)
    if i == 2: m.ball((0, -.02, .05), (.165, .16, .16), 'white', n=7, m=3); m.spike((0, -.02, .19), (0, -.05, .32), .06, 'orange')
    if i == 5: m.ball((0, -.03, .06), (.15, .13, .16), 'blue', n=7, m=3)
    for sx in (-1, 1): m.disc((sx * .078, .035, .215), .055, .062, 'white', n=7, yaw=sx * .2); m.disc((sx * .072, .03, .225), .03, .037, 'black', n=5, yaw=sx * .2)
    if i != 2: m.poly([(-.075, 0), (0, -.075), (.075, 0)], 'mouth', (0, -.065, .205))
    if i == 0: m.lathe([(.215, .02), (.2, .14), (0, .25)], 'scarf2', at=(0, 0, -.03), n=8, rot=(-.25, 0, 0), caps=False)
    if i == 1: m.lathe([(.17, .1), (.24, .2), (0, .28)], 'white', n=7, caps=False)
    if i == 3: m.lathe([(.215, .07), (.17, .19), (0, .25)], 'teal', n=8, caps=False); m.gem((0, .26, 0), .06, 'cream')
    if i == 4: m.lathe([(.215, .07), (.17, .19), (0, .25)], 'purple', n=8, caps=False); m.box((0, .1, .16), (.32, .08, .1), 'cyan')
    if i == 5:
        for sx in (-1, 1): m.spike((sx * .14, .1, 0), (sx * .27, .25, .02), .07, 'antler')
    m.xform(s, (0, yaw, 0), at)
    for t in range(s, len(m.tris)): m.flags[t] = False

def cay_bardagi():
    m = SM(1); m.key = 'cay_bardagi'; n = 16
    m.bone = 'saucer'; s = len(m.tris)
    m.lathe([(0, 0), (.5, 0), (.84, .06), (1.14, .22), (1.15, .3), (1.05, .27), (.78, .15), (0, .13)], 'white', n=n)
    m.paint(s, 'red', lambda c, q: c.y > .24 or (.6 < math.hypot(c.x, c.z) and q.y > .3 and sector(n, c) % 2 == 0))   # red lip, red wedges
    for at, r in (((.86, .32, .34), .4), ((.98, .33, -.1), -.35), ((.9, .57, .13), .9)): m.rbox(at, (.27, .25, .27), 'white', b=.05, rot=(0, r, 0))
    out = [(.42, .15), (.55, .27), (.72, .52), (.76, .8), (.64, 1.13), (.6, 1.32), (.68, 1.6), (.8, 1.9)]
    inn = [(.73, 1.9), (.61, 1.6), (.53, 1.32), (.57, 1.13), (.67, .8), (.62, .52), (.45, .34)]
    m.bone = 'glass'; m.a = .35; s = len(m.tris)
    m.shell(out, inn, 'glass', n=n)
    for i in range(s, len(m.tris)):     # the lower glass carries the tea colour itself, so it reads as tea with or without blending
        c = sum((Vector(p) for p in m.tris[i]), Vector()) / 3
        if c.y < 1.32:
            t = max(0, c.y - .15) / 1.17; m.cols[i] = C['teadk'] * (1 - t) + C['tealt'] * t
        elif c.y < 1.6: m.cols[i] = C['teahi'] if math.hypot(c.x, c.z) > .58 else C['tealt']
        elif c.y > 1.89: m.cols[i] = C['white']; m.alpha[i] = 1
    m.a = .85                           # window shine down the left side
    for a, w, rng_ in ((-.72, .075, range(1, 7)), (-.52, .035, range(2, 4))):
        for i in rng_:
            (r0, y0), (r1, y1) = out[i], out[i + 1]
            m.add([((r + .012) * math.sin(b), y, (r + .012) * math.cos(b)) for r, y, b in ((r0, y0, a - w), (r0, y0, a + w), (r1, y1, a + w), (r1, y1, a - w))], [(0, 1, 2, 3)], 'white', recalc=False, ao=False)
    m.a = 1; m.bone = 'tea'; s = len(m.tris)
    m.lathe([(0, .36)] + [(r - .03, y) for r, y in inn[::-1][:5]] + [(.57, 1.55), (0, 1.55)], 'tealt', n=n, ao=False); m.grad(s, 'teadk', 'tealt', .3, 1.4); m.paint(s, 'teahi', lambda c, q: q.y > .9 and c.y > 1.5)
    m.bone = 'face'                     # own node: the game can hide it when the snowball draws its own face
    for sx in (-1, 1):
        a = sx * .3; p = lambda r, da, y: (r * math.sin(a + da), y, r * math.cos(a + da))
        m.disc(p(.785, 0, .9), .085, .115, 'black', n=10, yaw=a); m.disc(p(.8, .035, .945), .032, .036, 'white', n=5, yaw=a)
        m.disc(p(.785, sx * .22, .74), .075, .05, 'pink', n=7, yaw=a * 1.7)
    smile(m, .78, .795, .1, .075, 'black', .026, .015)
    m.bone = 'spoon'
    m.tube([(.12, .72, -.1), (.3, 1.4, -.22), (.52, 2.12, -.36)], [.05, .05, .065], 'silver', n=5)
    m.ball((.12, .66, -.1), (.13, .06, .19), 'silver', n=6, m=3); m.ball((.53, 2.16, -.365), (.11, .13, .08), 'silver', n=7, m=4)
    PIV[(m.key, 'spoon')] = (.5, 1.9, -.36)
    return m

# ---------------------------------------------------------------------------------------------- 2 stacked teapots
def daisy(m, a, y, R, r=1.0, pitch=0):
    """flower decal on a lathe wall at angle a: white petals, yellow heart"""
    ux, uz = math.cos(a), -math.sin(a); o = Vector((R * math.sin(a), y, R * math.cos(a)))
    for k in range(6):
        t = TAU * k / 6
        m.disc(o + Vector((ux, 0, uz)) * math.cos(t) * .135 * r + Vector((0, math.sin(t) * .135 * r, 0)), .078 * r, .078 * r, 'white', n=6, yaw=a, pitch=pitch)
    m.disc(o + Vector((math.sin(a), 0, math.cos(a))) * .015, .08 * r, .08 * r, 'mustard', n=7, yaw=a, pitch=pitch)

def pot(m, y0, R, h, name, spout=True):
    s = len(m.tris)
    pr = [(0, y0), (R * .78, y0), (R * .96, y0 + h * .14), (R, y0 + h * .5), (R * .92, y0 + h * .85), (R * .66, y0 + h)]
    m.lathe(pr, 'enamel', n=14); m.grad(s, 'enameld', 'enamel', y0, y0 + h * .6)
    m.ring((0, y0 + h * .13, 0), R * .88, R * .88, R * .055, 'white', n=14, m=3)
    m.ring((0, y0 + h * .985, 0), R * .64, R * .64, R * .07, 'white', n=14, m=4)
    for a in (.5, 2.6, 4.4):   # enamel chips at the rim
        m.gem((R * .69 * math.sin(a), y0 + h * .99, R * .69 * math.cos(a)), R * .06, 'black')
    if spout:
        m.tube([(0, y0 + h * .2, R * .85), (0, y0 + h * .5, R * 1.3), (0, y0 + h * .88, R * 1.5)], [R * .24, R * .16, R * .11], 'enamel', n=6)
        m.tube([(0, y0 + h * .86, R * 1.46), (0, y0 + h * .95, R * 1.56)], [R * .14, R * .15], 'white', n=6)
    m.tube([(0, y0 + h * .88, -R * .8), (0, y0 + h * 1.06, -R * 1.25), (0, y0 + h * .55, -R * 1.35), (0, y0 + h * .2, -R * .95)], [R * .1] * 4, 'navy', n=5)
    for a in (-.78, .78, 2.1, -2.1): daisy(m, a, y0 + h * .52, R * 1.01, R * (1.5 if R > .8 else 1.35))

def caydanlik():
    m = SM(2); m.key = 'caydanlik'
    m.bone = 'base'; pot(m, 0, 1.0, 1.15, 'base')
    m.bone = 'top'; pot(m, 1.15, .6, .82, 'top'); PIV[(m.key, 'top')] = (0, 1.15, 0)
    m.bone = 'lid'
    m.lathe([(0, 1.97), (.5, 1.97), (.5, 2.04), (.34, 2.22), (.0, 2.27)], 'enameld', n=14); m.ball((0, 2.33, 0), .12, 'mustard', n=8, m=4)
    PIV[(m.key, 'lid')] = (0, 1.97, 0)
    return m

# ---------------------------------------------------------------------------------------------- 3 slipper
def terlik():
    """a sleepy bunny slipper with a pompon; the paw print sits under the sole because the sole faces outward in the game"""
    m = SM(3); m.key = 'terlik'
    half = [(0, .8), (.24, .76), (.39, .58), (.43, .34), (.38, .06), (.32, -.22), (.32, -.5), (.21, -.7), (0, -.77)]
    out = half + [(-x, z) for x, z in half[-2:0:-1]]; q = len(out)
    def slab(rings, col, top, bottom):
        v = [(x * k, y, z * k) for y, k in rings for x, z in out]
        fs = [(r * q + i, r * q + (i + 1) % q, r * q + q + (i + 1) % q, r * q + q + i) for r in range(len(rings) - 1) for i in range(q)]
        m.add(v, [f for f in fs] + ([list(range(q))[::-1]] if bottom else []) + ([[(len(rings) - 1) * q + i for i in range(q)]] if top else []), col, recalc=False)
    m.bone = 'sole'; s = len(m.tris)
    slab([(.03, .9), (.11, 1.0), (.2, 1.05)], 'woodb', False, True)
    m.paint(s, 'dbrown', lambda c, n: c.y < .11 and n.y > -.9 and int((c.z + 9) * 6.2) % 2)          # tread notches
    slab([(.19, 1.05), (.3, 1.03)], 'cream', True, False)
    down = lambda x, z, rx, rz, n, c: m.poly([(rx * math.cos(TAU * (i + .5) / n), rz * math.sin(TAU * (i + .5) / n)) for i in range(n)], c, (x, .024, z), pitch=math.pi / 2)
    down(0, .22, .2, .17, 8, 'cream')
    for x, z in ((-.24, .42), (-.09, .55), (.09, .55), (.24, .42)): down(x, z, .075, .085, 6, 'cream')
    for z in (-.3, -.44, -.58): down(0, z, .28, .05, 4, 'dbrown')
    for i in (2, 3, 4, 5, 10, 11, 12, 13):                                                            # stitches on the welt
        (x0, z0), (x1, z1) = out[i], out[(i + 1) % q]; a = Vector((x0, 0, z0)) * 1.055; b = Vector((x1, 0, z1)) * 1.055
        p0, p1 = a.lerp(b, .22), a.lerp(b, .78)
        m.add([(p0.x, .225, p0.z), (p1.x, .225, p1.z), (p1.x, .262, p1.z), (p0.x, .262, p0.z)], [(0, 1, 2, 3)], 'slipper', recalc=False, ao=False)
    m.bone = 'strap'; k = 8
    arc = lambda z, w, h, y0=.28: [(w * math.cos(math.pi * i / k), y0 + h * math.sin(math.pi * i / k) ** .8, z) for i in range(k + 1)]
    st = [arc(-.12, .4, .42), arc(.1, .45, .52), arc(.36, .45, .5), arc(.6, .36, .37), arc(.76, .19, .18)]
    v = [p for r in st for p in r] + [(0, .32, .83)]; w = k + 1
    m.add(v, [(r * w + i, r * w + i + 1, r * w + w + i + 1, r * w + w + i) for r in range(4) for i in range(k)] + [(4 * w + i, 4 * w + i + 1, 5 * w) for i in range(k)], 'slipper')
    a, b = arc(-.12, .4, .42), arc(.1, .33, .33)
    m.add(a + b, [(i, w + i, w + i + 1, i + 1) for i in range(k)] + [[w + i for i in range(w)][::-1]], 'mouth', recalc=False)
    s = len(m.tris); m.tube([(.44, .3, -.12), (.42, .52, -.13), (.24, .7, -.14), (0, .76, -.15), (-.24, .7, -.14), (-.42, .52, -.13), (-.44, .3, -.12)], [.11, .125, .13, .135, .13, .125, .11], 'cream', n=4); fluff(m, s, (0, .4, -.12), .05)
    for sx in (-1, 1):                                                                                # one ear up, one ear flopped: it just woke up
        e = [Vector(q) for q in (((.17, .7, .1), (.24, 1.02, .06), (.2, 1.3, -.02)) if sx > 0 else ((-.17, .7, .1), (-.36, .98, .1), (-.62, .86, .16)))]
        m.tube(e, [.1, .15, .05], 'slipper', n=5, flat=.55)
        d = (e[1] - e[0]).normalized(); u = Vector((d.y, -d.x, 0)).normalized(); f = Vector((0, 0, .085))
        m.add([tuple(q + f) for q in (e[0].lerp(e[1], .35) - u * .05, e[0].lerp(e[1], .35) + u * .05, e[1] + u * .085, e[1].lerp(e[2], .7) + u * .02, e[1].lerp(e[2], .7) - u * .02, e[1] - u * .085)], [(0, 1, 2, 3, 4, 5)], 'pinkl', recalc=False, ao=False)
        m.tube([(sx * .1, .63, .7), (sx * .18, .585, .73), (sx * .27, .6, .67)], [.02, .034, .02], 'black', n=3, ao=False)   # closed eyes
        m.disc((sx * .31, .47, .65), .065, .05, 'pinkl', n=6, yaw=sx * .8, pitch=-.3)
    m.ball((0, .45, .8), (.17, .12, .09), 'cream', n=7, m=3); m.gem((0, .51, .87), (.075, .055, .05), 'pinkd')
    s = len(m.tris); m.ball((0, .88, .3), .2, 'cream', n=7, m=5); fluff(m, s, (0, .88, .3), .13)
    return m

# ---------------------------------------------------------------------------------------------- 4 nesting doll
def ic_ice():
    m = SM(4); m.key = 'ic_ice'
    Y = .9
    m.bone = 'bottom'; s = len(m.tris)
    m.lathe([(0, 0), (.58, 0), (.78, .2), (.85, .5), (.8, .8), (.8, Y), (0, Y)], 'cardi', n=12)
    m.paint(s, 'scarf2', lambda c, n: c.y < .2 and n.y > -.8); m.paint(s, 'mustard', lambda c, n: c.y > .82 and n.y < .5)   # gold band where the doll opens
    m.ball((0, .47, .66), (.45, .34, .27), 'cream', n=10, m=4)                       # painted flower panel
    for k in range(6):
        t = TAU * (k + .5) / 6; m.disc((.135 * math.cos(t), .53 + .135 * math.sin(t), .95 - .02 * abs(math.sin(t))), .085, .085, ('scarf2', 'coral')[k % 2], n=6)
    m.disc((0, .53, .965), .075, .075, 'mustard', n=7)
    for sx in (-1, 1):
        m.poly([(0, 0), (.13, -.03), (.25, .07), (.1, .08)] if sx > 0 else [(0, 0), (-.1, .08), (-.25, .07), (-.13, -.03)], 'green', (sx * .03, .29, .915), yaw=sx * .15, pitch=.15)
    for a, k in ((1.35, 1), (-1.35, 1), (math.pi, 1.9)):                                     # flowers on the cardigan, the big one on her back
        m.disc((.85 * math.sin(a), .52, .85 * math.cos(a)), .11 * k, .11 * k, 'cream', n=6, yaw=a); m.disc((.865 * math.sin(a), .52, .865 * math.cos(a)), .05 * k, .05 * k, 'mustard', n=5, yaw=a)
    m.bone = 'top'; s = len(m.tris); PIV[(m.key, 'top')] = (0, Y, 0)
    m.lathe([(0, Y), (.8, Y), (.77, 1.02), (.54, 1.26), (0, 1.3)], 'scarf2', n=12)     # shawl over round shoulders
    m.paint(s, 'cardi', lambda c, n: c.y < 1.02 and n.y > -.5 and c.z > .1)
    m.ball((0, 1.53, -.03), (.6, .55, .56), 'scarf2', n=10, m=5)                      # headscarf
    m.ball((0, 1.48, .25), (.44, .42, .38), 'skin', n=10, m=4, ao=False)
    m.ring((0, 1.49, .4), .42, .415, .075, 'white', n=10, m=3, rot=(math.pi / 2, 0, 0))   # its border frames the face
    m.ball((0, 1.06, .68), (.12, .11, .1), 'red', n=5, m=3)                            # knot and two tails under the chin
    for sx in (-1, 1):
        m.tube([(sx * .06, 1.07, .68), (sx * .34, 1.0, .76)], [.05, .15], 'red', n=4, flat=.4)
        m.ball((sx * .15, 1.77, .5), (.18, .1, .1), 'white', n=6, m=3, rot=(0, 0, sx * -.35))   # parted white hair
        m.disc((sx * .175, 1.5, .628), .155, .155, 'mustard', n=10); m.disc((sx * .175, 1.5, .64), .12, .12, 'white', n=9)
        m.disc((sx * .165, 1.49, .652), .068, .08, 'black', n=7); m.disc((sx * .165 + .025, 1.525, .662), .026, .028, 'white', n=4)
        m.disc((sx * .3, 1.33, .57), .08, .055, 'pink', n=6, yaw=sx * .5)
    smile(m, 1.33, .62, .11, .06, 'mouth', .022, .02)
    m.gem((0, 1.41, .62), (.05, .045, .06), 'skin2')
    for a, e in ((-.75, .95), (.75, .95), (0, 1.15), (-1.7, .35), (1.7, .35), (2.6, .7), (-2.6, .7), (3.14, .15)):
        d = Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)))
        m.disc((d.x * .6, 1.53 + d.y * .55, -.03 + d.z * .565), .07, .07, 'white', n=5, yaw=a, pitch=-e)
    return m

# ---------------------------------------------------------------------------------------------- 5 bath duck
def ordek():
    m = SM(5); m.key = 'ordek'
    m.bone = 'body'; s = len(m.tris)
    m.ball((0, .5, 0), (.78, .55, .9), 'duckyel', n=12, m=6)
    m.ball((0, .98, -.78), (.2, .2, .32), 'duckyel', n=8, m=4, rot=(.7, 0, 0))
    m.grad(s, 'duckor', 'duckyel', .05, .55)
    for sx in (-1, 1):
        m.ball((sx * .64, .62, -.05), (.14, .28, .44), 'duckyel', n=8, m=4, rot=(.0, 0, sx * -.3))
    m.bone = 'head'; PIV[(m.key, 'head')] = (0, 1.0, .25)
    m.ball((0, 1.1, .3), (.52, .48, .5), 'duckyel', n=12, m=6)
    m.ball((0, .98, .86), (.3, .11, .28), 'beak', n=8, m=4); m.ball((0, .9, .8), (.26, .06, .22), 'coral', n=8, m=3)
    for sx in (-1, 1):
        m.disc((sx * .24, 1.17, .775), .09, .11, 'black', n=8, yaw=sx * .3, pitch=-.1); m.disc((sx * .26, 1.215, .79), .034, .036, 'white', n=5, yaw=sx * .3, pitch=-.1)
        m.ball((sx * .36, .99, .67), (.1, .065, .05), 'coral', n=6, m=3)
    s = len(m.tris)
    m.lathe([(.5, 1.33), (.53, 1.46), (.47, 1.62), (.25, 1.8), (0, 1.85)], 'hat', n=12, at=(0, 0, .3))
    m.paint(s, 'white', lambda c, n: 1.44 < c.y < 1.63 and (c - Vector((0, 0, .3))).length > .4 and math.floor(math.atan2(c.x, c.z - .3) / TAU * 24) % 2)   # knitted zigzag
    m.ring((0, 1.4, .3), .53, .52, .08, 'white', n=12, m=4)
    s = len(m.tris); m.ball((0, 1.93, .3), .19, 'white', n=9, m=5); fluff(m, s, (0, 1.93, .3), .1)
    m.bone = 'glasses'; PIV[(m.key, 'glasses')] = (0, 1.17, .76)
    for sx in (-1, 1):
        m.ball((sx * .22, 1.18, .81), (.2, .15, .07), 'black', n=9, m=4); m.disc((sx * .17, 1.22, .885), .07, .04, 'white', n=4, ao=False)
        m.tube([(sx * .4, 1.19, .78), (sx * .5, 1.17, .55)], [.035, .035], 'black', n=4)
    m.tube([(-.1, 1.2, .8), (.1, 1.2, .8)], [.035, .035], 'black', n=4)
    return m

# ---------------------------------------------------------------------------------------------- 6 rover
def kesif_araci():
    m = SM(6); m.key = 'kesif_araci'
    m.bone = 'body'
    m.rbox((0, .5, 0), (.84, .34, 1.2), 'cream', b=.12)
    m.rbox((0, .44, 0), (.9, .12, 1.26), 'coral', b=.05)
    m.rbox((0, .3, 0), (.62, .16, 1.0), 'dgrey', b=.05)
    m.rbox((0, .5, .62), (.42, .16, .06), 'dgrey', b=.03)
    for sx in (-1, 1):
        for z in (-.5, 0, .5): wheel(m, sx * .56, .21, z, .21, .22, hub='mustard', n=9)
        m.rbox((sx * .45, .3, 0), (.08, .1, 1.1), 'metal', b=.03)
        m.disc((sx * .13, .5, .655), .055, .055, 'glow', n=6)
        m.tube([(sx * .36, .62, -.22), (sx * .56, .76, -.22)], [.065, .065], 'metal', n=5)      # solar wing: frame, 6 cells
        s = len(m.tris)
        m.box((0, 0, 0), (.86, .08, .82), 'silver')
        for i in range(2):
            for j in range(3): m.add([(-.4 + i * .41, .045, -.38 + j * .26), (-.4 + i * .41, .045, -.14 + j * .26), (-.01 + i * .41, .045, -.14 + j * .26), (-.01 + i * .41, .045, -.38 + j * .26)], [(0, 1, 2, 3)], ('cell', 'cell2')[(i + j) % 2], recalc=False, ao=False)
        m.xform(s, (.12, 0, sx * .3), (sx * .92, .87, -.22))
    m.tube([(-.26, .64, -.44), (-.26, 1.06, -.5)], [.03, .025], 'metal', n=4); m.ball((-.26, 1.1, -.5), .07, 'coral', n=6, m=3)
    m.lathe([(0, 0), (.13, .02), (.22, .12), (.0, .05)], 'white', at=(.24, .74, -.42), n=8, rot=(.5, 0, -.3))   # dish
    m.bone = 'neck'; PIV[(m.key, 'neck')] = (0, .6, .36)
    m.tube([(0, .6, .3), (0, .98, .32)], [.13, .1], 'metal', n=7)
    m.ring((0, .68, .3), .13, .13, .035, 'coral', n=7, m=3)
    m.rbox((0, 1.18, .36), (.52, .42, .44), 'mustard', b=.11)
    m.rbox((0, 1.38, .5), (.5, .08, .34), 'coral', b=.03, rot=(.16, 0, 0))                   # eyelid
    m.lathe([(.23, 0), (.23, .07)], 'dgrey', at=(0, 1.16, .57), n=12, rot=(math.pi / 2, 0, 0)); m.ball((0, 1.16, .64), (.2, .2, .07), 'white', n=12, m=4)
    m.disc((0, 1.155, .705), .125, .135, 'blue', n=9); m.disc((0, 1.155, .712), .075, .085, 'black', n=8); m.disc((.045, 1.205, .72), .04, .04, 'white', n=5)
    for sx in (-1, 1): m.lathe([(.09, 0), (.07, .07)], 'dgrey', at=(sx * .25, 1.18, .34), n=6, rot=(0, 0, sx * -math.pi / 2))
    return m

# ---------------------------------------------------------------------------------------------- 7 turtle (wraps a ball of radius 1 at y=1)
def kaplumbaga():
    m = SM(7); m.key = 'kaplumbaga'
    m.bone = 'shell'; PIV[(m.key, 'shell')] = (0, 1, 0); up = Vector((0, 1, 0))   # may turn with the ball: it is a full sphere of plates
    for p in football():
        k = len(p); c = sum(p, Vector()) / k; o = [q + up for q in p]; i = [(c.lerp(q, .74)).normalized() * 1.055 + up for q in p]
        m.add([tuple(q) for q in o + i], [(j, (j + 1) % k, k + (j + 1) % k, k + j) for j in range(k)], 'shellrim', recalc=False)
        m.add([tuple(q) for q in i], [range(k)], 'shella' if k == 6 else 'shellb', recalc=False)
    m.bone = 'rim'; n = 16; v = []                                    # upright skirt of small plates; hides the seam between shell and legs
    for r, y in ((.99, .98), (1.15, .86), (.98, .8)): v += [(r * math.sin(TAU * j / n) * (1.0 if j % 2 else .955 if r > 1.1 else 1), y, r * math.cos(TAU * j / n) * (1.0 if j % 2 else .955 if r > 1.1 else 1)) for j in range(n)]
    m.add(v, [(a * n + j, a * n + n + j, a * n + n + (j + 1) % n, a * n + (j + 1) % n) for a in (0, 1) for j in range(n)], 'shellrim', recalc=False)
    m.bone = 'head'; PIV[(m.key, 'head')] = (0, 1, .85)
    m.tube([(0, .72, .8), (0, .98, 1.36)], [.24, .24], 'turt', n=6, caps=(False, False))
    m.ball((0, 1.14, 1.5), (.43, .37, .41), 'turt', n=10, m=5)
    for sx in (-1, 1):
        m.disc((sx * .2, 1.24, 1.875), .115, .145, 'white', n=9, yaw=sx * .3, pitch=-.25); m.disc((sx * .19, 1.235, 1.895), .078, .105, 'black', n=8, yaw=sx * .3, pitch=-.25); m.disc((sx * .19 + .025, 1.28, 1.9), .032, .036, 'white', n=5, yaw=sx * .3, pitch=-.25)
        m.disc((sx * .3, 1.06, 1.82), .075, .05, 'coral', n=6, yaw=sx * .7, pitch=.15)
    smile(m, 1.07, 1.915, .14, .075, 'mouth', .026, .05)
    for nm, sx, sz in (('footFL', 1, 1), ('footFR', -1, 1), ('footBL', 1, -1), ('footBR', -1, -1)):
        m.bone = nm; PIV[(m.key, nm)] = (sx * .55, .7, sz * .55)
        m.tube([(sx * .5, .66, sz * .5), (sx * .74, .2, sz * .76)], [.26, .24], 'turt', n=6, caps=(False, False))
        m.lathe([(.3, 0), (.31, .13), (0, .32)], 'turt', at=(sx * .77, .0, sz * .8), n=6, sz=1.12)
        for dx in (-.15, 0, .15): m.gem((sx * .77 + dx, .08, sz * .8 + .29 - abs(dx) * .4), (.06, .07, .07), 'cream')
    m.bone = 'tail'; PIV[(m.key, 'tail')] = (0, .85, -.9)
    m.spike((0, .7, -.9), (0, .62, -1.42), .17, 'turt', n=5)
    return m

# ---------------------------------------------------------------------------------------------- 8 owl (wraps a ball of radius 1 at y=1)
def baykus():
    m = SM(8); m.key = 'baykus'
    m.bone = 'face'
    for col, dz, k in (('dbrown', .86, 1.0), ('owll', .9, .87)):                                     # two round discs make the heart-shaped owl face
        for sx in (-1, 1): m.ball((sx * .36, 1.17, dz), (.5 * k, .5 * k, .24), col, n=12, m=4)
    for sx in (-1, 1):
        m.lathe([(.34, 0), (.3, .07)], 'cream', at=(sx * .36, 1.18, 1.08), n=12, rot=(math.pi / 2, 0, 0))
        m.ball((sx * .36, 1.18, 1.13), (.26, .26, .09), 'amber', n=12, m=3)
        m.disc((sx * .34, 1.18, 1.222), .15, .16, 'black', n=10); m.disc((sx * .34 + .05, 1.245, 1.232), .052, .056, 'white', n=6)
        m.tube([(sx * .08, 1.46, 1.12), (sx * .36, 1.58, 1.1), (sx * .7, 1.5, .98)], [.04, .1, .04], 'cream', n=4)      # big feather brows
    m.tube([(0, 1.12, 1.1), (0, 1.0, 1.3), (0, .82, 1.27)], [.1, .1, 0], 'orange', n=5)
    # chest: rows of scallop feathers lying on the ball
    m.ball((0, .66, .33), (.74, .66, .74), 'owll', n=12, m=5)
    for row, (e, k) in enumerate(((-.2, 5), (-.42, 6), (-.64, 5), (-.86, 4))):
        for i in range(k):
            a = (i - (k - 1) / 2) * .26 / math.cos(e) * .82; R = 1.105 + row * .004
            u = Vector((math.cos(a), 0, -math.sin(a))); d = Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))); w = d.cross(u)
            p = [Vector((0, 1, 0)) + d * R * (.985 if y > 0 else 1.015) + u * x + w * y for x, y in ((-.115, .1), (-.1, -.05), (0, -.15), (.1, -.05), (.115, .1))]
            m.add([tuple(q) for q in p], [range(5)], ('owl', 'cream')[row % 2], recalc=False, ao=False)
    for sx in (-1, 1):                                                                              # feet planted on the ground
        m.ball((sx * .36, .16, .76), (.2, .15, .2), 'owll', n=7, m=3)
        for dx in (-.14, 0, .14): m.tube([(sx * .36 + dx * .5, .1, .82), (sx * .36 + dx * 1.25, .055, 1.08 - abs(dx) * .4)], [.075, .06], 'orange', n=5, caps=(False, True))
    m.bone = 'tufts'
    for sx in (-1, 1):
        m.tube([(sx * .46, 1.6, .82), (sx * .66, 1.9, .8), (sx * .82, 2.12, .72)], [.22, .17, 0], 'owl', n=5)
        m.spike((sx * .47, 1.66, .93), (sx * .7, 1.98, .88), .1, 'owll', n=4)
    for nm, sx in (('wingL', 1), ('wingR', -1)):
        m.bone = nm; PIV[(m.key, nm)] = (sx * .95, 1.5, .25)
        m.ball((sx * .98, 1.12, .2), (.17, .48, .5), 'owl', n=9, m=5, rot=(0, 0, sx * .12))
        for k, (z, y, l) in enumerate(((.5, 1.0, .5), (.26, .92, .56), (.0, .92, .56), (-.24, .98, .5))):                    # flight feathers, longest in the middle
            m.ball((sx * (1.03 + .02 * (k % 2)), y - l * .45, z), (.07, l * .5, .15), ('owll', 'owl')[k % 2], n=6, m=3, rot=(-.12, 0, sx * .06))
    m.bone = 'lantern'; PIV[(m.key, 'lantern')] = (.4, .66, .98)
    at = (.0, .0, 1.36)
    m.lathe([(.2, .14), (.2, .22), (.14, .25)], 'brass', at=at, n=6); m.lathe([(.14, .24), (.17, .36), (.13, .48)], 'glow', at=at, n=6, ao=False)
    m.lathe([(.21, .47), (.19, .53), (.06, .63)], 'brass', at=at, n=6)
    for a in range(3): m.tube([(.17 * math.sin(TAU * a / 3), .22, 1.36 + .17 * math.cos(TAU * a / 3)), (.17 * math.sin(TAU * a / 3), .5, 1.36 + .17 * math.cos(TAU * a / 3))], [.025, .025], 'dbrown', n=3, caps=(False, False))
    m.ring((0, .68, 1.36), .075, .075, .025, 'dbrown', n=7, m=3, rot=(math.pi / 2, 0, 0))
    return m

# ---------------------------------------------------------------------------------------------- 9 engine + wagon
def lokomotif():
    m = SM(9); m.key = 'lokomotif'
    m.bone = 'body'
    m.rbox((0, .5, .05), (.95, .2, 1.7), 'dgrey', b=.07)
    m.lathe([(.4, -.12), (.4, .85)], 'loco', at=(0, .98, .0), n=12, rot=(math.pi / 2, 0, 0), sx=1)
    m.lathe([(.45, .78), (.45, .98)], 'scarf2', at=(0, .98, .0), n=12, rot=(math.pi / 2, 0, 0))
    m.lathe([(.36, 0), (.3, .06)], 'cream', at=(0, .98, .98), n=12, rot=(math.pi / 2, 0, 0))
    m.ring((0, .98, 1.04), .2, .2, .04, 'brass', n=10, m=3, rot=(math.pi / 2, 0, 0)); m.ball((0, .98, 1.04), (.18, .18, .1), 'glow', n=9, m=4, ao=False)
    for z in (.12, .55): m.ring((0, .98, z), .42, .42, .045, 'brass', n=12, m=3, rot=(math.pi / 2, 0, 0))
    m.lathe([(.15, 1.3), (.13, 1.5), (.3, 1.76)], 'black', at=(0, 0, .62), n=8); m.ring((0, 1.76, .62), .3, .3, .05, 'brass', n=8, m=3)
    m.ball((0, 1.4, .22), (.19, .17, .19), 'brass', n=9, m=4); m.ball((0, 1.54, .22), .06, 'brass', n=6, m=3)
    m.rbox((0, 1.0, -.55), (.98, 1.0, .8), 'scarf2', b=.1); m.rbox((0, 1.58, -.55), (1.12, .12, .98), 'loco', b=.05); m.rbox((0, 1.66, -.55), (.86, .08, .74), 'white', b=.03)
    for sx in (-1, 1):
        m.plate((sx * .5, 1.1, -.55), .56, .5, 'cream', side=sx); m.plate((sx * .51, 1.1, -.55), .42, .36, 'pane', side=sx, ao=False); m.plate((sx * .5, .72, -.55), .6, .08, 'brass', side=sx)
        m.plate((sx * .3, 1.3, -.14), .22, .24, 'pane', ao=False)
        # cow-catcher moustache
        m.tube([(0, .4, .98), (sx * .36, .27, 1.02), (sx * .68, .34, .9), (sx * .8, .56, .76)], [.12, .13, .09, 0], 'brass', n=5)
    m.rbox((0, .5, .88), (.5, .22, .28), 'dgrey', b=.07)
    for i, (x, z) in enumerate(((-.5, -.42), (-.5, .32), (.5, -.42), (.5, .32))):
        wheelN(m, f'wheel{i}', x, .3, z, .3, .16, hub='brass', n=10)
        m.tube([(x, .3, z), (x + (.1 if x > 0 else -.1), .3, z)], [.14, 0], 'brass', n=6, caps=(False, False))
    m.bone = 'rod'
    for sx in (-1, 1): m.rbox((sx * .66, .3, -.05), (.06, .09, .74), 'silver', b=.025)
    m.bone = 'wagon'; PIV[(m.key, 'wagon')] = (0, .42, -1.0)
    m.tube([(0, .42, -.85), (0, .42, -1.12)], [.06, .06], 'metal', n=5)
    m.rbox((0, .5, -1.75), (.95, .2, 1.3), 'dgrey', b=.07)
    m.rbox((0, .88, -1.75), (.98, .56, 1.2), 'scarf2', b=.12); m.rbox((0, 1.12, -1.75), (.78, .12, 1.0), 'loco', b=.05)
    for sx in (-1, 1): m.plate((sx * .495, .92, -1.75), .92, .08, 'brass', side=sx)
    for dx, dz, r in ((-.2, -.15, .24), (.18, .12, .26), (-.1, .28, .22), (.2, -.3, .22), (0, -.08, .28)): m.ball((dx, 1.24, -1.75 + dz), (r, r * .9, r), 'black', n=6, m=3)
    for sx in (-1, 1):
        for z in (-1.4, -2.1): wheel(m, sx * .52, .26, z, .26, .15, hub='brass', n=8)
    return m

# ---------------------------------------------------------------------------------------------- 10 minibus
def dolmus():
    m = SM(10); m.key = 'dolmus'
    m.bone = 'body'
    m.rbox((0, .62, 0), (1.36, .66, 2.16), 'bus', b=.2)
    m.rbox((0, .86, 0), (1.41, .13, 2.21), 'white', b=.05); m.rbox((0, .36, 0), (1.38, .14, 2.18), 'coral', b=.05)
    m.rbox((0, 1.53, 0), (1.38, .2, 2.18), 'bus', b=.09); m.rbox((0, 1.64, 0), (1.16, .08, 1.9), 'white', b=.03)
    m.add([(-.6, .957, -.98), (-.6, .957, .98), (.6, .957, .98), (.6, .957, -.98)], [(0, 1, 2, 3)], 'tan', recalc=False)
    for sx in (-1, 1):
        for z in (-1.0, -.34, .34, 1.0): m.box((sx * .61, 1.18, z), (.1, .5, .12), 'bus')
        for k, z in enumerate((-.67, 0, .67)):                                                       # curtains tied to the window corners
            for sz in (-1, 1): m.add([(sx * .665, 1.44, z + sz * .28), (sx * .665, 1.44, z + sz * .13), (sx * .665, 1.24, z + sz * .28)][::-sx * sz], [(0, 1, 2)], 'coral', recalc=False, ao=False)
        m.disc((sx * .45, .68, 1.09), .2, .2, 'silver', n=9); m.ball((sx * .45, .68, 1.1), (.15, .15, .08), 'glow', n=8, m=3, ao=False)
        m.rbox((sx * .45, .47, 1.08), (.16, .07, .05), 'orange', b=.02); m.ball((sx * .48, .66, -1.08), (.1, .13, .05), 'red', n=7, m=3)
        m.tube([(sx * .66, 1.0, 1.02), (sx * .84, 1.1, 1.06)], [.03, .03], 'dgrey', n=3); m.box((sx * .86, 1.18, 1.06), (.14, .22, .06), 'dgrey')
    m.rbox((0, .68, 1.09), (.42, .2, .05), 'dgrey', b=.02)                                           # grille
    for y in (.64, .72): m.plate((0, y, 1.12), .36, .035, 'silver', ao=False)
    m.tube([(-.72, .5, .98), (-.42, .38, 1.17), (.42, .38, 1.17), (.72, .5, .98)], [.07, .09, .09, .07], 'silver', n=5)   # the bumper smiles
    m.rbox((0, .42, -1.12), (1.36, .16, .12), 'silver', b=.05); m.plate((0, .4, 1.265), .36, .13, 'white')
    # windscreen: bead against the evil eye between two swags of fringe
    for k in range(9):
        x = -.48 + k * .12; h = .055 + .035 * abs(math.cos(k * math.pi / 4))
        m.add([(x - .058, 1.45, 1.07), (x, 1.45 - h, 1.08), (x + .058, 1.45, 1.07)], [(0, 1, 2)], ('red', 'mustard', 'teal')[k % 3], recalc=False, ao=False)
    m.disc((0, 1.32, 1.085), .1, .1, 'blue', n=10); m.disc((0, 1.32, 1.095), .068, .068, 'white', n=9); m.disc((0, 1.32, 1.105), .036, .036, 'black', n=7)
    # roof rack: suitcase, basket and a rolled carpet
    for sx in (-1, 1): m.box((sx * .46, 1.72, -.1), (.05, .1, 1.5), 'dgrey')
    m.rbox((-.12, 1.82, -.52), (.62, .26, .42), 'brown', b=.06); m.box((-.12, 1.82, -.52), (.1, .28, .44), 'mustard')
    m.tube([(-.42, 1.8, .36), (.42, 1.8, .36)], [.14, .14], 'scarf2', n=7); m.tube([(-.08, 1.8, .36), (.08, 1.8, .36)], [.15, .15], 'mustard', n=7, caps=(False, False))
    m.bone = 'door'; PIV[(m.key, 'door')] = (.66, .62, .5)
    m.rbox((.68, .64, .2), (.06, .6, .56), 'bus', b=.02); m.plate((.715, .74, .2), .4, .22, 'pane', side=1, ao=False); m.box((.72, .55, .4), (.03, .04, .1), 'silver')
    for i, (x, z) in enumerate(((-.6, -.72), (-.6, .72), (.6, -.72), (.6, .72))): wheelN(m, f'wheel{i}', x * 1.02, .3, z, .3, .24, hub='silver', n=10)
    for i, (x, z) in enumerate(((-.3, -.66), (.3, -.66), (-.3, 0), (.3, 0), (-.3, .66), (.3, .66))):
        m.bone = f'head{i}'; PIV[(m.key, f'head{i}')] = (x, 1.0, z); sx = 1 if x > 0 else -1
        passenger(m, i, (sx * (.33 if i > 3 else .37), 1.17, z + (.2 if i > 3 else 0)), sx * (.45 if i > 3 else 1.0))
        if i == 3:                                                                                   # the child waves out of the window
            m.tube([(sx * .56, 1.02, z + .12), (sx * .8, 1.1, z + .14), (sx * .86, 1.3, z + .14)], [.05, .05, .045], 'coral', n=4, ao=False); m.ball((sx * .87, 1.36, z + .14), .075, 'skin', n=6, m=3, ao=False)
    return m

# ---------------------------------------------------------------------------------------------- 11 gramophone
def gramofon():
    m = SM(11); m.key = 'gramofon'
    m.bone = 'box'
    m.rbox((0, .4, 0), (1.5, .66, 1.5), 'gram', b=.14)
    m.rbox((0, .8, 0), (1.6, .1, 1.6), 'woodb', b=.04); m.rbox((0, .13, 0), (1.6, .1, 1.6), 'woodb', b=.04)
    for sx in (-1, 1):
        for sz in (-1, 1): m.ball((sx * .64, .04, sz * .64), (.13, .09, .13), 'brass', n=7, m=3)
        m.disc((sx * .42, .45, .762), .13, .13, 'brass', n=8); m.disc((sx * .42, .45, .772), .055, .055, 'red', n=6)
    m.plate((0, .45, .758), .44, .36, 'brass')                                                                       # fretwork sound slot
    for k in range(4): m.plate((-.15 + k * .1, .45, .77), .05, .28, 'dbrown', ao=False)
    m.tube([(.74, .45, .2), (.94, .45, .2), (.94, .2, .2), (1.08, .2, .2)], [.045] * 4, 'silver', n=5); m.ball((1.08, .2, .2), .08, 'red', n=7, m=4)   # crank
    m.bone = 'disc'; PIV[(m.key, 'disc')] = (0, .85, .1)
    m.lathe([(0, .85), (.62, .85), (.62, .9), (0, .9)], 'record', at=(0, 0, .1), n=16); m.ring((0, .9, .1), .44, .44, .014, 'stone2', n=14, m=3)
    m.lathe([(0, .9), (.22, .9), (.22, .92), (0, .92)], 'coral', at=(0, 0, .1), n=12)
    for k in range(3): m.rbox((0, .93, .1), (.3, .02, .045), 'white', b=.005, rot=(0, k * math.pi / 3, 0))
    m.bone = 'arm'; PIV[(m.key, 'arm')] = (.62, .9, -.36)
    m.lathe([(.12, .85), (.1, .92), (.0, .94)], 'brass', at=(.62, 0, -.36), n=8)
    m.tube([(.62, 1.0, -.36), (.62, 1.0, -.05), (.36, .98, .28)], [.05, .05, .045], 'silver', n=5)
    m.rbox((.34, .95, .32), (.14, .08, .2), 'mustard', b=.03, rot=(0, .6, 0))
    m.bone = 'horn'; s = len(m.tris); n = 16
    out = [(.1, .0), (.13, .3), (.22, .6), (.44, .88), (.8, 1.14)]
    inn = [(.74, 1.15), (.38, .9), (.17, .6), (.09, .3), (.06, .0)]
    m.shell(out, inn, 'brass', n=n)
    m.paint(s, 'red', lambda c, q: (q.x * c.x + q.z * c.z) < -.001 and c.y > .05)
    m.paint(s, 'coral', lambda c, q: (q.x * c.x + q.z * c.z) < -.001 and c.y > .5 and (sector(n, c) // 2) % 2)          # eight petals
    for i in range(s, len(m.tris)):                                                                                   # scalloped lip
        m.tris[i] = [((x * k, y - (k - 1) * .5, z * k) if y > 1.1 and (k := 1.0 if round(math.atan2(x, z) / TAU * n - .5) % 2 else 1.1) else (x, y, z)) for x, y, z in m.tris[i]]
    m.xform(s, (.92, 0, 0), (0, .92, -.52))
    m.tube([(0, .84, -.54), (0, .97, -.51)], [.16, .13], 'brass', n=8)
    return m

KIT = {k: v for k, v in dict(cay_bardagi=cay_bardagi, caydanlik=caydanlik, terlik=terlik, ic_ice=ic_ice, ordek=ordek, kesif_araci=kesif_araci, kaplumbaga=kaplumbaga, baykus=baykus,
       lokomotif=lokomotif, dolmus=dolmus, gramofon=gramofon).items()}
BUDGET = dict(cay_bardagi=1200, caydanlik=1500, terlik=500, ic_ice=700, ordek=1100, kesif_araci=900, kaplumbaga=900, baykus=1400, lokomotif=1500, dolmus=1500, gramofon=1300)
FIT_H = dict(cay_bardagi=1.9, ordek=1.5, kesif_araci=.45)     # model height in R
WRAP = dict(kaplumbaga=('turt', .0), baykus=('owl', .0))        # preview ghost ball (r=1 at y=1); no auto origin shift
GHOST = dict(baykus='owl')
for c, v in (('dgrey', '4A5168'), ('metal', '9AA6BA')): C.setdefault(c, lin(v))

def prim4(b, P, N, Col, A):
    Pc, Nc = P.reshape(-1, 3).astype(np.float32), N.reshape(-1, 3).astype(np.float32)
    Cc = np.concatenate([Col.reshape(-1, 3), np.repeat(A, 3)[:, None]], 1).astype(np.float32)
    first, idx = index(Pc, Nc, Cc)
    at = {'POSITION': b.acc(Pc[first], 5126, 'VEC3', minmax=True), 'NORMAL': b.acc(Nc[first], 5126, 'VEC3'), 'COLOR_0': b.acc(Cc[first], 5126, 'VEC4')}
    return {'attributes': at, 'indices': b.acc(idx, 5123, 'SCALAR', target=34963), 'material': 0, 'mode': 4}

def export_nodes(path, key, m, P, N, Col):
    b = Bin(); bones = np.array(m.bones); A = np.array(m.alpha, float)
    nodes = [{'name': key, 'children': []}]; meshes = []
    for name in dict.fromkeys(m.bones):
        sel = np.where(bones == name)[0]; pv = np.array(PIV.get((key, name), (0, 0, 0)), float)
        meshes.append({'name': name, 'primitives': [prim4(b, P[sel] - pv, N[sel], Col[sel], A[sel])]})
        nodes.append({'name': name, 'mesh': len(meshes) - 1, **({'translation': [round(float(v), 5) for v in pv]} if pv.any() else {})}); nodes[0]['children'].append(len(nodes) - 1)
    write_glb(path, {'asset': {'version': '2.0', 'generator': 'patpat skins.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': nodes, 'meshes': meshes,
                     'materials': [{'name': key, 'alphaMode': 'BLEND' if (A < 1).any() else 'OPAQUE', 'pbrMetallicRoughness': {'metallicFactor': 0}}],
                     'accessors': b.accs, 'bufferViews': b.views}, b.buf)

def check(path, key, tris_expected):
    js, buf = read_glb(path); acc = js['accessors']; n = 0; cols = 0
    for me in js['meshes']:
        for p in me['primitives']:
            n += acc[p['indices']]['count'] // 3; assert 'COLOR_0' in p['attributes'] and 'NORMAL' in p['attributes']; cols += 1
            for a in p['attributes'].values(): assert acc[a]['count'] > 0
    assert n == tris_expected, (key, n, tris_expected)
    assert len(js['scenes'][0]['nodes']) == 1 and len(js['materials']) == 1
    return [nd['name'] for nd in js['nodes'][1:]]

def ghost_ball(col):
    g = Model(99, lod=1); g.ball((0, 1, 0), .985, col, n=16, m=8)
    P = np.array(g.tris, float); cols = np.array(g.cols)[:, None, :] * (.75 + .25 * np.clip(P[:, :, 1:2], 0, 2) / 2)
    return P, cols

def fresh2():
    sc, w = cast_fresh()
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    return sc, w
cast_fresh = cast.fresh; cast.fresh = fresh2

def main():
    argv = sys.argv[1:]; prev = argv[0] if argv else None
    only = argv[1].split(',') if len(argv) > 1 else list(KIT)
    os.makedirs(OUT, exist_ok=True)
    man_path = os.path.join(OUT, 'kit.json')
    man = {e['key']: e for e in json.load(open(man_path))} if os.path.exists(man_path) else {}
    done = {}
    for key in only:
        PIV.update({k: v for k, v in []})
        for k in [k for k in PIV if k[0] == key]: del PIV[k]
        m = KIT[key]()
        # pivots were authored in model space: apply the same shift / scale to them
        lo = 0 if key in WRAP else min(v[1] for t in m.tris for v in t)
        f = FIT_H[key] / (max(v[1] for t in m.tris for v in t) - lo) if key in FIT_H else 1
        m.tris = [[((x) * f, (y - lo) * f, z * f) for x, y, z in t] for t in m.tris]
        for k in [k for k in PIV if k[0] == key]: x, y, z = PIV[k]; PIV[k] = (x * f, (y - lo) * f, z * f)
        P, N, Col = shade(m, True)
        assert len(m.tris) <= BUDGET[key], f'{key}: {len(m.tris)} tris > {BUDGET[key]}'
        assert all(np.isfinite(a).all() for a in (P, N, Col)) and 0 <= Col.min() <= Col.max() <= 1
        assert key in WRAP or abs(P[:, :, 1].min()) < .005
        path = os.path.join(OUT, key + '.glb'); export_nodes(path, key, m, P, N, Col)
        names = check(path, key, len(m.tris))
        V = P.reshape(-1, 3)
        man[key] = dict(key=key, height_m=round(float(V[:, 1].max()), 2), radius_m=round(float(np.hypot(V[:, 0], V[:, 2]).max()), 2), tris=len(m.tris), skin=key)
        print(key, len(m.tris), np.round(V.min(0), 2), np.round(V.max(0), 2), names)
        done[key] = (P, Col)
    json.dump([man[k] for k in KIT if k in man], open(man_path, 'w'), indent=1)
    if not prev: return
    os.makedirs(prev, exist_ok=True); tiles = []
    for key, (P, Col) in done.items():
        items = [(P, Col, (0, 0, 0))] + ([(*ghost_ball(GHOST[key]), (0, 0, 0))] if key in GHOST else [])
        f = os.path.join(prev, f'tile_{key}.png')
        render(f, items, (400, 400), samples=12, view=tuple(float(v) for v in os.environ.get('VIEW', '.55,.38,1').split(',')), label=f"{key}  {man[key]['tris']} tris  {man[key]['height_m']} R", fill=1.2); tiles.append(f)
    if len(only) == len(KIT): sheet(os.path.join(prev, 'sheet.png'), tiles, 4)
    for key, (P, Col) in done.items():
        items = [(P, Col, (0, 0, 0))] + ([(*ghost_ball(GHOST[key]), (0, 0, 0))] if key in GHOST else [])
        render(os.path.join(prev, f'px60_{key}.png'), items, (76, 76), samples=24)
    if len(only) == len(KIT): sheet(os.path.join(prev, 'px60.png'), [os.path.join(prev, f'px60_{k}.png') for k in KIT], 11)

if __name__ == '__main__':
    main()
