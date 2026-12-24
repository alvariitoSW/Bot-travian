"""Genera un taller editable y mide en metros los golpes de espada, lanza y sarisa.
Primero ejecutar gestos.mjs. Blender -b --factory-startup --python-exit-code 1
--python tools/blender/contacto.py -- ../taller-3d/medidas
"""
import sys
import json
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector

destino = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
raiz = Path(__file__).resolve().parents[2]
assets = raiz / 'assets/soldados'
bpy.ops.wm.read_factory_settings(use_empty=True)
escena = bpy.context.scene
escena.render.fps = 30
escena.frame_start, escena.frame_end = 1, 31
escena.timeline_markers.new('Armar', frame=11)
escena.timeline_markers.new('Contacto', frame=15)
escena.timeline_markers.new('Recoger', frame=19)
medidas = {}


def material(nombre, color):
    m = bpy.data.materials.new(nombre)
    m.diffuse_color = (*color, 1)
    return m


bronce = material('Bronce', (.65, .35, .08))
azul = material('Añil', (.06, .16, .29))
arcilla = material('Arcilla', (.6, .49, .33))


def soldado(nombre, x):
    j = json.loads((assets / (nombre + '.json')).read_text())
    b = (assets / (nombre + '.bin')).read_bytes()
    mov = json.loads((destino / (nombre + '.json')).read_text())
    n = j['verts']

    def datos(k, tipo, m, d):
        return np.frombuffer(b, tipo, m*d, offset=j['off'][k]).reshape(m, d)

    pos = np.column_stack((datos('pos', '<f4', n, 3), np.ones(n, 'f')))
    si = datos('si', 'u1', n, 4)
    sw = datos('sw', 'u1', n, 4).astype('f') / 255
    idx = datos('idx', '<u4' if j['idx32'] else '<u2', j['tris'], 3)
    caras, mats, punta, off = [], [], None, 0
    lanza = mov['hoja'] == 'lanza_punta'
    for k, total in j['piezas'].items():
        tris = idx[off:off+total]
        off += total
        if k == mov['hoja']:
            punta = np.unique(tris)
        if k.startswith('pilum') or (k.startswith('espada') and lanza != k.startswith('espada_env')) or (k.startswith('lanza') and not lanza):
            continue
        caras.extend(tris.tolist())
        mats.extend([2 if k.startswith('escudo') else 1 if k.startswith(('espada','lanza','yelmo','greba')) else 0]*total)
    assert punta is not None
    acciones = {}
    for clave, frames in mov['clips'].items():
        M = np.asarray(frames, dtype='f').reshape(len(frames), len(j['huesos']), 3, 4)

        def deforma(f, v):
            return sum(np.einsum('ijk,ik->ij', M[f, si[v, i]], pos[v]) * sw[v, i:i+1] for i in range(4))

        # Distancia desde el eje del soldado hasta el extremo de su arma, a 30 Hz.
        z = [round(float(deforma(f, punta)[:, 2].max()), 4) for f in range(len(M))]
        assert len(z) == 31 and max(z) > .65 and np.isfinite(z).all()
        acciones[clave] = z
        if len(acciones) > 1:
            continue
        malla = bpy.data.meshes.new(nombre)
        malla.from_pydata(pos[:, :3].tolist(), [], caras)
        for mat in (arcilla, bronce, azul):
            malla.materials.append(mat)
        malla.polygons.foreach_set('material_index', np.asarray(mats, dtype=np.int32))
        obj = bpy.data.objects.new(nombre + ' · ' + clave, malla)
        escena.collection.objects.link(obj)
        obj.location.x = x
        obj['arma'] = mov['hoja']
        obj.shape_key_add(name='Base')
        for f in range(len(M)):
            xyz = deforma(f, slice(None))
            assert np.isfinite(xyz).all()
            xyz = np.ascontiguousarray(xyz[:, [0, 2, 1]])
            xyz[:, 1] *= -1
            key = obj.shape_key_add(name=f'Golpe {f+1:02d}', from_mix=False)
            key.data.foreach_set('co', xyz.ravel())
            for delta in (-1, 0, 1):
                key.value = float(delta == 0)
                key.keyframe_insert(data_path='value', frame=1+f+delta)
    medidas[nombre] = acciones


for i, unidad in enumerate(('hastatus', 'galo', 'triario', 'hoplita', 'falangita')):
    soldado(unidad, (i-2)*1.95)
bpy.ops.object.camera_add(location=(7, -15, 6))
camara = bpy.context.object
camara.rotation_euler = (Vector((0, -.5, 1))-camara.location).to_track_quat('-Z', 'Y').to_euler()
camara.data.lens = 44
escena.camera = camara
escena.render.engine = 'BLENDER_WORKBENCH'
escena.display.shading.color_type = 'MATERIAL'
escena.display.shading.show_cavity = True
escena.frame_set(15)
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        area.spaces.active.region_3d.view_perspective = 'CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=str(destino / 'AQVILA-Golpes.blend'), compress=True)
(destino / 'trayectorias.js').write_text(
    '// Generado con tools/blender/contacto.py. Alcance en metros por fotograma a 30 Hz.\n'
    'export const TRAYECTORIAS = ' + json.dumps(medidas, indent=2).replace(',\n      ', ', ').replace('[\n      ', '[').replace('\n    ]', ']') + ';\n', encoding='utf8')
