"""PATPAT cast kit: yeti, villagers, animals, vehicles. Procedural, AO baked by Cycles into COLOR_0.
Run:   /home/user/bpyenv/bin/python scripts/blender/cast.py [preview_dir [key,key]]
Model space is the game's: metres, Y up, front +Z, origin bottom centre (Blender gets (x,-z,y) only for baking / previews).
The yeti is patched INTO a copy of public/models/yeti.glb: skeleton, rest pose and the run/roar clips stay byte-for-byte."""
import bpy, bmesh, math, json, os, sys, random, struct
import numpy as np
from mathutils import Vector, Euler

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets-src', 'cast')
YETI_SRC = os.path.join(ROOT, 'public', 'models', 'yeti.glb')
YETI_TINT = np.array([2.0, 1.95, 2.0])   # cosmetics.js default yeti tint: the game multiplies baked colours by it
TAU = math.tau

def lin(h):
    return np.array([(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))])

C = {k: lin(v) for k, v in dict(
    coral='F2644B', scarf='F04A2C', red='D8403C', mustard='F5B426', teal='1FA29C', dteal='14706F', cream='FBE6BE', blue='3D7FD6', navy='2C4478',
    purple='8A62C8', pink='F27FA4', green='3C9E62', brown='9A5B33', dbrown='62391F', tan='D39A5C', antler='E9C486',
    snow='F4F9FF', ice='BCDCF5', fur='FBF0DC', furd='E3D2B4', belly='FFFAEC', hide='3F72CC', hided='294C96', mouth='8E2F3C',
    skin='F5B48C', skin2='B87750', black='222234', white='FFFDF6', orange='F5861F', grey='A9B0C2', dgrey='4A5168', cub='F6DFB6',
    fox='B4D8F6', wood='B5763F', pane='7FD0F0', glow='FFE27A', cyan='45E0F0', bread='E29A40').items()}

# ------------------------------------------------------------------------------------------------ toolkit
class Model:
    def __init__(s, seed=1, lod=.75):
        s.lod = lod      # ring resolution factor: only the hero keeps full round sections
        s.tris = []; s.cols = []; s.flags = []; s.bones = []; s.rng = random.Random(seed); s.bone = 'root'

    def res(s, n, least=5):
        return max(least, int(n * s.lod + .5))

    def add(s, verts, faces, col, rot=None, at=None, ao=True, recalc=True):
        """one closed (or nearly closed) part: normals made consistent, then triangulated"""
        bm = bmesh.new()
        vs = [bm.verts.new(v) for v in verts]
        for f in faces:
            bm.faces.new([vs[i] for i in f])
        if recalc: bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        R = Euler(rot).to_matrix() if rot else None
        col = np.asarray(C[col] if isinstance(col, str) else col) * s.rng.uniform(.96, 1.04) * [s.rng.uniform(.98, 1.02) for _ in range(3)]
        for f in bm.faces:
            if f.calc_area() < 1e-6: continue      # collinear rim points of the snow slabs
            tri = []
            for v in f.verts:
                p = v.co.copy()
                if R: p = R @ p
                if at: p += Vector(at)
                tri.append(tuple(p))
            s.tris.append(tri); s.cols.append(col); s.flags.append(ao); s.bones.append(s.bone)
        bm.free()

    def hull(s, pts, col, **k):
        bm = bmesh.new()
        for p in pts: bm.verts.new(p)
        bmesh.ops.convex_hull(bm, input=bm.verts[:])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts[:], edges=bm.edges[:])
        bm.verts.index_update()
        verts = [tuple(v.co) for v in bm.verts]; faces = [[v.index for v in f.verts] for f in bm.faces]
        bm.free()
        s.add(verts, faces, col, **k)

    def rbox(s, at, size, col, b=None, rot=None, taper=(1, 1), **k):
        """chamfered box (44 tris); taper scales the top face in x,z"""
        x, y, z = (d / 2 for d in size)
        b = min(x, y, z) * .45 if b is None else b
        pts = []
        for sy in (-1, 1):
            tx, tz = (taper[0], taper[1]) if sy > 0 else (1, 1)
            for sx in (-1, 1):
                for sz in (-1, 1):
                    X, Z = x * tx, z * tz
                    if s.lod < 1: pts += [(sx * (X - b), sy * y, sz * Z), (sx * X, sy * y, sz * (Z - b))]
                    else: pts += [(sx * (X - b), sy * y, sz * (Z - b)), (sx * X, sy * (y - b), sz * (Z - b)), (sx * (X - b), sy * (y - b), sz * Z)]
        s.hull(pts, col, rot=rot, at=at, **k)

    def plate(s, at, w, h, col, side=0, **k):
        """2-triangle decal facing +Z (side=0) or +-X: windows"""
        x, y = w / 2, h / 2
        v = [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0)] if not side else [(0, -y, side * x), (0, -y, -side * x), (0, y, -side * x), (0, y, side * x)]
        s.add(v, [(0, 1, 2, 3)], col, at=at, recalc=False, **k)

    def box(s, at, size, col, rot=None, taper=(1, 1), **k):
        x, y, z = (d / 2 for d in size)
        v = [(sx * x * (taper[0] if sy > 0 else 1), sy * y, sz * z * (taper[1] if sy > 0 else 1)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        s.add(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], col, rot=rot, at=at, **k)

    def lathe(s, prof, col, at=(0, 0, 0), n=8, sx=1, sz=1, rot=None, caps=True, phase=.5, **k):
        """surface of revolution around Y; prof = [(r, y)] bottom to top, r=0 makes a pole. col may be f(ring_index)->colour"""
        n = s.res(n)
        rings, verts = [], []
        for r, y in prof:
            if r < 1e-6:
                rings.append([len(verts)]); verts.append((0, y, 0))
            else:
                rings.append(list(range(len(verts), len(verts) + n)))
                verts += [(r * sx * math.sin(TAU * (i + phase) / n), y, r * sz * math.cos(TAU * (i + phase) / n)) for i in range(n)]
        bands = []
        for a, b in zip(rings, rings[1:]):
            fs = []
            for i in range(n):
                j = (i + 1) % n
                if len(a) == 1: fs.append((a[0], b[j], b[i]))
                elif len(b) == 1: fs.append((a[i], a[j], b[0]))
                else: fs.append((a[i], a[j], b[j], b[i]))
            bands.append(fs)
        ends = ([rings[0]] if caps and len(rings[0]) > 1 else []) + ([rings[-1]] if caps and len(rings[-1]) > 1 else [])
        if callable(col):   # banded colour: one part per band (normals are still consistent: convex profile)
            for bi, fs in enumerate(bands):
                used = sorted({i for f in fs for i in f}); m = {o: q for q, o in enumerate(used)}
                s.add([verts[i] for i in used], [[m[i] for i in f] for f in fs], col(bi), rot=rot, at=at, **k)
        else:
            s.add(verts, [f for fs in bands for f in fs] + ends, col, rot=rot, at=at, **k)

    def ball(s, at, r, col, n=8, m=4, rot=None, **k):
        rx, ry, rz = (r, r, r) if np.isscalar(r) else r
        m = s.res(m, 3)
        prof = [(math.sin(math.pi * i / m) if 0 < i < m else 0, -math.cos(math.pi * i / m) * ry) for i in range(m + 1)]
        s.lathe(prof, col, at=at, n=n, sx=rx, sz=rz, rot=rot, **k)

    def tube(s, pts, radii, col, n=6, caps=(True, True), flat=1, **k):
        """swept polygon; a radius of 0 closes to a point. flat squashes the section (ribbons, scarf tails)"""
        P = [Vector(p) for p in pts]; verts, rings = [], []
        n = s.res(n, 3)
        radii = [radii] * len(P) if np.isscalar(radii) else radii
        side = None
        for i, p in enumerate(P):
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            if side is None:
                side = d.cross(Vector((0, 1, 0)) if abs(d.y) < .9 else Vector((0, 0, 1))).normalized()
            else:
                side = (side - d * side.dot(d)).normalized()
            up = side.cross(d).normalized()
            if radii[i] < 1e-6:
                rings.append([len(verts)]); verts.append(tuple(p))
            else:
                rings.append(list(range(len(verts), len(verts) + n)))
                verts += [tuple(p + (side * math.cos(TAU * (j + .5) / n) + up * math.sin(TAU * (j + .5) / n) * flat) * radii[i]) for j in range(n)]
        faces = []
        for a, b in zip(rings, rings[1:]):
            for i in range(n):
                j = (i + 1) % n
                if len(a) == 1: faces.append((a[0], b[j], b[i]))
                elif len(b) == 1: faces.append((a[i], a[j], b[0]))
                else: faces.append((a[i], a[j], b[j], b[i]))
        ends = [ring if end else ring[::-1] for end, ring in ((0, rings[0]), (1, rings[-1])) if caps[end] and len(ring) > 1]
        if not isinstance(col, list):
            return s.add(verts, faces + ends, col, **k)
        # banded: one colour per segment, shared rings so there are no ledges (every segment has as many faces as sides)
        per = len(faces) // len(col)
        for b, c in enumerate(col):
            fs = faces[b * per:(b + 1) * per] + ([rings[0][::-1]] if b == 0 and caps[0] else []) + ([rings[-1]] if b == len(col) - 1 and caps[1] and len(rings[-1]) > 1 else [])
            used = sorted({i for f in fs for i in f}); q = {o: j for j, o in enumerate(used)}
            s.add([verts[i] for i in used], [[q[i] for i in f] for f in fs], c, **k)

    def spike(s, base, tip, r, col, n=4):
        s.tube([base, tip], [r, 0], col, n=n, caps=(False, False))

    def gem(s, at, r, col, **k):   # 8-triangle eye / button / knob
        rx, ry, rz = (r, r, r) if np.isscalar(r) else r
        if s.lod < 1:   # the crowd's eyes / buttons: the front half only (4 tris)
            s.add([(rx, 0, 0), (0, ry, 0), (-rx, 0, 0), (0, -ry, 0), (0, 0, rz)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], col, at=at, **k)
        else:
            s.hull([(rx, 0, 0), (-rx, 0, 0), (0, ry, 0), (0, -ry, 0), (0, 0, rz), (0, 0, -rz)], col, at=at, **k)

    def ring(s, at, rx, rz, r, col, n=10, m=5, rot=None):   # torus (scarf, collar, hat band)
        verts = []
        n, m = s.res(n, 6), s.res(m, 3)
        for i in range(n):
            a = TAU * i / n
            for j in range(m):
                b = TAU * j / m
                verts.append(((rx + r * math.cos(b)) * math.sin(a), r * math.sin(b), (rz + r * math.cos(b)) * math.cos(a)))
        s.add(verts, [(i*m+j, ((i+1) % n)*m+j, ((i+1) % n)*m+(j+1) % m, i*m+(j+1) % m) for i in range(n) for j in range(m)], col, rot=rot, at=at)

    def poly(s, pts, col, at, yaw=0, pitch=0, ao=False):
        """flat decal: a counter-clockwise outline facing +Z, then pitched (+ = down) and turned (+ = towards +X)"""
        s.add([(x, y, 0) for x, y in pts], [range(len(pts))], col, rot=(pitch, yaw, 0), at=at, ao=ao, recalc=False)

    def disc(s, at, rx, ry, col, n=8, **k):   # eyes, buttons, pads: n-2 triangles and still round when tiny
        s.poly([(rx * math.cos(TAU * (i + .5) / n), ry * math.sin(TAU * (i + .5) / n)) for i in range(n)], col, at, **k)

    def loft(s, rings, col, at=(0, 0, 0), caps=(True, True), rot=None, **k):
        """rounded block: stacked chamfered rectangles (y, half x, half z, chamfer[, z shift]); 16 tris a band, 6 a cap"""
        v = []
        for y, x, z, b, *d in rings:
            o = d[0] if d else 0
            v += [(px, y, pz + o) for px, pz in ((-x + b, z), (x - b, z), (x, z - b), (x, -z + b), (x - b, -z), (-x + b, -z), (-x, -z + b), (-x, z - b))]
        q = len(rings)
        fs = [(r * 8 + i, r * 8 + (i + 1) % 8, r * 8 + 8 + (i + 1) % 8, r * 8 + 8 + i) for r in range(q - 1) for i in range(8)]
        s.add(v, fs + ([list(range(8))[::-1]] if caps[0] else []) + ([list(range(q * 8 - 8, q * 8))] if caps[1] else []), col, rot=rot, at=at, **k)

    def extrude(s, pts, d, col, at=(0, 0, 0), rot=None):
        n = len(pts)
        s.add([(x, y, z) for z in (d / 2, -d / 2) for x, y in pts], [range(n), range(2 * n - 1, n - 1, -1)] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], col, at=at, rot=rot)

    def paint(s, start, col, pred):
        """recolour triangles added since `start` by centroid and normal: bellies, aprons and hair without extra geometry"""
        for i in range(start, len(s.tris)):
            a, b, c = (Vector(p) for p in s.tris[i])
            if pred((a + b + c) / 3, (b - a).cross(c - a).normalized()): s.cols[i] = np.asarray(C[col])

    def cap(s, at, rx, rz, h, drip=(.1,), b=None, col='snow'):
        """thick snow slab that folds over the roof edge; the rim itself hangs down in soft drips (12 rim points, 58 tris)"""
        b = min(rx, rz) * .45 if b is None else b
        o = [(0, 1), (1 - b / rx, 1), (1, 1 - b / rz), (1, 0), (1, -1 + b / rz), (1 - b / rx, -1), (0, -1), (-1 + b / rx, -1), (-1, -1 + b / rz), (-1, 0), (-1, 1 - b / rz), (-1 + b / rx, 1)]
        v = [(x * rx * 1.02, -drip[i % len(drip)], z * rz * 1.02) for i, (x, z) in enumerate(o)]
        v += [(x * rx * 1.02, h * .45, z * rz * 1.02) for x, z in o] + [(x * rx * .74, h, z * rz * .74) for x, z in o]
        fs = [(r * 12 + i, r * 12 + (i + 1) % 12, r * 12 + 12 + (i + 1) % 12, r * 12 + 12 + i) for r in (0, 1) for i in range(12)]
        s.add(v, fs + [range(24, 36)], col, at=at, recalc=False)

# ------------------------------------------------------------------------------------------------ yeti
def yeti():
    m = Model(3, lod=1); B = lambda n: setattr(m, 'bone', n)
    B('hips')
    m.ball((0, 1.03, -.05), (.82, .55, .66), 'furd', n=9, m=4)
    m.spike((0, 1.05, -.6), (0, .72, -1.08), .24, 'fur', n=5)
    B('chest')
    m.lathe([(0, .98), (.74, 1.12), (.95, 1.45), (1.18, 1.95), (1.08, 2.36), (.66, 2.62), (0, 2.7)], 'fur', at=(0, 0, -.08), n=11, sz=.72)
    m.ball((0, 1.52, .42), (.66, .56, .28), 'belly', n=10, m=5)
    for x, y, z, tx, ty, tz, r in [(-.62, 1.95, -.6, -1.0, 1.58, -1.2, .33), (0, 1.92, -.74, 0, 1.5, -1.34, .38), (.62, 1.95, -.6, 1.0, 1.58, -1.2, .33),
                                   (-.32, 1.68, -.66, -.42, 1.22, -1.2, .32), (.32, 1.68, -.66, .42, 1.22, -1.2, .32)]:   # shaggy back: big locks hanging in rows
        m.tube([(x, y, z), ((x + tx) / 2, y - .02, (z + tz) / 2 - .1), (tx, ty, tz)], [r, r * .8, 0], 'fur', n=5, caps=(False, False))
    for x in (-.34, 0, .34):   # chest ruff under the scarf
        m.spike((x, 1.72, .62), (x * 1.3, 1.32, .84), .17, 'belly')
    # scarf: a fat coral loop under the chin, knotted at the side, two striped tails swinging over the belly
    m.ring((0, 1.97, .03), .9, .96, .215, 'scarf', n=11, m=5, rot=(.36, 0, 0))
    m.ball((.52, 1.62, 1.02), (.24, .22, .17), 'red', n=6, m=3)
    for dx, l, sw in ((-.06, .72, -.1), (.2, .55, .22)):
        top = Vector((.5 + dx, 1.6, 1.06)); d = Vector((sw, -l, .1))
        m.tube([top, top + d * .45, top + d * .7, top + d], [.13, .19, .2, .2], ['scarf', 'mustard', 'scarf'], n=4, flat=.4)
    B('head')
    m.ball((0, 2.43, .42), (.68, .58, .58), 'fur', n=11, m=5)
    for x, y, tx, ty in [(-.2, 2.78, -.32, 3.06), (.04, 2.8, .1, 3.16), (.27, 2.76, .4, 3.0)]:   # quiff
        m.spike((x, y, .5), (tx, ty, .74), .2, 'fur', n=5)
    for sx in (-1, 1):
        m.spike((sx * .52, 2.2, .55), (sx * 1.02, 1.98, .55), .23, 'fur', n=5)     # cheek tufts
        m.spike((sx * .56, 2.45, .45), (sx * 1.0, 2.42, .28), .18, 'fur', n=5)
        # curled horns: thick, ringed
        h = [(sx * .4, 2.7, .48), (sx * .82, 2.78, .46), (sx * 1.08, 2.98, .5), (sx * 1.06, 3.2, .64), (sx * .86, 3.27, .8)]
        m.tube(h, [.22, .2, .16, .1, 0], ['tan', 'antler', 'tan', 'antler'], n=7)
    m.ball((0, 2.29, .9), (.53, .39, .22), 'hide', n=10, m=4)                      # face mask
    for sx in (-1, 1):
        m.ball((sx * .2, 2.45, 1.08), (.19, .2, .09), 'white', n=9, m=4)
        m.disc((sx * .16, 2.43, 1.185), .085, .1, 'black')
        m.disc((sx * .16 + .03, 2.47, 1.2), .03, .034, 'white', n=5)
        # one heavy brow each, tilted into a cheeky scowl
        m.tube([(sx * .05, 2.6, 1.12), (sx * .26, 2.7, 1.12), (sx * .54, 2.73, .9)], [.07, .12, .05], 'belly', n=6)
    m.ball((0, 2.27, 1.13), (.18, .125, .12), 'hided', n=8, m=4)                   # nose
    m.ball((0, 2.1, .93), (.4, .1, .17), 'mouth', n=10, m=4)
    for sx in (-.26, -.09, .09, .26):                                              # upper teeth
        m.spike((sx, 2.14, 1.06), (sx, 2.02, 1.09), .055, 'white')
    B('jaw')
    m.ball((0, 1.91, .9), (.6, .22, .39), 'fur', n=10, m=4)                        # underbite: wider and further out than the face
    m.ball((0, 2.03, .96), (.5, .075, .3), 'hide', n=9, m=3)                      # lower lip
    for sx in (-1, 1):                                                             # two big tusks standing up
        m.tube([(sx * .34, 2.0, 1.2), (sx * .39, 2.18, 1.27), (sx * .37, 2.33, 1.23)], [.1, .075, 0], 'white', n=6)
    for x in (-.11, .11):
        m.box((x, 2.08, 1.23), (.11, .12, .07), 'white')
    m.spike((0, 1.82, 1.1), (0, 1.5, 1.14), .2, 'belly', n=5)                      # goatee
    piv = Vector((0, 2.2, .4))                                                      # a face you can read from across the street
    m.tris = [[tuple(piv + (Vector(p) - piv) * 1.16 + Vector((0, .06, .06))) for p in t] if b in ('head', 'jaw') else t for t, b in zip(m.tris, m.bones)]
    for name, sx in (('armL', 1), ('armR', -1)):
        B(name)
        m.ball((sx * 1.12, 2.02, -.02), (.52, .47, .5), 'fur', n=10, m=5)
        for dz, y, r in ((-.26, 2.18, .25), (.2, 2.22, .27)):                       # drooping shoulder tufts
            m.tube([(sx * 1.16, y, dz), (sx * 1.6, y + .08, dz * 1.15), (sx * 1.86, y - .34, dz * 1.3)], [r, r * .7, 0], 'fur', n=5, caps=(False, False))
        m.tube([(sx * 1.14, 2.05, 0), (sx * 1.56, 1.45, -.02), (sx * 1.66, .98, .12), (sx * 1.7, .55, .25)], [.38, .33, .46, .36], 'fur', n=9)
        for a in (-2.3, -.9, .5, 1.9):                                             # fur cuff
            d = Vector((math.cos(a) * sx, 0, math.sin(a)))
            p = Vector((sx * 1.66, .98, .12))
            m.spike(p + d * .26, p + d * .6 + Vector((0, -.42, 0)), .19, 'fur')
        m.rbox((sx * 1.72, .34, .3), (.78, .5, .72), 'hide', b=.17)                # ham fist
        for i, dx in enumerate((-.25, 0, .25)):
            m.tube([(sx * 1.72 + dx, .4, .62), (sx * 1.72 + dx, .22, .78), (sx * 1.72 + dx, .04, .72)], [.13, .15, .11], 'hide', n=6)   # sausage fingers
            m.spike((sx * 1.72 + dx, .15, .86), (sx * 1.72 + dx, .02, 1.02), .07, 'cream')
        m.tube([(sx * 1.4, .45, .4), (sx * 1.26, .24, .66)], [.16, .12], 'hide', n=6)   # thumb
    for name, sx in (('legL', 1), ('legR', -1)):
        B(name)
        m.tube([(sx * .46, 1.12, -.02), (sx * .6, .66, .16), (sx * .58, .24, .04)], [.4, .34, .25], 'fur', n=9)
        for a in (-1.2, 0, 1.2):
            d = Vector((math.sin(a) * sx, 0, math.cos(a)))
            m.spike(Vector((sx * .58, .5, .1)) + d * .2, Vector((sx * .58, .2, .1)) + d * .44, .15, 'fur')
        m.rbox((sx * .61, .15, .2), (.58, .3, .8), 'hide', b=.11, taper=(.86, .86))
        for dx in (-.18, 0, .18):
            m.ball((sx * .61 + dx, .1, .62), (.1, .1, .12), 'hide', n=6, m=3)
            m.spike((sx * .61 + dx, .1, .7), (sx * .61 + dx, .04, .83), .055, 'cream')
    return m

# ------------------------------------------------------------------------------------------------ villagers
def person(seed, coat, pants, boots='dbrown', skin='skin', mitt=None, arms=None, hair='dbrown', skirt=False, mouth=True, glasses=False, brows=True, leg=5):
    """fleeing pose, about 1.7 m: huge blocky head, bean body, big boots, wide eyes. arms = {side: (elbow, hand)}. Returns (model, head centre)"""
    m = Model(seed, lod=.99); mitt = mitt or coat
    # +x leg kicks forward, -x leg pushes off behind with the sole showing
    for sx, pts, foot, tilt in ((1, [(.15, .55, .02), (.18, .45, .3), (.18, .24, .42)], (.18, .19, .5), -.42), (-1, [(-.15, .55, .02), (-.17, .36, -.12), (-.18, .27, -.4)], (-.18, .2, -.47), 1.05)):
        if skirt: pts = [(pts[0][0], .5, sx * .1), pts[2]]
        m.tube(pts, [.14] * len(pts), pants, n=leg, caps=(False, False))
        m.box(foot, (.25, .2, .4), boots, rot=(tilt, 0, 0), taper=(.8, .72))
    m.body = len(m.tris)
    m.lathe([(.28, .43), (.36, .64), (.18, 1.0)], coat, at=(0, 0, -.02), n=8, sz=.86, rot=(.12, 0, 0), caps=False)
    arms = arms or {1: ((.46, .74, -.1), (.5, .72, -.38)), -1: ((-.48, .8, .14), (-.46, 1.0, .4))}
    for sx, (el, hand) in arms.items():
        m.tube([(sx * .2, .9, .08), el, hand], [.105, .125, .11], coat, n=4, caps=(False, False))
        m.ball(hand, .135, mitt, n=4, m=3)
    h = Vector((0, 1.27, .15)); k = len(m.tris)
    m.loft([(-.3, .2, .19, .08), (-.17, .35, .31, .14), (.2, .36, .32, .14)], skin, at=h, caps=(True, False))      # open top: every villager wears a hat
    m.paint(k, hair, lambda c, n: n.z < .3 and c.y > h.y - .2 and c.z < h.z + .16)
    for sx in (-1, 1):
        if glasses: m.disc(h + Vector((sx * .125, .02, .335)), .115, .115, 'mustard')
        m.disc(h + Vector((sx * .12, .02, .345)), .082, .09 if glasses else .1, 'white')
        m.disc(h + Vector((sx * .105, .01, .36)), .038, .048, 'black', n=6)
        if brows and not glasses:                                                   # worried brows
            m.poly([(sx * a, b) for a, b in ((.04, .17), (.04, .125), (.2, .08), (.2, .125))][::-sx], hair, h + Vector((0, 0, .35)))
    m.gem(h + Vector((0, -.07, .3)), (.055, .05, .11), skin)
    if mouth: yell(m, h)
    return m, h

def yell(m, h, w=.1, d=.1):
    m.poly([(-w, 0), (-w * .6, -d * .75), (0, -d), (w * .6, -d * .75), (w, 0)], 'mouth', h + Vector((0, -.135, .325)))

def villager_baker():
    m, h = person(11, 'white', 'navy', arms={1: ((.5, .82, .04), (.5, 1.08, .24)), -1: ((-.48, .74, -.08), (-.54, .74, -.34))}, mouth=False)
    m.paint(m.body, 'coral', lambda c, n: n.z > .55 and c.y < .9 and abs(c.x) < .26)                       # apron
    m.lathe([(.42, 0), (.37, .14), (.47, .28), (.4, .47), (0, .56)], 'white', at=h + Vector((0, .15, -.02)), n=8, caps=False, rot=(-.05, 0, .05))   # mushroom hat
    for sx in (-1, 1):
        m.tube([h + Vector((0, -.11, .33)), h + Vector((sx * .11, -.14, .35)), h + Vector((sx * .25, -.05, .3))], [.05, .075, 0], 'dbrown', n=3, caps=(False, False))
    a, b = Vector((.56, .74, .12)), Vector((.5, 1.62, .46))                                                # baguette like a club
    m.tube([a, a.lerp(b, .14), a.lerp(b, .86), b], [.04, .125, .125, .04], 'bread', n=5)
    for t in (.56, .78):
        p = a.lerp(b, t)
        m.poly([(-.085, -.045), (.085, .015), (.085, .06), (-.085, 0)], 'cream', p + Vector((0, 0, .122)), pitch=.35)
    return m

def villager_mail():
    m, h = person(12, 'blue', 'navy', mitt='cream', skin='skin2', hair='black', brows=False, arms={1: ((.52, .96, .06), (.56, 1.22, .18)), -1: ((-.48, .76, -.06), (-.55, .72, -.32))})
    m.lathe([(.37, 0), (.47, .15), (0, .25)], 'blue', at=h + Vector((0, .14, -.02)), n=8, rot=(-.08, 0, 0))   # postman's cap
    m.lathe([(.385, -.02), (.4, .07)], 'mustard', at=h + Vector((0, .13, -.02)), n=8, caps=False)
    m.hull([h + Vector(p) for p in ((-.24, .15, .3), (.24, .15, .3), (-.2, .1, .52), (.2, .1, .52), (-.24, .1, .3), (.24, .1, .3))], 'navy')
    m.box((-.44, .62, .02), (.2, .36, .44), 'brown', rot=(0, 0, -.12))                                    # satchel
    m.poly([(-.23, -.1), (.23, -.1), (.23, .13), (-.23, .13)], 'tan', (-.555, .69, .02), yaw=-math.pi / 2, ao=True)
    m.poly([(-.3, -.12), (-.26, -.2), (.22, .1), (.17, .17)], 'brown', (0, .82, .33), pitch=-.25, ao=True)
    m.box((.58, 1.46, .22), (.48, .33, .06), 'cream', rot=(0, 0, -.16))                                   # the letter, held high
    m.poly([(-.23, .135), (0, -.04), (.23, .135)], 'tan', (.6, 1.47, .262))
    m.disc((.6, 1.44, .275), .06, .06, 'red', n=6)
    return m

def villager_skier():
    m, h = person(13, 'teal', 'coral', boots='navy', mitt='navy', hair='orange', arms={1: ((.46, .78, .14), (.42, .98, .34)), -1: ((-.48, .76, -.08), (-.56, .74, -.34))})
    m.loft([(0, .39, .35, .15), (.16, .36, .32, .15), (.29, .18, .16, .07)], 'mustard', at=h + Vector((0, .12, -.01)), caps=(False, True))
    m.box(h + Vector((0, .22, .32)), (.56, .19, .1), 'navy')                                              # goggles pushed up
    m.poly([(-.23, -.06), (.23, -.06), (.23, .06), (-.23, .06)], 'cyan', h + Vector((0, .22, .385)))
    for x, col in ((.36, 'red'), (.54, 'mustard')):                                                       # fat skis on the shoulder
        m.tube([(x, .84, .8), (x + .04, 1.42, -.62), (x + .05, 1.66, -.84)], [.115, .115, .1], col, n=4, flat=.5)
    m.lathe([(.385, 0), (.345, .13)], 'cream', at=(0, .66, .06), n=8, sz=.86, rot=(.12, 0, 0), caps=False)
    return m

def villager_grandma():
    m, h = person(14, 'purple', 'purple', boots='navy', mitt='skin', hair='grey', skirt=True, glasses=True, arms={1: ((.52, .96, .06), (.55, 1.22, .16)), -1: ((-.48, .78, .14), (-.42, .9, .38))})
    m.lathe([(.52, .26), (.45, .5), (.26, .78)], 'purple', n=8, sz=1.06, rot=(.03, 0, 0), caps=False)                # bell skirt
    m.lathe([(.39, 0), (.18, .22)], 'teal', at=(0, .84, .07), n=8, sz=.95, caps=False)                    # shawl
    m.loft([(0, .4, .375, .15), (.2, .32, .29, .13)], 'grey', at=h + Vector((0, .12, -.015)), caps=(False, True))
    m.ball(h + Vector((0, .42, -.06)), (.17, .15, .17), 'grey', n=6, m=3)                                 # bun
    a, b = Vector((.56, 1.3, .16)), Vector((.6, 1.86, .3))
    m.tube([a.lerp(b, .12), a.lerp(b, .82)], [.12, .12], 'tan', n=6)
    m.tube([a.lerp(b, .82), b], [.055, .055], 'dbrown', n=4, caps=(False, True))
    return m

def villager_firefighter():
    m, h = person(15, 'mustard', 'navy', boots='black', mitt='dbrown', skin='skin2', hair='black', brows=False, leg=4, arms={1: ((.5, .78, .06), (.56, .8, .32)), -1: ((-.5, .84, .1), (-.5, 1.06, .36))})
    m.lathe([(.385, 0), (.345, .13)], 'cream', at=(0, .66, .06), n=8, sz=.86, rot=(.12, 0, 0), caps=False)
    m.loft([(0, .37, .35, .15), (.2, .32, .3, .14), (.33, .13, .16, .06)], 'red', at=h + Vector((0, .15, -.02)), caps=(False, True))
    m.loft([(-.02, .47, .5, .2, -.05), (.07, .36, .34, .15)], 'red', at=h + Vector((0, .13, -.02)), caps=(True, False))
    m.poly([(0, -.1), (.1, 0), (.08, .13), (-.08, .13), (-.1, 0)], 'mustard', h + Vector((0, .27, .335)), pitch=-.2)
    for x in (.5, .84):                                                                                  # stubby ladder under the arm
        m.box((x, .86, .05), (.085, .12, 1.5), 'red', rot=(-.16, 0, 0))
    for i in range(3):
        z = -.5 + i * .47
        m.tube([(.52, .86 + z * .16, z + .05), (.82, .86 + z * .16, z + .05)], [.075, .075], 'cream', n=3, caps=(False, False))
    return m

def villager_child():
    m, h = person(16, 'coral', 'teal', boots='navy', mitt='mustard', hair='brown', brows=False, leg=4, arms={1: ((.48, .92, .12), (.52, 1.16, .26)), -1: ((-.44, .74, -.1), (-.38, .62, -.36))})
    m.loft([(.03, .4, .36, .15), (.18, .39, .35, .16), (.36, .2, .18, .08)], 'teal', at=h + Vector((0, .1, -.01)), caps=(False, True))
    m.paint(len(m.tris) - 38, 'cream', lambda c, n: c.y < h.y + .24)                                     # turned-up brim
    m.ball(h + Vector((0, .53, -.02)), .15, 'cream', n=4, m=3)
    m.lathe([(.3, -.06), (.2, .1)], 'mustard', at=(0, .97, .07), n=8, caps=False)                         # scarf streaming behind
    m.tube([(.12, 1.0, -.14), (.34, 1.12, -.62)], [.1, .13], 'mustard', n=3, flat=.6, caps=(False, True))
    m.box((0, .25, -1.32), (.72, .13, .86), 'red')                                               # sled on a rope
    for sx in (-1, 1):
        m.tube([(sx * .25, .06, -1.76), (sx * .25, .06, -.92), (sx * .25, .32, -.74)], [.08, .08, .07], 'mustard', n=3, caps=(False, False))
    m.tube([(-.38, .62, -.4), (0, .28, -.9)], [.035, .035], 'cream', n=3, caps=(False, False))
    m.tris = [[tuple(c * .8 for c in p) for p in t] for t in m.tris]                                      # a child is 0.8 of the adult
    return m

# ------------------------------------------------------------------------------------------------ animals
def eyes(m, x, y, z, rx, ry, yaw=.25, pitch=0, white=False):
    """big round eyes; white = eyeball with a pupil, else a dark button with a glint"""
    for sx in (-1, 1):
        d = Euler((pitch, sx * yaw, 0)).to_matrix() @ Vector((0, 0, 1))
        p = Vector((sx * x, y, z)); k = max(rx, ry)
        m.disc(p, rx, ry, 'white' if white else 'black', yaw=sx * yaw, pitch=pitch)
        if white: m.disc(p + d * k * .15 - Vector((sx * rx * .2, 0, 0)), rx * .5, ry * .55, 'black', n=6, yaw=sx * yaw, pitch=pitch)
        else: m.disc(p + d * k * .2 + Vector((rx * .3, ry * .35, 0)), rx * .32, ry * .28, 'white', n=4, yaw=sx * yaw, pitch=pitch)

def prop_snowman():
    m = Model(21, lod=.99)
    m.lathe([(.48, 0), (.7, .3), (.66, .74), (.36, 1.08)], 'snow', n=8, caps=False)
    m.lathe([(.36, .96), (.54, 1.25), (.46, 1.6), (.26, 1.76)], 'snow', n=8, caps=False)
    m.lathe([(.26, 1.72), (.51, 1.95), (.5, 2.2), (.32, 2.44)], 'snow', at=(0, 0, .03), n=8, caps=False)
    m.ring((0, 1.73, .02), .36, .35, .135, 'coral', n=8, m=4)
    m.tube([(.2, 1.74, .4), (.31, 1.46, .6), (.33, 1.12, .62)], [.12, .15, .15], 'coral', n=4, flat=.45)
    m.box((.325, 1.25, .625), (.24, .1, .1), 'mustard')
    m.tube([(0, 2.05, .4), (.06, 1.98, .98)], [.12, 0], 'orange', n=6, caps=(False, False))
    eyes(m, .18, 2.19, .505, .06, .08, yaw=.2)
    for i in range(4):
        a = -.6 + i * .4
        m.disc((math.sin(a) * .22, 1.95 - math.cos(a) * .1 + .06, .51), .038, .038, 'black', n=5)
    for y, z in ((1.5, .505), (1.24, .53)):
        m.disc((-.02, y, z), .07, .07, 'navy', n=6, pitch=-.1)
    R = (0, 0, -.16)
    m.lathe([(.56, 0), (.54, .1), (.33, .11), (.39, .62), (0, .66)], 'navy', at=(.03, 2.36, .0), n=9, rot=R)
    m.lathe([(.35, 0), (.375, .16)], 'mustard', at=(.052, 2.48, 0), n=9, rot=R, caps=False)
    for sx, hand in ((1, (.98, 1.86, .1)), (-1, (-.96, 1.2, .18))):
        m.tube([(sx * .4, 1.45, 0), hand], [.085, .065], 'dbrown', n=4, caps=(False, False))
        m.ball(hand, (.17, .19, .16), 'teal', n=6, m=3)
    return m

def critter_robot():
    m = Model(22, lod=.99)
    for sx in (-1, 1):
        m.rbox((sx * .15, .09, .04), (.24, .18, .34), 'dgrey', b=.07)
    m.lathe([(.22, .15), (.3, .27), (.27, .48), (.17, .56)], 'teal', n=8, sz=.9)
    m.poly([(-.12, -.08), (.12, -.08), (.12, .08), (-.12, .08)], 'cream', (0, .37, .275), pitch=-.1, ao=True)
    for x, c in ((-.055, 'coral'), (.055, 'mustard')): m.disc((x, .37, .285), .035, .035, c, n=6, pitch=-.1)
    m.loft([(-.21, .27, .19, .08), (-.13, .34, .25, .1), (.13, .34, .25, .1), (.21, .27, .19, .08)], 'ice', at=(0, .77, 0))
    m.loft([(-.13, .25, .02, .015), (.13, .25, .02, .015)], 'navy', at=(0, .77, .26))
    for sx in (-1, 1):
        m.disc((sx * .115, .79, .29), .062, .075, 'cyan')
        m.lathe([(.12, 0), (.08, .09)], 'coral', at=(sx * .33, .77, 0), n=7, rot=(0, 0, -sx * math.pi / 2))
        m.tube([(sx * .24, .46, 0), (sx * .4, .34 if sx < 0 else .52, .08)], [.07, .06], 'dgrey', n=5, caps=(False, False))
        m.ball((sx * .43, .3 if sx < 0 else .59, .1), .115, 'coral', n=6, m=3)                            # one mitten waves
    m.poly([(-.06, 0), (-.03, -.035), (.03, -.035), (.06, 0)], 'cyan', (0, .7, .29))
    m.cap((0, .96, 0), .3, .22, .11, drip=(.01, .08, .02, .06, .015), b=.1)
    m.tube([(.09, 1.03, 0), (.12, 1.17, 0)], [.03, .03], 'dgrey', n=4, caps=(False, False))
    m.ball((.125, 1.2, 0), .075, 'mustard', n=6, m=3, ao=False)
    return m

def golem():
    """the ice golem boss: slabs of ice piled into a brute, fists on the ground, a cracked glowing heart"""
    m = Model(31, lod=.99)
    rk = m.rng
    def slab(at, r, col, rot=(0, 0, 0), n=11):   # a chipped block: random points on a squashed ball
        pts = []
        for i in range(n):
            y = 1 - 2 * (i + .5) / n; a = i * 2.4 + rk.random() * .5; q = math.sqrt(1 - y * y); k = rk.uniform(.88, 1.12)
            pts.append((r[0] * q * math.sin(a) * k, r[1] * y * k, r[2] * q * math.cos(a) * k))
        m.hull(pts, col, rot=rot, at=at)
    for sx in (-1, 1):                                                                                     # stubby legs
        slab((sx * .4, .36, .02), (.38, .4, .4), 'hided', n=11)
    slab((0, .85, 0), (.62, .42, .5), 'hide', n=13)
    slab((0, 1.45, -.03), (1.02, .62, .66), 'fox', n=17)                                                    # chest
    slab((0, 1.3, .5), (.3, .3, .14), 'navy', n=9)                                                          # the heart sits in a dark hollow
    m.hull([(0, 1.62, .62), (.2, 1.34, .68), (0, 1.02, .6), (-.2, 1.34, .68), (0, 1.34, .82)], 'cyan', ao=False)
    for sx in (-1, 1):
        slab((sx * 1.12, 1.72, -.02), (.46, .4, .44), 'hide', n=12)                                         # shoulders
        slab((sx * 1.32, 1.12, .12), (.34, .52, .34), 'ice', n=10, rot=(0, 0, sx * .18))
        slab((sx * 1.42, .46, .3), (.46, .46, .46), 'hide', n=13)                                           # fists
        m.cap((sx * 1.12, 1.98, -.04), .42, .38, .16, drip=(.02, .1, .03, .07, .02), b=.1)
        m.tube([(sx * 1.2, 1.95, -.2), (sx * 1.42, 2.42, -.3)], [.16, 0], 'cyan', n=5, caps=(False, False))  # ice spikes
        m.tube([(sx * .62, 1.9, -.42), (sx * .74, 2.5, -.66)], [.18, 0], 'ice', n=5, caps=(False, False))
    slab((0, 2.12, .28), (.46, .36, .4), 'ice', n=13)                                                       # head low between the shoulders
    m.hull([(-.42, 2.34, .5), (.42, 2.34, .5), (.4, 2.18, .74), (-.4, 2.18, .74), (0, 2.13, .78), (0, 2.38, .6)], 'hided')   # brow
    for sx in (-1, 1):
        m.hull([(sx * .08, 2.13, .66), (sx * .3, 2.19, .62), (sx * .3, 2.05, .64), (sx * .1, 2.03, .68), (sx * .19, 2.1, .76)], 'glow', ao=False)
        m.hull([(sx * .13, 1.84, .6), (sx * .25, 1.84, .58), (sx * .19, 2.0, .7), (sx * .19, 1.84, .7)], 'white')   # tusks
    m.cap((0, 2.42, .24), .4, .34, .16, drip=(.02, .09, .03, .08, .02), b=.1)
    return m

def critter_penguin():
    m = Model(23, lod=.99)
    m.lathe([(.2, .05), (.34, .18), (.36, .36), (.27, .56), (.31, .72), (.27, .88), (.13, .98)], 'navy', n=10, sz=.88)
    m.paint(0, 'belly', lambda c, n: abs(math.atan2(n.x, n.z)) < .75 and (c.y < .56 or abs(math.atan2(n.x, n.z)) < .7) and c.y < .87)
    eyes(m, .1, .775, .282, .07, .085, yaw=.2)
    m.tube([(0, .71, .22), (0, .67, .43)], [.1, 0], 'orange', n=6, caps=(False, False))
    for sx in (-1, 1):
        m.tube([(sx * .28, .55, 0), (sx * .45, .4 if sx < 0 else .52, .02), (sx * .55, .26 if sx < 0 else .66, .06)], [.09, .13, 0], 'navy', n=5, flat=.5, caps=(False, False))
        m.disc((sx * .19, .665, .268), .045, .03, 'pink', n=6, yaw=sx * .6)
        m.hull([(sx * x, y, z) for x, y, z in ((.05, 0, .02), (.25, 0, .02), (.03, 0, .36), (.31, 0, .36), (.17, 0, .42), (.09, .1, .08), (.21, .1, .08), (.09, .06, .33), (.25, .06, .33))], 'orange')
    m.ring((0, .575, 0), .275, .235, .06, 'coral', n=10, m=4)
    m.tube([(.12, .54, .27), (.19, .33, .37)], [.075, .09], 'coral', n=4, flat=.45, caps=(False, True))
    m.lathe([(.305, 0), (.28, .1), (.12, .2)], 'mustard', at=(0, .855, 0), n=10, sz=.92)                     # bobble hat
    m.ball((0, 1.1, 0), .075, 'cream', n=6, m=3)
    return m

def critter_arcticfox():
    m = Model(24, lod=.99)
    m.tube([(0, .34, -.36), (0, .34, -.2), (0, .35, .08), (0, .4, .2)], [.13, .2, .19, .13], 'fox', n=7)
    m.paint(0, 'white', lambda c, n: c.z > .08)
    for x, z in ((-.12, .1), (.12, .1), (-.13, -.25), (.13, -.25)):
        m.tube([(x * .55, .37, z * .85), (x * 1.05, .1, z + .02), (x * 1.08, 0, z + .04)], [.085, .07, .085], ['fox', 'navy'], n=5, caps=(False, False))
    k = len(m.tris); h = Vector((0, .6, .24))                                                             # head: wide cheeks, flat brow
    m.loft([(-.17, .13, .12, .05, .02), (-.05, .29, .19, .11), (.07, .26, .19, .1), (.17, .15, .12, .05, -.02)], 'fox', at=h)
    m.paint(k, 'white', lambda c, n: c.y < h.y - .06)
    m.tube([h + Vector((0, -.06, .14)), h + Vector((0, -.085, .31))], [.125, .06], 'white', n=6)
    m.gem(h + Vector((0, -.055, .3)), (.05, .042, .05), 'black', ao=False)
    eyes(m, .125, h.y + .035, h.z + .205, .042, .058, yaw=.1)
    for sx in (-1, 1):
        a, b = h + Vector((sx * .16, .1, -.02)), h + Vector((sx * .25, .36, -.04))
        m.tube([a, a.lerp(b, .62)], [.115, .062], 'fox', n=4, caps=(False, False))
        m.spike(a.lerp(b, .62), b, .062, 'navy')
        m.poly([(sx * p, q) for p, q in ((-.045, 0), (.05, 0), (.055, .13))][::sx], 'pink', a + Vector((0, .02, .1)), ao=True)
    t = [(0, .38, -.34), (.05, .4, -.56), (.09, .62, -.72), (.08, .86, -.66), (.03, 1.0, -.5)]            # tail as big as the fox
    m.tube(t, [.07, .17, .2, .15, 0], ['fox', 'fox', 'fox', 'white'], n=7, caps=(False, False))
    m.ring((0, .43, .19), .15, .13, .055, 'coral', n=8, m=3, rot=(.55, 0, 0))
    m.disc((0, .365, .345), .05, .05, 'mustard', n=6)
    return m

def critter_polarcub():
    m = Model(25, lod=.99)
    m.lathe([(.24, 0), (.3, .12), (.27, .3), (.17, .5)], 'cub', at=(0, 0, -.06), n=10)                     # sitting pear body
    m.paint(0, 'belly', lambda c, n: n.z > .75 and c.y < .46)
    for sx in (-1, 1):
        m.tube([(sx * .17, .12, 0), (sx * .23, .11, .26)], [.12, .13], 'cub', n=7, caps=(False, True))     # legs out in front
        m.disc((sx * .235, .105, .28), .075, .08, 'coral', n=7, yaw=sx * .22)
        hand = (.42, .5, .12) if sx > 0 else (-.33, .22, .14)                                             # one paw waves
        m.tube([(sx * .17, .4, 0), hand], [.09, .085], 'cub', n=6, caps=(False, False))
        m.ball(hand, .1, 'cub', n=6, m=3)
    h = Vector((0, .69, .03))
    m.lathe([(.16, -.22), (.32, -.08), (.32, .08), (.2, .21)], 'cub', at=h, n=10, sz=.86)
    m.lathe([(.16, 0), (.14, .08), (.07, .12)], 'belly', at=h + Vector((0, -.07, .23)), n=8, sz=.78, rot=(math.pi / 2, 0, 0), caps=True)
    m.disc(h + Vector((0, -.03, .36)), .06, .042, 'dbrown', n=6)
    m.poly([(-.045, 0), (0, -.045), (.045, 0)], 'mouth', h + Vector((0, -.09, .358)))
    eyes(m, .15, h.y + .055, h.z + .272, .045, .06, yaw=.35)
    for sx in (-1, 1):
        m.lathe([(.115, -.04), (.115, .04)], 'cub', at=h + Vector((sx * .24, .2, -.03)), n=6, rot=(math.pi / 2, 0, 0))
        m.disc(h + Vector((sx * .24, .2, .025)), .065, .065, 'coral', n=6)
    m.ring((0, .475, -.02), .2, .17, .065, 'teal', n=9, m=3, rot=(.12, 0, 0))
    m.tube([(.12, .46, .17), (.15, .27, .28)], [.075, .09], 'teal', n=4, flat=.45, caps=(False, True))
    return m

def moose():
    m = Model(26, lod=.99)
    m.tube([(0, 1.16, -1.02), (0, 1.16, -.74), (0, 1.24, -.05), (0, 1.38, .32), (0, 1.62, .55), (0, 1.86, .66)], [.3, .5, .56, .5, .36, .27], ['brown', 'brown', 'brown', 'coral', 'brown'], n=8, caps=(True, False))   # one bean from rump to neck, scarf painted in
    for x, z in ((-.28, .22), (.28, .22), (-.28, -.72), (.28, -.72)):                                     # stumpy legs, pale socks
        m.tube([(x * .75, 1.1, z * .85), (x * 1.08, .5, z + .02), (x * 1.1, .16, z + .02)], [.23, .18, .165], ['brown', 'tan'], n=5, caps=(False, False))
        m.box((x * 1.1, .1, z + .05), (.32, .2, .36), 'dbrown', taper=(.76, .76))
    m.loft([(-.28, .2, .2, .08, .08), (-.05, .28, .32, .11, .02), (.26, .24, .27, .1, -.04)], 'brown', at=(0, 1.96, .74))
    m.loft([(-.2, .24, .2, .1), (-.02, .36, .29, .13), (.17, .28, .24, .11, -.04)], 'tan', at=(0, 1.78, 1.15), rot=(.12, 0, 0))   # great big nose
    m.poly([(-.15, 0), (0, -.07), (.15, 0)], 'mouth', (0, 1.68, 1.445), pitch=.3)
    for sx in (-1, 1):
        m.disc((sx * .13, 1.85, 1.43), .05, .06, 'dbrown', n=6, pitch=-.12)
    eyes(m, .125, 2.1, 1.04, .1, .125, yaw=.12, pitch=-.1, white=True)
    ant = [(0, 0), (.3, .08), (.62, .02), (.92, .22), (.8, .34), (.98, .62), (.74, .56), (.66, .86), (.48, .56), (.3, .66), (.24, .32), (0, .16)]
    for sx in (-1, 1):
        m.tube([(sx * .22, 2.12, .6), (sx * .5, 2.02, .54)], [.11, 0], 'brown', n=4, caps=(False, False))
        m.extrude([(sx * x, y) for x, y in ant], .14, 'antler', at=(sx * .12, 2.12, .66), rot=(0, sx * .25, 0))    # mitten antlers
    m.ball((0, 1.34, -1.06), .15, 'tan', n=5, m=3)
    return m

# ------------------------------------------------------------------------------------------------ vehicles
def wheel(m, x, y, z, r, w, hub='mustard', n=10):
    sx = 1 if x > 0 else -1
    m.lathe([(r, -w / 2), (r, w / 2)], 'black', at=(x, y, z), n=n, rot=(0, 0, math.pi / 2))
    hx = x + sx * w / 2
    m.tube([(hx, y, z), (hx + sx * .08, y, z)], [r * .5, 0], hub, n=6, caps=(False, False))

def train_loco():
    """footprint of public/models/train_loco.glb: 2.08 x 2.67 x 4.0, lamps at x +-0.5, y 0.9, front +z (runner glow balls sit there)"""
    m = Model(31)
    m.box((0, .62, -.05), (1.7, .34, 3.7), 'navy')
    m.lathe([(.68, -1.05), (.69, -.6), (.68, .9), (.56, 1.05)], 'coral', at=(0, 1.32, .72), n=12, rot=(math.pi / 2, 0, 0))
    m.lathe([(.72, -.09), (.72, .09)], 'mustard', at=(0, 1.32, 1.3), n=12, rot=(math.pi / 2, 0, 0), caps=False)
    m.lathe([(.38, 0), (.3, .08)], 'cream', at=(0, 1.32, 1.76), n=9, rot=(math.pi / 2, 0, 0))
    m.lathe([(.22, 1.9), (.19, 2.14), (.36, 2.56)], 'teal', at=(0, 0, 1.28), n=8)
    m.lathe([(.38, -.03), (.3, .1), (0, .15)], 'snow', at=(0, 2.57, 1.28), n=8)
    m.lathe([(.32, -.05), (.24, .2), (0, .3)], 'mustard', at=(0, 1.93, .36), n=8)
    m.box((0, 1.5, -1.1), (1.86, 1.5, 1.6), 'teal')                          # cab
    m.box((0, 2.3, -1.12), (2.08, .2, 1.84), 'red')
    m.cap((0, 2.4, -1.12), 1.05, .93, .27, drip=(.05, .16, .07, .13, .04))
    for sx in (-1, 1):
        m.plate((sx * .945, 1.78, -1.1), .9, .6, 'cream', side=sx)
        m.plate((sx * .965, 1.78, -1.1), .72, .44, 'pane', side=sx, ao=False)
        m.plate((sx * .44, 1.86, -.285), .46, .46, 'cream')
        m.plate((sx * .44, 1.86, -.265), .34, .34, 'pane', ao=False)
        m.lathe([(.21, 0), (.14, .12)], 'glow', at=(sx * .5, .9, 1.86), n=8, rot=(math.pi / 2, 0, 0), ao=False)   # lamps
        for z, r in ((-1.15, .52), (.95, .4)):
            wheel(m, sx * .9, r + .02, z, r, .26)
    m.hull([(-.9, .1, 1.72), (.9, .1, 1.72), (-.78, .66, 1.72), (.78, .66, 1.72), (-.3, .1, 2.0), (.3, .1, 2.0), (-.25, .4, 1.92), (.25, .4, 1.92)], 'mustard')
    return m

def snowplough():
    m = Model(32)
    m.box((0, .78, -.35), (1.7, .4, 3.3), 'navy')
    m.loft([(.98, .9, .68, .22), (1.4, .9, .68, .22), (1.75, .88, .66, .22), (2.38, .83, .6, .2)], 'mustard', at=(0, 0, .28))     # cab
    for x, y, z, c in ((.6, .3, .985, 'cream'), (.52, .23, 1.0, 'pane')):
        m.poly([(-x, -y), (x, -y), (x, y), (-x, y)], c, (0, 1.95, z - .035), pitch=-.12)
    for sx in (-1, 1):
        m.plate((sx * .905, 1.95, .28), .76, .5, 'pane', side=sx, ao=False)
        m.lathe([(.16, 0), (.1, .1)], 'glow', at=(sx * .55, 1.3, 1.44), n=8, rot=(math.pi / 2, 0, 0), ao=False)
    m.cap((0, 2.36, .26), .86, .63, .26, drip=(.03, .13, .05, .1, .03))
    m.lathe([(.17, 0), (.17, .08), (.13, .22), (0, .26)], 'orange', at=(0, 2.6, .26), n=8, ao=False)
    m.rbox((0, 1.25, -1.2), (1.9, .65, 1.55), 'teal', b=.12)                          # hopper with its own snow
    m.lathe([(.82, 0), (.55, .32), (0, .45)], 'snow', at=(0, 1.55, -1.2), n=9, sz=.82)
    m.rbox((0, 1.12, 1.18), (1.5, .72, .55), 'mustard', b=.16)
    # curved blade, angled, coral with cream teeth
    prof = [(2.2, .08), (1.86, .42), (1.86, .86), (2.08, 1.22)]
    ang = .2
    def bp(x, y, z): return (x, y + (x / 2.6) * .14 * (y > .9), z - x * ang)
    for i in range(len(prof) - 1):
        (z0, y0), (z1, y1) = prof[i], prof[i + 1]
        m.hull([bp(x, y, z - t) for x in (-1.35, 1.35) for y, z in ((y0, z0), (y1, z1)) for t in (0, .14)], 'coral' if i != 1 else 'cream')
    m.tube([bp(-1.36, 1.27, 2.06), bp(1.36, 1.27, 2.06)], [.09, .09], 'dgrey', n=6)
    for sx in (-1, 1):
        m.tube([(sx * .6, .8, 1.3), bp(sx * .7, .65, 1.8)], [.12, .12], 'dgrey', n=4, caps=(False, False))
        for z in (.55, -1.3):
            wheel(m, sx * .98, .56, z, .56, .4, n=10)
    return m

def gondola_cabin():
    m = Model(33)
    m.rbox((0, .22, 0), (1.7, .44, 1.7), 'dteal', b=.18, taper=(1.12, 1.12))
    m.rbox((0, .66, 0), (1.96, .58, 1.96), 'coral', b=.2)
    m.box((0, 1.28, 0), (1.72, .72, 1.72), 'pane', ao=False)
    for x in (-.86, .86):
        for z in (-.86, .86):
            m.rbox((x, 1.28, z), (.24, .74, .24), 'coral', b=.07, ao=False)
    for sx in (-1, 1):
        m.box((sx * .87, 1.28, 0), (.05, .72, .1), 'cream'); m.box((0, 1.28, sx * .87), (.1, .72, .05), 'cream')
    m.box((0, .97, 0), (2.0, .09, 2.0), 'cream')
    m.rbox((0, 1.74, 0), (2.04, .28, 2.04), 'mustard', b=.11)
    m.cap((0, 1.87, 0), 1.03, 1.03, .3, drip=(.05, .2, .08, .15, .04), b=.4)
    m.tube([(0, 2.05, 0), (0, 3.02, 0)], [.14, .11], 'dgrey', n=6, caps=(False, False))
    m.rbox((0, 3.08, 0), (.34, .26, .62), 'navy', b=.08)
    for z in (-.2, .2):
        m.lathe([(.12, -.06), (.12, .06)], 'mustard', at=(0, 3.17, z), n=8, rot=(0, 0, math.pi / 2))
    return m

def lift_chair():
    """a sofa on a hook: no bar thinner than 0.16 m, so it does not shimmer at a distance"""
    m = Model(34)
    m.rbox((0, .62, .02), (1.9, .24, .84), 'coral', b=.09)                            # bench cushions
    m.rbox((0, 1.22, -.46), (1.9, .74, .2), 'coral', b=.08, rot=(-.14, 0, 0))
    for x in (-.32, .32):
        m.poly([(-.05, -.37), (.05, -.37), (.05, .37), (-.05, .37)], 'mustard', (x, 1.225, -.345), pitch=-.14, ao=True)
        m.poly([(-.05, -.42), (.05, -.42), (.05, .42), (-.05, .42)], 'mustard', (x, .75, .02), pitch=-math.pi / 2, ao=True)
    m.cap((0, 1.6, -.51), .9, .15, .14, drip=(.03, .12, .05, .2, .04), b=.1)
    for sx in (-1, 1):
        m.tube([(sx * 1.0, .5, .4), (sx * 1.0, .5, -.42), (sx * 1.0, 1.5, -.56), (sx * .84, 2.0, -.36)], [.11, .11, .11, .11], 'dteal', n=6)
        m.tube([(sx * 1.0, 1.02, -.5), (sx * 1.0, 1.05, .4)], [.1, .1], 'mustard', n=6)     # armrest
        m.tube([(sx * .6, .56, .36), (sx * .6, .14, .68)], [.08, .08], 'dteal', n=5, caps=(False, False))
    m.tube([(-.9, .13, .7), (.9, .13, .7)], [.11, .11], 'mustard', n=6)
    m.tube([(-.88, 2.0, -.36), (.88, 2.0, -.36)], [.11, .11], 'dteal', n=6)
    m.tube([(0, 2.0, -.36), (0, 2.6, -.3), (0, 3.0, 0)], [.14, .13, .13], 'dgrey', n=6)
    m.rbox((0, 3.1, 0), (.36, .3, .66), 'navy', b=.1)
    return m

# key: (builder, kind, theme, ground contact AO, tri budget)
KIT = {
    'yeti': (yeti, 'hero', 'snow', True, 2500),
    'villager_baker': (villager_baker, 'villager', 'town', True, 350), 'villager_mail': (villager_mail, 'villager', 'town', True, 350),
    'villager_skier': (villager_skier, 'villager', 'alpine', True, 350), 'villager_grandma': (villager_grandma, 'villager', 'town', True, 350),
    'villager_firefighter': (villager_firefighter, 'villager', 'town', True, 350), 'villager_child': (villager_child, 'villager', 'town', True, 350),
    'prop_snowman': (prop_snowman, 'animal', 'snow', True, 450), 'critter_robot': (critter_robot, 'animal', 'snow', True, 450), 'golem': (golem, 'animal', 'ice', True, 700),
    'critter_penguin': (critter_penguin, 'animal', 'snow', True, 450), 'critter_arcticfox': (critter_arcticfox, 'animal', 'snow', True, 450),
    'critter_polarcub': (critter_polarcub, 'animal', 'snow', True, 450), 'moose': (moose, 'animal', 'forest', True, 450),
    'train_loco': (train_loco, 'vehicle', 'town', True, 500), 'snowplough': (snowplough, 'vehicle', 'town', True, 500),
    'gondola_cabin': (gondola_cabin, 'vehicle', 'alpine', False, 500), 'lift_chair': (lift_chair, 'vehicle', 'alpine', False, 500),
}

# heights of the public/models files these replace
FIT_H = {'prop_snowman': 2.84, 'critter_robot': 1.16, 'critter_penguin': 1.01, 'critter_arcticfox': .89, 'critter_polarcub': .92, 'train_loco': 2.67}

# ------------------------------------------------------------------------------------------------ baking
def to_bl(p):   # game (y up, +z front) -> blender (z up, -y front)
    return (p[0], -p[2], p[1])

def mesh_obj(name, tris, cols=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([to_bl(p) for t in tris for p in t], [], [(i, i + 1, i + 2) for i in range(0, len(tris) * 3, 3)])
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if cols is not None:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        a.data.foreach_set('color', np.c_[cols.reshape(-1, 3), np.ones(len(tris) * 3)].ravel())
    return ob

def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.seed = 7
    w = bpy.data.worlds.new('w'); sc.world = w
    return sc, w

def bake_ao(P, ground):
    """Cycles AO per face corner. Bake targets are the faces shrunk toward their centroid, so a corner buried in a neighbouring part
    samples the visible side of its face instead of going black."""
    sc, w = fresh()
    size = float(np.ptp(P.reshape(-1, 3), axis=0).max())
    w.light_settings.distance = .22 * size
    sc.cycles.samples = 48
    mesh_obj('occ', P)
    if ground:
        mesh_obj('gnd', np.array([[(-20, -.005, -20), (-20, -.005, 20), (20, -.005, 20)], [(-20, -.005, -20), (20, -.005, 20), (20, -.005, -20)]], float))
    cen = P.mean(1, keepdims=True)
    n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    T = P + (cen - P) * .22 + n[:, None] * .002
    t = mesh_obj('bake', T, np.ones((len(P), 3, 3)))
    t.visible_diffuse = t.visible_shadow = False
    m = bpy.data.materials.new('m'); m.use_nodes = True; t.data.materials.append(m)
    bpy.context.view_layer.objects.active = t; t.select_set(True)
    sc.render.bake.target = 'VERTEX_COLORS'
    bpy.ops.object.bake(type='AO')
    out = np.empty(len(P) * 12, np.float32); t.data.color_attributes['Col'].data.foreach_get('color', out)
    return out.reshape(-1, 3, 4)[:, :, 0].astype(float), n

def shade(m, ground):
    P = np.array(m.tris, float)
    ao, n = bake_ao(P, ground)
    ao[~np.array(m.flags)] = 1
    H = P[:, :, 1].max()
    y = np.clip(P[:, :, 1] / H, 0, 1)
    k = np.clip(ao / .92, 0, 1)[..., None]
    occ = np.array([.34, .37, .52]) * (1 - k) + k                        # shadows lean blue, open faces stay true
    grad = (.82 + .2 * y) * (1 + .06 * n[:, None, 1])                    # soft top light
    col = np.array(m.cols)[:, None, :] * occ * grad[..., None]
    col = np.round(np.clip(col, 0, 1) * 1023) / 1023
    return P, np.repeat(n[:, None], 3, 1), col

# ------------------------------------------------------------------------------------------------ GLB writing
def index(*arrs):
    flat = np.concatenate([a.reshape(len(a) if a.ndim == 2 else a.shape[0] * 3, -1) for a in arrs], 1).astype(np.float32)
    u, first, inv = np.unique(flat, axis=0, return_index=True, return_inverse=True)
    order = np.argsort(first); rank = np.empty_like(order); rank[order] = np.arange(len(order))
    return first[order], rank[inv.ravel()].astype(np.uint16)

class Bin:
    def __init__(s): s.buf = bytearray(); s.views = []; s.accs = []
    def view(s, data, target=None):
        while len(s.buf) % 4: s.buf.append(0)
        v = {'buffer': 0, 'byteOffset': len(s.buf), 'byteLength': len(data)}
        if target: v['target'] = target
        s.buf += data; s.views.append(v); return len(s.views) - 1
    def acc(s, a, ctype, kind, target=34962, minmax=False):
        d = {'bufferView': s.view(a.tobytes(), target), 'componentType': ctype, 'count': len(a), 'type': kind}
        if minmax: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
        s.accs.append(d); return len(s.accs) - 1

def write_glb(path, js, buf):
    js['buffers'] = [{'byteLength': len(buf)}]
    j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    buf = bytes(buf) + b'\0' * (-len(buf) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(buf), 0x004E4942) + buf)

def read_glb(path):
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]
    return json.loads(d[20:20+n]), d[28+n:]

def primitive(b, P, N, Col, extra=()):
    Pc, Nc, Cc = (a.reshape(-1, 3).astype(np.float32) for a in (P, N, Col))
    first, idx = index(Pc, Nc, Cc, *[e[1] for e in extra])
    at = {'POSITION': b.acc(Pc[first], 5126, 'VEC3', minmax=True), 'NORMAL': b.acc(Nc[first], 5126, 'VEC3'), 'COLOR_0': b.acc(Cc[first], 5126, 'VEC3')}
    for name, a, ctype in extra: at[name] = b.acc(a[first], ctype, 'VEC4')
    return {'attributes': at, 'indices': b.acc(idx, 5123, 'SCALAR', target=34963), 'material': 0, 'mode': 4}

def export_static(path, key, P, N, Col):
    b = Bin(); prim = primitive(b, P, N, Col)
    write_glb(path, {'asset': {'version': '2.0', 'generator': 'patpat cast.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': key, 'mesh': 0}],
                     'meshes': [{'name': key, 'primitives': [prim]}], 'materials': [{'name': key, 'pbrMetallicRoughness': {'metallicFactor': 0}}],
                     'accessors': b.accs, 'bufferViews': b.views}, b.buf)

def node_world(js):
    par = {c: i for i, nd in enumerate(js['nodes']) for c in nd.get('children', [])}
    def w(i): return np.array(js['nodes'][i].get('translation', [0, 0, 0]), float) + (w(par[i]) if i in par else 0)
    return w, par

def export_yeti(path, m, P, N, Col):
    """the original file with its mesh swapped: nodes and animation accessors are copied unchanged"""
    js, old = read_glb(YETI_SRC)
    skin = js['skins'][0]
    names = [js['nodes'][i]['name'] for i in skin['joints']]
    b = Bin()
    J = np.zeros((len(m.tris) * 3, 4), np.uint8); W = np.zeros((len(m.tris) * 3, 4), np.float32); W[:, 0] = 1
    J[:, 0] = np.repeat([names.index(n) for n in m.bones], 3)
    prim = primitive(b, P, N, Col, extra=(('JOINTS_0', J, 5121), ('WEIGHTS_0', W, 5126)))
    world, _ = node_world(js)
    ibm = np.array([np.eye(4) for _ in names], np.float32)
    for k, ni in enumerate(skin['joints']): ibm[k, 3, :3] = -world(ni)      # column-major: translation in the last row here
    skin['inverseBindMatrices'] = b.acc(ibm.reshape(len(names), 16), 5126, 'MAT4', target=None)
    moved = {}
    def keep(i):
        if i not in moved:
            a = dict(js['accessors'][i]); v = js['bufferViews'][a['bufferView']]
            o = v.get('byteOffset', 0)
            nv = b.view(old[o:o + v['byteLength']])
            if 'byteStride' in v: b.views[nv]['byteStride'] = v['byteStride']
            a['bufferView'] = nv; b.accs.append(a); moved[i] = len(b.accs) - 1
        return moved[i]
    for an in js['animations']:
        for s in an['samplers']: s['input'] = keep(s['input']); s['output'] = keep(s['output'])
    js['meshes'][0]['primitives'] = [prim]
    js['accessors'] = b.accs; js['bufferViews'] = b.views
    js.pop('extensionsUsed', None); js.pop('extensionsRequired', None)
    write_glb(path, js, b.buf)

# ------------------------------------------------------------------------------------------------ yeti pose preview (numpy skinning)
def posed(m, P, clip, t):
    js, buf = read_glb(YETI_SRC)
    CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5126: np.float32}
    def acc(i):
        a = js['accessors'][i]; v = js['bufferViews'][a['bufferView']]; t_ = CT[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        off = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or k * t_().itemsize
        r = np.array([np.frombuffer(buf, t_, k, off + q * st) for q in range(a['count'])], float)
        if a.get('normalized'): r /= {np.int8: 127, np.uint8: 255, np.int16: 32767, np.uint16: 65535}[t_]
        return r
    an = next(a for a in js['animations'] if a['name'] == clip)
    pose = {}
    for c in an['channels']:
        s = an['samplers'][c['sampler']]; T = acc(s['input'])[:, 0]; V = acc(s['output'])
        pose[(c['target']['node'], c['target']['path'])] = np.array([np.interp(t * T[-1], T, V[:, k]) for k in range(V.shape[1])])
    world, par = node_world(js)
    def mat(i):
        nd = js['nodes'][i]
        tr = pose.get((i, 'translation'), nd.get('translation', [0, 0, 0])); q = pose.get((i, 'rotation'), nd.get('rotation', [0, 0, 0, 1]))
        sc = pose.get((i, 'scale'), nd.get('scale', [1, 1, 1]))
        x, y, z, w = np.asarray(q) / np.linalg.norm(q)
        M = np.eye(4)
        M[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]) @ np.diag(sc)
        M[:3, 3] = tr
        return mat(par[i]) @ M if i in par else M
    by = {js['nodes'][i]['name']: mat(i) for i in js['skins'][0]['joints']}
    bw = {js['nodes'][i]['name']: world(i) for i in js['skins'][0]['joints']}
    out = P.copy()
    for k, bone in enumerate(m.bones):
        out[k] = (P[k] - bw[bone]) @ by[bone][:3, :3].T + by[bone][:3, 3]
    return out

# ------------------------------------------------------------------------------------------------ preview renders
def render(path, items, res, view=(.55, .38, 1), label=None, fill=1.12, samples=24):
    """items = [(P, Col, offset)]; orthographic 3/4 view on snow"""
    sc, w = fresh()
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.5, .66, .95, 1); bg.inputs[1].default_value = .75
    mat = bpy.data.materials.new('v'); mat.use_nodes = True; nt = mat.node_tree
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
    d = nt.nodes.new('ShaderNodeBsdfDiffuse'); nt.links.new(a.outputs[0], d.inputs[0])
    nt.links.new(d.outputs[0], nt.nodes['Material Output'].inputs[0])
    pts = []
    for i, (P, Col, off) in enumerate(items):
        Q = P + np.array(off)
        mesh_obj(f'm{i}', Q, Col).data.materials.append(mat); pts.append(Q.reshape(-1, 3))
    pts = np.concatenate(pts)
    g = mesh_obj('g', np.array([[(-60, -.01, -60), (-60, -.01, 60), (60, -.01, 60)], [(-60, -.01, -60), (60, -.01, 60), (60, -.01, -60)]], float), np.tile(lin('E6EEF8'), (2, 3, 1)))
    g.data.materials.append(mat)
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 2.6; sun.color = (1, .93, .82); sun.angle = .1
    so = bpy.data.objects.new('s', sun); sc.collection.objects.link(so)
    so.rotation_euler = Vector(to_bl((-.35, -.8, -.5))).to_track_quat('-Z', 'Y').to_euler()
    dv = Vector(to_bl(view)).normalized()
    q = (-dv).to_track_quat('-Z', 'Y')
    right, up = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0))
    bp = [Vector(to_bl(p)) for p in pts]
    xs = [p.dot(right) for p in bp]; ys = [p.dot(up) for p in bp]
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    asp = res[0] / res[1]
    scale = max(max(xs) - min(xs), (max(ys) - min(ys)) * asp) * fill
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = scale; cam.sensor_fit = 'HORIZONTAL'
    c = bpy.data.objects.new('c', cam); sc.collection.objects.link(c); sc.camera = c
    centre = right * cx + up * (cy - (scale / asp * .035 if label else 0))
    c.location = centre + dv * 60; c.rotation_euler = q.to_euler()
    if label:
        tx = bpy.data.curves.new('t', 'FONT'); tx.body = label; tx.align_x = 'CENTER'; tx.size = scale * .052
        t = bpy.data.objects.new('t', tx); sc.collection.objects.link(t)
        t.location = centre - up * (scale / asp * .455) + dv * 30; t.rotation_euler = q.to_euler()
        tm = bpy.data.materials.new('t'); tm.use_nodes = True
        e = tm.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (.015, .02, .05, 1)
        tm.node_tree.links.new(e.outputs[0], tm.node_tree.nodes['Material Output'].inputs[0]); tx.materials.append(tm)
    sc.cycles.samples = samples; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

def sheet(path, tiles, cols):
    fresh()
    imgs = []
    for f in tiles:
        im = bpy.data.images.load(f); w, h = im.size
        a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); imgs.append(a.reshape(h, w, 4))
    h, w = imgs[0].shape[:2]; rows = math.ceil(len(imgs) / cols)
    out = np.ones((rows * h, cols * w, 4), np.float32)
    for i, a in enumerate(imgs):
        r, c = divmod(i, cols); y = (rows - 1 - r) * h
        out[y:y+h, c*w:(c+1)*w] = a
    im = bpy.data.images.new('s', cols * w, rows * h, alpha=True); im.pixels.foreach_set(out.ravel())
    im.filepath_raw = path; im.file_format = 'PNG'; im.save()

# ------------------------------------------------------------------------------------------------ main
def main():
    argv = sys.argv[1:]
    prev = argv[0] if argv else None
    only = argv[1].split(',') if len(argv) > 1 else list(KIT)
    os.makedirs(OUT, exist_ok=True)
    man_path = os.path.join(OUT, 'kit.json')
    man = {e['key']: e for e in json.load(open(man_path))} if os.path.exists(man_path) else {}
    tiles, done = [], {}
    for key in only:
        fn, kind, theme, ground, budget = KIT[key]
        m = fn()
        if key != 'yeti':   # origin: bottom centre
            lo = min(v[1] for t in m.tris for v in t); m.tris = [[(x, y - lo, z) for x, y, z in t] for t in m.tris]
        if key in FIT_H:
            f = FIT_H[key] / max(v[1] for t in m.tris for v in t)
            m.tris = [[tuple(c * f for c in v) for v in t] for t in m.tris]
        P, N, Col = shade(m, ground)
        if key == 'yeti': Col = Col / YETI_TINT
        assert len(m.tris) <= budget, f'{key}: {len(m.tris)} tris > {budget}'
        assert abs(P[:, :, 1].min()) < .005 and all(np.isfinite(a).all() for a in (P, N, Col)) and 0 <= Col.min() <= Col.max() <= 1, f'{key}: origin, NaN or colour range'
        path = os.path.join(OUT, key + '.glb')
        if key == 'yeti':
            export_yeti(path, m, P, N, Col)
            rest = posed(m, P, 'run', 0)
            assert np.isfinite(rest).all()
        else:
            export_static(path, key, P, N, Col)
        V = P.reshape(-1, 3)
        man[key] = dict(key=key, height_m=round(float(V[:, 1].max()), 2), radius_m=round(float(np.hypot(V[:, 0], V[:, 2]).max()), 2), tris=len(m.tris), kind=kind, theme=theme)
        print(key, man[key]['tris'], np.round(V.min(0), 2), np.round(V.max(0), 2))
        if prev:
            vc = Col * YETI_TINT if key == 'yeti' else Col
            done[key] = (m, P, vc)
    json.dump([man[k] for k in KIT if k in man and k != 'yeti'], open(man_path, 'w'), indent=1)   # (the yeti ships as public/models/yeti.glb, not in the pack)
    if not prev: return
    os.makedirs(prev, exist_ok=True)
    for key, (m, P, vc) in done.items():
        f = os.path.join(prev, f'tile_{key}.png')
        render(f, [(P, vc, (0, 0, 0))], (400, 400), samples=12, label=f"{key}  {man[key]['tris']} tris  {man[key]['height_m']}m", fill=1.25)
        tiles.append(f)
    if len(only) == len(KIT):
        sheet(os.path.join(prev, 'sheet.png'), tiles, 6)
    for key, (m, P, vc) in done.items():   # how a phone shows it: about 60 px tall
        render(os.path.join(prev, f'px60_{key}.png'), [(P, vc, (0, 0, 0))], (76, 76), samples=32)
    if len(only) == len(KIT): sheet(os.path.join(prev, 'px60.png'), [os.path.join(prev, f'px60_{k}.png') for k in KIT], 9)
    if 'yeti' in done:
        m, P, vc = done['yeti']
        render(os.path.join(prev, 'hero_yeti.png'), [(P, vc, (0, 0, 0))], (1000, 1000), view=(.4, .22, 1), samples=32)
        render(os.path.join(prev, 'hero_yeti_back.png'), [(P, vc, (0, 0, 0))], (700, 700), view=(-.55, .45, -1))
        poses = [posed(m, P, 'run', t) for t in (0, .25, .5)] + [posed(m, P, 'roar', t) for t in (.3, .6)]
        render(os.path.join(prev, 'yeti_anim.png'), [(q, vc, (i * 5.0, 0, -i * .2)) for i, q in enumerate(poses)], (2000, 500), view=(.45, .2, 1), fill=1.05, samples=16)
    heroes = [k for k in ('train_loco', 'snowplough', 'gondola_cabin', 'moose') if k in done]
    if len(heroes) == 4:
        render(os.path.join(prev, 'hero_vehicles.png'), [(done[k][1], done[k][2], o) for k, o in zip(heroes, [(-5.6, 0, 0), (-1.4, 0, 0), (2.6, 0, 0), (5.8, 0, 0)])], (1600, 700), view=(.6, .35, 1), fill=1.08)
    v = [k for k in KIT if k.startswith('villager') and k in done]
    if len(v) == 6:
        render(os.path.join(prev, 'hero_villagers.png'), [(done[k][1], done[k][2], (i * 1.7 - 4.2, 0, 0)) for i, k in enumerate(v)], (1600, 600), view=(.5, .25, 1), fill=1.06)

if __name__ == '__main__':
    main()
