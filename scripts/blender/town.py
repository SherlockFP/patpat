"""PATPAT town kit: every model is procedural. Run:  /home/user/bpyenv/bin/python scripts/blender/town.py [preview_dir [key,key]]
Modelling space is Blender Z-up with the front on -Y, which the glTF exporter turns into Y-up / front +Z."""
import bpy, bmesh, math, json, os, sys, random, colorsys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets-src', 'town')
TAU = math.tau

def lin(h):
    return tuple(((int(h[i:i+2], 16) / 255) / 12.92 if int(h[i:i+2], 16) / 255 <= .04045 else ((int(h[i:i+2], 16) / 255 + .055) / 1.055) ** 2.4) for i in (0, 2, 4))

C = {k: lin(v) for k, v in dict(
    coral='F2705B', mustard='F2B233', teal='23A6A0', cream='FFEAC2', peach='F9B79A', red='D9433F', blue='3F7FD1', navy='34508C',
    pink='F58FB0', purple='8E6AD0', green='3FA466', dgreen='237A56', mint='9CDDB8', sky='8FCBF0', orange='F08A36',
    wood='A8683C', dwood='6E4128', stone='B9B4C4', dstone='7D7891', brick='C4604A', sand='E8BC7A', clay='CF8350',
    snow='F6FAFF', ice='BFE3F7', dice='86BEE6', glass='FFCB4A', pane='5FB6E8', white='FFF9EF', black='2E2B3D',
    bread='D9913F', crust='B5682A', metal='9AA6BA', dmetal='5C6680', lime='A6E34A', cyan='38E1E8', magenta='F0479E', night='4A3A78').items()}

class M:
    """One model: a soup of coloured polygons, turned into a single mesh at the end."""
    def __init__(s, seed):
        s.polys = []; s.rng = random.Random(seed); s.T = Matrix.Identity(4)

    def tint(s, col):   # slight per-part hue / value variation
        h, l, sat = colorsys.rgb_to_hls(*col)
        if col in (C['snow'], C['glass']): return col   # bake() recognises these two
        return colorsys.hls_to_rgb((h + s.rng.uniform(-.012, .012)) % 1, l * s.rng.uniform(.92, 1.08), sat)

    def poly(s, pts, col):
        s.polys.append(([s.T @ Vector(p) for p in pts], col))

    def hull(s, pts, col, bottom=False):
        bm = bmesh.new()
        vs = [bm.verts.new(p) for p in pts]
        r = bmesh.ops.convex_hull(bm, input=vs)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts[:], edges=bm.edges[:])
        zmin = min(p[2] for p in pts); col = s.tint(col)
        for f in bm.faces:
            f.normal_update()
            if not bottom and f.normal.z < -.99 and abs(f.calc_center_median().z - zmin) < 1e-4: continue
            s.poly([v.co.copy() for v in f.verts], col)
        bm.free()

    def box(s, x, y, z, w, d, h, col, ch=0, bottom=False, top=(1, 1), v=False):
        """ch = chamfer on vertical and top edges; top = taper of the top face"""
        if v:
            pts = []
            for zz, (kx, ky) in ((z, (1, 1)), (z + h, top)):
                a, b = w / 2 * kx, d / 2 * ky
                pts += [(x + sx * (a - ch * i), y + sy * (b - ch * (1 - i)), zz) for sx in (-1, 1) for sy in (-1, 1) for i in (0, 1)]
            return s.hull(pts, col, bottom)
        pts = []
        for zz, k, c in ((z, (1, 1), ch), (z + h - ch, top, ch), (z + h, top, 0)):
            a, b = w / 2 * k[0], d / 2 * k[1]
            if zz == z + h and ch: a -= ch; b -= ch
            cc = ch
            for sx in (-1, 1):
                for sy in (-1, 1):
                    if cc and zz != z + h: pts += [(x + sx * (a - cc), y + sy * b, zz), (x + sx * a, y + sy * (b - cc), zz)]
                    else: pts.append((x + sx * a, y + sy * b, zz))
        s.hull(list(dict.fromkeys(pts)), col, bottom)

    def cyl(s, x, y, z, r, h, col, n=8, r2=None, bottom=False, sy=1, rot=None):
        r2 = r if r2 is None else r2
        rot = math.pi / n if rot is None else rot
        ring = lambda rr, zz: [(x + rr * math.cos(rot + TAU * i / n), y + rr * sy * math.sin(rot + TAU * i / n), zz) for i in range(n)]
        s.hull(ring(r, z) + (ring(r2, z + h) if r2 > 1e-4 else [(x, y, z + h)]), col, bottom)

    def lathe(s, x, y, prof, col, n=10, sy=1, a0=0, a1=TAU):
        """surface of revolution; prof = [(r, z)] bottom to top"""
        col = s.tint(col); full = abs(a1 - a0 - TAU) < 1e-4
        ang = [a0 + (a1 - a0) * i / n + (math.pi / n if full else 0) for i in range(n + 1)]
        pt = lambda r, z, a: (x + r * math.cos(a), y + r * sy * math.sin(a), z)
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            for i in range(n):
                q = [pt(r0, z0, ang[i]), pt(r0, z0, ang[i+1]), pt(r1, z1, ang[i+1]), pt(r1, z1, ang[i])]
                if r1 < 1e-4: q = q[:3]
                elif r0 < 1e-4: q = [q[0], q[2], q[3]]
                s.poly(q, col)

    # ---- things stuck on a wall. face: 0 front(-Y) 1 right(+X) 2 back 3 left; (u, z) on the wall, off = wall distance from centre
    def slab(s, face, off, pts, depth, col, cx=0, cy=0, sides=True):
        rot = Matrix.Rotation(face * math.pi / 2, 4, 'Z')
        col = s.tint(col); old = s.T
        s.T = old @ Matrix.Translation((cx, cy, 0)) @ rot
        f = [(u, -off - depth, z) for u, z in pts]; b = [(u, -off + .02, z) for u, z in pts]
        s.poly(f, col)
        if sides:
            for i in range(len(pts)):
                j = (i + 1) % len(pts)
                if abs(pts[i][1] - pts[j][1]) < 1e-4 and pts[j][0] > pts[i][0]: continue   # underside: never seen
                s.poly([f[j], f[i], b[i], b[j]], col)
        s.T = old

    def rect(s, face, off, u, z, w, h, depth, col, **k):
        s.slab(face, off, [(u - w/2, z), (u + w/2, z), (u + w/2, z + h), (u - w/2, z + h)], depth, col, **k)

    def arch(s, face, off, u, z, w, h, depth, col, n=4, **k):
        r = w / 2
        s.slab(face, off, [(u - r, z), (u + r, z)] + [(u + r * math.cos(math.pi * i / n), z + h - r + r * math.sin(math.pi * i / n)) for i in range(n + 1)], depth, col, **k)

    def disc(s, face, off, u, z, r, depth, col, n=10, **k):
        s.slab(face, off, [(u + r * math.cos(TAU * i / n), z + r * math.sin(TAU * i / n)) for i in range(n)], depth, col, **k)

    def window(s, face, off, u, z, w, h, frame='white', glass='glass', arched=False, sill=False, snow=False, cx=0, cy=0):
        f = s.arch if arched else s.rect
        f(face, off, u, z, w, h, .14, C[frame], cx=cx, cy=cy)
        f(face, off + .14, u, z + .12, w - .24, h - .24, .02, C[glass], cx=cx, cy=cy, sides=False)
        if sill: s.rect(face, off, u, z - .16, w + .3, .18, .28, C['snow' if snow else frame], cx=cx, cy=cy)

    def door(s, face, off, u, z, w, h, col, frame='white', arched=True, cx=0, cy=0):
        f = s.arch if arched else s.rect
        f(face, off, u, z, w + .36, h + .18, .12, C[frame], cx=cx, cy=cy)
        f(face, off + .12, u, z, w, h, .08, C[col], cx=cx, cy=cy)
        s.disc(face, off + .2, u + w * .26, z + h * .42, .12, .08, C['mustard'], n=4, cx=cx, cy=cy)

    def awning(s, face, off, u, z, w, a, b, out=1.1, drop=.55, n=5, cx=0, cy=0):
        old = s.T; s.T = old @ Matrix.Translation((cx, cy, 0)) @ Matrix.Rotation(face * math.pi / 2, 4, 'Z')
        step = w / n
        for i in range(n):
            u0 = u - w/2 + i * step; u1 = u0 + step; col = C[a if i % 2 == 0 else b]; um = (u0 + u1) / 2
            s.poly([(u0, -off - out, z - drop), (u1, -off - out, z - drop), (u1, -off, z), (u0, -off, z)], col)
            s.poly([(u0, -off - out, z - drop - .25), (um, -off - out, z - drop - .5), (u1, -off - out, z - drop - .25), (u1, -off - out, z - drop), (u0, -off - out, z - drop)], col)
        for uu, fl in ((u - w/2, 1), (u + w/2, -1)):
            p = [(uu, -off - out, z - drop), (uu, -off, z), (uu, -off, z - drop)]
            s.poly(p[::fl], C[a])
        s.T = old

    # ---- snow
    def cap(s, x, y, z, rx, ry, th=.5, n=12, drip=.5, square=False):
        """thick soft snow lying on a flat top, with blunt drips over the edge"""
        if square:   # two points per rounded corner, the rest spread over the long sides
            e = .07 * min(rx, ry); long_ = max(0, n - 8); k = [0, 0, 0, 0]
            for i in range(long_):
                j = max(range(4), key=lambda q: ((rx, ry)[q % 2] / (k[q] + 1), -q)); k[j] += 1
            base = []
            for q, (ax, ay, bx, by) in enumerate(((-rx + e, -ry, rx - e, -ry), (rx, -ry + e, rx, ry - e), (rx - e, ry, -rx + e, ry), (-rx, ry - e, -rx, -ry + e))):
                base += [(ax + (bx - ax) * i / (k[q] + 1), ay + (by - ay) * i / (k[q] + 1)) for i in range(k[q] + 2)]
        else: base = [(rx * math.cos(TAU * (i + .5) / n), ry * math.sin(TAU * (i + .5) / n)) for i in range(n)]
        n = len(base); m_ = min(rx, ry)
        def ring(grow, zz, dz=None):
            return [(x + bx * (1 + grow / rx), y + by * (1 + grow / ry), zz - (dz[i] if dz else 0)) for i, (bx, by) in enumerate(base)]
        dr = [drip * (1, .85, .12)[i % 3] * s.rng.uniform(.85, 1.15) for i in range(n)]
        rings = [ring(.16, z, dr), ring(.21, z + th * .4), ring(-.2 * min(1, m_), z + th)]
        for a, b in zip(rings, rings[1:]):
            for i in range(n):
                j = (i + 1) % n; s.poly([a[i], a[j], b[j], b[i]], C['snow'])
        for i in range(n): s.poly([rings[-1][i], rings[-1][(i+1) % n], (x, y, z + th * 1.35)], C['snow'])

    def gable(s, x, y, z, w, d, h, roof, wall='cream', over=.6, th=.34, snow=.42, segs=5, axis='y', cover=.66):
        """roof with ridge along Y (gable faces the front) and eaves that kick out. w = wall width, d = wall depth"""
        old = s.T
        if axis == 'x':
            s.T = old @ Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'); x = y = 0    # axis x: w is still the span, d the ridge length
        half = w / 2 + over; slope = h / (w / 2); D = d / 2 + over * .8
        fr = min(.12, .6 * snow / (slope * half))   # half width of the flat snow ridge, always above the roof ridge
        zr = lambda f: z + h - slope * half * f if half * f <= w / 2 else z - (half * f - w / 2) * slope * .45
        for yy, fl in ((-d/2, 1), (d/2, -1)):
            s.poly([(x - w/2, y + yy, z), (x + w/2, y + yy, z), (x, y + yy, z + h)][::fl], C[wall])
        col = s.tint(C[roof]); P = (0, w / 2 / half, 1)
        for sx in (-1, 1):
            put = lambda pts: s.poly(pts if sx > 0 else pts[::-1], col)
            pt = lambda f, yy, t: (x + sx * half * f, y + yy, zr(f) + t)
            for a, b in zip(P, P[1:]):
                put([pt(a, -D, th), pt(b, -D, th), pt(b, D, th), pt(a, D, th)]); put([pt(a, D, 0), pt(b, D, 0), pt(b, -D, 0), pt(a, -D, 0)])
            put([pt(1, -D, th), pt(1, -D, 0), pt(1, D, 0), pt(1, D, th)])
            end = lambda yy: [pt(f, yy, 0) for f in P] + [pt(f, yy, th) for f in P[::-1]]
            put(end(-D)); put(end(D)[::-1])
            # snow blanket: rounded ridge, then blunt lobes that hang towards the eaves
            rows = []; lobes = max(2, min(4, segs - 1)); n_ = lobes * 3
            for i in range(n_ + 1):
                u = -D * .95 + D * 1.9 * i / n_
                if i % 3 == 0: k = cover
                elif i % 3 == 1: amp = s.rng.uniform(.12, .25); k = min(.97, cover + amp)
                else: k = min(.97, cover + amp * .92)
                rows.append([pt(fr, u, th + snow * 1.1), pt(.5, u, th + snow * 1.1), pt(k, u, th + snow * .8), pt(k + .03, u, th)])
            mid = n_ // 2; tri = [(rows[0][0], rows[i][1], rows[i+1][1]) if i < mid else (rows[-1][0], rows[i][1], rows[i+1][1]) for i in range(n_)] + [(rows[0][0], rows[mid][1], rows[-1][0])]
            for q in tri: s.poly(q[::sx], C['snow'])   # fanned by hand: the exporter makes slivers out of the collinear edge
            for a, b in zip(rows, rows[1:]):
                for j in (1, 2):
                    q = [a[j], a[j+1], b[j+1], b[j]]; s.poly(q if sx > 0 else q[::-1], C['snow'])
            for r, fl in ((rows[0], 1), (rows[-1], -1)):
                q = r + [(x, r[0][1], z + h + th), (x, r[0][1], r[0][2])]; fl *= sx
                s.poly(q[::-1] if fl > 0 else q, C['snow'])
        u, top, t = D * .95, zr(fr) + th + snow * 1.1, half * fr
        s.poly([(x - t, y - u, top), (x + t, y - u, top), (x + t, y + u, top), (x - t, y + u, top)], C['snow'])
        s.T = old

    def snow_cone(s, x, y, top, r, h, lobes=5, rim=True):
        """snow on a cone tip: r, h = radius and height covered by the longest drip"""
        n = lobes * 3; ring, low = [], []
        for i in range(n):
            f = (1, .94, .66)[i % 3] * (s.rng.uniform(.9, 1) if i % 3 == 0 else 1); a = TAU * (i + .5) / n
            ring.append((x + r * f * 1.12 * math.cos(a), y + r * f * 1.12 * math.sin(a), top - h * f + .16))
            low.append((x + r * f * math.cos(a), y + r * f * math.sin(a), top - h * f - .2))
        for i in range(n):
            j = (i + 1) % n
            s.poly([ring[i], ring[j], (x, y, top + .22)], C['snow'])
            if rim: s.poly([low[i], low[j], ring[j], ring[i]], C['snow'])

    def cone_roof(s, x, y, z, r, h, col, n=8, snow=True, ball=None):
        """witch-hat roof: flared skirt, steep tip"""
        rot = lambda rr, zz: [(x + rr * math.cos(math.pi / n + TAU * i / n), y + rr * math.sin(math.pi / n + TAU * i / n), zz) for i in range(n)]
        s.poly(rot(r, z)[::-1], C[col])
        s.lathe(x, y, [(r, z), (r * .7, z + h * .24), (0, z + h)], C[col], n=n)
        if snow: s.snow_cone(x, y, z + h, r * .64, h * .76 * .64 / .7, max(3, n // 2))
        if ball: s.lathe(x, y, [(0, z + h - .1), (.36, z + h + .3), (0, z + h + .75)], C[ball], n=6)

    def chimney(s, x, y, z, h, col='brick', w=1.1):
        s.box(x, y, z, w, w, h, C[col], top=(1.08, 1.08))
        s.box(x, y, z + h, w * 1.42, w * 1.42, .55, C['snow'], ch=.2, v=True, bottom=True, top=(.8, .8))

    def finial_flag(s, x, y, z, col):
        s.box(x, y, z, .18, .18, 1.6, C['dwood'])
        s.hull([(x + .05, y - .05, z + 1.55), (x + .05, y - .05, z + .75), (x + 1.3, y - .05, z + 1.15), (x + .05, y + .07, z + 1.55), (x + .05, y + .07, z + .75), (x + 1.3, y + .07, z + 1.15)], C[col], True)

    def drift(s, x, y, rx, ry, h=.5, n=7):
        rx *= 1.45; ry *= 1.45; s.lathe(x, y, [(rx, 0), (rx * .6, h * .72), (0, h)], C['snow'], n=n, sy=ry / rx)

# ====================================================================== HOUSES
def chalet(m):
    m.box(0, 0, 0, 6.2, 5.2, .7, C['stone'], ch=.2, v=True)
    m.box(0, 0, .7, 5.6, 4.6, 2.5, C['cream'], ch=.15, v=True)
    m.box(0, 0, 3.0, 6.0, 5.0, .35, C['dwood'])
    m.box(0, 0, 3.35, 5.8, 4.8, .9, C['wood'])
    m.gable(0, 0, 4.25, 5.8, 4.8, 2.5, 'red', 'wood', over=1.05, th=.34, snow=.55, segs=4)
    m.door(0, 2.3, -1.4, .7, 1.2, 2.0, 'teal')
    m.window(0, 2.3, 1.1, 1.35, 1.9, 1.35, sill=True, snow=True)
    m.rect(0, 2.3, .0 - .05 + 1.1 - 1.23, 1.35, .42, 1.35, .14, C['teal']); m.rect(0, 2.3, 1.1 + 1.23, 1.35, .42, 1.35, .14, C['teal'])
    # balcony
    m.box(0, -2.75, 3.0, 5.2, .9, .28, C['dwood'], bottom=True)
    m.box(0, -3.12, 3.95, 5.3, .24, .24, C['dwood'], bottom=True)
    for i in range(4): m.rect(0, 3.1, -2.1 + i * 1.4, 3.28, .5, .7, .08, C['wood'], sides=False)
    m.window(0, 2.4, -1.2, 3.55, 1.0, 1.1); m.window(0, 2.4, 1.2, 3.55, 1.0, 1.1)
    m.disc(0, 2.4, 0, 5.3, .55, .14, C['white'], n=8); m.disc(0, 2.54, 0, 5.3, .38, .02, C['glass'], n=8, sides=False)
    m.window(1, 2.8, 0, 1.35, 1.4, 1.3); m.window(3, 2.8, 0, 1.35, 1.4, 1.3)
    m.chimney(1.7, .9, 4.6, 2.3, 'stone')
    m.drift(2.7, -2.5, 1.1, .8); m.drift(-2.9, 2.2, 1.0, .9)

def townhouse(m):
    m.box(0, 0, 0, 4.0, 4.2, .5, C['dstone'], ch=.15, v=True)
    m.box(0, 0, .5, 3.6, 3.8, 3.0, C['teal'], ch=.14, v=True)
    m.box(0, 0, 3.5, 4.1, 4.3, .4, C['white'], ch=.1, bottom=True, v=True)
    m.box(0, 0, 3.9, 3.9, 4.1, 3.5, C['coral'], ch=.14, v=True)
    m.gable(0, 0, 7.4, 3.9, 4.1, 3.3, 'navy', 'coral', over=.5, th=.3, snow=.42, segs=4)
    m.door(0, 1.9, -.85, .5, 1.05, 2.1, 'mustard')
    m.window(0, 1.9, .8, 1.2, 1.35, 1.7, sill=True, snow=True)
    m.awning(0, 1.9, .0, 3.45, 3.5, 'white', 'red', out=.8, drop=.4, n=3)
    for z in (4.45, 6.0):
        for u in (-.85, .85): m.window(0, 2.05, u, z, 1.0, 1.15, sill=True, snow=True, arched=z > 5)
    m.disc(0, 2.05, 0, 8.35, .62, .14, C['white'], n=6); m.disc(0, 2.19, 0, 8.35, .43, .02, C['glass'], n=6, sides=False)
    for f in (1, 3): m.window(f, 1.95, 0, 4.6, 1.1, 1.4)
    m.chimney(-1.0, .8, 7.9, 3.1, 'brick', .8)

def cottage_l(m):
    m.box(-1.2, .6, 0, 4.4, 4.4, 2.9, C['mustard'], ch=.3, v=True)
    m.box(2.0, -.5, 0, 3.4, 5.2, 2.5, C['peach'], ch=.3, v=True)
    m.gable(-1.0, .6, 2.9, 4.4, 4.8, 2.6, 'teal', 'mustard', axis='x', over=.55, snow=.5, segs=3)
    m.gable(2.0, -.5, 2.5, 3.4, 5.2, 2.2, 'teal', 'peach', over=.5, snow=.5, segs=3)
    m.door(0, 1.6, -1.6, 0, 1.2, 2.1, 'coral')
    m.window(0, 1.6, -2.85, 1.0, .9, 1.1, arched=True, sill=True, snow=True)
    m.window(0, 3.1, 2.0, .8, 1.7, 1.3, sill=True, snow=True)
    m.disc(0, 3.1, 2.0, 3.3, .45, .14, C['white'], n=6); m.disc(0, 3.24, 2.0, 3.3, .3, .02, C['glass'], n=6, sides=False)
    m.window(1, 3.7, -.5, .8, 1.4, 1.2)
    m.chimney(-2.4, 1.3, 3.8, 2.6, 'brick', 1.0)
    m.drift(-3.2, -1.6, .9, .7, n=5); m.drift(3.6, -2.9, 1.0, .8, n=5)
    for x in (3.4,): m.lathe(x, -3.3 if x > 0 else -1.95, [(.45, 0), (.6, .5), (0, 1.15)], C['dgreen'], n=6)

def bakery(m):
    m.box(0, 0, 0, 6.4, 4.8, 3.3, C['cream'], ch=.3, v=True)
    m.box(0, 0, 3.3, 6.8, 5.2, .5, C['wood'], ch=.12, bottom=True, v=True)
    m.cap(0, 0, 3.8, 3.3, 2.5, th=.45, n=13, drip=.55, square=True)
    m.door(0, 2.4, -2.0, 0, 1.15, 2.1, 'brick')
    m.window(0, 2.4, .9, .75, 3.1, 1.55, frame='wood')
    for u in (.1, .9, 1.7): m.disc(0, 2.56, u, 1.12, .3, .1, C['bread'], n=6)
    m.awning(0, 2.4, .9, 3.2, 3.8, 'coral', 'white', out=1.2, drop=.6, n=6)
    # the giant pretzel on the roof: two crossing arms, two big loops
    rings = []; r = .4
    side = [(1.0, -1.0), (.15, .05), (-.75, 1.2), (-1.6, 1.35), (-2.25, .55), (-1.9, -.6), (-1.05, -1.3)]
    path = [(x, -.42 + .1 * i if i < 3 else 0, z) for i, (x, z) in enumerate(side)] + [(0, 0, -1.5)]
    path += [(-x, .1 if y < -.25 and i < 2 else 0, z) for i, (x, y, z) in enumerate(path[:-1])][::-1]
    path[-1] = (-1.0, -.42, -1.0)
    for i, p in enumerate(path):
        t = (Vector(path[min(i+1, len(path)-1)]) - Vector(path[max(i-1, 0)])).normalized()
        a = Vector((0, 1, 0)); b = t.cross(a).normalized()
        rings.append([Vector(p) + Vector((-.3, -.7, 6.35)) + (a * math.cos(TAU * k / 5) + b * math.sin(TAU * k / 5)) * r for k in range(5)])
    for a, b in zip(rings, rings[1:]):
        for k in range(5): m.poly([a[k], a[(k+1) % 5], b[(k+1) % 5], b[k]], C['bread'])
    m.poly(rings[0], C['crust']); m.poly(rings[-1][::-1], C['crust'])
    m.window(1, 3.2, 0, 1.0, 1.5, 1.4)
    m.chimney(2.3, 1.3, 3.8, 2.3)

def toyshop(m):
    m.box(0, 0, 0, 5.4, 4.6, 3.4, C['purple'], ch=.35, v=True)
    m.gable(0, 0, 3.4, 5.4, 4.6, 3.4, 'mustard', 'purple', over=.65, snow=.5, segs=3)
    m.door(0, 2.3, 1.55, 0, 1.15, 2.2, 'red')
    m.disc(0, 2.3, -.9, 1.55, 1.3, .2, C['white'], n=9); m.disc(0, 2.5, -.9, 1.55, 1.02, .02, C['pane'], n=9, sides=False)
    for u, z, c in ((-1.4, .9, 'red'), (-.75, .9, 'mustard'), (-1.05, 1.45, 'teal')): m.rect(0, 2.52, u, z, .55, .55, .14, C[c])
    for i, c in enumerate(['red', 'white', 'teal', 'white', 'coral']): m.rect(0, 2.3, -2.0 + i * 1.0, 3.0, .9, .45, .18, C[c])
    # toy blocks, stacked beside the door and a a teddy on the gable
    m.box(-2.9, -2.6, 0, 1.2, 1.2, 1.2, C['coral'], ch=.15, v=True)
    m.box(-2.75, -2.55, 1.2, .9, .9, .9, C['teal'], ch=.12, v=True)
    m.disc(0, 2.3, 0, 4.9, .75, .18, C['white'], n=7); m.disc(0, 2.48, 0, 4.9, .52, .02, C['red'], n=7, sides=False)
    # giant teddy head riding the ridge
    y = -1.1
    m.lathe(0, y, [(.8, 6.9), (1.35, 7.75), (1.05, 8.75), (0, 9.15)], C['bread'], n=8)
    for x in (-1.0, 1.0): m.disc(0, .25, x, 8.85, .5, .5, C['bread'], n=6, cy=y + .2); m.disc(0, .76, x, 8.85, .28, .02, C['peach'], n=5, cy=y + .2, sides=False)
    m.disc(0, 1.05, 0, 7.6, .52, .5, C['cream'], n=6, cy=y); m.disc(0, 1.56, 0, 7.75, .2, .06, C['black'], n=4, cy=y, sides=False)
    for x in (-.5, .5): m.disc(0, 1.2, x, 8.2, .17, .12, C['black'], n=5, cy=y, sides=False)
    m.window(1, 2.7, 0, 1.0, 1.4, 1.4, arched=True);

def inn(m):
    m.box(0, 0, 0, 7.2, 4.6, 2.6, C['stone'], ch=.2, v=True)
    m.box(0, 0, 2.6, 7.8, 5.2, 2.4, C['cream'], ch=.14, bottom=True, v=True)
    m.rect(0, 2.6, 0, 2.6, 7.6, .28, .14, C['dwood'])
    m.gable(0, 0, 5.0, 5.2, 7.8, 2.6, 'brick', 'cream', axis='x', over=.6, snow=.5, segs=2)
    m.door(0, 2.3, 0, 0, 1.6, 2.2, 'dwood', frame='mustard')
    for u in (-2.4, 2.4): m.window(0, 2.3, u, .8, 1.5, 1.3)
    for u in (-2.4, 2.4): m.window(0, 2.6, u, 3.3, 1.2, 1.2, frame='teal', sill=True, snow=True)
    # front dormer
    m.box(0, -2.0, 5.3, 2.0, 1.6, 1.3, C['cream'])
    m.gable(0, -2.0, 6.6, 2.0, 1.6, .95, 'brick', 'cream', over=.3, th=.2, snow=.3, segs=3)
    m.window(0, 2.8, 0, 5.55, .9, .95, arched=True)
    # hanging sign
    m.box(3.1, -3.0, 2.5, .24, 1.3, .24, C['dwood'], bottom=True)
    m.box(3.1, -3.35, 1.1, 1.35, .24, 1.4, C['coral'], bottom=True); m.disc(0, 3.47, 3.1, 1.8, .45, .04, C['glass'], n=4, sides=False)
    for x in (-3.0,): m.chimney(x, .5, 5.6, 2.2)
    m.window(1, 3.9, 0, 3.3, 1.4, 1.2)

# ====================================================================== PUBLIC
def clock(m, face, off, z, r, cx=0, cy=0):
    m.disc(face, off, 0, z, r, .2, C['mustard'], n=12, cx=cx, cy=cy)
    m.disc(face, off + .2, 0, z, r * .8, .02, C['white'], n=12, sides=False, cx=cx, cy=cy)
    m.rect(face, off + .22, 0, z - .1, .22, r * .65, .05, C['black'], cx=cx, cy=cy)
    m.rect(face, off + .22, r * .2, z - .11, r * .5, .22, .06, C['black'], cx=cx, cy=cy)

def clocktower(m):
    m.box(0, 0, 0, 5.6, 5.6, 1.0, C['dstone'], ch=.3)
    m.box(0, 0, 1.0, 4.4, 4.4, 8.2, C['coral'], ch=.3, top=(.92, .92))
    for z in (3.6, 6.3): m.box(0, 0, z, 4.75, 4.75, .35, C['cream'], ch=.1, bottom=True)
    m.box(0, 0, 9.2, 5.0, 5.0, .5, C['cream'], ch=.15, bottom=True)
    m.box(0, 0, 9.7, 4.4, 4.4, 3.2, C['cream'], ch=.3)
    for f in range(4): clock(m, f, 2.2, 11.3, 1.55)
    m.box(0, 0, 12.9, 5.2, 5.2, .45, C['dstone'], ch=.15, bottom=True)
    m.cap(0, 0, 13.3, 2.5, 2.5, th=.25, n=16, drip=.5, square=True)
    m.cone_roof(0, 0, 13.5, 2.6, 4.6, 'teal', n=8, ball='mustard')
    m.door(0, 2.2, 0, 1.0, 1.6, 2.3, 'dwood')
    for z in (4.4, 7.1):
        for f in range(4): m.window(f, 2.12 if z < 5 else 2.06, 0, z, .9, 1.4, arched=True)
    m.drift(-2.8, -2.6, 1.2, 1.0); m.drift(2.9, 2.4, 1.3, 1.0)

def townhall(m):
    m.box(0, 0, 0, 10.4, 6.4, .5, C['stone'], ch=.2)
    m.box(0, .4, .5, 9.8, 5.2, 4.6, C['mustard'], ch=.25)
    m.box(0, .4, 5.1, 10.3, 5.7, .5, C['white'], ch=.14, bottom=True)
    m.gable(0, .4, 5.6, 5.3, 9.9, 2.2, 'navy', 'mustard', axis='x', over=.4, snow=.45, segs=7)
    # portico
    m.box(0, -2.9, .5, 4.6, 1.6, .3, C['stone'])
    for x in (-1.9, -.75, .75, 1.9): m.cyl(x, -3.3, .8, .32, 3.6, C['white'], n=6)
    m.box(0, -2.9, 4.4, 4.8, 1.7, .55, C['white'], ch=.12, bottom=True)
    m.gable(0, -2.8, 4.95, 4.4, 1.7, 1.5, 'navy', 'white', over=.35, th=.22, snow=.3, segs=3)
    m.disc(0, 3.65, 0, 5.6, .45, .12, C['mustard'], n=8)
    m.door(0, 2.2, 0, .8, 1.7, 2.6, 'brick')
    for u in (-3.9, -2.7, 2.7, 3.9):
        for z in (1.3, 3.2): m.window(0, 2.2, u, z, .85, 1.3, arched=z > 2)
    for f in (1, 3): m.window(f, 4.9, .4 if f == 1 else -.4, 2.2, 1.6, 2.0, arched=True)
    # cupola
    m.box(0, .4, 7.2, 2.6, 2.6, 2.8, C['white'], ch=.25)
    clock(m, 0, 1.3, 9.1, .8, cy=.4)
    m.box(0, .4, 10.0, 3.0, 3.0, .3, C['mustard'], ch=.1, bottom=True)
    m.lathe(0, .4, [(1.35, 10.3), (1.15, 11.1), (.65, 11.65), (0, 11.85)], C['teal'], n=10)
    m.cap(0, .4, 11.45, .8, .8, th=.3, n=9, drip=.3)
    m.finial_flag(0, .4, 11.8, 'red')

def church(m):
    m.box(1.3, .6, 0, 5.0, 7.0, 3.8, C['white'], ch=.25)
    m.gable(1.3, .6, 3.8, 5.0, 7.0, 3.3, 'brick', 'white', over=.55, snow=.55, segs=6)
    m.box(-2.6, -2.0, 0, 3.2, 3.2, 8.0, C['cream'], ch=.3)
    m.box(-2.6, -2.0, 8.0, 3.7, 3.7, .4, C['brick'], ch=.12, bottom=True)
    m.box(-2.6, -2.0, 8.4, 2.9, 2.9, 2.0, C['cream'], ch=.25)
    for f in range(4): m.arch(f, 1.45, 0, 8.6, 1.3, 1.6, .06, C['dwood'], cx=-2.6, cy=-2.0, sides=False)
    m.lathe(-2.6, -2.0, [(.55, 8.9), (.45, 9.4), (0, 9.6)], C['mustard'], n=6)
    m.cone_roof(-2.6, -2.0, 10.4, 2.3, 4.4, 'brick', n=8, ball='mustard')
    m.door(0, 2.9, 1.3, 0, 1.8, 2.7, 'teal', frame='stone')
    m.disc(0, 2.9, 1.3, 4.5, 1.05, .2, C['stone'], n=10); m.disc(0, 3.1, 1.3, 4.5, .8, .02, C['pink'], n=10, sides=False)
    m.disc(0, 3.12, 1.3, 4.5, .36, .03, C['glass'], n=8, sides=False)
    for u in (-1.5, .7, 2.9): m.window(1, 3.8, u, 1.0, .9, 2.0, frame='stone', glass='pane', arched=True)
    for u in (-2.9, -.7): m.window(3, 1.2, u, 1.0, .9, 2.0, frame='stone', glass='pane', arched=True)
    m.window(0, 3.6, -2.6, 2.0, .9, 1.7, arched=True); clock(m, 0, 1.6, 6.3, .9, cx=-2.6, cy=-2.0)
    m.drift(-4.0, -3.2, 1.0, .8); m.drift(3.9, -3.0, 1.1, .9)

def firestation(m):
    m.box(0, 0, 0, 8.0, 5.4, 4.2, C['red'], ch=.25)
    m.box(0, 0, 4.2, 8.4, 5.8, .5, C['white'], ch=.14, bottom=True)
    m.cap(0, 0, 4.7, 4.1, 2.8, th=.45, n=18, drip=.5, square=True)
    for u in (-2.0, 1.4):
        m.arch(0, 2.7, u, 0, 2.9, 3.3, .16, C['white'], n=6)
        m.arch(0, 2.86, u, 0, 2.45, 3.05, .04, C['dmetal'], n=6)
        for z in (.55, 1.15, 1.75): m.rect(0, 2.9, u, z, 2.3, .22, .04, C['metal'])
        m.rect(0, 2.9, u, 2.3, 1.8, .4, .05, C['pane'])
    m.box(4.6, .6, 0, 2.6, 2.8, 8.2, C['brick'], ch=.2)
    m.box(4.6, .6, 8.2, 3.2, 3.4, .4, C['white'], ch=.12, bottom=True)
    for f in range(4): m.window(f, 1.3 if f % 2 else 1.4, 0, 6.3, 1.2, 1.4, arched=True, cx=4.6, cy=.6)
    m.gable(4.6, .6, 8.6, 3.0, 3.2, 1.9, 'dmetal', 'brick', over=.35, snow=.45, segs=3)
    m.window(0, .8, 4.6, 2.4, 1.1, 1.3); m.door(0, .8, 4.6, 0, 1.0, 1.9, 'white', frame='mustard', arched=False)
    m.box(-2.6, -1.0, 4.9, 1.1, 1.1, .5, C['dmetal'], ch=.1); m.lathe(-2.6, -1.0, [(.6, 5.4), (.5, 5.95), (0, 6.2)], C['mustard'], n=8)
    m.disc(0, 2.9, -.3, 3.55, .55, .14, C['mustard'], n=8)
    m.window(3, 4.0, 0, 1.6, 2.4, 1.4)

def school(m):
    m.box(0, .3, 0, 11.0, 4.6, 4.4, C['orange'], ch=.25)
    m.gable(0, .3, 4.4, 4.6, 11.0, 2.1, 'dgreen', 'orange', axis='x', over=.5, snow=.5, segs=8)
    m.box(0, -1.9, 0, 3.6, 1.8, 6.6, C['cream'], ch=.2)
    m.gable(0, -1.9, 6.6, 3.6, 1.8, 1.9, 'dgreen', 'cream', over=.25, snow=.4, segs=3)
    clock(m, 0, 2.8, 5.0, .95)
    m.door(0, 2.8, 0, 0, 1.9, 2.5, 'blue', frame='mustard')
    m.box(0, -3.25, 0, 3.0, .8, .25, C['stone'])
    for u in (-4.4, -2.9, 2.9, 4.4):
        for z in (.9, 2.75): m.window(0, 2.0, u, z, 1.15, 1.25, glass='pane' if (u > 0) == (z > 2) else 'glass')
    for f in (1, 3):
        for u in (-1.0, 1.6): m.window(f, 5.5, u if f == 1 else -u, 1.6, 1.1, 1.6)
    m.box(-4.2, .3, 6.1, 1.3, 1.3, 1.2, C['cream']); m.cone_roof(-4.2, .3, 7.3, 1.2, 1.5, 'red', n=6)
    m.finial_flag(4.6, .3, 6.2, 'mustard')

def markethall(m):
    m.box(0, 0, 0, 10.0, 6.4, .45, C['stone'], ch=.15)
    m.box(0, 1.2, .45, 8.6, 3.0, 3.2, C['cream'], ch=.15)
    for x in (-4.4, -1.5, 1.5, 4.4):
        m.box(x, -2.6, .45, .55, .55, 3.0, C['dwood'])
    m.box(0, 0, 3.45, 9.8, 6.0, .45, C['wood'], ch=.1, bottom=True)
    m.gable(0, 0, 3.9, 6.0, 9.8, 2.9, 'teal', 'cream', axis='x', over=.55, snow=.55, segs=8)
    for i, c in enumerate(['coral', 'mustard', 'mint']):
        x = -2.95 + i * 2.95
        m.box(x, -2.2, .45, 2.2, 1.0, 1.0, C['wood'], ch=.1)
        m.awning(0, 3.0, x, 3.4, 2.4, c, 'white', out=.45, drop=.45, n=4)
        for j, g in enumerate([('red', 'orange'), ('lime', 'green'), ('mustard', 'bread')][i]):
            m.lathe(x - .5 + j, -2.2, [(.48, 1.45), (.34, 1.8), (0, 1.98)], C[g], n=6)
        m.arch(0, -.3, x, .45, 1.5, 2.2, .08, C['dwood'])
    m.box(0, 0, 6.6, 1.8, 1.8, 1.1, C['cream'], ch=.15)
    m.cone_roof(0, 0, 7.7, 1.55, 1.9, 'coral', n=8, ball='mustard')

def station(m):
    m.box(0, 0, 0, 12.0, 6.0, .55, C['dstone'], ch=.15)
    m.box(-.2, 1.2, .55, 10.0, 3.0, 3.4, C['brick'], ch=.2)
    m.gable(-.2, 1.2, 3.95, 3.0, 10.0, 1.6, 'dmetal', 'brick', axis='x', over=.4, snow=.45, segs=7)
    m.box(-.2, .6, .55, 3.6, 3.8, 5.0, C['cream'], ch=.25)
    m.gable(-.2, .6, 5.55, 3.6, 3.8, 2.3, 'teal', 'cream', over=.45, snow=.45, segs=4)
    clock(m, 0, 1.3, 5.6, .85, cx=-.2)
    # platform canopy
    for x in (-5.0, -2.2, 1.8, 4.6): m.box(x, -2.4, .55, .35, .35, 2.5, C['teal'])
    m.box(-.2, -1.6, 3.0, 11.0, 2.4, .35, C['teal'], ch=.1, bottom=True)
    m.cap(-.2, -1.6, 3.35, 5.4, 1.15, th=.3, n=20, drip=.45, square=True)
    m.door(0, 1.3, -.2, .55, 1.7, 2.1, 'dwood', frame='mustard')
    for u in (-4.2, -2.8, 2.4, 3.8): m.window(0, -.3, u, 1.4, .9, 1.4, arched=True)
    m.window(1, 4.8, 1.2, 1.4, 1.4, 1.6, arched=True); m.window(3, 5.2, -1.2, 1.4, 1.4, 1.6, arched=True)
    for x in (-4.0, 3.2): m.box(x, -2.45, .55, 1.6, .55, .5, C['wood'], ch=.08)
    m.chimney(3.4, 1.6, 5.0, 1.6)

def castle(m):
    m.box(0, .3, 0, 8.6, 7.0, 4.2, C['stone'], ch=.25)
    for x in (-3.0, -1.0, 1.0, 3.0):
        m.box(x, -3.0, 4.2, 1.0, .55, .85, C['stone'])
        if abs(x) < 2: m.box(x, 3.6, 4.2, 1.0, .55, .85, C['stone'])
    for y in (-1.3, .7, 2.3):
        for x in (-4.0, 4.0): m.box(x, y, 4.2, .55, 1.0, .85, C['stone'])
    for sx in (-1, 1):
        for y, h in ((-3.2, 7.0), (3.8, 8.2)):
            x = sx * 4.3
            m.cyl(x, y, 0, 1.45, h, C['cream'], n=8)
            m.cyl(x, y, h, 1.75, .5, C['dstone'], n=8, bottom=True)
            m.cone_roof(x, y, h + .5, 1.8, 3.2, 'coral' if y < 0 else 'blue', n=8, ball='mustard' if y < 0 else None)
            m.window(0, 1.34, 0, h - 2.0, .6, 1.2, arched=True, cx=x, cy=y)
    m.box(0, 1.2, 4.2, 4.4, 3.8, 4.4, C['cream'], ch=.3)
    m.gable(0, 1.2, 8.6, 4.4, 3.8, 3.2, 'blue', 'cream', over=.55, snow=.5, segs=4)
    for u in (-1.1, 1.1): m.window(0, .7, u, 5.5, .9, 1.7, arched=True)
    m.disc(0, .7, 0, 9.6, .6, .14, C['mustard'], n=8)
    m.finial_flag(0, 1.2, 11.8, 'red')
    m.arch(0, 3.2, 0, 0, 3.0, 3.4, .22, C['dstone'], n=6); m.arch(0, 3.42, 0, 0, 2.3, 3.0, .03, C['dwood'], n=6)
    for u in (-.6, 0, .6): m.rect(0, 3.45, u, 0, .14, 2.6, .05, C['mustard'])
    for u in (-2.6, 2.6): m.slab(0, 3.2, [(u - .5, 3.5), (u - .5, 1.9), (u, 1.45), (u + .5, 1.9), (u + .5, 3.5)], .12, C['red'])

# ====================================================================== CITY
def apt_balcony(m):
    """wide slab block with stacked balconies"""
    m.box(0, 0, 0, 8.0, 5.0, 2.6, C['dstone'], ch=.2)
    m.box(0, 0, 2.6, 7.4, 4.6, 9.6, C['cream'], ch=.3)
    for i in range(3):
        z = 3.1 + i * 3.0
        for x, c in ((-2.0, 'coral'), (2.0, 'teal')):
            m.box(x, -2.65, z, 3.0, .8, .95, C[c], ch=.12, bottom=True)
            m.rect(0, 2.3, x, z + 1.05, 2.0, 1.35, .08, C['glass'])
            m.box(x, -2.65, z + .95, 3.1, .9, .18, C['snow'], ch=.07)
        m.rect(0, 2.3, 0, z + .4, .6, 1.9, .06, C['pane'])
        for f in (1, 3): m.window(f, 3.7, 0, z + .6, 2.4, 1.5)
    m.door(0, 2.5, 0, 0, 1.7, 2.0, 'blue')
    for u in (-2.6, 2.6): m.window(0, 2.5, u, .7, 1.8, 1.3)
    m.awning(0, 2.5, 0, 2.55, 2.8, 'red', 'white', out=1.0, drop=.35, n=4)
    m.box(0, 0, 12.2, 8.0, 5.2, .55, C['coral'], ch=.15, bottom=True)
    m.cap(0, 0, 12.75, 3.9, 2.5, th=.45, n=18, drip=.6, square=True)
    m.box(-1.9, .5, 13.0, 2.2, 1.8, 1.8, C['teal'], ch=.2); m.cap(-1.9, .5, 14.8, 1.1, .9, th=.35, n=9, drip=.3, square=True)
    m.cyl(2.0, .6, 13.0, 1.0, 1.6, C['wood'], n=8); m.cone_roof(2.0, .6, 14.6, 1.2, 1.0, 'dwood', n=8)

def apt_round(m):
    """round tower, ring floors and a bulb roof"""
    m.cyl(0, 0, 0, 3.6, 2.4, C['navy'], n=12)
    m.cyl(0, 0, 2.4, 3.9, .4, C['white'], n=12, bottom=True)
    z = 2.8
    for i in range(4):
        m.cyl(0, 0, z, 3.0, 2.3, C['sky' if i % 2 else 'blue'], n=12)
        for k in (-1, 0, 1, 3):
            old = m.T; m.T = Matrix.Rotation(k * TAU / 6, 4, 'Z')
            m.window(0, 2.9, 0, z + .35, 1.25, 1.55)
            m.T = old
        z += 2.3
        m.cyl(0, 0, z, 3.35, .35, C['white'], n=12, bottom=True); z += .35
    m.cap(0, 0, z, 3.2, 3.2, th=.35, n=12, drip=.5)
    m.cyl(0, 0, z, 2.3, 1.5, C['white'], n=10)
    m.lathe(0, 0, [(2.5, z + 1.5), (2.8, z + 2.5), (1.9, z + 3.6), (.5, z + 4.3), (0, z + 5.2)], C['coral'], n=12)
    m.cap(0, 0, z + 3.55, 1.7, 1.7, th=.45, n=12, drip=.55)
    m.lathe(0, 0, [(0, z + 4.9), (.35, z + 5.25), (0, z + 5.7)], C['mustard'], n=6)
    m.door(0, 3.45, 0, 0, 1.6, 1.9, 'mustard')
    for k in (-1, 1):
        old = m.T; m.T = Matrix.Rotation(k * TAU / 6, 4, 'Z'); m.window(0, 3.45, 0, .5, 1.2, 1.3); m.T = old

def apt_step(m):
    """stepped setback block with roof gardens"""
    tiers = [(8.0, 6.0, 0, 4.6, 'clay'), (5.8, 4.8, 5.0, 4.4, 'mustard'), (3.6, 3.6, 9.8, 4.0, 'coral')]
    for i, (w, d, z, h, c) in enumerate(tiers):
        m.box(0, 0, z, w, d, h, C[c], ch=.3)
        m.box(0, 0, z + h, w + .4, d + .4, .4, C['cream'], ch=.12, bottom=True)
        m.cap(0, 0, z + h + .4, w / 2 + .1, d / 2 + .1, th=.3, n=16, drip=.45, square=True)
        cols = [(-2.7, -0.0, 2.7), (-1.6, 1.6), (-.0,)][i]
        for u in cols:
            for zz in ([2.4] if i == 0 else [z + .8, z + 2.55]):
                m.window(0, d / 2, u, zz, 1.5 if i < 2 else 2.0, 1.3)
        for f in (1, 3): m.window(f, w / 2, 0, z + h - 2.4, 1.8, 1.4)
    m.door(0, 3.0, 0, 0, 1.8, 1.9, 'teal')
    for u in (-2.7, 2.7): m.window(0, 3.0, u, .5, 1.6, 1.4, frame='cream')
    for x, z in ((-3.2, 5.3), (3.2, 5.3), (-2.2, 10.1), (2.2, 10.1)):
        m.lathe(x, -1.6, [(.55, z), (.7, z + .7), (0, z + 1.8)], C['dgreen'], n=7)
    m.box(0, 0, 14.4, .3, .3, 1.8, C['dmetal']); m.lathe(0, 0, [(0, 16.0), (.4, 16.4), (0, 16.8)], C['red'], n=6)

def tower_spire(m):
    """faceted glass tower, two setbacks and a golden needle"""
    m.box(0, 0, 0, 7.0, 7.0, 2.2, C['navy'], ch=.5)
    m.cap(0, 0, 2.2, 3.4, 3.4, th=.3, n=16, drip=.4, square=True)
    z = 2.3
    for r, floors, col in ((3.1, 4, 'teal'), (2.35, 3, 'teal')):
        h = floors * 2.0 + .5
        m.cyl(0, 0, z, r, h, C[col], n=8)
        for i in range(floors):
            for k in range(8):
                if k == 4: continue
                old = m.T; m.T = Matrix.Rotation(k * TAU / 8, 4, 'Z')
                m.rect(0, r * .924, 0, z + .45 + i * 2.0, r * .6, 1.5, .06, C['glass' if (i * 3 + k * 5 + floors) % 7 < 3 else 'ice'], sides=False)
                m.T = old
        z += h
        m.cyl(0, 0, z, r + .3, .4, C['white'], n=8, bottom=True); m.cap(0, 0, z + .4, r + .15, r + .15, th=.3, n=12, drip=.5); z += .4
    m.cyl(0, 0, z, 1.6, 1.3, C['coral'], n=8)
    m.cone_roof(0, 0, z + 1.3, 1.95, 5.2, 'mustard', n=8, ball='red')
    m.door(0, 3.5, 0, 0, 2.0, 1.7, 'mustard')
    for u in (-2.3, 2.3): m.window(0, 3.5, u, .5, 1.3, 1.2)

def stadium(m):
    n = 20
    def ring(prof, col, a0=0, a1=TAU, seg=n): m.lathe(0, 0, prof, C[col], n=seg, sy=.76, a0=a0, a1=a1)
    ring([(8.6, 0), (9.2, 3.4)], 'cream')
    ring([(9.45, 3.4), (9.45, 3.9)], 'coral'); ring([(9.2, 3.4), (9.45, 3.4)], 'coral')
    ring([(9.45, 3.9), (8.6, 4.45), (7.9, 3.9)], 'snow')
    for i in range(n):   # two tiers of seats in coloured blocks
        a0 = TAU * i / n + math.pi / n; a1 = a0 + TAU / n
        ring([(7.9, 3.9), (6.8, 2.5)], ('blue', 'blue', 'coral', 'mustard')[i % 4], a0, a1, 1)
        ring([(6.8, 2.5), (6.6, 2.0)], 'white', a0, a1, 1); ring([(6.6, 2.0), (5.4, .8)], ('teal', 'mustard', 'blue', 'blue')[i % 4], a0, a1, 1)
    ring([(5.4, .8), (5.4, .2)], 'white'); ring([(5.4, .2), (0, .2)], 'green')
    ring([(2.0, .23), (1.6, .23)], 'white', seg=14)
    for i in range(n):
        a = TAU * (i + .5) / n
        if i % 2 == 0: m.box(9.02 * math.cos(a), 9.02 * math.sin(a) * .76, 0, .65, .65, 3.4, C['teal'])
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * 7.4, sy * 5.9
            m.box(x, y, 0, 1.1, 1.1, 7.2, C['navy'], top=(.65, .65))
            m.box(x, y, 7.0, 2.8, 1.0, 1.8, C['navy'], ch=.25, bottom=True)
            for f in (0, 2): m.rect(f, .5, 0, 7.3, 2.2, 1.15, .06, C['glass'], cx=x, cy=y, sides=False)
    m.box(0, -6.8, 0, 4.6, 1.2, 4.0, C['coral'], ch=.25)
    m.door(0, 7.4, -1.0, 0, 1.3, 2.2, 'navy'); m.door(0, 7.4, 1.0, 0, 1.3, 2.2, 'navy')
    m.cap(0, -6.8, 4.0, 2.3, .6, th=.35, n=12, drip=.4, square=True)

def theatre(m):
    m.box(0, 0, 0, 9.6, 6.4, .6, C['stone'], ch=.2)
    m.box(0, .5, .6, 8.8, 5.0, 4.6, C['magenta'], ch=.3)
    # curved front bay and barrel roof
    m.lathe(0, -2.0, [(3.0, .6), (3.0, 4.2), (3.35, 4.2), (3.35, 4.9)], C['cream'], n=8, sy=.55, a0=math.pi, a1=TAU)
    m.lathe(0, -2.0, [(3.35, 4.9), (2.4, 5.4), (0, 5.55)], C['snow'], n=8, sy=.55, a0=math.pi, a1=TAU)
    pts = [(4.7 * math.cos(math.pi * i / 8), 5.2 + 3.0 * math.sin(math.pi * i / 8)) for i in range(9)]
    m.slab(0, 1.9, pts, .25, C['mustard'])
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        m.poly([(x0, -1.9, z0), (x0, 3.1, z0), (x1, 3.1, z1), (x1, -1.9, z1)][::-1], C['teal'])
        if (z0 + z1) / 2 > 6.4: 
            f0, f1 = (x0 * 1.03, -2.0, z0 + .45), (x1 * 1.03, -2.0, z1 + .45)
            m.poly([f0, (x0 * 1.03, 2.95, z0 + .45), (x1 * 1.03, 2.95, z1 + .45), f1], C['snow']); m.poly([(x0, -2.0, z0), f0, f1, (x1, -2.0, z1)], C['snow'])
            if (z0 < 6.4) or (z1 < 6.4): e = 0 if z0 < z1 else 1; g, x, z = (f0, f1)[e], (x0, x1)[e], (z0, z1)[e]; q = [g, (x, -2.0, z), (x, 2.95, z), (g[0], 2.95, g[2])]; m.poly(q if e else q[::-1], C['snow'])
    m.poly([(x, 3.1, z) for x, z in pts][::-1], C['magenta'])
    m.disc(0, 2.15, 0, 6.6, .9, .15, C['white'], n=10); m.slab(0, 2.3, [((.75, .34)[i % 2] * math.sin(TAU * i / 10), 6.6 + (.75, .34)[i % 2] * math.cos(TAU * i / 10)) for i in range(10)][::-1], .05, C['coral'], sides=False)
    for i in range(7):   # marquee bulbs
        a = math.pi + math.pi * (i + .5) / 7
        m.lathe(3.45 * math.cos(a), -2.0 + 3.45 * .55 * math.sin(a), [(0, 4.3), (.22, 4.55), (0, 4.8)], C['glass'], n=5)
    for k in (-1, 0, 1):
        old = m.T; m.T = Matrix.Translation((k * 1.6, 0, 0))
        m.door(0, 3.55 if k == 0 else 3.3, 0, .6, 1.0, 2.4, 'navy', frame='mustard')
        m.T = old
    for u in (-3.75, 3.75): m.rect(0, 2.0, u, 1.4, 1.0, 2.6, .12, C['mustard']); m.rect(0, 2.12, u, 1.55, .75, 2.3, .03, C['sky'])
    for f in (1, 3): m.window(f, 4.4, .5 if f == 1 else -.5, 1.8, 1.6, 2.2, arched=True)

# ====================================================================== THEMED
def igloo(m):
    R = 3.4
    prof = [(R * math.cos(a), R * math.sin(a)) for a in (0, .3, .6, .9, 1.2)] + [(0, R * 1.02)]
    n = 14
    for i, ((r0, z0), (r1, z1)) in enumerate(zip(prof[:-1], prof[1:-1])):   # the top is under the snow cap
        for k in range(n):
            a0 = TAU * k / n; a1 = a0 + TAU / n
            q = [(r0 * math.cos(a0), r0 * math.sin(a0), z0), (r0 * math.cos(a1), r0 * math.sin(a1), z0), (r1 * math.cos(a1), r1 * math.sin(a1), z1), (r1 * math.cos(a0), r1 * math.sin(a0), z1)]
            m.poly(q, C['snow' if i >= 3 else ('dice' if (i + k) % 2 else 'ice')])
    m.cap(0, 0, 2.6, 1.75, 1.75, th=.85, n=12, drip=.4)
    for a, b, c in ((0, 0, 'ice'),):
        n = 7
        arc = lambda r, y: [(r * math.cos(math.pi * i / n), y, r * math.sin(math.pi * i / n)) for i in range(n + 1)]
        o0, o1 = arc(1.75, -4.6), arc(1.75, -2.4); i0 = arc(1.15, -4.6)
        for k in range(n):
            col = C['dice' if k % 2 else 'ice']
            m.poly([o0[k], o0[k+1], o1[k+1], o1[k]][::-1], col)
            m.poly([i0[k], i0[k+1], o0[k+1], o0[k]][::-1], col)
        m.poly([i0[k] for k in range(n + 1)], C['glass'])
    for x, y, r in ((2.9, -2.6, .8), (-3.2, -1.8, .65)): m.drift(x, y, r, r * .85, .6)
    m.window(1, 3.0, 0, .8, 1.0, 1.0, frame='dice', arched=True)
    m.box(1.3, .8, 2.6, .7, .7, 1.4, C['dice'], ch=.15); m.box(1.3, .8, 4.0, .95, .95, .3, C['snow'], ch=.1, bottom=True)
    m.finial_flag(-1.0, 0, 3.3, 'coral')

def adobe(m):
    def block(x, y, z, w, d, h, c):
        m.box(x, y, z, w, d, h, C[c], ch=.45, top=(.94, .94))
        m.box(x, y, z + h - .1, w * .82, d * .82, .3, C['sand'])
    block(-.6, .2, 0, 5.6, 4.8, 3.2, 'clay')
    block(-1.2, .6, 3.2, 3.6, 3.4, 2.4, 'sand')
    block(3.0, -.4, 0, 2.6, 3.4, 2.4, 'sand')
    m.cap(-1.2, .6, 5.75, 1.5, 1.4, th=.3, n=12, drip=.35, square=True)
    m.cap(1.1, .4, 3.3, .42, 1.3, th=.3, n=10, drip=.1, square=True)
    for x in (-2.6, -1.2, .2, 1.3): m.box(x, -2.4, 2.65, .3, .7, .3, C['dwood'])
    for x in (-2.2, -.2): m.box(x, -1.2, 4.9, .26, .6, .26, C['dwood'])
    m.door(0, 2.12, -1.4, 0, 1.15, 2.1, 'teal', frame='cream')
    m.window(0, 2.12, .9, 1.0, 1.0, 1.2, frame='teal', arched=True, sill=True)
    m.window(0, 1.04, -1.2, 3.8, .9, 1.1, frame='teal', arched=True)
    m.window(0, 2.02, 3.0, .8, 1.0, 1.0, frame='cream', arched=True)
    m.window(3, 3.3, -.2, 1.0, 1.2, 1.1, frame='teal', arched=True)
    m.awning(0, 2.12, -1.4, 2.6, 2.2, 'coral', 'cream', out=.9, drop=.3, n=4)
    m.lathe(3.1, -.2, [(1.1, 2.6), (1.0, 3.2), (.55, 3.65), (0, 3.8)], C['teal'], n=9)
    for x, y, s_ in ((-3.7, -2.4, 1.0), (2.2, -2.6, .75)):
        m.lathe(x, y, [(.42 * s_, 0), (.55 * s_, .55 * s_), (.28 * s_, 1.0 * s_), (.36 * s_, 1.15 * s_), (0, 1.1 * s_)], C['brick'], n=8)
    m.lathe(4.2, -2.3, [(.4, 0), (.42, 2.2), (.25, 2.55), (0, 2.65)], C['green'], n=8)
    m.lathe(4.75, -2.3, [(.22, 1.0), (.26, 1.9), (0, 2.1)], C['green'], n=6); m.box(4.45, -2.3, 1.0, .6, .3, .3, C['green'], ch=.08, bottom=True)

def mushroom(m):
    m.lathe(0, 0, [(2.5, 0), (2.2, .8), (1.95, 2.6), (2.1, 4.0)], C['cream'], n=12)
    m.lathe(0, 0, [(2.0, 3.9), (4.3, 3.7)], C['sand'], n=14)
    cap = [(4.3, 3.7), (4.55, 4.2), (3.9, 5.5), (2.5, 6.6), (0, 7.1)]
    m.lathe(0, 0, cap, C['red'], n=14)
    m.cap(0, 0, 6.35, 2.4, 2.4, th=.65, n=14, drip=.7)
    for a, z, r, s_ in ((-1.75, 4.75, 4.2, .75), (-.85, 5.1, 4.0, .6), (-2.7, 5.0, 4.05, .6), (0, 4.75, 4.2, .7), (1.7, 4.9, 4.1, .7), (3.5, 4.75, 4.2, .7)):
        d = Vector((math.cos(a), math.sin(a), 0)); p = d * r + Vector((0, 0, z))
        nrm = (d * .75 + Vector((0, 0, .66))).normalized(); t = nrm.orthogonal().normalized(); b = nrm.cross(t)
        ring = [p + nrm * .12 + (t * math.cos(TAU * i / 7) + b * math.sin(TAU * i / 7)) * s_ for i in range(7)]
        for i in range(7): m.poly([ring[i], ring[(i+1) % 7], p + nrm * .26], C['white'])
    m.door(0, 2.2, 0, 0, 1.3, 2.3, 'wood', frame='mustard')
    for a in (-.85, .85):
        old = m.T; m.T = Matrix.Rotation(a, 4, 'Z'); m.window(0, 2.05, 0, 1.6, .95, .95, frame='teal', arched=True); m.T = old
    old = m.T; m.T = Matrix.Rotation(2.6, 4, 'Z'); m.window(0, 2.05, 0, 1.6, .95, .95, frame='teal', arched=True); m.T = old
    m.box(0, -2.6, 0, 1.9, .9, .3, C['stone'], ch=.1)
    for x, y, k in ((3.3, -2.0, 1.0), (-3.0, -2.6, .7)):
        m.lathe(x, y, [(.3 * k, 0), (.25 * k, 1.0 * k)], C['cream'], n=7)
        m.lathe(x, y, [(.2 * k, .95 * k), (.85 * k, .9 * k), (.55 * k, 1.5 * k), (0, 1.7 * k)], C['coral'], n=8)

def arcade(m):
    m.box(0, 0, 0, 6.6, 5.0, 4.4, C['night'], ch=.3)
    m.box(0, 0, 4.4, 7.0, 5.4, .45, C['magenta'], ch=.14, bottom=True)
    m.cap(0, 0, 4.85, 3.4, 2.6, th=.35, n=18, drip=.4, square=True)
    m.arch(0, 2.5, 0, 0, 3.0, 3.0, .2, C['cyan'], n=8); m.arch(0, 2.7, 0, 0, 2.45, 2.7, .03, C['glass'], n=8)
    for u in (-.62, .62): m.rect(0, 2.73, u, 0, 1.05, 2.0, .05, C['purple'])
    for u in (-2.55, 2.55):
        m.rect(0, 2.5, u, .8, 1.3, 2.4, .16, C['magenta']); m.rect(0, 2.66, u, .98, .95, 2.04, .03, C['cyan'])
        m.disc(0, 2.69, u, 2.35, .28, .06, C['lime'], n=6); m.rect(0, 2.69, u, 1.35, .6, .2, .06, C['night'])
    # huge joystick + buttons on the roof
    m.box(-.8, -.6, 4.85, 3.6, 2.4, .9, C['cyan'], ch=.25)
    m.cyl(-1.6, -.6, 5.75, .28, 2.0, C['metal'], n=7)
    m.lathe(-1.6, -.6, [(0, 7.4), (.75, 7.8), (.9, 8.3), (.6, 8.85), (0, 9.0)], C['red'], n=10)
    for x, y, c in ((.0, -1.1, 'mustard'), (.6, -.1, 'lime')): m.cyl(x, y, 5.75, .42, .35, C[c], n=9)
    for i in range(6): m.rect(0, 2.5, -2.75 + i * 1.1, 3.55, .5, .5, .14, C[['cyan', 'mustard', 'lime'][i % 3]])
    for f, o in ((1, 3.3), (3, 3.3)):
        for u, c in ((-1.0, 'cyan'), (0, 'magenta'), (1.0, 'lime')): m.rect(f, o, u, .8 + (u + 1) * .5, .45, 2.4, .12, C[c])

def moondome(m):
    m.cyl(0, 0, 0, 4.3, .9, C['dmetal'], n=14, r2=3.9)
    m.lathe(0, 0, [(3.5, .9), (3.35, 2.2), (2.6, 3.4), (1.4, 4.15), (0, 4.4)], C['white'], n=14)
    m.lathe(0, 0, [(3.52, 1.55), (3.45, 2.05), (3.3, 2.45)], C['orange'], n=14)
    for a in (-.85, .85, 2.2, -2.2):
        old = m.T; m.T = Matrix.Rotation(a, 4, 'Z')
        m.disc(0, 2.8, 0, 2.3, .65, .75, C['metal'], n=9); m.disc(0, 3.55, 0, 2.3, .45, .02, C['cyan'], n=9, sides=False)
        m.T = old
    m.box(0, -3.6, 0, 2.6, 2.0, 2.7, C['metal'], ch=.6)
    m.door(0, 4.6, 0, 0, 1.4, 2.1, 'blue', frame='orange')
    # side pod and tube
    m.box(3.6, .6, .6, 2.2, 1.0, 1.0, C['orange'], ch=.25, bottom=True)
    m.cyl(5.3, .6, 0, 1.5, .7, C['dmetal'], n=10)
    m.lathe(5.3, .6, [(1.35, .7), (1.2, 1.7), (.7, 2.3), (0, 2.5)], C['sky'], n=10)
    m.cap(0, 0, 3.9, 1.8, 1.8, th=.35, n=10, drip=.45)
    # dish
    m.box(-1.6, .8, 3.4, .3, .3, 2.2, C['metal'])
    old = m.T; m.T = Matrix.Translation((-1.6, .8, 5.5)) @ Matrix.Rotation(.75, 4, 'X')
    m.lathe(0, 0, [(0, -.2), (1.1, .1), (1.65, .75)], C['white'], n=10); m.lathe(0, 0, [(1.65, .75), (1.0, .35), (0, .15)], C['coral'], n=10)
    m.cyl(0, 0, .15, .12, .9, C['metal'], n=4); m.lathe(0, 0, [(0, .85), (.34, 1.15), (0, 1.5)], C['mustard'], n=6)
    m.T = old

def robotfactory(m):
    m.box(0, 0, 0, 8.6, 5.6, 3.6, C['sky'], ch=.3)
    for i in range(3):   # sawtooth roof with snow
        x0 = -4.3 + i * 2.87; x1 = x0 + 2.87
        m.hull([(x, y, z) for x, z in ((x0, 3.6), (x1, 3.6), (x1, 5.3)) for y in (-2.8, 2.8)], C['dmetal'])
        m.hull([(x, y, z + t) for x, z in ((x0 - .05, 3.66), (x1 + .05, 5.38)) for y in (-2.55, 2.55) for t in (0, .4)], C['snow'], True)
        m.rect(1, x1 - .0, 0, 3.8, 4.6, 1.1, .06, C['glass']) if i == 2 else None
    # robot face entrance
    m.box(-1.8, -2.9, 0, 3.6, .7, 3.5, C['orange'], ch=.25)
    for u in (-2.65, -.95): m.disc(0, 3.25, u, 2.5, .5, .14, C['white'], n=10); m.disc(0, 3.39, u, 2.5, .24, .04, C['black'], n=6)
    m.rect(0, 3.25, -1.8, .25, 2.5, 1.3, .12, C['dmetal'])
    for u in (-2.6, -1.8, -1.0): m.rect(0, 3.37, u, .35, .5, 1.1, .04, C['metal'])
    m.box(-1.8, -2.9, 3.5, .22, .22, .9, C['dmetal']); m.lathe(-1.8, -2.9, [(0, 4.25), (.35, 4.6), (0, 4.95)], C['red'], n=6)
    # gear
    for k in range(8):
        a = TAU * k / 8; u, z = 2.2 + 1.15 * math.cos(a), 1.9 + 1.15 * math.sin(a)
        m.disc(0, 2.8, u, z, .3, .16, C['mustard'], n=4)
    m.disc(0, 2.8, 2.2, 1.9, 1.05, .24, C['mustard'], n=12); m.disc(0, 3.04, 2.2, 1.9, .45, .04, C['dmetal'], n=8)
    for x, h, r in ((1.5, 7.6, .75), (3.2, 6.6, .65)):
        m.cyl(x, 1.3, 3.6, r, h - 3.6, C['coral'], n=10, r2=r * .82)
        m.cyl(x, 1.3, h - 1.0, r * .93, .4, C['white'], n=10, r2=r * .9, bottom=True)
        m.cyl(x, 1.3, h, r * 1.05, .3, C['dmetal'], n=10, bottom=True)
    for x, z, r in ((1.9, 8.4, .65), (2.5, 9.2, .85)):
        m.lathe(x, 1.3, [(0, z - r), (r, z - r * .3), (r * .8, z + r * .55), (0, z + r * .8)], C['white'], n=7)
    m.window(3, 4.3, 0, 1.2, 3.0, 1.5, frame='metal', glass='glass')

# ====================================================================== STREET
def fountain(m):
    m.lathe(0, 0, [(2.3, 0), (2.5, .65)], C['stone'], n=10)
    m.lathe(0, 0, [(2.55, .6), (2.35, .95), (1.95, .85), (1.9, .5)], C['snow'], n=10)
    m.lathe(0, 0, [(1.95, .5), (0, .55)], C['pane'], n=10)
    m.cyl(0, 0, .5, .5, 1.3, C['cream'], n=6)
    m.lathe(0, 0, [(.35, 1.6), (1.35, 2.1), (0, 2.2)], C['coral'], n=8)
    m.lathe(0, 0, [(.65, 2.1), (.35, 2.9), (.6, 3.35), (0, 3.75)], C['ice'], n=6)

def lamppost(m):
    m.cyl(0, 0, 0, .65, .55, C['navy'], n=6, r2=.42)
    m.cyl(0, 0, .55, .26, 2.9, C['navy'], n=5)
    m.cyl(0, 0, 3.45, .42, 1.15, C['glass'], n=6, r2=.72, bottom=True)
    m.cyl(0, 0, 4.6, 1.0, .5, C['navy'], n=6, r2=.4, bottom=True)
    m.cap(0, 0, 4.85, .62, .62, th=.3, n=9, drip=.16)

def stall(m):
    m.box(0, 0, 0, 2.9, 1.4, 1.05, C['wood'], ch=.12)
    m.rect(0, .7, 0, .3, 2.3, .5, .06, C['cream'])
    for x in (-1.25, 1.25): m.box(x, .5, 1.0, .26, .26, 1.7, C['dwood'])
    m.awning(0, -.7, 0, 3.05, 3.4, 'red', 'white', out=1.7, drop=.55, n=4)
    m.poly([(1.7, .7, 3.05), (1.7, .7, 1.95), (-1.7, .7, 1.95), (-1.7, .7, 3.05)], C['red'])
    m.hull([(x * k, y, 3.05 - (.7 - y) * .32 + t) for x in (-1, 1) for k, y, t in ((1.75, .75, 0), (1.75, .15, 0), (1.55, .65, .38), (1.55, .25, .3), (.7, -.15, 0), (.6, .1, .28))], C['snow'], True)
    for x, c in ((-.85, 'orange'), (0, 'lime'), (.85, 'red')):
        m.lathe(x, -.2, [(.46, 1.05), (.34, 1.42), (0, 1.65)], C[c], n=5)

def busstop(m):
    m.box(0, 0, 0, 3.4, 1.8, .18, C['dstone'])
    m.box(0, .7, .18, 3.0, .18, 2.3, C['sky'])
    for x in (-1.5, 1.5): m.box(x, .35, .18, .28, .9, 2.3, C['teal'])
    m.box(0, .1, 2.48, 3.6, 1.9, .3, C['teal'], ch=.08, bottom=True)
    m.cap(0, .1, 2.78, 1.68, .82, th=.28, n=11, drip=.24, square=True)
    m.box(0, .3, .6, 2.2, .6, .22, C['wood'], bottom=True)
    m.box(1.95, -.7, 0, .26, .26, 2.4, C['navy']); m.disc(0, .78, 1.95, 2.75, .55, .18, C['mustard'], n=8)

def tree(m):
    m.cyl(0, 0, 0, .6, 1.0, C['dwood'], n=6)
    for i, (r, z, h) in enumerate(((2.2, .8, 2.3), (1.75, 2.2, 2.1), (1.25, 3.5, 2.0))):
        m.cyl(0, 0, z, r, h, C['green' if i == 1 else 'dgreen'], n=8, r2=0, bottom=i == 0, rot=i * .4)
        m.snow_cone(0, 0, z + h, r * .68, h * .68, 3)
    for k, (r, z) in enumerate(((1.95, 1.05), (1.5, 2.5))):
        for j in range(3):
            a = TAU * j / 3 + k * 1.0 - math.pi / 2 + .3; x, y = r * math.cos(a), r * math.sin(a)
            m.lathe(x, y, [(0, z - .34), (.36, z), (0, z + .34)], C[['red', 'mustard', 'sky'][(j + k) % 3]], n=4)
    m.lathe(0, 0, [(0, 5.4), (.55, 6.05), (0, 6.8)], C['glass'], n=4)

def wheel(m, x, y, r, w):
    old = m.T; m.T = Matrix.Translation((x, y, r)) @ Matrix.Rotation(math.pi / 2 if x > 0 else -math.pi / 2, 4, 'Y')
    m.cyl(0, 0, -w / 2, r, w, C['black'], n=6)
    m.poly([(r * .5 * math.cos(TAU * i / 4), r * .5 * math.sin(TAU * i / 4), w / 2 + .02) for i in range(4)], C['metal'])
    m.T = old

def car(m):
    m.box(0, 0, .35, 2.3, 3.7, .95, C['coral'], ch=.4, v=True)
    m.box(0, .35, 1.3, 2.0, 2.2, .75, C['pane'], top=(.84, .76))
    m.box(0, .35, 2.05, 1.8, 1.85, .2, C['coral'])
    m.box(0, .35, 2.25, 1.75, 1.8, .4, C['snow'], ch=.35, v=True, top=(.78, .78))
    m.rect(0, 1.85, 0, .4, 1.5, .28, .1, C['white'])
    for x in (-1.12, 1.12):
        for y in (-1.15, 1.2): wheel(m, x, y, .52, .42)
    for u in (-.55, .55): m.disc(0, 1.85, u, .98, .24, .06, C['glass'], n=6, sides=False)

def bus(m):
    m.box(0, 0, .5, 2.6, 6.4, 2.6, C['mustard'], ch=.45, v=True)
    m.box(0, 0, 3.1, 2.3, 5.8, .4, C['snow'], ch=.4, v=True, top=(.85, .93))
    for f in (1, 3): m.rect(f, 1.3, -.4 if f == 1 else .4, 1.7, 4.4, .95, .05, C['pane'], sides=False)
    for f in (1, 3):
        for u in (-1.2, .4): m.rect(f, 1.36, u, 1.7, .16, .95, .03, C['mustard'], sides=False)
    for f in (1, 3): m.rect(f, 1.3, 0, 1.1, 5.2, .3, .04, C['red'], sides=False)
    m.rect(0, 3.2, 0, 1.6, 1.9, 1.15, .06, C['pane']); m.rect(2, 3.2, 0, 1.8, 1.7, .8, .05, C['pane'], sides=False)
    m.rect(0, 3.2, 0, .5, 1.7, .3, .1, C['white'])
    for u in (-.75, .75): m.disc(0, 3.2, u, 1.15, .27, .06, C['glass'], n=6, sides=False)
    for x in (-1.3, 1.3):
        for y in (-2.0, 2.1): wheel(m, x, y, .55, .4)

MODELS = [  # key, kind, theme, fn
    ('house_chalet', 'house', 'village', chalet), ('house_townhouse', 'house', 'village', townhouse), ('house_cottage', 'house', 'village', cottage_l),
    ('house_bakery', 'house', 'village', bakery), ('house_toyshop', 'house', 'village', toyshop), ('house_inn', 'house', 'village', inn),
    ('clocktower', 'landmark', 'village', clocktower), ('townhall', 'landmark', 'village', townhall), ('church', 'landmark', 'village', church),
    ('firestation', 'landmark', 'village', firestation), ('school', 'landmark', 'village', school), ('markethall', 'landmark', 'village', markethall),
    ('station', 'landmark', 'village', station), ('castle', 'landmark', 'village', castle),
    ('apt_balcony', 'city', 'city', apt_balcony), ('apt_round', 'city', 'city', apt_round), ('apt_step', 'city', 'city', apt_step),
    ('tower_spire', 'city', 'city', tower_spire), ('stadium', 'city', 'city', stadium), ('theatre', 'city', 'city', theatre),
    ('igloo', 'themed', 'ice', igloo), ('adobe', 'themed', 'desert', adobe), ('mushroom', 'themed', 'forest', mushroom),
    ('arcade', 'themed', 'neon', arcade), ('moondome', 'themed', 'moon', moondome), ('robotfactory', 'themed', 'factory', robotfactory),
    ('fountain', 'street', 'village', fountain), ('lamppost', 'street', 'village', lamppost), ('stall', 'street', 'village', stall),
    ('busstop', 'street', 'village', busstop), ('tree_decor', 'street', 'village', tree), ('car', 'street', 'city', car), ('bus', 'street', 'city', bus),
]
BUDGET = {'house': (250, 500), 'landmark': (250, 1100), 'city': (250, 1100), 'themed': (250, 1100), 'street': (60, 200)}

# ====================================================================== bake + export
def hemi(n=40):
    out = []
    for i in range(n):
        r = math.sqrt((i + .5) / n); a = i * 2.39996
        out.append(Vector((r * math.cos(a), r * math.sin(a), math.sqrt(1 - r * r))))
    return out
RAYS = hemi()

def bake(polys):
    """ambient occlusion by ray casting + top-light gradient, per face corner (deterministic)"""
    verts, faces = [], []
    for pts, _ in polys:
        faces.append(list(range(len(verts), len(verts) + len(pts)))); verts += pts
    bvh = BVHTree.FromPolygons(verts, faces)
    H = max(v.z for v in verts); reach = min(2.6, .8 + H * .14)
    cols = []
    for pts, col in polys:
        c = sum(pts, Vector()) / len(pts)
        nrm = Vector()
        for i in range(len(pts)): nrm += (pts[i] - c).cross(pts[(i + 1) % len(pts)] - c)
        nrm.normalize()
        q = nrm.to_track_quat('Z', 'Y').to_matrix()
        dirs = [q @ d for d in RAYS]; lo = min(p.z for p in pts); span = max(p.z for p in pts) - lo
        corner = []
        for p in pts:
            o = p.lerp(c, .12) + nrm * .03
            occ = 0
            for d in dirs:
                loc, hn, _, dist = bvh.ray_cast(o, d, reach)
                if loc is not None and hn.dot(d) > 0: loc = None   # back face: we started inside another part, do not smear black
                if d.z < -1e-3:
                    g = -o.z / d.z
                    if 0 <= g < reach and (loc is None or g < dist): loc, dist = True, g
                if loc is not None: occ += 1 - .6 * dist / reach
            ao = max(0, 1 - 1.05 * occ / len(dirs))
            ao = .12 + .88 * ao
            top = (.88 + .12 * min(1, max(0, p.z / H)) ** .6) * (1 + .05 * nrm.z)
            t = (p.z - lo) / span if span > .05 else 1   # each face also fades from its foot to its head
            if col == C['snow']: top = .97 + .05 * t if nrm.z > .45 else .86 + .1 * t; tone = (1, 1, 1) if nrm.z > .45 else (.80, .91, 1.06)
            elif col == C['glass']: top = 1.05; tone = (1, .72 + .36 * t, .45 + .75 * t)   # lamp glow
            else: top *= .89 + .17 * t; tone = (top ** -.45, 1, top ** -.1)   # darker = warmer, so cream and mustard never go olive
            shade = (.40, .48, .78)   # shadows lean blue, like the snow light
            corner.append(tuple(min(1, col[k] * tone[k] * top * (shade[k] + (1 - shade[k]) * ao)) for k in range(3)))
        cols.append(corner)
    return cols

def material():
    mat = bpy.data.materials.get('town')
    if mat: return mat
    mat = bpy.data.materials.new('town'); mat.use_nodes = True
    nt = mat.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .9; b.inputs['Specular IOR Level'].default_value = .1
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'
    nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    return mat

def build(key, fn):
    m = M(sum(map(ord, key)) * 31 + len(key)); fn(m)
    zmin = min(v.z for p, _ in m.polys for v in p)
    xs = [v.x for p, _ in m.polys for v in p]; ys = [v.y for p, _ in m.polys for v in p]
    off = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, zmin))   # origin: bottom centre
    polys = [([v - off for v in p], c) for p, c in m.polys]
    cols = bake(polys)
    verts, faces = [], []
    for pts, _ in polys:
        faces.append(list(range(len(verts), len(verts) + len(pts)))); verts += pts
    me = bpy.data.meshes.new(key); me.from_pydata(verts, [], faces); me.update()
    assert len(me.polygons) == len(polys)
    ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
    i = 0
    for cc in cols:
        for c in cc: ca.data[i].color = (*c, 1); i += 1
    me.color_attributes.active_color = ca
    me.materials.append(material())
    ob = bpy.data.objects.new(key, me); bpy.context.scene.collection.objects.link(ob)
    info = dict(height_m=round(max(v.z for v in verts), 2), radius_m=round(max(math.hypot(v.x, v.y) for v in verts), 2),
                tris=sum(len(f) - 2 for f in faces))
    return ob, info

def export(ob):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, ob.name + '.glb'), export_format='GLB', use_selection=True, export_yup=True,
                              export_vertex_color='MATERIAL', export_texcoords=False, export_normals=True, export_materials='EXPORT', export_animations=False)

# ====================================================================== preview
def preview(objs, infos, dirp, heroes):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*lin('BCD6F5'), 1); bg.inputs['Strength'].default_value = .75
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
    sun.data.energy = 2.6; sun.data.color = (1, .93, .82); sun.data.angle = .05
    sun.rotation_euler = (math.radians(48), 0, math.radians(-32))
    bpy.ops.mesh.primitive_plane_add(size=600); ground = bpy.context.object
    gm = bpy.data.materials.new('g'); gm.use_nodes = True
    gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*lin('DCE8F8'), 1)
    ground.data.materials.append(gm)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'
    fm = bpy.data.materials.new('ink'); fm.use_nodes = True
    nt = fm.node_tree; em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0.01, .012, .04, 1)
    nt.links.new(em.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    view = Vector((.55, -1, .72)).normalized()
    cam.rotation_euler = view.to_track_quat('Z', 'Y').to_euler()
    R = cam.rotation_euler.to_matrix(); right, up = R.col[0], R.col[1]
    def shot(ob, size, path, label=None):
        for o in objs: o.hide_render = o is not ob
        co = [v.co for v in ob.data.vertices]
        us = [v.dot(right) for v in co]; vs = [v.dot(up) for v in co]
        cu, cv = (min(us) + max(us)) / 2, (min(vs) + max(vs)) / 2
        S = max(max(us) - min(us), max(vs) - min(vs)) * 1.18
        if label: cv -= S * .03; S *= 1.06
        cam.data.ortho_scale = S
        target = right * cu + up * cv
        cam.location = target + view * 200; cam.data.clip_end = 600
        txt = None
        if label:
            cd = bpy.data.curves.new('t', 'FONT'); cd.body = label; cd.align_x = 'CENTER'; cd.size = S * .055; cd.materials.append(fm)
            txt = bpy.data.objects.new('t', cd); sc.collection.objects.link(txt)
            txt.rotation_euler = cam.rotation_euler; txt.location = target - up * (S * .47) + view * 100
        sc.render.resolution_x = sc.render.resolution_y = size; sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
        if txt: bpy.data.objects.remove(txt)
    T = 380; tiles = []
    for ob, inf in zip(objs, infos):
        p = os.path.join(dirp, 'tile_%s.png' % ob.name)
        shot(ob, T, p, '%s  %d tris  %.1fm' % (ob.name, inf['tris'], inf['height_m'])); tiles.append(p)
        if ob.name in heroes: shot(ob, 900, os.path.join(dirp, 'hero_%s.png' % ob.name))
    cols = min(6, len(tiles)); rows = math.ceil(len(tiles) / cols)
    sheet = bpy.data.images.new('sheet', cols * T, rows * T, alpha=True)
    import numpy as np
    buf = np.ones((rows * T, cols * T, 4), dtype=np.float32)
    for i, p in enumerate(tiles):
        im = bpy.data.images.load(p); a = np.empty(T * T * 4, dtype=np.float32); im.pixels.foreach_get(a)
        r, c = divmod(i, cols); y = (rows - 1 - r) * T
        buf[y:y + T, c * T:(c + 1) * T] = a.reshape(T, T, 4)
    sheet.pixels.foreach_set(buf.ravel()); sheet.filepath_raw = os.path.join(dirp, 'sheet.png'); sheet.file_format = 'PNG'; sheet.save()

def main():
    argv = sys.argv[1:]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(OUT, exist_ok=True)
    only = argv[1].split(',') if len(argv) > 1 else None
    objs, infos, kit, over = [], [], [], []
    for key, kind, theme, fn in MODELS:
        if only and key not in only: continue
        ob, info = build(key, fn); objs.append(ob); infos.append(info)
        lo, hi = BUDGET[kind]
        if not lo <= info['tris'] <= hi: over.append((key, info['tris'], lo, hi))
        if not only: export(ob)
        kit.append(dict(key=key, height_m=info['height_m'], radius_m=info['radius_m'], tris=info['tris'], kind=kind, theme=theme))
    if not only: json.dump(kit, open(os.path.join(OUT, 'kit.json'), 'w'), indent=1)
    print('TRIS total', sum(i['tris'] for i in infos), {k['key']: k['tris'] for k in kit})
    print('OUT OF BUDGET', over)
    if argv: preview(objs, infos, argv[0], only or ['house_chalet', 'house_bakery', 'house_toyshop', 'clocktower', 'castle', 'townhall', 'stadium', 'tower_spire'])

main()
