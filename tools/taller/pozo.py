# AQVILA — brocal de pozo romano (puteal) hecho por medidas en Blender. Pieza de prueba del taller: NO está en el juego.
# Uso: $TALLER/blender/bin/python tools/taller/pozo.py <salida.glb> [ancho_m] [alto_m] [surcos]
# Dibujo propio del proyecto. Forma: tambor de piedra con molduras arriba y abajo sobre una losa; surcos de la cuerda en el borde.
# Las medidas y el número de surcos son licencia de juego.
import bpy, sys, math, random
sal = sys.argv[1]
ancho, alto, surcos = float((sys.argv[2:3] or [1.0])[0]), float((sys.argv[3:4] or [0.75])[0]), int((sys.argv[4:5] or [7])[0])
R, H, LADOS = ancho / 2, alto, 72
bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
random.seed(280)
LOSA = 0.12
# perfil (radio, altura) de fuera a dentro, y luego se da la vuelta
perfil = [(R*1.12, 0), (R*1.12, H*.10), (R*1.05, H*.14), (R*1.0, H*.19), (R*.97, H*.24), (R*.95, H*.5), (R*.97, H*.76), (R*1.0, H*.81),
          (R*1.10, H*.87), (R*1.12, H*.91), (R*1.12, H*.97), (R*1.08, H), (R*.80, H), (R*.76, H*.97), (R*.76, H*.5), (R*.76, 0)]
donde = sorted(random.uniform(0, 2*math.pi) for _ in range(surcos))
v, f = [], []
for i in range(LADOS):
    a = 2*math.pi*i/LADOS
    for j, (r, z) in enumerate(perfil):
        if j in (11, 12, 13):   # borde interior gastado por la cuerda
            for d in donde:
                da = abs((a-d+math.pi) % (2*math.pi)-math.pi)
                z -= (.13 if j > 11 else .05)*R*math.exp(-(da/.06)**2)
        v.append((r*math.cos(a), r*math.sin(a), z+LOSA))
n = len(perfil)
for i in range(LADOS):
    for j in range(n-1):
        a, b = i*n+j, ((i+1) % LADOS)*n+j
        f.append((a, b, b+1, a+1))
me = bpy.data.meshes.new('brocal'); me.from_pydata(v, [], f); me.update()
brocal = bpy.data.objects.new('brocal', me); esc.collection.objects.link(brocal)
def caja(x, y, z, sx, sy, sz, bisel):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, scale=True)
    m = o.modifiers.new('b', 'BEVEL'); m.width = bisel; m.segments = 1; bpy.ops.object.modifier_apply(modifier='b'); return o
partes = [brocal]
L = R*1.75
for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):   # losa en cuatro piezas con junta
    partes.append(caja(sx*L/2, sy*L/2, LOSA/2+random.uniform(-.006, .006), L-.012, L-.012, LOSA, .015))
bpy.ops.mesh.primitive_circle_add(vertices=24, radius=R*.77, fill_type='NGON', location=(0, 0, LOSA+H*.12)); agua = bpy.context.object
bpy.ops.object.select_all(action='DESELECT')
for o in partes+[agua]: o.select_set(True)
# materiales por nudos (luego se hornean en una sola imagen)
def piedra(nombre, claro, oscuro):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; bs = N['Principled BSDF']
    co = N.new('ShaderNodeTexCoord'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 7; no.inputs['Detail'].default_value = 9
    ma = N.new('ShaderNodeMapping'); ma.inputs['Scale'].default_value = (1, 1, 3.5)   # vetas tumbadas del travertino
    ra = N.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .34; ra.color_ramp.elements[1].position = .66
    ra.color_ramp.elements[0].color = (*oscuro, 1); ra.color_ramp.elements[1].color = (*claro, 1)
    nt.links.new(co.outputs['Object'], ma.inputs[0]); nt.links.new(ma.outputs[0], no.inputs['Vector']); nt.links.new(no.outputs[0], ra.inputs[0])
    nt.links.new(ra.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .85; return m
mp, ml = piedra('travertino', (.66, .58, .45), (.40, .33, .23)), piedra('losa', (.42, .38, .31), (.22, .19, .15))
ma = bpy.data.materials.new('agua'); ma.use_nodes = True; ma.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.01, .03, .035, 1)
brocal.data.materials.append(mp); agua.data.materials.append(ma)
for o in partes[1:]: o.data.materials.append(ml)
bpy.context.view_layer.objects.active = brocal; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = 'pozo'
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.01); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
# horneado: color × sombra de contacto, en una imagen de 512
esc.render.engine = 'CYCLES'; esc.cycles.device = 'CPU'; esc.cycles.samples = 48; esc.render.bake.margin = 6
def hornea(tipo, **kw):
    im = bpy.data.images.new(tipo, 512, 512)
    for m in o.data.materials:
        nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.nodes.active = t
    bpy.ops.object.bake(type=tipo, **kw); return im
esc.world = bpy.data.worlds.new('m'); esc.world.light_settings.distance = .6
color, ao = hornea('DIFFUSE', pass_filter={'COLOR'}), hornea('AO')
import numpy as np
c = np.array(color.pixels[:]).reshape(-1, 4); s = np.array(ao.pixels[:]).reshape(-1, 4)[:, :1]
c[:, :3] *= .35+.65*s; c[:, 3] = 1; color.pixels = c.ravel().tolist(); color.pack()
fin = bpy.data.materials.new('pozo'); fin.use_nodes = True; nt = fin.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = color
nt.links.new(t.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = .85
o.data.materials.clear(); o.data.materials.append(fin)
for p in o.data.polygons: p.material_index = 0
bpy.ops.export_scene.gltf(filepath=sal, export_format='GLB', use_selection=True, export_image_format='JPEG', export_jpeg_quality=82, export_yup=True)
o.data.calc_loop_triangles(); print('pozo', len(o.data.loop_triangles), 'triángulos')
