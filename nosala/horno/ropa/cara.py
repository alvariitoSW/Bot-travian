# 6.º paso (cabeza): cuello, escote, nuca y orejas en la hoja del cuerpo, con la piel sacada de la lámina (lamina/pinta.py). La cara va en su propia hoja (lamina/acaba.py). Escribe cara.npz: C color, H relieve en mm, R brillo.
import os,sys,pickle;AQ=os.getcwd();sys.path.insert(0,os.environ.get('LAMINA',AQ+'/lamina'));os.chdir(sys.path[0]);from pinta import *;os.chdir(AQ);sys.path.insert(0,AQ)
from atlas import hn;from scipy.ndimage import distance_transform_edt as edt
fi,ba,TR=A_['fi'],A_['ba'],A_['TR'];MA=fi>=0;rg=REG[TR[fi[MA],0]];m=np.isin(rg,[NR.index(k) for k in('orejas','nucai','nucad','pecho')]);t=fi[MA][m];b=ba[MA][m].astype(np.float64);V3=np.stack([F[TR[:,0],TR[:,j]] for j in(1,2,3)],1)[t];X=np.einsum('nk,nkc->nc',b,M[V3]);N=nor(np.einsum('nk,nkc->nc',b,NM[V3]));rg=rg[m]
def junta(e):
    s=0;w_=1e-6
    for k,esp in CAPAS:C,v,cv,p=capa_(X,N,k,e,esp);w=pesos(X,k,esp,v,cv)**2*ss(.045,.09,C[:,1]);w=w*ss(612 if e=='j' else 740,596 if e=='j' else 715,p[:,1]);C=C/luz_(N,k,esp)[:,None];s=s+np.log(np.clip(C,2e-3,1.2))*w[:,None];w_=w_+w
    return s/w_[:,None],w_
Lj,wj=junta('j');Lc,wc=junta('c')
nu_=(wj>.05)&(X[:,1]<-92)&(X[:,1]>-134)&(np.abs(X[:,0])<62);TON=np.median(Lj[nu_],0);np.save('tono.npy',np.exp(TON)*np.array([.70,.645,.61]));print('tono de la piel',np.exp(TON).round(3),nu_.sum());k=ss(-118,-140,X[:,1])[:,None]# por debajo del cuello, la lámina del pecho descubierto
val=np.maximum(wj*(1-k[:,0]),wc*k[:,0]);S=Lj*(1-k)*(wj>.01)[:,None]+Lc*k*(wc>.01)[:,None];S/=np.maximum((1-k)*(wj>.01)[:,None]+k*(wc>.01)[:,None],1e-6)
# hueco sin foto: el tono medio; y la luz gruesa, fuera
q=ss(.004,.42,val)[:,None];tr=cKDTree(X[::60]);_,j=tr.query(X[::60],220);lo=np.where(q>0,S,TON);base=lo[::60];ba_=(base[j]*q[::60][j]).sum(1)/np.maximum(q[::60][j].sum(1),1e-3);d,j=tr.query(X,4);ww=1/(d+1.);ww/=ww.sum(1,keepdims=True);ba_=np.einsum('nk,nkc->nc',ww,ba_[j]);ore=np.isin(rg,[NR.index('orejas')])[:,None]
_fv=np.unique(F[REG==NR.index('cara')]);_fv=_fv[M[_fv,1]<-40];jun=ss(24,3,cKDTree(M[_fv]).query(X)[0])[:,None]*(~ore);S=S-(ba_-TON)*np.where(ore,.35,.80+.20*jun);S=S*q+TON*(1-q);C=np.exp(S)*np.array([.70,.645,.61])
P=X/1000
from zonas import fbm,rui
big=fbm(P,16,1);med=fbm(P,60,2);p1=rui(P,820,4);C=C*(.93+.09*big+(.08+.16*(1-q[:,0]))*(med-.5)+(.05+.10*(1-q[:,0]))*(p1-.5))[:,None]*np.array([1.,1.,1.])**0;lu=C.mean(1);H=.05*(fbm(P,240,3,2)-.5)+.04*(rui(P,1500,5)-.5);R=.60+.07*(med-.5)+.05*(p1-.5)
# el pelo de la nuca
y,z_=X[:,1],X[:,2];from zonas_ import linea;lin=linea(np.abs(X[:,0]),z_);pel=ss(-1,8,y-lin+(rui(P,55,6)-.5)*7)*(~ore[:,0])*ss(-62,-78,z_);C=C*(1-pel[:,None]*.95)+np.array([.030,.0195,.014])*pel[:,None]*.95;R=np.clip(R+.28*pel,.3,.92)
np.savez('cara.npz',C=C.astype(np.float32),H=H.astype(np.float32),R=R.astype(np.float32));print('cuello y orejas',len(X))
