"""AQVILA · campaña de Alejandro: el estudio donde se hacen las láminas (luz, cielo, suelo, niebla, cámara y revelado).
Necesita el módulo bpy (Blender 5) y Pillow. Lo usa escenas.py."""
import bpy, math, os, random, sys
import numpy as np
from mathutils import Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from actor0ad import Actores
ARTE = os.environ.get('ARTE_0AD', '/tmp/oad/pub/art'); CACHE = os.environ.get('CACHE_0AD', '/tmp/oad/png'); PY = os.environ.get('PY_PILLOW', '/tmp/venv/bin/python')
ROJO = (0.42, 0.035, 0.025); PURPURA = (0.20, 0.035, 0.26); AZUL = (0.04, 0.09, 0.30); OCRE = (0.45, 0.22, 0.04); BLANCO = (0.6, 0.55, 0.45); VERDE = (0.05, 0.16, 0.06)

class Escena:
    def __init__(s, sol=(12, -60), fuerza=5, calor=(1, .72, .45), cielo=((.10, .16, .30), (.95, .55, .28)), cielo_f=1.0, niebla=(.85, .55, .35), lejos=(30, 500), denso=.75, semilla=1):
        """sol = (altura, rumbo) en grados; rumbo 0 = detrás de lo que mira la cámara (+Y). cielo = (cenit, horizonte). niebla: color, y entre qué metros crece."""
        bpy.ops.wm.read_factory_settings(use_empty=True)
        s.A = Actores(ARTE, CACHE, PY); s.az = random.Random(semilla); s.niebla, s.lejos, s.denso = niebla, lejos, denso; s.masas = {}
        sc = s.sc = bpy.context.scene; h, r = math.radians(sol[0]), math.radians(sol[1])
        s.dsol = Vector((math.sin(r) * math.cos(h), math.cos(r) * math.cos(h), math.sin(h)))
        if fuerza:
            L = bpy.data.lights.new('sol', 'SUN'); L.energy = fuerza; L.color = calor; L.angle = .03; o = bpy.data.objects.new('sol', L); o.rotation_euler = (-s.dsol).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, E = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; bg.inputs[1].default_value = cielo_f
        g = N.new('ShaderNodeNewGeometry'); se = N.new('ShaderNodeSeparateXYZ'); E.new(g.outputs['Incoming'], se.inputs[0])
        m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; m.inputs[1].default_value = -1; E.new(se.outputs['Z'], m.inputs[0])
        ra = N.new('ShaderNodeValToRGB'); ra.color_ramp.interpolation = 'EASE'; e = ra.color_ramp.elements; e[0].position = 0.0; e[0].color = (*cielo[1], 1); e[1].position = .55; e[1].color = (*cielo[0], 1); E.new(m.outputs[0], ra.inputs[0])
        # nubes: ruido estirado, teñido de la luz del horizonte
        ve = N.new('ShaderNodeVectorMath'); ve.operation = 'MULTIPLY'; ve.inputs[1].default_value = (1.6, 1.6, 9); E.new(g.outputs['Incoming'], ve.inputs[0])
        nu = N.new('ShaderNodeTexNoise'); nu.inputs['Scale'].default_value = 2.2; nu.inputs['Detail'].default_value = 9; nu.inputs['Roughness'].default_value = .58; E.new(ve.outputs[0], nu.inputs['Vector'])
        rn = N.new('ShaderNodeValToRGB'); rn.color_ramp.elements[0].position = .50; rn.color_ramp.elements[1].position = .72; E.new(nu.outputs[0], rn.inputs[0]); s.rn = rn
        nc = tuple(min(1.5, c * 1.25 + .05) for c in cielo[1]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (*nc, 1); E.new(rn.outputs[0], mx.inputs[0]); E.new(ra.outputs[0], mx.inputs[6])
        # halo del sol
        dp = N.new('ShaderNodeVectorMath'); dp.operation = 'DOT_PRODUCT'; dp.inputs[1].default_value = tuple(-s.dsol); E.new(g.outputs['Incoming'], dp.inputs[0])
        po = N.new('ShaderNodeMath'); po.operation = 'POWER'; po.use_clamp = True; po.inputs[1].default_value = 60; mc = N.new('ShaderNodeMath'); mc.operation = 'MAXIMUM'; mc.inputs[1].default_value = 0; E.new(dp.outputs['Value'], mc.inputs[0]); E.new(mc.outputs[0], po.inputs[0])
        ad = N.new('ShaderNodeMix'); ad.data_type = 'RGBA'; ad.blend_type = 'ADD'; ad.inputs[7].default_value = (*[c * (2.2 if fuerza else 0) for c in calor], 1); E.new(po.outputs[0], ad.inputs[0]); E.new(mx.outputs[2], ad.inputs[6]); E.new(ad.outputs[2], bg.inputs[0])
    # ---- materiales sueltos
    def color(s, c, rug=.9, em=0, metal=0):
        M = bpy.data.materials.new('c'); M.use_nodes = True; P = M.node_tree.nodes['Principled BSDF']; P.inputs['Base Color'].default_value = (*c, 1); P.inputs['Roughness'].default_value = rug; P.inputs['Metallic'].default_value = metal
        if em: P.inputs['Emission Color'].default_value = (*c, 1); P.inputs['Emission Strength'].default_value = em
        return M
    def terreno_mat(s, a, b=None, esc=7, tono=(1, 1, 1), nieve=None, esc_mezcla=.03):
        M = bpy.data.materials.new('suelo'); M.use_nodes = True; N, E = M.node_tree.nodes, M.node_tree.links; P = N['Principled BSDF']; P.inputs['Roughness'].default_value = .95
        g = N.new('ShaderNodeNewGeometry')
        def tex(n, e):
            v = N.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; v.inputs['Scale'].default_value = 1 / e; E.new(g.outputs['Position'], v.inputs[0]); T = N.new('ShaderNodeTexImage'); T.image = s.A.imagen('../terrain/types/' + n); T.projection = 'BOX'; T.projection_blend = .3; E.new(v.outputs[0], T.inputs[0]); return T.outputs[0]
        def mezcla(f, x, y, modo='MIX'):
            X = N.new('ShaderNodeMix'); X.data_type = 'RGBA'; X.blend_type = modo
            if isinstance(f, float): X.inputs[0].default_value = f
            else: E.new(f, X.inputs[0])
            for i, q in ((6, x), (7, y)):
                if isinstance(q, tuple): X.inputs[i].default_value = q
                else: E.new(q, X.inputs[i])
            return X.outputs[2]
        def ruido(e, a0, a1, dt=6):
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = e; n.inputs['Detail'].default_value = dt; E.new(g.outputs['Position'], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = a0; r.color_ramp.elements[1].position = a1; E.new(n.outputs[0], r.inputs[0]); return r.outputs[0]
        c = mezcla(.5, tex(a, esc), tex(a, esc * 3.7))
        if b: c = mezcla(ruido(esc_mezcla, .42, .6), c, mezcla(.5, tex(b, esc), tex(b, esc * 3.1)))
        c = mezcla(.55, c, ruido(.012, .2, .8, 3), 'OVERLAY'); c = mezcla(1.0, c, (*tono, 1), 'MULTIPLY')
        if nieve is not None:
            z = N.new('ShaderNodeSeparateXYZ'); E.new(g.outputs['Position'], z.inputs[0]); nz = N.new('ShaderNodeSeparateXYZ'); E.new(g.outputs['Normal'], nz.inputs[0])
            m = N.new('ShaderNodeMapRange'); m.inputs['From Min'].default_value = nieve; m.inputs['From Max'].default_value = nieve + 25; E.new(z.outputs[2], m.inputs[0]); q = N.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value = .45; q.inputs['From Max'].default_value = .75; E.new(nz.outputs[2], q.inputs[0])
            p = N.new('ShaderNodeMath'); p.operation = 'MULTIPLY'; E.new(m.outputs[0], p.inputs[0]); E.new(q.outputs[0], p.inputs[1]); c = mezcla(p.outputs[0], c, (.82, .86, .95, 1))
        E.new(c, P.inputs['Base Color']); bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .25; E.new(c, bu.inputs['Height']); E.new(bu.outputs[0], P.inputs['Normal']); return M
    def suelo(s, mat, f=None, lado=700, n=260, cx=0, cy=200):
        """f(x, y) = altura. La malla es más fina cerca de la cámara."""
        s.f = f or (lambda x, y: noise.noise((x * .03, y * .03, 1)) * .5); eje = lambda k, c: c + math.copysign(abs(k) ** 1.9, k) * lado
        us = [eje(i / n * 2 - 1, cx) for i in range(n + 1)]; ws = [cy - 200 + (eje(i / n * 2 - 1, 0)) for i in range(n + 1)]
        v = [(x, y, s.f(x, y)) for y in ws for x in us]; c = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
        me = bpy.data.meshes.new('suelo'); me.from_pydata(v, [], c); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(mat); o = bpy.data.objects.new('suelo', me); s.sc.collection.objects.link(o); return o
    def agua(s, z=0, c=(.02, .07, .09), lado=3000, rug=.08, onda=.12, esc=.6, x=0, y=0, ancho=None):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (ancho or lado, lado, 1); M = s.color(c, rug); N, E = M.node_tree.nodes, M.node_tree.links; P = N['Principled BSDF']
        g = N.new('ShaderNodeNewGeometry'); v = N.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = (1, 2.2, 1); E.new(g.outputs['Position'], v.inputs[0]); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = esc; t.inputs['Detail'].default_value = 7; E.new(v.outputs[0], t.inputs['Vector']); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = 1; b.inputs['Distance'].default_value = onda; E.new(t.outputs[0], b.inputs['Height']); E.new(b.outputs[0], P.inputs['Normal']); o.data.materials.append(M); return o
    # ---- gente y cosas
    def pon(s, ruta, x, y, giro=0, z=None, **k):
        """giro en grados: 0 mira a la cámara (−Y), 180 le da la espalda, 90 mira a la derecha (+X)."""
        return s.A.pon(ruta, x, y, math.radians(giro), z=s.f(x, y) if z is None else z, semilla=k.pop('semilla', s.az.randrange(10 ** 6)), **k)
    def masa(s, rutas, puntos, giro=0, var=8, mold=7, **k):
        """muchos iguales: hace unos pocos moldes distintos y los repite"""
        if isinstance(rutas, str): rutas = [rutas]
        ms = []
        for i in range(mold): m = s.A.pon(rutas[i % len(rutas)], 0, -9000, 0, semilla=s.az.randrange(10 ** 6), **k); ms.append(m)
        for x, y in puntos: g = giro(x, y) if callable(giro) else giro; s.A.clona(s.az.choice(ms), x, y, math.radians(g + s.az.uniform(-var, var)), s.f(x, y))
    def filas(s, x0, x1, y0, y1, dx, dy, jit=.18):
        nx, ny = max(1, int(round((x1 - x0) / dx))), max(1, int(round((y1 - y0) / dy)))
        return [(x0 + (i + .5) * (x1 - x0) / nx + s.az.uniform(-jit, jit) * dx, y0 + (j + .5) * (y1 - y0) / ny + s.az.uniform(-jit, jit) * dy) for j in range(ny) for i in range(nx)]
    def luz(s, x, y, z, w=300, c=(1, .45, .15), r=.4):
        L = bpy.data.lights.new('l', 'POINT'); L.energy = w; L.color = c; L.shadow_soft_size = r; o = bpy.data.objects.new('l', L); o.location = (x, y, z); s.sc.collection.objects.link(o); return o
    def lengua(s, k):
        """dibuja una lengua de fuego (color y transparencia) a partir de ruido; hay seis distintas"""
        n = 'lengua%d' % k
        if n in bpy.data.images: return bpy.data.images[n]
        W, H = 128, 256; g = np.random.default_rng(k + 11); y, x = np.mgrid[0:H, 0:W]; y = y / H; x = x / W * 2 - 1
        def ruido(ax, ay):
            r = 0; a = 1
            for i in range(4):
                q = g.random((int(ay * 2 ** i) + 2, int(ax * 2 ** i) + 2)); fy, fx = y * ay * 2 ** i, (x + 1) / 2 * ax * 2 ** i; j, l = fy.astype(int), fx.astype(int); u, v = fy - j, fx - l; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
                r = r + a * ((q[j, l] * (1 - v) + q[j, l + 1] * v) * (1 - u) + (q[j + 1, l] * (1 - v) + q[j + 1, l + 1] * v) * u); a *= .55
            return r / 2.05
        d = np.abs(x + (ruido(1.5, 2) - .5) * 1.5 * y ** .8); an = .62 * np.clip(y / .16, 0, 1) ** .5 * np.clip(1 - y, 0, 1) ** .75; f = np.clip((an - d) / .42 + (ruido(4, 3) - .55) * (1.1 + 2.6 * y), 0, 1); f *= np.clip((1 - y) / .15, 0, 1) * np.clip((1 - np.abs(x)) / .1, 0, 1)
        im = bpy.data.images.new(n, W, H, alpha=True, float_buffer=True); im.alpha_mode = 'CHANNEL_PACKED'; im.pixels = np.dstack([np.clip(f * 1.6, 0, 1), np.clip(f, 0, 1) ** 1.5 * .55, np.clip(f, 0, 1) ** 3.2 * .16, np.clip(f * 1.5, 0, 1)]).astype(np.float32).ravel(); im.pack(); return im
    def pebetero(s, x, y, z, w=700, t=.9):
        """lámpara de pie: vara, plato de bronce y fuego"""
        br = s.color((.30, .16, .05), .35, metal=1); z0 = s.f(x, y); s.caja(x, y, (z + z0) / 2, .14, .14, z - z0, br); s.caja(x, y, z0 + .08, .9, .9, .16, br); bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=.18, radius2=.62, depth=.4, location=(x, y, z)); bpy.context.object.data.materials.append(br); s.llama(x, y, z + .15, t, w, 24)
    def llama(s, x, y, z, t=1.0, w=250, em=22):
        """fuego: láminas con lenguas pintadas que miran a la cámara, y su resplandor. t = altura aproximada"""
        n = 3 if t < 2 else 7
        for k in range(n):
            q = s.az.randrange(6); M = bpy.data.materials.get('fuego%d_%d' % (q, em))
            if not M:
                M = bpy.data.materials.new('fuego%d_%d' % (q, em)); M.use_nodes = True; N, E = M.node_tree.nodes, M.node_tree.links; N.remove(N['Principled BSDF']); T = N.new('ShaderNodeTexImage'); T.image = s.lengua(q); T.extension = 'CLIP'
                e = N.new('ShaderNodeEmission'); e.inputs[1].default_value = em * .55; tr = N.new('ShaderNodeBsdfTransparent'); m = N.new('ShaderNodeMixShader'); E.new(T.outputs[0], e.inputs[0]); E.new(T.outputs[1], m.inputs[0]); E.new(tr.outputs[0], m.inputs[1]); E.new(e.outputs[0], m.inputs[2]); E.new(m.outputs[0], N['Material Output'].inputs[0])
            al = t * s.az.uniform(1.0, 1.7); an = al * s.az.uniform(.45, .62); bpy.ops.mesh.primitive_plane_add(size=1, location=(x + s.az.uniform(-.28, .28) * t, y + s.az.uniform(-.2, .2) * t, z + al * .42)); o = bpy.context.object; o.scale = (an * s.az.choice((-1, 1)), al, 1); o.rotation_euler = (math.radians(90), 0, 0); o.data.materials.append(M); o.visible_shadow = False; o['fuego'] = 1
        if w: s.luz(x, y, z + t * .6, w)
    def nube(s, x, y, z, r, c=(.6, .5, .4), d=.25, plano=1.0, em=0):
        """polvo o humo: una bola de niebla con grumos"""
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(x, y, z)); o = bpy.context.object; o.scale = (r, r, r * plano); M = bpy.data.materials.new('humo'); M.use_nodes = True; N, E = M.node_tree.nodes, M.node_tree.links; N.remove(N['Principled BSDF'])
        V = N.new('ShaderNodeVolumePrincipled'); V.inputs['Color'].default_value = (*c, 1); t = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.9; n.inputs['Detail'].default_value = 6; ve = N.new('ShaderNodeVectorMath'); ve.inputs[1].default_value = (s.az.random() * 50,) * 3; E.new(t.outputs['Object'], ve.inputs[0]); E.new(ve.outputs[0], n.inputs['Vector'])
        l = N.new('ShaderNodeVectorMath'); l.operation = 'LENGTH'; E.new(t.outputs['Object'], l.inputs[0]); f = N.new('ShaderNodeMath'); f.operation = 'SUBTRACT'; E.new(n.outputs[0], f.inputs[0]); k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .62; E.new(l.outputs['Value'], k.inputs[0]); E.new(k.outputs[0], f.inputs[1])
        m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; m.use_clamp = False; m.inputs[1].default_value = d * 5; mm = N.new('ShaderNodeMath'); mm.operation = 'MAXIMUM'; mm.inputs[1].default_value = 0; E.new(f.outputs[0], mm.inputs[0]); E.new(mm.outputs[0], m.inputs[0]); E.new(m.outputs[0], V.inputs['Density'])
        if em: V.inputs['Emission Strength'].default_value = em; V.inputs['Emission Color'].default_value = (1, .3, .06, 1)
        E.new(V.outputs[0], N['Material Output'].inputs['Volume']); o.data.materials.append(M); return o
    def caja(s, x, y, z, dx, dy, dz, mat, giro=0): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (dx, dy, dz); o.rotation_euler = (0, 0, math.radians(giro)); o.data.materials.append(mat); return o
    # ---- cámara y revelado
    def camara(s, desde, a, lente=35, foco=None, f=2.8, giro=0):
        c = bpy.data.cameras.new('c'); c.lens = lente; c.clip_end = 6000; o = bpy.data.objects.new('c', c); o.location = desde; q = (Vector(a) - Vector(desde)).to_track_quat('-Z', 'Y'); o.rotation_euler = q.to_euler(); o.rotation_euler.rotate_axis('Z', math.radians(giro)); s.sc.collection.objects.link(o); s.sc.camera = o
        for q in bpy.data.objects:
            if q.get('fuego'): q.rotation_euler = (math.radians(90), 0, math.atan2(q.location.y - desde[1], q.location.x - desde[0]) - math.pi / 2)
        if foco: c.dof.use_dof = True; c.dof.focus_distance = foco if isinstance(foco, (int, float)) else (Vector(foco) - Vector(desde)).length; c.dof.aperture_fstop = f
    def revela(s, sale, ancho=1600, alto=900, muestras=64, expo=0.0, grano=.012, tinte=((.92, .97, 1.08), (1.05, 1.0, .92)), brillo=.35, vineta=.42, lluvia=0):
        sc = s.sc; r = sc.render; r.engine = 'CYCLES'; k = sc.cycles; k.samples = int(os.environ.get('MUESTRAS', muestras)); k.use_adaptive_sampling = True; k.adaptive_threshold = .03; k.use_denoising = True; k.denoiser = 'OPENIMAGEDENOISE'; k.max_bounces = 5; k.transparent_max_bounces = 12; k.volume_bounces = 1; k.sample_clamp_indirect = 4
        r.resolution_x, r.resolution_y, r.resolution_percentage = ancho, alto, int(os.environ.get('PORCIENTO', 100)); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = expo; r.image_settings.file_format = 'PNG'
        tmp = '/tmp/alj-' + os.path.basename(sale); r.filepath = tmp + '.png'; bpy.ops.render.render(write_still=True)
        # niebla: una segunda pasada que solo pinta la distancia
        M = bpy.data.materials.new('dist'); M.use_nodes = True; N, E = M.node_tree.nodes, M.node_tree.links; N.remove(N['Principled BSDF']); cd = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = s.lejos; em = N.new('ShaderNodeEmission'); E.new(cd.outputs['View Distance'], mr.inputs[0]); E.new(mr.outputs[0], em.inputs[0]); E.new(em.outputs[0], N['Material Output'].inputs[0])
        for o in list(bpy.data.objects):
            if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith(('humo', 'fuego')): o.hide_render = True
        sc.view_layers[0].material_override = M; sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0; [N2.links.remove(l) for N2 in [sc.world.node_tree] for l in list(N2.links) if l.to_node.name == 'Background']; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
        k.samples = 8; k.use_denoising = False; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0; r.filepath = tmp + '-d.png'; bpy.ops.render.render(write_still=True)
        import json, subprocess; subprocess.run([PY, '-I', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'revela.py'), tmp, sale, json.dumps(dict(niebla=s.niebla, denso=s.denso, grano=grano, tinte=tinte, brillo=brillo, vineta=vineta, lluvia=lluvia))], check=True)
