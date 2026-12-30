# 2.º paso del cuerpo desnudo: brazos, manos, piernas y pies de persona.npz, puestos en la postura de reposo del soldado (mismas articulaciones). Deja cuerpo.pkl.
from lee import *
import pickle
Z=np.load('persona.npz',allow_pickle=True);hn=list(Z['hu']);Ca,Co,P0,W0,F,UV=Z['Ca'],Z['Co'],Z['P'],Z['W'],Z['F'],Z['UV'];pa=Z['pa'];mj=np.array(json.load(open(D+'mov.json'))['juntas'])
c=lambda n:Ca[hn.index(n)]
nor=lambda v:v/np.linalg.norm(v)
def giro(a,b):# giro mínimo de a hacia b
    a,b=nor(a),nor(b);v=np.cross(a,b);k=a@b;X=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+X+X@X/(1+k)
def eje(a,t):a=nor(a);X=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(t)*X+(1-np.cos(t))*X@X
def tramo(a,b,p,q,g=.965,tw=0,fin=None):# lleva el hueso a-b a p-q: gira, estira a lo largo y escala g a lo ancho
    R=giro(b-a,q-p);u=nor(q-p);k=np.linalg.norm(q-p)/np.linalg.norm(b-a);E=g*np.eye(3)+(k-g)*np.outer(u,u);M=E@eje(u,tw)@R;return M,p-M@a
HOJA=nor(np.array([.363,.421,.460]));ANTE=nor(np.array([-.145,-.109,.190]))
Tr={}# transformación por hueso de MPFB
info={}
for s,k,(hO,cO,mO),(cd,ro,to) in [('L',1,(8,9,10),(15,16,17)),('R',-1,(12,13,14),(18,19,20))]:
    a,b,d=c('upperarm01.'+s),c('lowerarm01.'+s),c('wrist.'+s);p,q,r=mj[hO],mj[cO],mj[mO]
    U=tramo(a,b,p,q,1.07);G=.985
    # mano: dedos hacia ANTE y nudillos (meñique a índice) hacia HOJA
    fd=nor(c('finger3-1.'+s)-d);tr_=c('finger2-1.'+s)-c('finger5-1.'+s);tr_=nor(tr_-fd*(tr_@fd));A=np.stack([fd,tr_,np.cross(fd,tr_)],1)
    h_=HOJA*[-k,1,1];an=ANTE*[-k,1,1];t2=nor(h_-an*(h_@an));f2=an;B=np.stack([f2,t2,np.cross(f2,t2)],1);RM=B@A.T
    u=nor(r-q);RL=giro(d-b,r-q);Q=RM@RL.T# giro que le sobra a la mano: su parte alrededor del antebrazo se reparte
    tw=np.arctan2(np.array([Q[2,1]-Q[1,2],Q[0,2]-Q[2,0],Q[1,0]-Q[0,1]])@u/2,(np.trace(Q)-1)/2);print(s,'giro de la mano en el antebrazo',np.degrees(tw).round(1),'mano total',np.degrees(np.arccos((np.trace(RM)-1)/2)).round(1))
    L1=tramo(b,d,q,r,g=1.09,tw=tw*.25);L2=tramo(b,d,q,r,g=1.05,tw=tw*.8);H_=(G*RM,r-G*RM@d);info['mano.'+s]=H_
    for n in hn:
        if not n.endswith('.'+s):continue
        if n.startswith(('upperarm','shoulder','clavicle')):Tr[n]=U
        elif n.startswith('lowerarm01'):Tr[n]=L1
        elif n.startswith('lowerarm02'):Tr[n]=L2
        elif n.startswith(('wrist','finger','metacarpal')):Tr[n]=H_
    a,b,d=c('upperleg01.'+s),c('lowerleg01.'+s),c('foot.'+s)
    # la rodilla y el tobillo de las articulaciones están en el centro de la pierna: se mide el centro de la malla de MPFB
    def centro(y,x):
        v=P0[:13380][(np.abs(P0[:13380,1]-y)<.012)&(np.abs(P0[:13380,0]-x)<.12)&(P0[:13380,0]*k>.02)];return np.array([(v[:,0].min()+v[:,0].max())/2,y,(v[:,2].min()+v[:,2].max())/2])
    b2=centro(b[1],b[0]);d2=centro(.095,d[0]);p,q,r=mj[cd],mj[ro],mj[to];print(s,'centros',b2.round(3),d2.round(3))
    U=tramo(a,b2,p,q,1.);L_=tramo(b2,d2,q,r,1.);gp=eje(np.array([0,1.,0]),np.radians(17)*k);Pi=(gp*.985,np.array([r[0],0,r[2]])-gp@np.array([d2[0],0,d2[2]])*.985)
    for n in hn:
        if not n.endswith('.'+s):continue
        if n.startswith(('upperleg','pelvis')):Tr[n]=U
        elif n.startswith('lowerleg'):Tr[n]=L_
        elif n.startswith(('foot','toe')):Tr[n]=Pi
# el tronco: de las caderas a los hombros del soldado; el cuello pasa poco a poco a la cabeza (que se encaja más abajo, con la cara)
_c0=(c('upperleg01.L')+c('upperleg01.R'))/2;_c1=(c('upperarm01.L')+c('upperarm01.R'))/2;_d0=(mj[15]+mj[18])/2;_d1=(mj[8]+mj[12])/2;_R=giro(_c1-_c0,_d1-_d0);_u=nor(_d1-_d0);_k=np.linalg.norm(_d1-_d0)/np.linalg.norm(_c1-_c0);_E=np.diag([.93,.95,.95]);_E=_E+(_k-.95)*np.outer(_u,_u);TRO=(_E@_R,_d0-_E@_R@_c0);mix=lambda a,b,k:(a[0]*(1-k)+b[0]*k,a[1]*(1-k)+b[1]*k)
n=13380;# --- la cabeza: la cara del soldado manda dónde va (se tira lo que no casa, que son las carrilleras). Deja cab.npz, que lee pelo.py ---
from scipy.spatial import cKDTree
Wh=np.zeros((n,len(hu)))
for i,h in enumerate(hn):
    k_=h
    while k_ not in hu and pa[hn.index(k_)]>=0:k_=hn[pa[hn.index(k_)]]
    Wh[:,hu.index(k_) if k_ in hu else 0]+=W0[:n,i]
gc=geo('s.cuerpo');SP=gc['P'];cla=np.load('cla.npy');us=np.unique(gc['I'][cla==0]);wv=np.zeros((len(SP),len(hu)));[np.add.at(wv,(np.arange(len(SP)),gc['SI'][:,q_]),gc['SW'][:,q_]) for q_ in range(4)]
hs=wv[:,[hu.index('head'),hu.index('neck03')]].sum(1);q_=SP[us][(hs[us]>.5)&(SP[us][:,1]<1.60)];cara=q_[q_[:,2]>.035];cab=Wh[:,[i for i,h in enumerate(hu) if h=='head' or h.startswith('neck')]].sum(1)
A_=P0[:n][cab>.5];e_=A_[A_[:,1]>A_[:,1].max()-.16];nz=e_[e_[:,2].argmax()];nzs=cara[(cara[:,1]>1.52)&(cara[:,1]<1.575)];nzs=nzs[nzs[:,2].argmax()];Rc=np.eye(3);sc=1.;tc=nzs-nz
for _ in range(80):
    X_=(A_@Rc.T)*sc+tc;d_,i_=cKDTree(X_).query(cara);k_=d_<=np.quantile(d_,.62);a_,b_=A_[i_[k_]],cara[k_];ca_,cb_=a_.mean(0),b_.mean(0);U_,S_,Vt=np.linalg.svd((b_-cb_).T@(a_-ca_));D__=np.diag([1,1,np.sign(np.linalg.det(U_@Vt))]);Rc=U_@D__@Vt;sc=np.clip((S_*np.diag(D__)).sum()/((a_-ca_)**2).sum(),.94,1.12);tc=cb_-sc*Rc@ca_
import os
if os.path.exists('encaje.npz'):z_=np.load('encaje.npz');Rc,sc,tc=z_['R'],float(z_['s']),z_['t']# el encaje no cambia aunque cambie la cara: si no, se mueve el casco
else:np.savez('encaje.npz',R=Rc,s=sc,t=tc)
PC=(P0[:n]@Rc.T)*sc+tc;PH=(P0@Rc.T)*sc+tc;TC=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])]);ce=PC[TC].mean(1);TC=TC[(ce[:,1]>1.30)&((cab[TC]>.5).all(1)|(np.abs(ce[:,0]-.02)<.145)&(ce[:,1]<1.5))]
OJ={z:np.r_[(PH[Z[z]].max(0)+PH[Z[z]].min(0))/2,np.ptp(PH[Z[z]],0).max()/2] for z in 'lr'};uu,ii=np.unique(TC,return_inverse=True);np.savez('cab.npz',P=PC[uu],W=Wh[uu],T=ii.reshape(-1,3),R=Rc,t=tc,l=OJ['l'],r=OJ['r'],s=sc,idx=uu,PC=PC,Wh=Wh);print('cabeza: encaje mm',np.median(d_)*1000,'tamaño',round(sc,3))
CAB_=(sc*Rc,tc)
for h in hn:
    if h.startswith(('spine','root','breast')):Tr[h]=TRO
    elif h.startswith('clavicle'):Tr[h]=mix(TRO,Tr['upperarm01.'+h[-1]],.25)
    elif h.startswith('shoulder01'):Tr[h]=mix(TRO,Tr['upperarm01.'+h[-1]],.6)
    elif h.startswith('pelvis'):Tr[h]=mix(TRO,Tr['upperleg01.'+h[-1]],.5)
    elif h=='neck01':Tr[h]=mix(TRO,CAB_,.45)
    elif h=='neck02':Tr[h]=mix(TRO,CAB_,.8)
    elif h not in Tr:Tr[h]=CAB_
P=np.zeros((n,3));ws=np.zeros(n);Cn={}
for i,h in enumerate(hn):
    if h in Tr:
        M,t=Tr[h];w=W0[:n,i];P+=w[:,None]*(P0[:n]@M.T+t);ws+=w
        Cn[h]=M@Ca[i]+t;Cn[h+'>']=M@Co[i]+t
ok=ws>.02;P[ok]/=ws[ok,None]
pickle.dump(dict(P=P,ws=ws,W=W0[:n],WS=Wh,hn=hn,pa=pa,Cn=Cn,F=F,UV=UV,mano={s:info['mano.'+s] for s in 'LR'}),open('cuerpo.pkl','wb'))
if __name__=='__main__':
    from sys import argv
    g=geo('s.cuerpo');T=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])]);T=T[(P[T][:,:,1]<2).all(1)]
    fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P);[np.add.at(N,T[:,q],fn) for q in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
    viejo=(g['P'],g['N'],g['I'],np.tile([.55,.6,.75],(len(g['P']),1)));nuevo=(P,N,T,np.tile([.86,.6,.45],(n,1)))
    guarda([dib([nuevo],gi=.3),dib([nuevo],gi=1.7),dib([nuevo],gi=3.4)],'cu1.jpg')
