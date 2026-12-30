# 3.º paso: la manta. Una sábana de lana cortada en abanico se deja caer sobre los hombros y se asienta sola (telas de Blender, semilla fija). Deja manta.npz.
# Uso: $TALLER/blender/bin/python tela.py <carpeta cruda> [ver]
import bpy, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(AQUI, '../ciclope')]
from util import *
SAL = sys.argv[1]; D = np.load(SAL+'/senta.npz', allow_pickle=True); v, f = D['v'].astype(float), D['f']; orden = list(D['orden']); J = dict(zip(orden, D['J'])); T3 = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
b = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1); NU, NV = 100, 44
def objeto(n, p, t): me = bpy.data.meshes.new(n); me.from_pydata(b(p).tolist(), [], t.tolist()); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o; return o
cu = objeto('cuerpo', v, T3); mo = cu.modifiers.new('d', 'DECIMATE'); mo.ratio = .055; bpy.ops.object.modifier_apply(modifier='d'); cu.modifiers.new('c', 'COLLISION'); cu.collision.thickness_outer = .006; cu.collision.cloth_friction = 22; cu.collision.damping = .6
su = objeto('suelo', np.array([[-3., 0, -3], [3, 0, -3], [3, 0, 3], [-3, 0, 3]]), np.array([[0, 3, 2, 1]])); su.modifiers.new('c', 'COLLISION'); su.collision.thickness_outer = .004; su.collision.cloth_friction = 30
a, h = J['neck01'], J['head']; cn = a+(h-a)*.10; y0 = v[(np.abs(v[:, 0]-a[0]) < .2)&(v[:, 2] < a[2]), 1]; print('cuello', cn.round(3)); u, w = np.meshgrid(np.linspace(0, 1, NU), np.linspace(0, 1, NV)); th = np.radians(-109+u*(109+108)); r0 = .078+.012*np.abs(np.sin(th)); La = .80+.05*np.sin(u*9)+.03*np.sin(u*21); r = r0+w*La; Z = np.random.default_rng(4)
p = np.stack([cn[0]-np.sin(th)*r*-1, cn[1]+.052-.10*w*La*1.+.012*np.cos(th*2)*(1-w)+.004*fb(np.stack([u*9, w*9], -1), 1, 3), cn[2]-np.cos(th)*r], -1).reshape(-1, 3)
i = np.arange((NV-1)*NU).reshape(NV-1, NU)[:, :-1].ravel(); q = np.stack([i, i+1, i+NU+1, i+NU], 1); m = objeto('manta', p, q); g = m.vertex_groups.new(name='pin'); wv = w.ravel(); [g.add([int(k)], float(x), 'REPLACE') for k, x in enumerate(np.where(wv < .001, .9, np.where(wv < .03, .25, np.where((wv < .24)&(np.abs(th.ravel()) > .8), .10*(1-wv/.24), 0)))) if x > 0]
c = m.modifiers.new('t', 'CLOTH'); s = c.settings; s.quality = 9; s.mass = .35; s.tension_stiffness = s.compression_stiffness = 18; s.shear_stiffness = 6; s.bending_stiffness = 1.8; s.bending_damping = 1.2; s.tension_damping = s.compression_damping = 8; s.air_damping = 2.2; s.vertex_group_mass = 'pin'; s.pin_stiffness = .6; k = c.collision_settings; k.collision_quality = 5; k.distance_min = .006; k.use_self_collision = True; k.self_distance_min = .007; k.self_friction = 12; k.friction = 20
FR = 140; sc.frame_end = FR; c.point_cache.frame_end = FR
for fr in range(1, FR+1): sc.frame_set(fr)
dg = bpy.context.evaluated_depsgraph_get(); me = m.evaluated_get(dg).to_mesh(); P = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3)[:, [0, 2, 1]]*[1, 1, -1]; print('manta', P.min(0).round(2), P.max(0).round(2)); np.savez_compressed(SAL+'/manta.npz', p=P.astype('f4'), NU=NU, NV=NV)
if 'ver' in sys.argv: t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); e = (D['ojL']+D['ojR'])/2; ver(SAL+'/v2.png', [(v, T3, None), (P, t, np.tile([.30, .24, .17], (len(P), 1)))], [((0, .75, 6), (0, .42, .1), 1.06), ((5, 1.2, 1.5), (0, .42, .1), 1.06), ((-4, 1.6, 4), (0, .42, .1), 1.06), ((-2, 2.2, -4), (0, .42, .1), 1.06)], (480, 480), m=6)
