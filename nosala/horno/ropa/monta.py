# 7.º paso: el cuerpo desnudo en datos/piel.json + piel.bin: brazos con manos, muslos, espinillas, pies, cara, cuello y escote, con su textura, 66 huesos (36 del soldado y 15 por mano) y las posturas de las manos.
import pickle,sys,json,shutil;from atlas import *;from aligera import aligera
SAL=sys.argv[1];A_=pickle.load(open('atlas.pkl','rb'));UN,REG,NR,ESP=A_['UN'],A_['REG'],A_['NR'],A_['ESP'];C=pickle.load(open('cuerpo.pkl','rb'));DD=pickle.load(open('dedos.pkl','rb'));cab=np.load('cab.npz');pa=C['pa'];PC,Wh=cab['PC'],cab['Wh'];n0=13380
nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9);DE=DD['DE'];HU=hu+[d+'.L' for d in DE]+[d+'.R' for d in DE]
WB=np.zeros((n0,len(HU)))
for i,h in enumerate(hn):
    k=h
    while k not in HU and pa[hn.index(k)]>=0:k=hn[pa[hn.index(k)]]
    WB[:,HU.index(k) if k in HU else 0]+=W[:,i]
TF=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])])
def normas(P,T):fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P);[np.add.at(N,T[:,q],fn) for q in range(3)];return nor(N)
PL=C['P'].copy()
from zonas import loc as _l0,ej as _ej
def pega(P,g=11.):# las orejas, once grados más pegadas al cráneo: giran sobre su borde de delante
    import os;q=np.load(os.environ.get('LAMINA','lamina')+'/orejas.npz');P=P.copy();E=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]),1),axis=0)
    for k in'lr':
        o=np.zeros(len(P),bool);o[q[k][q[k]<len(P)]]=True;b=E[o[E[:,0]]!=o[E[:,1]]].ravel();b=np.unique(b[o[b]]);i=np.where(o)[0];l=_l0(P[i]);w=np.clip(cKDTree_(P[b]).query(P[i])[0]*1000/11,0,1);w=w*w*(3-2*w);z0=l[:,2].max()-4;P[i]-=_ej*(np.sign(np.median(l[:,0]))*np.sin(np.radians(g))*np.maximum(0,z0-l[:,2])*w)[:,None]/1000
    return P
from scipy.spatial import cKDTree as cKDTree_;PL=pega(PL);NL=normas(PL,TF);tapa=np.zeros(n0,bool);tapa[np.load('tapa.npy')]=True;ESC=np.load('escote.npz');cE,rE=ESC['c'],ESC['r'];niv=lambda V:np.sqrt(((V[:,0]-cE[0])/(rE[0]*(1-.35*np.clip((cE[1]-.045-V[:,1])/.10,0,1)*(V[:,2]>cE[2]))))**2+((V[:,2]-cE[2])/np.where(V[:,2]>cE[2],rE[1],rE[2]))**2+((V[:,1]-cE[1])/rE[3])**2)-1
SO=np.load('sombra.npz');from zonas import loc as _l
FI=SO['fino']*np.clip((np.abs(_l(PC)[:,0])-58)/8,0,1)+.55*SO['fino']*np.exp(-(_l(PC)[:,0]/20)**2-((_l(PC)[:,1]+42)/11)**2)# solo orejas y aletas de la nariz
PAR=np.load('parpado.npy')[:n0]@(cab['R'].T*float(cab['s']))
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
    ix=np.array(ix);PZ.append((nom,P[ix],N[ix],W_[ix],np.array(U)/(LC if reg==5 else LAD),np.array(T),np.full(len(ix),reg),FI[ix]*(reg in(4,5)),SO['aov'][ix],PAR[ix]))
def lados(nom,m,reg):
    f=F[m];mete(nom,PL,NL,WB,np.vstack([f,ESP[f][:,::-1]]),np.concatenate([UN[m],UN[m][:,::-1]]),reg)
r=lambda *k:np.isin(REG,[NR.index(q) for q in k]);ym=PL[F].mean(1)[:,1]
tb=((P0[F].mean(1)-Ca[hn.index('upperarm01.L')])@nor(Ca[hn.index('lowerarm01.L')]-Ca[hn.index('upperarm01.L')]))/np.linalg.norm(Ca[hn.index('lowerarm01.L')]-Ca[hn.index('upperarm01.L')])
lados('hombros',r('brazo')&(tb>.02)&(tb<=.33),0);lados('brazos',r('brazo')&(tb>.33),0);lados('manos',r('mano'),1);lados('muslos',r('pierna')&(ym>.455)&(ym<.745),2);lados('caderas',r('pierna')&(ym>=.745)&(ym<.86),2);lados('espinillas',r('pierna')&(ym<=.455),2);lados('pies',r('pie'),3)
OL_,OR_=cab['l'][:3],cab['r'][:3];LF=_l(PC[F].mean(1));or_=(np.abs(LF[:,0])>69)&(LF[:,2]<-62)&(LF[:,2]>-122)&(np.abs(LF[:,1]+16)<40)
# la sien y la frente siguen un poco por debajo del pelo: donde la melena clarea se ve piel, no un hueco. Esas caras no tienen sitio en la hoja: copian, en espejo, el de sus vecinas
from scipy.spatial import cKDTree as _KD;_fc=r('cara');_u={int(v):UN[f,k] for f in np.where(_fc)[0] for k,v in enumerate(F[f])};_kv=np.array(sorted(_u));_kv=_kv[(_l(PC[_kv])[:,2]>-95)&(np.abs(_l(PC[_kv])[:,0])<90)];_kt=_KD(PC[_kv]);fal=(REG==-1)&(LF[:,1]>0)&(LF[:,2]>-88)&(PC[F].mean(1)[:,1]>1.4);UN=UN.astype(float).copy()
_osc=_u[int(_kv[np.argmax(_l(PC[_kv])[:,1])])]# las más altas quedan bajo el pelo: color de cuero, no un retal de mejilla
tras=(REG==-1)&(LF[:,2]<=-84)&(LF[:,2]>-113)&(LF[:,1]>-72)&(LF[:,1]<30)&(np.abs(LF[:,0])>50);UN[tras]=_osc# detrás de la oreja faltaba el cráneo y se veía por dentro la otra mejilla
for f in np.where(fal)[0]:
    if LF[f,1]>16:UN[f]=_osc;continue
    for k,v in enumerate(F[f]):
        if int(v) in _u:UN[f,k]=_u[int(v)]
        else:p_=PC[v];c_=PC[_kv[_kt.query(p_)[1]]];UN[f,k]=_u[int(_kv[_kt.query(p_+2*(c_-p_))[1]])]
print('sien bajo el pelo',fal.sum());q=((_fc|fal)&~tapa[F].all(1)&~or_)|(tras&~or_);mete('cara',PL,NL,WB,F[q],UN[q],5);q=r('nucai','nucad')&~tapa[F].all(1)&~or_;mete('nuca',PL,NL,WB,F[q],UN[q],4);q=r('orejas');_c=LF-np.where(LF[:,:1]>0,_l(OL_[None]),_l(OR_[None]));q&=_c[:,2]>1.0;print('párpado por dentro',q.sum());mete('ojos',PL,NL,WB,F[q],UN[q],4);q=r('cara')&or_&~tapa[F].all(1);mete('orejas',PL,NL,WB,F[q],UN[q],5)
# el cuello y el pecho que deja ver la boca de la túnica, y un dedo más por debajo de la tela
q=r('pecho');q&=(niv(PL[F].reshape(-1,3)).reshape(-1,4).min(1)<.16)|(PL[F][:,:,1].min(1)>1.462);_t=np.clip((niv(PL)-.015)/.09,0,1);mete('pecho',PL-NL*(.007*_t*_t*(3-2*_t))[:,None],NL,WB,F[q],UN[q],4)
# ---- los ojos: casquetes con la córnea abombada; su sitio en milímetros va en la hoja (u,v) y el dibujo lo hace el sombreador ----
from zonas import globos,ej,up,fr
GL=globos();print('globos mm',[((a[:3]-b[:3])*1000).round(1).tolist() for a,b in zip(GL,(OL_,OR_))])
for O_ in GL:
    c,r=O_[:3]-fr*.0004,O_[3]*.985;an=np.radians([0,7,14,20,23,30,42,58,76]);nt=16;X=[];Uo=[]
    for a in an:
        for b in (np.arange(nt)/nt*2*np.pi if a else [0]):g=np.degrees(a);rr=r+.0009*np.clip(1-(g/22)**2,0,1);d=ej*np.cos(b)+up*np.sin(b);X.append(c+rr*(fr*np.cos(a)+d*np.sin(a)));Uo.append([.5+np.sin(a)*np.cos(b)*r*1000/40,.5+np.sin(a)*np.sin(b)*r*1000/40])
    T=[[0,1+k,1+(k+1)%nt] for k in range(nt)]
    for j in range(len(an)-2):
        for k in range(nt):a_=1+j*nt+k;b_=1+j*nt+(k+1)%nt;T+=[[a_,a_+nt,b_],[b_,a_+nt,b_+nt]]
    X=np.array(X);w=np.zeros((len(X),len(HU)));w[:,HU.index('head')]=1;PZ.append(('ojos',X,normas(X,np.array(T)),w,np.array(Uo),np.array(T),np.full(len(X),6),np.zeros(len(X)),np.ones(len(X)),np.zeros((len(X),3))))
DT=dict(nuca='nucai',hombros='brazo',brazos='brazo',manos='mano',muslos='pierna',caderas='pierna',espinillas='pierna',pies='pie',cara='cara',orejas='orejas',pecho='pecho',ojos='cara')
# cuánto se quita: de lejos (más de tres metros) y para la sombra
LEJ=dict(nuca=1.,hombros=.7,brazos=.55,manos=.20,muslos=.8,caderas=.8,espinillas=.7,pies=.22,cara=.45,orejas=.35,pecho=.6,ojos=1.);SOM=dict(nuca=.5,hombros=.3,brazos=.22,manos=.09,muslos=.4,caderas=.3,espinillas=.4,pies=.10,cara=.12,orejas=.10,pecho=.12,ojos=0)
Px,Nx,Ux,Sx,Vx,Ix,Qx,Mx=[],[],[],[],[],[],[],[];gr_=[];o=k=0;lig={'lejos':[],'sombra':[]}
for nom,X,N,W_,U,T,reg,fino,aov,mv in PZ:
    b=np.argsort(-W_,1)[:,:4];v=np.take_along_axis(W_,b,1);v/=v.sum(1,keepdims=True);q=np.floor(v*255).astype(int);q[:,0]+=255-q.sum(1);Px.append(X);Nx.append(N);Ux.append(U);Sx.append(b);Vx.append(q);Ix.append(T+o);Qx.append(np.stack([reg*40,np.full(len(X),16 if reg[0]==5 else int(round(LAD/(A_['DEN'][DT[nom]])/.020))),np.round(fino*255).astype(int),np.round(np.clip(aov/.95,0,1)*255).astype(int)],1));Mx.append(np.round(np.clip(mv/.016,-1,1)*127).astype(np.int8))
    for q_,FR in(('lejos',LEJ),('sombra',SOM)):t_=aligera(X,T,int(len(T)*FR[nom]),q_=='sombra') if 0<FR[nom]<1 else T if FR[nom] else np.zeros((0,3),int);lig[q_].append((nom,t_+o))
    gr_.append([nom,k,len(T)*3]);o+=len(X);k+=len(T)*3
LG={}
for q_ in lig:
    LG[q_]=[]
    for nom,t_ in lig[q_]:LG[q_].append([nom,k,len(t_)*3]);Ix.append(t_.astype(int));k+=len(t_)*3
    print(q_,sum(c for *_,c in LG[q_])//3,[(a,c//3) for a,_,c in LG[q_]])
Px,Nx,Ux,Sx,Vx,Ix,Qx,Mx=map(np.vstack,(Px,Nx,Ux,Sx,Vx,Ix,Qx,Mx));n=len(Px);mi=Px.min(0);e=(Px.max(0)-mi)/65535;b=b''
def pon(a):
    global b
    while len(b)%4:b+=b'\0'
    p=len(b);b+=a.tobytes();return p
g=dict(n=n,t=len(Ix),mi=mi.tolist(),e=e.tolist(),us=1/65535,u0=0);g['p']=pon(np.c_[np.round((Px-mi)/e),np.zeros(n)].astype(np.uint16));g['nn']=pon(np.c_[np.round(Nx*127),np.zeros(n)].astype(np.int8));g['u']=pon(np.round(np.clip(Ux,0,1)*65535).astype(np.uint16));g['q']=pon(Qx.astype(np.uint8));g['si']=pon(Sx.astype(np.uint8));g['sw']=pon(Vx.astype(np.uint8));g['i']=pon(Ix.astype(np.uint16));mm_=np.where(np.abs(Mx).max(1)>0)[0];par=[pon(mm_.astype(np.uint16)),len(mm_)];par.append(pon(Mx[mm_]))
from scipy.spatial.transform import Rotation as RR
man={s:dict(j=np.round(DD['J'][s].reshape(-1,3),5).tolist(),p={k:np.round(RR.from_rotvec(v).as_quat(),5).tolist() for k,v in DD['PO'][s].items()},agarre=np.round(np.r_[DD['AG'][s]['p'],DD['AG'][s]['d']],5).tolist()) for s in 'LR'}
json.dump(dict(huesos=HU,a={},g={'piel':g},grupos=gr_,**LG,parpado=par,globos=[np.round(GL[0][:3],5).tolist(),np.round(GL[1][:3],5).tolist(),round(float(GL[0][3]*.985),5)],manos=man,muñeca={s:np.round(C['Cn']['wrist.'+s],5).tolist() for s in 'LR'}),open(SAL+'/piel.json','w'),ensure_ascii=False,separators=(',',':'));open(SAL+'/piel.bin','wb').write(b);print('vértices',n,'triángulos',len(Ix),'bytes',len(b),gr_)
for f in('piel_c.webp','piel_n.webp','cara0_c.webp','cara0_n.webp','cara1_c.webp','cara1_n.webp'):shutil.copy(f,SAL+'/'+f)
