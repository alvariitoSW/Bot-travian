# 4.º paso: las hojas de textura. El cuerpo va en una de 2048 y la cara, sola, en otra de 1024 (LC), más tupida en el centro (ojos, nariz y boca) que en los lados.
# Coge las islas de MPFB que hacen falta (media persona: el otro lado usa las mismas), las recoloca en 2048 y apunta qué punto del cuerpo cae en cada texel. Deja atlas.pkl.
from lee import *;import pickle
Z=np.load('persona.npz',allow_pickle=True);F,UV,W,hn,P0=Z['F'],Z['UV'],Z['W'][:13380],list(Z['hu']),Z['P'][:13380];Ca,Co=Z['Ca'],Z['Co'];LAD=2048
from scipy.spatial import cKDTree
import os
Ps=np.load('persona0.npz',allow_pickle=True)['P'][:13380] if os.path.exists('persona0.npz') else P0# la cara ya no es simétrica: las parejas se buscan en la de antes
d,ESP=cKDTree(Ps).query(Ps*[-1,1,1]);print('espejo mm',(d.max()*1000).round(2))
gr=lambda h:'mano' if h.startswith(('wrist','finger','metac')) else 'brazo' if h.startswith(('upperarm','lowerarm','shoulder','clav')) else 'pierna' if h.startswith(('upperleg','lowerleg','pelvis')) else 'pie' if h.startswith(('foot','toe')) else 'cuello' if h.startswith('neck') else 'tronco' if h.startswith(('spine','root','breast')) else 'cara'
NG=['mano','brazo','pierna','pie','cuello','tronco','cara'];GW=np.stack([W[:,[i for i,h in enumerate(hn) if gr(h)==g]].sum(1) for g in NG],1);G=GW.argmax(1)
cu=UV.mean(1);cx=P0[F].mean(1);pes=lambda g:GW[F,NG.index(g)].mean(1);H0=(cu[:,1]>.138)&(cu[:,0]<.64)&~((cu[:,0]<.16)&(cu[:,1]>.54)&(cu[:,1]<.64))
import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
_,wu=np.unique(np.round(UV.reshape(-1,2)*1e5).astype(int),axis=0,return_inverse=True);wu=wu.ravel().reshape(-1,4);nu=wu.max()+1;Eu=np.vstack([wu[:,[0,1]],wu[:,[1,2]],wu[:,[2,3]]]);IS=cc(sp.coo_matrix((np.ones(len(Eu)),(Eu[:,0],Eu[:,1])),(nu,nu)),False)[1][wu[:,0]]
isla=lambda u,v:IS[np.argmin(((cu-[u,v])**2).sum(1))]
TR0=IS==isla(.38,.6);CAR=IS==isla(.86,.48);tira=(np.abs(cu[:,1]-.483)>.215)
def hondo():# milímetros por dentro del nacimiento del pelo (la misma línea que en zonas.py): de ahí para adentro tapa el pelo y no hace falta piel
    from zonas import linea,loc
    q=loc(np.load('cab.npz')['PC']);return q[:,1]-linea(np.abs(q[:,0]),q[:,2])
bajo_=hondo()[F].min(1)>17
SEL={'mano':IS==isla(.66,.1),'brazo':TR0&(cx[:,0]>0)&(pes('brazo')+pes('mano')>.45)&(cx[:,0]>.165),'pierna':TR0&(cx[:,0]>0)&(pes('pierna')+pes('pie')>.5)&(cx[:,1]<.90),'pie':IS==isla(.28,.09),
 'cara':CAR&~tira&~bajo_,'nucai':CAR&tira&(cu[:,1]<.483)&(cx[:,1]<1.66),'nucad':CAR&tira&(cu[:,1]>.483)&(cx[:,1]<1.66),'orejas':(IS==isla(.12,.59))|(IS==isla(.045,.59)),'pecho':TR0&(cx[:,1]>1.36)&(np.abs(cx[:,0])<.17)}
DEN={'mano':2350,'brazo':1500,'pierna':1150,'pie':1400,'cara':4100,'orejas':2500,'nucai':1500,'nucad':1500,'pecho':1500}# texeles por metro
def a3(f):return .5*np.linalg.norm(np.cross(P0[f[:,2]]-P0[f[:,0]],P0[f[:,3]]-P0[f[:,1]]),axis=1)
def a2(u):e,f=u[:,2]-u[:,0],u[:,3]-u[:,1];return abs(e[:,0]*f[:,1]-e[:,1]*f[:,0])/2
CAJ={};
for k,s in SEL.items():
    es_=DEN[k]/np.sqrt(a2(UV[s]).sum()/a3(F[s]).sum());u=UV[s].reshape(-1,2);CAJ[k]=(es_,u.min(0),u.max(0),np.ceil((u.max(0)-u.min(0))*es_).astype(int)+12);print(k,s.sum(),'caja px',CAJ[k][3])
LC=1024;_q=np.linspace(0,1,2001);_rh=.36+.64*np.exp(-(np.abs(_q-.5)/.235)**4);_rv=.55+.45*np.exp(-(np.abs(_q-.53)/.37)**4);_gh=np.r_[0,np.cumsum((_rh[1:]+_rh[:-1])/2)];_gh/=_gh[-1];_gv=np.r_[0,np.cumsum((_rv[1:]+_rv[:-1])/2)];_gv/=_gv[-1]
def cara_uv(uv):# de las UV de MakeHuman (la cara tumbada) a la hoja de la cara, derecha: columna = de su oreja derecha a la izquierda; fila = de la frente a la papada
    c=UV[SEL['cara']].reshape(-1,2);m0,m1=c.min(0),c.max(0);q=(uv-m0)/(m1-m0);return np.stack([4+(LC-8)*np.interp(q[...,1],_q,_gh),4+(LC-8)*np.interp(q[...,0],_q,_gv)],-1)
def trama(UN,sel,L):# qué triángulo y qué punto cae en cada texel
    fi=np.full((L,L),-1,np.int32);ba=np.zeros((L,L,3),np.float32);TR=np.array([(i,a,b,c) for i in np.where(sel)[0] for a,b,c in((0,1,2),(0,2,3))]);UT=np.stack([UN[TR[:,0],TR[:,j]] for j in(1,2,3)],1)
    for t,u in enumerate(UT):
        x0,y0=np.floor(u.min(0)-1).astype(int);x1,y1=np.ceil(u.max(0)+2).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,L),min(y1,L);gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);e1,e2=u[1]-u[0],u[2]-u[0];d=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(d)<1e-9:continue
        w1=((gx-u[0,0])*e2[1]-(gy-u[0,1])*e2[0])/d;w2=(e1[0]*(gy-u[0,1])-e1[1]*(gx-u[0,0]))/d;w0=1-w1-w2;m=(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4)
        if m.any():fi[y0:y1,x0:x1][m]=t;ba[y0:y1,x0:x1][m]=np.stack([w0,w1,w2],-1)[m]
    return fi,ba,TR,UT
if __name__=='__main__':
    rg_=np.random.default_rng(3)
    def pon(k,az=0):# estantes con giro de 90 si conviene
        items=sorted([(max(c[3]*k),kk,(c[3]*k).astype(int)) for kk,c in CAJ.items() if kk!='cara'],reverse=True)
        if az:items=[items[i] for i in rg_.permutation(len(items))]
        S_={}
        libres=[(0,0,LAD,LAD)]
        for _,kk,(w,a) in items:
            b=None
            for i,(X,Y,W_,H_) in enumerate(libres):
                for g_ in(0,1):
                    ww,hh=(w,a) if not g_ else (a,w)
                    if ww<=W_ and hh<=H_:
                        c=min(W_-ww,H_-hh)
                        if b is None or c<b[0]:b=(c,i,g_,ww,hh)
            if b is None:return None
            _,i,g_,ww,hh=b;X,Y,W_,H_=libres.pop(i);S_[kk]=(X,Y,g_)
            if W_-ww<H_-hh:libres+=[(X+ww,Y,W_-ww,hh),(X,Y+hh,W_,H_-hh)]
            else:libres+=[(X+ww,Y,W_-ww,H_),(X,Y+hh,ww,H_-hh)]
        return S_
    k=2.2
    while (q:=next((r_ for i in range(260) if (r_:=pon(k,i))),None)) is None:k*=.985
    print('escala',round(k,3),q);UN=np.zeros_like(UV);REG=np.full(len(F),-1);NR=list(SEL)
    for r,kk in enumerate(NR):
        if kk=='cara':UN[SEL[kk]]=cara_uv(UV[SEL[kk]]);REG[SEL[kk]]=r;continue
        e_,m0,m1,c=CAJ[kk];X,Y,g_=q[kk];s=SEL[kk]&(REG<0);u=(UV[s]-m0)*e_*k+6*k
        if g_:u=np.stack([u[...,1],c[0]*k-u[...,0]],-1)
        UN[s]=u+[X,Y];REG[s]=r
    fi,ba,TR,UT=trama(UN,(REG>=0)&(REG!=NR.index('cara')),LAD);C_=dict(zip(('fi','ba','TR','UT'),trama(UN,REG==NR.index('cara'),LC)))
    print('texeles usados',(fi>=0).mean().round(3));pickle.dump(dict(fi=fi,ba=ba,TR=TR,UT=UT,UN=UN,REG=REG,NR=NR,DEN={kk:DEN[kk]*k for kk in NR},ESP=ESP,LAD=LAD,LC=LC,C=C_),open('atlas.pkl','wb'));Image.fromarray(((fi>=0)*(60+30*REG[TR[np.maximum(fi,0),0]])).astype(np.uint8)).resize((800,800)).save('atlas.png')
