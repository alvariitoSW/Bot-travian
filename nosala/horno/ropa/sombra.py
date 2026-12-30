# 5.º paso: la luz que no entra. Cuánto cielo ve cada punto de la piel (cuencas de los ojos, bajo la nariz, entre los labios y los dedos) y por dónde es fina (orejas, aletas de la nariz). Necesita embreex y trimesh. Escribe sombra.npz.
import numpy as np,pickle,trimesh;from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
Z=np.load('persona.npz',allow_pickle=True);P=Z['P'];F=Z['F'];P0=P[:13380];T=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])])
ojo=[]# los ojos, como dos bolas: tapan la luz del borde de los párpados
for l in 'lr':
    v=P[Z[l]];c=(v.max(0)+v.min(0))/2;r=np.ptp(v,0).max()/2;s=trimesh.creation.icosphere(3,r*.985);s.apply_translation(c);ojo.append(s)
me=trimesh.util.concatenate([trimesh.Trimesh(P0,T,process=False),*ojo]);R=RI(me)
nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
fn=np.cross(P0[T[:,1]]-P0[T[:,0]],P0[T[:,2]]-P0[T[:,0]]);N=np.zeros_like(P0);[np.add.at(N,T[:,q],fn) for q in range(3)];N=nor(N)
def ao(X,Nn,n=40,lar=.09,sem=1):
    g=np.random.default_rng(sem);s=np.zeros(len(X));t1=nor(np.cross(Nn,np.where(np.abs(Nn[:,:1])>.8,[[0,1.,0]],[[1.,0,0]])));t2=np.cross(Nn,t1)
    for k in range(n):
        u=(k+g.random(len(X)))/n;f=2*np.pi*((k*.618034+g.random(len(X))*.15)%1);r=np.sqrt(u);d=t1*(r*np.cos(f))[:,None]+t2*(r*np.sin(f))[:,None]+Nn*np.sqrt(1-u)[:,None];h=np.full(len(X),9.)
        loc,ir,_=R.intersects_location(X+Nn*.0004,d,multiple_hits=False);h[ir]=np.linalg.norm(loc-X[ir],axis=1);s+=np.clip(h/lar,0,1)**.6
    return s/n
A=pickle.load(open('atlas.pkl','rb'));fi,ba,TR=A['fi'][::2,::2],A['ba'][::2,::2],A['TR'];M=fi>=0;t=fi[M];b=ba[M].astype(float);V=np.stack([F[TR[:,0],TR[:,j]] for j in(1,2,3)],1)[t];X=np.einsum('nk,nkc->nc',b,P0[V]);Nn=nor(np.einsum('nk,nkc->nc',b,N[V]))
o=np.zeros(fi.shape,np.float32)
import concurrent.futures as cf
K=np.array_split(np.arange(len(X)),12);v=np.concatenate([ao(X[k],Nn[k]) for k in K]);o[M]=v
# finura: lo que hay de piel hacia dentro
L,ir,_=R.intersects_location(P0-N*.0012,-N,multiple_hits=False);h=np.full(len(P0),.05);h[ir]=np.linalg.norm(L-P0[ir],axis=1);fino=np.clip(1-(h-.003)/.012,0,1)
np.savez('sombra.npz',ao=o,fino=fino,aov=ao(P0,N,60));print('sombra',v.mean(),v.min(),'fino',(fino>.3).sum())
