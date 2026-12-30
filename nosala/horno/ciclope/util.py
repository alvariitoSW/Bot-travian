# Lo común a los guiones del cíclope: ruido con semilla fija, giros, normales y un visor rápido de barro (Blender, solo para mirar mientras se trabaja).
import numpy as np
nor = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x, float)-a)/(b-a), 0, 1))
mez = lambda a, b, k: a*(1-np.asarray(k)[..., None])+b*np.asarray(k)[..., None]
def giro(e, a):
    e = nor(np.asarray(e, float)); K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
gx, gy, gz = (lambda a: giro([1, 0, 0], np.radians(a))), (lambda a: giro([0, 1, 0], np.radians(a))), (lambda a: giro([0, 0, 1], np.radians(a)))
def rv(p, s=0):
    p = np.asarray(p, float)+s*13.7; i = np.floor(p); t = p-i; t = t*t*(3-2*t); r = 0; n = p.shape[-1]; m = np.array([127.1, 311.7, 74.7])[:n]
    for k in range(2**n): d = np.array([k >> j & 1 for j in range(n)]); h = np.sin((i+d)@m)*43758.5453; r = r+(h-np.floor(h))*np.prod(np.where(d, t, 1-t), -1)
    return r
def fb(p, f, s=0, o=4): return sum(rv(np.asarray(p)*f*2**k, s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def normales(p, t, n=None):
    f = np.cross(p[t[:, 1]]-p[t[:, 0]], p[t[:, 2]]-p[t[:, 0]]); o = np.zeros((n or len(p), 3))
    for k in range(3): np.add.at(o, t[:, k], f)
    return nor(o)
def ver(sal, piezas, vistas, tam=(700, 900), color=(.45, .42, .38), m=6):
    """piezas = [(p, t, color por punto o None)], vistas = [(ojo, a donde mira, alto que abarca en metros)]"""
    import bpy
    from PIL import Image
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    b = lambda v: np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1); sc = bpy.context.scene
    for p, t, c in piezas:
        me = bpy.data.meshes.new('v'); me.from_pydata(b(p).tolist(), [], t.tolist()); me.shade_smooth(); o = bpy.data.objects.new('v', me); sc.collection.objects.link(o); mt = bpy.data.materials.new('v'); mt.use_nodes = True; bs = mt.node_tree.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = .75
        if c is not None:
            a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1))], 1).astype('f4').ravel()); n = mt.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'c'; mt.node_tree.links.new(n.outputs[0], bs.inputs['Base Color'])
        else: bs.inputs['Base Color'].default_value = (*color, 1)
        me.materials.append(mt)
    for d, e, c in (((.6, .5, -.65), 3.2, (1, .93, .85)), ((-.9, .2, -.1), .8, (.6, .75, 1)), ((.2, -.6, .6), .9, (.8, .85, 1))):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = c; l.angle = .15; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o)
        from mathutils import Vector
        o.rotation_euler = Vector(b(np.array(d, float))*[1, 1, -1] if False else (-d[0], d[2]*-1*-1, -abs(d[1]))).to_track_quat('-Z', 'Y').to_euler()
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = m; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 2; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.12, .13, .15, 1); sc.render.resolution_x, sc.render.resolution_y = tam; sc.view_settings.view_transform = 'Standard'; fs = []
    for i, (e, a, h) in enumerate(vistas):
        from mathutils import Vector
        c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = h*max(1, tam[0]/tam[1]); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); e, a = b(np.array(e, float)), b(np.array(a, float)); o.location = e; o.rotation_euler = Vector(a-e).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o; f = f'{sal}.{i}.png'; sc.render.filepath = f; bpy.ops.render.render(write_still=True); fs.append(Image.open(f).convert('RGB'))
    W = sum(f.width for f in fs); im = Image.new('RGB', (W, tam[1])); x = 0
    for f in fs: im.paste(f, (x, 0)); x += f.width
    im.save(sal)
