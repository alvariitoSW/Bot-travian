# AQVILA — una persona con esqueleto y tres gestos de la cara, hecha sin IA con MPFB (MakeHuman para Blender). Prueba del taller: NO está en el juego.
# Uso: $TALLER/blender/bin/python tools/taller/persona.py <salida.glb>      (antes: bash tools/taller/instala.sh)
# Licencias: el programa MPFB es GPL-3.0 y se queda en el taller; el cuerpo que produce sale de datos CC0, así que sirve para el juego.
# Lo que MPFB NO trae de serie y habría que hacer: ropa de época, pelo y piel detallada.
import bpy, sys, math, os
import numpy as np
from mathutils import Vector
sal = sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
DAT = LocationService.get_mpfb_data('targets'); TEX = LocationService.get_mpfb_data('textures')
d = TargetService.get_default_macro_info_dict()
d.update(gender=1.0, age=.45, muscle=.66, weight=.45, proportions=.8, height=.45); d['race'] = dict(asian=0, caucasian=1, african=0)
o = HumanService.create_human(macro_detail_dict=d); bpy.context.view_layer.objects.active = o
def pon(ruta, peso): TargetService.load_target(o, os.path.join(DAT, ruta+'.target.gz'), weight=peso)
for r, p in (('nose/nose-hump-incr', .25), ('chin/chin-prominent-incr', .3), ('chin/chin-width-incr', .25), ('chin/chin-jaw-drop-decr', .2)):
    if os.path.exists(os.path.join(DAT, r+'.target.gz')): pon(r, p)
TargetService.bake_targets(o)
rig = HumanService.add_builtin_rig(o, 'game_engine')
# gestos: cada uno mezcla varios músculos en una sola forma
U = 'expression/units/caucasian/'
GESTOS = {
 'ira': {'eyebrows-left-down': 1, 'eyebrows-right-down': 1, 'eye-left-slit': .5, 'eye-right-slit': .5, 'nose-left-elevation': .6, 'nose-right-elevation': .6, 'mouth-compression': .6, 'mouth-depression': .5},
 'pena': {'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1, 'eye-left-closure': .35, 'eye-right-closure': .35, 'mouth-depression': .4, 'mouth-protusion': .1},
 'habla': {'mouth-open': .22, 'eyebrows-left-up': .4, 'eyebrows-right-up': .4}}
if not o.data.shape_keys: o.shape_key_add(name='Basis', from_mix=False)
base = np.empty(len(o.data.vertices)*3); o.data.shape_keys.key_blocks[0].data.foreach_get('co', base)
formas = {}
for g, us in GESTOS.items():
    antes = {k.name for k in o.data.shape_keys.key_blocks}; s = base.copy()
    for u, p in us.items(): pon(U+u, p)
    for k in [k for k in o.data.shape_keys.key_blocks if k.name not in antes]:
        c = np.empty_like(base); k.data.foreach_get('co', c); s += (c-base)*k.value; o.shape_key_remove(k)
    formas[g] = s
for g, s in formas.items():
    k = o.shape_key_add(name=g, from_mix=False); k.data.foreach_set('co', s); k.value = 0; assert np.abs(s-base).max() > 1e-4, g
# ojos nuevos: esfera con pupila, iris y blanco (la malla auxiliar de MakeHuman es muy basta)
nom = {g.index: g.name for g in o.vertex_groups}
def grupo(n): return [v.index for v in o.data.vertices if any(nom[x.group] == n and x.weight > .5 for x in v.groups)]
mat = {}
for n, c, r in (('blanco', (.62, .57, .52), .3), ('iris', (.10, .055, .025), .2), ('pupila', (.004, .004, .004), .1)):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; mat[n] = m
ojos = []
for lado in 'lr':
    p = np.array([o.data.vertices[i].co for i in grupo('helper-%s-eye' % lado)]); c = (p.min(0)+p.max(0))/2; r = (p.max(0)-p.min(0))[0]/2
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=24, radius=r, location=c, rotation=(math.pi/2, 0, 0)); e = bpy.context.object; e.name = 'ojo_'+lado
    for n in ('blanco', 'iris', 'pupila'): e.data.materials.append(mat[n])
    for f in e.data.polygons:
        a = math.degrees(math.acos(max(-1, min(1, f.center.normalized().z)))); f.material_index = 2 if a < 9 else 1 if a < 25 else 0; f.use_smooth = True
    bpy.ops.object.transform_apply(); h = e.vertex_groups.new(name='head'); h.add(range(len(e.data.vertices)), 1, 'REPLACE'); ojos.append(e)
# fuera la malla auxiliar
import bmesh
for m in [m for m in o.modifiers if m.type == 'MASK']: o.modifiers.remove(m)
cuerpo = set(grupo('body')); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.index not in cuerpo], context='VERTS'); bm.to_mesh(o.data); bm.free()
# piel sencilla: tono, manchas suaves y labios (máscara de MPFB), horneada en una imagen
m = bpy.data.materials.new('piel'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .55
no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 14; no.inputs['Detail'].default_value = 8; co = N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'], no.inputs['Vector'])
ra = N.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .3; ra.color_ramp.elements[1].position = .7; ra.color_ramp.elements[0].color = (.40, .19, .11, 1); ra.color_ramp.elements[1].color = (.56, .31, .19, 1); L.new(no.outputs[0], ra.inputs[0])
im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, 'mpfb_lips.jpg')); im.image.colorspace_settings.name = 'Non-Color'
mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; A = [s for s in mx.inputs if s.type == 'RGBA']; L.new(im.outputs[0], mx.inputs[0]); L.new(ra.outputs[0], A[0]); A[1].default_value = (.33, .10, .075, 1); L.new([s for s in mx.outputs if s.type == 'RGBA'][0], b.inputs['Base Color'])
o.data.materials.clear(); o.data.materials.append(m)
for f in o.data.polygons: f.material_index = 0; f.use_smooth = True
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
esc = bpy.context.scene; esc.render.engine = 'CYCLES'; esc.cycles.device = 'CPU'; esc.cycles.samples = 4
piel = bpy.data.images.new('piel', 1024, 1024); t = N.new('ShaderNodeTexImage'); t.image = piel; N.active = t
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}); piel.pack(); L.new(t.outputs[0], b.inputs['Base Color'])
for e in ojos:
    e.parent = rig; e.modifiers.new('rig', 'ARMATURE').object = rig
    if 'head' not in rig.data.bones: raise SystemExit('No hay hueso «head»: '+', '.join(x.name for x in rig.data.bones))
o.name = 'cuerpo'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=sal, export_format='GLB', use_selection=True, export_image_format='JPEG', export_jpeg_quality=85, export_morph=True, export_skins=True, export_morph_normal=False)
print('persona', len(o.data.polygons), 'caras,', len(rig.data.bones), 'huesos, gestos:', ', '.join(GESTOS))
