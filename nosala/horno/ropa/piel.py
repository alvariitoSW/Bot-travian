# 5.º paso: pinta la piel en la hoja: color y relieve (milímetros) punto a punto, sabiendo a qué hueso, músculo, dedo o vena corresponde cada texel. Escribe piel_c.png y piel_n.png.
from atlas import *
from PIL import ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,distance_transform_edt
A_=pickle.load(open('atlas.pkl','rb'));fi,ba,TR,UN,REG,NR,ES=A_['fi'],A_['ba'],A_['TR'],A_['UN'],A_['REG'],A_['NR'],A_['ESP'];rng=np.random.default_rng(11)
MA=fi>=0;yy,xx=np.where(MA);t_=fi[MA];b_=ba[MA].astype(np.float32);V3=np.stack([F[TR[:,0],TR[:,j]] for j in(1,2,3)],1);rg=REG[TR[t_,0]];n=len(t_)
def nor(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
TF=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])]);fn=np.cross(P0[TF[:,1]]-P0[TF[:,0]],P0[TF[:,2]]-P0[TF[:,0]]);NV=np.zeros_like(P0);[np.add.at(NV,TF[:,q],fn) for q in range(3)];NV=nor(NV)
it=lambda a:np.einsum('nk,nk...->n...',b_,a[V3[t_]].astype(np.float32))
P=it(P0);N=nor(it(NV));J=lambda h:Ca[hn.index(h)];Jf=lambda h:Co[hn.index(h)];ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));R=lambda *k:np.isin(rg,[NR.index(q) for q in k])
def az(i,j,k):i,j,k=[v.astype(np.uint32) for v in(i,j,k)];h=i*np.uint32(374761393)+j*np.uint32(668265263)+k*np.uint32(2147483647%1274126177);h=(h^(h>>np.uint32(13)))*np.uint32(1274126177);return ((h^(h>>np.uint32(16)))&np.uint32(65535)).astype(np.float32)/65535
def rui(p,f,s=0):
    q=(p*f+s*17.31+1000).astype(np.float32);i=np.floor(q).astype(np.int32);u=q-i;u=u*u*(3-2*u);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+az(i[:,0]+a,i[:,1]+b,i[:,2]+c)*(u[:,0] if a else 1-u[:,0])*(u[:,1] if b else 1-u[:,1])*(u[:,2] if c else 1-u[:,2])
    return r
fbm=lambda p,f,s=0,o=3:sum(rui(p,f*2.1**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
# ---- ejes de cada tramo (lado izquierdo): t a lo largo, ang alrededor, r distancia al hueso ----
def tramo(a,b,delante,lado):
    L=np.linalg.norm(b-a);u=(b-a)/L;e1=nor(delante-u*(delante@u));e2=nor(lado-u*(lado@u)-e1*(lado@e1));d=P-a;h=d@u;q=d-np.outer(h,u);return h/L,np.degrees(np.arctan2(q@e2,q@e1)),np.linalg.norm(q,axis=1)
SH,EL,WR=J('upperarm01.L'),J('lowerarm01.L'),J('wrist.L');HI,KN,AN=J('upperleg01.L'),J('lowerleg01.L'),J('foot.L');fd=nor(J('finger3-1.L')-WR);tr=J('finger2-1.L')-J('finger5-1.L');tr=nor(tr-fd*(tr@fd));pal=np.cross(fd,tr);pal*=np.sign(((J('finger3-3.L')-J('finger3-1.L'))@pal))
AR=R('brazo','mano');PI_=R('pierna','pie')
ub=tramo(SH,EL,nor(WR-EL),np.array([1.,.3,0]));ab=tramo(EL,WR,-pal,tr);mu=tramo(HI,KN,np.array([0,0,1.]),np.array([1.,0,0]));ca=tramo(KN,AN,np.array([0,0,1.]),np.array([1.,0,0]));SEG=dict(ub=ub,ab=ab,mu=mu,ca=ca)
arr=((P-EL)@nor(WR-EL)<0);DE_={'ub':R('brazo')&arr,'ab':AR&~arr&(((P-WR)@fd)<.015),'mu':R('pierna')&(P[:,1]>KN[1]),'ca':PI_&(P[:,1]<=KN[1])}
KI=np.where(R('mano','brazo','pierna','pie'))[0][::3];KT=(cKDTree(P[KI]),KI)
def sitio(s,t0,a0):# punto de la superficie en (t,ángulo) de un tramo
    k=np.where(DE_[s])[0][::7];T_,A,_r=SEG[s];da=np.abs((A[k]-a0+180)%360-180);j=k[np.argmin((T_[k]-t0)**2*6+(da/90)**2)];return P[j]
def linea(pts,on=.004,seed=0):# polilínea con ondas suaves
    pts=np.array(pts);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];m=max(8,int(d[-1]/.0012));s=np.linspace(0,d[-1],m);from scipy.interpolate import PchipInterpolator
    Q=PchipInterpolator(d,pts)(s) if len(pts)>2 else np.stack([np.interp(s,d,pts[:,c]) for c in range(3)],1);g=np.random.default_rng(seed);w=sum(np.outer(np.sin(s*g.uniform(60,260)+g.uniform(0,6)),g.normal(size=3))/(1+k) for k in range(3))*on*.35;Q=Q+w*np.sin(np.pi*np.linspace(0,1,m))[:,None];return P[KT[1][KT[0].query(Q)[1]]]
def dist(L,k):# distancia de los texeles k a las líneas, y la línea más cercana
    pt=np.vstack(L);d=np.full(n,9.,np.float32);d[k]=cKDTree(pt).query(P[k],workers=-1)[0];return d
H=np.zeros(n,np.float32)# relieve en mm
C=np.tile(np.array([.215,.112,.071],np.float32),(n,1))
def mez(c,k):
    global C
    C=C*(1-k[:,None])+np.asarray(c,np.float32)*k[:,None]
def por(c,k):
    global C
    C=C*(1+(np.asarray(c,np.float32)-1)*k[:,None])
big=fbm(P,9,1);med=fbm(P,34,2);fino=fbm(P,130,3,2);poro=rui(P,620,4);poro2=rui(P,1150,5)
# ---- tono: lo que ve el sol, más tostado; el interior de brazos y muslos, más claro; manchas de sangre bajo la piel ----
C*=(.90+.20*big+.10*(med-.5)+.07*(fino-.5))[:,None]
sol=np.zeros(n);sol[AR]=ss(-.7,.7,-(N[AR]@pal))*.8+.2;m=DE_['ub'];sol[m]*=ss(.15,.8,ub[0][m]);m=PI_;sol[m]=ss(-.6,.6,N[m,2])*ss(.80,.45,P[m,1]);m=R('cara','orejas','nucai','nucad');sol[m]=.55+.35*ss(-.2,.8,N[m,1]);m=R('pecho');sol[m]=.35+.3*ss(1.36,1.46,P[m,1])
por([.80,.70,.62],sol*.75);por([1.10,1.12,1.14],(1-sol)*.45);por([1.10,.86,.82],ss(.52,.72,med)*.30)
# ---- músculos y tendones: surcos (mm de hondo, mm de ancho) en (t, ángulo). 0 = cara de delante; 90 = por fuera ----
SU=[('ub',[(.22,92),(.55,84),(.93,72)],-1.5,7),('ub',[(.22,-88),(.6,-84),(.95,-70)],-1.3,8),('ub',[(.02,18),(.22,48),(.44,84)],-1.6,6),('ub',[(.02,150),(.22,128),(.44,94)],-1.5,6),('ub',[(.45,178),(.75,172),(.95,175)],-.8,9),('ub',[(.62,0),(.95,2)],.9,14),
 ('ab',[(.02,118),(.28,92),(.60,66),(.86,52)],-1.4,6),('ab',[(.06,48),(.35,34),(.72,20)],-1.1,5),('ab',[(.05,-8),(.40,-6),(.80,2)],-1.0,5),('ab',[(.02,-52),(.45,-58),(.92,-62)],-1.6,6),('ab',[(.30,60),(.62,30),(.80,24)],-.7,5),('ab',[(.45,178),(.75,176),(.97,176)],.9,3.2),('ab',[(.60,152),(.97,160)],.8,3),('ab',[(.05,170),(.42,150)],-1.0,7),
 ('mu',[(.18,22),(.50,30),(.84,38)],-1.7,9),('mu',[(.35,-24),(.62,-30),(.88,-22)],-1.6,8),('mu',[(.05,-8),(.35,-55),(.75,-92),(.98,-104)],-1.4,9),('mu',[(.15,96),(.60,98),(.97,104)],-1.8,10),('mu',[(.25,180),(.60,180),(.85,180)],-1.4,12),('mu',[(.86,-46)],2.6,22),('mu',[(.80,44)],1.6,20),('mu',[(.80,152),(1.0,158)],1.6,6),('mu',[(.80,-152),(1.0,-158)],1.6,6),
 ('ca',[(.02,180),(.22,180),(.40,180)],-1.7,7),('ca',[(.34,-96),(.44,-128),(.40,-172)],-2.0,7),('ca',[(.30,100),(.38,132),(.38,172)],-1.8,7),('ca',[(.08,10),(.40,6),(.80,-4)],-1.0,5),('ca',[(.08,-34),(.45,-38),(.85,-44)],-1.2,6),('ca',[(.10,62),(.45,66),(.82,74)],-1.3,6),('ca',[(.48,112),(.88,122)],-1.0,6),('ca',[(.60,158),(.96,164)],-1.6,6),('ca',[(.60,-158),(.96,-164)],-1.6,6)]
for i,(s,q,h,w) in enumerate(SU):
    k=np.where(DE_[s])[0];pts=[sitio(s,*x) for x in q];L=[linea(pts,.002,i)] if len(pts)>1 else [np.array(pts)];d=dist(L,k)*1000;T_=SEG[s][0];e=np.ones(n) if len(pts)<2 else .35+.65*ss(q[0][0]-.05,q[0][0]+.12,T_)*ss(q[-1][0]+.06,q[-1][0]-.10,T_);g=np.exp(-(d/w)**2)*e;H+=(h*g).astype(np.float32);por([.86,.82,.80],np.clip(-h,0,2)*g*.16)
# rótula, codo, espinilla y tobillos
rot=(P-(KN+[0,.012,.055]))*1000;m=PI_;H[m]+=(1.6*np.exp(-(np.hypot(rot[m,0]/24,rot[m,1]/27))**4)-1.5*np.exp(-((np.hypot(rot[m,0]/29,rot[m,1]/33)-1)/.16)**2))*ss(.0,.5,N[m,2])
# ---- la mano: nudillos, pliegues, tendones y uñas ----
UNA=np.zeros(n);ARR=np.zeros(n);ROJ=np.zeros(n);w_=P0[:0];Wb=lambda h:it(W[:,[hn.index(h)]])[:,0]
dor=-(N@pal);HM=AR&(((P-WR)@fd)>-.03)
def dedo(b,k,q1,q2,q3,fin,up_,an,mano=True):# pliegues en las articulaciones y uña de un dedo; k = texeles del dedo
    global H
    X=P[k];fw=FW_[k];No=N[k];pp=[q1,q2,q3,fin];h=np.zeros(k.sum());ro=np.zeros(k.sum());ar_=np.zeros(k.sum());un=np.zeros(k.sum())
    for i,(a,c) in enumerate(zip(pp[:-1],pp[1:])):
        L=np.linalg.norm(c-a);u=(c-a)/L;s=(X-a)@u;arb=nor(up_-u*(up_@u));la=np.cross(u,arb);do=No@arb;x=(X-a)@la;z=(X-a)@arb;dt=ss(.05,.55,do);pa=ss(.05,.55,-do)
        ce=(np.abs(s)<.016)&(np.linalg.norm(X-a-np.outer(s,u),axis=1)<.022)
        if i>0 or not mano:# arrugas por encima (varias, onduladas) y pliegue por debajo
            for j in range(-3,4):
                c0=j*.0021+.0004*np.sin(x*900+j*2.1);g=np.exp(-((s-c0)/.00042)**2)*np.exp(-(j/2.6)**2)*(.6+.4*np.sin(j*7.3+b));h-=.24*g*dt*ce;ar_+=.5*g*dt*ce
            h+=.45*np.exp(-(s/.0062)**2)*dt*ce;ro+=.75*np.exp(-(s/.008)**2)*dt*ce
        for j in((0,) if i==0 else (-.0011,.0013)):g=np.exp(-((s-j-.0005*np.sin(x*700))/.00048)**2);h-=.42*g*pa*ce;ar_+=.75*g*pa*ce
        if i==0 and mano:h+=.9*np.exp(-(s/.0085)**2-(x/.0085)**2)*dt;ro+=.8*np.exp(-(s/.011)**2-(x/.010)**2)*dt
        if i==2:# la uña: placa en el dorso de la última falange
            v=s/L;xn=x/an;f=ss(.36,.42,v+.10*xn**2)*ss(1.02,.97,v-.02+.16*xn**2)*ss(1.0,.88,np.abs(xn))*ss(.10,.30,do);un=np.maximum(un,f);bo=np.exp(-((np.abs(xn)-1.04)/.10)**2)*ss(.3,.5,v)*ss(1.1,.95,v)*ss(-.1,.2,do)+np.exp(-((v+.10*xn**2-.36)/.035)**2)*(np.abs(xn)<1.05)*ss(.05,.3,do);h-=.28*bo;ar_+=.55*bo;h+=f*(.22-.10*xn**2+.012*np.sin(xn*46))
            ro+=.5*ss(.75,1.05,v)*(1-f)
    H[k]+=h*fw;ROJ[k]=np.maximum(ROJ[k],ro*fw);ARR[k]=np.maximum(ARR[k],np.clip(ar_,0,1)*fw);UNA[k]=np.maximum(UNA[k],un);return
for f,an in zip(range(1,6),(.0078,.0062,.0064,.0060,.0052)):
    ids=[hn.index(f'finger{f}-{i}.L') for i in(1,2,3)];fq=it(W[:,ids]).sum(1);FW_=ss(.02,.30,fq);k=R('mano')&(fq>.02);up_=-pal
    if f==1:up_=nor(np.cross(J('finger1-3.L')-J('finger1-1.L'),pal));up_=nor(up_*np.sign(up_@tr)*.72-pal*.70)
    dedo(f,k,J(f'finger{f}-1.L'),J(f'finger{f}-2.L'),J(f'finger{f}-3.L'),Jf(f'finger{f}-3.L'),up_,an)
def enD(x,y,s=-1):# punto del dorso (s=-1) o la palma a x mm hacia los dedos e y mm hacia el pulgar desde la muñeca
    k=np.where(HM&((dor>.15) if s<0 else (dor<-.15)))[0][::5];q=P[k]-WR;return P[k[np.argmin((q@fd-x/1000)**2+(q@tr-y/1000)**2)]]
nud={f:((J(f'finger{f}-1.L')-WR)@fd*1000,(J(f'finger{f}-1.L')-WR)@tr*1000) for f in(2,3,4,5)};print('nudillos',{k:np.round(v) for k,v in nud.items()})
k=np.where(HM&(dor>-.1))[0]
for f in nud:# tendones extensores
    x,y=nud[f];L=[linea([enD(6,y*.28+2),enD(x*.55,y*.72),enD(x-3,y)],.0006,f)];d=dist(L,k)*1000;tt=((P-WR)@fd)*1000;H+=(.85*np.exp(-(d/2.1)**2)*ss(0,22,tt)*ss(x+2,x-14,tt)*ss(.0,.5,dor)).astype(np.float32)
L=[linea([enD(-2,22),enD(24,34),enD(48,46)],.0004,9)];d=dist(L,k)*1000;H+=(.8*np.exp(-(d/2.0)**2)*ss(0,.5,dor+.3)).astype(np.float32)
# palma: líneas de la vida, cabeza y corazón
xm=nud[3][0];k=np.where(HM&(dor<.2))[0]
for i,q in enumerate([[(xm*.72,34),(xm*.52,12),(xm*.10,6)],[(xm*.74,33),(xm*.55,4),(xm*.42,-26)],[(xm*.98,14),(xm*.80,-8),(xm*.78,-36)],[(2,-22),(1,0),(2,22)],[(-7,-20),(-8,0),(-7,20)]]):
    d=dist([linea([enD(x,y,1) for x,y in q],.0012,40+i)],k)*1000;g=np.exp(-(d/.75)**2)*ss(.1,-.4,dor);H-=(.50*g).astype(np.float32);ARR=np.maximum(ARR,.75*g)
# ---- venas: antebrazo, dorso de la mano, brazo, empeine y pantorrilla ----
VE=[('ab',[(1.0,40),(.80,58),(.52,82),(.24,112),(.02,128)],1.0),('ab',[(.98,-40),(.75,-62),(.45,-92),(.16,-124),(.0,-140)],.8),('ab',[(.96,170),(.70,-170),(.42,178),(.15,158),(.02,150)],.8),('ab',[(.42,178),(.30,140),(.18,122)],.7),('ab',[(.78,58),(.62,24),(.40,14),(.22,40)],.7),('ab',[(.66,-72),(.50,-40),(.32,-30)],.55),
 ('ub',[(.98,64),(.75,52),(.45,46),(.20,34)],1.0),('ub',[(.98,-46),(.70,-60),(.40,-78)],.7),('ub',[(.80,50),(.62,20),(.50,12)],.5),
 ('ca',[(.98,-46),(.72,-62),(.45,-84),(.18,-104),(.0,-118)],.9),('ca',[(.96,120),(.60,146),(.30,160),(.05,170)],.7),('ca',[(.60,-72),(.45,-112),(.34,-150)],.6),('ca',[(.42,-84),(.28,-60),(.12,-64)],.5),('mu',[(.98,-118),(.80,-100),(.55,-84)],.6)]
VL={'a':[],'p':[]};fu={'a':[],'p':[]}
for i,(s,q,h) in enumerate(VE):L=linea([sitio(s,*x) for x in q],.0052,60+i);g='a' if s[1]=='b' else 'p';VL[g].append(L);fu[g].append(np.full(len(L),h))
W3=lambda a,b:((nud[a][0]*.92+nud[b][0]*.92)/2,(nud[a][1]+nud[b][1])/2)
for i,(q,h) in enumerate([([W3(2,3),(xm*.60,20),(xm*.30,16),(2,24)],1.1),([W3(3,4),(xm*.62,-4),(xm*.52,12),(xm*.42,18)],1.),([W3(4,5),(xm*.62,-24),(xm*.30,-22),(0,-24)],1.),([(xm*.62,-4),(xm*.55,-22)],.8),([(xm*.55,42),(xm*.35,30),(4,28)],.8)]):L=linea([enD(x,y) for x,y in q],.0040,90+i);VL['a'].append(L);fu['a'].append(np.full(len(L),h))
TO=J('toe2-1.L');pd=nor((TO-AN)*[1,0,1]);pl=np.cross([0,1.,0],pd);kk=np.where(R('pie')&(N[:,1]>.15))[0][::3]
enP=lambda x,y:P[kk[np.argmin(((P[kk]-AN)@pd-x/1000)**2+((P[kk]-AN)@pl-y/1000)**2)]];lt=np.linalg.norm((TO-AN)*[1,0,1])*1000
for i,q in enumerate([[(lt*.92,-26),(lt*.62,-22),(lt*.25,-24),(-4,-26)],[(lt*.92,14),(lt*.66,10),(lt*.45,-6),(lt*.28,-20)],[(lt*.78,30),(lt*.50,24),(lt*.20,18),(6,22)],[(lt*.66,10),(lt*.60,24)]]):L=linea([enP(*x) for x in q],.0050,120+i);VL['p'].append(L);fu['p'].append(np.full(len(L),.9))
for g,k in(('a',np.where(AR)[0]),('p',np.where(PI_)[0])):
    pt=np.vstack(VL[g]);d,j=cKDTree(pt).query(P[k],workers=-1);d*=1000;f=np.concatenate(fu[g])[j]*(.55+.75*rui(P[k],22,31));H[k]+=(.95*f*np.exp(-(d/1.75)**2)).astype(np.float32);v=np.zeros(n);v[k]=np.clip(f*np.exp(-(d/2.3)**2),0,1);por([.74,.86,.94],v*.50)
# ---- pies: dedos, empeine y talón ----
for f,an in zip(range(1,6),(.0098,.0056,.0052,.0050,.0050)):
    q=[J(f'toe{f}-{i}.L') for i in((1,2,2) if f==1 else (1,2,3))];ids=[hn.index(f'toe{f}-{i}.L') for i in((1,2) if f==1 else (1,2,3))];fq=it(W[:,ids]).sum(1);FW_=ss(.02,.40,fq);k=R('pie')&(fq>.02);fin=Jf(f'toe{f}-{2 if f==1 else 3}.L')
    if f==1:q[2]=q[1]+(fin-q[1])*.05
    dedo(f+7,k,*q,fin,np.array([0,1.,0]),an,False)
m=R('pie');planta=np.zeros(n);planta[m]=ss(-.2,-.7,N[m,1]);tal=np.exp(-((P-(AN+[0,-.05,-.055]))**2).sum(1)/.030**2)*m
for i in(-10,0,11):d=dist([linea([enP(12,i*.3),enP(lt*.55,i),enP(lt*.95,i*1.6)],.0006,140+i)],np.where(m)[0])*1000;H+=(.75*np.exp(-(d/2.4)**2)*ss(0,.5,N[:,1])).astype(np.float32)
# ---- sangre bajo la piel en nudillos, codos, rodillas, talones y yemas ----
cod=np.exp(-((P-(EL-nor(WR-EL)*.012-nor(EL-SH)*0+np.array([0,-.012,-.030])))**2).sum(1)/.024**2)*AR;rod=np.exp(-(np.hypot(rot[:,0],rot[:,1])/30)**2)*PI_*ss(0,.5,N[:,2]);ROJ=np.clip(np.maximum(ROJ,np.maximum(.8*cod,np.maximum(.75*rod,.7*tal))),0,1);ROJ[m]=np.maximum(ROJ[m],.35*planta[m]);por([1.10,.74,.70],ROJ*.72);por([1.12,1.02,.94],planta*.5)
pm=HM&(dor<0);PA=np.zeros(n);PA[pm]=ss(0,-.5,dor[pm]);por([1.20,1.05,1.0],PA*.55);por([1.06,.86,.84],PA*ss(.45,.7,med)*.6)
for s,k,q in(('codo',np.where(AR)[0],[(-.016,.10),(-.010,.12),(-.004,.1)]),):pass
# ---- piel fina: celdas, poros y líneas cruzadas ----
am=np.where(R('cara'),.055,np.where(HM,.060,.050))*(1-UNA);H+=(am*((poro-.5)*1.5+(poro2-.5)*.8)).astype(np.float32);cr=np.zeros(n);k=HM&(dor>0)
for a in(35,-35,90):
    c_,s_=np.cos(np.radians(a)),np.sin(np.radians(a));x=(P[k]@fd)*c_+(P[k]@tr)*s_;cr[k]+=np.abs(np.sin((x+.0008*rui(P[k],150,7+a))*np.pi/.00125))**8
H-=(.055*cr*(1-UNA)).astype(np.float32);por([.90,.87,.86],np.clip(ARR,0,1)*.9)
# ---- lunares, rasguños y cicatrices ----
def mancha(reg,num,r0,r1,c,k0,sem):
    global C
    g=np.random.default_rng(sem);k=np.where(reg)[0]
    if len(k)<50:return
    pt=P[g.choice(k,num)];d,j=cKDTree(pt).query(P[k],workers=-1);r=g.uniform(r0,r1,num)[j];v=np.zeros(n);v[k]=ss(1.15,.65,d*1000/r)*k0;mez(c,v)
mancha(AR|PI_|R('pecho'),46,.7,1.7,[.050,.022,.014],.8,5);mancha(R('cara'),7,.6,1.1,[.060,.026,.017],.75,8)
CI=[('ab',[(.30,20),(.46,44)],1.5),('ab',[(.70,-10),(.75,18)],1.2),('ub',[(.62,60),(.72,96)],1.8),('mu',[(.70,8),(.80,26)],1.9),('ca',[(.35,-14),(.50,4)],1.6),('ca',[(.18,30),(.24,52)],1.2)]
for i,(s,q,w) in enumerate(CI):# cicatrices viejas: pálidas, con el borde hundido
    k=np.where(DE_[s])[0];d=dist([linea([sitio(s,*x) for x in q],.0018,160+i)],k)*1000;g=np.exp(-(d/w)**2);mez([.330,.190,.140],g*.62);H+=(.32*g-.30*np.exp(-((d-w*1.9)/.8)**2)).astype(np.float32)
ro_=[('ab',.55,75),('ab',.35,-20),('ca',.30,8),('ca',.55,30),('mu',.88,10),('ub',.80,120)];RA=[]
for i,(s,t0,a0) in enumerate(ro_):# rasguños frescos de las rocas
    for j in range(4):t1=t0+rng.uniform(-.05,.05);a1=a0+rng.uniform(-16,16);RA.append((s,linea([sitio(s,t1,a1),sitio(s,t1+rng.uniform(.05,.14),a1+rng.uniform(-14,14))],.0014,200+i*7+j)))
for g,k in(('b',np.where(AR)[0]),('p',np.where(PI_)[0])):
    L=[l for s,l in RA if (s[1]=='b')==(g=='b')];d=dist(L,k)*1000;v=np.exp(-(d/.55)**2)*(rui(P,260,50)>.34);mez([.110,.018,.012],v*.75);por([1.12,.72,.68],np.exp(-(d/2.6)**2)*.55);H-=(.12*v).astype(np.float32)
# ---- uñas ----
cu_=UNA;mez([.300,.165,.125],cu_*.70);H=H.astype(np.float32)
# ---- arena y tierra: rodillas, pies, manos; y dentro de los pliegues y bajo las uñas ----
su=np.zeros(n);su[PI_]=.55*ss(.30,.02,P[PI_,1])+.55*rod[PI_]+.25*tal[PI_];su[HM]=.17;su[DE_['ab']]=.12;su=su*ss(.40,.66,fbm(P,46,70)*.6+fbm(P,150,71)*.4);mez([.300,.215,.140],su*.55);sa=(rui(P,900,73)>.80)*su;mez([.46,.36,.25],sa*.55);H+=(.12*sa).astype(np.float32);mez([.050,.032,.021],np.clip(ARR,0,1)*np.where(HM|m,.45,0))
np.savez('piel-cuerpo.npz',H=H,C=C,UNA=UNA);print('ok',n,'relieve mm',H.min(),H.max())
