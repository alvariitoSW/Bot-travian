"""AQVILA · campaña de Alejandro: lee dentro de Blender los «actores» de 0 A.D. (Wildfire Games, CC BY-SA 3.0) tal como los trae
el paquete 0ad-data de Ubuntu: mallas .pmd, movimientos .psa, texturas .cached.dds y los .xml que lo juntan todo.
Uso: from actor0ad import Actores; A = Actores('/ruta/art', '/ruta/cache', python_con_pillow); A.pon('units/persians/infantry_archer_a.xml', x, y, giro, ...)
Coordenadas: 0 A.D. es zurdo con la Y arriba; Blender, diestro con la Z arriba. Se cambian Y y Z, y con eso basta."""
import bpy, os, struct, random, subprocess, glob
import xml.etree.ElementTree as ET
from mathutils import Matrix, Quaternion, Vector

CAMBIO = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # intercambia Y y Z (es su propia inversa)

def mat(t, q):   # q: x, y, z, w
    return Matrix.Translation(Vector(t)) @ Quaternion((q[3], q[0], q[1], q[2])).to_matrix().to_4x4()

class Lector:
    def __init__(s, ruta): s.b = open(ruta, 'rb').read(); s.p = 0
    def u(s, f):
        r = struct.unpack_from('<' + f, s.b, s.p); s.p += struct.calcsize('<' + f); return r
    def txt(s):
        n, = s.u('I'); r = s.b[s.p:s.p + n]; s.p += n; return r.decode('latin1')

def lee_pmd(ruta):
    L = Lector(ruta); magia, v, _ = L.u('4sII')
    nv, = L.u('I'); nt, = L.u('I') if v >= 4 else (1,)
    vs = []
    for _ in range(nv):
        pos = L.u('3f'); nor = L.u('3f'); uv = [L.u('2f') for _ in range(nt)]; hu = L.u('4B'); pe = L.u('4f'); vs.append((pos, nor, uv, hu, pe))
    nf, = L.u('I'); caras = [L.u('3H') for _ in range(nf)]
    nb, = L.u('I'); huesos = [mat(L.u('3f'), L.u('4f')) for _ in range(nb)]
    enganches = {}
    np_, = L.u('I')
    for _ in range(np_):
        n = L.txt(); t = L.u('3f'); q = L.u('4f'); b, = L.u('B'); enganches[n] = (mat(t, q), b)
    return dict(v=vs, c=caras, h=huesos, e=enganches)

def lee_psa(ruta):
    L = Lector(ruta); L.u('4sII'); L.txt(); L.u('f'); nb, nf = L.u('II')
    return [[mat(L.u('3f'), L.u('4f')) for _ in range(nb)] for _ in range(nf)]

class Actores:
    def __init__(s, arte, cache, python):
        s.arte, s.cache, s.py = arte, cache, python; os.makedirs(cache, exist_ok=True)
        s.pmd, s.psa, s.mats, s.imgs, s.avisos = {}, {}, {}, {}, set()
    def aviso(s, t):
        if t not in s.avisos: s.avisos.add(t); print('AVISO', t)
    # ---- archivos
    def busca(s, base, nombre, ext):
        r = os.path.join(s.arte, base, os.path.splitext(nombre)[0])
        for p in (r + '.dae.cached' + ext, r + ext, r + '.fbx.cached' + ext):
            if os.path.exists(p): return p
        g = glob.glob(glob.escape(r) + '.*' + ext); return g[0] if g else None
    def malla(s, n):
        if n not in s.pmd:
            p = s.busca('meshes', n, '.pmd'); s.pmd[n] = lee_pmd(p) if p else None
            if not p: s.aviso('sin malla ' + n)
        return s.pmd[n]
    def mov(s, n):
        if n not in s.psa:
            p = s.busca('animation', n, '.psa'); s.psa[n] = lee_psa(p) if p else None
            if not p: s.aviso('sin movimiento ' + n)
        return s.psa[n]
    def imagen(s, n, color=True):
        k = (n, color)
        if k in s.imgs: return s.imgs[k]
        r = os.path.join(s.arte, 'textures/skins', n); im = None
        c = [p for p in (r + '.cached.dds', os.path.splitext(r)[0] + '.png.cached.dds', os.path.splitext(r)[0] + '.dds.cached.dds', os.path.splitext(r)[0] + '.tga.cached.dds', r) if os.path.exists(p)]
        if c:
            q = os.path.join(s.cache, n.replace('/', '__').rsplit('.', 1)[0] + '.png')
            if not os.path.exists(q): subprocess.run([s.py, '-I', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dds2png.py'), c[0], q], check=True)
            im = bpy.data.images.load(q); im.alpha_mode = 'CHANNEL_PACKED'
            if not color: im.colorspace_settings.name = 'Non-Color'
        else: s.aviso('sin textura ' + n)
        s.imgs[k] = im; return im
    # ---- actor: elige una variante de cada grupo y junta lo que dicen
    def junta(s, v, d, az):
        f = v.get('file')
        if f:
            p = os.path.join(s.arte, 'variants', f)
            if os.path.exists(p): s.junta(ET.parse(p).getroot(), d, az)
            else: s.aviso('sin variante ' + f)
        for m in v.findall('mesh'): d['malla'] = m.text.strip()
        for t in v.findall('./textures/texture'): d['tex'][t.get('name')] = t.get('file')
        for c in v.findall('color'): d['color'] = [(int(x) / 255) ** 2.2 for x in c.text.split()]
        for p in v.findall('./props/prop'): d['props'][p.get('attachpoint')] = p.get('actor')
        an = {}
        for a in v.findall('./animations/animation'): an.setdefault(a.get('name').lower(), []).append(a.get('file'))
        d['anim'].update(an)
    def actor(s, ruta, az, sel=(), quita=(), anim=()):
        p = os.path.join(s.arte, 'actors', ruta)
        if not os.path.exists(p): s.aviso('sin actor ' + ruta); return None
        r = ET.parse(p).getroot()
        if r.tag == 'qualitylevels':
            f = r.findall('actor')[-1]; r = ET.parse(os.path.join(s.arte, 'actors', f.get('file'))).getroot() if f.get('file') else (f.find('inline') if f.find('inline') is not None else f)
        d = dict(malla=None, tex={}, props={}, anim={}, color=None, material='')
        for g in r.findall('group'):
            vs = g.findall('variant'); el = [v for v in vs if (v.get('name') or '').lower() in sel]
            if not el:
                pesos = [float(v.get('frequency') or 0) for v in vs]
                el = [az.choices(vs, pesos)[0]] if sum(pesos) > 0 else ([vs[0]] if len(vs) == 1 else [])
            if anim and anim[0] not in ('idle',):   # como en 0 A.D.: si el movimiento pedido lo trae otra variante del grupo, se usa esa
                def trae(v): q = dict(malla=None, tex={}, props={}, anim={}, color=None, material=''); s.junta(v, q, random.Random(0)); return anim[0] in q['anim']
                if not any(trae(v) for v in el[:1]):
                    otras = [v for v in vs if v not in el and trae(v)]
                    if otras: [s.junta(v, d, az) for v in el[:1]]; el = otras
            for v in el[:1]: s.junta(v, d, az)
        m = r.find('material'); d['material'] = m.text.strip() if m is not None and m.text else ''
        for q in [k for k in d['props'] if any(k.startswith(x) for x in quita)]: d['props'].pop(q)
        return d
    def material(s, d, bando):
        t = d['tex'].get('baseTex') or d['tex'].get('basetex')
        jug = 'player' in d['material']; tr = 'trans' in d['material'] and 'no_trans' not in d['material'] and not jug
        k = (t, tuple(bando) if jug else 0, tr, tuple(d['color'] or ()))
        if k in s.mats: return s.mats[k]
        M = bpy.data.materials.new(str(t)); M.use_nodes = True; N, E = M.node_tree.nodes, M.node_tree.links; P = N['Principled BSDF']; P.inputs['Roughness'].default_value = 0.78
        im = s.imagen(t) if t else None
        if im:
            T = N.new('ShaderNodeTexImage'); T.image = im; sal = T.outputs['Color']
            if jug or (d['color'] and not tr):
                X = N.new('ShaderNodeMix'); X.data_type = 'RGBA'; X.blend_type = 'MULTIPLY'; X.inputs[7].default_value = (*(bando if jug else d['color']), 1); I = N.new('ShaderNodeMath'); I.operation = 'SUBTRACT'; I.inputs[0].default_value = 1
                E.new(T.outputs['Alpha'], I.inputs[1]); E.new(I.outputs[0], X.inputs[0]); E.new(sal, X.inputs[6]); sal = X.outputs[2]
            if tr: E.new(T.outputs['Alpha'], P.inputs['Alpha'])
            E.new(sal, P.inputs['Base Color'])
        nt, st = d['tex'].get('normTex'), d['tex'].get('specTex')
        if nt and 'null' not in nt and s.imagen(nt, False):
            T = N.new('ShaderNodeTexImage'); T.image = s.imagen(nt, False); B = N.new('ShaderNodeNormalMap'); B.inputs['Strength'].default_value = 0.8; E.new(T.outputs['Color'], B.inputs['Color']); E.new(B.outputs['Normal'], P.inputs['Normal'])
        if st and 'null' not in st and s.imagen(st, False):   # lo que en 0 A.D. brilla: bronce y mármol
            T = N.new('ShaderNodeTexImage'); T.image = s.imagen(st, False); R = N.new('ShaderNodeMapRange'); R.inputs['To Min'].default_value = 0.85; R.inputs['To Max'].default_value = 0.3; E.new(T.outputs['Color'], R.inputs['Value']); E.new(R.outputs['Result'], P.inputs['Roughness'])
        s.mats[k] = M; return M
    # ---- otra copia de lo ya puesto (comparte malla: para las masas)
    def clona(s, pad, x, y, giro=0, z=0, esc=None):
        n = bpy.data.objects.new(pad.name, None); bpy.context.scene.collection.objects.link(n); n.location = (x, y, z); n.rotation_euler = (0, 0, giro); n.scale = pad.scale if esc is None else (esc,) * 3
        for h in pad.children: c = h.copy(); bpy.context.scene.collection.objects.link(c); c.parent = n; c.matrix_parent_inverse.identity()
        return n
    # ---- poner en la escena. Devuelve el objeto padre
    def pon(s, ruta, x=0, y=0, giro=0, z=0, bando=(0.45, 0.04, 0.03), anim=('idle',), fase=None, sel=(), quita=(), semilla=0, esc=1.0, cambia=None):
        az = random.Random(semilla); pad = bpy.data.objects.new(os.path.basename(ruta), None); bpy.context.scene.collection.objects.link(pad)
        pad.location = (x, y, z); pad.rotation_euler = (0, 0, giro); pad.scale = (esc,) * 3; pad.empty_display_size = 0.1
        s._mete(ruta, pad, Matrix.Identity(4), bando, [a.lower() for a in anim], fase if fase is not None else az.random(), az, sel, quita, cambia or {}, 0); return pad
    def _mete(s, ruta, pad, M, bando, anim, fase, az, sel, quita, cambia, hondo):
        ruta = cambia.get(ruta, ruta); d = s.actor(ruta, az, sel, quita, anim)
        if d is None or hondo > 6: return
        if '*cabeza' in cambia and 'head' in d['props']: d['props']['head'] = 'props/units/heads/new/' + cambia['*cabeza'] + '.xml'
        g = s.malla(d['malla']) if d['malla'] else None
        if g is None: return
        pose = None
        for a in anim:
            fs = d['anim'].get(a)
            if fs:
                f = az.choice(fs); cs = s.mov(f)
                if cs and len(cs[0]) >= len(g['h']): pose = cs[int(fase * (len(cs) - 1))]; break
        MB = [pose[i] @ g['h'][i].inverted() for i in range(len(g['h']))] if pose and g['h'] else None
        me = bpy.data.meshes.new(ruta); ps = []
        for pos, nor, uv, hu, pe in g['v']:
            v = Vector(pos)
            if MB and hu[0] != 255:
                r = Vector((0, 0, 0)); w = 0
                for b, p in zip(hu, pe):
                    if p > 0 and b < len(MB): r += (MB[b] @ v) * p; w += p
                v = r / w if w > 0 else v
            v = M @ v; ps.append((v.x, v.z, v.y))
        cs = [c for c in g['c'] if len(set(c)) == 3]
        me.from_pydata(ps, [], cs); capa = me.uv_layers.new(); idx = [i for c in cs for i in c]
        for l, i in zip(capa.data, idx): l.uv = (g['v'][i][2][0][0], g['v'][i][2][0][1])
        for p in me.polygons: p.use_smooth = True
        me.materials.append(s.material(d, bando)); ob = bpy.data.objects.new(ruta, me); bpy.context.scene.collection.objects.link(ob); ob.parent = pad
        if 'struct' in ruta or 'structures' in ruta: [setattr(p, 'use_smooth', False) for p in me.polygons]
        for eng, act in d['props'].items():
            if not act: continue
            if eng == 'root' and eng not in g['e']: T = Matrix.Identity(4)
            elif eng in g['e']:
                T, b = g['e'][eng]
                if b != 255 and b < len(g['h']): T = (pose[b] if pose else g['h'][b]) @ T
            else:
                if eng not in ('garrisoned',): s.aviso(ruta + ': sin enganche ' + eng)
                continue
            s._mete(act, pad, M @ T, bando, anim, fase, az, sel, (), cambia, hondo + 1)
