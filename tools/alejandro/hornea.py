"""AQVILA · campaña de Alejandro: hornea persas e indios para la batalla, en el mismo formato que tools/build_units.mjs y build_atlas.py
(assets/units/<unidad>.bin y .webp, y su ficha en units.json), pero leyendo el paquete 0ad-data de Ubuntu: mallas .pmd, movimientos .psa y texturas .dds.
Uso: python tools/alejandro/hornea.py <art de 0 A.D.> <assets/units> unidad[:triángulos] …    (pide numpy y pillow; y bpy si se piden menos triángulos)
Las unidades se declaran en tools/resolve_units.py. Arte: Wildfire Games (0 A.D.), CC BY-SA 3.0."""
import glob, json, os, struct, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import resolve_units as RU

ART, SAL = sys.argv[1], sys.argv[2]
ESPEJO = np.diag([-1.0, 1, 1, 1])                       # 0 A.D. es zurdo; three.js, diestro
ORDEN = ['idle', 'walk', 'run', 'attack_melee', 'attack_ranged', 'death']
CABALLO = {'persa_jinete': ('skeletal/horse_lusitano_01', 1.25), 'indio_jinete': ('skeletal/horse_tan', 1.5)}   # otro pelo y algo más claro: el castaño de 0 A.D. sale negro a la luz de la batalla


def mat(t, q):                                           # q: x, y, z, w
    x, y, z, w = q; n = (x * x + y * y + z * z + w * w) ** .5 or 1; x, y, z, w = x / n, y / n, z / n, w / n
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), t[0]], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), t[1]],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), t[2]], [0, 0, 0, 1]])


class Lector:
    def __init__(s, ruta): s.b = open(ruta, 'rb').read(); s.p = 0
    def u(s, f): r = struct.unpack_from('<' + f, s.b, s.p); s.p += struct.calcsize('<' + f); return r
    def txt(s): n, = s.u('I'); r = s.b[s.p:s.p + n]; s.p += n; return r.decode('latin1')


def busca(base, nombre, ext):
    r = os.path.join(ART, base, os.path.splitext(nombre)[0]); g = glob.glob(glob.escape(r) + '.*' + ext)
    return g[0] if g else None


def malla(n, memo={}):
    if n not in memo:
        p = busca('meshes', n, '.pmd')
        if not p: memo[n] = None; return None
        L = Lector(p); _, v, _ = L.u('4sII'); nv, = L.u('I'); nt = L.u('I')[0] if v >= 4 else 1
        V = [L.u('6f%df4B4f' % (2 * nt)) for _ in range(nv)]; nf, = L.u('I'); C = [L.u('3H') for _ in range(nf)]
        nb, = L.u('I'); H = [mat(L.u('3f'), L.u('4f')) for _ in range(nb)]; E = {}
        for _ in range(L.u('I')[0]): k = L.txt(); t = L.u('3f'); q = L.u('4f'); E[k] = (mat(t, q), L.u('B')[0])
        a = np.array(V, float); k = 6 + 2 * nt
        memo[n] = dict(p=a[:, :3], n=a[:, 3:6], uv=a[:, 6:8], hu=a[:, k:k + 4].astype(int), pe=a[:, k + 4:k + 8], c=np.array([c for c in C if len(set(c)) == 3]), h=H, e=E)
    return memo[n]


def mov(n, memo={}):
    if n not in memo:
        p = busca('animation', n, '.psa')
        if not p: memo[n] = None; return None
        L = Lector(p); L.u('4sII'); L.txt(); L.u('f'); nb, nf = L.u('II'); memo[n] = [[mat(L.u('3f'), L.u('4f')) for _ in range(nb)] for _ in range(nf)]
    return memo[n]


def modo(m): return 1 if m.startswith('player') else 2 if 'trans' in m and 'no_trans' not in m else 0


def hornea(clave, nodo, tope):
    P, N, UV, SI, SW, MD, CE, celdas, slots, rigs, log = [], [], [], [], [], [], [], [], {}, [], []
    slot = lambda *k: slots.setdefault(k, len(slots))
    def celda(n, grande):
        t = (n['tex'], tuple(n.get('color') or ()) if 'objectcolor' in n['material'] else ())
        for i, c in enumerate(celdas):
            if c['t'] == t: return i
        celdas.append({'t': t, 'big': grande}); return len(celdas) - 1
    def mete(g, T, si, sw, n, grande):
        i = g['c'][:, ::-1].reshape(-1); q = (np.c_[g['p'], np.ones(len(g['p']))] @ (ESPEJO @ T).T)[:, :3]; nn = g['n'] @ np.linalg.inv((ESPEJO @ T)[:3, :3]); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9
        P.append(q[i]); N.append(nn[i]); UV.append(g['uv'][i]); SI.append(si[i]); SW.append(sw[i]); MD.append(np.full(len(i), modo(n['material']))); CE.append(np.full(len(i), celda(n, grande)))
    def rigido(n, s, T):
        g = malla(n['mesh']) if n['mesh'] else None
        if n['mesh'] and not g: log.append('sin malla ' + n['mesh'])
        if g: k = len(g['p']); si = np.zeros((k, 4), int); si[:, 0] = s; sw = np.zeros((k, 4)); sw[:, 0] = 1; mete(g, T, si, sw, n, False)
        for h in n['props']:
            T2 = T
            if g and h['attach'] in g['e']: A, b = g['e'][h['attach']]; T2 = T @ (g['h'][b] @ A if b != 255 and b < len(g['h']) else A)
            rigido(h, s, T2)
    def esqueleto(n, padre, hueso, T):
        g = malla(n['mesh']); r = len(rigs); rigs.append(dict(n=n, g=g, padre=padre, hueso=hueso, T=T, inv=[np.linalg.inv(h) for h in g['h']])); k = len(g['p'])
        si = np.zeros((k, 4), int); sw = np.zeros((k, 4))
        for i in range(k):
            w = sorted([(p, b) for p, b in zip(g['pe'][i], g['hu'][i]) if p > 0 and b < len(g['h'])], reverse=True); t = sum(p for p, _ in w) or 1
            for j, (p, b) in enumerate(w): si[i, j] = slot(r, 'piel', b); sw[i, j] = p / t
        mete(g, np.eye(4), si, sw, n, n['mesh'].startswith('skeletal/'))
        for h in n['props']:
            ap = h['attach']
            if ap in g['e']: A, b = g['e'][ap]
            elif ap == 'root': A, b = np.eye(4), 255
            else: log.append('sin enganche ' + ap); continue
            gh = malla(h['mesh']) if h['mesh'] else None; fs = [mov(f) for l in h['anims'].values() for f in l]
            if gh and gh['h'] and fs and all(m and len(m[0]) >= len(gh['h']) for m in fs): esqueleto(h, r, b, A)
            else: rigido(h, slot(r, 'pieza', b), A)
    esqueleto(nodo, -1, 255, np.eye(4))
    filas, clips = [], {}; ns = len(slots)
    for nom in ORDEN:
        for q in range(max(len(r['n']['anims'].get(nom, [])) for r in rigs)):
            m = []
            for r in rigs:
                a = r['n']['anims']; l = a.get(nom) or a.get('idle') or next(iter(a.values())); m.append((mov(l[min(q, len(l) - 1)]), nom in a))
            if not m[0][0]: continue
            guia = next((x for x, propio in m if propio and x), m[0][0]); dur = max(.1, len(guia) / 30); bucle = nom in ('idle', 'walk', 'run'); nf = max(2, min(70, round(dur * 30))); ini = len(filas) // ns
            for f in range(nf):
                fase = f / nf if bucle else min(.999, f / (nf - 1)); X, poses = [], []
                for r, (cs, _) in zip(rigs, m):
                    x = fase * (len(cs) if bucle else len(cs) - 1); i = int(x); j = (i + 1) % len(cs) if bucle else min(i + 1, len(cs) - 1); pose = [a + (b - a) * (x - i) for a, b in zip(cs[i], cs[j])]; poses.append(pose)
                    X.append(np.eye(4) if r['padre'] < 0 else X[r['padre']] @ (poses[r['padre']][r['hueso']] if r['hueso'] != 255 else np.eye(4)) @ r['T'])
                for (r, tipo, b) in slots:
                    M = X[r] @ (poses[r][b] if b != 255 else np.eye(4))
                    if tipo == 'piel': M = M @ rigs[r]['inv'][b]
                    filas.append((ESPEJO @ M @ ESPEJO)[:3].reshape(-1))
            clips[nom + (str(q + 1) if q else '')] = dict(start=ini, frames=nf, dur=round(dur, 3), loop=bucle)
    A = np.array(filas, '<f4'); a = [np.concatenate(x) for x in (P, N, UV, SI, SW, MD, CE)]; antes = len(a[0]) // 3
    if tope and antes > tope: a = aligera(a, tope)
    P, N, UV, SI, SW, MD, CE = a; UV = np.c_[UV[:, 0], UV[:, 1]]
    B = A[clips['idle']['start'] * ns:][:ns].reshape(ns, 3, 4)[SI[:, 0]]; y = (B[:, 1, :3] * P).sum(1) + B[:, 1, 3]; y = y[SW[:, 0] > .6]
    q = np.round(SW * 255); q[:, 0] += 255 - q.sum(1)
    partes = [P.astype('<f4'), np.round(N * 127).clip(-127, 127).astype('i1'), UV.astype('<f4'), SI.astype('u1'), q.astype('u1'), MD.astype('u1'), CE.astype('u1'), A]; bin_, off = b'', []
    for x in partes: off.append(len(bin_)); bin_ += x.tobytes(); bin_ += b'\0' * (-len(bin_) % 4)
    open(os.path.join(SAL, clave + '.bin'), 'wb').write(bin_)
    print(clave, 'triángulos', antes, '→', len(P) // 3, 'huesos', ns, 'fotogramas', len(filas) // ns, 'KB', len(bin_) // 1024, 'alto', round(float(y.max()), 2), *log)
    return dict(verts=len(P), slots=ns, frames=len(filas) // ns, clips=clips, cells=atlas(clave, celdas), minY=float(y.min()), maxY=float(y.max()), off=off, actor=nodo['actor'])


def aligera(a, tope):
    """menos triángulos: Blender junta los vértices de cada pieza y los reduce guardando huesos y textura"""
    import bpy
    P, N, UV, SI, SW, MD, CE = a; clave = np.c_[np.round(P, 4), CE, SI[:, 0]]; _, prim, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    c = inv.reshape(-1, 3); bien = (c[:, 0] != c[:, 1]) & (c[:, 1] != c[:, 2]) & (c[:, 0] != c[:, 2]); c = c[bien]; esq = np.repeat(bien, 3)
    me = bpy.data.meshes.new('u'); me.from_pydata(P[prim].tolist(), [], c.tolist()); ob = bpy.data.objects.new('u', me); bpy.context.scene.collection.objects.link(ob)
    if len(me.polygons) != len(c): raise SystemExit('caras perdidas')
    me.uv_layers.new(name='uv').data.foreach_set('uv', UV[esq].astype('f4').reshape(-1)); me.attributes.new('ce', 'INT', 'FACE').data.foreach_set('value', CE[esq][::3].astype('i4')); me.attributes.new('md', 'INT', 'FACE').data.foreach_set('value', MD[esq][::3].astype('i4'))
    for s in range(SI.max() + 1): ob.vertex_groups.new(name=str(s))
    for v, i in enumerate(prim):
        for s, w in zip(SI[i], SW[i]):
            if w > 0: ob.vertex_groups[int(s)].add([v], float(w), 'ADD')
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = tope / len(c); m.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); e = ev.to_mesh(); e.calc_loop_triangles()
    ix = np.array([l for t in e.loop_triangles for l in t.vertices]); lo = np.array([l for t in e.loop_triangles for l in t.loops]); po = np.array([t.polygon_index for t in e.loop_triangles for _ in range(3)])
    VP = np.array([v.co for v in e.vertices]); VN = np.array([v.normal for v in e.vertices]); U = np.array([d.uv for d in e.uv_layers['uv'].data]); ce = np.array([d.value for d in e.attributes['ce'].data]); md = np.array([d.value for d in e.attributes['md'].data])
    si = np.zeros((len(VP), 4), int); sw = np.zeros((len(VP), 4))
    for v in e.vertices:
        w = sorted(((g.weight, g.group) for g in v.groups if g.weight > .01), reverse=True)[:4]; t = sum(x for x, _ in w) or 1
        for j, (x, g) in enumerate(w): si[v.index, j] = g; sw[v.index, j] = x / t
    r = [VP[ix], VN[ix], U[lo], si[ix], sw[ix], md[po], ce[po]]; bpy.data.objects.remove(ob); return r


def atlas(clave, celdas):
    """como build_atlas.py: cuerpos a 512 px y piezas a 256 (o 128). El alfa marca el color del bando"""
    A = Image.new('RGBA', (1024, 1024), (128, 128, 128, 255)); gr = [c for c in celdas if c['big']][:2]; pe = [c for c in celdas if c not in gr]
    libre = [(512, 0), (512, 512)] + ([(0, 512)] if len(gr) < 2 else []); t = 256 if len(pe) <= len(libre) * 4 else 128
    sitio = [(x + dx, y + dy, t) for x, y in libre for dy in range(0, 512, t) for dx in range(0, 512, t)]; fuera = []
    for c, (x, y, s) in list(zip(gr, [(0, 0, 512), (0, 512, 512)])) + list(zip(pe, sitio)):
        tex, tinte = c['t']; r = os.path.join(ART, 'textures/skins', os.path.splitext(tex)[0]); g = [f for f in glob.glob(glob.escape(r) + '.*') if f.endswith('.dds') or f.endswith('.png')]
        c['rect'] = [x / 1024, y / 1024, s / 1024, s / 1024]
        if not g: print('sin textura', tex); continue
        im = Image.open(g[0]).convert('RGBA').resize((s, s), Image.LANCZOS); k = CABALLO.get(clave)
        if tinte or (k and tex.startswith(k[0])):
            v = np.asarray(im).astype(float)
            if tinte: v[..., :3] *= 1 - (1 - v[..., 3:] / 255) * (1 - np.array(tinte) / 255); v[..., 3] = 255
            else: v[..., :3] *= k[1]
            im = Image.fromarray(v.clip(0, 255).astype('u1'))
        A.paste(im, (x, y))
    A.save(os.path.join(SAL, clave + '.webp'), 'WEBP', quality=88, exact=True, method=6)
    return [dict(tex=c['t'][0], big=c['big'], rect=c.get('rect', [0, 0, .015, .015])) for c in celdas]


if __name__ == '__main__':
    f = os.path.join(SAL, 'units.json'); ficha = json.load(open(f)) if os.path.exists(f) else {}
    for x in sys.argv[3:]:
        k, _, t = x.partition(':'); nodo = RU.resolve(ART, RU.UNITS[k])
        if k in CABALLO: nodo['tex'] = CABALLO[k][0] + '.png'
        ficha[k] = hornea(k, nodo, int(t or 0))
    json.dump(ficha, open(f, 'w'))
