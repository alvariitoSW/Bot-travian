# 8.º paso: planta el pelo, la barba, las cejas y las pestañas: tiras con el dibujo de mechas.py. Lee cab.npz y parpado.npy; escribe pelo.pkl (y tapa.npy: el cráneo que nunca se ve).
from ropa import *
from zonas import *;from mechas import CAJ,L as LH
import pickle,trimesh
rng=np.random.default_rng(29);X=z['P'];T=z['T'];Wc=z['W'];NN=normales(X,T);n=len(X);A=adj(T,n);q=zonas(X,NN);pel,bar,cej=q['pel'],q['bar'],q['cej'];kd=cKDTree(X)
NS=NN.copy()
for _ in range(12):NS=nor(NS+A@NS)# normales blandas: la luz lee la melena como un solo volumen
PAR=np.load('parpado.npy')[z['idx']]@(z['R'].T*float(z['s']))
V=dict(p=[],n=[],u=[],q=[],w=[],c=[],m=[],z=[]);I=[];GR=[];o_=0
def tira(PT,LA,ND,caja,c0,wi,tapa=1.,sube=0,m=None,vv=None):# PT puntos del eje, LA media anchura (vector) en cada uno, ND normal; caja del dibujo; tapa = luz que le llega
    global o_
    x,y,w,h=caja;k=len(PT);TG=nor(np.gradient(PT,axis=0));vv=np.linspace(0,1,k) if vv is None else vv
    for i in range(k):
        for l in(-1,1):V['p'].append(PT[i]+LA[i]*l);V['n'].append(nor(ND[i]+nor(LA[i])*l*.42*(sube==0)));V['u'].append([(x+w*(.5+.49*l))/LH,(y+h*min(vv[i],.995)+.5)/LH]);V['q'].append([int(255*vv[i]),*(127.5+127.5*TG[i]).astype(int)]);V['w'].append(wi);V['c'].append(np.asarray(c0)*(tapa[i] if np.ndim(tapa) else tapa));V['m'].append(np.zeros(3) if m is None else m);V['z'].append(PT[0]-ND[0]*.001)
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
import os;ML=np.load(os.environ.get('LAMINA','lamina')+'/melena.npz');lin,y_,zf,ore=q['lin'],q['y'],q['zf'],q['ore'];x,y,w,h=CAJ['melena'][0];o0=o_;PM_=ML['P'].astype(float);NM_=ML['N'].astype(float);CM=ML['col'].astype(float)*1.38;kM=cKDTree(PM_);jm,wm=kd.query(PM_,1)[1],None
vm=.90+.30*fbm(PM_,42,4);TM_=nor(-up*.8+(PM_-(E0+(up*96-fr*118)/1000))*4)
UVM=ML['uv'].astype(float).copy();_i=loc(PM_)[:,0]<-1;_b=ss(6,26,ML['db'])[:,None];ax=q['ax'];_c=UVM.mean(0);_d=UVM-_c;_a=.16*_b;_g=np.concatenate([_d[:,:1]*np.cos(_a)-_d[:,1:]*np.sin(_a),_d[:,:1]*np.sin(_a)+_d[:,1:]*np.cos(_a)],1)*(1-.17*_b);_o=np.stack([fbm(PM_,22,31)-.5,fbm(PM_,22,37)-.5],1)*.10*_b;UVM[_i]=(_c+_g+_o)[_i]# el lado derecho mira otro trozo del dibujo: sin espejo
for a in range(len(PM_)):V['p'].append(PM_[a]);V['n'].append(NM_[a]);V['u'].append((np.array([x,y])+UVM[a]*w)/LH);V['q'].append([200,*(127.5+127.5*TM_[a]).astype(int)]);V['w'].append(Wc[jm[a]]);V['c'].append(CM*.42*vm[a]);V['m'].append(np.zeros(3));V['z'].append(PM_[a])
I.extend((ML['T']+o0).tolist());o_+=len(PM_);NMAN=len(I)
den=ss(4,12,y_-lin)*(ore<.2);np.save('tapa.npy',z['idx'][np.where((den>.99)&(ore<.012)&(cKDTree(PM_[ML['db']>14]).query(X)[0]<.018)&(cKDTree(PM_[ML['al']<.95]).query(X)[0]>.030))[0]])
cor=E0+(up*96+fr*-118+ej*9)/1000
def flujo(p):
    l=loc(p);r=nor(p-cor);f=r+ej*.30*np.cross(r,up)@ej;f=f+(-up*.55 if l[1]<74 else up*0)+(fr*.70 if l[2]>-70 and l[1]>58 else 0)
    return f+(fbm(p[None],24,3)[0]-.5)*ej*2.4+(fbm(p[None],24,9)[0]-.5)*fr*1.6+(fbm(p[None],24,15)[0]-.5)*up*1.2,l
def rizo(p,di,largo,ancho,lev,caja,c0,seg=6,onda=.6,alza=.5,punta=.004,tapa=None,cae=.10,gira=.5):# como mecha(), pero serpentea y despega la punta
    j,w=cerca(p);nn=nor(w@NN[j]);d=nor(di-nn*(di@nn)+nn*alza);P_=[];Lm=[];Nd=[];wi=w@Wc[j];f=rng.uniform(.75,1.35);fa=rng.uniform(0,6.28);ro=rng.normal()*gira;to=rng.normal()*.9
    for k in range(seg+1):
        v=k/seg;j,w=cerca(p);n1=nor(w@NN[j]);n2=nor(w@NS[j]);h=(p-w@X[j])@n1;me=lev*np.sin(min(1,v*1.7)*np.pi/2)+punta*v**2.5
        if k:p=p+n1*(me-h)*.8
        la=nor(np.cross(n1,d));a_=ro+to*(v-.4);lb=nor(la*np.cos(a_)+n1*np.sin(a_));P_.append(p.copy());Lm.append(lb*ancho/2*(1-.22*v));Nd.append(nor(n2+n1*.45+d*.10+la*np.sin(6.28*f*v+fa)*.30))
        t_=nor(d-n1*(d@n1));giro=onda*np.cos(6.28*f*(v+.5/seg)+fa);d2=nor(t_+la*giro-up*cae);p=p+d2*largo/seg;d=nor(t_+la*giro*.55-up*cae)
    tira(np.array(P_),np.array(Lm),np.array(Nd),caja,c0,wi,np.interp(np.linspace(0,1,seg+1),[0,.35,1],[.42,.86,1.12]) if tapa is None else tapa)
lg=lambda:CAJ['largo'][rng.integers(8)]
tM=ML['t']/1000;PB_=ML['piel'].astype(float);kB=cKDTree(PB_)
def suelto(p,la,an,al,pu,on,cj,c0,seg=5):# un mechón que nace dentro de la melena y asoma
    f,l=flujo(p);t_=tM[kB.query(p,3)[1]].mean();j,w=cerca(p);n1=nor(w@NN[j]);rizo(p+n1*t_*.55,f+rng.normal(size=3)*.45,la,an,t_+al,cj,c0,seg,on,.25,pu,np.linspace(.80,1.05,seg+1),gira=.35)
# ---- la orilla: tiras de canto con el perfil de rizos de la lámina; de frente no se ven, en la silueta son los pelos que se escapan ----
LM_=loc(PM_);HB=ML['hl'];DBm=ML['db'];EM_=np.unique(np.sort(np.vstack([ML['T'][:,[0,1]],ML['T'][:,[1,2]],ML['T'][:,[2,0]]]),1),axis=0);VNm=np.stack([NM_@ej,NM_@up,NM_@fr],1);kL=cKDTree(LM_);PLN=[(np.array([x,0,0.]),np.array([1.,.10*np.sign(x),.06])) for x in(-66,-52,-38,-24,-9,7,22,37,51,65)]+[(np.array([0,20,-90.]),np.array([.05*(-1)**i_,-np.sin(a),np.cos(a)])) for i_,a in enumerate(np.radians([-52,-32,-14,4,22,42,64,88]))]
def corta(o_p,n_p):# la melena, cortada por un plano: líneas ordenadas por su ángulo alrededor del cráneo
    n_p=nor(n_p);d=(LM_-o_p)@n_p;a,b=EM_.T;m=d[a]*d[b]<0;t=(d[a]/(d[a]-d[b]+1e-12))[m][:,None];P_=LM_[a[m]]*(1-t)+LM_[b[m]]*t;c=np.array([0,20,-90.]);c=c-n_p*((c-o_p)@n_p);e2=np.array([0,1.,0]) if abs(n_p[1])<.8 else np.array([0,0,1.]);e2=nor(e2-n_p*(e2@n_p));e1=np.cross(n_p,e2);an=np.arctan2((P_-c)@e2,(P_-c)@e1);an=np.where(an<-np.pi/2,an+2*np.pi,an);k=np.argsort(an);P_=P_[k]
    if len(P_)<8:return []
    s_=np.r_[0,np.linalg.norm(np.diff(P_,axis=0),axis=1)];r=[];i0=0
    for i in list(np.where(s_>15)[0])+[len(P_)]:
        if i-i0>6:q_=P_[i0:i].copy();q_[1:-1]=(q_[1:-1]*2+q_[2:]+q_[:-2])/4;r.append(q_)
        i0=i
    return r
for i_,(o_p,n_p) in enumerate(PLN):
    for C_ in corta(o_p,n_p):
        d_=np.r_[0,np.linalg.norm(np.diff(C_,axis=0),axis=1).cumsum()]
        if d_[-1]<40:continue
        k_=int(d_[-1]/9);C2=np.stack([np.interp(np.linspace(0,d_[-1],k_+1),d_,C_[:,c]) for c in range(3)],1);dd_,jj=kL.query(C2,4);ww=1/(dd_+.5);ww/=ww.sum(1,keepdims=True);nn=nor((VNm[jj]*ww[...,None]).sum(1));hh=(HB[jj]*ww).sum(1);bb_=(DBm[jj]*ww).sum(1);ok=(hh>13)&(bb_>9);x,y,w,h=CAJ['orilla'][rng.integers(3)];le=k_*9/330;u0=rng.uniform(.10,max(.101,.90-le)) if le<.8 else .10;fl=rng.random()<.5;ba0=o_
        for a in range(k_+1):
            uu=u0+(a*9/330 if not fl else (k_-a)*9/330);uu=np.clip(uu,.01,.99);nw=mun(nn[a]);bp=E0+mun(C2[a])/1000;jw=kd.query(bp)[1];tw=rng.normal()*.0022
            for vv,hh_ in((.99,-6.),(.19,7.06)):V['p'].append(bp+nw*(hh_*.92)/1000+nor(np.cross(nw,up+fr*.3))*tw*(hh_>0));V['n'].append(nw);V['u'].append([(x+w*uu)/LH,(y+h*vv)/LH]);V['q'].append([210,*(127.5+127.5*nor(nw*.4-up*.5)).astype(int)]);V['w'].append(Wc[jw]);V['c'].append(CM*(1.05 if vv<.5 else .8));V['m'].append(np.zeros(3));V['z'].append(bp)
        for a in range(k_):
            if ok[a] and ok[a+1]:c_=ba0+a*2;I.extend([[c_,c_+1,c_+2],[c_+1,c_+3,c_+2]])
        o_+=2*(k_+1)
den2=ss(10,20,y_-lin)*(ore<.2)*(1-ss(50,60,np.abs(q['xs']))*ss(34,24,y_)*(zf>-112))*(1-(zf>-34)*ss(30,18,y_-lin))*ss(-52,-38,y_)
for p in siembra(den2,.021):suelto(p,rng.uniform(.020,.032)*(1 if loc(p)[1]>40 else .75),rng.uniform(.006,.010),rng.uniform(-.001,.0015),rng.uniform(.000,.003),rng.uniform(1.0,2.0),lg(),CM*rng.uniform(.95,1.5),6)
for p in siembra(den2*np.exp(-(q['xs']/17)**2)*(y_>30),.0095):suelto(p,rng.uniform(.022,.036),rng.uniform(.008,.013),rng.uniform(-.0005,.002),rng.uniform(.000,.003),rng.uniform(1.0,2.0),lg(),CM*rng.uniform(.9,1.45),6)# tapan la raya donde se juntan las dos mitades
# ---- la capa de encima: mechones anchos por toda la cabeza, para que el volumen lo hagan ellos y no el dibujo ----
for p in siembra(np.maximum(den2,ss(3,9,y_-lin)*(zf>-34)*ss(66,56,ax)),.0098):suelto(p,rng.uniform(.024,.040)*(1 if loc(p)[1]>30 else .72),rng.uniform(.013,.020),rng.uniform(-.0005,.0025),rng.uniform(.000,.004),rng.uniform(.7,1.5),CAJ['largo'][rng.integers(5)],CM*rng.uniform(.75,1.45),4)
# ---- el borde: flequillo desigual, sienes y patillas ----
fz_=ss(-24,-12,zf)*ss(64,54,ax);d_=y_-lin
def borde(m,sep,di,la,an,lev,on,alza,cj='largo',tapa=(.55,.80,1.0),br=(.7,1.2),pu=(0,.003),cae=.10,seg=5):
    for p in siembra(m,sep):
        l=loc(p);t_=tM[kB.query(p,3)[1]].mean();f=di(l,p)+rng.normal(size=3)*.22;rizo(p,f,rng.uniform(*la)*np.interp(fbm(p[None],38,51)[0],[.32,.68],[.62,1.55]),rng.uniform(*an),min(t_,.006)*.5+rng.uniform(*lev),CAJ[cj][rng.integers(len(CAJ[cj]))],CM*rng.uniform(*br),seg,rng.uniform(*on),alza,rng.uniform(*pu),np.interp(np.linspace(0,1,seg+1),[0,.35,1],tapa),cae,.35)
ond_=lambda p,s:(fbm(p[None],30,s)[0]-.5)*3.2
fle=lambda l,p:-up*1.0+fr*.45+ej*(ond_(p,41)*1.5+.45)+ej*rng.normal()*.35
borde(fz_*ss(-4,1,d_)*ss(20,12,d_),.0055,fle,(.011,.028),(.010,.017),(.0015,.004),(.5,1.5),.35)
borde(fz_*ss(-9,-3,d_+(fbm(X,30,53)-.5)*16)*ss(6,1,d_),.0078,fle,(.007,.017),(.007,.012),(.0008,.002),(.5,1.3),.25,br=(.8,1.3))
sie=ss(44,52,ax)*ss(-12,-22,zf)*ss(-72,-64,zf)*(ore<.25)*ss(5,10,y_)
borde(sie*ss(-3,2,d_)*ss(16,8,d_),.0066,lambda l,p:-up*1.0+fr*(.35+ond_(p,43)*.4),(.010,.018),(.009,.014),(.0006,.0018),(.4,1.1),.22)
borde(sie*ss(-6,-3,d_)*ss(3,0,d_)*ss(12,16,y_),.0066,lambda l,p:-up*1.0+fr*(.15+ond_(p,43)*.4),(.007,.013),(.005,.007),(.0003,.0010),(.2,.8),.15,'ralo',(.9,1.,1.1),(.8,1.2),seg=3)
pat=ss(58,63,ax)*ss(-54,-60,zf)*ss(-84,-76,zf)*ss(-7,-3,y_)*ss(22,14,y_)
borde(pat,.0052,lambda l,p:-up*1.0+fr*(.12-.5*(l[1]<-10)),(.008,.013),(.008,.012),(.0003,.0010),(.1,.6),.15,br=(.75,1.15),seg=4)
_oj=np.load(os.environ.get('LAMINA','lamina')+'/orejas.npz');_ej=(cKDTree(X[np.isin(z['idx'],np.r_[_oj['l'],_oj['r']])]).query(X)[0]>.004)*1.# nunca desde la propia oreja
borde(_ej*ss(60,66,ax)*ss(-107,-111,zf)*ss(-128,-122,zf)*ss(-34,-28,y_)*ss(20,14,y_),.0058,lambda l,p:-up*1.0-fr*.8,(.007,.012),(.006,.010),(.0002,.0008),(.2,.6),.08)# detrás de la oreja
# ---- mechones pegados: solo salen con el pelo mojado; caen por la frente y las sienes ----
MO0=o_
for a_ in np.r_[np.linspace(-50,50,17)+rng.normal(size=17)*2.0,[-62,-60,61,63]]:
    s_=abs(a_)>55;k=np.argmin(np.where(NN@fr>-.3,(q['xs']-a_)**2+(y_-lin-(3 if s_ else 6+rng.uniform(-2,3)))**2+(0 if not s_ else (zf+44)**2),1e9));rizo(X[k],-up+fr*.4+ej*rng.normal()*.35,rng.uniform(.024,.044)*(.6 if s_ else 1),rng.uniform(.0055,.0095),.0010,lg(),CM*.8,6,rng.uniform(.25,.8),.12,.0003,np.linspace(.8,1.05,7),.12,.1)
MO1=o_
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
PV=np.array(V['p']);_,jv=kd.query(PV);hh=np.clip(((PV-X[jv])*NN[jv]).sum(1)*1000*4,0,60).round();_k=np.arange(o_)>=MO1;hh[_k]=0;hh[VB0:]=127;hh[MO0:MO1]=-127
pickle.dump({'h':hh,**{k:np.array(v) for k,v in V.items()},'barba':[VB0,o_],'I':np.array(I),'GR':GR,'pest':PEST,'manto':NMAN},open('pelo.pkl','wb'))
