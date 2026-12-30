# Junta la ropa en datos/ropa.json + ropa.bin (mismo formato que lee datos.js) y apunta de qué pieza es cada triángulo del soldado
import pickle,sys;from ropa import *
Z=pickle.load(open('ropa.pkl','rb'));bajo=np.load('bajo.npy');nuca=np.load('nuca.npy');SAL=sys.argv[1]
lin=lambda c:np.where(np.asarray(c)<.04045,np.asarray(c)/12.92,((np.asarray(c)+.055)/1.055)**2.4)
pi=lin(np.median(cm[(cla==0)&(y>.45)&(y<.66)],0));print('piel lineal',pi);COL=dict(piel=pi*.80,lana=np.array([.118,.023,.017]),cinto=np.array([.060,.030,.016]));TI=dict(lana=0,cinto=128,piel=255)
from aligera import aligera
b=b''
def pon(a):
    global b
    while len(b)%4:b+=b'\0'
    p=len(b);b+=a.tobytes();return p
def pesa(W_):b_=np.argsort(-W_,1)[:,:4];v=np.take_along_axis(np.maximum(W_,0),b_,1);v/=v.sum(1,keepdims=True);q=np.floor(v*255).astype(int);q[:,0]+=255-q.sum(1);return b_,q
def guarda_(P,N,C,Q,U,W_,I):# el formato que lee datos.js
    s,v=pesa(W_);n=len(P);mi=P.min(0);e=(P.max(0)-mi)/65535;cm=float(C.max());u0=float(U.min());us=float((U.max()-u0)/65535);g=dict(us=us,u0=u0,n=n,t=len(I),mi=mi.tolist(),e=e.tolist(),cm=cm);g['p']=pon(np.c_[np.round((P-mi)/e),np.zeros(n)].astype(np.uint16));g['nn']=pon(np.c_[np.round(N*127),np.zeros(n)].astype(np.int8));g['c']=pon(np.c_[np.round(np.sqrt(np.clip(C/cm,0,1))*255),np.full(n,255)].astype(np.uint8));g['u']=pon(np.round((U-u0)/us).astype(np.uint16));g['q']=pon(np.clip(Q,0,255).astype(np.uint8));g['si']=pon(s.astype(np.uint8));g['sw']=pon(v.astype(np.uint8));g['i']=pon(I.astype(np.uint16));return g
# ---- la túnica: entera de cerca, a un tercio de lejos y a un décimo para la sombra ----
L=[[] for _ in range(6)];Is=[];gr=[];lig={'lejos':[],'sombra':[]};o=k=0;LEJ=dict(camisa=.30,falda=.5,ribete=.35,cinto=.5);SOM=dict(camisa=.09,falda=.30,ribete=0,cinto=0)
for n_,X,NN,W_,t,c,co,uv in Z:
    u,i=np.unique(t,return_inverse=True);t=i.reshape(-1,3);X=X[u];m=len(X)
    if n_=='camisa':t0=t;t=aligera(X,t,7000)
    for l,v in zip(L,(X,NN[u],np.outer(np.asarray(c)[u],COL[co]),np.tile([TI[co],255 if n_=='falda' else 0,0,0],(m,1)),np.asarray(uv)[u],W_[u])):l.append(v)
    gr.append([n_,k,len(t)*3]);Is.append(t+o);k+=len(t)*3
    for q_,FR in(('lejos',LEJ),('sombra',SOM)):t_=aligera(X,t,int(len(t)*FR[n_]),q_=='sombra') if FR[n_] else np.zeros((0,3),int);lig[q_].append((n_,t_+o))
    o+=m
LG={}
for q_ in lig:
    LG[q_]=[]
    for n_,t_ in lig[q_]:LG[q_].append([n_,k,len(t_)*3]);Is.append(t_.astype(int));k+=len(t_)*3
g=guarda_(*map(np.vstack,L),np.vstack(Is));print('ropa',o,gr,LG)
# ---- pelo y barba: tiras con recorte; para la sombra basta el manto ----
K=pickle.load(open('pelo.pkl','rb'));gp=guarda_(K['p'],K['n'],K['c'],K['q'],K['u'],K['w'],K['I']);mm=np.where(np.abs(K['m']).max(1)>1e-5)[0];par=[pon(mm.astype(np.uint16)),len(mm)];par.append(pon(np.round(np.clip(K['m'][mm]/.016,-1,1)*127).astype(np.int8)))
z=np.zeros(len(I),np.uint8);z[casco]=1;z[tela]=2;z[greba]=3;z[bajo&(cla==0)]=4;z[nuca]=5;z[np.load('homb.npy')&(z!=4)]=5
z[(cla==0)&(cabe>.5)&(z==0)]=6;z[(z==0)&(brazo>.5)]=7;pie_=tw(di('foot'));z[(z==0)&(y<.47)&((pie_>.3)|(y<.14))]=9;z[(z==0)&(y<.86)&(np.abs(cen[:,0])<.4)&(brazo<.3)]=8;print('piezas',np.bincount(z))
json.dump(dict(huesos=hu,a={},g={'ropa':g,'pelo':gp},grupos=gr,**LG,pelo=[[a,b*3,c*3] for a,b,c in K['GR']],manto=K['manto']*3,barba=K['barba'],alto=pon(K['h'].astype(np.int8)),parpado=par,piezas=[pon(z),len(z)]),open(SAL+'/ropa.json','w'),separators=(',',':'));open(SAL+'/ropa.bin','wb').write(b);print('bytes',len(b),K['GR'])
import shutil;shutil.copy('pelo.webp',SAL+'/pelo.webp')
