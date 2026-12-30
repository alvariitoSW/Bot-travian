# 6.º paso (cabeza): la cara, el cuello y el escote en la hoja, sobre la piel de MakeHuman. Escribe cara.npz: C color, H relieve en mm, R brillo.
from atlas import P0,F,W,hn,UV,cKDTree
from zonas import *;import pickle;from PIL import Image
from piel_mh import base
A_=pickle.load(open('atlas.pkl','rb'));fi,ba,TR,REG,NR=A_['fi'],A_['ba'],A_['TR'],A_['REG'],A_['NR'];rng=np.random.default_rng(23)
MA=fi>=0;t0=fi[MA];b0=ba[MA].astype(np.float32);rg=REG[TR[t0,0]];m=np.isin(rg,[NR.index(k) for k in('cara','orejas','nucai','nucad','pecho')]);t_,b_,rg=t0[m],b0[m],rg[m];V3=np.stack([F[TR[:,0],TR[:,j]] for j in(1,2,3)],1);PC=z['PC'];n=len(t_)
TF=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])]);fn=np.cross(PC[TF[:,1]]-PC[TF[:,0]],PC[TF[:,2]]-PC[TF[:,0]]);NV=np.zeros_like(PC);[np.add.at(NV,TF[:,q],fn) for q in range(3)];NV=nor(NV)
it=lambda a:np.einsum('nk,nk...->n...',b_,a[V3[t_]].astype(np.float32));X=it(PC);N=nor(it(NV));q=zonas(X,N);xs,ax,y,zf,nl,fre,ore,lab,pel,bar,cej,cs=[q[k] for k in('xs','ax','y','zf','nl','fre','ore','lab','pel','bar','cej','cs')]
C=base(TR,t_,b_,F,UV,X);H=np.zeros(n,np.float32);R=np.full(n,.60,np.float32);yl=-71
def mez(c,k):
    global C
    k=np.clip(k,0,1);C=C*(1-k[:,None])+np.asarray(c,np.float32)*k[:,None]
def por(c,k):
    global C
    C=C*(1+(np.asarray(c,np.float32)-1)*np.clip(k,0,1)[:,None])
G=lambda x,y0,a,b,p=2:np.exp(-np.abs((ax-x)/a)**p-np.abs((y-y0)/b)**p)
big=fbm(X,16,1);med=fbm(X,60,2);fino=fbm(X,240,3,2);gra=rui(X,620,4)
# ---- color por zonas: frente más amarilla, sangre en nariz, pómulos y orejas, ojeras, barba azulada ----
C*=(.90+.14*big+.12*(med-.5)+.10*(fino-.5)+.07*(gra-.5))[:,None]
nar=np.clip(1.1*G(0,-38,15,14)+.5*G(0,-10,8,20),0,1)*fre;mej=np.clip(G(40,-26,20,14)+.45*G(56,-20,14,16),0,1)*ss(-.35,.2,nl[:,2]);fre_=ss(24,38,y)*fre
por([1.02,.985,.86],fre_*.8);por([1.10,.80,.74],nar*(.55+.45*med)+.12*fre);por([1.10,.80,.75],mej*(.35+.75*ss(.35,.7,med*.6+fino*.4)));por([1.18,.80,.76],ore*.8*ss(62,70,ax))
cap=np.exp(-((fbm(X,150,31,2)-.5)/.030)**2)*(nar+mej);por([1.06,.70,.70],cap*.40)                         # venillas
sol=ss(-.2,.9,nl[:,1])*fre;por([.88,.80,.72],sol*.55);por([.80,.80,.84],ss(-88,-112,y)*.45)
for O in(OL,OR):
    c=loc(O[:3]);dx,dy=xs-c[0],y-c[1];r=np.hypot(dx/21,(dy+4)/13);por([.78,.64,.70],.80*ss(1.5,.75,r)*fre)      # cuenca
    b=np.exp(-((dy+13+.006*dx**2)/4.0)**2-(dx/17)**4);por([.80,.70,.78],b*.55*fre)                                 # bolsa
    r2=np.hypot(dx/16.3,(dy-.2)/7.2);bo=np.exp(-((r2-1)/.13)**2)*fre;mez([.24,.115,.092],bo*.40);por([.42,.34,.34],np.exp(-((r2-1.02)/.07)**2)*ss(-1,3,dy)*.75*fre);R[:]=R*(1-.45*bo)
    H+=(-.16*np.exp(-((dy-10.5+.010*dx**2)/.9)**2-(dx/17)**4)*fre).astype(np.float32)
# ---- labios secos: dos tonos, grietas y pellejos ----
lz=np.exp(-(ax/25)**6-np.abs((y-yl)/8.2)**4)*fre;por([.74,.62,.66],lz*.75);por([.78,.74,.78],lz*ss(yl-1,yl+4,y)*.55);gr=np.abs(np.sin(xs*1.15+1.6*rui(X,170,9)+.5*np.sin(y*.5)))**6;H-=(.17*lz*gr).astype(np.float32);por([.62,.50,.52],lz*gr*.55);sec=lz*ss(.56,.72,fbm(X,210,14,2));mez([.36,.22,.17],sec*.55);H+=(.08*sec).astype(np.float32);R=R*(1-lz)+lz*(.40+.25*sec)
por([.30,.20,.20],np.exp(-(ax/24.5)**6-((y-yl+.4*np.cos(xs*.12))/1.0)**2)*fre*.9)
por([.72,.64,.66],(np.exp(-((ax-25.5)/3)**2-((y-yl+1)/3.5)**2))*fre*.6)
# ---- arrugas: nada de gusanos; surcos finos, rotos por el ruido, con el borde blando ----
wa=(fbm(X,42,20)-.5)*6;ro=lambda s:ss(.30,.62,fbm(X,75,s,2))
def arr(d,h,w,k,s=0):
    global H
    k=k*(.25+.75*ro(40+s));g=np.exp(-np.abs(d/w)**1.5)*k;H-=(h*g).astype(np.float32);H+=(h*.35*np.exp(-((np.abs(d)-w*3)/(w*2))**2)*k).astype(np.float32);por([.80,.72,.70],g*.45)
for j,(y0,h) in enumerate(((32,.17),(38.5,.09),(44,.22),(50,.09),(56,.15))):arr(y-(y0+2.4*np.sin(xs*.05+j)+wa*.55+.0022*ax**2),h,.65,ss(46,24,ax)*fre,j)
arr(ax-(7.2+.10*np.abs(y-18)+wa*.2),.24,.7,np.exp(-((y-20)/8)**2)*fre,6);arr(y-(5+.02*xs+wa*.2),.16,.8,np.exp(-(ax/9)**4)*fre,7)
for O in(OL,OR):
    c=loc(O[:3]);dx=(xs-c[0])*np.sign(c[0]);dy=y-c[1]
    for i,a in enumerate((-20,-6,8,21)):arr(dy+1-(dx-18)*np.tan(np.radians(a))+wa*.25,.13,.50,ss(17,21,dx)*ss(35,25,dx),8+i)
    for i in range(4):arr(dy+8.4+i*2.3+(.0065+.001*i)*(dx-2)**2+wa*.18,.085,.42,ss(20,10,np.abs(dx))*fre,12+i)
arr(ax-(18.5+.40*(-34-y)+wa*.25),.26,1.3,ss(-32,-42,y)*ss(-76,-60,y)*fre,17)
for i,y0 in enumerate((-126,-141,-158)):arr(y-(y0+3*np.cos(xs*.03)+wa),.15,.9,ss(-.2,.4,nl[:,2]),18+i)
# ---- cuello: los dos músculos largos, la nuez ----
cu=ss(-108,-122,y);H+=(1.2*np.exp(-((ax-(12+.30*(y+185)))/7)**2)*cu*ss(-190,-170,y)*ss(0,.5,nl[:,2])).astype(np.float32);H+=(1.1*np.exp(-(xs/7)**2-((y+138)/9)**2)*fre).astype(np.float32)
# ---- poros y grano: anchos en nariz y mejillas, finos en la frente; celdas cruzadas entre ellos ----
gp=(.45+1.0*G(0,-34,17,22)+.8*G(30,-30,18,20)+.25*fre_)*(1-.8*lz);cel=cKDTree(X[rng.choice(n,min(n,260000),replace=False)]) if 0 else None
p1=rui(X,820,4);p2=rui(X,1500,5);p3=rui(X,430,8);poz=ss(.66,.90,p1)*gp;H-=(.085*poz).astype(np.float32);H+=(.050*(p2-.5)+.055*(p3-.5)).astype(np.float32);por([.80,.72,.70],poz*.38)
# ---- pecas del sol, lunares y cicatrices ----
def manchas(num,r0,r1,c,k0,reg,sem):
    g=np.random.default_rng(sem);I=np.where(reg)[0];k=g.choice(I,num);d,j=cKDTree(X[k]).query(X);mez_=ss(1.2,.4,d*1000/g.uniform(r0,r1,num)[j]*(.8+.5*fino))*k0*g.uniform(.4,1,num)[j];por(c,mez_)
manchas(170,.7,1.9,[.76,.66,.60],.55,(fre>.4)&(y>-55)&(y<64),3);manchas(60,1.5,3.6,[.84,.76,.72],.45,(fre>.2),4);manchas(9,.6,1.1,[.25,.18,.17],.9,(y>-150),5)
def cic(a,b,w,k=.75):
    global H
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;s=(xs-a[0])*d[0]+(y-a[1])*d[1];t=(xs-a[0])*-d[1]+(y-a[1])*d[0]+.7*np.sin(s*.45)+wa*.12;f=ss(-1,4,s)*ss(L+1,L-4,s)*fre*(.5+.5*ro(60));g=np.exp(-(t/w)**2)*f;mez([.31,.185,.145],g*k);por([1.05,.80,.80],np.exp(-(t/(w*3))**2)*f*.35);H-=(.22*g).astype(np.float32)
cic([27,6],[36,31],1.0,.55);cic([-50,-14],[-33,-29],.75,.38)
# ---- por dónde crece el pelo: el cuero y la sombra de la barba, con cañones ----
cañ=ss(.45,.72,rui(X,1050,12));PE=np.array([.032,.0195,.0135]);por([.70,.76,.86],bar*.55);mez(PE*.85,pel*(.95+.04*cañ));R=np.maximum(R,.86*pel);mez(PE*1.2,np.maximum(0,np.maximum(bar**1.35*(.52+.34*cañ)*(.82+.18*ro(38)),cej*(.64+.32*cañ))));H+=(.07*bar*cañ).astype(np.float32)
# ---- sal seca: muy poca, en grumos pequeños, donde se evapora el agua (ceja, sien, borde de la barba, clavícula) ----
sa=ss(.60,.74,fbm(X,95,70))*ss(.52,.78,rui(X,700,71))*(.25+.5*np.exp(-((y-24)/7)**2)+.4*np.exp(-((y+48)/7)**2)*(ax>30)+.35*ss(-150,-190,y))*(1-pel);mez([.42,.34,.27],sa*.45);R+=.2*sa
# ---- brillo: grasa en nariz, frente y mentón; mate en la barba y el cuello ----
gra_=np.clip(1.1*G(0,-30,11,24)+.65*np.exp(-(ax/34)**4-((y-40)/20)**4)+.55*G(38,-20,16,10)+.4*G(0,-98,14,9),0,1)*fre;R=R-.20*gra_+.10*bar+.07*(med-.5)+.10*poz;R=np.clip(R+.08*ss(-100,-130,y)+.25*pel,.28,.90)
np.savez('cara.npz',C=C.astype(np.float32),H=H,R=R);print('cara',n)
