from lee import *
g=geo('s.cuerpo');P,N,U,I=g['P'],g['N'],g['U'],g['I']
# muestreo en 7 puntos de cada triangulo
B=np.array([[1/3]*3,[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]])
uv=np.einsum('bk,tkc->tbc',B,U[I]);p=(uv%1*H).astype(int)%H;c=SC[p[...,1],p[...,0]];o=SO[p[...,1],p[...,0]]
met=o[...,2].mean(1);cm=np.median(c,1);cen=P[I].mean(1)
print('rango y',P[:,1].min(),P[:,1].max());print('aQ',np.unique(g['Q'][:,0]),np.unique(g['Q'][:,1])[:5])
rojo=(cm[:,0]>cm[:,1]*1.9)&(cm[:,0]>cm[:,2]*1.9);claro=(cm.min(1)>.33)&(cm[:,0]<cm[:,2]*1.75)
cl=np.full(len(I),0);cl[met>.45]=1;cl[(met<=.45)&rojo]=2;cl[(met<=.45)&~rojo&claro]=3
for k in range(4):print(k,(cl==k).sum())
pal=np.array([[.8,.6,.45],[.8,.65,.2],[.7,.1,.1],[.9,.9,.95]])
# componentes por posicion soldada
key=np.round(P*2e4).astype(int);_,w=np.unique(key,axis=0,return_inverse=True);w=w.ravel()
Pt=P[I].reshape(-1,3);Nt=N[I].reshape(-1,3);It=np.arange(len(I)*3).reshape(-1,3);Ct=np.repeat(pal[cl],3,0)
guarda([dib([(Pt,Nt,It,Ct)],gi=a) for a in (.4,1.7,3.5)],'clases.jpg')
import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
nw=w.max()+1;J=w[I];E=np.vstack([J[:,[0,1]],J[:,[1,2]]]);n,lab=cc(sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(nw,nw)),False)
tl=lab[J[:,0]];print('componentes',n)
for k in np.argsort(-np.bincount(tl))[:40]:
    q=tl==k;print(k,q.sum(),'y',cen[q][:,1].min().round(2),cen[q][:,1].max().round(2),'x',cen[q][:,0].min().round(2),cen[q][:,0].max().round(2),'clases',np.bincount(cl[q],minlength=4))
np.save('cl.npy',cl);np.save('comp.npy',tl)
