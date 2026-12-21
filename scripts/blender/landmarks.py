"""PATPAT landmarks kit: procedural hero props with baked AO/top-light vertex colours.

  /home/user/bpyenv/bin/python scripts/blender/landmarks.py [--only key,key] [--out DIR] [--no-render]

Models are authored in glTF space (metres, Y up, front +Z, origin bottom centre). One mesh + one material per
model (the rotating wheel / blades are a child node "spin" whose origin is the hub; spin it about +Z).
Writes assets-src/landmarks/<key>.glb + kit.json (+ preview renders into --out).
"""
import bpy, bmesh, os, json, struct, math, random, colorsys, argparse, tempfile
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KIT = os.path.join(ROOT, 'assets-src', 'landmarks')
TAU = math.tau
V = Vector


def lin(h):
    def f(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f((h >> 16 & 255) / 255), f((h >> 8 & 255) / 255), f((h & 255) / 255))


# palette: warm saturated accents against cool snow
SNOW, SNOW2, ICE, ICE2, ICE3 = lin(0xf6fbff), lin(0xdcecfb), lin(0xa9e4f7), lin(0x6cc4ee), lin(0x3f8fd6)
CORAL, RED, MUSTARD, TEAL, CREAM = lin(0xff6b57), lin(0xe0413f), lin(0xffbe2e), lin(0x1fb5a8), lin(0xffedc8)
NAVY, WOOD, WOOD2, WOOD3 = lin(0x2b3a67), lin(0xb0713c), lin(0x7c4a2a), lin(0xd89a5b)
STONE, STONE2, STONE3 = lin(0xf5ddb4), lin(0xcaa47c), lin(0x8d93ad)
WHITE, INK, WINDOW = lin(0xffffff), lin(0x26304f), lin(0xffd56a)
PINE, PINE2, PINK, VIOLET, SKY, LAVA, LAVA2 = lin(0x2f9e6e), lin(0x1f7a5c), lin(0xff8fb0), lin(0x8b6fd6), lin(0x58b7ff), lin(0xff7a12), lin(0xffd12a)


class Model:
    def __init__(self):
        self.parts = []          # (verts, faces, [face colours], glow: False | True lit window | 'flat' | 'glass', smooth)
        self.stack = [Matrix()]
        self.spin = None         # (Model, hub position)

    def push(self, at=(0, 0, 0), ry=0.0, rx=0.0, rz=0.0, s=1.0):
        self.stack.append(self.stack[-1] @ xform(at, (rx, ry, rz), s))

    def pop(self):
        self.stack.pop()

    def add(self, verts, faces, col, at=(0, 0, 0), rot=(0, 0, 0), s=1.0, glow=False, smooth=False):
        m = self.stack[-1] @ xform(at, rot, s)
        vs = [m @ V(v) for v in verts]
        if m.determinant() < 0:
            faces = [f[::-1] for f in faces]
        if callable(col):
            cols = [col(sum((vs[i] for i in f), V()) / len(f), k) for k, f in enumerate(faces)]
        else:
            cols = [col] * len(faces)
        self.parts.append((vs, faces, cols, glow, smooth))

    def tris(self):
        n = sum(len(f) - 2 for p in self.parts for f in p[1])
        return n + (self.spin[0].tris() if self.spin else 0)

    # ---- shapes ---------------------------------------------------------------
    def hull(self, pts, col, **kw):
        bm = bmesh.new()
        for p in pts:
            bm.verts.new(p)
        r = bmesh.ops.convex_hull(bm, input=bm.verts)
        junk = [e for e in r.get('geom_interior', []) if isinstance(e, bmesh.types.BMVert)]
        bmesh.ops.delete(bm, geom=list(set(junk)), context='VERTS')
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.verts.index_update()
        verts = [v.co.copy() for v in bm.verts]
        faces = [[v.index for v in f.verts] for f in bm.faces]
        bm.free()
        self.add(verts, faces, col, **kw)

    def box(self, size, col, b=0.0, taper=(1, 1), shift=(0, 0), **kw):
        """chamfered box, origin at its BOTTOM centre"""
        w, h, d = size
        b = min(b, w * .45, h * .45, d * .45) if min(w, h, d) > 1.2 else 0   # thin parts: a bevel is invisible
        pts = []
        for sx in (-1, 1):
            for sy in (0, 1):
                for sz in (-1, 1):
                    tx, tz = (taper[0], taper[1]) if sy else (1, 1)
                    ox, oz = (shift if sy else (0, 0))
                    X, Y, Z = sx * w / 2 * tx + ox, sy * h, sz * d / 2 * tz + oz
                    if b <= 0:
                        pts.append((X, Y, Z))
                        continue
                    by = b if not sy else -b
                    pts += [(X, Y + by, Z - sz * b), (X - sx * b, Y, Z - sz * b), (X - sx * b, Y + by, Z)]
        self.hull(pts, col, **kw)

    def lathe(self, prof, n, col, phase=0.0, mod=None, **kw):
        """surface of revolution. prof = [(r, y)] bottom->top; r=0 makes an apex. col(centre, seg, ring) or a colour.
        mod(seg, ring) -> (radius factor, dy) shapes scallops, puffs and fur."""
        verts, rings, faces, ids = [], [], [], []
        for q, (r, y) in enumerate(prof):
            if r <= 1e-6:
                rings.append([len(verts)])
                verts.append((0, y, 0))
            else:
                rings.append(list(range(len(verts), len(verts) + n)))
                k = [mod(i, q) if mod else (1, 0) for i in range(n)]
                verts += [(r * k[i][0] * math.sin(TAU * (i + phase) / n), y + k[i][1], r * k[i][0] * math.cos(TAU * (i + phase) / n)) for i in range(n)]
        for j in range(len(prof) - 1):
            a, b = rings[j], rings[j + 1]
            for i in range(n):
                k = (i + 1) % n
                if len(a) == 1 and len(b) == 1:
                    continue
                if len(a) == 1:
                    faces.append([a[0], b[k], b[i]])
                elif len(b) == 1:
                    faces.append([a[i], a[k], b[0]])
                else:
                    faces.append([a[i], a[k], b[k], b[i]])
                ids.append((i, j))
        c = (lambda p, f: col(p, *ids[f])) if callable(col) else col
        self.add(verts, faces, c, **kw)

    def cyl(self, rb, rt, h, n, col, b=0.0, **kw):
        """capped (optionally bevelled) frustum standing on its origin"""
        prof = [(0, 0), (rb - b, 0), (rb, b), (rt, h - b), (rt - b, h), (0, h)] if b else [(0, 0), (rb, 0), (rt, h), (0, h)]
        self.lathe(prof, n, (lambda p, i, j: col) if not callable(col) else col, **kw)

    def cone(self, r, h, n, col, **kw):
        self.lathe([(0, 0), (r, 0), (0, h)], n, col, **kw)

    def dome(self, r, h, n, col, rings=4, **kw):
        prof = [(r * math.cos(math.pi / 2 * i / rings), h * math.sin(math.pi / 2 * i / rings)) for i in range(rings)]
        self.lathe([(0, 0)] + prof + [(0, h)], n, col, **kw)

    def cap(self, r, h, n, col=SNOW, drip=0.0, seed=1, over=1.08, round=False, **kw):
        """thick snow cap with a soft drip fringe; origin at the brim"""
        rnd = random.Random(seed)
        low = [(-drip * rnd.uniform(.2, 1.0) if i % 2 == 0 else -drip * .08) for i in range(n)]
        R = r * over
        def ring(rr, y): return [(rr * math.sin(TAU * i / n), y if y is not None else low[i], rr * math.cos(TAU * i / n)) for i in range(n)]
        verts = ring(R, None) + ring(R * (.97 if round else .74), h * .32) + ring(R * (.62 if round else .34), h * (.8 if round else .68)) + [(0, h, 0)]
        faces = []
        for j in range(2):
            for i in range(n):
                k = (i + 1) % n
                faces.append([j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i])
        faces += [[2 * n + i, 2 * n + (i + 1) % n, 3 * n] for i in range(n)]
        self.add(verts, faces, col, smooth=True, **kw)

    def ico(self, r, col, sub=1, jit=0.0, seed=0, scl=(1, 1, 1), flat_y=None, **kw):
        if sub == 1 and not jit and flat_y is None and r * max(scl) < .8 and 'rot' not in kw and not kw.get('glow'):
            return self.blob(r, col, scl, kw.get('at', (0, 0, 0)))
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
        rnd = random.Random(seed)
        verts = []
        for v in bm.verts:
            k = r * (1 + rnd.uniform(-jit, jit))
            p = [v.co.x * k * scl[0], v.co.z * k * scl[1], -v.co.y * k * scl[2]]
            if flat_y is not None:
                p[1] = max(p[1], flat_y)
            verts.append(p)
        faces = [[v.index for v in f.verts] for f in bm.faces]
        bm.free()
        self.add(verts, faces, col, **kw)

    def prism(self, poly, depth, col, b=0.0, **kw):
        """convex XY polygon extruded along Z (centred), edges optionally bevelled"""
        cx = sum(p[0] for p in poly) / len(poly)
        cy = sum(p[1] for p in poly) / len(poly)
        pts = []
        for x, y in poly:
            d = math.hypot(x - cx, y - cy) or 1
            ix, iy = x - (x - cx) / d * b, y - (y - cy) / d * b
            pts += [(x, y, depth / 2 - b), (x, y, -depth / 2 + b)]
            if b:
                pts += [(ix, iy, depth / 2), (ix, iy, -depth / 2)]
        self.hull(pts, col, **kw)

    def tube(self, path, radii, n, col, **kw):
        path = [V(p) for p in path]
        radii = radii if isinstance(radii, (list, tuple)) else [radii] * len(path)
        verts, faces = [], []
        side = None
        for j, p in enumerate(path):
            t = (path[min(j + 1, len(path) - 1)] - path[max(j - 1, 0)]).normalized()
            if side is None:
                side = t.orthogonal().normalized()
            side = (side - t * side.dot(t)).normalized()
            up = t.cross(side)
            verts += [p + (side * math.cos(TAU * i / n) + up * math.sin(TAU * i / n)) * radii[j] for i in range(n)]
        for j in range(len(path) - 1):
            for i in range(n):
                k = (i + 1) % n
                faces.append([j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i])
        faces.append([i for i in range(n)][::-1])
        faces.append([(len(path) - 1) * n + i for i in range(n)])
        self.add(verts, faces, col, **kw)

    def torus(self, R, r, n, m, col, **kw):
        """ring in the XZ plane"""
        verts, faces = [], []
        for i in range(n):
            a = TAU * i / n
            for j in range(m):
                p = TAU * j / m
                rr = R + r * math.cos(p)
                verts.append((rr * math.sin(a), r * math.sin(p), rr * math.cos(a)))
        for i in range(n):
            for j in range(m):
                i2, j2 = (i + 1) % n, (j + 1) % m
                faces.append([i * m + j, i2 * m + j, i2 * m + j2, i * m + j2])
        self.add(verts, faces, col, **kw)

    # ---- reusable bits ----------------------------------------------------------
    def slab(self, outline, depth, col, **kw):
        """convex XY outline extruded to +Z with NO back face (it always sits on a wall)"""
        n = len(outline)
        verts = [(x, y, z) for z in (0, depth) for x, y in outline]
        faces = [list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)]
        self.add(verts, faces, col, **kw)

    def window(self, w, h, frame=CREAM, glass=WINDOW, arch=True, at=(0, 0, 0), rot=(0, 0, 0)):
        """chunky window facing +Z, origin at its sill centre"""
        def outline(w_, h_, y0):
            r = w_ / 2
            top = [(r * math.cos(a), y0 + h_ - r + r * math.sin(a)) for a in (0, math.pi / 3, 2 * math.pi / 3, math.pi)] if arch else [(r, y0 + h_), (-r, y0 + h_)]
            return [(-r, y0), (r, y0)] + top
        self.push(at, rot[1], rot[0], rot[2])
        t = w * .17
        self.slab(outline(w + 2 * t, h + 2 * t, -t), w * .13, frame)
        self.slab(outline(w, h, 0), w * .19, glass, glow=(glass == WINDOW))
        self.pop()

    def gable(self, w, rise, depth, roofc, wallc, thick, snow=True, seed=3, at=(0, 0, 0), ry=0):
        """storybook roof over a w x depth body, ridge along Z; origin at the eave line. The eaves kick out, and one
        thick snow pillow lies over the ridge and hangs down in rounded drips, so the roof colour shows between them."""
        self.push(at, ry)
        ov = thick * 2.2
        half, top = w / 2 + ov, rise + thick
        dz = depth + ov * 1.7
        slope = rise / (w / 2)

        def y_at(x): return top - slope * x if x < w / 2 else thick - slope * .4 * (x - w / 2)
        self.prism([(-w / 2, 0), (w / 2, 0), (0, rise)], depth, wallc)
        xs = (-half, -w / 2, 0, w / 2, half)
        verts = [(x, y_at(abs(x)) - d, z) for z in (dz / 2, -dz / 2) for d in (0, thick) for x in xs]
        faces = []
        for i in range(4):
            faces += [[i, i + 10, i + 11, i + 1], [i + 5, i + 6, i + 16, i + 15], [i, i + 1, i + 6, i + 5], [i + 11, i + 10, i + 15, i + 16]]
        faces += [[0, 5, 15, 10], [4, 14, 19, 9]]
        self.add(verts, [f[::-1] for f in faces], roofc)
        if snow:
            rnd = random.Random(seed)
            lobes = max(2, min(4, round(dz / (thick * 3.6))))
            h, sz = thick * .95, dz * 1.03
            st = [(-.5, None)] + [(-.5 + (i + u) / lobes, u) for i in range(lobes) for u in (.05, .22, .78, .95)] + [(.5, None)]
            verts, faces, hang = [], [], {}
            for q, (u, k) in enumerate(st):
                for sx in (-1, 1):
                    lobe = (int((u + .5) * lobes), sx)
                    f = hang.setdefault(lobe, rnd.uniform(.88, 1.07))
                    x = half * (.76 if k is None or k < .2 or k > .8 else f)
                    hh = h * (.5 if k is None else 1.0)
                    row = [(sx * x, y_at(x) - thick * (.8 if x > half * .97 else .1), u * sz), (sx * x * .95, y_at(x * .95) + hh, u * sz)]
                    if thick > .4:   # a shoulder keeps the upper slope one clean sheet
                        row.append((sx * half * .56, y_at(half * .56) + hh * 1.2, u * sz))
                    verts += row if sx < 0 else [(0, top + hh * 1.25, u * sz)] + row[::-1]
            w_ = len(verts) // len(st)
            for q in range(len(st) - 1):
                faces += [[q * w_ + i, q * w_ + w_ + i, q * w_ + w_ + 1 + i, q * w_ + 1 + i] for i in range(w_ - 1)]
            for q, z in ((0, -sz / 2), (len(verts) - w_, sz / 2)):   # end caps follow the roof line: the gable wall stays open
                c = len(verts)
                verts.append((0, top - thick * .1, z))
                half_ = [[q + i for i in range(w_ // 2 + 1)] + [c], [c] + [q + i for i in range(w_ // 2, w_)]]
                faces += [f if q == 0 else f[::-1] for f in half_]
            self.add(verts, faces, SNOW)
        self.pop()

    def pine(self, h, at, seed=0):
        r = h * .34
        self.cyl(r * .2, r * .16, h * .22, 5, WOOD2, at=at)
        for k, (yy, rr, hh) in enumerate(((.16, 1.0, .40), (.40, .78, .36), (.62, .56, .38))):
            a = V(at) + V((0, h * yy, 0))
            self.lathe([(r * rr, 0), (r * rr * .45, h * hh * .55)], 6, PINE if k % 2 == 0 else PINE2, at=a, phase=seed + k * .5)
            self.lathe([(r * rr * .50, h * hh * .48), (0, h * hh)], 6, SNOW, at=a, phase=seed + k * .5)

    def ball(self, r, col, scl=(1, 1, 1), at=(0, 0, 0), rot=(0, 0, 0), n=8, rings=4):
        prof = [(r * math.sin(math.pi * i / rings), -r * math.cos(math.pi * i / rings)) for i in range(rings + 1)]
        prof[0], prof[-1] = (0, -r), (0, r)
        self.lathe(prof, n, col, at=at, rot=rot, s=scl, smooth=True)

    def blob(self, r, col, scl=(1, 1, 1), at=(0, 0, 0), top=1.0):
        """10-triangle soft lump for drips, knobs and lamps"""
        verts = [(r * scl[0] * math.sin(TAU * i / 5), 0, r * scl[2] * math.cos(TAU * i / 5)) for i in range(5)]
        verts += [(0, r * scl[1] * top, 0), (0, -r * scl[1], 0)]
        faces = [f for i in range(5) for f in ([i, (i + 1) % 5, 5], [(i + 1) % 5, i, 6])]
        self.add(verts, faces, col, at=at, smooth=2)

    def mound(self, r, h, at=(0, 0, 0), n=10, seed=2, col=SNOW):
        rnd = random.Random(seed)
        k = [rnd.uniform(.9, 1.08) for _ in range(n)]
        verts = [(r * f * math.sin(TAU * i / n) * rr, y, r * f * math.cos(TAU * i / n) * rr)
                 for f, y in ((1.0, 0), (.9, h * .65), (.62, h)) for i, rr in enumerate(k)] + [(0, h * 1.02, 0)]
        faces = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(2) for i in range(n)]
        faces += [[2 * n + i, 2 * n + (i + 1) % n, 3 * n] for i in range(n)]
        self.add(verts, faces, col, at=at, smooth=True)


def xform(at, rot, s):
    sc = Matrix.Diagonal((s, s, s, 1)) if not isinstance(s, (tuple, list)) else Matrix.Diagonal((*s, 1))
    return Matrix.Translation(V(at)) @ Euler(rot, 'XYZ').to_matrix().to_4x4() @ sc


def stripes(a, b, per=1):
    return lambda p, i, j: a if (i // per) % 2 == 0 else b


def bands(cols):
    return lambda p, i, j: cols[j % len(cols)]


# =============================================================================
# MODELS
# =============================================================================

def balloon(m, main, alt, trim):
    n = 16
    prof = [(1.35, 5.6), (3.0, 6.8), (5.0, 9.0), (5.9, 11.6), (5.6, 14.0), (4.3, 16.1), (2.2, 17.4), (0, 17.8)]
    # puffy gores (seams pulled in) and a scalloped trim band cut out of the envelope itself
    def mod(i, j):
        return (1.05 if i % 2 else .93), (0 if j not in (2, 3) else (-.5 if i % 2 else .4) * (1 if j == 2 else -.6))
    m.lathe(prof, n, lambda p, i, j: trim if j == 2 else (main if (i // 2) % 2 == 0 else alt), mod=mod, smooth=True)
    m.cap(2.7, 1.5, 12, drip=1.1, at=(0, 16.95, 0), seed=4, over=1.05, round=True)
    m.ico(.7, trim, scl=(1, .8, 1), at=(0, 18.7, 0))
    m.torus(1.4, .36, 12, 4, trim, at=(0, 5.6, 0))
    m.box((3.5, 2.3, 3.5), WOOD, b=.35, taper=(1.12, 1.12))
    m.box((4.3, .6, 4.3), CORAL if trim != CORAL else TEAL, b=.2, at=(0, 2.1, 0))
    m.box((3.4, .1, 3.4), lin(0x4a2c22), at=(0, 2.66, 0))
    m.box((3.85, .4, 3.85), WOOD2, b=.1, at=(0, .7, 0))
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.tube([(sx * 1.75, 2.5, sz * 1.75), (sx * .95, 5.6, sz * .95)], .19, 4, CREAM)
        for z in (-.9, .9):   # sandbags
            m.ico(.6, CREAM, scl=(.75, 1, .75), at=(sx * 2.25, 1.35, z))
    m.cyl(.7, .85, .55, 8, STONE3, at=(0, 3.5, 0))
    m.lathe([(.55, 0), (.75, .5), (0, 1.9)], 6, lambda p, i, j: LAVA if j == 0 else LAVA2, at=(0, 4.0, 0), glow=True)


def galata(m):
    n = 12
    m.push(s=(1.2, 1, 1.2))
    m.mound(8.2, 1.0, n=14)
    m.lathe([(0, 0), (6.0, 0), (6.0, 2.2), (5.4, 2.7)], n, STONE2)
    m.lathe([(5.3, 2.4), (4.85, 11), (4.5, 20)], n, STONE)
    for a, y in ((.52, 4.2), (-.5, 8.2), (.95, 8.6), (.1, 14.6), (-.95, 15.0), (.55, 17.6), (2.6, 7), (3.6, 13), (4.4, 6)):   # chunky quoins
        r = 5.35 - y * .044
        m.slab([(-.8, 0), (.8, 0), (.8, .85), (-.8, .85)], .22, STONE2, at=(r * .975 * math.sin(a), y, r * .975 * math.cos(a)), rot=(0, a, 0))
    for y in (9.4, 16.2):
        m.torus(4.85 if y < 12 else 4.65, .28, n, 3, CREAM, at=(0, y, 0))
    # gallery
    m.lathe([(4.5, 20), (5.7, 21), (5.7, 21.7), (4.2, 21.7)], n, CREAM)
    for i in range(n):
        a = TAU * i / n
        m.box((.45, 1.1, .45), STONE2, b=.1, at=(5.35 * math.sin(a), 21.7, 5.35 * math.cos(a)), rot=(0, a, 0))
    m.torus(5.35, .25, n, 3, CREAM, at=(0, 22.9, 0))
    m.lathe([(4.1, 21.7), (4.1, 26)], n, STONE)
    for i in range(6):  # arched windows all round the top drum
        a = TAU * i / 6
        m.window(1.5, 2.8, at=(4.08 * math.sin(a), 22.6, 4.08 * math.cos(a)), rot=(0, a, 0))
    m.lathe([(4.1, 25.6), (4.9, 26), (4.9, 26.6), (3.9, 26.8)], n, CREAM)
    m.lathe([(0, 26.8), (6.0, 26.2), (3.7, 29.6), (1.9, 32.8), (0, 36.2)], n, CORAL)
    m.cap(2.9, 5.2, 12, drip=1.5, at=(0, 31.2, 0), seed=5)
    m.ico(.6, MUSTARD, at=(0, 36.4, 0))
    m.cyl(.14, .1, 2.0, 5, MUSTARD, at=(0, 36.4, 0))
    m.ico(.32, MUSTARD, at=(0, 38.4, 0))
    # oversized door and stair windows
    m.window(2.8, 4.4, glass=WOOD2, frame=CREAM, at=(0, .5, 5.75))
    for y, a in ((6.0, .0), (11.3, .52), (11.3, -.52), (17.0, 0)):
        r = 5.2 - y * .038
        m.window(1.5, 2.4, at=(r * math.sin(a), y, r * math.cos(a)), rot=(0, a, 0))
    m.pop()
    for sx in (-1, 1):
        m.pine(5.5, (sx * 7.0, .5, 2.0), seed=sx)


def mosque(m):
    m.box((24, 1.0, 19), STONE3, b=.35)
    m.box((23, .5, 18), SNOW, at=(0, .95, 0))
    m.box((17, 8, 13), CREAM, b=.4, at=(0, 1.2, -1))
    m.box((18, .9, 14), CORAL, b=.3, at=(0, 9.0, -1))
    # central dome on a windowed drum
    m.lathe([(6.2, 9.4), (6.2, 11.8), (6.6, 12.1), (6.6, 12.6), (5.9, 12.7)], 10, STONE, at=(0, 0, -1))
    m.lathe([(5.9, 12.6), (6.1, 14.2), (5.4, 16.4), (3.7, 18.1), (1.4, 19.0), (0, 19.2)], 10, stripes(TEAL, lin(0x27c9ba), 1), at=(0, 0, -1), smooth=True)
    m.cap(3.9, 1.7, 12, drip=.9, at=(0, 17.9, -1), seed=7, round=True)
    m.ico(.55, MUSTARD, at=(0, 20.0, -1)); m.cyl(.14, .1, 1.6, 5, MUSTARD, at=(0, 20.0, -1)); m.ico(.3, MUSTARD, at=(0, 21.6, -1))
    # small corner domes
    for sx in (-1, 1):
        for sz in (-1, 1):
            at = (sx * 6.3, 9.8, -1 + sz * 4.4)
            m.cyl(2.1, 2.1, .9, 8, STONE, at=at)
            m.dome(2.25, 2.4, 8, TEAL, rings=3, at=(at[0], at[1] + .85, at[2]), smooth=True)
            m.ico(.28, MUSTARD, at=(at[0], at[1] + 3.75, at[2]))
    # portal + windows
    m.box((7.6, 7.6, 2.0), STONE, b=.35, at=(0, 1.2, 6.0))
    m.box((8.4, .7, 2.6), CORAL, b=.25, at=(0, 8.6, 6.0))
    m.gable(7.2, 1.9, 1.6, TEAL, STONE, .35, at=(0, 9.3, 6.0))
    m.window(3.3, 5.6, glass=WOOD2, frame=CORAL, at=(0, 1.4, 7.05))
    for sx in (-1, 1):
        m.window(1.7, 3.6, at=(sx * 6.2, 3.4, 5.55))
    # two chunky minarets
    for sx in (-1, 1):
        at = (sx * 11.0, 1.0, 5.0)
        m.push(at)
        m.box((3.0, 3.4, 3.0), STONE, b=.35)
        m.lathe([(1.5, 3.2), (1.3, 15.5)], 8, CREAM)
        for y in (15.0, 21.0):
            m.lathe([(1.2, y - 1.1), (2.4, y), (2.4, y + .8), (1.2, y + 1.1)], 8, CORAL)
        m.lathe([(1.25, 15.6), (1.15, 21)], 8, CREAM)
        m.lathe([(1.15, 21.6), (1.1, 23.6)], 8, CREAM)
        m.lathe([(0, 23.4), (1.95, 23.2), (.75, 26.4), (0, 29.0)], 8, TEAL)
        m.cap(.95, 2.7, 6, drip=.7, at=(0, 26.2, 0), over=1.0)
        m.ico(.42, MUSTARD, at=(0, 29.3, 0))
        m.pop()


def hull_loft(m, stations, col, **kw):
    """ship hull: stations = [(z, half_width, keel_y, deck_y)]; cross-section keel, bilge, side, deck"""
    ring = 7
    verts, faces = [], []
    for z, w, k, d in stations:
        h = d - k
        verts += [(0, k, z), (w * .72, k + h * .14, z), (w, k + h * .55, z), (w * .96, d, z),
                  (-w * .96, d, z), (-w, k + h * .55, z), (-w * .72, k + h * .14, z)]
    for s in range(len(stations) - 1):
        for i in range(ring):
            a, b = s * ring + i, s * ring + (i + 1) % ring
            faces.append([a, b, b + ring, a + ring])
    faces.append(list(range(ring))[::-1])
    faces.append([(len(stations) - 1) * ring + i for i in range(ring)])
    ids = []
    for s in range(len(stations) - 1):
        ids += list(range(ring))
    ids += [-1, -1]
    m.add(verts, faces, (lambda p, f: col(p, ids[f])) if callable(col) else col, **kw)


def porthole(m, sx, x, y, z, frame, glass, glow=False):
    """flat hexagon ring + pane on a hull side (sx = +1 / -1)"""
    for r, d, c, g in ((.75, .14, frame, False), (.48, .2, glass, glow)):
        m.slab([(r * math.cos(TAU * i / 6), r * math.sin(TAU * i / 6)) for i in range(6)], d, c, at=(sx * x, y, z), rot=(0, sx * math.pi / 2, 0), glow=g)


def water_base(m, rx, rz, n=18, seed=9):
    """a choppy little sea slab so ships sit in something instead of on the snow"""
    rnd = random.Random(seed)
    k = [rnd.uniform(.93, 1.07) for _ in range(n)]
    def ring(f, y): return [(rx * f * k[i] * math.sin(TAU * i / n), y, rz * f * k[i] * math.cos(TAU * i / n)) for i in range(n)]
    verts = ring(1.0, 0) + ring(.96, .7) + ring(.7, .75) + [(0, .75, 0)]
    faces = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(2) for i in range(n)]
    faces += [[2 * n + i, 2 * n + (i + 1) % n, 3 * n] for i in range(n)]
    m.add(verts, faces, lambda p, f: lin(0x4fb4e8) if f < n else (lin(0x66cdf2) if f < 2 * n else lin(0x3a9bd8)))
    for i in range(0, n, 2):  # foam puffs
        m.ico(rx * .09, SNOW, scl=(1, .55, 1.2), at=(rx * .98 * k[i] * math.sin(TAU * i / n), .55, rz * .98 * k[i] * math.cos(TAU * i / n)), smooth=True)


def galleon(m):
    water_base(m, 7.2, 14.5)
    st = [(-10.0, 3.2, 1.4, 8.2), (-7.0, 3.9, .5, 6.6), (-6.8, 3.9, .5, 5.2), (0, 4.1, .4, 4.7), (5.0, 3.8, .5, 5.0), (8.6, 2.4, 1.0, 6.0), (11.6, .25, 3.4, 7.0)]
    def col(p, i):
        if i == -1:
            return WOOD3
        return [WOOD2, WOOD, WOOD, WOOD3, WOOD, WOOD, WOOD2][i]
    hull_loft(m, st, col)
    # gunwales + mustard stripe
    for sx in (-1, 1):
        m.tube([(sx * w * 1.0, d + .1, z) for z, w, k, d in st], .34, 5, MUSTARD)
        m.tube([(sx * (w + .05), k + (d - k) * .55, z) for z, w, k, d in st], .28, 4, WOOD2)
        for z in (-3.6, -.6, 2.4):
            porthole(m, sx, 4.05, 3.4, z, MUSTARD, INK)
    # stern castle with cream windows and a coral roof rail
    m.box((6.4, .5, 3.6), CORAL, b=.18, at=(0, 8.1, -8.4))
    for x in (-1.7, 0, 1.7):
        m.window(1.0, 1.5, at=(x, 4.9, -10.05), rot=(0, math.pi, 0))
    for sx in (-1, 1):
        m.window(.9, 1.3, at=(sx * 3.75, 5.2, -8.3), rot=(0, sx * math.pi / 2, 0))
        m.ico(.45, LAVA2, at=(sx * 2.8, 9.3, -9.8), glow=True)
        m.cyl(.14, .14, .8, 5, INK, at=(sx * 2.8, 8.4, -9.8))
    # masts, billowing sails, flags
    def sail(y, z, w, h, stripe):
        cols, rows = 6, 2
        verts, faces = [], []
        for r in range(rows + 1):
            v = r / rows
            for c in range(cols + 1):
                u = c / cols * 2 - 1
                bulge = (1 - u * u * .75) * math.sin(math.pi * (.12 + .76 * v)) * h * .3
                verts.append((u * w / 2 * (1 - .14 * v), y + v * h, z + bulge))
        n = cols + 1
        for r in range(rows):
            for c in range(cols):
                a = r * n + c
                faces.append([a, a + 1, a + n + 1, a + n])
        colf = lambda p, f: stripe if (f % cols) % 2 else CREAM
        m.add(verts, faces, colf, smooth=True)
        m.add([(v[0], v[1], v[2] - .14) for v in verts], [f[::-1] for f in faces], colf, smooth=True)
        for yy, ww in ((y, w), (y + h, w * .86)):
            m.tube([(-ww / 2 - .4, yy, z), (ww / 2 + .4, yy, z)], .24, 5, WOOD2)
    for z, top, sails in ((1.2, 22.5, ((8.0, 8.4, 6.4), (15.6, 6.4, 4.6))), (-5.0, 19.0, ((9.6, 6.6, 4.6), (15.0, 5.0, 3.0)))):
        m.cyl(.52, .3, top - 3.5, 7, WOOD2, at=(0, 3.5, z))
        for y, w, h in sails:
            sail(y, z + .35, w, h, CORAL)
        m.lathe([(.5, 0), (1.2, .9), (1.0, 1.0)], 8, WOOD, at=(0, top - 1.6, z))
        m.prism([(0, 0), (-.0, 1.7), (3.0, .85)], .16, TEAL, at=(0, top - .3, z), rot=(0, math.pi / 2, 0))
        m.ico(.35, MUSTARD, at=(0, top + 1.5, z))
    m.tube([(0, 6.2, 9.6), (0, 9.4, 15.0)], [.42, .2], 6, WOOD2)
    m.prism([(-14.7, 9.4), (-9.8, 6.7), (-9.0, 14.0)], .2, CREAM, rot=(0, math.pi / 2, 0))
    m.ico(.7, MUSTARD, scl=(.8, 1, 1.3), at=(0, 6.3, 11.7))  # figurehead


def volcano(m):
    n = 16
    rnd = random.Random(21)
    prof = [(26, 0), (21.5, 4.0), (15.5, 10), (11.5, 16), (9.2, 20.5), (8.6, 22.8), (6.4, 22.2), (4.8, 19.6)]
    wob = [[(1 + rnd.uniform(-.09, .09), rnd.uniform(-.5, .5) if 0 < j < 5 else 0) for _ in range(n)] for j in range(len(prof))]
    strata = [lin(0x5b4258), lin(0x6d4c5e), lin(0x82586a), lin(0x6d4c5e), lin(0x97626b), lin(0xb4706a), lin(0xc65a3a)]
    m.lathe(prof, n, bands(strata), mod=lambda i, j: wob[j][i])
    m.lathe([(5.4, 20.4), (2.5, 21.0), (0, 21.3)], n, LAVA2, glow=True)
    # lava tongues pouring over the rim: thick ribbons hugging the flanks, ending in fat pools
    run = [(6.0, 23.4), (8.7, 23.6), (9.8, 20.7), (12.2, 16.0), (16.2, 10.2), (22.0, 4.6), (26.5, 1.2)]
    for a, ln, w in ((.22, 7, 3.2), (1.5, 5, 2.2), (-1.1, 6, 2.7), (2.9, 7, 2.8), (-2.4, 4, 2.2)):
        path = [(r * 1.03 * math.sin(a + math.sin(j * 1.9 + a * 3) * .09), y + .25, r * 1.03 * math.cos(a + math.sin(j * 1.9 + a * 3) * .09)) for j, (r, y) in enumerate(run[:ln])]
        verts, fs = [], []
        for j, p_ in enumerate(path):
            p_ = V(p_)
            side = V((math.cos(a), 0, -math.sin(a))) * w * (.95 + .1 * (j % 2) + (.55 if j == ln - 1 else 0))
            out_ = V((math.sin(a), .6, math.cos(a))).normalized()
            verts += [p_ - side - out_ * .5, p_ - side * .45 + out_ * .8, p_ + side * .45 + out_ * .8, p_ + side - out_ * .5]
        for j in range(ln - 1):
            o = j * 4
            fs += [[o + 4 + k, o + 5 + k, o + 1 + k, o + k] for k in range(3)]
        fs.append([len(verts) - 1, len(verts) - 2, len(verts) - 3, len(verts) - 4][::-1])
        m.add(verts, fs, lambda p__, f: LAVA2 if f % 3 == 1 and f < 3 * ln - 3 else LAVA, glow='flat')
    # the eruption: a tall lava fountain, flying bombs, and a cauliflower smoke column lit orange from below
    m.lathe([(3.6, 0), (2.4, 4.0), (3.4, 7.0), (0, 10.5)], 7, lambda p, i, j: LAVA if j == 0 else LAVA2, at=(0, 21, 0), glow='flat',
            mod=lambda i, j: (1.25, 1.6) if j == 2 and i % 2 else (.85, -.6) if j == 2 else (1, 0))
    glowc, s1, s2, s3 = lin(0xe8917a), lin(0xb59cb4), lin(0xd2c2d6), lin(0xefe6f2)
    for i, (x, y, z, r, c) in enumerate(((-3.4, 28.5, -2.5, 3.2, glowc), (3.6, 29.5, -2.0, 3.6, glowc), (0, 33.5, -3.0, 5.2, s1), (-6.0, 35.5, -1.5, 4.2, s2),
                                         (6.2, 36.5, -2.0, 4.8, s2), (.6, 40.0, -2.0, 5.6, s3))):
        m.ico(r, c, sub=2 if r > 4.5 else 1, scl=(1.1, .85, 1), jit=.05, seed=i, at=(x, y, z), smooth=True)
    for i, (a, rr, y) in enumerate(((.7, 11, 27), (2.3, 11, 30), (4.0, 11, 28), (5.5, 12, 25.5))):
        m.ico(1.5 - .15 * i, LAVA2 if i % 2 else LAVA, at=(rr * math.sin(a), y, rr * math.cos(a)), glow='flat')
    for i in range(9):  # boulders and pines round the foot
        a = TAU * i / 9 + .3
        if i % 3 == 0:
            m.pine(9.5, (28 * math.sin(a), 0, 28 * math.cos(a)), seed=i)
        else:
            m.ico(3.0, strata[i % 3], jit=.2, seed=i + 30, flat_y=-.6, at=(25.5 * math.sin(a), .8, 25.5 * math.cos(a)))


def ferris(m):
    R, cy = 13.0, 17.6
    m.box((17, 1.2, 9), NAVY, b=.4)
    m.box((15, .6, 7.4), CORAL, b=.2, at=(0, 1.1, 0))
    for sz in (-1, 1):
        for sx in (-1, 1):
            m.tube([(sx * 6.8, 1.2, sz * 2.9), (sx * .5, cy, sz * 2.0)], [1.0, .65], 5, VIOLET)
        m.tube([(-4.0, 7.6, sz * 2.45), (4.0, 7.6, sz * 2.45)], .45, 4, VIOLET)
        m.cyl(1.5, 1.5, .8, 10, MUSTARD, b=.25, at=(0, cy, sz * 1.9), rot=(sz * math.pi / 2, 0, 0))
    m.tube([(0, cy, -2.2), (0, cy, 2.2)], .55, 8, STONE3)
    # ticket booth
    m.box((3.2, 2.8, 2.6), CREAM, b=.25, at=(-5.0, 1.6, 4.6))
    m.lathe([(0, 0), (2.6, 0), (0, 2.0)], 8, stripes(RED, CREAM), at=(-5.0, 4.3, 4.6))
    m.cap(1.5, 1.2, 8, drip=.5, at=(-5.0, 5.3, 4.6))
    m.slab([(-.8, 0), (.8, 0), (.8, 1.4), (-.8, 1.4)], .2, WINDOW, at=(-5.0, 2.7, 5.75), glow=True)
    w = Model()
    N = 8
    for sz in (-.95, .95):
        w.torus(R, .5, 24, 3, CREAM, rot=(math.pi / 2, 0, 0), at=(0, 0, sz))
        w.torus(R * .5, .42, 8, 3, MUSTARD, rot=(math.pi / 2, 0, 0), at=(0, 0, sz))
        for i in range(N):
            a = TAU * i / N
            w.tube([(0, 0, sz), (R * math.cos(a), R * math.sin(a), sz)], .44, 3, CORAL if i % 2 else TEAL)
    w.cyl(1.4, 1.4, 2.6, 8, CORAL, b=.3, at=(0, 0, -1.3), rot=(math.pi / 2, 0, 0))
    cols = [CORAL, MUSTARD, TEAL, SKY, PINK]
    for i in range(N):
        a = TAU * i / N
        x, y = R * math.cos(a), R * math.sin(a)
        c = cols[i % 5]
        axis = (math.pi / 2, 0, 0)
        w.lathe([(0, -1.6), (2.3, -1.2), (2.3, 1.2), (0, 1.6)], 8, c, at=(x, y, 0), rot=axis)
        w.lathe([(1.15, 1.2), (1.15, 1.75), (0, 1.8)], 6, WINDOW, at=(x, y, 0), rot=axis, glow='flat')   # round window
    for i in range(12):
        a = TAU * (i + .5) / 12
        w.blob(.55, LAVA2, at=((R + .2) * math.cos(a), (R + .2) * math.sin(a), 1.35))
    m.spin = (w, (0, cy, 0))


def ice_spire(m, x, z, r, h, seed, base=1.0):
    m.lathe([(r * 1.15, base), (r, base + h * .08), (r * .92, base + h * .62), (r * 1.25, base + h * .66), (r * 1.25, base + h * .71), (r * .8, base + h * .71)],
            7, lambda p, i, j: (ICE if i % 2 else ICE2) if j < 3 else SNOW, at=(x, 0, z), phase=.5)
    m.lathe([(0, base + h * .70), (r * 1.42, base + h * .69), (r * .55, base + h * .98), (0, base + h * 1.36)],
            7, stripes(VIOLET, ICE3), at=(x, 0, z), phase=.5)
    if r > 2:
        m.cap(r * .72, h * .43, 7, drip=r * .45, at=(x, base + h * .94, z), seed=seed, over=1.0)
    m.ico(r * .22, MUSTARD, at=(x, base + h * 1.38, z))


def ice_palace(m):
    m.lathe([(0, 0), (15.5, 0), (14.5, 1.6), (0, 1.8)], 14, lambda p, i, j: SNOW if j else ICE)
    m.box((14, 8.5, 8), ICE, b=.6, at=(0, 1.4, -1.5))
    for i in range(4):  # battlements with snow
        x = -5.4 + i * 3.6
        m.box((1.6, 1.3, 1.25), ICE2, at=(x, 9.7, 2.0))
        m.blob(.85, SNOW, scl=(1, .55, 1), at=(x, 11.05, 2.0))
    ice_spire(m, 0, -3.5, 3.2, 17, 1)
    for sx in (-1, 1):
        ice_spire(m, sx * 7.4, 1.6, 2.2, 12.5, 2 + sx)
        ice_spire(m, sx * 10.6, -3.6, 1.6, 8.5, 5 + sx)
        ice_spire(m, sx * 3.9, -.6, 1.25, 13.0, 9 + sx, base=2)
    m.gable(6.2, 3.2, 2.2, ICE3, ICE2, .5, at=(0, 7.6, 3.0))
    m.box((5.6, 6.4, 2.2), ICE2, b=.35, at=(0, 1.4, 3.0))
    m.window(3.0, 5.0, glass=VIOLET, frame=SNOW, at=(0, 1.8, 4.2))
    for sx in (-1, 1):
        m.window(1.4, 2.8, glass=WINDOW, frame=SNOW, at=(sx * 5.0, 4.6, 2.55))
        m.window(.9, 1.8, frame=SNOW, at=(sx * 7.4, 7.0, 3.65))
        rnd = random.Random(sx + 4)
        for k in range(3):  # crystal clusters at the foot
            x, z, h = sx * (8 + k * 1.5), 6.5 - k * 1.7, rnd.uniform(2.2, 4.6)
            m.lathe([(0, 0), (.8, 0), (.62, h * .7), (0, h)], 5, ICE if k % 2 else ICE2, at=(x, 1.1, z), rot=(rnd.uniform(-.25, .25), 0, -sx * rnd.uniform(.05, .4)))


def snow_globe(m):
    n, R, cy = 16, 8.3, 12.2
    m.lathe([(0, 0), (8.6, 0), (9.0, .6), (8.0, 1.4), (7.2, 3.6), (8.0, 4.4), (7.6, 5.0), (0, 5.0)], 14,
            lambda p, i, j: [WOOD2, MUSTARD, MUSTARD, CORAL, MUSTARD, MUSTARD, WOOD2, WOOD2][j], phase=.5)
    m.box((3.2, 1.5, .5), CREAM, at=(0, 1.75, 7.6), rot=(-.34, 0, 0))
    for x in (-.95, 0, .95):
        m.ico(.42, TEAL, at=(x, 2.5, 7.95))
    # "glass": the sphere is wound inside-out, so back-face culling shows only its far inner wall behind the scene
    lats = [math.radians(d) for d in (-58, -30, -5, 20, 45, 68)]
    prof = [(R * math.cos(a), cy + R * math.sin(a)) for a in lats] + [(0, cy + R)]
    air = [lin(0x7cc6f2), lin(0x8ed0f5), lin(0xa3dbf8), lin(0xb8e5fb), lin(0xcdeefd), lin(0xe0f6ff)]
    m.lathe(prof, n, bands(air), glow='glass')
    m.parts[-1] = (m.parts[-1][0], [f[::-1] for f in m.parts[-1][1]], *m.parts[-1][2:])
    # the little world inside
    m.mound(6.9, 1.8, at=(0, 4.8, 0), n=14)
    m.push((-1.5, 6.1, -.2), s=1.25)
    m.box((4.0, 2.8, 3.4), CORAL, b=.3)
    m.gable(4.0, 2.4, 3.4, TEAL, CORAL, .5, at=(0, 2.8, 0))
    m.window(1.2, 2.0, glass=WOOD2, at=(-.5, .2, 1.72))
    m.window(.8, .9, at=(1.15, 1.0, 1.72))
    m.pop()
    m.pine(7.2, (4.0, 6.0, -1.6), seed=1); m.pine(4.6, (-5.2, 6.0, 1.4), seed=2)
    for y, r in ((7.3, 1.35), (9.1, .98)):
        m.ball(r, SNOW, at=(2.5, y, 3.0), n=8, rings=4)
    m.cone(.24, 1.0, 5, LAVA, at=(2.5, 9.1, 3.8), rot=(math.pi / 2, 0, 0))
    for sx in (-1, 1):
        m.ico(.16, INK, at=(2.5 + sx * .34, 9.4, 3.85))
    m.cyl(.95, .95, .2, 8, INK, at=(2.5, 9.85, 3.0)); m.cyl(.62, .62, .85, 8, INK, at=(2.5, 9.9, 3.0))
    for i in range(9):  # flakes
        a, y = i * 2.4, 11.0 + (i * 37 % 70) / 10
        r = math.sqrt(max(.1, (R - 1) ** 2 - (y - cy) ** 2)) * (.45 + (i * 13 % 10) / 20)
        m.blob(.36, SNOW, at=(r * math.sin(a), y, r * math.cos(a)))
    m.torus(7.4, .6, 16, 4, CREAM, at=(0, 5.3, 0))

    def arc(az, e0, e1, rad):   # window-light streaks on the outside
        path, k = [], 4
        for q in range(k):
            e = e0 + (e1 - e0) * q / (k - 1)
            path.append(((R + .1) * math.cos(e) * math.sin(az), cy + (R + .1) * math.sin(e), (R + .1) * math.cos(e) * math.cos(az)))
        m.tube(path, [rad * math.sin(math.pi * (q + .5) / k) for q in range(k)], 3, WHITE, glow='flat')
    for t in range(4):
        arc(-.62 + t * math.pi / 2, .1, 1.0, .5)
    m.cap(4.3, 2.0, 14, drip=1.2, at=(0, cy + R - 1.2, 0), seed=6, over=1.0, round=True)
    m.ico(.95, MUSTARD, at=(0, cy + R + 1.2, 0))


def lighthouse(m):
    rnd = random.Random(4)
    for i in range(10):
        a = TAU * i / 10
        m.ico(rnd.uniform(2.2, 3.2), [STONE3, lin(0x747a98), lin(0xa3a8c0)][i % 3], jit=.22, seed=i, flat_y=-1.0,
              at=(5.2 * math.sin(a), 1.0, 5.2 * math.cos(a)))
    m.cyl(5.8, 5.2, 3.0, 12, STONE3)
    m.mound(5.4, .8, at=(0, 2.8, 0), n=14)
    def rad(y): return 3.9 - (y - 3.2) / 16 * 1.5
    for k in range(5):
        y0, y1 = 3.2 + k * 3.2, 3.2 + (k + 1) * 3.2
        m.lathe([(rad(y0), y0), (rad(y1), y1)], 16, RED if k % 2 == 0 else CREAM)
    m.lathe([(2.4, 19.2), (3.7, 19.9), (3.7, 20.5), (0, 20.5)], 12, NAVY)
    for i in range(12):
        a = TAU * i / 12
        m.box((.24, 1.1, .24), CREAM, at=(3.4 * math.sin(a), 20.5, 3.4 * math.cos(a)))
    m.torus(3.4, .18, 12, 4, CREAM, at=(0, 21.7, 0))
    m.cyl(2.2, 2.2, 3.0, 8, LAVA2, at=(0, 20.5, 0), glow=True)
    for i in range(8):
        a = TAU * i / 8
        m.box((.32, 3.0, .32), NAVY, at=(2.2 * math.sin(a), 20.5, 2.2 * math.cos(a)), rot=(0, a, 0))
    m.lathe([(0, 23.4), (3.3, 23.4), (2.3, 25.0), (.9, 26.0), (0, 26.2)], 12, stripes(RED, CORAL))
    m.cap(1.75, 1.4, 10, drip=.55, at=(0, 25.0, 0), over=1.0)
    m.ico(.6, MUSTARD, at=(0, 26.8, 0)); m.cyl(.24, .2, 1.3, 4, NAVY, at=(0, 27.0, 0))
    m.window(2.0, 3.0, glass=NAVY, at=(0, 3.3, 3.85))
    for k, a in ((1, .0), (2, .9), (3, 0)):
        y = 3.2 + k * 3.2 + .8
        m.window(.95, 1.4, at=(rad(y + .7) * math.sin(a), y, rad(y + .7) * math.cos(a)), rot=(0, a, 0))
    # keeper's hut
    m.box((4.2, 2.8, 3.6), CREAM, b=.25, at=(5.0, 2.6, .8))
    m.gable(4.2, 1.8, 3.6, TEAL, CREAM, .35, at=(5.0, 5.4, .8))
    m.window(1.0, 1.2, at=(5.0, 3.7, 2.65))


def windmill(m):
    m.mound(9.0, 1.2, n=16)
    m.lathe([(5.4, .6), (5.4, 2.8), (4.9, 3.1)], 10, STONE3)
    m.lathe([(4.8, 3.0), (3.9, 9.5), (3.25, 15.0)], 10, lambda p, i, j: CREAM if (i + j) % 4 else lin(0xf7dfae))
    m.lathe([(3.2, 14.8), (4.1, 15.2), (4.1, 15.9), (3.0, 16.0)], 10, WOOD2)
    m.lathe([(0, 15.7), (4.3, 15.7), (3.9, 17.6), (2.5, 19.4), (0, 20.8)], 10, stripes(CORAL, RED))
    m.cap(2.7, 2.1, 12, drip=1.0, at=(0, 19.0, 0), over=1.0)
    m.ico(.6, MUSTARD, at=(0, 21.4, 0))
    m.window(2.4, 3.6, glass=WOOD2, frame=TEAL, at=(0, .9, 5.25))
    m.gable(3.2, 1.2, 1.0, TEAL, CREAM, .3, at=(0, 5.2, 5.0))
    for y, a in ((7.0, -1.0), (7.0, 1.0), (11.0, 0)):
        r = 4.8 - (y - 3) / 12 * 1.5
        m.window(1.2, 1.7, at=(r * math.sin(a), y, r * math.cos(a)), rot=(0, a, 0))
    hub = (0, 14.0, 5.4)
    m.tube([(0, 14, 3.0), (0, 14, 5.0)], .7, 8, WOOD2)
    w = Model()
    w.cyl(1.25, 1.0, 1.1, 10, MUSTARD, b=.25, at=(0, 0, -.45), rot=(math.pi / 2, 0, 0))
    w.ico(.6, CORAL, at=(0, 0, .8))
    for k in range(4):
        w.push((0, 0, 0), rz=k * math.pi / 2 + .5)
        w.box((.5, 11.0, .4), WOOD2, b=.1, at=(0, .6, 0))
        w.box((2.6, 8.4, .22), CREAM, b=.08, at=(1.45, 2.7, -.05))
        for y in (2.6, 4.7, 6.8, 8.9, 11.0):
            w.box((3.0, .34, .4), WOOD, b=.08, at=(1.35, y - .17, 0))
        w.box((.34, 8.7, .4), WOOD, b=.08, at=(2.75, 2.6, 0))
        w.pop()
    m.spin = (w, hub)
    for x, z, s in ((-6.5, 2.0, 4.6), (6.6, -1.0, 6.0)):
        m.pine(s, (x, .8, z), seed=int(x))
    for x, z in ((4.4, 5.4), (5.6, 4.2)):
        m.cyl(.9, .9, 1.5, 8, WOOD, b=.3, at=(x, .9, z))


def bridge(m):
    """span runs along Z, 48 m; repeatable"""
    L = 24.0
    for sz in (-1, 1):
        z = sz * 13.0
        m.box((13.5, 3.0, 5.2), STONE3, b=.8, at=(0, 0, z))
        m.box((12.2, .6, 4.4), SNOW, b=.25, at=(0, 2.85, z))
        for sx in (-1, 1):
            m.box((2.3, 20.5, 2.6), CORAL, b=.4, taper=(.8, .8), at=(sx * 4.9, 2.9, z))
            m.box((2.6, .9, 2.8), CREAM, b=.25, at=(sx * 4.9, 23.0, z))
            m.ico(1.15, SNOW, scl=(1.2, .6, 1.2), at=(sx * 4.9, 24.0, z), smooth=True)
            m.ico(.45, LAVA2, at=(sx * 4.9, 24.9, z), glow=True)
        for y in (14.0, 20.6):
            m.box((9.0, 1.5, 1.6), CORAL, b=.3, at=(0, y, z))
            m.box((8.6, .35, 1.8), SNOW, b=.12, at=(0, y + 1.45, z))
    # deck
    m.box((10.4, 1.4, 2 * L), NAVY, b=.3, at=(0, 6.6, 0))
    m.box((8.0, .25, 2 * L - .2), STONE3, at=(0, 7.95, 0))
    for i in range(12):
        m.box((.35, .1, 2.0), MUSTARD, at=(0, 8.18, -22 + i * 4.0))
    for sx in (-1, 1):
        m.box((.7, .9, 2 * L), CREAM, b=.2, at=(sx * 4.75, 7.9, 0))
        # main cables: parabola between towers, straight to the deck ends
        path = [(sx * 4.9, 9.0, -L + .4), (sx * 4.9, 16.0, -18.5), (sx * 4.9, 23.6, -13)]
        for k in range(1, 8):
            z = -13 + 26 * k / 8
            path.append((sx * 4.9, 10.2 + 13.4 * (z / 13) ** 2, z))
        path += [(sx * 4.9, 23.6, 13), (sx * 4.9, 16.0, 18.5), (sx * 4.9, 9.0, L - .4)]
        m.tube(path, .42, 6, MUSTARD)
        for z in (-19, -8.7, -4.3, 0, 4.3, 8.7, 19):
            top = 10.2 + 13.4 * (z / 13) ** 2 if abs(z) < 13 else 15.3
            m.tube([(sx * 4.9, 8.4, z), (sx * 4.9, top, z)], .32, 4, CREAM)


def cruise(m):
    water_base(m, 8.6, 24, n=12)
    st = [(-19, 4.6, 1.0, 6.2), (-16, 5.4, .5, 6.0), (-6, 5.8, .4, 6.0), (8, 5.6, .4, 6.0), (15, 4.0, .6, 6.6), (21.5, .3, 2.2, 7.6)]
    hull_loft(m, st, lambda p, i: SNOW2 if i == -1 else [RED, NAVY, NAVY, SNOW2, NAVY, NAVY, RED][i])
    for sx in (-1, 1):
        m.tube([(sx * w, d, z) for z, w, k, d in st], .45, 5, CREAM)
        for z in (-11, -3, 5):
            porthole(m, sx, 5.68, 3.9, z, CREAM, WINDOW, True)
    decks = [(9.2, 29.0, -2.5, 6.0), (8.2, 23.0, -3.5, 8.8), (6.6, 16.0, -4.0, 11.6)]
    for k, (w, ln, z, y) in enumerate(decks):
        m.box((w, 2.5, ln), CREAM, b=.8 if k == 0 else 0, at=(0, y, z))
        m.box((w + .9, .45, ln + 1.0), [CORAL, TEAL, CORAL][k], at=(0, y + 2.45, z))
        n = int(ln / 4.4)
        for sx in (-1, 1):
            for i in range(n):
                zz = z - ln / 2 + (i + .5) * ln / n
                m.box((.14, 1.15, 2.5), NAVY, at=(sx * w / 2, y + .75, zz))
        for x in (-w / 4, w / 4):
            m.box((1.7, 1.15, .14), WINDOW, at=(x, y + .75, z + ln / 2), glow=True)
    m.box((5.6, 2.2, 4.0), SNOW, b=.6, at=(0, 14.5, 2.0))  # bridge deck
    m.box((5.9, .9, .4), NAVY, b=.1, at=(0, 15.3, 4.0))
    for z in (-10.0, -4.2):
        m.lathe([(0, 0), (1.9, 0), (1.65, 4.6), (0, 4.6)], 8, CORAL, at=(0, 14.4, z), rot=(-.14, 0, 0))
        m.lathe([(1.82, 3.0), (1.82, 3.9)], 8, CREAM, at=(0, 14.4, z), rot=(-.14, 0, 0))
        m.lathe([(0, 4.5), (1.78, 4.5), (1.7, 5.4), (0, 5.4)], 8, NAVY, at=(0, 14.4, z), rot=(-.14, 0, 0))
    for i, (x, y, z, r) in enumerate(((0, 21.3, -11.4, 1.2), (.5, 22.7, -13.4, 1.7))):
        m.ico(r, SNOW, jit=.08, seed=i, at=(x, y, z), smooth=True)
    for sx in (-1, 1):  # lifeboats
        for z in (-8.0, 3.0):
            m.ball(1.0, MUSTARD, scl=(.8, .75, 2.2), at=(sx * 5.3, 9.4, z), n=6, rings=3)
    m.cyl(.3, .2, 4.0, 5, CREAM, at=(0, 16.6, 1.0))
    m.prism([(0, 0), (0, 1.2), (2.0, .6)], .15, CORAL, at=(0, 19.2, 1.0), rot=(0, math.pi / 2, 0))


def iceberg(m):
    water_base(m, 15, 13, n=20, seed=3)
    rnd = random.Random(8)
    def shard(x, z, r, h, seed, lean=(0, 0)):
        r_ = random.Random(seed)
        pts = []
        for y, f in ((0, .92), (.3, 1.06), (.62, .82), (.84, .46)):
            for i in range(7):
                a = TAU * (i + r_.uniform(-.25, .25)) / 7
                k = r * f * r_.uniform(.8, 1.18)
                pts.append((x + k * math.sin(a) + lean[0] * y, .4 + h * y * r_.uniform(.88, 1.12), z + k * math.cos(a) + lean[1] * y))
        for _ in range(3):
            pts.append((x + lean[0] + r_.uniform(-.25, .25) * r, .4 + h * r_.uniform(.84, 1.0), z + lean[1] + r_.uniform(-.25, .25) * r))
        def col(p, f):
            if p.y > h * .66:
                return SNOW
            return [ICE, ICE2, lin(0xc9f0fb)][(int(p.x * 3.1 + p.z * 1.7) + f // 3) % 3]
        m.hull(pts, col)
    shard(-1.0, -1.5, 8.0, 19.0, 1, lean=(-1.2, 0))
    shard(5.6, 1.0, 5.2, 11.5, 2, lean=(1.4, .4))
    shard(-7.2, 2.4, 4.4, 8.0, 3, lean=(-.8, .5))
    shard(1.5, 5.2, 4.6, 4.2, 4)
    shard(9.8, -3.8, 2.8, 4.6, 5)
    shard(-9.5, -4.0, 2.4, 3.2, 6)
    shard(-6.0, -4.2, 4.6, 13.0, 7, lean=(-1.0, -.6))
    shard(-3.4, 6.0, 3.0, 2.6, 8)
    # a tiny penguin party for scale
    for x, y, z, s in ((.6, 4.4, 6.0, 1.9), (3.7, 3.9, 6.0, 1.4)):
        m.push((x, y, z), s=s)
        m.ball(.8, NAVY, scl=(1, 1.35, 1), at=(0, .9, 0), n=8, rings=5)
        m.ball(.6, SNOW, scl=(1, 1.3, .6), at=(0, .75, .48), n=8, rings=4)
        for sx in (-1, 1):
            m.blob(.12, INK, at=(sx * .3, 1.6, .72))
        m.cone(.18, .45, 5, MUSTARD, at=(0, 1.45, .6), rot=(math.pi / 2, 0, 0))
        for sx in (-1, 1):
            m.ico(.3, MUSTARD, scl=(1, .4, 1.4), at=(sx * .35, -.05, .3))
        m.pop()


def sky_castle(m):
    n = 12
    rnd = random.Random(31)
    # rock underside + grass-snow top (the island floats: origin = lowest tip)
    prof = [(0, 0), (2.2, 3.0), (4.4, 6.0), (6.5, 7.2), (9.5, 10.5), (12.0, 13.2), (12.6, 14.6)]
    k = [[rnd.uniform(.84, 1.16) for _ in range(n)] for _ in prof]
    verts = [(0, 0, 0)]
    for j, (r, y) in enumerate(prof[1:], 1):
        verts += [(r * k[j][i] * math.sin(TAU * i / n), y + (k[j][(i + 5) % n] - 1) * 3, r * k[j][i] * math.cos(TAU * i / n)) for i in range(n)]
    faces = [[0, 1 + (i + 1) % n, 1 + i] for i in range(n)]
    for j in range(len(prof) - 2):
        a = 1 + j * n
        faces += [[a + i, a + (i + 1) % n, a + n + (i + 1) % n, a + n + i] for i in range(n)]
    faces = [f if len(f) != 3 else f[::-1] for f in faces]
    m.add(verts, faces, lambda p, f: [lin(0xb07a62), lin(0x97654f), lin(0xc4906f)][(f * 5 + f // n) % 3])
    m.lathe([(13.7, 14.2), (14.0, 15.6), (13.0, 16.4), (0, 16.8)], 16, SNOW, smooth=True,
            mod=lambda i, j: (1, (-2.9 if i % 4 == 1 else -1.7) if i % 2 else .7) if j == 0 else (1, 0))
    for x, y, z, r in ((10, 6.5, -3, 1.8),):  # floating pebbles
        m.ico(r, lin(0xb07a62), jit=.25, seed=int(r * 10), at=(x, y, z))
        m.ico(r * .75, SNOW, scl=(1.1, .45, 1.1), at=(x, y + r * .7, z), smooth=True)
    # clouds
    for x, y, z, r in ((-11.5, 8.6, 1, 3.6), (-7.6, 7.6, 3.0, 2.8), (10.5, 9.6, 5, 3.2), (13.8, 9.0, 3, 2.4)):
        m.ico(r, SNOW, scl=(1.15, .75, 1), jit=.06, seed=int(r * 10), at=(x, y, z))
    # castle
    def tower(x, z, r, h, roofc, seed, win=True):
        m.lathe([(r * 1.08, 16.3), (r, 17.2), (r, 16.3 + h), (r * 1.3, 16.3 + h + .6), (r * 1.3, 16.3 + h + 1.2), (0, 16.3 + h + 1.2)], 7, CREAM, at=(x, 0, z))
        m.lathe([(0, 0), (r * 1.55, 0), (r * .7, r * 1.6), (0, r * 3.4)], 7, stripes(roofc, roofc), at=(x, 16.3 + h + 1.2, z))
        if r > 1.5:
            m.cap(r * .85, r * 1.95, 7, drip=r * .45, at=(x, 16.3 + h + 1.2 + r * 1.5, z), seed=seed, over=1.0)
        m.ico(r * .25, MUSTARD, at=(x, 16.3 + h + 1.2 + r * 3.55, z))
        if win:
            m.window(r * .55, r * .95, at=(x, 16.3 + h * .62, z + r * .97))
    m.box((10, 5.5, 6), CREAM, b=.3, at=(0, 16.3, -1))
    m.gable(10, 3.6, 6, CORAL, CREAM, .5, at=(0, 21.8, -1), ry=0)
    tower(0, -3.6, 2.2, 12.0, TEAL, 1)
    for sx in (-1, 1):
        tower(sx * 6.0, 2.0, 1.7, 7.5, CORAL, 2 + sx)
        tower(sx * 6.4, -4.4, 1.3, 9.5, TEAL, 5 + sx, False)
    m.box((7.6, 3.6, 1.4), STONE, b=.3, at=(0, 16.3, 3.4))
    for x in (-3.0, -1.0, 1.0, 3.0):
        m.box((.8, .8, 1.5), STONE2, b=.15, at=(x, 19.8, 3.4))
    m.window(2.2, 3.0, glass=WOOD2, frame=CORAL, at=(0, 16.4, 4.15))
    for x, z, h in ((-9.5, 5.0, 4.5),):
        m.pine(h, (x, 15.6, z), seed=int(x))


def planet(m):
    C = 14.0
    cols = [CORAL, MUSTARD, CREAM, lin(0xff8a5c), CORAL, MUSTARD, CREAM, CORAL, MUSTARD, CORAL]
    prof = [(9 * math.cos(a), 9 * math.sin(a)) for a in [math.radians(d) for d in (-90, -66, -46, -30, -14, 0, 14, 30, 46, 66, 90)]]
    prof[0], prof[-1] = (0, -9), (0, 9)
    m.push((0, C, 0), rz=.3, rx=.18)
    # wavy storm bands
    m.lathe(prof, 18, bands(cols), mod=lambda i, j: (1, .62 * math.sin(TAU * i / 6 + j * 1.3) if 1 < j < 9 else 0), smooth=True)
    storm = V((.42, .36, .83)).normalized()
    turn = V((0, 0, 1)).rotation_difference(storm).to_euler()
    for r, d, c in ((2.3, .28, CREAM), (1.55, .42, CORAL), (.8, .54, MUSTARD)):   # one big friendly storm eye
        m.slab([(r * 1.35 * math.cos(TAU * i / 10), r * .8 * math.sin(TAU * i / 10)) for i in range(10)], d, c, at=storm * 8.55, rot=turn)
    # thick ring in two bands, with snowballs riding on it
    for r0, r1, col, t in ((11.0, 13.9, TEAL, .6), (14.5, 16.4, SKY, .45)):
        m.lathe([(r0, 0), (r0 + .3, -t), (r1 - .3, -t), (r1, 0), (r1 - .3, t), (r0 + .3, t), (r0, 0)], 20, col)
    for i in range(7):
        a = i * 2.2
        m.ico(.6 + (i % 3) * .3, SNOW, at=(12.6 * math.sin(a), .8, 12.6 * math.cos(a)))
    m.cap(5.4, 2.3, 14, drip=1.7, at=(0, 7.35, 0), over=1.0, round=True)
    m.pop()
    moon = V((-14.5, C + 8.5, 2))
    m.ico(2.5, CREAM, sub=2, at=moon, smooth=True)
    for d, r in (((.45, .35, .8), .85), ((-.3, -.45, .8), .6), ((.5, -.5, .6), .45)):
        p = V(d).normalized()
        m.slab([(r * math.cos(TAU * i / 6), r * math.sin(TAU * i / 6)) for i in range(6)], .2, STONE2, at=moon + p * 2.36, rot=V((0, 0, 1)).rotation_difference(p).to_euler())
    for x, y, z, r in ((14, 25, -1, 1.6), (16, 6.5, 3, 1.1), (-13, 4.0, 4, 1.3)):
        for rz in (0, math.pi / 2):
            m.hull([(0, r * 1.6, 0), (0, -r * 1.6, 0), (r * .5, 0, 0), (-r * .5, 0, 0), (0, 0, r * .5), (0, 0, -r * .5)], LAVA2, at=(x, y, z), rot=(0, 0, rz), glow='flat')


def observatory(m):
    m.mound(14.0, 2.6, n=18, col=SNOW)
    m.cyl(8.6, 8.2, 8.0, 16, lambda p, i, j: CREAM, b=.4, at=(0, 2.0, 0))
    m.lathe([(8.7, 2.4), (8.9, 3.4), (8.55, 3.8)], 16, TEAL)
    m.lathe([(8.2, 9.4), (9.3, 9.9), (9.3, 10.7), (8.0, 10.9)], 16, CORAL)
    n = 20
    # dome with an open slit facing front-up
    prof = [(8.1 * math.cos(a), 10.6 + 7.8 * math.sin(a)) for a in [math.radians(d) for d in (0, 18, 36, 54, 70, 82)]] + [(0, 18.45)]
    def col(p, i, j):
        front = p.z > .5 and abs(p.x) < 1.9
        return NAVY if front else (SKY if i % 4 < 2 else lin(0x7cc8ff))
    m.lathe(prof, n, col, smooth=True, phase=.5)
    for sx in (-1, 1):
        x = sx * 2.25
        path = [(x, 10.6 + 7.95 * math.sin(math.radians(d)), math.sqrt(max(0, (8.25 * math.cos(math.radians(d))) ** 2 - x * x))) for d in (2, 18, 36, 54, 68)]
        m.tube(path, .42, 6, CREAM)
    # telescope poking out of the slit
    m.push((0, 14.0, 2.0), rx=.80)
    m.cyl(1.65, 1.65, 7.0, 12, MUSTARD, b=.2)
    m.cyl(2.05, 2.05, 1.7, 12, CORAL, b=.3, at=(0, 6.6, 0))
    m.cyl(1.55, 1.55, .12, 12, lin(0x9fe8ff), at=(0, 8.28, 0), glow=True)
    m.cyl(1.9, 1.9, .6, 12, NAVY, at=(0, 3.0, 0))
    m.pop()
    m.cap(3.6, 1.5, 14, drip=1.0, at=(0, 17.6, -2.2), over=1.0, round=True)
    m.window(3.0, 4.6, glass=WOOD2, frame=CORAL, at=(0, 2.4, 8.45))
    for a in (-1.15, -.6, .6, 1.15, math.pi - .5, math.pi + .5):
        m.window(1.5, 2.3, at=(8.4 * math.sin(a), 5.2, 8.4 * math.cos(a)), rot=(0, a, 0))
    for i in range(3):
        m.box((4.6 - i * .6, .5, 1.3), STONE, b=.15, at=(0, 1.0 + i * .5, 11.6 - i * 1.15))
    m.pine(6.5, (-11, 1.0, 3), seed=1); m.pine(4.5, (-9.5, 1.4, 7), seed=2); m.pine(5.5, (11, 1.0, 2), seed=3)


def ski_jump(m):
    m.mound(7.5, 2.5, at=(0, 0, -13), n=14)
    # inrun: centre-line from the start gate down to the lip (front = +Z)
    line = [(-16.0, 26.0), (-12.0, 22.5), (-6.0, 15.0), (-1.0, 10.0), (4.0, 7.4), (8.0, 7.2), (11.0, 8.0)]
    W = 2.8
    for (z0, y0), (z1, y1) in zip(line, line[1:]):
        def slab(x0, x1, lo, hi, col, b=0.0):
            m.hull([(x, y + d, z) for x in (x0, x1) for z, y in ((z0, y0), (z1, y1)) for d in (lo, hi)], col)
        slab(-W, W, -1.0, 0, SNOW)
        slab(-W - .1, W + .1, -1.7, -1.0, NAVY)
        for sx in (-1, 1):
            slab(sx * W - .45, sx * W + .45, -.9, .85, CORAL)
    for sx in (-1, 1):
        for x in (-1.1, 1.1) if sx > 0 else ():
            m.tube([(x, y + .12, z) for z, y in line], .14, 4, ICE2)
    # tower
    for sx in (-1, 1):
        m.tube([(sx * 4.2, 0, -18.0), (sx * 2.4, 25.0, -15.2)], [.9, .65], 7, TEAL)
        m.tube([(sx * 4.2, 0, -8.5), (sx * 2.4, 25.0, -13.8)], [.9, .65], 7, TEAL)
        m.tube([(sx * 3.3, 0, 2.5), (sx * 2.4, 6.6, 3.0)], [.8, .6], 7, TEAL)
    for y, hw, z0, z1 in ((9.0, 3.6, -17.0, -10.4),):
        for sx in (-1, 1):
            m.tube([(sx * hw, y, z0), (sx * hw, y, z1)], .34, 5, CREAM)
        m.tube([(-hw, y, z0), (hw, y, z0)], .34, 5, CREAM)
        m.tube([(-hw, y, z1), (hw, y, z1)], .34, 5, CREAM)
    # starting house with oversized roof
    m.push((0, 24.4, -17.4), s=1.3)
    m.push((0, -24.4, 17.4))
    m.box((7.4, 1.0, 6.2), NAVY, b=.3, at=(0, 24.4, -17.4))
    m.box((5.8, 4.6, 4.4), CREAM, b=.35, at=(0, 25.3, -18.2))
    m.gable(5.8, 2.8, 4.4, CORAL, CREAM, .5, at=(0, 29.9, -18.2))
    for sx in (-1, 1):
        m.window(1.1, 1.8, at=(sx * 1.9, 27.0, -15.95))
        m.window(1.3, 1.9, at=(sx * 2.95, 27.0, -18.2), rot=(0, sx * math.pi / 2, 0))
    m.pop(); m.pop()
    # flags + landing marker
    for i, c in enumerate((MUSTARD, TEAL, CORAL, SKY)):
        x, z = (-1) ** i * 5.6, -4.0 + i * 4.2
        m.cyl(.22, .18, 5.0, 5, CREAM, at=(x, 0, z))
        m.prism([(0, 0), (0, 1.5), (2.2, .75)], .14, c, at=(x, 3.5, z), rot=(0, 0 if x > 0 else math.pi, 0))
        m.mound(.9, .5, at=(x, 0, z), n=8, seed=i)
    m.pine(6.0, (-7.0, 1.6, -14), seed=1); m.pine(4.5, (7.0, 1.2, -12), seed=2)


def yeti(m):
    """monument to the game's own yeti: cream fur, navy face, curled horns, coral scarf, one paw waving"""
    fur, fur2, skin, horn = lin(0xfff3df), lin(0xf3dcbc), lin(0x35509c), lin(0xe0964c)
    m.lathe([(0, 0), (11, 0), (11, 1.6), (10, 2.2), (9.2, 2.2), (8.6, 3.8), (0, 3.8)], 12, lambda p, i, j: STONE3 if j < 3 else (STONE if i % 2 else STONE2), phase=.5)
    m.box((5.0, 1.5, .8), MUSTARD, at=(0, .3, 10.6))
    m.cap(8.4, .8, 10, drip=1.0, at=(0, 3.6, 0), over=1.02)
    zig = lambda up, dn, k=0: (lambda i, j: (1.06, -dn) if j == 0 and (i + k) % 2 else (.97, up) if j == 0 else (1, 0))
    m.push(s=(1, 1, .86))
    # one neckless gumdrop body with three shaggy fur skirts
    m.lathe([(4.6, 5.4), (6.3, 8), (6.5, 11), (5.9, 14), (5.4, 17), (5.0, 20), (3.6, 22.3), (0, 23.2)], 14, fur, smooth=True)
    m.lathe([(6.9, 6.6), (6.4, 10.4)], 14, fur, mod=zig(.9, 1.0))
    m.lathe([(7.2, 9.8), (6.0, 13.8)], 14, fur, mod=zig(.9, 1.0, 1))
    m.pop()
    for sx in (-1, 1):   # stout legs, big feet with claws
        m.lathe([(2.5, 0), (2.7, 3.2)], 8, fur2, at=(sx * 3.0, 4.2, .4))
        m.ball(2.3, skin, scl=(1.12, .72, 1.45), at=(sx * 3.2, 5.0, 3.4), n=8, rings=4)
        for t in (-1, 0, 1):
            m.cone(.55, 1.4, 4, CREAM, at=(sx * 3.2 + t * 1.35, 4.7, 5.9 - abs(t) * .35), rot=(1.75, 0, 0))
    # waving arm / hanging arm: forearms fatter than shoulders
    for path, rr in (([(-4.4, 13.6, 0), (-8.6, 14.4, .6), (-9.8, 19.0, 1.0)], [2.2, 2.1, 2.5]), ([(4.4, 13.6, 0), (8.4, 11.8, .6), (8.9, 8.0, 1.6)], [2.2, 2.1, 2.5])):
        m.tube(path, rr, 7, fur, smooth=True)
    m.ball(2.2, skin, scl=(1.1, 1.05, .7), at=(-9.9, 20.6, 1.1), n=8, rings=4)
    for dx, h in ((-1.55, 2.4), (0, 2.9), (1.55, 2.4)):
        m.tube([(-9.9 + dx * .8, 21.4, 1.1), (-9.9 + dx * 1.25, 21.4 + h, 1.3)], [.85, .7], 6, skin)
    m.tube([(-8.4, 20.2, 1.3), (-6.6, 21.4, 1.6)], [.85, .65], 6, skin)
    m.ball(2.1, skin, scl=(1, .95, 1), at=(9.0, 6.2, 1.9), n=8, rings=4)
    for dx in (-1.1, 0, 1.1):
        m.cone(.45, 1.2, 4, CREAM, at=(9.0 + dx, 5.0, 3.3), rot=(2.5, 0, 0))
    # face
    m.ball(3.9, skin, scl=(1.08, .82, .5), at=(0, 18.0, 3.3), n=8, rings=4)
    for sx in (-1, 1):
        m.ball(1.25, WHITE, scl=(1, 1.1, .55), at=(sx * 1.6, 18.5, 4.95), n=8, rings=3)
        m.ball(.68, INK, scl=(1, 1.15, .6), at=(sx * 1.45, 18.45, 5.55), n=6, rings=3)
        m.ico(.24, WHITE, at=(sx * 1.2, 18.85, 5.95), glow='flat')
        m.box((3.1, 1.25, 1.5), fur, b=.35, at=(sx * 1.8, 19.6, 4.7), rot=(0, 0, sx * -.12))
        m.cone(.62, 2.2, 5, WHITE, at=(sx * 2.3, 15.4, 5.35))
        m.tube([(sx * 3.4, 20.6, 0), (sx * 6.2, 21.4, .2), (sx * 7.4, 23.6, .8), (sx * 6.5, 25.6, 1.4)], [1.5, 1.25, .85, .15], 5, lambda p, f: horn if f < 10 else CREAM, smooth=True)
    m.ball(.85, lin(0x5b7fd6), scl=(1.25, .85, .9), at=(0, 17.4, 5.3), n=6, rings=3)
    m.hull([(x, 15.9 + y, z) for x, y in ((-1.9, .7), (1.9, .7), (1.2, -.4), (-1.2, -.4)) for z in (4.4, 5.35)], INK)
    m.box((1.0, .75, .4), WHITE, at=(0, 15.95, 5.2))
    m.box((7.0, 1.6, 2.4), fur, b=.55, at=(0, 14.2, 3.9))   # broad lower jaw
    m.lathe([(1.7, 0), (0, -2.2)][::-1], 6, fur, at=(0, 14.7, 4.5))   # beard
    for x0, lean, h in ((-1.6, -1.2, 2.2), (0, .3, 3.2), (1.6, 1.4, 2.4)):
        m.tube([(x0, 21.8, .4), (x0 + lean, 22.6 + h, .9)], [1.15, .1], 5, fur)
    # scarf with a fringed tail
    m.torus(5.75, 1.05, 14, 4, CORAL, at=(0, 13.3, 0), s=(1, 1, .9))
    m.box((2.4, 5.2, .9), CORAL, b=.25, at=(4.0, 7.9, 5.6), rot=(-.12, .25, .1))
    m.box((2.6, .8, 1.1), MUSTARD, at=(3.95, 8.9, 5.5), rot=(-.12, .25, .1))


def village_house(m, stage):
    """the menu hub's main house: 1 = snug cabin, 2 = family lodge, 3 = grand hall with clock turret"""
    wall, roofc, door = [(WOOD3, CORAL, TEAL), (CREAM, CORAL, TEAL), (CREAM, CORAL, TEAL)][stage - 1]
    W, D, H = [(6.4, 5.4, 3.1), (8.2, 6.2, 5.3), (9.4, 6.8, 5.6)][stage - 1]
    base = 1.0
    m.box((W + .8, base + .2, D + .8), STONE3, b=.3)
    m.box((W, H, D), wall, b=.35, at=(0, base, 0))
    if stage == 1:
        for y in (1.55, 2.65, 3.75):  # log courses
            for sz in (-1, 1):
                m.tube([(-W / 2 - .35, y, sz * D / 2), (W / 2 + .35, y, sz * D / 2)], .3, 6, WOOD)
    else:
        for sx in (-1, 1):
            for sz in (-1, 1):
                m.box((.6, H, .6), WOOD, b=.14, at=(sx * W / 2, base, sz * D / 2))
        m.box((W + .45, .5, D + .45), WOOD, b=.14, at=(0, base + 2.9, 0))
    top = base + H
    rise = [3.9, 4.6, 5.0][stage - 1]
    m.gable(W, rise, D, roofc, wall if stage == 1 else WOOD3, .68, at=(0, top, 0), seed=stage)
    # timber tie + attic window in the front gable
    m.box((W * .9, .35, .3), WOOD, b=.08, at=(0, top - .1, D / 2 + .05))
    m.window(1.5, 1.8, at=(0, top + .75, D / 2 + .05))
    # door with its own little porch roof
    dx = 0 if stage != 1 else -1.0
    m.window(1.8, 2.7, glass=door, frame=WOOD2, at=(dx, base + .05, D / 2 + .15))
    m.ico(.17, MUSTARD, at=(dx + .55, base + 1.3, D / 2 + .5))
    m.gable(2.6, 1.1, .8, TEAL, wall, .32, at=(dx, base + 2.95, D / 2 + .55))
    m.box((2.8, .45, 1.2), STONE, b=.14, at=(dx, .55, D / 2 + .8))
    m.box((3.4, .4, 1.6), STONE, b=.14, at=(dx, .2, D / 2 + 1.0))
    m.ico(.32, LAVA2, at=(dx + 1.55, base + 2.6, D / 2 + .45), glow=True)
    m.box((.55, .2, .55), INK, at=(dx + 1.55, base + 2.9, D / 2 + .45))
    wins = [(1.9, 1.3)] if stage == 1 else [(-W * .32, 1.0), (W * .32, 1.0)]
    for x, _ in wins:
        ws = 1.4 if stage == 1 else 1.3
        m.window(ws, 1.55, arch=False, frame=CREAM if stage == 1 else TEAL, at=(x, base + .9, D / 2 + .12))
        m.box((ws + .7, .4, .55), WOOD2, b=.1, at=(x, base + .35, D / 2 + .3))
        for k in ((-.55, 0, .55) if stage < 3 else ()):
            m.blob(.28, [CORAL, SNOW, PINK][int(k * 2) + 1], at=(x + k, base + .82, D / 2 + .42))
        if stage > 1:
            m.window(1.2, 1.4, frame=TEAL, at=(x, base + 3.55, D / 2 + .12))
    for sx in ((-1, 1) if stage < 3 else ()):
        for k, y in enumerate([base + 1.0] if stage < 3 else [base + 1.0, base + 3.8]):
            m.window(1.2, 1.5, frame=CREAM if stage == 1 else TEAL, at=(sx * (W / 2 + .12), y, -.6), rot=(0, sx * math.pi / 2, 0))
    # fat chimney with smoke
    cx, cz, cy = -W * (.28 if stage < 3 else .36), -D * .2, top + rise * .25
    ch = rise * .75 + 1.2
    m.box((1.25, ch, 1.25), CORAL if stage == 1 else STONE2, b=.2, at=(cx, cy, cz))
    m.box((1.65, .45, 1.65), STONE3, b=.14, at=(cx, cy + ch, cz))
    m.cap(.9, .5, 8, drip=.25, at=(cx, cy + ch + .4, cz), over=1.0)
    for i, (ox, oy, r) in enumerate(((.1, 1.6, .55), (.6, 2.6, .75)) if stage < 3 else ()):
        m.ico(r, SNOW2, jit=.06, seed=i, at=(cx + ox, cy + ch + oy, cz), smooth=True)
    # yard
    if stage < 3:
        m.pine(3.6 + stage * .8, (-W / 2 - 1.9, 0, .6), seed=1)
    if stage == 1:
        for i, y in enumerate((.35, .35, .95)):  # woodpile
            z = [1.0, 1.7, 1.35][i]
            m.tube([(W / 2 + .4, y, z), (W / 2 + 1.9, y, z)], .36, 7, WOOD)
    if stage >= 2:
        # side wing with its own roof
        wx = W / 2 + 1.7
        m.box((3.4, 3.2, 4.6), wall, b=.3, at=(wx, .6, -.3))
        m.box((3.8, .8, 5.0), STONE3, b=.2, at=(wx, 0, -.3))
        m.gable(4.6, 2.5, 3.4, TEAL, wall, .5, at=(wx, 3.8, -.3), ry=math.pi / 2)
        m.window(1.5, 1.5, arch=False, frame=TEAL, at=(wx, 1.6, 2.1))
        # string of festive bulbs along the eave
        for i in range(7 if stage == 2 else 0):
            x = -W / 2 + i * W / 6
            m.blob(.23, [LAVA2, PINK, SKY][i % 3], at=(x, top - .35 - .25 * math.sin(math.pi * i / 6 * 2) ** 2, D / 2 + .42))
    if stage == 3:
        # clock turret on the ridge
        ty = top + rise - .9
        tz = D * .12
        m.box((3.0, 4.4, 3.0), CREAM, b=.3, at=(0, ty, tz))
        m.box((3.5, .45, 3.5), WOOD, b=.14, at=(0, ty + 4.3, tz))
        m.cyl(.95, .95, .3, 8, WOOD2, at=(0, ty + 3.15, tz + 1.4), rot=(math.pi / 2, 0, 0))
        m.cyl(.75, .75, .12, 8, SNOW, at=(0, ty + 3.15, tz + 1.7), rot=(math.pi / 2, 0, 0))
        m.slab([(-.08, -.08), (.45, -.08), (.45, .08), (.08, .08), (.08, .55), (-.08, .55)][:4], .08, INK, at=(0, ty + 3.15, tz + 1.77))
        m.slab([(-.08, 0), (.08, 0), (.08, .58), (-.08, .58)], .09, INK, at=(0, ty + 3.15, tz + 1.77))
        m.lathe([(0, 0), (3.2, -.3), (1.5, 1.7), (0, 4.4)], 4, TEAL, at=(0, ty + 4.9, tz), phase=.5)
        m.cap(1.62, 3.1, 8, drip=.8, at=(0, ty + 6.4, tz), over=1.05)
        m.ico(.5, MUSTARD, at=(0, ty + 9.7, tz))
        # left tower bay
        lx = -W / 2 - 1.7
        m.cyl(1.7, 1.6, 6.6, 8, CREAM, at=(lx, 0, D * .3))
        m.cyl(2.0, 1.9, 1.1, 8, STONE3, at=(lx, 0, D * .3))
        m.lathe([(0, 0), (2.7, -.35), (1.1, 1.9), (0, 3.9)], 8, CORAL, at=(lx, 6.5, D * .3))
        m.cap(1.5, 2.6, 8, drip=.7, at=(lx, 8.0, D * .3), over=1.05)
        m.ico(.4, MUSTARD, at=(lx, 10.75, D * .3))
        for y in (3.6,):
            m.window(.9, 1.3, frame=TEAL, at=(lx, y, D * .3 + 1.6))


# key -> (builder, height_m, kind, theme)
KIT_DEF = {
    'balloon_coral': (lambda m: balloon(m, CORAL, CREAM, TEAL), 19, 'landmark', 'kapadokya'),
    'balloon_teal': (lambda m: balloon(m, TEAL, MUSTARD, CORAL), 19, 'landmark', 'kapadokya'),
    'galata_tower': (galata, 38, 'landmark', 'istanbul'),
    'domed_mosque': (mosque, 30, 'landmark', 'istanbul'),
    'galleon': (galleon, 24, 'landmark', 'pirate'),
    'volcano_crater': (volcano, 41, 'giant', 'volcano'),
    'ferris_wheel': (ferris, 30, 'landmark', 'carnival'),
    'ice_palace': (ice_palace, 25, 'giant', 'glacier'),
    'snow_globe': (snow_globe, 22, 'giant', 'snow'),
    'lighthouse': (lighthouse, 28, 'landmark', 'pirate'),
    'windmill': (windmill, 26, 'landmark', 'greenhill'),
    'bridge_span': (bridge, 25, 'landmark', 'istanbul'),
    'cruise_ship': (cruise, 24, 'giant', 'town'),
    'iceberg': (iceberg, 20, 'giant', 'glacier'),
    'sky_castle': (sky_castle, 37, 'giant', 'aurora'),
    'ringed_planet': (planet, 26, 'giant', 'moon'),
    'observatory': (observatory, 21, 'landmark', 'aurora'),
    'ski_jump': (ski_jump, 33, 'landmark', 'snow'),
    'yeti_statue': (yeti, 26, 'giant', 'snow'),
    'village_house_1': (lambda m: village_house(m, 1), 10, 'village', 'town'),
    'village_house_2': (lambda m: village_house(m, 2), 13, 'village', 'town'),
    'village_house_3': (lambda m: village_house(m, 3), 19, 'village', 'town'),
}


# =============================================================================
# BAKE + EXPORT
# =============================================================================

def to_bl(p):
    return V((p[0], -p[2], p[1]))


def flatten(model, offset=V((0, 0, 0))):
    """-> verts, faces, face colours (with per-part hue jitter), glow flags, smooth flags (model space)"""
    verts, faces, cols, glow, smooth = [], [], [], [], []
    for pi, (vs, fs, cs, g, sm) in enumerate(model.parts):
        rnd = random.Random(pi * 7919 + 13)
        dh, dv = rnd.uniform(-.008, .008), rnd.uniform(.95, 1.05)
        n = len(verts)
        verts += [v + offset for v in vs]
        y0, y1 = min(v.y for v in vs), max(v.y for v in vs)
        for f, c in zip(fs, cs):
            if g is True:   # lit glass glows from orange at the sill to yellow at the top
                c = [V((c[0], c[1] * (.62 + .38 * t), c[2] * (.35 + .65 * t))) for t in ((vs[i].y - y0) / max(1e-6, y1 - y0) for i in f)]
                faces.append([n + i for i in f]); cols.append(c); glow.append(g); smooth.append(sm)
                continue
            h, s, v = colorsys.rgb_to_hsv(*c)
            faces.append([n + i for i in f])
            cols.append(V(colorsys.hsv_to_rgb((h + dh) % 1, s, v * dv)) if not g else V(c))
            glow.append(g)
            smooth.append(sm)
    return verts, faces, cols, glow, smooth


def ray_dirs(n):
    """cosine-weighted hemisphere about +Z (fibonacci)"""
    out = []
    for i in range(n):
        r = math.sqrt((i + .5) / n)
        a = i * 2.399963
        out.append(V((r * math.cos(a), r * math.sin(a), math.sqrt(1 - r * r))))
    return out


DIRS = ray_dirs(48)


def bake(verts, faces, cols, glow, smooth, bvh, H, ymin):
    """per-corner colour: ray-cast ambient occlusion (ground included) x top-light gradient"""
    normals = []
    for f in faces:
        n = V((0, 0, 0))
        for i in range(len(f)):
            a, b = verts[f[i]], verts[f[(i + 1) % len(f)]]
            n += V(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
        normals.append(n.normalized() if n.length > 1e-12 else V((0, 1, 0)))
    dist = max(2.0, H * .16)
    eps = H * .0015
    corner, dead = [], []
    for fi, f in enumerate(faces):
        N = normals[fi]
        if glow[fi] == 'glass':
            corner.append([1] * len(f)); dead.append(False)
            continue
        cen = sum((verts[i] for i in f), V()) / len(f)
        q = V((0, 0, 1)).rotation_difference(N).to_matrix()
        vals = []
        for i in f:
            p = verts[i].lerp(cen, .18) + N * eps
            occ, inside = 0.0, 0
            for d0 in DIRS:
                d = q @ d0
                loc, nrm, _, t = bvh.ray_cast(p, d, dist)
                if loc is not None:
                    occ += 1 - .6 * t / dist
                    if nrm.dot(d) > 0:
                        inside += 1
                elif d.y < -1e-4 and (ymin - p.y) / d.y < dist:
                    occ += .8 * (1 - .6 * max(0, (ymin - p.y) / d.y) / dist)
            vals.append(None if inside > len(DIRS) * .55 else 1 - occ / len(DIRS))
        good = [v for v in vals if v is not None]
        under = N.y < -.9 and all(verts[i].y < ymin + H * .004 for i in f)
        if not good and not under:
            # drop only faces that are buried EVERYWHERE (corners, edges, centre): a half-covered face must stay
            pts = [verts[i].lerp(cen, t) for i in f for t in (.02, .5)] + [verts[f[k]].lerp(verts[f[k - 1]], .5).lerp(cen, .02) for k in range(len(f))] + [cen]

            def buried(p):
                back = 0
                for d0 in DIRS:
                    d = q @ d0
                    h = bvh.ray_cast(p + N * eps, d, H * 2)
                    back += h[0] is not None and h[1].dot(d) > 0
                return back > len(DIRS) * .8
            under = all(buried(p) for p in pts)
        dead.append(under)
        fill = sum(good) / len(good) if good else .6
        corner.append([fill if v is None else v for v in vals])
    # smooth parts: average AO over corners that share a vertex and a similar normal
    share = {}
    for fi, f in enumerate(faces):
        if smooth[fi]:
            for k, i in enumerate(f):
                share.setdefault(i, []).append((normals[fi], corner[fi][k]))
    out = []
    for fi, f in enumerate(faces):
        N = normals[fi]
        row = []
        for k, i in enumerate(f):
            ao = corner[fi][k]
            if smooth[fi]:
                near = [a for n, a in share[i] if n.dot(N) > .7]
                ao = sum(near) / len(near)
            c = cols[fi]
            if not glow[fi]:
                t = min(1, max(0, (verts[i].y - ymin) / H))
                light = (.86 + .20 * t) * (1 + .10 * N.y)
                a = min(1.0, ao / .88) ** 1.5
                # shade by raising to a power (cream turns honey, coral turns red) times a faint violet: never grey
                tint = V((.50, .43, .56)).lerp(V((1, 1, 1)), a)
                c = V([min(1, c[q] ** (1 + .55 * (1 - a)) * tint[q] * light) for q in range(3)])
            elif isinstance(c, list):
                c = c[k]
            row.append(c)
        out.append(row)
    keep = [i for i in range(len(faces)) if not dead[i]]
    return [faces[i] for i in keep], [out[i] for i in keep], [smooth[i] for i in keep]


def material():
    mat = bpy.data.materials.get('vcol')
    if mat:
        return mat
    mat = bpy.data.materials.new('vcol')
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes['Principled BSDF']
    at = nt.nodes.new('ShaderNodeVertexColor')
    at.layer_name = 'Col'
    nt.links.new(at.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 1.0
    bsdf.inputs['Specular IOR Level'].default_value = 0.0
    mat.use_backface_culling = True   # doubleSided: false in the GLB (the snow globe relies on it)
    return mat


def make_object(name, verts, faces, corner_cols, smooth, origin=V((0, 0, 0))):
    me = bpy.data.meshes.new(name)
    me.from_pydata([to_bl(v - origin) for v in verts], [], faces)
    att = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    flat = []
    for row in corner_cols:
        for c in row:
            flat += [c.x, c.y, c.z, 1.0]
    att.data.foreach_set('color', flat)
    me.color_attributes.active_color = att
    me.color_attributes.render_color_index = 0
    me.polygons.foreach_set('use_smooth', [bool(x) for x in smooth])
    me.set_sharp_from_angle(angle=math.radians(40))
    soft = {k for p, sm in zip(me.polygons, smooth) if sm == 2 for k in p.edge_keys}
    for e in me.edges:
        if e.key in soft:
            e.use_edge_sharp = False
    me.materials.append(material())
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = to_bl(origin)
    return ob


def build(key):
    fn, target_h, kind, theme = KIT_DEF[key]
    m = Model()
    fn(m)
    main = flatten(m)
    spin = flatten(m.spin[0], V(m.spin[1])) if m.spin else None
    allv = main[0] + (spin[0] if spin else [])
    ymin = min(v.y for v in allv)
    s = target_h / (max(v.y for v in allv) - ymin)
    cx = (min(v.x for v in main[0]) + max(v.x for v in main[0])) / 2
    cz = (min(v.z for v in main[0]) + max(v.z for v in main[0])) / 2
    shift = V((cx if abs(cx) > 1 else 0, ymin, cz if abs(cz) > 1 else 0))

    def place(vs): return [(v - shift) * s for v in vs]
    main = (place(main[0]),) + main[1:]
    hub = None
    if spin:
        spin = (place(spin[0]),) + spin[1:]
        hub = (V(m.spin[1]) - shift) * s
    tv, tf = list(main[0]), list(main[1])
    if spin:
        tf += [[len(tv) + i for i in f] for f in spin[1]]
        tv += spin[0]
    solid = [g != 'glass' for g in main[3] + (spin[3] if spin else [])]
    bvh = BVHTree.FromPolygons(tv, [f for f, ok in zip(tf, solid) if ok])

    def obj(name, data, origin=V((0, 0, 0))):
        faces, cc, sm = bake(*data, bvh, target_h, 0.0)
        used = sorted({i for f in faces for i in f})
        remap = {old: new for new, old in enumerate(used)}
        verts = [data[0][i] for i in used]
        return make_object(name, verts, [[remap[i] for i in f] for f in faces], cc, sm, origin), sum(len(f) - 2 for f in faces), verts
    ob, tris, everything = obj(key, main)
    obs = [ob]
    if spin:
        sp, t2, v2 = obj('spin', spin, hub)
        sp.parent = ob
        obs.append(sp)
        tris += t2
        everything = everything + v2
    info = dict(key=key, height_m=round(max(v.y for v in everything), 2),
                radius_m=round(max(math.hypot(v.x, v.z) for v in everything), 2), tris=tris, kind=kind, theme=theme)
    return obs, info


def export(obs, path):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True,
                              export_vertex_color='ACTIVE', export_normals=True, export_texcoords=False,
                              export_animations=False, export_materials='EXPORT')


def check(path, info):
    """re-read the GLB the way the game will and assert the kit's contract"""
    raw = open(path, 'rb').read()
    n = struct.unpack_from('<I', raw, 12)[0]
    g, blob = json.loads(raw[20:20 + n]), raw[28 + n:]

    def acc(i):
        a = g['accessors'][i]
        t = {5123: np.uint16, 5125: np.uint32, 5126: np.float32, 5121: np.uint8}[a['componentType']]
        w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        off = g['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(blob, t, a['count'] * w, off).reshape(-1, w)
    root = g['nodes'][g['scenes'][0]['nodes'][0]]
    kids = [g['nodes'][i] for i in root.get('children', [])]
    assert len(g['scenes'][0]['nodes']) == 1 and root['name'] == info['key'] and [k['name'] for k in kids] in ([], ['spin']), 'stray nodes'
    assert len(g['materials']) == 1 and not g['materials'][0].get('doubleSided') and 'images' not in g
    assert not any(root.get('translation', [0])), 'root moved'
    tris, pts = 0, []
    for node in [root] + kids:
        prims = g['meshes'][node['mesh']]['primitives']
        assert len(prims) == 1 and {'POSITION', 'NORMAL', 'COLOR_0'} <= set(prims[0]['attributes'])
        for k, i in prims[0]['attributes'].items():
            assert np.isfinite(acc(i)).all(), k
        tris += len(acc(prims[0]['indices'])) // 3
        pts.append(acc(prims[0]['attributes']['POSITION']) + np.array(node.get('translation', [0, 0, 0])))
    p = np.concatenate(pts)
    lo, hi = p.min(0), p.max(0)
    assert tris == info['tris'] <= 1500, f"{info['key']}: {tris} triangles"
    assert abs(lo[1]) < .02 and abs(hi[1] - info['height_m']) < .02, f"{info['key']}: base {lo[1]}, top {hi[1]}"
    assert max(abs(lo[0] + hi[0]), abs(lo[2] + hi[2])) < .3 * max(hi[0] - lo[0], hi[2] - lo[2]), f"{info['key']} off centre {lo} {hi}"


# =============================================================================
# PREVIEW
# =============================================================================

def emit_mat(name, color_socket_builder):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(color_socket_builder(nt), em.inputs['Color'])
    geo, mix, clear = [nt.nodes.new('ShaderNode' + t) for t in ('NewGeometry', 'MixShader', 'BsdfTransparent')]
    nt.links.new(geo.outputs['Backfacing'], mix.inputs[0])
    nt.links.new(em.outputs[0], mix.inputs[1])
    nt.links.new(clear.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return mat


def game_look(nt):
    """mimics the game's flat-shaded Lambert: vertex colour x (cool ambient + warm sun), no extra AO, back faces culled"""
    vc = nt.nodes.new('ShaderNodeVertexColor')
    vc.layer_name = 'Col'
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    dot = nt.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = to_bl(V((.45, .75, .48)).normalized())
    nt.links.new(geo.outputs['True Normal'], dot.inputs[0])
    cl = nt.nodes.new('ShaderNodeClamp')
    nt.links.new(dot.outputs['Value'], cl.inputs[0])
    sun = nt.nodes.new('ShaderNodeVectorMath'); sun.operation = 'SCALE'
    sun.inputs[0].default_value = (.62, .54, .42)
    nt.links.new(cl.outputs[0], sun.inputs['Scale'])
    amb = nt.nodes.new('ShaderNodeVectorMath'); amb.operation = 'ADD'
    amb.inputs[1].default_value = (.46, .50, .60)
    nt.links.new(sun.outputs[0], amb.inputs[0])
    mul = nt.nodes.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'
    nt.links.new(vc.outputs['Color'], mul.inputs[0])
    nt.links.new(amb.outputs[0], mul.inputs[1])
    return mul.outputs[0]


def render(obs, info, path, px, label=True, az=30):
    sc = bpy.context.scene
    for o in obs:
        o.data.materials[0] = bpy.data.materials.get('look') or emit_mat('look', game_look)
    pts = [o.matrix_world @ v.co for o in obs for v in o.data.vertices]
    lo = V([min(p[i] for p in pts) for i in range(3)])
    hi = V([max(p[i] for p in pts) for i in range(3)])
    cen = (lo + hi) / 2
    az, el = math.radians(az), math.radians(15)
    d = V((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    rot = d.to_track_quat('Z', 'Y')
    right, up = rot @ V((1, 0, 0)), rot @ V((0, 1, 0))
    tanf = 18 / 70                       # 70 mm lens on a 36 mm square sensor
    fit = max(max(abs((p - cen).dot(right)), abs((p - cen).dot(up))) / tanf + (p - cen).dot(d) for p in pts) * 1.16
    cam = bpy.data.cameras.new('cam'); cam.lens = 70; cam.sensor_width = 36
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co)
    co.location = cen + d * fit; co.rotation_euler = rot.to_euler(); sc.camera = co
    cam.clip_end = fit * 20
    extra = [co]
    # snow ground with a soft contact shadow baked into its vertex colours
    R = max(hi.x - lo.x, hi.y - lo.y) * .5
    n, radii = 40, [0, .35, .6, .8, .95, 1.1, 1.35, 1.8, 3, 40]
    gv = [(0, 0, -.02)] + [(cen.x + R * f * math.cos(TAU * i / n), cen.y + R * f * math.sin(TAU * i / n), -.02) for f in radii[1:] for i in range(n)]
    gf = [[0, 1 + i, 1 + (i + 1) % n] for i in range(n)]
    for j in range(len(radii) - 2):
        a = 1 + j * n
        gf += [[a + i, a + n + i, a + n + (i + 1) % n, a + (i + 1) % n] for i in range(n)]
    bvh = BVHTree.FromPolygons(pts, [p for p in _faces(obs)])
    me = bpy.data.meshes.new('ground'); me.from_pydata(gv, [], gf)
    att = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    snow = V(lin(0xd3e2f4))
    cols = []
    for v in gv:
        hit = sum(1 for k in DIRS[:24] if bvh.ray_cast(V((v[0], v[1], .05)), V((k.x, k.y, k.z)), R * 2.5)[0])
        a = 1 - .55 * hit / 24
        cols += [snow.x * a, snow.y * a, snow.z * (a * .85 + .15), 1]
    att.data.foreach_set('color', cols)
    me.materials.append(bpy.data.materials.get('gmat') or emit_mat('gmat', _gcol))
    g = bpy.data.objects.new('ground', me); sc.collection.objects.link(g); extra.append(g)
    if label:
        cu = bpy.data.curves.new('t', 'FONT')
        cu.body = f"{info['key']}\n{info['tris']} tris  h {info['height_m']:.0f} m"
        cu.align_x = 'CENTER'; cu.size = .046
        t = bpy.data.objects.new('t', cu); sc.collection.objects.link(t)
        t.parent = co; t.location = (0, tanf * .90, -1)
        cu.size = .026
        cu.materials.append(bpy.data.materials.get('ink') or emit_mat('ink', _ink))
        extra.append(t)
    sc.render.resolution_x = sc.render.resolution_y = px
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    for o in extra:
        bpy.data.objects.remove(o, do_unlink=True)


def _faces(obs):
    off = 0
    for o in obs:
        for p in o.data.polygons:
            yield [off + i for i in p.vertices]
        off += len(o.data.vertices)


def _gcol(nt):
    vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    return vc.outputs['Color']


def _ink(nt):
    rgb = nt.nodes.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (.02, .03, .09, 1)
    return rgb.outputs[0]


def scene_setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 12
    sc.cycles.use_denoising = False
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('sky'); sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (*lin(0x9fc6ee), 1)


def sheet(tiles, path, cols, up=1):
    px = None
    arr = []
    for t in tiles:
        im = bpy.data.images.load(t)
        w, h = im.size
        a = np.empty(w * h * 4, dtype=np.float32)
        im.pixels.foreach_get(a)
        arr.append(a.reshape(h, w, 4).repeat(up, 0).repeat(up, 1))
        px = w * up
        bpy.data.images.remove(im)
    rows = math.ceil(len(arr) / cols)
    out = np.ones((rows * px, cols * px, 4), dtype=np.float32)
    for i, a in enumerate(arr):
        r, c = i // cols, i % cols
        y = (rows - 1 - r) * px
        out[y:y + px, c * px:(c + 1) * px] = a
        out[y:y + px, c * px:c * px + 2, :3] = .5
        out[y:y + 2, c * px:(c + 1) * px, :3] = .5
    im = bpy.data.images.new('sheet', cols * px, rows * px, alpha=True)
    im.pixels.foreach_set(out.ravel())
    im.filepath_raw = path; im.file_format = 'PNG'; im.save()


HEROES = ['galata_tower', 'yeti_statue', 'ferris_wheel', 'village_house_3']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--out', default=os.path.join(tempfile.gettempdir(), 'kit-landmarks'))
    ap.add_argument('--no-render', action='store_true')
    ap.add_argument('--px', type=int, default=420)
    ap.add_argument('--az', type=float, default=30, help='camera azimuth of the sheet; 210 shows the backs')
    a = ap.parse_args()
    keys = [k for k in a.only.split(',') if k] or list(KIT_DEF)
    os.makedirs(KIT, exist_ok=True)
    infos, tiles, small = [], [], []
    scene_setup()
    for key in keys:
        for o in list(bpy.data.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        for me in list(bpy.data.meshes):
            bpy.data.meshes.remove(me)
        obs, info = build(key)
        export(obs, os.path.join(KIT, key + '.glb'))
        check(os.path.join(KIT, key + '.glb'), info)
        infos.append(info)
        print(f"KIT {key} tris={info['tris']} h={info['height_m']} r={info['radius_m']}", flush=True)
        if not a.no_render:
            os.makedirs(os.path.join(a.out, 'tiles'), exist_ok=True)
            tp = os.path.join(a.out, 'tiles', key + '.png')
            render(obs, info, tp, a.px, az=a.az)
            tiles.append(tp)
            sp = os.path.join(a.out, 'tiles', key + '_60.png')
            render(obs, info, sp, 72, label=False)
            small.append(sp)
            if key in HEROES or a.only:
                render(obs, info, os.path.join(a.out, f'hero_{key}.png'), 800, label=False)
    if not a.only:
        with open(os.path.join(KIT, 'kit.json'), 'w') as f:
            f.write('[\n' + ',\n'.join('  ' + json.dumps(i) for i in infos) + '\n]\n')
    if tiles:
        sheet(tiles, os.path.join(a.out, 'sheet.png' if not a.only else 'partial.png'), 5 if len(tiles) > 6 else min(3, len(tiles)))
        sheet(small, os.path.join(a.out, 'phone_60px.png'), 8, up=3)   # 60 px models, shown at 3x


main()
