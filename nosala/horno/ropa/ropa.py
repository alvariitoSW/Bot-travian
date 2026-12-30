from lee import *
import scipy.sparse as sp
from scipy.spatial import cKDTree
g=geo('s.cuerpo');P,N,U,I=g['P'],g['N'],g['U'],g['I'];SI,SW=g['SI'],g['SW'];nh=len(hu)
cl=np.load('cl.npy');cen=P[I].mean(1)
B=np.array([[1/3]*3,[.6,.2,.2],[.2,.6,.2],[.2,.2,.6]]);uv=np.einsum('bk,tkc->tbc',B,U[I]);p=(uv%1*H).astype(int)%H;cm=np.median(SC[p[...,1],p[...,0]],1)
W=np.zeros((len(P),nh));
for k in range(4):np.add.at(W,(np.arange(len(P)),SI[:,k]),SW[:,k])
W/=W.sum(1,keepdims=True)
di=lambda *k:W[:,[i for i,h in enumerate(hu) if any(h.startswith(q) for q in k)]].sum(1)
tw=lambda v:v[I].mean(1)
brazo=tw(di('upperarm','lowerarm','wrist'));pierna_=tw(di('lowerleg','foot'));cabe=tw(di('head','neck'))
ratio=cm[:,0]/(cm[:,2]+1e-3);y=cen[:,1]
lino=(ratio<1.32)&(cl!=1)&(cl!=2)
tela=((cl==2)|lino|((cl==0)&(ratio<2.6)))&(y>.60)&(y<1.475)&(np.abs(cen[:,0])<.40)
print('lino/piel ratios: torso',np.percentile(ratio[(y>1.1)&(y<1.3)&(brazo<.1)],[5,50,95]),'muslo',np.percentile(ratio[(y>.56)&(y<.66)],[5,50,95]))
greba=(cl==1)&(pierna_>.5);casco=(cl==1)&(cabe>.5)
# suelta por posicion: vecinos de verdad aunque la malla este cortada por la textura
_,w=np.unique(np.round(P*2e4).astype(int),axis=0,return_inverse=True);w=w.ravel();nw=w.max()+1
J=w[I]
def limpia(s,it=2):# rellena agujeros y quita motas por mayoria de vecinos de triangulo
    s=s.copy()
    for _ in range(it):
        a=np.zeros(nw);c=np.zeros(nw);np.add.at(a,J.ravel(),np.repeat(s.astype(float),3));np.add.at(c,J.ravel(),1.);m=(a/np.maximum(c,1))[J].mean(1);s=np.where(m>.62,True,np.where(m<.38,False,s))
    return s
muslo=(y<.70)&(tw(di('upperleg'))>.3)&(cl!=2)
brz=(brazo>.55)&(cl!=2)&(ratio>1.38)
print('brazo ratio',np.percentile(ratio[(brazo>.9)&(cl==3)],[1,5,50,95]))
tela=limpia(tela&~muslo&~brz,3)&~muslo&~brz
tela&=~((cabe>.35)&(cl!=2)&(ratio>1.32))
greba=limpia(greba,3)|((cl==1)&(y<.66));vg=np.zeros(nw,bool);vg[J[greba].ravel()]=True;greba|=vg[J].all(1);casco=limpia(casco,2)
tela|=(y>.80)&(y<1.425)&(np.abs(cen[:,0])<.26)&(brazo<.55)
from scipy.sparse.csgraph import connected_components as cc
def trozos(m):
    q=J[m];E=np.vstack([q[:,[0,1]],q[:,[1,2]]]);n,l=cc(sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(nw,nw)),False);return l[q[:,0]]
m=~(tela|greba|casco);l=trozos(m);k=np.bincount(l)[l];id_=np.where(m)[0];ch=id_[(k<90)&(y[id_]>.60)&(y[id_]<1.45)];tela[ch]=True
cla=np.zeros(len(I),int);cla[casco]=1;cla[tela]=2;cla[greba]=3
print('casco',casco.sum(),'tela',tela.sum(),'grebas',greba.sum(),'resto',(cla==0).sum())
np.save('cla.npy',cla)

def adj(tr,n):
    E=np.vstack([tr[:,[0,1]],tr[:,[1,2]],tr[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();A.data[:]=1;return A
def borde(tr,n):
    E=np.sort(np.vstack([tr[:,[0,1]],tr[:,[1,2]],tr[:,[2,0]]]),1);u,c=np.unique(E,axis=0,return_counts=True);b=np.zeros(n,bool);b[u[c==1].ravel()]=True;return b
def normales(P,tr):
    f=np.cross(P[tr[:,1]]-P[tr[:,0]],P[tr[:,2]]-P[tr[:,0]]);N=np.zeros_like(P)
    for c in range(3):np.add.at(N,tr[:,c],f)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
Pw=np.zeros((nw,3));Pw[w]=P;Ww=np.zeros((nw,nh));Ww[w]=W;Nw=np.zeros((nw,3));np.add.at(Nw,w,N);Nw/=np.linalg.norm(Nw,axis=1,keepdims=True)+1e-9
def saca(m):# trozo de malla soldada: posiciones, pesos, triangulos
    tr=J[m];tr=tr[(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])];u,i=np.unique(tr,return_inverse=True);return Pw[u].copy(),Ww[u].copy(),i.reshape(-1,3),u
def alisa(P,A,it,fijo=None,k=.6,W=None):
    d=np.asarray(A.sum(1)).ravel();M=sp.diags(1/np.maximum(d,1))@A;Q=P.copy()
    for _ in range(it):
        R=Q+k*(M@Q-Q)
        if fijo is not None:R[fijo]=Q[fijo]
        Q=R
    return Q
