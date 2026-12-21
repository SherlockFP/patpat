"""PATPAT nature kit. Run: <bpy python> scripts/blender/nature.py [--preview DIR] [--only key,key]
Writes assets-src/nature/<key>.glb + kit.json. Procedural and deterministic. Blender Z-up, front = -Y (GLB: Y-up, front +Z)."""
import bpy, bmesh, colorsys, json, math, random, subprocess, sys, zlib
from pathlib import Path
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'assets-src' / 'nature'
TAU = math.tau
V = Vector
UP = V((0, 0, 1))

# ---- palette (sRGB) ----------------------------------------------------------
SNOW = 0xf6faff; SNOW2 = 0xdcecfb
PINE = 0x1f8a68; PINE_D = 0x14705c; PINE_L = 0x2fa56f; PINE_T = 0x1b8c8a
BARK = 0x8a5236; BARK_D = 0x5e3a30; BARK_G = 0x8d7b86; CUT = 0xf0c48a
BIRCH = 0xf3ead9; BIRCH_M = 0x3f3a48; MUSTARD = 0xf2b233; AMBER = 0xe8892c
CORAL = 0xf2665a; CREAM = 0xfff0d2; TEAL = 0x2fbdb4; PINK = 0xf78fb0; BERRY = 0xe8414d
ROCK = 0x7f88a8; ROCK_D = 0x656d91; ROCK_W = 0x9a8c9e
ICE = 0x6fd6f2; ICE_D = 0x3f9fe0; ICE_L = 0xc4f4ff
CACTUS = 0x3fa45c; SAND = 0xe9b978; PALM = 0x2fae5b; PALM_T = 0xb98152

# ---- geometry primitives: a part is [verts, faces, face_colors, smooth] ------
def part(verts, faces, col, smooth=False, fix=True):
    verts = [V(v) for v in verts]
    cols = col if isinstance(col, list) else [col] * len(faces)
    if fix:  # consistent outward winding
        bm = bmesh.new()
        bv = [bm.verts.new(v) for v in verts]
        bf = [bm.faces.new([bv[i] for i in f]) for f in faces]
        bmesh.ops.recalc_face_normals(bm, faces=bf)
        bm.verts.index_update()
        faces = [[v.index for v in f.verts] for f in bf]
        bm.free()
        c = sum(verts, V()) / len(verts)         # open shells: recalc only makes them consistent, so point them away from the centre
        if sum((verts[f[0]] - c).dot((verts[f[1]] - c).cross(verts[f[2]] - c)) for f in faces) < 0: faces = [f[::-1] for f in faces]
    return [verts, faces, cols, smooth]

def xf(p, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    from mathutils import Euler
    m = Matrix.LocRotScale(V(loc), Euler(rot), V(scale))
    return [[m @ v for v in p[0]], p[1], p[2], p[3]]

def loft(rings, col, smooth=False, cap0=True, cap1=True, closed=True):
    """rings: list of equal-length point lists (or a single point = tip). col: hex or fn(ring_i, seg_i)."""
    verts, faces, cols = [], [], []
    ids = []
    for r in rings:
        ids.append(list(range(len(verts), len(verts) + len(r))))
        verts += r
    cf = col if callable(col) else (lambda i, j: col)
    for i in range(len(rings) - 1):
        a, b = ids[i], ids[i + 1]
        n = max(len(a), len(b))
        for j in range(n if closed else n - 1):
            k = (j + 1) % n
            f = []
            for x in (a[j % len(a)], a[k % len(a)], b[k % len(b)], b[j % len(b)]):
                if x not in f: f.append(x)
            if len(f) >= 3: faces.append(f); cols.append(cf(i, j))
    if cap0 and len(ids[0]) > 2: faces.append(ids[0][::-1]); cols.append(cf(0, 0))
    if cap1 and len(ids[-1]) > 2: faces.append(ids[-1][:]); cols.append(cf(len(rings) - 2, 0))
    return part(verts, faces, cols, smooth)

def ring(c, r, n, phase=0.0, axis=UP, squash=1.0):
    c, axis = V(c), V(axis).normalized()
    u = axis.orthogonal().normalized() if abs(axis.z) < 0.99 else V((1, 0, 0))
    w = axis.cross(u)
    rr = r if isinstance(r, list) else [r]
    return [c + u * math.cos(phase + TAU * i / n) * rr[i % len(rr)] + w * math.sin(phase + TAU * i / n) * rr[i % len(rr)] * squash for i in range(n)]

def tube(path, radii, n, col, smooth=True, cap0=False, tip=False, phase=0.3):
    """swept tube along points; tip=True ends in a point."""
    path = [V(p) for p in path]
    rings, u = [], None
    for i, p in enumerate(path):
        t = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        u = t.orthogonal().normalized() if u is None else (u - t * u.dot(t)).normalized()  # parallel transport
        w = t.cross(u)
        if tip and i == len(path) - 1: rings.append([p]); continue
        rr = radii[i] if isinstance(radii[i], list) else [radii[i]]
        rings.append([p + (u * math.cos(phase + TAU * j / n) + w * math.sin(phase + TAU * j / n)) * rr[j % len(rr)] for j in range(n)])
    return loft(rings, col, smooth, cap0=cap0, cap1=not tip)

def hull(points, col, smooth=False):
    bm = bmesh.new()
    for p in points: bm.verts.new(p)
    res = bmesh.ops.convex_hull(bm, input=bm.verts)
    junk = [v for v in set(res['geom_interior'] + res['geom_unused']) if isinstance(v, bmesh.types.BMVert) and v.is_valid]
    bmesh.ops.delete(bm, geom=junk, context='VERTS')
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.verts.index_update()
    verts = [v.co.copy() for v in bm.verts]
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return part(verts, faces, col, smooth, fix=False)

def ico(c, r, col, sub=1, scale=(1, 1, 1), rng=None, jit=0.0, smooth=True, flat=None):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    bm.verts.index_update()
    verts = []
    for v in bm.verts:
        k = 1 + (rng.uniform(-jit, jit) if rng else 0)
        p = V((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) * r * k
        if flat is not None: p.z = max(p.z, -r * flat)
        verts.append(p + V(c))
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return part(verts, faces, col, smooth)

def normals(p):
    return [(p[0][f[1]] - p[0][f[0]]).cross(p[0][f[2]] - p[0][f[0]]).normalized() for f in p[1]]

def dust(p, thr=0.45, col=SNOW):
    """paint the upward faces as snow: zero extra triangles."""
    p[2] = [col if n.z > thr else c for n, c in zip(normals(p), p[2])]
    return p

def snowcap(p, rng, thr=0.45, thick=0.1, drip=0.2, col=SNOW, zmin=-1e9, blunt=True):
    """thick snow over every upward face of part p, one soft drip per boundary edge; the rim is tucked inside the body so no gap shows."""
    verts, faces = p[0], p[1]
    fn = normals(p)
    tree = BVHTree.FromPolygons(verts, faces)
    sel = [i for i, f in enumerate(faces) if fn[i].z > thr and sum(verts[k].z for k in f) / len(f) > zmin]
    if not sel: return None
    vn = {}
    for i, f in enumerate(faces):
        for k in f: vn[k] = vn.get(k, V()) + fn[i]
    edges = {}
    for i, f in enumerate(faces):
        for a, b in zip(f, f[1:] + f[:1]): edges.setdefault(frozenset((a, b)), []).append((i, a, b))
    out, of, top, low = [], [], {}, {}
    def add(v): out.append(v); return len(out) - 1
    border = []
    sset = set(sel)
    for es in edges.values():
        ins = [e for e in es if e[0] in sset]
        if len(ins) == 1: border.append((ins[0], [e[0] for e in es if e[0] not in sset]))
    bverts = {k for (i, a, b), _ in border for k in (a, b)}
    for i in sel:
        for k in faces[i]:
            if k not in top:
                lift = thick * (0.45 if k in bverts else 1.2)
                top[k] = add(verts[k] + UP * lift + vn[k].normalized() * thick * (0.5 if k in bverts else 0.2))
        of.append([top[k] for k in faces[i]])
    for (i, a, b), other in border:
        for k in (a, b):
            if k not in low: low[k] = add(verts[k] - vn[k].normalized() * thick * 0.35)
        n = fn[other[0]] if other else fn[i]
        down = (-UP - n * n.dot(-UP))
        down = down.normalized() if down.length > 1e-3 else V((0, 0, -1))
        L = drip * rng.uniform(0.3, 1.0)
        tips = []
        for t in ((.3, .68) if blunt else (rng.uniform(.35, .65),)):
            for k in (1, .6, .35, .15):                  # shorten the drip until it lies on the face below its edge
                q, qn, qi, _ = tree.find_nearest(verts[a].lerp(verts[b], t) + down * L * k)
                if not other or qi == other[0]: break
            tips.append(add(q - qn * thick * 0.12))
        of += [[top[b], top[a], tips[0]], [top[a], low[a], tips[0]], [tips[-1], low[b], top[b]]]
        if blunt: of.append([top[b], tips[0], tips[1]])
    return part(out, of, col, True, fix=False)

def lump(c, rx, ry, h, rng, col=SNOW, n=7, low=False, base=False):
    """soft snow mound, open bottom."""
    c = V(c)
    ph = rng.uniform(0, TAU)
    def rg(k, z):
        return [c + V((math.cos(ph + TAU * i / n) * rx * k, math.sin(ph + TAU * i / n) * ry * k, z)) for i in range(n)]
    mid = [rg(0.72, h * 0.75)] if low else [rg(0.82, h * 0.6), rg(0.45, h * 0.95)]
    return loft([rg(1.0, 0)] + mid + [[c + V((0, 0, h * 1.05))]], col, True, cap0=base, cap1=False)

# ---- trees -------------------------------------------------------------------
def dim(h, k):
    return sum(min(255, int((h >> s & 255) * k)) << s for s in (16, 8, 0))

def pine(rng, H, R, tiers, n, green, bend=0.0, droop=0.1, taper=0.6, trunk=BARK, base=0.21, bobble=False):
    P = []
    base *= H
    off = lambda z: V((bend * (z / H) ** 2.6 * H, 0, 0))
    P.append(loft([ring((0, 0, 0), R * .3, 6), ring(off(base * 1.9) + UP * base * 1.9, R * .2, 6)], trunk, True, False, False))
    span, m = H - base, 2 * n
    ph0 = rng.uniform(0, TAU)
    for t in range(tiers):
        f = t / tiers
        r = R * (1 - f) ** taper * rng.uniform(0.96, 1.04)
        z0 = base + span * f * 0.9
        z1 = H if t == tiers - 1 else min(H, z0 + span / tiers * 1.7)
        h = z1 - z0
        o = off(z0)
        ph = ph0 + t * math.pi / n                       # boughs sit in the gaps of the tier below
        ang = [ph + TAU * i / m + rng.uniform(-.05, .05) for i in range(m)]
        rad = [r * rng.uniform(.95, 1.05) if i % 2 == 0 else r * 0.8 for i in range(m)]
        dz = [-h * droop if i % 2 == 0 else h * 0.07 for i in range(m)]
        rim = [o + V((math.cos(ang[i]) * rad[i], math.sin(ang[i]) * rad[i], max(.02, z0 + dz[i]))) for i in range(m)]
        apex = off(z1) + V((0, 0, z1))
        cone = loft([[o + V((0, 0, z0 + h * 0.18))], rim, [apex]], lambda i, j: PINE_D if i == 0 else dim(green, (.94 if j % 2 else 1.1) * (.94 + .16 * f)), False, False, False)
        P.append(cone + [True])                          # bright bough tips, dark heart
        def on_cone(i, k, out):
            return apex.lerp(rim[i], k) + (V((math.cos(ang[i]), math.sin(ang[i]), 0)) + UP * 0.8) * out * r
        # one thick blanket per tier: long tongue on each bough, scooped between them
        cover = [(0.83 if i % 2 == 0 else 0.68) * rng.uniform(.95, 1.05) for i in range(m)]
        P.append(loft([[apex + UP * h * 0.05], [on_cone(i, cover[i] * .95, 0.11) for i in range(m)], [on_cone(i, cover[i] + .05, -0.02) for i in range(m)]],
                      SNOW, True, False, False))
    if bobble: P.append(ico(off(H) + V((-.02, 0, H - .1)), R * .16, SNOW, 1))   # snowball on the drooping tip
    return P

def bough(P, a, d, L, r, col, n=4, lift=0.5, snow=True, tip=True):
    """one curved, fat, tapering branch; returns its middle and end."""
    d = V((d[0], d[1], 0)).normalized()
    pts = [a, a + d * L * .55 + UP * L * lift * .3, a + d * L + UP * L * lift]
    p = tube(pts, [r, r * .78, r * .5], n, col, smooth=False, tip=tip)
    P.append(dust(p, .28) if snow else p)
    return pts[1], pts[2]

def bare_tree(rng, kind):
    P = []
    pol = lambda a: (math.cos(a), math.sin(a))
    if kind == 'a':      # tall candelabra: five boughs sweeping up, twigs, snow lying on every upper side
        P.append(tube([(0, 0, 0), (.02, 0, .3), (.2, 0, 1.3), (-.04, 0, 2.5), (.1, 0, 3.7)], [.66, .42, .35, .27, .1], 6, BARK, smooth=False))
        for a, z, L, up in ((3.3, 1.35, 1.55, .95), (-.15, 1.6, 1.5, .85), (4.6, 2.0, 1.1, .9), (1.6, 1.9, 1.2, 1.0), (2.7, 2.6, .85, 1.1), (.35, 2.75, .8, 1.1)):
            mid, _ = bough(P, V((.17 if z < 2 else 0, 0, z)), pol(a), L, .27 if z < 2.2 else .2, BARK, lift=up * .85, tip=False)
            if z < 2.4: bough(P, mid, pol(a + (.9 if a > 2 else -.9)), L * .5, .17, BARK, 3, lift=1.3)
        P.append(lump((0, 0, 0), 1.0, .9, .24, rng, n=7, low=True))
    elif kind == 'b':    # squat umbrella tree carrying pillows of snow
        P.append(tube([(0, 0, 0), (0, 0, .3), (-.22, 0, .95), (.05, 0, 1.7)], [.66, .42, .34, .3], 6, BARK_G, smooth=False))
        for a, L, up, r in ((2.95, 1.5, .55, .62), (.1, 1.55, .7, .56), (4.75, 1.15, .75, .5), (1.6, 1.0, 1.0, .5)):
            _, end = bough(P, V((0, 0, 1.45)), pol(a), L, .21, BARK_G, lift=up, snow=False, tip=False)
            P.append(ico(end + UP * r * .28, r, SNOW, 1, (1.25, 1.1, .68), rng, .06, flat=.3))
        _, end = bough(P, V((0, 0, 1.5)), (1, .3), .35, .25, BARK_G, lift=2.9, snow=False, tip=False)
        P.append(ico(end + UP * .2, .74, SNOW, 1, (1.25, 1.1, .72), rng, .06, flat=.3))
        P.append(lump((0, 0, 0), 1.05, .95, .24, rng, n=7, low=True))
    else:                # haunted: hunched trunk, claw branches curling down, a hollow mouth
        D = 0x6a5270
        P.append(tube([(0, 0, 0), (0, 0, .3), (-.32, 0, 1.15), (.1, 0, 2.15), (.95, 0, 2.75), (1.55, 0, 2.55)], [.74, .5, .42, .32, .2, .1], 6, D, smooth=False, tip=True))
        for b, pts, r in (((-.28, 0, 1.3), ((-1.0, -.1, 1.95), (-1.65, -.15, 1.8), (-1.85, -.2, 1.25)), .22), ((-.05, 0, 1.9), ((-.45, .1, 2.8), (-1.0, .1, 3.25), (-1.5, .05, 3.0)), .21),
                          ((.2, 0, 2.2), ((.35, .05, 3.0), (.85, .1, 3.6), (1.35, .1, 3.55)), .19), ((0, 0, 1.55), ((.75, -.25, 1.75), (1.2, -.35, 1.5), (1.3, -.35, 1.05)), .18)):
            P.append(tube([b, *pts], [r, r * .82, r * .6, 0], 4, D, smooth=False, tip=True))
        for x, y, z, r in ((-.2, -.42, 1.02, .2), (-.38, -.36, 1.5, .085), (-.04, -.36, 1.5, .085)):   # mouth and eyes
            P.append(loft([ring((x, y + .1, z), r * 1.1, 6, .5, (0, -1, .12)), ring((x, y, z), r, 6, .5, (0, -1, .12))], 0x2a1a30, False, False, True))
        P.append(lump((0, 0, 0), 1.15, 1.0, .24, rng, n=7, low=True))
    return P

def birch(rng, H, clumps, leaf):
    P = []
    R = H * 0.066
    stems = [(0.0, 0.0, H * 0.8)] if clumps < 4 else [(-R * 1.1, -0.11, H * 0.82), (R * 1.1, 0.16, H * 0.62)]
    crowns = []
    for x, lean, top in stems:
        zs = [0, .24, .31, .62, .69, 1.0] if clumps < 4 else [0, .4, .48, 1.0]
        path = [(x + lean * H * z * z, 0, top * z) for z in zs]
        rad = [R * (1.45 if z == 0 else 1.0 - 0.45 * z) for z in zs]
        P.append(tube(path, rad, 5, lambda i, j: BIRCH_M if (i in ((1, 3) if clumps < 4 else (1,)) and (j + i) % 3 != 0) else BIRCH, cap0=True))
        crowns.append(V(path[-1]))
    for k in range(clumps):
        c = crowns[k % len(crowns)]
        a = (k - len(crowns)) * 3.3 - .15 + rng.uniform(-.2, .2)
        first = k < len(crowns)
        d = V((0, 0, H * 0.02)) if first else V((math.cos(a) * H * 0.17, math.sin(a) * H * 0.12, -H * rng.uniform(.07, .13)))
        r = H * (0.215 if first else 0.165) * rng.uniform(.9, 1.1)
        body = ico(c + d, r, leaf if k % 3 != 2 else AMBER, 1, (1.1, 1.0, 0.82), rng, 0.12, smooth=False)
        P.append(body)
        cap = snowcap(body, rng, 0.35, H * 0.026, H * 0.07) if k < 2 else None
        if cap: P.append(cap)
    P.append(lump((0, 0, 0), R * 3.2, R * 2.8, R * 1.0, rng, n=6, low=True))
    return P

def cactus(rng):
    H = 3.4
    P = []
    def limb(path, r, n=10):
        star = lambda k: [r * k, r * k * 0.82]
        dome = V(path[-1]); d = (dome - V(path[-2])).normalized()
        pts = [V(p) for p in path] + [dome + d * r * 0.55, dome + d * r * 0.9]
        rad = [star(1.0)] * len(path) + [star(0.78), star(0.4)]
        P.append(tube(pts, rad, n, lambda i, j: CACTUS if j % 2 else 0x37965a, smooth=False, cap0=False))
    limb([(0, 0, 0), (0, 0, H - .45)], 0.47)
    limb([(0.2, 0, 1.25), (0.82, 0, 1.3), (1.0, 0, 1.6), (1.0, 0, 2.35)], 0.3, 8)
    limb([(-0.2, 0, 1.75), (-0.72, 0, 1.8), (-0.88, 0, 2.05), (-0.88, 0, 2.55)], 0.27, 8)
    for c, r in (((0, 0, H + 0.0), 0.24), ((1.0, -0.02, 2.62), 0.16)):  # blossoms
        P.append(loft([ring(c, r * 0.5, 6), ring(V(c) + UP * r * .6, [r * 1.3, r * .7], 12), [V(c) + UP * r * .55]], lambda i, j: PINK if i == 0 else MUSTARD, False, False, False))
    P.append(lump((0, 0, 0), 1.0, 0.85, 0.22, rng, SAND, 9))
    P.append(ico((0.72, -0.52, 0.1), 0.24, 0xc98a66, 1, (1.2, 1, .8), rng, .15, smooth=False))
    return P

def palm(rng):
    P = []
    H = 4.0
    pts, rad = [], []
    for i in range(4):                                   # stacked bark cups, leaning out and back up
        t = i / 4
        c = V((1.0 * math.sin(t * 1.5) - .5, 0, H * t))
        pts += [c, V((1.0 * math.sin((t + .25) * 1.5) - .5, 0, H * (t + .25) - .02))]
        r = .4 - .16 * t
        rad += [r * .74, r * 1.14]
    P.append(tube(pts, rad, 5, lambda i, j: PALM_T if i % 2 == 0 else 0xe0b27a, smooth=False))
    top = pts[-1] - UP * .05
    for k in range(7):
        a = TAU * k / 7 + .2
        d = V((math.cos(a), math.sin(a), 0)); side = V((-d.y, d.x, 0))
        L = 2.35 * rng.uniform(.9, 1.08); up = .5 if k % 2 else .95
        spine = [top, top + d * L * .42 + UP * up * .8, top + d * L * .82 + UP * (up * .5 - .15), top + d * L + UP * (up * .4 - 1.0)]
        w = [.1, .46, .4, 0]
        rings = [[spine[i] + side * w[i] - UP * w[i] * .5, spine[i] + UP * .06, spine[i] - side * w[i] - UP * w[i] * .5] for i in range(3)] + [[spine[3]]]
        P.append(loft(rings, lambda i, j: (0x46c266, PALM, 0x1c7d50)[j], False, False, False))
    for a in (-2.2, -1.1, .9):
        P.append(ico(top + V((math.cos(a) * .3, math.sin(a) * .3, -.2)), .24, 0x7a4630, 1))
    P.append(lump((-.5, 0, 0), 1.05, .95, .22, rng, SAND, 7, low=True))
    return P

def mushroom(rng):
    P = []
    P.append(tube([(0, 0, 0), (0.02, 0, .45), (0.1, 0, 1.4), (0.14, 0, 2.3)], [0.72, 0.6, 0.4, 0.44], 9, CREAM, cap0=True))
    c = V((0.14, 0, 2.2))
    prof = [(1.75, 0.0), (1.82, 0.22), (1.5, 0.82), (0.9, 1.27)]
    rings = [ring(c + UP * 0.28, 0.4, 11)] + [ring(c + UP * z, r, 11) for r, z in prof] + [[c + UP * 1.45]]
    cap = loft(rings, lambda i, j: 0xf7cfa8 if i == 0 else CORAL, True, False, False)
    P.append(cap)
    def surf(a, t):  # point + normal on the dome, t 0(rim)..1(top)
        seq = prof[1:] + [(0, 1.45)]
        s = min(t * (len(seq) - 1), len(seq) - 1.001); i = int(s); f = s - i
        r = seq[i][0] + (seq[i + 1][0] - seq[i][0]) * f; z = seq[i][1] + (seq[i + 1][1] - seq[i][1]) * f
        dr = seq[i + 1][0] - seq[i][0]; dz = seq[i + 1][1] - seq[i][1]
        rad = V((math.cos(a), math.sin(a), 0))
        return c + rad * r + UP * z, (rad * dz - UP * dr).normalized()
    for a, t, s in ((-1.95, .28, .42), (-0.75, .5, .34), (-2.95, .5, .28), (0.35, .22, .32), (1.9, .35, .38)):
        p, n = surf(a, t)
        P.append(loft([ring(p - n * .1, s, 7, 0, n), ring(p + n * .09, s * .82, 7, 0, n), [p + n * .13]], CREAM, True, False, False))
    P.append(lump((0.14, 0, 3.52), 0.78, 0.72, 0.3, rng, SNOW, 9, base=True))
    for x, y, h, r in ((-0.9, -0.4, 0.5, 0.34), (0.85, -0.55, 0.32, 0.23)):  # babies
        P.append(tube([(x, y, 0), (x, y, h)], [r * .5, r * .34], 5, CREAM))
        P.append(loft([ring((x, y, h - .02), r, 7), ring((x, y, h + r * .45), r * .8, 7), [V((x, y, h + r * .85))]], TEAL, True, True, False))
    P.append(lump((0, 0, 0), 1.2, 1.05, 0.2, rng, SNOW, 9))
    return P

def candy_tree(rng):
    """soft-serve tree: three plump swirled scoops on a candy-cane trunk, cherry on top."""
    P = []
    zs = [0, .7, 1.4]
    P.append(loft([ring((0, 0, z), .3, 6, i * TAU / 6) for i, z in enumerate(zs)], lambda i, j: CORAL if (j // 2) % 2 == 0 else CREAM, True, False, False))
    for z, r, h, a in ((1.2, 1.45, 1.35, PINK), (2.15, 1.1, 1.15, 0x7fdccb), (2.98, .74, 1.0, PINK)):
        rr = [ring((0, 0, z + h * k), r * q, 8, .2) for i, (k, q) in enumerate(((.1, .5), (.0, .92), (.42, 1.0), (.8, .62)))] + [[V((0, 0, z + h))]]
        P.append(loft(rr, lambda i, j, a=a: 0xe58fae if i == 0 else CREAM if i == 3 or (i == 2 and j % 2) else a, True, False, False))
    P.append(ico((0.03, 0, 4.12), .3, BERRY, 1))
    for x, y, r, c in ((-.95, -.45, .3, MUSTARD), (.9, -.6, .24, TEAL)):   # gumdrops
        P.append(loft([ring((x, y, 0), r, 5), ring((x, y, r * .9), r * .72, 5), [V((x, y, r * 1.25))]], c, True, False, False))
    P.append(lump((0, 0, 0), 1.0, .9, .16, rng, SNOW, 6, low=True))
    return P

# ---- rocks / ice -------------------------------------------------------------
def boulder(rng, c, sx, sy, sz, npts, col, snow=True, thick=None, tilt=0.0, base=True):
    # a wide five-point foot: rocks sit in the snow, never balance on a point
    pts = [V(c) + V((math.cos(a) * sx * 1.08, math.sin(a) * sy * 1.08, 0)) for a in (TAU * k / 5 + .5 for k in range(5))] if base else []
    for i in range(npts):
        # fibonacci directions, squared-off: chunky facets instead of a ball
        z = 1 - 2 * (i + 0.5) / npts
        a = i * 2.39996 + rng.uniform(-.35, .35)
        q = math.sqrt(max(0, 1 - z * z))
        d = V((math.cos(a) * q, math.sin(a) * q, z))
        d = V([math.copysign(abs(v) ** 0.8, v) for v in d]) * rng.uniform(.82, 1.12)
        p = V((d.x * sx, d.y * sy, d.z * sz * 0.62))
        p.z += p.x * tilt
        pts.append(V(c) + V((p.x, p.y, max(0.0, p.z + sz * 0.4))))
    shades = [col, col, ROCK_D if col == ROCK else col]
    body = hull(pts, col)
    body[2] = [rng.choice(shades) for _ in body[1]]
    out = [body]
    if snow:
        t = thick or min(sz * .1, .24)
        cap = snowcap(body, rng, 0.56 if sz > .9 else 0.7, t, min(t * 3.4, sz * .3), zmin=c[2] + sz * 0.45)
        if cap: out.append(cap)
    return out

def rock(rng, kind):
    if kind == 's':      # low cobble with a pebble
        return boulder(rng, (0, 0, 0), .55, .46, .72, 11, ROCK, thick=.09) + boulder(rng, (.62, -.2, 0), .24, .22, .34, 8, ROCK_W, False)
    if kind == 'm':      # leaning tooth
        return boulder(rng, (0, 0, 0), .8, .72, 1.6, 13, ROCK_W, tilt=.3) + boulder(rng, (-.85, -.25, 0), .55, .5, .85, 9, ROCK)
    if kind == 'tall':   # standing stone
        return boulder(rng, (0, 0, 0), .85, .75, 3.1, 14, ROCK) + boulder(rng, (.85, -.35, 0), .55, .5, 1.25, 9, ROCK_W)
    if kind == 'l':      # table rock: a broad cap balanced on a squat foot
        foot = boulder(rng, (0, .1, 0), 1.45, 1.2, 1.6, 9, ROCK_W, False)
        top = boulder(rng, (.1, 0, 0), 1.95, 1.5, 1.6, 14, ROCK, thick=.24, tilt=.1, base=False)
        return foot + [xf(p, (0, 0, .75)) for p in top] + boulder(rng, (-1.5, -.75, 0), .75, .65, .9, 8, ROCK_D, False)
    return (boulder(rng, (.2, .3, 0), 1.8, 1.7, 6.0, 13, ROCK, thick=.36, tilt=.15) + boulder(rng, (-1.9, -.2, 0), 1.45, 1.4, 4.0, 10, ROCK_W, thick=.3, tilt=-.15)
            + boulder(rng, (2.1, -.8, 0), 1.2, 1.1, 1.9, 8, ROCK_D, False))

def crystal(base, axis, L, r, col, tipcol=ICE_L):
    base, axis = V(base), V(axis).normalized()
    rings = [ring(base, r * .72, 6, .2, axis), ring(base + axis * L * .72, r, 6, .2, axis), [base + axis * L]]
    return loft(rings, lambda i, j: tipcol if (i == 1 and j % 2 == 0) else (col if j % 2 == 0 else ICE_D if col == ICE else ICE), False, False, False)

def crystals(rng, kind):
    P = []
    if kind == 'a':   # one hero spire with a skirt of shards
        spec = [(0, 0, 3.0, .5, 0, 0)] + [(math.cos(a) * .55, math.sin(a) * .5, rng.uniform(1.0, 1.7), rng.uniform(.23, .32), math.cos(a) * .55, math.sin(a) * .55) for a in (0.3, 1.9, 3.3, 4.4, 5.4)]
    elif kind == 'b':  # fan
        spec = [(x * .42, rng.uniform(-.15, .15), 2.1 - abs(x) * .45 + rng.uniform(-.1, .15), .34 - abs(x) * .035, x * .36, rng.uniform(-.15, .1)) for x in (-2, -1, 0, 1, 2)]
    else:             # low wide bed
        spec = [(math.cos(k * 2.4) * k * .19, math.sin(k * 2.4) * k * .14, 1.45 - k * .1, .36 - k * .015, math.cos(k * 2.4) * k * .09, math.sin(k * 2.4) * k * .09) for k in range(8)]
    for i, (x, y, L, r, lx, ly) in enumerate(spec):
        P.append(crystal((x, y, 0), (lx, ly, 1), L, r, ICE if i % 3 != 2 else ICE_D))
    w = {'a': 1.15, 'b': 1.35, 'c': 1.55}[kind]
    P.append(lump((0, 0, 0), w, w * .75, .26, rng, SNOW, 10))
    return P

def ice_arch(rng):
    P = []
    W, H, n = 3.6, 3.9, 11
    path, rad = [], []
    for i in range(n):
        a = math.pi * i / (n - 1)
        path.append(V((-math.cos(a) * W + rng.uniform(-.1, .1), 0, math.sin(a) * H + rng.uniform(-.08, .08))))
        k = (1 - math.sin(a) * .42) * (1.12 if i % 2 else .92)
        rad.append([1.25 * k, 1.0 * k, 1.15 * k])
    body = tube(path, rad, 7, lambda i, j: (ICE_D, ICE, ICE_L, ICE)[(j + (i + 1) // 3) % 4], smooth=False, cap0=True)
    P.append(body)
    cap = snowcap(body, rng, 0.6, .24, .55, zmin=2.6)
    if cap: P.append(cap)
    for x, L, r in ((-1.9, 1.0, .26), (-.95, .7, .22), (0, 1.3, .32), (1.0, .8, .24), (1.9, 1.0, .26)):
        a = math.acos(max(-1, min(1, -x / W)))
        z = math.sin(a) * H - 1.2 * (1 - math.sin(a) * .42) * .7
        P.append(loft([ring((x, 0, z + .12), r, 5), [V((x, 0, z - L))]], lambda i, j: ICE_L if j % 2 else ICE, False, True, False))
    for s in (-1, 1):
        P.append(crystal((s * (W + .55), -.55, 0), (s * .45, -.2, 1), 2.0, .46, ICE))
        P.append(crystal((s * (W - .5), -.7, 0), (-s * .25, -.3, 1), 1.25, .34, ICE_D))
        P.append(lump((s * W, -.1, 0), 1.6, 1.35, .42, rng, SNOW, 10))
    return P

# ---- cliffs and peaks --------------------------------------------------------
def buttress(rng, x, y, rx, ry, h, col):
    """chunky rock block with a chamfered, back-tilted top and a snow cap."""
    ph = rng.uniform(0, TAU)
    pts = []
    for k, (z, q) in enumerate(((0, 1.12), (.8, .9), (1.0, .6))):
        for i in range(6):
            a = ph + TAU * i / 6 + rng.uniform(-.12, .12)
            q2 = q * rng.uniform(.93, 1.07)
            p = V((x + math.cos(a) * rx * q2, y + math.sin(a) * ry * q2, 0))
            if k: p.z = h * z + (p.y - y) * .22 + rng.uniform(-.05, .05) * h
            pts.append(p)
    body = hull(pts, col)
    body[2] = [rng.choice((col, col, ROCK_D)) for _ in body[1]]
    return [body, snowcap(body, rng, .52, .26, .95, zmin=h * .6)]

def cliff(rng, variant):
    """8 m wall tile, x=-4..4. The same buttress stands on x=-4 of every tile and covers the joint, so any A/B order works."""
    P = buttress(random.Random(7), -4, .1, 1.5, 1.3, 5.0, ROCK)
    cols = ([(-1.75, .6, 1.75, 1.35, 7.0, ROCK_W), (.25, -.2, 1.35, 1.2, 3.6, ROCK), (2.1, .4, 1.7, 1.3, 5.6, ROCK), (-1.75, -1.0, .95, .85, 2.0, ROCK), (2.75, -1.0, .85, .75, 1.5, ROCK_W)]
            if variant == 0 else
            [(-2.1, 0, 1.4, 1.2, 3.7, ROCK_W), (.1, .5, 1.9, 1.4, 7.6, ROCK), (2.2, .1, 1.5, 1.3, 4.8, ROCK_W), (1.2, -1.05, 1.0, .85, 2.3, ROCK)])
    for c in cols: P += buttress(rng, *c)
    xs = [-4, -2, 0, 2, 4]
    hs = [4.4, rng.uniform(4.6, 5.3), rng.uniform(4.6, 5.3), rng.uniform(4.6, 5.3), 4.4]   # equal ends: snowfield behind is continuous
    row = lambda y, dz: [V((x, y, h + dz)) for x, h in zip(xs, hs)]
    sec = [[V((x, .1, 0)) for x in xs], row(.1, -.55), row(-.05, 0), row(.9, .35), row(2.0, .1), [V((x, 2.0, 0)) for x in xs]]
    slab = loft(sec, lambda i, j: SNOW if i in (1, 2, 3) else ROCK_D, False, False, False, closed=False)
    fl = [[r[i] for r in sec] for i in (0, -1)]
    P.append(slab)
    P.append(part(fl[0], [[1, 2, 3, 4, 5, 0]], ROCK_D, fix=False)); P.append(part(fl[1], [[1, 0, 5, 4, 3, 2]], ROCK_D, fix=False))
    n = [0, .25, -.2, .2, 0]                              # snow drift along the foot
    foot = [[V((x, -1.75 - k, 0)) for x, k in zip(xs, n)], [V((x, -1.1, .5 + k)) for x, k in zip(xs, n)], [V((x, .1, .6 + k)) for x, k in zip(xs, n)]]
    f = loft(foot, SNOW, True, False, False, closed=False)
    P.append(f)
    P.append(part([foot[0][0], foot[1][0], foot[2][0], V((-4, .1, 0))], [[0, 1, 2, 3]], SNOW, fix=False))
    P.append(part([foot[0][-1], foot[1][-1], foot[2][-1], V((4, .1, 0))], [[0, 3, 2, 1]], SNOW, fix=False))
    if variant == 1:                                     # icicles growing out of the tall crown's lowest drips
        cap = max((p for p in P if p and p[3]), key=lambda p: max(v.z for v in p[0]))
        for q, L in zip(sorted((v for v in cap[0] if v.y < -.2), key=lambda v: v.z)[:3], (1.5, 1.1, .9)):
            P.append(loft([ring((q.x, q.y - .02, q.z + .25), .27, 5), [V((q.x, q.y - .16, q.z - L))]], lambda i, j: ICE_L if j % 2 else ICE, False, True, False))
    return [p for p in P if p]

def peak(rng, x, y, R, H, n, col, col2, snowline, lean=0.0):
    """one summit: jagged radial mesh, zig-zag snow line with a raised snow layer."""
    fr = [1.0, 0.72, 0.5, 0.3, 0.14]                              # radius fraction per ring
    hz = [0.0, 0.2, 0.42, 0.64, 0.82]
    ph = rng.uniform(0, TAU)
    ridge = [rng.uniform(.8, 1.3) if i % 2 == 0 else rng.uniform(.55, .78) for i in range(n)]
    rings = []
    for k in range(len(fr)):
        rg = []
        for i in range(n):
            a = ph + TAU * i / n + rng.uniform(-.12, .12) * (k > 0)
            m = ridge[i] if k < 4 else 0.5 + ridge[i] * .5
            z = H * hz[k] + (0 if k == 0 else rng.uniform(-.05, .05) * H + (ridge[i] - .9) * H * .09)
            rg.append(V((x + math.cos(a) * R * fr[k] * m + lean * R * hz[k], y + math.sin(a) * R * fr[k] * m * .8, max(0, z))))
        rings.append(rg)
    apex = V((x + lean * R, y, H))
    body = loft(rings + [[apex]], lambda k, i: col if i % 2 else col2, False, False, False)
    P = [body]
    j = snowline
    out = lambda p, s: p + V((p.x - x - lean * R * (p.z / H), p.y - y, 0)) * s + UP * H * .006
    low = [out(rings[j - 1][i].lerp(rings[j][i], .15 if i % 2 == 0 else .95), .1) for i in range(n)]
    rows = [low] + [[out(p, .1) for p in rings[k]] for k in range(j, len(rings))] + [[apex + UP * H * .025]]
    P.append(loft(rows, lambda k, i: SNOW if (i % 2 or k > 1) else SNOW2, False, False, False))
    return P

def mountain(rng, kind):
    if kind == 'a':   # the big twin summit
        return (peak(rng, -4, 2, 22, 36, 12, 0x7d7fb2, 0x66689c, 2) + peak(rng, 13, -2, 15, 24, 10, 0x8487ba, 0x6c6fa4, 3)
                + peak(rng, -20, -6, 11, 14, 8, 0x8e91c2, 0x7679ad, 3))
    if kind == 'b':   # sharp leaning horn
        return (peak(rng, 0, 0, 16, 42, 12, 0x6f7fb0, 0x586796, 3, lean=.45) + peak(rng, -12, -3, 12, 19, 10, 0x7c8cbc, 0x65759f, 2)
                + peak(rng, 13, -5, 9, 12, 8, 0x8a9ac6, 0x7284ae, 3))
    return (peak(rng, -11, 0, 17, 22, 12, 0x8f7fae, 0x776792, 2) + peak(rng, 9, 1, 19, 27, 12, 0x988ab8, 0x80719e, 2)
            + peak(rng, 24, -4, 10, 13, 8, 0xa294c0, 0x8a7ba8, 3))

# ---- ground dressing ---------------------------------------------------------
def snow_bank(rng):
    n = 12
    xs = [-2.6 + 5.2 * i / 8 for i in range(9)]
    prof = [(-1.15, 0.0), (-1.05, .5), (-.6, 1.0), (.1, 1.12), (.7, .7), (1.05, 0.0)]
    rows = [[] for _ in prof]
    for i, x in enumerate(xs):
        e = math.sin(math.pi * (i + .0) / 8) ** .55 if 0 < i < 8 else 0.0
        k = e * (1 + .28 * math.sin(i * 2.1) + rng.uniform(-.1, .1))
        for r, (y, z) in enumerate(prof):
            rows[r].append(V((x, y * (.35 + .65 * e) + .14 * math.sin(i * 1.4), z * k)))
    body = loft(rows, lambda r, i: SNOW2 if r == 0 else SNOW, True, False, False, closed=False)
    P = [body]
    P += boulder(rng, (-1.35, -.75, 0), .5, .42, .62, 9, ROCK_W, thick=.08)
    return P

def bush(rng):
    P = []
    for c, r, col in (((0, 0, .55), .68, 0x2f8f7c), ((-.66, -.05, .34), .46, 0x3aa38a), ((.64, .02, .38), .5, 0x257a70), ((.12, -.5, .28), .38, 0x3aa38a)):
        body = ico(c, r, col, 1, (1.05, .95, .9), rng, .12, smooth=False)
        P.append(body)
        cap = snowcap(body, rng, .6, r * .1, r * .36)
        if cap: P.append(cap)
    for x, y, z in ((-.2, -.68, .66), (-.02, -.75, .5), (.62, -.45, .48), (-.82, -.38, .42), (.4, -.66, .6)):
        P.append(ico((x, y, z), .095, BERRY, 1, smooth=True))
    return P

def fallen_log(rng):
    P = []
    pts = [(-1.9, 0, .5), (-.6, .06, .47), (.7, -.02, .5), (1.85, .05, .53)]
    body = tube(pts, [.5, .46, .48, .45], 9, lambda i, j: BARK if j % 3 else BARK_D, smooth=False, cap0=True)
    P.append(body)
    cap = snowcap(body, rng, .55, .11, .26)
    if cap: P.append(cap)
    for x, y, z, r, s in ((-1.9, 0, .5, .5, -1), (1.85, .05, .53, .45, 1)):
        d = V((s, 0, 0))
        rr = [ring(V((x, y, z)) + d * o, r * k, 9, .0, d) for o, k in ((0.0, 1.0), (.015, .8), (.03, .36))]
        P.append(loft(rr + [[V((x, y, z)) + d * .035]], lambda i, j: (BARK_D, CUT, 0xc98e58)[i], False, True, False))
    P.append(tube([(.35, -.2, .7), (.6, -.62, 1.02), (.66, -.8, 1.35)], [.2, .15, .13], 6, BARK, smooth=False))
    P.append(tube([(.66, -.8, 1.33), (.665, -.805, 1.37)], [.13, .12], 6, CUT, smooth=False))
    P.append(loft([ring((-.9, -.5, .5), .2, 7, 0, (0, -1, .5)), [V((-.9, -.68, .62))]], CORAL, True, True, False))   # shelf fungus
    P.append(loft([ring((-.62, -.5, .34), .15, 7, 0, (0, -1, .5)), [V((-.62, -.64, .44))]], MUSTARD, True, True, False))
    P.append(lump((0, 0, 0), 2.1, .8, .14, rng, SNOW, 10))
    return P

# key, kind, theme, builder
KIT = [
    ('pine_young', 'tree', 'snow', lambda r: pine(r, 2.3, 1.0, 2, 6, PINE_L, droop=.06, base=.17)),
    ('pine_classic', 'tree', 'snow', lambda r: pine(r, 4.3, 1.75, 3, 6, PINE)),
    ('pine_tall', 'tree', 'snow', lambda r: pine(r, 6.4, 1.6, 4, 5, PINE_T, droop=.14, taper=.5)),
    ('pine_old_wide', 'tree', 'snow', lambda r: pine(r, 4.7, 2.4, 3, 7, PINE_D, droop=.13, base=.26, taper=.5)),
    ('pine_crooked', 'tree', 'snow', lambda r: pine(r, 4.2, 1.7, 3, 6, PINE, bend=.34, taper=.7, bobble=True)),
    ('tree_bare_a', 'tree', 'snow', lambda r: bare_tree(r, 'a')),
    ('tree_bare_b', 'tree', 'snow', lambda r: bare_tree(r, 'b')),
    ('birch_single', 'tree', 'snow', lambda r: birch(r, 4.4, 3, MUSTARD)),
    ('birch_twin', 'tree', 'snow', lambda r: birch(r, 4.8, 4, MUSTARD)),
    ('tree_dead', 'tree', 'spooky', lambda r: bare_tree(r, 'dead')),
    ('cactus', 'plant', 'desert', cactus),
    ('palm', 'tree', 'desert', palm),
    ('mushroom_giant', 'plant', 'fantasy', mushroom),
    ('tree_candy', 'tree', 'candy', candy_tree),
    ('rock_small', 'rock', 'snow', lambda r: rock(r, 's')),
    ('rock_medium', 'rock', 'snow', lambda r: rock(r, 'm')),
    ('rock_tall', 'rock', 'snow', lambda r: rock(r, 'tall')),
    ('rock_large', 'rock', 'snow', lambda r: rock(r, 'l')),
    ('rock_huge', 'rock', 'snow', lambda r: rock(r, 'xl')),
    ('ice_spire', 'ice', 'ice', lambda r: crystals(r, 'a')),
    ('ice_fan', 'ice', 'ice', lambda r: crystals(r, 'b')),
    ('ice_bed', 'ice', 'ice', lambda r: crystals(r, 'c')),
    ('ice_arch', 'arch', 'ice', ice_arch),
    ('cliff_wall_a', 'cliff', 'snow', lambda r: cliff(r, 0)),
    ('cliff_wall_b', 'cliff', 'snow', lambda r: cliff(r, 1)),
    ('peak_twin', 'peak', 'snow', lambda r: mountain(r, 'a')),
    ('peak_horn', 'peak', 'snow', lambda r: mountain(r, 'b')),
    ('peak_range', 'peak', 'snow', lambda r: mountain(r, 'c')),
    ('snow_bank', 'ground', 'snow', snow_bank),
    ('bush_frozen', 'plant', 'snow', bush),
    ('log_fallen', 'prop', 'snow', fallen_log),
]
BUDGET = {'tree': 260, 'rock': 120, 'cliff': 500, 'peak': 500, 'arch': 500, 'ice': 200, 'plant': 500, 'ground': 130, 'prop': 400}

# ---- bake + export -----------------------------------------------------------
def lin(h):
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return [f((h >> s & 255) / 255) for s in (16, 8, 0)]

def jitter_hex(h, rng):
    hh, l, s = colorsys.rgb_to_hls(*[(h >> sh & 255) / 255 for sh in (16, 8, 0)])
    if h in (SNOW, SNOW2): return h
    r, g, b = colorsys.hls_to_rgb((hh + rng[0]) % 1, min(1, l * (1 + rng[1])), s)
    return int(r * 255) << 16 | int(g * 255) << 8 | int(b * 255)

def new_mesh(name, verts, faces, smooth):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    for p, s in zip(me.polygons, smooth): p.use_smooth = s
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob

def material():
    m = bpy.data.materials.get('nature')
    if m: return m
    m = bpy.data.materials.new('nature'); m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Color'
    nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    b.inputs['Specular IOR Level'].default_value = 0.1
    return m

def build(key, parts, rng):
    verts, faces, cols, smooth, shade = [], [], [], [], []
    for p in parts:
        z0, z1 = min(v.z for v in p[0]), max(v.z for v in p[0])
        base = len(verts)
        verts += p[0]
        j = (rng.uniform(-.012, .012), rng.uniform(-.06, .06))
        for f, c in zip(p[1], p[2]):
            hc = jitter_hex(c, j)
            fv = rng.uniform(.88, 1.12) if c in (ROCK, ROCK_D, ROCK_W) else rng.uniform(.95, 1.05)
            for i in range(1, len(f) - 1):       # fan triangulation: exact tri count
                tri = (f[0], f[i], f[i + 1])
                if max(p[0][k].z for k in tri) < 1e-3: continue      # lies on the ground, never seen
                faces.append([base + k for k in tri]); cols.append(hc); smooth.append(p[3])
                val = 1 if p[3] else fv                 # flat parts: slight value change per facet
                t = [(p[0][k].z - z0) / ((z1 - z0) or 1) for k in tri]
                shade.append([val * (1.22 - .62 * min(1, x * 2.1) if len(p) > 4 else .84 + .24 * x) for x in t])
    # origin: bottom centre of the footprint; nothing below the ground
    verts = [V((v.x, v.y, max(v.z, 0.0))) for v in verts]
    if not key.startswith('cliff'):              # cliffs keep x=+-4 / their own depth origin so tiles line up
        cx = (min(v.x for v in verts) + max(v.x for v in verts)) / 2
        cy = (min(v.y for v in verts) + max(v.y for v in verts)) / 2
        verts = [v - V((cx, cy, 0)) for v in verts]
    ob = new_mesh(key, verts, faces, smooth)
    ob.data.set_sharp_from_angle(angle=math.radians(50))
    return ob, verts, faces, cols, shade

def bake(ob, verts, faces, cols, shade, kind):
    H = max(v.z for v in verts)
    # AO bake proxy: every corner pulled toward its face centre so corners buried in a neighbouring part don't go black
    pv, pf = [], []
    for f in faces:
        c = (verts[f[0]] + verts[f[1]] + verts[f[2]]) / 3
        b = len(pv)
        pv += [verts[i].lerp(c, 0.14) for i in f]
        pf.append([b, b + 1, b + 2])
    proxy = new_mesh('proxy', pv, pf, [False] * len(pf))
    proxy.data.materials.append(material())
    att = proxy.data.color_attributes.new('ao', 'FLOAT_COLOR', 'CORNER')
    proxy.data.color_attributes.active_color = att
    s = max(H, 6) * 8
    ground = new_mesh('ground', [V((-s, -s, -.01)), V((s, -s, -.01)), V((s, s, -.01)), V((-s, s, -.01))], [[0, 1, 2, 3]], [False])
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.seed = 1
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.light_settings.distance = min(H * 0.3, 3.0) if kind != 'peak' else H * .25
    ob.hide_render = True
    bpy.ops.object.select_all(action='DESELECT')
    proxy.select_set(True); bpy.context.view_layer.objects.active = proxy
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    ao = [d.color[0] for d in proxy.data.color_attributes['ao'].data]
    ob.hide_render = False
    out = ob.data.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER')
    norms = [n.vector.copy() for n in ob.data.corner_normals]
    shadow = (0.42, 0.55, 0.95)                  # cool shadow tint
    for li, loop in enumerate(ob.data.loops):
        v = verts[loop.vertex_index]
        c = lin(cols[li // 3])
        snow = cols[li // 3] in (SNOW, SNOW2)
        occ = max(0.0, 1.0 - ao[li]) * (0.55 if snow else 0.82)
        grad = 0.8 + 0.24 * min(1, v.z / (H or 1)) ** 0.8      # soft top light
        grad *= 1 + 0.07 * norms[li].z
        if not snow: grad *= shade[li // 3][li % 3]
        rgb = [min(1.0, c[k] * grad * (1 - occ * (1 - shadow[k] * 0.55))) for k in range(3)]
        out.data[li].color = (*rgb, 1)
    ob.data.color_attributes.active_color = out
    ob.data.color_attributes.render_color_index = 0
    bpy.data.objects.remove(proxy); bpy.data.objects.remove(ground)

def export(ob, path):
    ob.data.materials.clear(); ob.data.materials.append(material())
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', use_selection=True, export_yup=True, export_normals=True,
                              export_texcoords=False, export_vertex_color='MATERIAL', export_animations=False)

def leaks(verts, faces):
    """share of view rays (24 directions, 4 to 60 degrees up) that hit a back face first: holes a FrontSide material would show."""
    tree = BVHTree.FromPolygons(verts, faces)
    c = V([(min(v[i] for v in verts) + max(v[i] for v in verts)) / 2 for i in range(3)])
    R = max((v - c).length for v in verts)
    hit = bad = 0
    for k in range(24):
        a, e = TAU * k / 24, math.radians((4, 20, 40, 60)[k % 4])
        d = V((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); u = d.cross(UP).normalized(); w = u.cross(d)
        for i in range(60):
            for j in range(60):
                _, n, _, _ = tree.ray_cast(c + d * R * 2 + u * R * (i / 29.5 - 1) + w * R * (j / 29.5 - 1), -d)
                if n: hit += 1; bad += n.dot(d) < 0
    return bad / hit

def check(path, entry, verts, faces):
    raw = path.read_bytes()
    n = int.from_bytes(raw[12:16], 'little')
    j = json.loads(raw[20:20 + n])
    assert len(j['meshes']) == 1 and len(j['meshes'][0]['primitives']) == 1 and len(j['materials']) == 1 and len(j['nodes']) == 1, entry['key']
    pr = j['meshes'][0]['primitives'][0]
    assert 'COLOR_0' in pr['attributes'] and 'COLOR_1' not in pr['attributes'], entry['key']
    pos = j['accessors'][pr['attributes']['POSITION']]
    lo, hi = pos['min'], pos['max']
    assert abs(lo[1]) < 1e-4, (entry['key'], 'not on the ground', lo)
    if entry['kind'] != 'cliff': assert max(abs(lo[i] + hi[i]) for i in (0, 2)) < 1e-3, (entry['key'], 'not centred')
    assert j['accessors'][pr['indices']]['count'] // 3 == entry['tris'] <= BUDGET[entry['kind']], (entry['key'], entry['tris'])
    for a in pr['attributes'].values():
        ac = j['accessors'][a]; bv = j['bufferViews'][ac['bufferView']]
        if ac['componentType'] == 5126:
            at = 28 + n + bv.get('byteOffset', 0)
            assert all(map(math.isfinite, memoryview(raw[at:at + bv['byteLength']]).cast('f'))), (entry['key'], 'NaN')
    bad = leaks(verts, faces)
    assert bad < 0.004, (entry['key'], 'see-through', round(bad, 4))
    return bad

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def main(only):
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = []
    for key, kind, theme, fn in KIT:
        reset()
        rng = random.Random(zlib.crc32(key.encode()))
        ob, verts, faces, cols, shade = build(key, fn(rng), rng)
        vs = [v.co for v in ob.data.vertices]
        entry = {'key': key, 'height_m': round(max(v.z for v in vs), 2), 'radius_m': round(max(math.hypot(v.x, v.y) for v in vs), 2),
                 'tris': len(faces), 'kind': kind, 'theme': theme}
        manifest.append(entry)
        if only and key not in only: continue
        bake(ob, verts, faces, cols, shade, kind)
        export(ob, OUT / f'{key}.glb')
        bad = check(OUT / f'{key}.glb', entry, verts, faces)
        print('KIT', key, entry['tris'], entry['height_m'], entry['radius_m'], f'leak {bad:.2%}', flush=True)
    (OUT / 'kit.json').write_text('[\n' + ',\n'.join(' ' + json.dumps(e) for e in manifest) + '\n]\n')

# ---- preview (renders the exported GLBs, so the export itself is what gets judged) ----
def studio(res, samples):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*lin(0xbfdcff), 1); bg.inputs['Strength'].default_value = 0.75
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy = 2.3; sun.data.color = lin(0xfff0dc); sun.data.angle = 0.2
    sun.rotation_euler = (math.radians(46), 0, math.radians(-32))
    sc.collection.objects.link(sun)
    g = new_mesh('floor', [V((-900, -900, -.0005)), V((900, -900, -.0005)), V((900, 900, -.0005)), V((-900, 900, -.0005))], [[0, 1, 2, 3]], [False])
    m = bpy.data.materials.new('snowfloor'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*lin(0xdbe7f7), 1)
    g.data.materials.append(m)

def load(key):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(OUT / f'{key}.glb'))
    ob = next(o for o in bpy.data.objects if o not in before and o.type == 'MESH')
    for mat in ob.data.materials:        # backfaces magenta: the game draws FrontSide, so winding bugs must show
        nt = mat.node_tree
        outn = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
        surf = outn.inputs['Surface'].links[0].from_socket
        geo = nt.nodes.new('ShaderNodeNewGeometry'); em = nt.nodes.new('ShaderNodeEmission'); mix = nt.nodes.new('ShaderNodeMixShader')
        em.inputs['Color'].default_value = (1, 0, 1, 1)
        nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac']); nt.links.new(surf, mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], outn.inputs['Surface'])
    return ob

def shoot(obs, path, az=28, el=20):
    pts = [o.matrix_world @ V(c) for o in obs for c in o.bound_box]
    c = (V([min(p[i] for p in pts) for i in range(3)]) + V([max(p[i] for p in pts) for i in range(3)])) / 2
    a, e = math.radians(az), math.radians(el)
    d = V((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    bpy.context.scene.collection.objects.link(cam); bpy.context.scene.camera = cam
    cam.data.lens = 70; cam.data.clip_end = 5000
    q = d.to_track_quat('Z', 'Y'); cam.rotation_euler = q.to_euler()
    sc = bpy.context.scene
    asp = sc.render.resolution_x / sc.render.resolution_y
    tx = 18 / 70 * min(1, asp); ty = 18 / 70 * min(1, 1 / asp)
    inv = q.to_matrix().inverted()
    dist = max(max(abs(l.x) / tx, abs(l.y) / ty) + l.z for l in (inv @ (p - c) for p in pts)) * 1.08
    cam.location = c + d * dist
    sc.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam)

SHEET = """
import sys, json, math
from PIL import Image, ImageDraw, ImageFont
d, kit = sys.argv[1], json.load(open(sys.argv[2])); W, C = 360, 6
s = Image.new('RGB', (C * W, math.ceil(len(kit) / C) * W), 'white')
for i, e in enumerate(kit):
    x, y = i % C * W, i // C * W
    s.paste(Image.open(f"{d}/cells/{e['key']}.png").convert('RGB'), (x, y))
    ImageDraw.Draw(s).text((x + 8, y + 6), f"{e['key']}  {e['tris']}t  {e['height_m']}m", fill=(20, 30, 60), font=ImageFont.load_default(size=17))
s.save(f"{d}/sheet.png")
# phone-size check: every model about 60 px tall
p = Image.new('RGB', (11 * 76, math.ceil(len(kit) / 11) * 76), 'white')
for i, e in enumerate(kit):
    p.paste(Image.open(f"{d}/cells/{e['key']}.png").convert('RGB').resize((74, 74), 1), (i % 11 * 76, i // 11 * 76))
p.save(f"{d}/small.png")
"""

def preview(dirp, only):
    dirp = Path(dirp); (dirp / 'cells').mkdir(parents=True, exist_ok=True)
    for e in json.loads((OUT / 'kit.json').read_text()):
        if only and e['key'] not in only: continue
        reset(); studio((360, 360), 20)
        shoot([load(e['key'])], dirp / 'cells' / f"{e['key']}.png")
    subprocess.run(['python3', '-I', '-c', SHEET, str(dirp), str(OUT / 'kit.json')], check=True)  # system python has PIL

def heroes(dirp, only):
    """larger singles + one staged scene at true relative scale."""
    dirp = Path(dirp)
    for k in () if only else ('pine_classic', 'mushroom_giant', 'ice_arch', 'cliff_wall_a', 'peak_twin', 'rock_huge'):
        reset(); studio((900, 900), 32); shoot([load(k)], dirp / f'hero_{k}.png')
    reset(); studio((1400, 800), 32)
    obs = []
    def put(k, x, y, rz=0.0):
        o = load(k); o.rotation_mode = 'XYZ'; o.location = (x, y, 0); o.rotation_euler = (0, 0, rz); obs.append(o)
    for i in range(-2, 3): put('cliff_wall_a' if i % 2 == 0 else 'cliff_wall_b', i * 8, 9)
    for k, x, y in (('pine_classic', -9, 2), ('pine_tall', -11.5, 4), ('pine_young', -7.5, 0), ('pine_old_wide', 9.5, 3), ('birch_twin', 6, 4), ('rock_large', -4, 3),
                    ('ice_arch', 0, 4), ('bush_frozen', 4, 0), ('log_fallen', -2.5, -2), ('snow_bank', 8, -1), ('tree_bare_a', 13, 2), ('pine_crooked', 12, 5),
                    ('rock_medium', 3, -2), ('ice_spire', -6, 4)):
        put(k, x, y)
    bpy.context.view_layer.update()
    shoot(obs[5:], dirp / 'scene.png', az=12, el=17)

if __name__ == '__main__':
    args = sys.argv[1:]
    opt = lambda f: args[args.index(f) + 1] if f in args else None
    only = set(opt('--only').split(',')) if opt('--only') else None
    main(only)
    if opt('--preview'):
        preview(opt('--preview'), only)
        if not only: heroes(opt('--preview'), only)
