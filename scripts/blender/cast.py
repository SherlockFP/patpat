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
    coral='F2644B', red='D8403C', mustard='F5B426', teal='1FA29C', dteal='14706F', cream='FBE6BE', blue='3D7FD6', navy='2C4478',
    purple='8A62C8', pink='F27FA4', green='3C9E62', brown='9A5B33', dbrown='62391F', tan='D39A5C', antler='E9C486',
    snow='F4F9FF', ice='BCDCF5', fur='F6E5C4', furd='D9C29C', belly='FFF4D8', hide='4F5F86', hided='333D5C', mouth='8E2F3C',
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
        col = np.asarray(C[col] if isinstance(col, str) else col) * s.rng.uniform(.955, 1.045)
        for f in bm.faces:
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
            fs = faces[b * per:(b + 1) * per]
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

    def cap(s, at, rx, rz, h, col='snow', n=8, drips=(), rot=None):
        """thick snow cap with soft drips hanging from the rim"""
        s.lathe([(.93, -h * .25), (1.04, h * .15), (.82, h * .75), (0, h)], col, at=at, n=n, sx=rx, sz=rz, rot=rot)
        for a, l in drips:
            p = Vector((math.sin(a) * rx * .96, 0, math.cos(a) * rz * .96))
            if rot: p = Euler(rot).to_matrix() @ p
            p += Vector(at)
            s.tube([p, p - Vector((0, l, 0))], [h * .42, h * .2], col, n=5, caps=(False, True))

# ------------------------------------------------------------------------------------------------ yeti
def yeti():
    m = Model(3, lod=1); B = lambda n: setattr(m, 'bone', n)
    B('hips')
    m.ball((0, 1.03, -.05), (.82, .55, .66), 'furd', n=9, m=4)
    m.spike((0, 1.05, -.6), (0, .72, -1.08), .24, 'fur', n=5)
    B('chest')
    m.lathe([(0, .98), (.74, 1.12), (.95, 1.45), (1.18, 1.95), (1.08, 2.36), (.66, 2.62), (0, 2.7)], 'fur', at=(0, 0, -.08), n=11, sz=.72)
    m.ball((0, 1.52, .42), (.66, .56, .28), 'belly', n=10, m=5)
    for x, y, z, tx, ty, tz, r in [(-.55, 2.45, -.45, -.85, 2.85, -.78, .27), (0, 2.5, -.58, 0, 2.96, -.95, .32), (.55, 2.45, -.45, .85, 2.85, -.78, .27),
                                   (-.8, 2.0, -.6, -1.2, 2.02, -1.0, .27), (0, 2.02, -.72, 0, 1.98, -1.22, .31), (.8, 2.0, -.6, 1.2, 2.02, -1.0, .27),
                                   (-.45, 1.55, -.64, -.66, 1.3, -1.06, .24), (.45, 1.55, -.64, .66, 1.3, -1.06, .24)]:
        m.spike((x, y, z), (tx, ty, tz), r, 'fur', n=5)
    for x in (-.34, 0, .34):   # chest ruff under the scarf
        m.spike((x, 1.72, .62), (x * 1.3, 1.32, .84), .17, 'belly')
    # scarf: a fat coral loop sagging to the front, one mustard-striped tail flying back over the shoulder
    m.ring((0, 2.0, .26), .72, .6, .17, 'coral', n=12, m=5, rot=(.42, 0, 0))
    tail = [(-.45, 1.78, .76), (-.98, 2.14, .52), (-.92, 2.42, -.2), (-.82, 2.14, -.98), (-.7, 1.66, -1.3)]
    for i, col in enumerate(['coral', 'mustard', 'coral', 'mustard']):
        m.tube(tail[i:i+2], [.23, .24], col, n=6, flat=.4)
    for dx in (-.14, 0, .14):
        m.spike((-.7 + dx, 1.68, -1.3), (-.66 + dx * 1.3, 1.45, -1.4), .08, 'cream')
    B('head')
    m.ball((0, 2.43, .42), (.68, .58, .58), 'fur', n=11, m=5)
    for x, y, tx, ty in [(-.2, 2.9, -.3, 3.18), (.04, 2.94, .1, 3.3), (.27, 2.88, .38, 3.1)]:   # quiff
        m.spike((x, y, .55), (tx, ty, .78), .16, 'fur', n=5)
    for sx in (-1, 1):
        m.spike((sx * .52, 2.2, .55), (sx * 1.02, 1.98, .55), .23, 'fur', n=5)     # cheek tufts
        m.spike((sx * .56, 2.45, .45), (sx * 1.0, 2.42, .28), .18, 'fur', n=5)
        # curled horns: thick, ringed
        h = [(sx * .42, 2.75, .48), (sx * .82, 2.9, .46), (sx * 1.06, 3.17, .5), (sx * .99, 3.42, .66), (sx * .76, 3.47, .84)]
        m.tube(h, [.21, .18, .14, .09, 0], ['tan', 'antler', 'tan', 'antler'], n=7)
    m.ball((0, 2.29, .9), (.53, .39, .22), 'hide', n=10, m=4)                      # face mask
    for sx in (-1, 1):
        m.ball((sx * .22, 2.44, 1.085), (.155, .155, .08), 'white', n=8, m=4)
        m.ball((sx * .19, 2.425, 1.155), (.072, .085, .04), 'black', n=6, m=3, ao=False)
        m.gem((sx * .215, 2.458, 1.19), .025, 'white', ao=False)
        # one heavy brow each, tilted into a cheeky scowl
        m.tube([(sx * .06, 2.55, 1.1), (sx * .27, 2.67, 1.1), (sx * .53, 2.66, .93)], [.07, .11, .05], 'belly', n=6)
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
    for name, sx in (('armL', 1), ('armR', -1)):
        B(name)
        m.ball((sx * 1.12, 2.02, -.02), (.52, .47, .5), 'fur', n=10, m=5)
        for dz, ty in ((-.25, 2.52), (.12, 2.58)):
            m.spike((sx * 1.18, 2.25, dz), (sx * 1.66, ty, dz - .12), .25, 'fur', n=5)
        m.tube([(sx * 1.14, 2.05, 0), (sx * 1.56, 1.45, -.02), (sx * 1.66, .98, .12), (sx * 1.7, .55, .25)], [.38, .33, .46, .36], 'fur', n=9)
        for a in (-2.3, -.9, .5, 1.9):                                             # fur cuff
            d = Vector((math.cos(a) * sx, 0, math.sin(a)))
            p = Vector((sx * 1.66, .98, .12))
            m.spike(p + d * .26, p + d * .6 + Vector((0, -.42, 0)), .19, 'fur')
        m.rbox((sx * 1.72, .34, .3), (.78, .5, .72), 'hide', b=.17)                # ham fist
        for i, dx in enumerate((-.25, 0, .25)):
            m.rbox((sx * 1.72 + dx, .23, .7), (.23, .4, .3), 'hide', b=.08)
            m.spike((sx * 1.72 + dx, .15, .82), (sx * 1.72 + dx, .02, .95), .065, 'cream')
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
def person(seed, coat, pants, boots='dbrown', skin='skin', mitt=None, lean=.14, arms=None, legs=True, mouth=True):
    """running pose, 1.7 m: big head, short body. arms = {side: (elbow, hand)} overrides the swing"""
    m = Model(seed, lod=.65); mitt = mitt or coat
    if legs:
        for sx, knee, foot, tilt in ((1, (.17, .47, .3), (.18, .17, .4), -.15), (-1, (-.17, .42, -.14), (-.18, .31, -.46), .95)):
            m.tube([(sx * .13, .72, 0), knee, foot], [.14, .115, .1], pants, n=5, caps=(False, False))
            m.box((foot[0], foot[1] - .05, foot[2] + .05), (.22, .18, .34), boots, rot=(tilt, 0, 0), taper=(.75, .7))
    m.lathe([(.2, .62), (.31, .74), (.27, 1.07), (.14, 1.17)], coat, at=(0, 0, .02), n=8, sz=.82, rot=(lean * .55, 0, 0))
    hz = lean + .04
    pose = arms or {1: ((.42, .93, -.16), (.45, .86, -.4)), -1: ((-.43, .93, .2), (-.39, 1.12, .46))}
    for sx, (el, hand) in pose.items():
        m.tube([(sx * .22, 1.06, hz * .7), el, hand], [.11, .09, .08], coat, n=5, caps=(True, False))
        m.hull([Vector(hand) + Vector(d) * .11 for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))], mitt)
    head = Vector((0, 1.4, hz))
    m.ball(head, (.27, .26, .25), skin, n=10, m=6)
    for sx in (-1, 1):
        m.gem(head + Vector((sx * .1, .02, .235)), (.033, .045, .03), 'black', ao=False)
    m.gem(head + Vector((0, -.04, .255)), (.05, .04, .06), skin)
    if mouth:
        m.gem(head + Vector((0, -.11, .23)), (.085, .024, .03), 'mouth', ao=False)
    return m, head

def villager_baker():
    m, h = person(11, 'white', 'navy', arms={1: ((.45, .92, .06), (.44, .98, .38)), -1: ((-.42, .93, -.14), (-.46, .9, -.38))})
    m.rbox((0, .84, .27), (.34, .42, .07), 'coral', b=.025, rot=(.08, 0, 0))                          # apron
    m.lathe([(.22, 0), (.2, .14), (.3, .22), (.27, .38), (0, .44)], 'white', at=tuple(h + Vector((0, .17, -.02))), n=8, rot=(-.12, 0, 0))
    for sx in (-1, 1):
        m.tube([h + Vector((0, -.08, .26)), h + Vector((sx * .1, -.1, .25)), h + Vector((sx * .18, -.05, .2))], [.04, .045, 0], 'dbrown', n=4)
    a, b = Vector((.56, .82, .12)), Vector((.33, 1.3, .66))                                            # baguette
    m.tube([a, a.lerp(b, .15), a.lerp(b, .85), b], [.03, .09, .09, .03], 'bread', n=6)
    for t in (.33, .55, .76):
        p = a.lerp(b, t)
        m.box(tuple(p + Vector((.0, .04, .06))), (.13, .035, .05), 'cream', rot=(.3, 0, -.5))
    return m

def villager_mail():
    m, h = person(12, 'blue', 'navy', arms={1: ((.46, 1.1, .02), (.44, 1.4, .2)), -1: ((-.43, .92, -.1), (-.45, .8, -.3))})
    m.lathe([(.27, 0), (.3, .12), (.24, .2), (0, .22)], 'navy', at=tuple(h + Vector((0, .12, -.01))), n=8)
    m.rbox(tuple(h + Vector((0, .14, .24))), (.32, .05, .2), 'navy', b=.02, rot=(.25, 0, 0))
    m.ring(tuple(h + Vector((0, .15, -.01))), .28, .28, .025, 'mustard', n=8, m=4)
    m.rbox((-.36, .78, -.05), (.2, .3, .4), 'brown', b=.05, rot=(0, 0, -.12))                          # satchel
    m.box((-.47, .84, -.05), (.03, .12, .36), 'tan', rot=(0, 0, -.12))
    m.tube([(-.34, .9, .1), (-.02, 1.0, .33), (.24, 1.14, .12)], [.035, .035, .035], 'brown', n=4, caps=(False, False))
    m.box((.47, 1.54, .22), (.34, .23, .04), 'cream', rot=(0, -.2, -.25))                             # the letter, held high
    m.gem((.47, 1.54, .25), (.05, .05, .03), 'red')
    return m

def villager_skier():
    m, h = person(13, 'teal', 'coral', boots='navy', mitt='navy', arms={1: ((.45, 1.0, .16), (.34, 1.14, .36)), -1: ((-.42, .92, -.14), (-.48, .86, -.38))})
    m.lathe([(.29, 0), (.28, .14), (.18, .23), (0, .25)], 'mustard', at=tuple(h + Vector((0, .05, -.015))), n=10)
    m.rbox(tuple(h + Vector((0, .11, .235))), (.4, .14, .1), 'navy', b=.04)
    for sx in (-1, 1):
        m.box(tuple(h + Vector((sx * .085, .11, .29))), (.13, .085, .02), 'cyan', ao=False)
    m.lathe([(.2, -.05), (.15, .07)], 'cream', at=(0, 1.15, .1), n=10, caps=False)
    m.box((0, .9, .29), (.3, .07, .04), 'cream', rot=(.08, 0, 0))
    for dx, col in ((.0, 'red'), (.14, 'mustard')):                                                    # skis over the shoulder
        a, b = Vector((.3 + dx, .88, .92)), Vector((.4 + dx, 1.36, -.85))
        d = b - a
        ang = math.atan2(d.y, -d.z)
        m.box(tuple(a.lerp(b, .5)), (.11, .055, d.length), col, rot=(ang, 0, 0))
        m.box(tuple(b + Vector((0, .09, -.04))), (.11, .055, .2), col, rot=(ang + .7, 0, 0))
    return m

def villager_grandma():
    m, h = person(14, 'purple', 'purple', boots='navy', arms={1: ((.45, 1.14, .06), (.46, 1.46, .2)), -1: ((-.4, .9, .12), (-.3, .86, .4))}, mouth=False)
    m.lathe([(.43, .42), (.36, .6), (.24, .88)], 'purple', n=10, rot=(-.08, 0, 0))                      # skirt
    m.lathe([(.34, 0), (.27, .11), (.17, .17)], 'teal', at=(0, .97, .09), n=8, sz=.85)                  # shawl
    m.lathe([(.27, -.04), (.27, .14), (0, .27)], 'grey', at=tuple(h + Vector((0, .04, -.06))), n=10)
    m.lathe([(0, -.11), (.14, .0), (0, .12)], 'grey', at=tuple(h + Vector((0, .33, -.12))), n=8)
    for sx in (-1, 1):
        m.lathe([(.085, 0), (.062, .025)], 'mustard', at=tuple(h + Vector((sx * .105, .015, .235))), n=10, rot=(math.pi / 2, 0, 0), caps=False)
    m.gem(h + Vector((0, -.13, .22)), (.05, .045, .03), 'mouth', ao=False)                             # "hey!"
    a, b = Vector((.5, 1.4, .08)), Vector((.4, 1.62, .5))                                              # raised rolling pin
    m.tube([a, b], [.035, .035], 'dbrown', n=5)
    m.tube([a.lerp(b, .2), a.lerp(b, .8)], [.095, .095], 'tan', n=8)
    return m

def villager_firefighter():
    m, h = person(15, 'mustard', 'navy', boots='black', mitt='dbrown', arms={1: ((.44, .9, .04), (.43, .9, .34)), -1: ((-.42, .93, -.16), (-.47, .9, -.38))})
    for y, r in ((.84, .325),):
        m.lathe([(r, 0), (r, .07)], 'cream', at=(0, y, .02 + (y - .72) * .06), n=8, sz=.82, caps=False)
    m.lathe([(.29, 0), (.27, .15), (.17, .26), (0, .29)], 'red', at=tuple(h + Vector((0, .09, -.02))), n=10)
    m.lathe([(.38, 0), (.3, .06)], 'red', at=tuple(h + Vector((0, .09, -.05))), n=10, sz=1.1)
    m.rbox(tuple(h + Vector((0, .24, .23))), (.14, .14, .06), 'mustard', b=.03)
    for x in (.47, .71):                                                                               # ladder under the arm
        m.box((x, .98, -.02), (.05, .07, 1.5), 'red', rot=(-.1, 0, 0))
    for i in range(4):
        z = -.55 + i * .37
        m.box((.59, .98 + z * .1, z - .02), (.22, .045, .07), 'cream')
    return m

def villager_child():
    m, h = person(16, 'coral', 'teal', boots='navy', mitt='mustard', arms={1: ((.42, .98, .24), (.34, 1.16, .46)), -1: ((-.38, .88, -.14), (-.34, .72, -.34))})
    m.lathe([(.3, 0), (.28, .14), (.16, .25), (0, .27)], 'teal', at=tuple(h + Vector((0, .08, -.02))), n=10)
    m.lathe([(.31, 0), (.31, .09)], 'cream', at=tuple(h + Vector((0, .06, -.02))), n=10)
    m.hull([h + Vector((0, .42, -.02)) + Vector(d) * .125 for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))], 'cream')
    m.lathe([(.22, -.05), (.16, .08)], 'mustard', at=(0, 1.14, .1), n=9, caps=False)
    m.tube([(.08, 1.17, -.08), (.24, 1.27, -.55)], [.07, .09], 'mustard', n=4, flat=.4)
    n = len(m.tris)
    for x in (-.27, .27):                                                                             # sled dragged behind on a rope
        m.tube([(x, .04, -1.62), (x, .04, -.86), (x, .2, -.7)], [.04, .04, .035], 'mustard', n=4)
        m.plate((x, .12, -1.22), .5, .14, 'brown', side=1 if x > 0 else -1)
    for i in range(3):
        m.box((0, .22, -1.5 + i * .27), (.68, .07, .21), 'red')
    m.tube([(-.34, .72, -.36), (0, .24, -.83)], [.022, .022], 'cream', n=4, caps=(False, False))
    k = .8                                                                                             # a child: 0.8 scale of the runner...
    m.tris = [[tuple(c * k for c in p) for p in t] for t in m.tris[:n]] + [[tuple(c * k for c in p) for p in t] for t in m.tris[n:]]
    return m

# ------------------------------------------------------------------------------------------------ animals
def prop_snowman():
    m = Model(21)
    m.ball((0, .62, 0), (.64, .64, .6), 'snow', n=10, m=5)
    m.ball((0, 1.45, 0), (.47, .45, .44), 'snow', n=10, m=5)
    m.ball((0, 2.07, .02), (.39, .37, .37), 'snow', n=10, m=5)
    m.ring((0, 1.79, .01), .3, .29, .1, 'coral', n=10, m=4)
    m.tube([(.16, 1.8, .33), (.27, 1.55, .5), (.3, 1.22, .5)], [.11, .12, .12], 'coral', n=4, flat=.45)
    m.box((.3, 1.3, .515), (.2, .07, .06), 'mustard')
    m.tube([(0, 2.04, .36), (.02, 2.02, .6), (.05, 1.96, .82)], [.085, .055, 0], 'orange', n=6)
    for sx in (-1, 1):
        m.gem((sx * .13, 2.18, .355), (.05, .065, .045), 'black', ao=False)
    for i in range(4):
        a = -.375 + i * .25
        m.gem((math.sin(a) * .2, 1.93 - math.cos(a) * .06 + .02, .335 - abs(a) * .05), .03, 'black', ao=False)
    for y in (1.55, 1.32):
        m.gem((0, y, .45), .06, 'navy')
    m.lathe([(.42, 0), (.42, .08), (.27, .09), (.3, .52), (0, .54)], 'navy', at=(.04, 2.32, 0), n=10, rot=(0, 0, -.14))
    m.lathe([(.29, 0), (.3, .12)], 'mustard', at=(.055, 2.42, 0), n=10, rot=(0, 0, -.14), caps=False)
    m.cap((.11, 2.86, 0), .25, .25, .11)
    for sx, hand in ((1, (.82, 1.9, .06)), (-1, (-.8, 1.3, .14))):
        m.tube([(sx * .4, 1.52, 0), (sx * .65, 1.66 if sx > 0 else 1.42, .04), hand], [.06, .05, .045], 'dbrown', n=4)
        m.ball(hand, (.14, .16, .13), 'teal', n=6, m=4)
    return m

def critter_robot():
    m = Model(22)
    for sx in (-1, 1):
        m.rbox((sx * .14, .09, .03), (.2, .18, .28), 'dgrey', b=.06)
    m.lathe([(.2, .17), (.27, .28), (.25, .52), (.17, .58)], 'teal', n=8)
    m.rbox((0, .41, .24), (.24, .17, .06), 'cream', b=.02)
    m.gem((-.05, .41, .28), .032, 'coral', ao=False); m.gem((.05, .41, .28), .032, 'mustard', ao=False)
    m.rbox((0, .78, 0), (.6, .4, .42), 'ice', b=.11)
    m.rbox((0, .77, .2), (.44, .2, .08), 'navy', b=.03)
    for sx in (-1, 1):
        m.gem((sx * .1, .77, .245), (.062, .062, .02), 'cyan', ao=False)
        m.ball((sx * .32, .77, 0), (.07, .1, .1), 'coral', n=8, m=3)
        m.tube([(sx * .24, .5, 0), (sx * .35, .42, .05)], [.065, .055], 'dgrey', n=5)
        m.ball((sx * .38, .34, .07), .11, 'snow', n=7, m=4)
    m.cap((0, .985, 0), .29, .22, .1, drips=((-.55, .1), (.75, .07), (2.6, .09)))
    m.tube([(.07, 1.05, 0), (.1, 1.17, 0)], [.025, .025], 'dgrey', n=4)
    m.ball((.105, 1.19, 0), .06, 'mustard', n=6, m=4, ao=False)
    return m

def critter_penguin():
    m = Model(23)
    m.lathe([(0, .04), (.23, .09), (.31, .28), (.3, .52), (.22, .63), (.26, .76), (.22, .9), (.12, .97), (0, .99)], 'navy', n=10, sz=.82)
    m.ball((0, .37, .1), (.23, .29, .18), 'belly', n=10, m=5)
    for sx in (-1, 1):
        m.ball((sx * .09, .76, .165), (.11, .115, .06), 'belly', n=8, m=4)
        m.gem((sx * .085, .775, .23), (.038, .05, .025), 'black', ao=False)
        m.tube([(sx * .27, .57, 0), (sx * .37, .42, .02), (sx * .42, .25, .06)], [.09, .09, 0], 'navy', n=6, flat=.45)
        m.rbox((sx * .12, .045, .13), (.18, .09, .26), 'orange', b=.035, rot=(0, sx * .25, 0))
    m.tube([(0, .71, .2), (0, .69, .33)], [.075, 0], 'orange', n=6)
    m.ring((0, .61, 0), .24, .2, .045, 'coral', n=10, m=4)
    m.tube([(.11, .6, .21), (.2, .46, .3)], [.06, .065], 'coral', n=4, flat=.45)
    m.lathe([(.2, 0), (.17, .08), (0, .13)], 'mustard', at=(0, .93, 0), n=8)
    m.ball((0, 1.07, 0), .055, 'cream', n=6, m=3)
    return m

def critter_arcticfox():
    m = Model(24)
    m.ball((0, .36, -.08), (.2, .19, .32), 'fox', n=8, m=5)
    for x, z in ((-.12, .14), (.12, .14), (-.13, -.28), (.13, -.28)):
        m.tube([(x, .32, z), (x * 1.05, .05, z + .02)], [.075, .055], 'fox', n=5)
        m.ball((x * 1.05, .045, z + .05), (.07, .045, .085), 'navy', n=6, m=3)
    m.ball((0, .39, .13), (.15, .17, .14), 'white', n=8, m=4)
    m.ball((0, .6, .23), (.2, .17, .17), 'fox', n=8, m=5)
    m.tube([(0, .56, .34), (0, .545, .48)], [.095, .03], 'white', n=6)
    m.gem((0, .56, .49), .038, 'black', ao=False)
    for sx in (-1, 1):
        m.gem((sx * .085, .63, .385), (.028, .04, .025), 'black', ao=False)
        m.spike((sx * .15, .59, .27), (sx * .3, .52, .24), .07, 'white')
        a, b = Vector((sx * .12, .71, .2)), Vector((sx * .2, .92, .17))
        m.tube([a, a.lerp(b, .6)], [.09, .045], 'fox', n=4, caps=(False, False))
        m.spike(a.lerp(b, .6), b, .045, 'navy')
        m.spike(a + Vector((0, .02, .045)), a.lerp(b, .6) + Vector((0, 0, .03)), .045, 'pink')
    m.tube([(0, .4, -.34), (0, .52, -.5), (0, .68, -.6)], [.09, .17, .16], 'fox', n=8, caps=(False, False))
    m.tube([(0, .68, -.6), (0, .86, -.66)], [.16, 0], 'white', n=8, caps=(False, False))
    m.ring((0, .48, .17), .13, .12, .04, 'coral', n=8, m=4, rot=(.55, 0, 0))
    m.gem((0, .41, .3), .045, 'mustard')
    return m

def critter_polarcub():
    m = Model(25)
    m.lathe([(0, 0), (.24, .06), (.27, .22), (.19, .44), (0, .52)], 'cub', at=(0, 0, -.06), n=11)   # sitting pear body
    m.ball((0, .24, .12), (.17, .19, .11), 'belly', n=9, m=5)
    for sx in (-1, 1):
        m.tube([(sx * .17, .12, -.05), (sx * .2, .085, .24)], [.11, .09], 'cub', n=8)                # legs out in front
        m.gem((sx * .2, .09, .33), (.06, .065, .025), 'coral')
        m.tube([(sx * .18, .4, .0), (sx * (.34 if sx > 0 else .25), .42 if sx > 0 else .22, .14)], [.085, .07], 'cub', n=7)   # one paw waves
    m.ball((0, .66, .02), (.27, .235, .23), 'cub', n=11, m=6)
    m.ball((0, .595, .23), (.13, .1, .09), 'belly', n=9, m=5)
    m.gem((0, .635, .325), (.055, .042, .03), 'dbrown', ao=False)
    for sx in (-1, 1):
        m.gem((sx * .12, .695, .235), (.033, .048, .025), 'black', ao=False)
        m.ball((sx * .19, .865, -.01), (.1, .1, .055), 'cub', n=9, m=5)
        m.gem((sx * .19, .865, .046), (.055, .055, .02), 'coral')
    m.ring((0, .475, -.02), .18, .15, .055, 'teal', n=11, m=4, rot=(.15, 0, 0))
    m.tube([(.11, .47, .15), (.14, .3, .24)], [.06, .07], 'teal', n=4, flat=.45)
    return m

def moose():
    m = Model(26)
    m.ball((0, 1.18, -.25), (.45, .45, .72), 'brown', n=9, m=4)
    m.ball((0, 1.4, .08), (.44, .42, .38), 'brown', n=8, m=4)                        # hump
    for x, z in ((-.27, .22), (.27, .22), (-.27, -.72), (.27, -.72)):   # knobbly stilts
        m.tube([(x, 1.05, z), (x * 1.08, .6, z + .03), (x * 1.1, .14, z + .02)], [.17, .11, .1], 'brown', n=5, caps=(False, False))
        m.box((x * 1.1, .09, z + .04), (.23, .18, .27), 'dbrown', taper=(.75, .75))
    m.tube([(0, 1.35, .28), (0, 1.68, .55)], [.29, .22], 'brown', n=7, caps=(False, False))
    m.rbox((0, 1.8, .66), (.52, .46, .5), 'brown', b=.16)
    m.rbox((0, 1.66, 1.02), (.46, .38, .44), 'tan', b=.14, rot=(.3, 0, 0))           # great big nose
    for sx in (-1, 1):
        m.gem((sx * .1, 1.71, 1.255), (.04, .055, .03), 'dbrown', ao=False)
        m.gem((sx * .19, 1.92, .9), (.085, .095, .05), 'white')
        m.gem((sx * .18, 1.915, .94), (.036, .048, .025), 'black', ao=False)
        m.tube([(sx * .23, 1.99, .55), (sx * .45, 2.04, .46)], [.08, 0], 'brown', n=5)
        # antler: a thick shovel with three fat tines
        m.tube([(sx * .15, 1.98, .62), (sx * .46, 2.2, .55)], [.09, .09], 'antler', n=5)
        pal = [(.38, 2.14, .6), (.64, 2.12, .56), (.95, 2.36, .5), (.85, 2.56, .46), (.55, 2.4, .5)]
        m.hull([(sx * x, y, z + d) for x, y, z in pal for d in (-.055, .055)], 'antler')
        for a, b in (((.55, 2.36, .5), (.5, 2.72, .54)), ((.8, 2.45, .48), (.92, 2.84, .48)), ((.9, 2.32, .5), (1.2, 2.52, .52))):
            m.tube([(sx * a[0], a[1], a[2]), (sx * b[0], b[1], b[2])], [.095, 0], 'antler', n=5)
    m.spike((0, 1.55, .72), (0, 1.25, .76), .09, 'dbrown')                            # beard
    m.ball((0, 1.28, -.98), .11, 'tan', n=6, m=3)
    m.cap((0, 1.62, -.28), .3, .44, .12, drips=((1.4, .13), (-1.7, .1)))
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
    m.lathe([(.6, -1.15), (.68, -1.05), (.68, .9), (.56, 1.05)], 'coral', at=(0, 1.32, .72), n=12, rot=(math.pi / 2, 0, 0))
    m.lathe([(.72, -.09), (.72, .09)], 'mustard', at=(0, 1.32, 1.3), n=12, rot=(math.pi / 2, 0, 0), caps=False)
    m.lathe([(.38, 0), (.3, .08)], 'cream', at=(0, 1.32, 1.76), n=9, rot=(math.pi / 2, 0, 0))
    m.lathe([(.22, 1.9), (.19, 2.14), (.36, 2.56)], 'teal', at=(0, 0, 1.28), n=8)
    m.cap((0, 2.57, 1.28), .34, .34, .12, n=7)
    m.lathe([(.32, -.05), (.24, .2), (0, .3)], 'mustard', at=(0, 1.93, .36), n=8)
    m.box((0, 1.5, -1.1), (1.86, 1.5, 1.6), 'teal')                          # cab
    m.box((0, 2.3, -1.12), (2.08, .2, 1.84), 'red')
    m.cap((0, 2.47, -1.12), 1.0, .9, .2, n=10, drips=((1.3, .2), (-1.45, .16)))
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
    m.rbox((0, .78, -.35), (1.7, .4, 3.3), 'navy', b=.1)
    m.rbox((0, 1.68, .28), (1.8, 1.4, 1.35), 'mustard', b=.22, taper=(.92, .88))     # cab
    m.rbox((0, 1.95, .93), (1.4, .52, .1), 'pane', b=.03, rot=(-.07, 0, 0), ao=False)
    for sx in (-1, 1):
        m.plate((sx * .89, 1.95, .28), .8, .5, 'pane', side=sx, ao=False)
        m.lathe([(.16, 0), (.1, .1)], 'glow', at=(sx * .55, 1.3, 1.44), n=8, rot=(math.pi / 2, 0, 0), ao=False)
    m.cap((0, 2.42, .26), .86, .66, .2, n=8, drips=((.6, .17), (-1.1, .13)))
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
        m.tube([(sx * .6, .8, 1.3), bp(sx * .7, .65, 1.8)], [.11, .11], 'dgrey', n=5, caps=(False, False))
        for z in (.55, -1.3):
            wheel(m, sx * .98, .56, z, .56, .4, n=11)
    return m

def gondola_cabin():
    m = Model(33)
    m.rbox((0, .22, 0), (1.7, .44, 1.7), 'dteal', b=.18, taper=(1.12, 1.12))
    m.rbox((0, .66, 0), (1.96, .58, 1.96), 'coral', b=.2)
    m.box((0, 1.28, 0), (1.72, .72, 1.72), 'pane', ao=False)
    for x in (-.86, .86):
        for z in (-.86, .86):
            m.rbox((x, 1.28, z), (.24, .74, .24), 'coral', b=.07)
    for sx in (-1, 1):
        m.box((sx * .87, 1.28, 0), (.05, .72, .1), 'cream'); m.box((0, 1.28, sx * .87), (.1, .72, .05), 'cream')
    m.box((0, .97, 0), (2.0, .09, 2.0), 'cream')
    m.rbox((0, 1.74, 0), (2.04, .28, 2.04), 'mustard', b=.11)
    m.cap((0, 1.93, 0), .98, .98, .24, n=10, drips=((.45, .22), (1.0, .11), (2.3, .18), (-1.2, .14), (-2.5, .2)))
    m.tube([(0, 2.05, 0), (0, 3.02, 0)], [.14, .11], 'dgrey', n=6, caps=(False, False))
    m.rbox((0, 3.08, 0), (.34, .26, .62), 'navy', b=.08)
    for z in (-.2, .2):
        m.lathe([(.12, -.06), (.12, .06)], 'mustard', at=(0, 3.17, z), n=8, rot=(0, 0, math.pi / 2))
    return m

def lift_chair():
    m = Model(34)
    for i, (y, z) in enumerate(((.62, .28), (.66, 0), (.62, -.28))):
        m.rbox((0, y - .02, z), (1.9, .13, .25), 'coral' if i != 1 else 'mustard', b=.05)
    for y in (1.02, 1.3):
        m.rbox((0, y, -.45 - (y - 1.0) * .15), (1.9, .2, .11), 'coral', b=.045, rot=(-.14, 0, 0))
    m.cap((0, 1.47, -.52), .9, .11, .11, n=10, drips=((.25, .12), (-.5, .09)))
    for sx in (-1, 1):
        m.tube([(sx * .98, .55, .36), (sx * .98, .56, -.36), (sx * .98, 1.4, -.52), (sx * .9, 1.9, -.36)], [.085, .085, .085, .085], 'dteal', n=6)
        m.tube([(sx * .98, .95, -.42), (sx * .98, 1.0, .3), (sx * .98, .62, .4)], [.065, .065, .065], 'dteal', n=5)
        m.tube([(sx * .72, .58, .36), (sx * .72, .12, .66)], [.055, .055], 'grey', n=5, caps=(False, False))
    m.tube([(-.95, .12, .66), (.95, .12, .66)], [.07, .07], 'mustard', n=6)
    m.tube([(-.9, 1.9, -.36), (.9, 1.9, -.36)], [.08, .08], 'dteal', n=6)
    m.tube([(0, 1.9, -.36), (0, 2.5, -.34), (0, 2.85, -.08), (0, 3.0, 0)], [.11, .1, .1, .1], 'grey', n=6)
    m.rbox((0, 3.06, 0), (.26, .24, .52), 'navy', b=.08)
    return m

# key: (builder, kind, theme, ground contact AO, tri budget)
KIT = {
    'yeti': (yeti, 'hero', 'snow', True, 2500),
    'villager_baker': (villager_baker, 'villager', 'town', True, 350), 'villager_mail': (villager_mail, 'villager', 'town', True, 350),
    'villager_skier': (villager_skier, 'villager', 'alpine', True, 350), 'villager_grandma': (villager_grandma, 'villager', 'town', True, 350),
    'villager_firefighter': (villager_firefighter, 'villager', 'town', True, 350), 'villager_child': (villager_child, 'villager', 'town', True, 350),
    'prop_snowman': (prop_snowman, 'animal', 'snow', True, 450), 'critter_robot': (critter_robot, 'animal', 'snow', True, 450),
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
        if key in FIT_H:
            f = FIT_H[key] / max(v[1] for t in m.tris for v in t)
            m.tris = [[tuple(c * f for c in v) for v in t] for t in m.tris]
        P, N, Col = shade(m, ground)
        if key == 'yeti': Col = Col / YETI_TINT
        assert len(m.tris) <= budget, f'{key}: {len(m.tris)} tris > {budget}'
        assert not ground or P[:, :, 1].min() > -.08, f'{key} sinks: {P[:, :, 1].min()}'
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
    json.dump([man[k] for k in KIT if k in man], open(man_path, 'w'), indent=1)
    if not prev: return
    os.makedirs(prev, exist_ok=True)
    for key, (m, P, vc) in done.items():
        f = os.path.join(prev, f'tile_{key}.png')
        render(f, [(P, vc, (0, 0, 0))], (400, 400), samples=12, label=f"{key}  {man[key]['tris']} tris  {man[key]['height_m']}m", fill=1.25)
        tiles.append(f)
    if len(only) == len(KIT):
        sheet(os.path.join(prev, 'sheet.png'), tiles, 6)
    if 'yeti' in done:
        m, P, vc = done['yeti']
        render(os.path.join(prev, 'hero_yeti.png'), [(P, vc, (-2.6, 0, 0)), (P, vc, (2.6, 0, 0))] if False else [(P, vc, (0, 0, 0))], (1000, 1000), view=(.4, .22, 1), samples=32)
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
