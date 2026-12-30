# 7.º paso: el cuerpo desnudo en datos/piel.json + piel.bin: brazos con manos, muslos, espinillas, pies, cara, cuello y escote, con su textura, 66 huesos (36 del soldado y 15 por mano) y las posturas de las manos.
import pickle,sys,json,shutil;from atlas import *
SAL=sys.argv[1];A_=pickle.load(open('atlas.pkl','rb'));UN,REG,NR,ESP=A_['UN'],A_['REG'],A_['NR'],A_['ESP'];C=pickle.load(open('cuerpo.pkl','rb'));DD=pickle.load(open('dedos.pkl','rb'));cab=np.load('cab.npz');pa=C['pa'];PC,Wh=cab['PC'],cab['Wh'];n0=13380
nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9);DE=DD['DE'];HU=hu+[d+'.L' for d in DE]+[d+'.R' for d in DE]
WB=np.zeros((n0,len(HU)))
for i,h in enumerate(hn):
    k=h
    while k not in HU and pa[hn.index(k)]>=0:k=hn[pa[hn.index(k)]]
    WB[:,HU.index(k) if k in HU else 0]+=W[:,i]
TF=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])])
def normas(P,T):fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P);[np.add.at(N,T[:,q],fn) for q in range(3)];return nor(N)
PL=C['P'];NL=normas(PL,TF);tapa=np.zeros(n0,bool);tapa[np.load('tapa.npy')]=True;ESC=np.load('escote.npz');cE,rE=ESC['c'],ESC['r'];niv=lambda V:np.sqrt(((V[:,0]-cE[0])/(rE[0]*(1-.35*np.clip((cE[1]-.045-V[:,1])/.10,0,1)*(V[:,2]>cE[2]))))**2+((V[:,2]-cE[2])/np.where(V[:,2]>cE[2],rE[1],rE[2]))**2+((V[:,1]-cE[1])/rE[3])**2)-1
PZ=[]# nombre, P, N, W, uv, T, región
def mete(nom,P,N,W_,caras,uv,reg):
    key={};T=[];ix=[];U=[]
    for f,u in zip(caras,uv):
        q=[]
        for v,x in zip(f,u):
            k=(int(v),round(float(x[0]),1),round(float(x[1]),1))
            if k not in key:key[k]=len(ix);ix.append(v);U.append(x)
            q.append(key[k])
        # la diagonal corta: dobla mejor
        a,b=P[f[0]]-P[f[2]],P[f[1]]-P[f[3]];T+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]] if a@a<b@b else [[q[0],q[1],q[3]],[q[1],q[2],q[3]]]
    ix=np.array(ix);PZ.append((nom,P[ix],N[ix],W_[ix],np.array(U)/LAD,np.array(T),np.full(len(ix),reg)))
def lados(nom,m,reg):
    f=F[m];mete(nom,PL,NL,WB,np.vstack([f,ESP[f][:,::-1]]),np.concatenate([UN[m],UN[m][:,::-1]]),reg)
r=lambda *k:np.isin(REG,[NR.index(q) for q in k]);ym=PL[F].mean(1)[:,1]
tb=((P0[F].mean(1)-Ca[hn.index('upperarm01.L')])@nor(Ca[hn.index('lowerarm01.L')]-Ca[hn.index('upperarm01.L')]))/np.linalg.norm(Ca[hn.index('lowerarm01.L')]-Ca[hn.index('upperarm01.L')])
lados('hombros',r('brazo')&(tb>.02)&(tb<=.33),0);lados('brazos',r('brazo')&(tb>.33),0);lados('manos',r('mano'),1);lados('muslos',r('pierna')&(ym>.455)&(ym<.745),2);lados('caderas',r('pierna')&(ym>=.745)&(ym<.86),2);lados('espinillas',r('pierna')&(ym<=.455),2);lados('pies',r('pie'),3)
q=r('cara','orejas','nucai','nucad')&~tapa[F].all(1);mete('cara',PL,NL,WB,F[q],UN[q],4)
# el cuello y el pecho que deja ver la boca de la túnica, y un dedo más por debajo de la tela
q=r('pecho');q&=(niv(PL[F].reshape(-1,3)).reshape(-1,4).min(1)<.16)|(PL[F][:,:,1].min(1)>1.462);mete('pecho',PL,NL,WB,F[q],UN[q],4)
Px,Nx,Ux,Sx,Vx,Ix,Qx=[],[],[],[],[],[],[];gr_=[];o=k=0
for nom,X,N,W_,U,T,reg in PZ:
    b=np.argsort(-W_,1)[:,:4];v=np.take_along_axis(W_,b,1);v/=v.sum(1,keepdims=True);q=np.floor(v*255).astype(int);q[:,0]+=255-q.sum(1);Px.append(X);Nx.append(N);Ux.append(U);Sx.append(b);Vx.append(q);Ix.append(T+o);Qx.append(np.stack([reg*40,np.full(len(X),int(round(LAD/(A_['DEN'][dict(hombros='brazo',brazos='brazo',manos='mano',muslos='pierna',caderas='pierna',espinillas='pierna',pies='pie',cara='cara',pecho='pecho')[nom]])/.020)))]+[np.zeros(len(X),int)]*2,1));gr_.append([nom,k,len(T)*3]);o+=len(X);k+=len(T)*3
Px,Nx,Ux,Sx,Vx,Ix,Qx=map(np.vstack,(Px,Nx,Ux,Sx,Vx,Ix,Qx));n=len(Px);mi=Px.min(0);e=(Px.max(0)-mi)/65535;b=b''
def pon(a):
    global b
    while len(b)%4:b+=b'\0'
    p=len(b);b+=a.tobytes();return p
g=dict(n=n,t=len(Ix),mi=mi.tolist(),e=e.tolist(),us=1/65535,u0=0);g['p']=pon(np.c_[np.round((Px-mi)/e),np.zeros(n)].astype(np.uint16));g['nn']=pon(np.c_[np.round(Nx*127),np.zeros(n)].astype(np.int8));g['u']=pon(np.round(np.clip(Ux,0,1)*65535).astype(np.uint16));g['q']=pon(Qx.astype(np.uint8));g['si']=pon(Sx.astype(np.uint8));g['sw']=pon(Vx.astype(np.uint8));g['i']=pon(Ix.astype(np.uint16))
from scipy.spatial.transform import Rotation as RR
man={s:dict(j=np.round(DD['J'][s].reshape(-1,3),5).tolist(),p={k:np.round(RR.from_rotvec(v).as_quat(),5).tolist() for k,v in DD['PO'][s].items()},agarre=np.round(np.r_[DD['AG'][s]['p'],DD['AG'][s]['d']],5).tolist()) for s in 'LR'}
json.dump(dict(huesos=HU,a={},g={'piel':g},grupos=gr_,manos=man,muñeca={s:np.round(C['Cn']['wrist.'+s],5).tolist() for s in 'LR'}),open(SAL+'/piel.json','w'),ensure_ascii=False,separators=(',',':'));open(SAL+'/piel.bin','wb').write(b);print('vértices',n,'triángulos',len(Ix),'bytes',len(b),gr_)
for f in('piel_c.webp','piel_n.webp'):shutil.copy(f,SAL+'/'+f)
