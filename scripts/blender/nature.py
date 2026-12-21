"""PATPAT nature kit. Run: <bpy python> scripts/blender/nature.py [--preview DIR] [--only key,key]
Writes assets-src/nature/<key>.glb + kit.json. Procedural and deterministic. Blender Z-up, front = -Y (GLB: Y-up, front +Z)."""
import bpy, bmesh, colorsys, json, math, random, subprocess, sys, zlib
from pathlib import Path
from mathutils import Vector, Matrix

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

def snowcap(p, rng, thr=0.45, thick=0.1, drip=0.2, col=SNOW, zmin=-1e9):
    """thick snow over every upward face of part p, with a pointed drip on each boundary edge."""
    verts, faces = p[0], p[1]
    fn = []
    for f in faces:
        a, b, c = verts[f[0]], verts[f[1]], verts[f[2]]
        fn.append((b - a).cross(c - a).normalized())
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
                lift = thick * (0.55 if k in bverts else 1.25)
                top[k] = add(verts[k] + UP * lift + vn[k].normalized() * thick * 0.25)
        of.append([top[k] for k in faces[i]])
    for (i, a, b), other in border:
        for k in (a, b):
            if k not in low: low[k] = add(verts[k] + vn[k].normalized() * thick * 0.2)
        n = fn[other[0]] if other else fn[i]
        down = (-UP - n * n.dot(-UP))
        down = down.normalized() if down.length > 1e-3 else V((0, 0, -1))
        t = rng.uniform(0.3, 0.7)
        m = add(verts[a].lerp(verts[b], t) + down * drip * rng.uniform(0.25, 1.0) + n * thick * 0.18)
        of += [[top[b], top[a], m], [top[a], low[a], m], [m, low[b], top[b]]]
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
def pine(rng, H, R, tiers, n, green, lean=0.0, snowk=1.0, trunk=BARK):
    P = []
    base = H * 0.17
    off = lambda z: V((lean * (z / H) ** 2 * H, 0, 0))
    P.append(tube([(0, 0, 0), (0, 0, base * 0.35), off(H * .4) + V((0, 0, H * .4))], [R * 0.32, R * 0.21, R * 0.14], 6, trunk, cap0=True))
    z, span = base, H - base
    for t in range(tiers):
        f = t / tiers
        r = R * (1 - f * 0.66) * rng.uniform(0.94, 1.06)
        z0 = base + span * f * 0.86
        z1 = min(H, z0 + span / tiers * (1.75 if t < tiers - 1 else 1.0))
        if t == tiers - 1: z1 = H
        h = z1 - z0
        ph = rng.uniform(0, TAU)
        o = off(z0)
        m = 2 * n
        rad = [r if i % 2 == 0 else r * 0.74 for i in range(m)]
        dz = [(-h * 0.07 if i % 2 == 0 else h * 0.09) + rng.uniform(-.02, .02) * h for i in range(m)]
        ang = [ph + TAU * i / m for i in range(m)]
        def pt(rr, zz, i): return o + V((math.cos(ang[i]) * rr, math.sin(ang[i]) * rr, zz))
        rim = [pt(rad[i], z0 + dz[i], i) for i in range(m)]
        apex = off(z1) + V((0, 0, z1))
        P.append(loft([[o + V((0, 0, z0 + h * 0.2))], rim, [apex]], lambda i, j: PINE_D if i == 0 else green, False, False, False))
        # snow: thick cap over the upper part of the tier, long drips on the bough tips
        cover = [(0.74 if i % 2 == 0 else 0.46) * snowk * rng.uniform(.85, 1.12) for i in range(m)]
        def on_cone(i, k, out):
            a = apex.lerp(rim[i], k)
            radial = V((math.cos(ang[i]), math.sin(ang[i]), 0))
            return a + radial * out * r + UP * out * r * 0.5
        edge = [on_cone(i, min(cover[i], 0.9), 0.14) for i in range(m)]
        tuck = [on_cone(i, min(cover[i] + 0.06, 0.97), 0.0) for i in range(m)]
        P.append(loft([[apex + UP * h * 0.1], edge, tuck], SNOW, True, False, False))
    return P

def bare_tree(rng, H, spread, col, forks, snow=True, twist=0.1, dead=False):
    P, R = [], H * 0.105
    def bez(a, d, L, r, depth):
        d = V(d).normalized()
        mid = a + d * L * 0.5 + V((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-.3, .5))) * L * twist
        end = a + d * L + UP * L * 0.12
        blunt = dead and depth == 0
        P.append(tube([a, mid, end], [r, r * 0.84, r * (0.62 if depth else 0.3 if dead else 0.55)], 5 if depth else 4, col, tip=(depth == 0 and dead), cap0=False))
        if snow and depth:
            flatd = V((d.x, d.y, 0))
            if flatd.length > 0.35:
                ang = math.atan2(d.y, d.x)
                P.append(xf(lump((0, 0, 0), L * 0.34, r * 1.35, r * 1.5, rng, n=5, low=True, base=True), mid + UP * r * 0.55, (0, -math.atan2((end - a).z, V((end.x - a.x, end.y - a.y, 0)).length), ang)))
        return mid, end
    top = V((rng.uniform(-.04, .04) * H, 0, H * 0.42))
    P.append(tube([(0, 0, 0), (0, 0, H * 0.06), (top.x * .3 + H * twist * .35, 0, H * .24), top], [R * 1.9, R * 1.15, R, R * 0.82], 6, col, cap0=True))
    start = rng.uniform(0, TAU)
    for k in range(forks):
        a = start + TAU * k / forks + rng.uniform(-.3, .3)
        lead = k == 0
        d = V((math.cos(a) * spread * (0.3 if lead else 1), math.sin(a) * spread * (0.3 if lead else 1), 1.0 if lead else rng.uniform(.55, .9)))
        root = top - UP * (0 if lead else rng.uniform(0, H * 0.1))
        mid, end = bez(root, d, H * (0.46 if lead else rng.uniform(.34, .42)), R * (0.8 if lead else 0.68), 1)
        for s in (rng.choice((-1, 1)),):
            a2 = a + s * rng.uniform(.8, 1.4)
            bez(mid, (math.cos(a2) * .8, math.sin(a2) * .8, rng.uniform(.5, 1.0)), H * rng.uniform(.17, .24), R * 0.46, 0)
    P.append(lump((0, 0, 0), R * 3.0, R * 2.6, R * 0.9, rng, n=6, low=True))
    if dead:  # hollow knot on the front face
        P.append(ico((H * 0.02, -R * 0.9, H * 0.22), R * 0.55, 0x2b1d24, 1, (0.8, 0.45, 1.2), smooth=False))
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
    def limb(path, r, n=12):
        star = lambda k: [r * k, r * k * 0.82]
        dome = V(path[-1]); d = (dome - V(path[-2])).normalized()
        pts = [V(p) for p in path] + [dome + d * r * 0.55, dome + d * r * 0.9]
        rad = [star(1.0)] * len(path) + [star(0.78), star(0.4)]
        P.append(tube(pts, rad, n, CACTUS, smooth=False, cap0=False))
    limb([(0, 0, 0), (0, 0, 1.4), (0, 0, H - .45)], 0.45)
    limb([(0.2, 0, 1.25), (0.82, 0, 1.3), (1.0, 0, 1.6), (1.0, 0, 2.35)], 0.26, 8)
    limb([(-0.2, 0, 1.75), (-0.72, 0, 1.8), (-0.88, 0, 2.05), (-0.88, 0, 2.55)], 0.23, 8)
    for c, r in (((0, 0, H + 0.0), 0.24), ((1.0, -0.02, 2.62), 0.16)):  # blossoms
        P.append(loft([ring(c, r * 0.5, 6), ring(V(c) + UP * r * .6, [r * 1.3, r * .7], 12), [V(c) + UP * r * .55]], lambda i, j: PINK if i == 0 else MUSTARD, False, False, False))
    P.append(lump((0, 0, 0), 1.0, 0.85, 0.22, rng, SAND, 9))
    P.append(ico((0.72, -0.52, 0.1), 0.24, 0xc98a66, 1, (1.2, 1, .8), rng, .15, smooth=False))
    return P

def palm(rng):
    P = []
    H = 4.3
    pts, rad = [], []
    for i in range(4):
        t = i / 3
        c = V((0.9 * t * t - 0.3, 0, H * t))
        r = 0.36 - 0.12 * t
        pts += [c, c + V((0.02 * t, 0, H / 3 * 0.82))] if i < 3 else [c]
        rad += [r * 0.86, r * 1.18] if i < 3 else [r]
    P.append(tube(pts, rad, 5, lambda i, j: PALM_T if i % 2 == 0 else 0x8f5c3c, smooth=False, cap0=True))
    top = pts[-1]
    for k in range(6):
        a = TAU * k / 6 + 0.25
        d = V((math.cos(a), math.sin(a), 0)); side = V((-d.y, d.x, 0))
        L = 1.9 * rng.uniform(.88, 1.1); lift = rng.uniform(.35, .75)
        spine = [top, top + d * L * .33 + UP * lift * .8, top + d * L * .7 + UP * lift * .55, top + d * L + UP * (lift * .3 - .75)]
        w = [0.14, 0.66, 0.52, 0.0]
        rings = [[spine[i] + side * w[i], spine[i] + UP * 0.12, spine[i] - side * w[i], spine[i] - UP * 0.03] for i in range(3)] + [[spine[3]]]
        P.append(loft(rings, lambda i, j: (PALM if j in (0, 1) else 0x1f8450), False, True, False))
    for k in range(2):
        a = TAU * k / 3 - 2.2
        P.append(ico(top + V((math.cos(a) * .2, math.sin(a) * .2, -.14)), 0.19, 0x8a5530, 1, smooth=True))
    P.append(lump((-0.3, 0, 0), 0.95, 0.85, 0.2, rng, SAND, 6, low=True))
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
    for a, t, s in ((-1.9, .3, .34), (-0.6, .55, .27), (-2.9, .62, .22), (0.55, .2, .3), (2.0, .4, .28), (-1.35, .76, .17), (3.9, .15, .2)):
        p, n = surf(a, t)
        P.append(loft([ring(p - n * .02, s, 7, 0, n), ring(p + n * .09, s * .82, 7, 0, n), [p + n * .13]], CREAM, True, False, False))
    P.append(lump((0.14, 0, 3.52), 0.78, 0.72, 0.3, rng, SNOW, 9, base=True))
    for x, y, h, r in ((-0.9, -0.4, 0.5, 0.34), (0.85, -0.55, 0.32, 0.23)):  # babies
        P.append(tube([(x, y, 0), (x, y, h)], [r * .5, r * .34], 5, CREAM))
        P.append(loft([ring((x, y, h - .02), r, 7), ring((x, y, h + r * .45), r * .8, 7), [V((x, y, h + r * .85))]], TEAL, True, True, False))
    P.append(lump((0, 0, 0), 1.2, 1.05, 0.2, rng, SNOW, 9))
    return P

def candy_tree(rng):
    P = []
    zs = [0, .65, 1.3, 1.95, 2.6]
    n = 6
    rings = [ring((0, 0, z), 0.27 if i == 0 else 0.2, n, i * TAU / n * 1.0) for i, z in enumerate(zs)]
    P.append(loft(rings, lambda i, j: CORAL if (j // 2) % 2 == 0 else CREAM, True))
    def swirl(c, r, a, b, n=8, lats=(-.95, -.32, .32, .95)):
        rr = [ring(c + UP * r * math.sin(l), r * math.cos(l), n, k * math.pi / n) for k, l in enumerate(lats)]
        rr = [[c - UP * r]] + rr + [[c + UP * r]]
        P.append(loft(rr, lambda i, j: a if (j + i) % 4 < 2 else b, True, False, False))
    swirl(V((0, 0, 3.35)), 1.05, TEAL, CREAM)
    for x, y, z, r, a in ((-0.95, -0.1, 2.3, 0.55, PINK), (1.0, 0.05, 2.0, 0.46, MUSTARD)):
        P.append(tube([(0, 0, z - .65), (x * .6, y * .6, z - .45), (x, y, z - .1)], [0.14, 0.11, 0.1], 5, CREAM))
        swirl(V((x, y, z + r * .35)), r * 1.08, a, CREAM, 6, (-.55, .55))
    P.append(lump((0, 0, 4.3), 0.62, 0.62, 0.26, rng, SNOW, 7, low=True, base=True))
    P.append(lump((0, 0, 0), 0.9, 0.8, 0.22, rng, SNOW, 6, low=True))
    return P

# ---- rocks / ice -------------------------------------------------------------
def boulder(rng, c, sx, sy, sz, npts, col, snow=True, thick=None, tilt=0.0):
    pts = []
    for i in range(npts):
        # fibonacci directions, squared-off: chunky facets instead of a ball
        z = 1 - 2 * (i + 0.5) / npts
        a = i * 2.39996 + rng.uniform(-.35, .35)
        q = math.sqrt(max(0, 1 - z * z))
        d = V((math.cos(a) * q, math.sin(a) * q, z))
        d = V([math.copysign(abs(v) ** 0.72, v) for v in d]) * rng.uniform(.82, 1.12)
        p = V((d.x * sx, d.y * sy, d.z * sz * 0.62))
        p.z += p.x * tilt
        pts.append(V(c) + V((p.x, p.y, max(0.0, p.z + sz * 0.4))))
    shades = [col, col, ROCK_D if col == ROCK else col]
    body = hull(pts, col)
    body[2] = [rng.choice(shades) for _ in body[1]]
    out = [body]
    if snow:
        t = thick or sz * 0.085
        cap = snowcap(body, rng, 0.56 if sz > .9 else 0.7, t, t * 3.4, zmin=c[2] + sz * 0.45)
        if cap: out.append(cap)
    return out

def rock(rng, kind):
    if kind == 's':
        return boulder(rng, (0, 0, 0), .55, .48, .6, 11, ROCK) + boulder(rng, (.55, -.22, 0), .22, .2, .24, 8, ROCK_D, False)
    if kind == 'm':
        return boulder(rng, (0, 0, 0), .8, .72, 1.55, 13, ROCK_W, tilt=.3) + boulder(rng, (-.85, -.25, 0), .55, .5, .85, 9, ROCK)
    if kind == 'tall':
        return boulder(rng, (0, 0, 0), .85, .75, 3.1, 14, ROCK) + boulder(rng, (.8, -.35, 0), .55, .5, 1.25, 9, ROCK_D) + [lump((0, 0, 0), 1.45, 1.15, .2, rng, low=True)]
    if kind == 'l':
        return boulder(rng, (-.35, .1, 0), 1.7, 1.35, 1.9, 14, ROCK, tilt=-.12) + boulder(rng, (1.45, -.35, 0), .9, .8, 1.15, 8, ROCK_W) + [lump((0, -.1, 0), 2.45, 1.7, .25, rng, n=7, low=True)]
    return (boulder(rng, (0, .3, 0), 2.2, 1.9, 6.0, 15, ROCK, thick=.34, tilt=.12) + boulder(rng, (-2.3, -.3, 0), 1.4, 1.3, 3.5, 8, ROCK_D, False, tilt=-.2)
            + boulder(rng, (2.45, -.6, 0), 1.25, 1.15, 1.6, 8, ROCK_W, False) + [lump((0, -.2, 0), 4.0, 2.7, .4, rng, n=8, low=True)])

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
        spec = [(math.cos(k * 2.4) * (.25 + k * .17), math.sin(k * 2.4) * (.2 + k * .12), rng.uniform(.6, 1.15), rng.uniform(.2, .34), math.cos(k * 2.4) * .5, math.sin(k * 2.4) * .5) for k in range(7)]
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
        rad.append([.98 * k, .78 * k, .9 * k])
    body = tube(path, rad, 7, lambda i, j: ICE_D if i % 2 else (ICE_L if j == 4 else ICE), smooth=False, cap0=True)
    P.append(body)
    cap = snowcap(body, rng, 0.6, .17, .5, zmin=2.6)
    if cap: P.append(cap)
    for x, L, r in ((-2.0, .9, .2), (-1.1, .55, .15), (-.1, 1.25, .25), (.75, .65, .17), (1.8, .95, .21)):
        a = math.acos(max(-1, min(1, -x / W)))
        z = math.sin(a) * H - .98 * (1 - math.sin(a) * .42) * .7
        P.append(loft([ring((x, 0, z + .12), r, 5), [V((x, 0, z - L))]], lambda i, j: ICE_L if j % 2 else ICE, False, True, False))
    for s in (-1, 1):
        P.append(crystal((s * (W + .55), -.55, 0), (s * .45, -.2, 1), 1.5, .34, ICE))
        P.append(crystal((s * (W - .5), -.7, 0), (-s * .25, -.3, 1), .9, .24, ICE_D))
        P.append(lump((s * W, -.1, 0), 1.6, 1.35, .42, rng, SNOW, 10))
    return P

# ---- cliffs and peaks --------------------------------------------------------
def cliff(rng, variant):
    """8 m wide wall tile. Columns at x=+-4 use one shared profile, so any A/B order joins without gaps."""
    W, H = 8.0, 5.0
    xs = [-4, -2.7, -1.35, 0, 1.35, 2.7, 4]
    levels = [0, .22, .27, .58, .63, 1.0]                        # fraction of height; pairs make ledges
    depth = [-1.25, -1.0, -.45, -.35, .12, .2]                   # -Y is the front
    seam = lambda j: V((0, depth[j], levels[j] * H))
    grid = []
    for i, x in enumerate(xs):
        col = []
        edge = i in (0, len(xs) - 1)
        bulge = 0 if edge else rng.uniform(-.4, .35) + (0.55 if (i + variant) % 2 else -.45)
        hk = 1 if edge else rng.uniform(.78, 1.22)
        for j in range(len(levels)):
            p = seam(j) + V((x, 0, 0))
            if not edge:
                p += V((rng.uniform(-.3, .3), bulge + rng.uniform(-.18, .18), 0))
                p.z = 0 if j == 0 else levels[j] * H * hk + rng.uniform(-.12, .12)
            col.append(p)
        grid.append(col)
    tri_cols = lambda j: ROCK_W if j in (1, 3) else (ROCK_D if j == 0 else ROCK)
    P = []
    verts = [p for c in grid for p in c]
    nl = len(levels)
    faces, cols = [], []
    for i in range(len(xs) - 1):
        for j in range(nl - 1):
            a, b, c, d = i * nl + j, (i + 1) * nl + j, (i + 1) * nl + j + 1, i * nl + j + 1
            tris = [[a, b, c], [a, c, d]] if (i + j) % 2 else [[a, b, d], [b, c, d]]
            faces += tris
            shade = tri_cols(j) if (i + variant) % 2 or j in (1, 3) else ROCK_D
            cols += [shade, shade if rng.random() < .7 else ROCK]
    face = part(verts, faces, cols, False, fix=False)
    P.append(face)
    for j in (1, 3):                                             # snow on the two ledges
        rows = [[], [], []]
        for i in range(len(xs)):
            lo, hi = grid[i][j], grid[i][j + 1]
            edge = i in (0, len(xs) - 1)
            t = .16 if edge else rng.uniform(.12, .26)
            rows[0].append(lo + V((0, -.12, -.06 if edge else -rng.uniform(.0, .4))))
            rows[1].append(lo + V((0, -.16, t)))
            rows[2].append(hi + V((0, .02, t * .6)))
        P.append(loft(rows, SNOW, True, False, False, closed=False))
    top = [g[-1] for g in grid]                                  # deep snow crown with drips
    front, lip, mid, back = [], [], [], []
    for i, p in enumerate(top):
        edge = i in (0, len(xs) - 1)
        front.append(p + V((0, -.12, -.5 if edge else -rng.uniform(.25, 1.0))))
        lip.append(p + V((0, -.34, .14)))
        mid.append(p + V((0, .25, .62 if edge else rng.uniform(.5, .95))))
        back.append(V((p.x, 2.0, p.z + (.1 if edge else rng.uniform(-.2, .3)))))
    P.append(loft([front, lip, mid, back], SNOW, True, False, False, closed=False))
    for i, s in ((0, -1), (-1, 1)):                              # close the crown's ends
        e = [top[i], front[i], lip[i], mid[i], back[i], V((s * 4, 2.0, top[i].z))]
        P.append(part(e, [list(range(6))[::-1] if s > 0 else list(range(6))], SNOW, fix=False))
    foot = [[V((x, -1.95 + (0 if i in (0, 6) else rng.uniform(-.3, .25)), 0)) for i, x in enumerate(xs)],
            [V((x, -1.55, .42 if i in (0, 6) else rng.uniform(.25, .7))) for i, x in enumerate(xs)],
            [V((x, -1.05, .2)) for x in xs]]
    P.append(loft(foot, SNOW2, True, False, False, closed=False))
    ends = [[V((s * 4, 2.0, 0))] for s in (-1, 1)]
    for k, s in enumerate((-1, 1)):                              # closed flanks + back (never a see-through)
        g = grid[0 if s < 0 else -1]
        for a, b in zip(g, g[1:]):
            P.append(part([a, b, V((s * 4, 2.0, b.z)), V((s * 4, 2.0, a.z))], [[3, 2, 1, 0] if s > 0 else [0, 1, 2, 3]], ROCK_D, fix=False))
    wall = [[V((p.x, 2.0, 0)) for p in back], back]              # back wall follows the crown, no slit
    P.append(loft(wall, ROCK_D, False, False, False, closed=False))
    for x, s in ((-1.9, .75), (2.2, .55)) if variant == 0 else ((1.0, .95),):
        P += boulder(rng, (x, -1.55, 0), s, s * .8, s * 1.25, 10, ROCK)
    if variant == 1:                                             # icicles off the upper ledge
        for t, L in ((.2, 1.1), (.5, .7), (.82, .9)):           # hung from the ledge's own edge
            q = grid[1][3].lerp(grid[2][3], t) + V((0, -.14, .06))
            x, y, z = q
            P.append(loft([ring((x, y, z), .24, 5), [V((x, y, z - L))]], lambda i, j: ICE_L if j % 2 else ICE, False, True, False))
    return P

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
    prof = [(-1.15, 0.0), (-.95, .42), (-.45, .8), (.15, .88), (.7, .55), (1.05, 0.0)]
    rows = [[] for _ in prof]
    for i, x in enumerate(xs):
        e = math.sin(math.pi * (i + .0) / 8) ** .55 if 0 < i < 8 else 0.0
        k = e * (1 + .28 * math.sin(i * 2.1) + rng.uniform(-.1, .1))
        for r, (y, z) in enumerate(prof):
            rows[r].append(V((x, y * (.35 + .65 * e) + .14 * math.sin(i * 1.4), z * k)))
    body = loft(rows, lambda r, i: SNOW2 if r == 0 else SNOW, True, False, False, closed=False)
    body = part(body[0], [f[::-1] for f in body[1]], body[2], True, fix=False)
    P = [body]
    for x, y, h in ((-1.2, -.95, .55), (-.95, -1.0, .38)):   # dry grass tuft, chunky
        for k in range(3):
            a = k * 2.1
            P.append(loft([ring((x + .1 * math.cos(a), y + .1 * math.sin(a), 0), .09, 4), [V((x + .28 * math.cos(a), y + .28 * math.sin(a), h))]], MUSTARD, False, False, False))
    return P

def bush(rng):
    P = []
    for c, r, col in (((0, 0, .55), .68, 0x2f8f7c), ((-.66, -.05, .34), .46, 0x3aa38a), ((.64, .02, .38), .5, 0x257a70), ((.12, -.5, .28), .38, 0x3aa38a)):
        body = ico(c, r, col, 1, (1.05, .95, .9), rng, .3, smooth=False)
        P.append(body)
        cap = snowcap(body, rng, .65, r * .1, r * .36)
        if cap: P.append(cap)
    for x, y, z in ((-.2, -.68, .66), (-.02, -.75, .5), (.62, -.45, .48), (-.82, -.38, .42), (.4, -.66, .6)):
        P.append(ico((x, y, z), .095, BERRY, 1, smooth=True))
    return P

def fallen_log(rng):
    P = []
    pts = [(-1.9, 0, .5), (-.6, .06, .47), (.7, -.02, .5), (1.85, .05, .53)]
    body = tube(pts, [.5, .46, .48, .45], 9, lambda i, j: BARK if j % 3 else BARK_D, smooth=False)
    P.append(body)
    cap = snowcap(body, rng, .55, .11, .26)
    if cap: P.append(cap)
    for x, y, z, r, s in ((-1.9, 0, .5, .5, -1), (1.85, .05, .53, .45, 1)):
        d = V((s, 0, 0))
        rr = [ring(V((x, y, z)) + d * o, r * k, 9, .0, d) for o, k in ((0.0, 1.0), (.015, .8), (.02, .52), (.03, .26))]
        P.append(loft(rr + [[V((x, y, z)) + d * .035]], lambda i, j: (BARK_D, CUT, 0xc98e58, CUT)[min(i, 3)], False, False, False))
    P.append(tube([(.35, -.2, .7), (.6, -.62, 1.02), (.66, -.8, 1.35)], [.2, .15, .13], 6, BARK, smooth=False))
    P.append(tube([(.66, -.8, 1.33), (.665, -.805, 1.37)], [.13, .12], 6, CUT, smooth=False))
    P.append(loft([ring((-.9, -.5, .5), .2, 7, 0, (0, -1, .5)), [V((-.9, -.68, .62))]], CORAL, True, True, False))   # shelf fungus
    P.append(loft([ring((-.62, -.5, .34), .15, 7, 0, (0, -1, .5)), [V((-.62, -.64, .44))]], MUSTARD, True, True, False))
    P.append(lump((0, 0, 0), 2.1, .8, .14, rng, SNOW, 10))
    return P

# key, kind, theme, builder
KIT = [
    ('pine_young', 'tree', 'snow', lambda r: pine(r, 2.3, .82, 3, 5, PINE_L)),
    ('pine_classic', 'tree', 'snow', lambda r: pine(r, 4.2, 1.45, 4, 5, PINE)),
    ('pine_tall', 'tree', 'snow', lambda r: pine(r, 6.2, 1.35, 5, 4, PINE_T)),
    ('pine_old_wide', 'tree', 'snow', lambda r: pine(r, 4.6, 2.05, 3, 7, PINE_D, snowk=1.1)),
    ('pine_crooked', 'tree', 'snow', lambda r: pine(r, 4.0, 1.3, 4, 5, PINE, lean=.3, snowk=1.15)),
    ('tree_bare_a', 'tree', 'snow', lambda r: bare_tree(r, 4.2, 1.15, BARK, 3)),
    ('tree_bare_b', 'tree', 'snow', lambda r: bare_tree(r, 3.3, 1.5, BARK_G, 3, twist=.16)),
    ('birch_single', 'tree', 'snow', lambda r: birch(r, 4.4, 3, MUSTARD)),
    ('birch_twin', 'tree', 'snow', lambda r: birch(r, 4.8, 4, MUSTARD)),
    ('tree_dead', 'tree', 'spooky', lambda r: bare_tree(r, 3.8, 1.8, 0x584457, 3, snow=False, twist=.22, dead=True)),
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
    verts, faces, cols, smooth = [], [], [], []
    for p in parts:
        base = len(verts)
        verts += p[0]
        j = (rng.uniform(-.012, .012), rng.uniform(-.06, .06))
        for f, c in zip(p[1], p[2]):
            hc = jitter_hex(c, j)
            for i in range(1, len(f) - 1):       # fan triangulation: exact tri count
                faces.append([base + f[0], base + f[i], base + f[i + 1]]); cols.append(hc); smooth.append(p[3])
    # origin: bottom centre of the footprint; nothing below the ground
    verts = [V((v.x, v.y, max(v.z, 0.0))) for v in verts]
    if not key.startswith('cliff'):              # cliffs keep x=+-4 / their own depth origin so tiles line up
        cx = (min(v.x for v in verts) + max(v.x for v in verts)) / 2
        cy = (min(v.y for v in verts) + max(v.y for v in verts)) / 2
        verts = [v - V((cx, cy, 0)) for v in verts]
    ob = new_mesh(key, verts, faces, smooth)
    ob.data.set_sharp_from_angle(angle=math.radians(50))
    return ob, verts, faces, cols

def bake(ob, verts, faces, cols, kind):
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

def check(path, entry):
    raw = path.read_bytes()
    j = json.loads(raw[20:20 + int.from_bytes(raw[12:16], 'little')])
    assert len(j['meshes']) == 1 and len(j['meshes'][0]['primitives']) == 1 and len(j['materials']) == 1, entry['key']
    pr = j['meshes'][0]['primitives'][0]
    assert 'COLOR_0' in pr['attributes'] and 'COLOR_1' not in pr['attributes'], entry['key']
    lo = j['accessors'][pr['attributes']['POSITION']]['min']
    assert abs(lo[1]) < 1e-4, (entry['key'], 'not on the ground', lo)
    assert j['accessors'][pr['indices']]['count'] // 3 == entry['tris'] <= BUDGET[entry['kind']], (entry['key'], entry['tris'])

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def main(only):
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = []
    for key, kind, theme, fn in KIT:
        reset()
        rng = random.Random(zlib.crc32(key.encode()))
        ob, verts, faces, cols = build(key, fn(rng), rng)
        vs = [v.co for v in ob.data.vertices]
        entry = {'key': key, 'height_m': round(max(v.z for v in vs), 2), 'radius_m': round(max(math.hypot(v.x, v.y) for v in vs), 2),
                 'tris': len(faces), 'kind': kind, 'theme': theme}
        manifest.append(entry)
        if only and key not in only: continue
        bake(ob, verts, faces, cols, kind)
        export(ob, OUT / f'{key}.glb')
        check(OUT / f'{key}.glb', entry)
        print('KIT', key, entry['tris'], entry['height_m'], entry['radius_m'])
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
    g = new_mesh('floor', [V((-900, -900, -.004)), V((900, -900, -.004)), V((900, 900, -.004)), V((-900, 900, -.004))], [[0, 1, 2, 3]], [False])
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
        preview(opt('--preview'), only); heroes(opt('--preview'), only)
