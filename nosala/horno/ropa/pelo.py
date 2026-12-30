# 8.º paso: planta el pelo, la barba, las cejas y las pestañas: tiras con el dibujo de mechas.py. Lee cab.npz y parpado.npy; escribe pelo.pkl (y tapa.npy: el cráneo que nunca se ve).
from ropa import *
from zonas import *;from mechas import CAJ,L as LH
import pickle,trimesh
rng=np.random.default_rng(29);X=z['P'];T=z['T'];Wc=z['W'];NN=normales(X,T);n=len(X);A=adj(T,n);q=zonas(X,NN);pel,bar,cej=q['pel'],q['bar'],q['cej'];kd=cKDTree(X)
NS=NN.copy()
for _ in range(12):NS=nor(NS+A@NS)# normales blandas: la luz lee la melena como un solo volumen
PAR=np.load('parpado.npy')[z['idx']]@(z['R'].T*float(z['s']))
V=dict(p=[],n=[],u=[],q=[],w=[],c=[],m=[]);I=[];GR=[];o_=0
def tira(PT,LA,ND,caja,c0,wi,tapa=1.,sube=0,m=None,vv=None):# PT puntos del eje, LA media anchura (vector) en cada uno, ND normal; caja del dibujo; tapa = luz que le llega
    global o_
    x,y,w,h=caja;k=len(PT);TG=nor(np.gradient(PT,axis=0));vv=np.linspace(0,1,k) if vv is None else vv
    for i in range(k):
        for l in(-1,1):V['p'].append(PT[i]+LA[i]*l);V['n'].append(nor(ND[i]+nor(LA[i])*l*.42*(sube==0)));V['u'].append([(x+w*(.5+.49*l))/LH,(y+h*min(vv[i],.995)+.5)/LH]);V['q'].append([int(255*vv[i]),*(127.5+127.5*TG[i]).astype(int)]);V['w'].append(wi);V['c'].append(np.asarray(c0)*(tapa[i] if np.ndim(tapa) else tapa));V['m'].append(np.zeros(3) if m is None else m)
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
PEL=np.array([.052,.031,.0195])# castaño oscuro; el sol y la sal le aclaran las puntas
tono=lambda a,b:PEL*rng.uniform(a,b)*np.array([1,rng.uniform(.95,1.05),rng.uniform(.9,1.05)])
# ---- el manto: la cabeza unos milímetros por fuera, con pelo tupido peinado desde el remolino; debajo no se ve cuero ----
lin,y_,zf,ore=q['lin'],q['y'],q['zf'],q['ore'];den=ss(4,12,y_-lin)*(ore<.2);kp=(den[T]>.4).all(1);tc=T[kp];u,i=np.unique(tc,return_inverse=True);tc=i.reshape(-1,3);bb=borde(tc,len(u));d=np.where(bb,0.,99.);Ac=adj(tc,len(u))
for _ in range(9):d=np.minimum(d,np.minimum.reduceat(d[Ac.indices]+.006,Ac.indptr[:-1]))
dt=np.zeros(n);dt[u]=d;np.save('tapa.npy',z['idx'][np.where(dt>.0085)[0]]);al=.0055*ss(0,.022,d)*(1+.4*(fbm(X[u],60,5)-.5))
cor=E0+(up*96+fr*-118+ej*9)/1000;dc=X[u]-cor;rd=np.linalg.norm(dc,axis=1);fi_=np.arctan2(dc@ej,-(dc@fr));x,y,w,h=CAJ['manto'][0]
o0=o_;Pm=X[u]+NN[u]*(al+.0014)[:,None];Tm=nor(dc-NN[u]*(dc*NN[u]).sum(1,keepdims=True)-up*.03);uvm=np.stack([(x+w*np.clip(np.abs(fi_)/np.pi*.98+.01,0,1))/LH,(y+h*np.clip(rd/.24,.01,.99))/LH],1)
for a in range(len(u)):V['p'].append(Pm[a]);V['n'].append(NS[u[a]]);V['u'].append(uvm[a]);V['q'].append([110,*(127.5+127.5*Tm[a]).astype(int)]);V['w'].append(Wc[u[a]]);V['c'].append(PEL*(.50+.18*ss(.0,.02,d[a])));V['m'].append(np.zeros(3))
I.extend((tc+o0).tolist());o_+=len(u);NMAN=len(I)
# ---- mechones: tres capas. La de abajo, pegada; la de encima, larga y revuelta; y pelos sueltos en el borde ----
def flujo(p):
    l=loc(p);r=nor(p-cor);f=r+ej*.35*np.cross(r,up)@ej;f=f+(-up*.55 if l[1]<74 else up*0)+(fr*.55 if l[2]>-70 and l[1]>58 else 0)+(ej*.38 if l[2]>-30 and l[1]>60 else 0)# el flequillo, barrido hacia un lado
    return f+(fbm(p[None],26,3)[0]-.5)*ej*1.5+(fbm(p[None],26,9)[0]-.5)*fr*1.2,l
den2=ss(-1,7,y_-lin)*(ore<.3)
for p in siembra(den2,.0112):
    f,l=flujo(p);fle=l[2]>-34 and l[1]>50;nu=l[1]<10;mecha(p,f+rng.normal(size=3)*.20,rng.uniform(.030,.046)*(.72 if fle else .80 if nu else 1),rng.uniform(.016,.023),rng.uniform(.004,.0075),CAJ['largo'][rng.integers(8)],tono(.60,1.05),4,rng.uniform(.05,.30),.25,.10)
for p in sorted(siembra(den2,.0126),key=lambda p:p[1]):
    f,l=flujo(p);fle=l[2]>-34 and l[1]>50;nu=l[1]<10;mecha(p,f+rng.normal(size=3)*.42,rng.uniform(.032,.056)*(.80 if fle else .78 if nu else 1),rng.uniform(.012,.020),rng.uniform(.008,.0145),CAJ['largo'][rng.integers(8)],tono(.85,1.55),5,rng.uniform(.10,.50),.50,.13,gira=.45)
for p in siembra(np.clip(1-np.abs(y_-lin-1)/6,0,1)*(ore<.25),.0062):# nacimiento irregular
    f,l=flujo(p);mecha(p,f*.6+up*.25+rng.normal(size=3)*.35,rng.uniform(.013,.024),rng.uniform(.008,.012),.003,CAJ['ralo'][rng.integers(4)],tono(.75,1.3),2,.2,.45,.03)
fin('pelo')
# ---- barba: matas cortas que nacen de la piel y reciben su misma luz ----
def dirb(p):
    l=loc(p);s=np.sign(l[0]);ax=abs(l[0])
    if l[1]>-64 and ax<33:return -up*.75+ej*s*(.25+.040*ax)+fr*.35,l
    if ax<30:return -up+fr*.45-ej*s*.012*ax,l
    return -up*1.0+fr*(.38 if l[2]>-60 else .10)-ej*s*.10,l
for k_,(sep,lo,br) in enumerate(((.0060,.95,1.0),(.0072,1.2,1.5))):
    for p in siembra(np.clip(bar*1.1,0,1),sep):
        f,l=dirb(p);bi=l[1]>-64 and abs(l[0])<33;men=l[1]<-80 and abs(l[0])<34;pa=l[1]>-40;b=np.clip(kd.query(p)[0]*0+bar[kd.query(p)[1]],0,1)
        la=(rng.uniform(.0085,.0125) if bi else rng.uniform(.014,.022) if men else rng.uniform(.007,.011) if pa else rng.uniform(.010,.016))*lo*(.6+.4*b);mecha(p,f+rng.normal(size=3)*.30,la,rng.uniform(.0080,.0115),.0018+.0014*k_,CAJ['barba'][rng.integers(8)],tono(.75,1.25)*br*np.array([1.12,1.0,.88]),2,rng.uniform(.05,.45),rng.uniform(.35,.75),.05,tapa=np.array([.70,.95,1.15]),suave=.5)
# ---- cejas: tiras cortas que van de dentro afuera, abiertas arriba al principio ----
for p in siembra(np.clip(cej*1.15,0,1),.0031):
    l=loc(p);t=np.clip((abs(l[0])-11)/38,0,1);s=np.sign(l[0]);mecha(p,ej*s*(.35+t*1.1)+up*(.72-1.35*t)+rng.normal(size=3)*.12,rng.uniform(.0070,.0100),rng.uniform(.0044,.0060),.0009,CAJ['ceja'][rng.integers(3)],tono(.60,1.05),2,.05,.12,0,tapa=np.array([.85,1,1.05]),gira=.1,suave=.6)
# ---- pestañas: una tira por párpado; el borde se busca tirando rayos desde delante del ojo ----
me=trimesh.Trimesh(X,T,process=False);from trimesh.ray.ray_pyembree import RayMeshIntersector as RI;R_=RI(me);PEST={}
for s_,O in((1,OL),(-1,OR)):
    c,r=O[:3],O[3]
    for arr_ in(1,):
        BO=[]
        for a in np.radians(np.linspace(14,166,9) if arr_ else np.linspace(-150,-30,7)):
            e=ej*np.cos(a)+up*np.sin(a);g=np.linspace(2,24,90)/1000;ori=c+np.outer(g,e)+fr*.06;loc_,ir,_=R_.intersects_location(ori,np.tile(-fr,(len(g),1)),multiple_hits=False);ok=(loc_-c)@fr>np.sqrt(np.maximum(r*r-(g[ir]**2),0))-.0005;k=np.argmin(np.where(ok,ir,999));BO.append(loc_[k])
        BO=np.array(BO);BO[1:-1]=BO[1:-1]*.5+(BO[2:]+BO[:-2])*.25;PEST[(s_,arr_)]=BO;x,y,w,h=CAJ['pest'][0];k=len(BO);lar=.0075 if arr_ else .0040
        for i,p in enumerate(BO):
            v=i/(k-1);ec=nor((p-c)-fr*((p-c)@fr));dd=nor(fr*1.0+ec*(.75 if arr_ else .55)+ej*(v-.5)*(-1.1));f_=lar*(.55+.45*np.sin(np.pi*np.clip(v*.8+.1,0,1)));j=kd.query(p)[1];mv=PAR[kd.query(p,4)[1]];mv=mv[np.argmax(np.linalg.norm(mv,axis=1))] if arr_ else np.zeros(3)
            for vv,pp in((0,p-fr*.0002),(1,p+dd*f_)):V['p'].append(pp);V['n'].append(NS[j]);V['u'].append([(x+w*(.01+.98*v))/LH,(y+h*vv*.99+.5)/LH]);V['q'].append([255*vv,*(127.5+127.5*dd).astype(int)]);V['w'].append(Wc[j]);V['c'].append(PEL*.35);V['m'].append(mv)
        for i in range(k-1):a=o_+i*2;I.extend([[a,a+1,a+2],[a+1,a+3,a+2]])
        o_+=2*k
fin('barba')
print(GR,'puntos',o_);print('abertura de los ojos mm',[(k,np.round(loc(v)[[0,len(v)//2,-1]]-loc(np.array([OL[:3] if k[0]>0 else OR[:3]])),1).tolist()) for k,v in PEST.items()])
pickle.dump({**{k:np.array(v) for k,v in V.items()},'I':np.array(I),'GR':GR,'pest':PEST,'manto':NMAN},open('pelo.pkl','wb'))
