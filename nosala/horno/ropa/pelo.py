# 8.º paso: planta el pelo, la barba, las cejas y las pestañas: tiras con el dibujo de mechas.py. Lee cab.npz y parpado.npy; escribe pelo.pkl (y tapa.npy: el cráneo que nunca se ve).
from ropa import *
from zonas import *;from mechas import CAJ,L as LH
import pickle,trimesh
rng=np.random.default_rng(29);X=z['P'];T=z['T'];Wc=z['W'];NN=normales(X,T);n=len(X);A=adj(T,n);q=zonas(X,NN);pel,bar,cej=q['pel'],q['bar'],q['cej'];kd=cKDTree(X)
NS=NN.copy()
for _ in range(12):NS=nor(NS+A@NS)# normales blandas: la luz lee la melena como un solo volumen
PAR=np.load('parpado.npy')[z['idx']]@(z['R'].T*float(z['s']))
FONDO,MECHA=.60,1.0# claridad del volumen de debajo y de los mechones, sobre el color medio del pelo de la lámina
V=dict(p=[],n=[],u=[],q=[],w=[],c=[],m=[],z=[]);I=[];GR=[];o_=0
def tira(PT,LA,ND,caja,c0,wi,tapa=1.,sube=0,m=None,vv=None):# PT puntos del eje, LA media anchura (vector) en cada uno, ND normal; caja del dibujo; tapa = luz que le llega
    global o_
    x,y,w,h=caja;k=len(PT);TG=nor(np.gradient(PT,axis=0));vv=np.linspace(0,1,k) if vv is None else vv
    for i in range(k):
        for l in(-1,1):V['p'].append(PT[i]+LA[i]*l);V['n'].append(nor(ND[i]+nor(LA[i])*l*.34*(sube==0)));V['u'].append([(x+w*(.5+.49*l))/LH,(y+h*min(vv[i],.995)+.5)/LH]);V['q'].append([int(255*vv[i]),*(127.5+127.5*TG[i]).astype(int)]);V['w'].append(wi);V['c'].append(np.asarray(c0)*(tapa[i] if np.ndim(tapa) else tapa));V['m'].append(np.zeros(3) if m is None else m);V['z'].append(PT[0]-ND[0]*.001)
    for i in range(k-1):a=o_+i*2;I.extend([[a,a+1,a+2],[a+1,a+3,a+2]])
    o_+=2*k
def fin(nom):
    global I;k0=GR[-1][1]+GR[-1][2] if GR else 0;GR.append([nom,k0,len(I)-k0])
def siembra(m,sep,num=16000):
    t_=T[(m[T].max(1)>.05)];ar=np.linalg.norm(np.cross(X[t_[:,1]]-X[t_[:,0]],X[t_[:,2]]-X[t_[:,0]]),axis=1);k=rng.choice(len(t_),num,p=ar/ar.sum());b=rng.dirichlet([1,1,1],num);C_=np.einsum('nk,nkc->nc',b,X[t_[k]]);w=np.einsum('nk,nk->n',b,m[t_[k]]);C_=C_[rng.random(num)<w*1.6];tr=cKDTree(C_);viv=np.ones(len(C_),bool)
    for i in range(len(C_)):
        if viv[i]:v=tr.query_ball_point(C_[i],sep);viv[v]=False;viv[i]=True
    return C_[viv]
def cerca(p,k=3):
    d,j=kd.query(p,k);w=1/(d+1e-4);w/=w.sum();return j,w
def mecha(p,di,largo,ancho,lev,caja,c0,seg=4,riza=.2,alza=.3,cae=.10,tapa=None,gira=.25,suave=1):# sale de la raíz, sigue el cráneo a «lev» de distancia y cae
    j,w=cerca(p);nn=nor(w@NN[j]);d=nor(di-nn*(di@nn)+nn*alza);P_=[];Lm=[];Nd=[];gi=rng.choice([-1,1])*rng.uniform(.3,1);wi=w@Wc[j];ro=rng.normal()*gira
    for k in range(seg+1):
        v=k/seg;j,w=cerca(p);n1=nor(w@NN[j]);n2=nor(w@NS[j]);h=(p-w@X[j])@n1;me=lev*np.sin(min(1,v*1.5)*np.pi/2)
        if k:p=p+n1*(me-h)*.75
        la=nor(np.cross(n1,d));lb=nor(la+n1*ro);P_.append(p.copy());Lm.append(lb*ancho/2*(1-.30*v));Nd.append(nor(n2*suave+n1*.4+d*.15));d=nor(d+la*gi*riza*(.4+v)-up*cae-n1*.25*(k==0)*alza);d=nor(d-n1*(d@n1)*.6);p=p+d*largo/seg
    tira(np.array(P_),np.array(Lm),np.array(Nd),caja,c0,wi,np.linspace(.62,1.08,seg+1) if tapa is None else tapa)
PEL=np.array([.046,.030,.0205])# castaño oscuro; el sol y la sal le aclaran las puntas
tono=lambda a,b:PEL*rng.uniform(a,b)*np.array([1,rng.uniform(.95,1.05),rng.uniform(.9,1.05)])
# ---- la melena: el volumen y el dibujo del pelo de la lámina (lamina/melena.py) ----
import os;_L=os.environ.get('LAMINA','lamina');ML=np.load(_L+'/melena.npz');lin,y_,zf,ore=q['lin'],q['y'],q['zf'],q['ore'];x,y,w,h=CAJ['melena'][0];_u,_t=np.unique(ML['T'],return_inverse=True);_t=_t.reshape(-1,3);NM_=ML['Nb'].astype(float)[_u];gm=ML['t'].astype(float)[_u];PM_=ML['piel'].astype(float)[_u]+NM_*np.where(gm>2,gm*.62-.6,gm-1.36)[:,None]/1000;CM=ML['col'].astype(float)*np.array([1.22,1.34,1.14]);jm=kd.query(PM_,1)[1]# el volumen de debajo, algo hundido: los mechones van encima
vm=.90+.30*fbm(PM_,42,4);TM_=nor(-up*.8+(PM_-(E0+(up*96-fr*118)/1000))*4);DBm=ML['db'][_u]
UVM=ML['uv'].astype(float)[_u];_i=loc(PM_)[:,0]<-1;_b=ss(13,38,ML['den'].astype(float)[_u])[:,None];ax=q['ax'];_c=ML['uv'].astype(float).mean(0);_d=UVM-_c;_a=.16*_b;_g=np.concatenate([_d[:,:1]*np.cos(_a)-_d[:,1:]*np.sin(_a),_d[:,:1]*np.sin(_a)+_d[:,1:]*np.cos(_a)],1)*(1-.17*_b);_o=np.stack([fbm(PM_,22,31)-.5,fbm(PM_,22,37)-.5],1)*.10*_b;UVM[_i]=(_c+_g+_o)[_i]# el lado derecho mira otro trozo del dibujo: sin espejo
for a in range(len(PM_)):V['p'].append(PM_[a]);V['n'].append(NM_[a]);V['u'].append((np.array([x,y])+UVM[a]*w)/LH);V['q'].append([200,*(127.5+127.5*TM_[a]).astype(int)]);V['w'].append(Wc[jm[a]]);V['c'].append(CM*FONDO*vm[a]);V['m'].append(np.zeros(3));V['z'].append(PM_[a])
I.extend(_t.tolist());o_+=len(PM_);NMAN=len(I)
den=ss(4,12,y_-lin)*(ore<.2);np.save('tapa.npy',z['idx'][np.where((den>.99)&(ore<.012)&(cKDTree(PM_[(DBm>14)&(ML['den'][_u]>9)]).query(X)[0]<.018)&(cKDTree(PM_[ML['al'][_u]<.95]).query(X)[0]>.030))[0]])
# ---- los mechones, ya peinados (lamina/peina.py) ----
PN=np.load(_L+'/peina.npz');_k=0;LA_=dict(largo=CAJ['largo'],fino=CAJ['fino'],rizo=[c for i,c in enumerate(CAJ['fino']) if i%4!=2]);_au=dict(largo=-1,fino=-1,rizo=-1)
for f_,cl_ in zip(PN['fil'],PN['cl']):
    s_=slice(_k,_k+f_);_k+=f_;P_,W_,N_,c_=[PN[a][s_].astype(float) for a in 'PWNc'];k_=rng.integers(len(LA_[cl_]));k_=(k_+1)%len(LA_[cl_]) if k_==_au[cl_] else k_;_au[cl_]=k_;j,w_=cerca(P_[0]);ti=np.array([1,rng.uniform(.96,1.03),rng.uniform(.90,1.04)]);tira(P_,W_*(1 if rng.random()<.5 else -1),N_,LA_[cl_][k_],CM*MECHA*ti,w_@Wc[j],c_)
MO0=MO1=o_
fin('pelo')
# ---- cejas: tiras cortas que van de dentro afuera, abiertas arriba al principio ----
# (las cejas vienen pintadas de la lámina)
# ---- pestañas: una tira por párpado; el borde se busca tirando rayos desde delante del ojo ----
me=trimesh.Trimesh(X,T,process=False);from trimesh.ray.ray_pyembree import RayMeshIntersector as RI;R_=RI(me);PEST={}
for s_,O in zip((1,-1),globos()):
    c,r=O[:3],O[3]
    for arr_ in(1,):
        BO=[]
        for a in np.radians(np.linspace(14,166,9) if arr_ else np.linspace(-150,-30,7)):
            e=ej*np.cos(a)+up*np.sin(a);g=np.linspace(2,24,90)/1000;ori=c+np.outer(g,e)+fr*.06;loc_,ir,_=R_.intersects_location(ori,np.tile(-fr,(len(g),1)),multiple_hits=False);ok=(loc_-c)@fr>np.sqrt(np.maximum(r*r-(g[ir]**2),0))-.0005;k=np.argmin(np.where(ok,ir,999));BO.append(loc_[k])
        BO=np.array(BO);BO[1:-1]=BO[1:-1]*.5+(BO[2:]+BO[:-2])*.25;PEST[(s_,arr_)]=BO;x,y,w,h=CAJ['pest'][0];k=len(BO);lar=.0052 if arr_ else .0040
        for i,p in enumerate(BO):
            v=i/(k-1);ec=nor((p-c)-fr*((p-c)@fr));dd=nor(fr*1.0+ec*(.75 if arr_ else .55)+ej*(v-.5)*(-1.1));f_=lar*(.55+.45*np.sin(np.pi*np.clip(v*.8+.1,0,1)));j=kd.query(p)[1];mv=PAR[kd.query(p,4)[1]];mv=mv[np.argmax(np.linalg.norm(mv,axis=1))] if arr_ else np.zeros(3)
            for vv,pp in((0,p-fr*.0002),(1,p+dd*f_)):V['p'].append(pp);V['n'].append(NS[j]);V['u'].append([(x+w*(.01+.98*v))/LH,(y+h*vv*.99+.5)/LH]);V['q'].append([255*vv,*(127.5+127.5*dd).astype(int)]);V['w'].append(Wc[j]);V['c'].append(PEL*.35);V['m'].append(mv);V['z'].append(p)
        for i in range(k-1):a=o_+i*2;I.extend([[a,a+1,a+2],[a+1,a+3,a+2]])
        o_+=2*k
fin('cejas')
VB0=o_
# ---- barba: matas cortas que nacen de la piel y reciben su misma luz ----
def dirb(p):
    l=loc(p);s=np.sign(l[0]);ax=abs(l[0])
    if l[1]>-64 and ax<33:return -up*.75+ej*s*(.25+.040*ax)+fr*.35,l
    if ax<30:return -up+fr*.45-ej*s*.012*ax,l
    return -up*1.0+fr*(.38 if l[2]>-60 else .10)-ej*s*.10,l
for k_,(sep,lo,br) in enumerate(((.0052,.85,1.0),(.0062,1.05,1.4))):
    for p in siembra(np.clip((bar-.5)*2.4,0,1)*(y_>-112)*ss(-50,-64,y_+.30*np.maximum(0,np.abs(q['xs'])-34)),sep):# en las mejillas basta la foto; en relieve, solo bigote, mentón y quijada
        f,l=dirb(p);bi=l[1]>-64 and abs(l[0])<33;men=l[1]<-80 and abs(l[0])<34;pa=l[1]>-40;b=np.clip(kd.query(p)[0]*0+bar[kd.query(p)[1]],0,1)
        la=(rng.uniform(.0085,.0125) if bi else rng.uniform(.014,.022) if men else rng.uniform(.007,.011) if pa else rng.uniform(.010,.016))*lo*(.6+.4*b);mecha(p,f+rng.normal(size=3)*.30,la,rng.uniform(.0048,.0075),.0014+.0012*k_,CAJ['barba'][rng.integers(8)],tono(.75,1.25)*br*np.array([1.12,1.0,.88]),2,rng.uniform(.05,.45),rng.uniform(.35,.75),.05,tapa=np.array([.70,.95,1.15]),suave=.5)
fin('barba')
Pb=np.array(V['p'][VB0:]);Mb=(np.array(V['m'][VB0:]));RZ=np.array(V['z'][VB0:]);V['m'][VB0:]=list((RZ-Pb))
print(GR,'puntos',o_);print('abertura de los ojos mm',[(k,np.round(loc(v)[[0,len(v)//2,-1]]-loc(np.array([OL[:3] if k[0]>0 else OR[:3]])),1).tolist()) for k,v in PEST.items()])
PV=np.array(V['p']);_,jv=kd.query(PV);hh=np.clip(((PV-X[jv])*NN[jv]).sum(1)*1000*2,0,62).round();_k=np.arange(o_)>=MO1;hh[_k]=0;hh[VB0:]=127;hh[MO0:MO1]=-127
pickle.dump({'h':hh,**{k:np.array(v) for k,v in V.items()},'barba':[VB0,o_],'I':np.array(I),'GR':GR,'pest':PEST,'manto':NMAN},open('pelo.pkl','wb'))
