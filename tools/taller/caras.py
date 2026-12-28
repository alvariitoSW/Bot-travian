# AQVILA — foto de cerca de la cara de una persona .glb con cada uno de sus gestos. Uso: $TALLER/blender/bin/python tools/taller/caras.py <carpeta> <persona.glb>
import bpy, sys, math
from mathutils import Vector
sal, pieza = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True); esc = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=pieza); bpy.context.view_layer.update()
ojos = [o for o in bpy.data.objects if o.name.startswith('ojo_')]; c = sum((o.matrix_world @ (sum((Vector(p) for p in o.bound_box), Vector())/8) for o in ojos), Vector())/len(ojos)
def luz(n, pos, e, col, t):
    l = bpy.data.objects.new(n, bpy.data.lights.new(n, 'AREA')); l.data.energy = e; l.data.color = col; l.data.size = t; l.location = c+Vector(pos); l.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); esc.collection.objects.link(l)
luz('fuego', (-.9, -1.1, .35), 26, (1, .72, .42), .5); luz('cielo', (1.2, -.6, .5), 7, (.55, .7, 1), 1.2); luz('contra', (.7, 1.1, .7), 22, (1, .8, .6), .4)
w = bpy.data.worlds.new('m'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .017, .015, 1); esc.world = w
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); esc.collection.objects.link(cam); esc.camera = cam; cam.data.lens = 85
mira = c+Vector((0, .02, -.035)); cam.location = mira+Vector((.27, -.75, .02)); cam.rotation_euler = (mira-cam.location).to_track_quat('-Z', 'Y').to_euler()
esc.render.engine = 'CYCLES'; esc.cycles.device = 'CPU'; esc.cycles.samples = 32; esc.cycles.use_denoising = True; esc.render.resolution_x, esc.render.resolution_y = 480, 600
k = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys][0].data.shape_keys.key_blocks
for g in ['calma']+[x.name for x in k[1:]]:
    for x in k[1:]: x.value = 1 if x.name == g else 0
    esc.render.filepath = f'{sal}/cara-{g}.png'; bpy.ops.render.render(write_still=True)
