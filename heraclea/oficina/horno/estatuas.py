# Las esculturas de Nosala, ligeras y con su sombra en los vértices, para ponerlas de estatua: python estatuas.py <salida.glb> nombre=archivo.glb,altura,caras,giro ...
# Los originales y el resultado son privados: no van al repositorio.
import bpy,sys,math,numpy as np;from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;OB=[]
for a in sys.argv[2:]:
    n,r=a.split('=');f,h,c,g=r.split(',');ya=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);nu=[o for o in bpy.data.objects if o not in ya];me=[o for o in nu if o.type=='MESH']
    for o in bpy.data.objects:o.select_set(o in me)
    bpy.context.view_layer.objects.active=me[0]
    if len(me)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');o.rotation_mode='XYZ';o.rotation_euler.z+=float(g);bpy.ops.object.transform_apply()
    for m in list(o.modifiers):o.modifiers.remove(m)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0005);bpy.ops.object.mode_set(mode='OBJECT')
    d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,float(c)/len(o.data.polygons));bpy.ops.object.modifier_apply(modifier='d')
    v=np.array([x.co[:] for x in o.data.vertices]);lo,hi=v.min(0),v.max(0);k=float(h)/(hi[2]-lo[2]);o.scale=(k,k,k);o.location=(-(lo[0]+hi[0])/2*k,-(lo[1]+hi[1])/2*k,-lo[2]*k);bpy.ops.object.transform_apply();o.name=n;o.data.name=n;bpy.ops.object.shade_smooth()
    while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.materials.clear();m=bpy.data.materials.new(n);m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.8,.8,.8,1);o.data.materials.append(m);o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons));print(n,len(o.data.polygons),o.dimensions[:],flush=True);OB.append(o)
    for q in nu:
        try:
            if q!=o:bpy.data.objects.remove(q)
        except ReferenceError:pass
S.render.engine='CYCLES';S.cycles.samples=64;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.70,.86,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
bpy.ops.mesh.primitive_plane_add(size=40);pl=bpy.context.object;s=bpy.data.lights.new('s','SUN');s.energy=3.4;s.color=(1,.84,.62);s.angle=.3;so=bpy.data.objects.new('s',s);so.rotation_euler=Vector((-.45,.62,-.9)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(so)
b=S.render.bake;b.target='VERTEX_COLORS';b.use_pass_color=False
for o in OB:
    for q in OB:q.hide_render=q!=o
    for q in bpy.data.objects:q.select_set(q==o)
    bpy.context.view_layer.objects.active=o;c=o.data.color_attributes.new('Color','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=c;bpy.ops.object.bake(type='DIFFUSE');a=np.empty(len(c.data)*4,np.float32);c.data.foreach_get('color',a);a=a.reshape(-1,4);a[:,:3]=np.clip(a[:,:3]/2,0,1);a[:,3]=1;c.data.foreach_set('color',a.ravel())
for q in bpy.data.objects:q.select_set(q in OB)
bpy.ops.export_scene.gltf(filepath=sys.argv[1],use_selection=True,export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_yup=True)
