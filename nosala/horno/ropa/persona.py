# 1.º paso del cuerpo desnudo: un hombre de veintitantos de MPFB / MakeHuman (datos CC0), entero, con dedos. Deja persona.npz en la carpeta de trabajo.
# Uso: <taller con Blender 5.3 y MPFB>/bin/python persona.py
import bpy,sys,os,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
TD=LS.get_mpfb_data('targets')
FO={'nose/nose-greek-incr':.55,'nose/nose-hump-incr':.12,'nose/nose-point-width-decr':.25,'nose/nose-scale-vert-incr':.15,'head/head-rectangular':.35,'head/head-fat-decr':.35,'chin/chin-prominent-incr':.25,'chin/chin-width-incr':.20,'chin/chin-bones-incr':.35,'cheek/l-cheek-bones-incr':.45,'cheek/l-cheek-volume-decr':.45,'eyebrows/eyebrows-trans-down':.25,'eyebrows/eyebrows-trans-forward':.35,'mouth/mouth-lowerlip-volume-incr':.15,'neck/neck-scale-horiz-incr':.25,'hands/l-hand-fingers-diameter-incr':.25,'hands/l-hand-scale-incr':.15,'arms/l-lowerarm-muscle-incr':.35,'arms/l-upperarm-muscle-incr':.25,'legs/l-lowerleg-muscle-incr':.35}
d=TS.get_default_macro_info_dict();d.update(gender=1.,age=.56,muscle=.78,weight=.40,height=.55,proportions=.7,race=dict(african=.05,caucasian=.85,asian=.10));o=HS.create_human(macro_detail_dict=d);bpy.context.view_layer.objects.active=o
for r,p in FO.items():
    for r_ in ([r] if '/l-' not in r else [r,r.replace('/l-','/r-')]):
        f=os.path.join(TD,r_+'.target.gz')
        if os.path.exists(f):TS.load_target(o,f,weight=p)
        else:print('FALTA',r_)
TS.bake_targets(o);rig=HS.add_builtin_rig(o,'default');m=o.data;n=len(m.vertices);yu=lambda v:np.stack([v[...,0],v[...,2],-v[...,1]],-1);P=np.empty(n*3);m.vertices.foreach_get('co',P);P=yu(P.reshape(-1,3))
hu=[b.name for b in rig.data.bones];pa=[hu.index(b.parent.name) if b.parent else -1 for b in rig.data.bones];Ca=yu(np.array([list(b.head_local) for b in rig.data.bones]));Co=yu(np.array([list(b.tail_local) for b in rig.data.bones]))
nb={g.index:g.name for g in o.vertex_groups};W=np.zeros((n,len(hu)));cu=np.zeros(n,bool);oj={'l':[],'r':[]}
for v in m.vertices:
    for x in v.groups:
        k=nb[x.group]
        if k in hu:W[v.index,hu.index(k)]+=x.weight
        elif x.weight>.5:
            if k=='body':cu[v.index]=True
            if k in('helper-l-eye','helper-r-eye'):oj[k[7]].append(v.index)
W/=np.maximum(W.sum(1,keepdims=True),1e-9);F=[];UV=[];uv=m.uv_layers.active.data
for f in m.polygons:
    if cu[f.vertices[0]] and len(f.vertices)==4:F.append(list(f.vertices));UV.append([list(uv[l].uv) for l in f.loop_indices])
y0,y1=P[cu,1].min(),P[cu,1].max();k=1.78/(y1-y0);P,Ca,Co=[(q-[0,y0,0])*k for q in(P,Ca,Co)]
np.savez('persona.npz',P=P,W=W,F=np.array(F),UV=np.array(UV),hu=hu,pa=pa,Ca=Ca,Co=Co,l=oj['l'],r=oj['r']);print(n,cu.sum(),len(F),len(hu),'uv',np.array(UV).min(),np.array(UV).max());print(hu)
