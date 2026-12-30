# AQVILA — foto de una o varias piezas .glb con luz de sol, sin tarjeta gráfica (Blender Cycles, limpiador de ruido OIDN).
# Uso: $TALLER/blender/bin/python tools/taller/foto.py <foto.png> <altura de cámara> <pieza.glb> [más.glb]
#   altura de cámara: 0 = a ras de calle, 1 = desde arriba. Es para mirar una pieza; el juego se juzga con el juego.
import bpy, sys, math
from mathutils import Vector
sal, alt, piezas = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
bpy.ops.wm.read_factory_settings(use_empty=True); esc = bpy.context.scene
x = 0; todo = []
for p in piezas:
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); bpy.context.view_layer.update()
    ms = [o for o in bpy.data.objects if o not in antes and o.type == 'MESH']
    pts = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]
    mn, mx = Vector(map(min, *pts)), Vector(map(max, *pts)); an = mx.x-mn.x
    for o in ms: o.matrix_world.translation += Vector((x-mn.x, -(mn.y+mx.y)/2, -max(mn.z, 0)))
    todo.append((an, mx.y-mn.y, mx.z-max(mn.z, 0))); x += an*1.25
ancho, alto = x-todo[-1][0]*.25, max(t[2] for t in todo)
bpy.ops.mesh.primitive_plane_add(size=400, location=(ancho/2, 0, .0)); s = bpy.context.object
m = bpy.data.materials.new('suelo'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.30, .24, .16, 1); s.data.materials.append(m)
w = bpy.data.worlds.new('cielo'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.45, .62, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7; esc.world = w
sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); sol.data.energy = 3.6; sol.data.angle = .01; sol.data.color = (1, .9, .75); sol.rotation_euler = (math.radians(50), 0, math.radians(-38)); esc.collection.objects.link(sol)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); esc.collection.objects.link(cam); esc.camera = cam; cam.data.lens = 38
mira = Vector((ancho/2, 0, alto*.45)); d = max(ancho, alto*1.4)*1.25
cam.location = mira+Vector((d*.35, -d*(1-.35*alt), d*(.04+.75*alt))); cam.rotation_euler = (mira-cam.location).to_track_quat('-Z', 'Y').to_euler()
esc.render.engine = 'CYCLES'; esc.cycles.device = 'CPU'; esc.cycles.samples = 40; esc.cycles.use_denoising = True; esc.view_settings.view_transform = 'AgX'
esc.render.resolution_x, esc.render.resolution_y = 1280, 720; esc.render.filepath = sal; bpy.ops.render.render(write_still=True)
