# pinta.py: de las tres vistas de la lámina a la hoja de la cara (1024) y a la piel de orejas, nuca y cuello de la hoja del cuerpo. Escribe hoja-cara.npz
import sys,pickle
from resuelve import *
from luz import sh,vista,VX,IM
z=np.load('ajuste.npz');M=z['M'];CA={k:Cam(z['c'+k]) for k in 'ftp'};A_=pickle.load(open(H+'atlas.pkl','rb'));REG,NR=A_['REG'],A_['NR'];NM=normales(M,T);ES=Esc(M,T[TK])
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
LM={e:li(np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255) for e,f in IM.items()};SG={e:sr(v) for e,v in LM.items()}
_gf=gaussian_filter
def gaussian_filter(a,s,**k):
    if s<7 or a.ndim!=2 or min(a.shape)<400:return _gf(a,s,**k)
    q=4;h,w=a.shape;b=a[:h//q*q,:w//q*q].astype(np.float32).reshape(h//q,q,w//q,q).mean((1,3));b=_gf(b,s/q);y=(np.arange(h)+.5)/q-.5;x=(np.arange(w)+.5)/q-.5
    return map_coordinates(b,np.meshgrid(y,x,indexing='ij'),order=1,mode='nearest').astype(np.float32)
# ---- lo que no es piel en cada vista: fondo, pelo y el hueco de los ojos ----
from PIL import ImageDraw
OJI={'d':[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],'i':[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249]};OJP=[(1201.5,317.5),(1212,313),(1224,308.5),(1236,304.5),(1242,303),(1242,310),(1240,318),(1237,326),(1228,327),(1214,322)]
def noPiel(k,e):
    a=SG[e][:,VX[k]:VX[k]+448];fo=np.median(a[5:40,5:440].reshape(-1,3),0);sat=a.max(2)-a.min(2);suj=(np.abs(a-fo).max(2)>.075)|(sat>.10);suj=gaussian_filter(suj.astype(float),1.2)>.80
    im=Image.new('L',(448,756),0);d=ImageDraw.Draw(im)
    if k=='p':d.polygon([(x-896,y) for x,y in OJP],fill=255)
    else:[d.polygon([tuple(MK[k][i]) for i in q],fill=255) for q in OJI.values()]
    return suj,np.asarray(im)>0
SUJ={(k,e):noPiel(k,e) for k in 'ftp' for e in IM}
# la malla casi clava las marcas: lo que falta se corrige en la imagen
Lr=None
def corrige():
    im={k:rend(M,CA[k],k,2)[0] for k in 'ft'}
    for k,i in im.items():pass
    import ajusta;L=detecta({k:np.asarray(Image.fromarray(i).resize((672,900))) for k,i in im.items()});return L
DV={}
def desvios():
    for k,L in corrige().items():
        d=MK[k]-L;ok=(np.linalg.norm(d,axis=1)<9)&(np.arange(478)<468);DV[k]=(L[ok],d[ok]);print('desvío medio px',k,np.linalg.norm(d[ok],axis=1).mean().round(2),flush=True)
    np.savez('desvios.npz',**{k+'c':v[0] for k,v in DV.items()},**{k+'d':v[1] for k,v in DV.items()})
if os.path.exists('desvios.npz') and __name__!='__main__':
    _z=np.load('desvios.npz');DV={k:(_z[k+'c'],_z[k+'d']) for k in 'ft' if k+'c' in _z.files}
def mueve(k,p):
    if k not in DV:return p
    c,d=DV[k];o=np.zeros_like(p)
    for i in range(0,len(p),60000):q=p[i:i+60000];g=np.exp(-((q[:,None]-c[None])**2).sum(2)/(2*11.**2));o[i:i+60000]=(g@d)/(g.sum(1,keepdims=True)+.15)
    return p+o
def lee_(a,p,o=3):return np.stack([map_coordinates(a[...,c],[p[:,1]-.5,p[:,0]-.5],order=o,mode='nearest') for c in range(a.shape[2])],-1)
def capa_(X,N,k,e,esp=False):# color de cada punto en una vista, y cuánto vale
    Y,n=(X*[-1,1,1],N*[-1,1,1]) if esp else (X,N);c=CA[k];ey=c.ojo();D=Y-ey;L=np.linalg.norm(D,axis=1);D=D/L[:,None];cv=-(n*D).sum(1);t,_,h=ES.tira(np.tile(ey,(len(Y),1)),D);vis=(t<0)|(h>L-1.6);p=mueve(k,c.p(Y));C=lee_(SG[e][:,VX[k]:VX[k]+448],p);suj,ojo=SUJ[k,e];s=map_coordinates(suj.astype(np.float32),[p[:,1]-.5,p[:,0]-.5],order=1,mode='constant');o=map_coordinates(ojo.astype(np.float32),[p[:,1]-.5,p[:,0]-.5],order=1,mode='constant');return li(np.clip(C,0,1)).astype(np.float32),(vis*(s>.9)*(o<.35)).astype(np.float32),cv.astype(np.float32),p
LZ=np.load('luz.npz')['j'][:,0]
def luz_(N,k,esp,f=.45):# la luz pintada, a media fuerza: la lámina ya es bastante plana
    n=N*[-1,1,1] if esp else N;n=n@CA[k].R.T;l=sh(n)@LZ-LZ[0]-.42*0;return np.exp(f*np.clip(l-REF,-.9,.45))
REF=np.median(sh(np.array([[0,.0,1.],[.3,0,.95],[-.3,0,.95]]))@LZ-LZ[0])
OB=None
CAPAS=[('f',0),('t',0),('p',0),('t',1),('p',1)]
def pesos(X,k,esp,v,cv):
    x=X[:,0];w=v*ss(.20,.66,cv)**1.5
    if k=='f':w*=1+.9*np.exp(-(x/36)**4)
    if k=='p':w*=.75+.75*ss(-10,-45,X[:,2])
    if esp:w*=.35*ss(4,22,x)
    if OB is not None:w=w*np.where(OB,ss(.30,.60,cv)*(1 if k!='f' else .25),1.)
    return w
def llena(a,w,sg=(1.5,3,6,12,24,48,96)):# rellena donde falta con lo de alrededor
    o=np.zeros_like(a);r=np.ones(a.shape[:2],np.float32)
    for s in sg:g=gaussian_filter(w,s);k=ss(.02,.25,g)*r;c=np.stack([gaussian_filter(a[...,q]*w,s) for q in range(a.shape[2])],-1)/np.maximum(g,1e-5)[...,None];o+=c*k[...,None];r=r*(1-ss(.02,.25,g))
    m=np.array([np.average(a[...,q],weights=w+1e-9) for q in range(a.shape[2])]);o+=r[...,None]*m;return np.where((w>.5)[...,None],a,o)
def hoja(L,fi,ba,TR):
    MA=fi>=0;t=fi[MA];b=ba[MA].astype(np.float64);V3=np.stack([F[TR[:,0],TR[:,j]] for j in(1,2,3)],1)[t];X=np.einsum('nk,nkc->nc',b,M[V3]);N=nor(np.einsum('nk,nkc->nc',b,NM[V3]));return MA,X,N
_or=np.zeros(N0,bool);_or[ORE['l']]=_or[ORE['r']]=True
def esoreja(X):# qué puntos caen en la oreja (no en la cara de al lado)
    d,j=cKDTree(M[CAB]).query(X);return _or[np.where(CAB)[0][j]]&(np.abs(X[:,0])>66)
def cose(e,L,MA,X,N):# las cinco capas cosidas por bandas: lo grueso, en transiciones anchas; el detalle, en estrechas
    Cs,Ws,Vs=[],[],[];from scipy.ndimage import distance_transform_edt as edt
    i=edt(~MA,return_distances=False,return_indices=True);ext=lambda a:a[i[0],i[1]]
    for k,esp in CAPAS:
        C,v,cv,p=capa_(X,N,k,e,esp);C=sr(np.clip(C/luz_(N,k,esp)[:,None],1e-4,1.2));w=pesos(X,k,esp,v,cv);a=np.zeros((L,L,3),np.float32);a[MA]=C;g=np.zeros((L,L),np.float32);g[MA]=w;h=np.zeros((L,L),np.float32);h[MA]=v*(cv>.12);Cs.append(ext(a));Ws.append(ext(g));Vs.append(ext(h))
    Ws=np.stack(Ws);W=Ws**2.5;su=W.sum(0);Cb=(np.stack(Cs)*W[...,None]).sum(0)/np.maximum(su,1e-9)[...,None];con=(Ws.max(0)>.03).astype(np.float32);Cb=llena(Cb,con)
    Cs=[np.where((v>.5)[...,None],c,Cb) for c,v in zip(Cs,Vs)];W=W/np.maximum(su,1e-9)*con;W[0]+=1-con
    out=0;G=Cs;sg=[1.2,2.4,4.8,9.6,19,38]
    for s in sg:G2=[np.stack([gaussian_filter(c[...,q],s) for q in range(3)],-1) for c in Cs];w=np.stack([gaussian_filter(x,s*.9) for x in W]);w/=w.sum(0)+1e-9;out=out+sum(w[j][...,None]*(G[j]-G2[j]) for j in range(5));G=G2
    w=np.stack([gaussian_filter(x,40) for x in W]);w/=w.sum(0)+1e-9;out=out+sum(w[j][...,None]*G[j] for j in range(5));return np.clip(out,.004,1).astype(np.float32),con
if __name__=='__main__':
    desvios();c=A_['C'];L=A_['LC'];MA,X,N=hoja(L,c['fi'],c['ba'],c['TR']);R={};OB=esoreja(X)
    for e in 'jc':C,con=cose(e,L,MA,X,N);R[e]=C;R[e+'c']=con;Image.fromarray((C*255).astype(np.uint8)).save(f'hoja-{e}.png')
    np.savez('hoja-cara.npz',MA=MA,X=X.astype(np.float32),N=N.astype(np.float32),**R)
