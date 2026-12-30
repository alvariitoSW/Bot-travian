# 1.º paso de la cabeza sin casco: un hombre de veintitantos de MPFB / MakeHuman (datos CC0), puesto donde va la cara del soldado. Deja cab.npz en la carpeta de trabajo.
# Uso: <taller con Blender 5.3 y MPFB>/bin/python cabeza.py
import bpy,sys,os,json,numpy as np;from scipy.spatial import cKDTree;from collections import defaultdict
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lee import geo,hu
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
TD=LS.get_mpfb_data('targets')
FO={'nose/nose-greek-incr':.55,'nose/nose-hump-incr':.12,'nose/nose-point-width-decr':.25,'nose/nose-scale-vert-incr':.15,'head/head-rectangular':.35,'head/head-fat-decr':.35,'chin/chin-prominent-incr':.25,'chin/chin-width-incr':.20,'chin/chin-bones-incr':.35,'cheek/l-cheek-bones-incr':.45,'cheek/l-cheek-volume-decr':.45,'eyebrows/eyebrows-trans-down':.25,'eyebrows/eyebrows-trans-forward':.35,'mouth/mouth-lowerlip-volume-incr':.15,'neck/neck-scale-horiz-incr':.25}
d=TS.get_default_macro_info_dict();d.update(gender=1.,age=.56,muscle=.72,weight=.42,height=.55,proportions=.7,race=dict(african=.05,caucasian=.85,asian=.10));o=HS.create_human(macro_detail_dict=d);bpy.context.view_layer.objects.active=o
for r,p in FO.items():
    for r_ in ([r] if '/l-' not in r else [r,r.replace('/l-','/r-')]):TS.load_target(o,os.path.join(TD,r_+'.target.gz'),weight=p)
TS.bake_targets(o);rig=HS.add_builtin_rig(o,'default');m=o.data;n=len(m.vertices);P=np.empty(n*3);m.vertices.foreach_get('co',P);P=P.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
pa={b.name:b.parent.name if b.parent else None for b in rig.data.bones};nb={g.index:g.name for g in o.vertex_groups};W=np.zeros((n,len(hu)));G=defaultdict(lambda:np.zeros(n,bool))
def hueso(k):
    while k and k not in hu:k=pa.get(k)
    return hu.index(k or 'root')
for v in m.vertices:
    for x in v.groups:
        k=nb[x.group]
        if k in pa:W[v.index,hueso(k)]+=x.weight
        elif x.weight>.5:G[k][v.index]=True
W/=np.maximum(W.sum(1,keepdims=True),1e-9);cu=G['body'];cab=W[:,[i for i,h in enumerate(hu) if h=='head' or h.startswith('neck')]].sum(1)
F=[list(f.vertices) for f in m.polygons if cu[f.vertices[0]]];T=np.array([t for f in F for t in ([f[0],f[1],f[2]],[f[0],f[2],f[3]]) if len(f)==4])
y0,y1=P[cu,1].min(),P[cu,1].max();P=(P-[0,y0,0])*(1.78/(y1-y0));print('cabeza de MPFB',cab.__gt__(.5).sum())
# --- la cara del soldado manda dónde va: se encaja (giro, sitio y tamaño), tirando lo que no casa, que son las carrilleras ---
g=geo('s.cuerpo');SP=g['P'];cla=np.load('cla.npy');us=np.unique(g['I'][cla==0]);w_=np.zeros((len(SP),len(hu)));[np.add.at(w_,(np.arange(len(SP)),g['SI'][:,k]),g['SW'][:,k]) for k in range(4)];hs=w_[:,[hu.index('head'),hu.index('neck03')]].sum(1);q=SP[us][(hs[us]>.5)&(SP[us][:,1]<1.60)];cara=q[q[:,2]>.035]
hd=np.where(cu&(cab>.5))[0];A=P[hd];e=A[A[:,1]>A[:,1].max()-.16];nz=e[e[:,2].argmax()];nzs=cara[(cara[:,1]>1.52)&(cara[:,1]<1.575)];nzs=nzs[nzs[:,2].argmax()];print('nariz',nz.round(3),nzs.round(3));R=np.eye(3);s=1.;t=nzs-nz
for it in range(80):
    X=(A@R.T)*s+t;d_,i=cKDTree(X).query(cara);k=d_<=np.quantile(d_,.62);a,b=A[i[k]],cara[k];ca,cb=a.mean(0),b.mean(0);U,S_,Vt=np.linalg.svd((b-cb).T@(a-ca));D=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);R=U@D@Vt;s=np.clip((S_*np.diag(D)).sum()/((a-ca)**2).sum(),.94,1.12);t=cb-s*R@ca
print('encaje mm',(np.sort(d_)*1000)[[0,len(d_)//2,-1]].round(1),'tamaño',s.round(3),'giro',np.degrees(np.arccos((np.trace(R)-1)/2)).round(1));P=(P@R.T)*s+t
c=P[T].mean(1);k=(c[:,1]>1.30)&((cab[T]>.5).all(1)|(np.abs(c[:,0]-.02)<.145)&(c[:,1]<1.5));T=T[k];oj={}
for z in 'lr':u=np.where(G[f'helper-{z}-eye'])[0];oj[z]=np.r_[(P[u].max(0)+P[u].min(0))/2,np.ptp(P[u],0).max()/2]
u,i=np.unique(T,return_inverse=True);np.savez('cab.npz',P=P[u],W=W[u],T=i.reshape(-1,3),R=R,l=oj['l'],r=oj['r'],s=s);print(len(u),len(T),oj)
