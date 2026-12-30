#!/usr/bin/env python3
"""Pinta y cuece las texturas del hierro de la lid (aspis por fuera y por dentro, xifos, casco) y sus cuatro blasones.
  python3 nosala/horno/lid/hierro.py [fuera dentro xifos casco blason mota]     (sin nada, todo; necesita numpy y Pillow)
Deja en nosala/datos/: lid-hierro-<x>_c.webp (color, guardado como raíz del lineal) y lid-hierro-<x>_n.webp (gris, en paneles uno
encima de otro: pendiente x, pendiente y, lustre y, en «fuera», además pintura y sombra), lid-hierro-b.webp (blasones), lid-hierro-m.webp
(mota que se repite), lid-hierro-g.webp (grano del cuero y fibra de la madera) y lid-hierro.bin (la malla del casco, sacada de la de Iso y abollada).
Todo es fórmula nuestra; el casco parte de nosala/lab/datos/iso_casco.glb, hecho también por nosotros.
Pendiente guardada con raíz (v=signo·√|n|) para no hacer escalones en lo liso. Lustre: <,45 no es metal (más, más liso); >,55 metal (más, más pulido)."""
import sys,json,struct,io,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
AQUI=Path(__file__).resolve().parents[2];SAL=AQUI/'datos';F=np.float32
hexa=lambda s:(np.array([int(s[i:i+2],16) for i in(1,3,5)],F)/255)**2.2
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mez=lambda a,b,k:a+(b-a)*(k[...,None] if np.ndim(a)==3 or np.ndim(b)==3 or (np.ndim(a)==1 and np.ndim(k)>0) else k)
def rui(h,w,fy,fx,s):
    """ruido de valor suave: fy × fx celdas"""
    r=np.random.default_rng(s);gy,gx=int(math.ceil(fy))+4,int(math.ceil(fx))+4;g=Image.fromarray(r.random((gy,gx),dtype=F))
    return np.asarray(g.resize((w,h),Image.BICUBIC,box=(1.5,1.5,1.5+fx,1.5+fy)),F)
def fb(h,w,fy,fx,s,o=5,g=.5):
    a,t,k=1.,0.,0.
    for i in range(o):
        if fy*2**i>h*.7 and fx*2**i>w*.7:break
        k=k+a*rui(h,w,min(fy*2**i,h*.7),min(fx*2**i,w*.7),s+i*13);t+=a;a*=g
    return k/t
def bor(a,s):
    """desenfoque gaussiano (s en puntos), con el borde repetido"""
    if s<.3:return a
    n=int(s*3+1);k=np.exp(-.5*(np.arange(-n,n+1)/s)**2).astype(F);k/=k.sum()
    if s>6:
        d=int(s/3);h,w=a.shape;b=np.asarray(Image.fromarray(a.astype(F)).resize((max(2,w//d),max(2,h//d)),Image.BOX),F);return np.asarray(Image.fromarray(bor(b,s/d)).resize((w,h),Image.BICUBIC),F)
    for e in(0,1):
        p=np.pad(a,[(n,n) if i==e else (0,0) for i in(0,1)],mode='edge');q=np.zeros_like(a,F)
        for i,v in enumerate(k):q+=v*(p[i:i+a.shape[0]] if e==0 else p[:,i:i+a.shape[1]])
        a=q
    return a
def celdas(h,w,fy,fx,s,j=.9):
    """distancia a la 1.ª y 2.ª semilla y un número por celda"""
    r=np.random.default_rng(s);gy,gx=int(fy)+4,int(fx)+4;P=r.random((gy,gx,3),dtype=F);y,x=np.mgrid[0:h,0:w].astype(F);y=y/h*fy+1;x=x/w*fx+1;iy,ix=y.astype(int),x.astype(int);d1=np.full((h,w),9,F);d2=d1.copy();q=np.zeros((h,w),F)
    for a in(-1,0,1):
        for b in(-1,0,1):
            p=P[iy+a,ix+b];d=np.hypot(iy+a+.5+(p[...,0]-.5)*j-y,ix+b+.5+(p[...,1]-.5)*j-x);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));q=np.where(m,p[...,2],q);d1=np.where(m,d,d1)
    return d1,d2,q
class Lienzo:
    """un plano en metros: x de x0 a x1, y de y0 a y1 (y hacia arriba)"""
    def __init__(s,x0,x1,y0,y1,w,h):s.x0,s.y1,s.w,s.h=x0,y1,w,h;s.px=(x1-x0)/w;s.py=(y1-y0)/h;y,x=np.mgrid[0:h,0:w].astype(F);s.X=x0+(x+.5)*s.px;s.Y=y1-(y+.5)*s.py;s.H=np.zeros((h,w),F)
    def raya(s,p,q,an,fo,reb=.5,bow=0.,mk=None,plano=False):
        """tajo de p a q: ancho an, hondo fo, con rebaba"""
        p,q=np.array(p,F),np.array(q,F);d=q-p;L=float(np.hypot(*d))+1e-9;d/=L;m=an*3+abs(bow)
        i0,i1=sorted(((min(p[0],q[0])-m-s.x0)/s.px,(max(p[0],q[0])+m-s.x0)/s.px));j0,j1=(s.y1-max(p[1],q[1])-m)/s.py,(s.y1-min(p[1],q[1])+m)/s.py
        i0,i1,j0,j1=[int(np.clip(v,0,l)) for v,l in((i0,s.w),(i1+1,s.w),(j0,s.h),(j1+1,s.h))]
        if i1<=i0 or j1<=j0:return
        X=s.X[j0:j1,i0:i1]-p[0];Y=s.Y[j0:j1,i0:i1]-p[1];t=(X*d[0]+Y*d[1])/L;c=X*-d[1]+Y*d[0]-bow*(1-(2*t-1)**2);pu=np.clip(np.minimum(t,1-t)*5,0,1)**.6*(t>0)*(t<1);a=np.abs(c)/(an*(.35+.65*pu)+1e-9)
        v=np.clip(1-a,0,1)*pu;s.H[j0:j1,i0:i1]+=fo*(-v+reb*np.exp(-((a-1.25)/.45)**2)*pu*(a>.7))
        if mk is not None:mk[j0:j1,i0:i1]=np.maximum(mk[j0:j1,i0:i1],np.clip(1.25-a,0,1)*pu)
    def bollo(s,x,y,r,fo,al=1.,gi=0.,H=None,mk=None):
        c,n=math.cos(gi),math.sin(gi);X=s.X-x;Y=s.Y-y;q=((X*c+Y*n)/r)**2+((-X*n+Y*c)/(r*al))**2;v=np.exp(-q*1.6);b=np.exp(-((np.sqrt(q)-1.35)/.35)**2);(s.H if H is None else H).__iadd__(-fo*v+fo*.05*b)
        if mk is not None:mk+=v*min(1,fo/.0025)*.8
    def pend(s,H=None,kx=1.,ky=1.):
        H=s.H if H is None else H;gy,gx=np.gradient(H);gx=gx/s.px*kx;gy=-gy/s.py*ky;l=np.sqrt(gx*gx+gy*gy+1);return -gx/l,-gy/l
def hueco(H,s):return H-bor(H,s)      # + saliente, − hondo
cod=lambda n,u=0.:np.sign(n)*np.sqrt(np.maximum(np.abs(n)-u,0))*.5+.5      # u: lo que no llega, a cero, y pesa menos
def baja(a,w,h):
    if a.ndim==3:return np.dstack([baja(a[...,i],w,h) for i in range(a.shape[2])])
    return np.asarray(Image.fromarray(a.astype(F)).resize((w,h),Image.BOX if a.shape[0]%h==0 else Image.LANCZOS),F)
def guarda(nom,col,pan,w,h,qc=74,qn=42):
    """pan: paneles de 0 a 1, ya a su talla de trabajo; los dos primeros, pendientes"""
    c=np.sqrt(np.clip(baja(col,w,h),0,1));Image.fromarray((c*255+.5).astype(np.uint8)).save(SAL/f'lid-hierro-{nom}_c.webp',quality=qc,method=6)
    q=[cod(baja(p,w,h),.010) if i<2 else baja(p,w,h) for i,p in enumerate(pan)];g=(np.clip(np.vstack(q),0,1)*255+.5).astype(np.uint8);Image.fromarray(g).convert('RGB').save(SAL/f'lid-hierro-{nom}_n.webp',quality=qn,method=6)
    print(nom,(w,h),[round((SAL/f'lid-hierro-{nom}_{k}.webp').stat().st_size/1024) for k in'cn'],'KB')
# ---- bronce del casco de Iso: las mismas medidas de color ----
BR,BRo,BRl,VE,VEc,BA,CU=map(hexa,('#c39c62','#7d5a35','#ecd09c','#4a675a','#6f8f7f','#3a2f25','#3d2617'))
lus=lambda met,rug:np.where(met>.5,.55+.45*np.clip((.72-rug)/.60,0,1),.45*np.clip((.95-rug)/.50,0,1)).astype(F)
def bronce(h,w,f,s,H,px,sucio=1.):
    """color y rugosidad de una chapa vieja: pátina por manchas, crestas pulidas, hondos negros. f = celdas por lado de la mancha grande"""
    a=fb(h,w,f*h/w,f,s,6,.58);b=fb(h,w,f*3.1*h/w,f*3.1,s+91,5,.6);c=hueco(H,.004/px);k=np.clip(c/.00035,-1,1)
    pa=ss(.42,.66,a*.65+b*.35-.10*k);C=mez(np.broadcast_to(BR,(h,w,3)).copy(),BRo,pa*.80);C=mez(C,BRl,np.clip(ss(.1,.9,k)*.6*(1-pa*.6),0,1));C=C*(.86+.28*b)[...,None]
    C=mez(C,hexa('#23180f'),ss(.05,.9,-k)*.66*sucio);R=.30+.24*pa+.10*(b-.5)+.18*ss(.0,.8,-k)-.07*ss(.2,.9,k);return C,R,k,pa,b
# ================= ASPIS =================
RI,HO,IN,BO=.31,.352,.362,.40    # donde acaba el cuenco, por dentro y por fuera, y el canto
def perfil_dentro(r):
    z=.022-.020*(r/RI)**2;t=np.clip((r-RI)/(HO-RI),0,1);return np.where(r<RI,z,np.where(r<HO,.002-.085*(1-np.sqrt(np.clip(1-t**2.2,0,1)))*1.0,-.083))
def arco(f,n=4000,fin=BO):
    r=np.linspace(0,fin,n);z=f(r);return r,np.concatenate([[0],np.cumsum(np.hypot(np.diff(r),np.diff(z)))])
SMAX=.485                        # radio de la textura en metros de recorrido
def polar(L,s0=SMAX):
    s=np.hypot(L.X,L.Y);fi=np.arctan2(L.Y,L.X);r,a=arco(perfil_dentro);return s,fi,np.interp(s,a,r).astype(F),lambda q:float(np.interp(q,r,a))
def fuera():
    N=1280;L=Lienzo(-SMAX,SMAX,-SMAX,SMAX,N,N);s,fi,r,A=polar(L);g=np.random.default_rng(5);X,Y=L.X,L.Y;px=L.px;sR,sH=A(RI),A(HO)
    cu=s<sH+.002;d1,d2,q=celdas(N,N,46,46,3);L.H+=bor(-(d1**2)*.00020*np.where(cu,1,.35),1.2)+(fb(N,N,7,7,8,3)-.5)*.0026
    mk=np.zeros((N,N),F);ta=np.zeros((N,N),F)
    for _ in range(34):
        a=g.random()*6.283;d=sR*1.05*math.sqrt(g.random());L.bollo(d*math.cos(a),d*math.sin(a),g.uniform(.010,.040),g.uniform(.0008,.0036),g.uniform(.45,1),g.random()*3.1,mk=mk)
    for x,y,rr,f in((.115,.085,.048,.0070),(-.17,.13,.040,.0055),(.06,-.20,.044,.0060)):L.bollo(x,y,rr,f,.6,g.random()*3,mk=mk)
    # tajos de espada: largos, casi rectos, casi todos de arriba a un lado
    for i in range(23):
        a=g.random()*6.283;d=.40*math.sqrt(g.random());gi=g.choice([-1,1])*g.normal(.85,.35);l=abs(g.normal(.10,.06))+.025;c=np.array([math.cos(a),math.sin(a)])*d;v=np.array([math.cos(gi),math.sin(gi)])*l/2;L.raya(c-v,c+v,g.uniform(.0008,.0023),g.uniform(.0004,.0011),.55,g.normal(0,.004),ta)
    fi_=np.zeros((N,N),F);h0=L.H.copy()
    for _ in range(1500):
        c=g.uniform(-.47,.47,2);gi=g.random()*3.14;l=g.exponential(.022)+.004;v=np.array([math.cos(gi),math.sin(gi)])*l;L.raya(c-v,c+v,px*g.uniform(.8,1.5),.00006*g.uniform(.4,1.6),.3,g.normal(0,.05)*l,fi_)
    # reborde: cordón repujado al pie del cuenco, trenza de dos cabos y cuentas junto al canto
    u=(s-sH);w=.044;ce=.0215;n=44;th=fi*n;amp=.0098;c1=np.sin(th)*amp;c2=-c1
    def cabo(c,ar):d=np.abs(u-ce-c)/np.sqrt(1+(amp*n/.376*np.cos(th))**2);return np.sqrt(np.clip(1-(d/.0042)**2,0,1))*.0011+.0*ar
    t1,t2=cabo(c1,0),cabo(c2,1);so=np.cos(th)>0;tr=np.where(so,np.where(t1>1e-5,t1,t2*.8),np.where(t2>1e-5,t2,t1*.8));L.H+=bor(tr.astype(F),1.0)*(np.abs(u-ce)<.016)
    ojo=(np.abs(np.mod(fi*n/np.pi,1)-.5)-.0);d=np.hypot((np.mod(fi*n/np.pi+.0,1)-.5)*np.pi/n*.376,u-ce);L.H+=.0008*np.exp(-(d/.0016)**2)
    for c,a in((.0035,.0009),(.0395,.0009)):L.H+=a*np.exp(-((u-c)/.0013)**2)
    m=132;d=np.hypot((np.mod(fi*m/6.2832,1)-.5)*6.2832/m*.392,u-.0445);L.H+=.0009*np.sqrt(np.clip(1-(d/.0042)**2,0,1))
    H=L.H;C,R,k,pa,b=bronce(N,N,6,20,H,px,.9);reb=ss(-.004,.004,u)
    # verdín: vive en el reborde, en el pie del cuenco y en lo hondo
    ve=fb(N,N,15,15,60,6,.62);v=ss(.55,.70,ve+.07*reb+.13*np.exp(-(u/.007)**2)-.30*np.clip(k,-1,1)-.10);C=mez(C,mez(np.broadcast_to(VE,C.shape),VEc,ss(.4,.7,fb(N,N,60,60,61,3))),v*.80);v=v*(ve>0)
    # pintura: cuánto aguanta en cada punto
    d1,d2,_=celdas(N,N,58,58,77);cq=np.clip(1-(d2-d1)/.055,0,1)*ss(.42,.62,fb(N,N,7,7,78,4));pi=.80-.10*ss(.0,-.32,Y)-.16*ss(sR-.05,sR+.05,s)-.22*cq+.55*(fb(N,N,10,10,70,6,.62)-.5)*2.3+.16*(fb(N,N,90,90,73,3)-.5)-ta*1.3-fi_*.30-mk*.42-.20*np.clip(hueco(H,.006/px)/.0005,-.15,1)-1.5*ss(sH-.026,sH-.004,s)
    pin=ss(.40,.46,pi);H2=H+bor(pin,.8)*.00016
    br=fb(N,N,26,9,80,4)*.5+fb(N,N,9,26,83,4)*.5                                # brochazos
    ba=fb(N,N,20,20,95,6,.6);mu=ss(.64,.86,ba+.20*ss(.0,-.30,Y)+.12*np.exp(-(u/.008)**2)-.05*k);C=mez(C,BA,mu*.55)
    so=np.clip(.62+.52*(br-.5)+.38*(fb(N,N,5,5,99,4)-.5)-.26*ss(0,.9,-k)-.30*mu-.22*cq-.30*ss(.45,.75,fb(N,N,12,12,97,6,.62))-.18*np.exp(-((s-sH)/.03)**2)+.10*np.clip(k,0,1),0,1)
    ta2=np.clip(ta*1.2,0,1);C=mez(C,BRl*.9,ss(.55,1,ta2)*.7*(1-v));R=np.where(ta2>.6,.34,R)
    ao=1-.45*np.exp(-(np.clip(u,0,1)/.005)**2)*(u>-.004);C=C*ao[...,None];met=(1-v*.9-mu*.75);lu=mez(lus(0*R,.88+0*R),lus(R*0+1,R),ss(.35,.65,met));lu=bor(lu,.8)
    nx,ny=L.pend(H2);z=s<SMAX*1.02;C,nx,ny,lu,pi,so=C*z[...,None],nx*z,ny*z,lu*z,pi*z,so*z;guarda('f',C,[nx,ny,lu,np.clip(pi,0,1),so],608,608,72,30)
def dentro():
    W=1664;Hh=2176;N=W;L=Lienzo(-SMAX,SMAX,-SMAX,SMAX,N,N);s,fi,r,A=polar(L);g=np.random.default_rng(11);X,Y=L.X,L.Y;px=L.px;sR,sH,sB=A(RI),A(HO),A(BO)
    # --- madera: tablas a lo largo de x ---
    an=np.array([-.6,-.405,-.315,-.232,-.140,-.052,.041,.128,.222,.305,.41,.6]);yy=Y+.0012*np.sin(X*9);i=np.clip(np.searchsorted(an,yy)-1,0,len(an)-2);yc=(an[i]+an[i+1])/2;e=np.minimum(yy-an[i],an[i+1]-yy);R_=np.random.default_rng(4);k_=R_.random((12,6)).astype(F)
    w1=fb(N,N,26,4,30,4)-.5;w2=fb(N,N,60,7,34,4)-.5;co=np.hypot((yy-yc-(k_[i,0]-.5)*.05)*(1+k_[i,3]),.010+.055*np.abs(X-(k_[i,1]-.5)*.5)*(.3+k_[i,2]));an_=co*(205+90*k_[i,4])+w1*2.6+w2*.8
    for a,b,q in((-.21,.17,.011),(.23,-.09,.008),(.05,.262,.009),(-.08,-.275,.010)):
        d=np.hypot((X-a)*.55,Y-b);an_=an_+4.2*np.exp(-(d/(q*1.6))**2)
    f=np.mod(an_,1);ta=f**3*(1-ss(.93,1,f));fibra=rui(N,N,900,26,40)*.5+rui(N,N,420,11,41)*.5;poro=ss(.80,.93,rui(N,N,560,60,43))
    M1,M2,M3,M4=map(hexa,('#c09a6a','#875c37','#4a2f1b','#9a9080'));tono=(.72+.5*k_[i,5])
    C=mez(np.broadcast_to(M1,(N,N,3)).copy(),M2,np.clip(.25+.75*ta,0,1));C=C*(tono*(.74+.5*fibra))[...,None];C=mez(C,M3,poro*.55)
    for a,b,q in((-.21,.17,.011),(.23,-.09,.008),(.05,.262,.009),(-.08,-.275,.010)):C=mez(C,M3*.55,ss(q*1.0,q*.45,np.hypot((X-a)*.55,Y-b))*.9)
    H=(-ta*.00014).astype(F);L.H=H;RU=.66+.12*(fibra-.5)+.05*ta
    ju=np.clip(1-e/.0014,0,1);L.H-=ju*.0016;C=C*(1-.88*ss(.15,.9,ju)[...,None])*(1-.28*np.exp(-e/.006))[...,None]
    gr=np.zeros((N,N),F)
    for _ in range(26):
        c=g.uniform(-.38,.38,2);l=g.uniform(.03,.12);L.raya((c[0]-l,c[1]),(c[0]+l,c[1]+g.normal(0,.003)),g.uniform(.0005,.0011),.0009,.0,g.normal(0,.002),gr)
    C=C*(1-.85*np.clip(gr,0,1))[...,None]
    ry=np.zeros((N,N),F)
    for _ in range(620):
        c=g.uniform(-.42,.42,2);gi=g.random()*3.14;l=g.exponential(.014)+.004;v=np.array([math.cos(gi),math.sin(gi)])*l;L.raya(c-v,c+v,px*g.uniform(.8,1.7),.00010*g.uniform(.5,1.6),.2,0,ry)
    C=mez(C,M1*1.15,np.clip(ry,0,1)*.33)
    # gris de la sal y grasa de años
    sal=ss(.52,.75,fb(N,N,7,7,50,6,.6)+.18*ss(.24,.40,s));C=mez(C,M4*.8,sal*.42);gra=ss(.46,.70,fb(N,N,5,5,56,5)+.25*np.exp(-(s/.2)**2));C=C*(1-.42*gra)[...,None];RU-=.14*gra;RU+=.10*sal
    # vuelta del cuenco: torneada, con surcos finos
    vu=ss(sR+.002,sR+.012,s)*(s<sH);L.H+=vu*.00016*np.sin(s/.0021*6.2832+fb(N,N,8,8,57,3)*3)
    LM=np.zeros((N,N),F)
    # --- forro de cuero, claveteado ---
    sx,sy=.225,.262;fo=.62;q=(np.abs(X)/sx)**2.6+(np.abs(Y)/sy)**2.6;ond=.030*(fb(N,N,9,9,58,3)-.5);dc=(1-(q+1e-9)**(1/2.6))*np.minimum(sx,sy)+ond*.35;cu=ss(-.0004,.0008,dc)
    d1,d2,_=celdas(N,N,430,430,61);gra1=np.clip((d2-d1)*1.6,0,1);d1b,d2b,_=celdas(N,N,170,150,62);gb=np.clip((d2b-d1b)*2.4,0,1)
    HC=bor(gb,1.)*.00008+(fb(N,N,14,14,63,4)-.5)*.0022
    Lc=Lienzo(-SMAX,SMAX,-SMAX,SMAX,N,N);ar=np.zeros((N,N),F)
    for sg in(-1,1):      # arrugas que salen del porpax
        for _ in range(6):
            a=g.uniform(-1.0,1.0);p=np.array([sg*(.05+.02*g.random()),g.uniform(-.085,.085)]);v=np.array([sg*math.cos(a),math.sin(a)])*g.uniform(.03,.13);Lc.raya(p,p+v,g.uniform(.0030,.0070),g.uniform(.0010,.0022),.45,g.normal(0,.014),ar)
    for _ in range(34):
        c=g.uniform(-.2,.2,2);gi=g.random()*3.14;l=g.uniform(.01,.05);v=np.array([math.cos(gi),math.sin(gi)])*l;Lc.raya(c-v,c+v,g.uniform(.0006,.0014),.0004,.6,g.normal(0,.006),ar)
    HC+=bor(Lc.H,3.2)*.8;roz=ss(.45,.72,fb(N,N,11,11,64,6,.62)+.22*np.exp(-((np.abs(Y)-.05)/.05)**2)*np.exp(-(X/.16)**2));kc=np.clip(hueco(HC,.004/px)/.00045,-1,1)
    K1,K2,K3=map(hexa,('#6e4128','#38200f','#b27d50'));CC=mez(np.broadcast_to(K1,(N,N,3)).copy(),K2,np.clip(ss(.40,.70,fb(N,N,6,6,65,5))*.75+.55*np.clip(-kc,0,1),0,1));CC=mez(CC,K3,np.clip(roz*.42+.30*np.clip(kc,0,1)*roz,0,1));CC=CC*(.78+.36*gra1)[...,None];CC=mez(CC,M4*.55,.35*ss(.58,.76,fb(N,N,8,8,66,6,.6)))
    RC=.60-.16*roz+.12*np.clip(-kc,0,1)-.10*ar
    # pespunte a 9 mm del borde
    al=np.arctan2(Y/sy,X/sx)*120/6.2832;pu=np.exp(-((dc-.0085)/.0011)**2);hi=pu*ss(.18,.30,np.abs(np.mod(al,1)-.5));HC-=pu*.0007;HC+=hi*.0011;CC=mez(CC,hexa('#a89472'),np.clip(hi*1.2,0,1)*.8);RC=mez(RC,.8+0*RC,np.clip(hi,0,1))
    L.H=L.H*(1-cu)+cu*(HC+.0021);som=np.exp(-np.clip(-dc,0,1)/.0035)*(1-cu);C=C*(1-.70*som)[...,None];C=mez(C,CC,cu);C=C*(1-.35*np.exp(-np.clip(dc,0,1)/.0016)*cu)[...,None];RU=mez(RU,RC,cu)
    # --- bronce: palmetas del porpax, clavos, grapas del cordón, vuelta de la chapa en el canto ---
    HB=np.zeros((N,N),F);MB=np.zeros((N,N),F)
    def chapa(d,al,H=None):   # d>0 dentro
        nonlocal HB,MB
        m=ss(-.0003,.0005,d);HB=HB*(1-m)+m*(al*np.sqrt(np.clip(1-(1-np.clip(d/.0022,0,1))**2,0,1))+(0 if H is None else H));MB=np.maximum(MB,m)
    for sg in(-1,1):          # placa y palmeta de nueve hojas, arriba y abajo
        y=Y*sg;hx=np.abs(X);cu_=.046-.010*ss(.075,.115,y);dp=np.minimum(cu_-hx,np.minimum(y-.060,.126-y))
        gx=.0;H1=.0009*np.exp(-((hx-(cu_-.006))/.0012)**2)+.0009*np.exp(-((y-.1195)/.0012)**2)+.0009*np.exp(-((y-.074)/.0012)**2)
        # dos leones no: roseta y espirales
        d=np.hypot(X,y-.097);a=np.arctan2(y-.097,X);H1=H1+.0016*np.clip(1-(d/.0165)**2,0,1)*(.45+.55*np.abs(np.cos(a*4)))*(d<.0165)+.0018*np.exp(-(d/.0030)**2)
        for ex in(-1,1):
            dd=np.hypot(X-ex*.0275,y-.097);aa=np.arctan2(y-.097,(X-ex*.0275)*ex);H1=H1+.0010*np.exp(-((np.mod(dd-aa/6.2832*.0042,.0042)-.0021)/.0009)**2)*(dd<.0098)
        chapa(dp,.0012,H1)
        Px,Py=X,y-.126;a=np.arctan2(Px,Py);d=np.hypot(Px,Py)
        for j in range(-4,5):
            c=j*.36;le=.060-.0045*abs(j);ax=d*np.cos(a-c);ay=d*np.sin(a-c);an2=.0066*np.sqrt(np.clip(ax/le,0,1))*np.sqrt(np.clip(1-(ax/le)**6,0,1));dh=np.where((ax>0)&(ax<le),an2-np.abs(ay),-.01);chapa(dh,.0013,-.0007*np.exp(-(ay/.0011)**2)*ss(0,.012,ax))
        chapa(.0095-d,.0022)
    al=np.arctan2(Y/sy,X/sx);n=44;ti=np.mod(al*n/6.2832,1)-.5;cl_=np.zeros((N,N),F)
    for j in range(n):        # clavos del forro
        t=(j+.5)*6.2832/n+g.normal(0,.006);cc,ss_=math.cos(t),math.sin(t);q_=(abs(cc)**2.6+abs(ss_)**2.6)**(-1/2.6)*.930;x,y=sx*q_*cc,sy*q_*ss_
        if abs(x)<.062 and abs(y)>.17:continue
        if g.random()<.06:cl_=np.maximum(cl_,ss(.0022,.0014,np.hypot(X-x,Y-y)));continue
        d=np.hypot(X-x,Y-y);rr=.0056*g.uniform(.92,1.08);chapa(rr-d,.0004,.0030*np.sqrt(np.clip(1-(d/rr)**2,0,1)))
    for j in range(8):        # grapas del cordón
        t=(j+.5)*6.2832/8;d=np.hypot(X-math.cos(t)*A(.322),Y-math.sin(t)*A(.322));a=np.arctan2(Y-math.sin(t)*A(.322),X-math.cos(t)*A(.322))-t;chapa(.0135*(1+.14*np.cos(a*6))-d,.0010,.0009*np.exp(-((d-.0085)/.0012)**2))
    for sg in(-1,1):          # placas del asa
        x,y=-A(.300)*math.cos(.31),A(.300)*math.sin(.31)*sg;d=np.maximum(np.abs(X-x)-.012,np.abs(Y-y)-.015);chapa(.004-np.hypot(np.maximum(d,0),0)-np.minimum(d,0)*0-np.where(d<0,-.002,0),.0012)
        for ey in(-1,1):dd=np.hypot(X-x,Y-y-ey*.010);HB+=.0016*np.sqrt(np.clip(1-(dd/.0032)**2,0,1))
    vo=(s-(sB-.024)-.0016*(fb(N,N,30,30,71,3)-.5)*2);d1,d2,_=celdas(N,N,60,60,72);chapa(vo,.0010,-(d1**2)*.0003+.0006*np.exp(-((vo-.005)/.0012)**2))
    m=MB;so2=np.clip(bor(m,.0032/px)*1.5,0,1)*(1-m);C=C*(1-.72*so2)[...,None]
    CB,RB,kb,pa,b=bronce(N,N,9,75,HB+(fb(N,N,40,40,76,4)-.5)*.0006,px,1.);ve=ss(.55,.78,fb(N,N,34,34,77,6,.7)+.20*np.clip(-kb,0,1)-.10*np.clip(kb,0,1)+.03*(s>sH));CB=mez(CB,mez(np.broadcast_to(VE,CB.shape),VEc,ss(.4,.8,b)),ve*.60)
    L.H=L.H+HB;C=mez(C,CB,m);C=C*(1-.8*np.clip(cl_,0,1))[...,None]
    met=m*(1-ve*.55);lu=mez(lus(0*RU,RU),lus(RB*0+1,RB),ss(.4,.6,met))
    # sombra de la vuelta y del brazo; barro y salitre en el fondo de la vuelta
    ao=1-.50*np.exp(-((s-(sH-.006))/.016)**2)-.10*np.exp(-(s/.10)**2);ba=ss(.55,.75,fb(N,N,16,16,79,6,.6)+.24*np.exp(-((s-(sH-.004))/.012)**2)+.10*ss(0,-.3,Y));C=mez(C,BA*.8,ba*.60);lu=lu*(1-ba*.55*(1-.0*m));lu=np.where((m>.5)&(lu<.55)&(lu>.45),.44,lu);C=C*ao[...,None];lu=bor(lu,.8)
    # --- tira de piezas sueltas: porpax (repujado), cuero del asa, cordón ---
    hh=Hh-N;PC=np.zeros((hh,W,3),F);PN=[np.zeros((hh,W),F),np.zeros((hh,W),F)];PL=np.zeros((hh,W),F)
    def pon(x0,w,L2,col,lu2):nx,ny=L2.pend();PC[:,x0:x0+w]=col;PN[0][:,x0:x0+w]=nx;PN[1][:,x0:x0+w]=ny;PL[:,x0:x0+w]=lu2
    # porpax: x = recorrido del arco (0…,236 m), y = ancho (±,052)
    w=960;P=Lienzo(0,.236,-.052,.052,w,hh);ax=np.abs(P.Y);P.H+=.0012*np.exp(-((ax-.0445)/.0016)**2)+.0012*np.exp(-((ax-.0335)/.0013)**2)
    d=np.hypot(np.mod(P.X,.0074)-.0037,ax-.039);P.H+=.0014*np.sqrt(np.clip(1-(d/.0029)**2,0,1))
    for j in range(5):        # cinco cuadros con su filete: roseta, aspa de lotos, estrella
        c=.118+(j-2)*.0445;dx=np.abs(P.X-c);P.H+=.0010*np.exp(-((dx-.0205)/.0011)**2)*(ax<.033);d=np.hypot(P.X-c,P.Y);a=np.arctan2(P.Y,P.X-c);D=d/.0155
        if j%2==0:P.H+=.0022*np.clip(1-D**2,0,1)*(.35+.65*np.abs(np.cos(a*(4 if j==2 else 3))))+.0016*np.exp(-(d/.0032)**2)+.0009*np.exp(-((d-.0178)/.0011)**2)
        else:
            for t in range(4):
                aa=a-t*1.5708-.7854;lx=d*np.cos(aa);ly=d*np.sin(aa);an2=.0052*np.sqrt(np.clip(lx/.021,0,1)*np.clip(1-lx/.021,0,1))*2;P.H+=.0018*np.clip(1-(ly/(an2+1e-6))**2,0,1)*(lx>0)*(lx<.021)
            P.H+=.0020*np.exp(-(d/.0036)**2)
    P.H=bor(P.H,1.4)+(fb(hh,w,5,12,81,4)-.5)*.0012
    for _ in range(170):
        c=np.array([g.uniform(0,.236),g.uniform(-.05,.05)]);v=np.array([g.normal(0,.3),1.])*g.exponential(.006);P.raya(c-v,c+v,P.px*1.2,.00006,.2)
    P.bollo(.075,.02,.014,.0014,.6,1);c_,r_,k3,_,b3=bronce(hh,w,7,83,P.H,P.px,1.15);ve=ss(.62,.80,fb(hh,w,8,18,84,5,.6)+.20*np.clip(-k3,0,1));c_=mez(c_,VE,ve*.5);pon(0,w,P,c_,bor(lus(np.where(ve>.6,0,1),np.where(ve>.6,.88,r_-.03)),.8))
    # cuero del asa: vuelta de tira en espiral. x = a lo largo (0…,24), y = alrededor
    w=400;P=Lienzo(0,.24,0,.058,w,hh);v=np.mod(P.X/.0115+P.Y/.058,1);P.H+=.0012*np.sqrt(np.clip(1-(2*v-1)**6,0,1))+(fb(hh,w,16,30,86,4)-.5)*.0006;d1,d2,_=celdas(hh,w,60,150,87);P.H+=np.clip((d2-d1)*1.5,0,1)*.0001;k3=np.clip(hueco(P.H,8)/.0004,-1,1);us=np.exp(-((P.X-.12)/.05)**2);c_=mez(mez(np.broadcast_to(K1*1.05,(hh,w,3)).copy(),K2,np.clip(-k3*1.1,0,1)),K3,np.clip(k3,0,1)*.4+.22*us*(k3>0));pon(960,w,P,c_*(.8+.4*fb(hh,w,8,14,88,4))[...,None],lus(0*k3,.60-.20*us+.1*np.clip(-k3,0,1)))
    # cordón: tres cabos. x = a lo largo (repite en 0,06), y = alrededor
    w=W-1360;P=Lienzo(0,.03,0,.018,w,hh);v=np.mod(P.X/.010+P.Y/.018,1);P.H+=.0013*np.sqrt(np.clip(1-(2*v-1)**2,0,1));fi2=np.sin((P.X/.0010-P.Y/.0022)*6.2832+4*rui(hh,w,9,14,90));P.H+=fi2*.00010;k3=np.clip((P.H-.0007)/.0006,-1,1);c_=mez(np.broadcast_to(hexa('#6b3a2a'),(hh,w,3)).copy(),hexa('#24110b'),np.clip(.4-k3*.7,0,1));c_=mez(c_,hexa('#b08a66'),np.clip(k3,0,1)*.30*(.5+.5*fi2));pon(1360,w,P,c_,lus(0*k3,.88+0*k3))
    nx,ny=L.pend();z=s<SMAX*1.02;C,nx,ny,lu=C*z[...,None],nx*z,ny*z,lu*z;C=np.concatenate([C,PC]);guarda('d',C,[np.concatenate([nx,PN[0]]),np.concatenate([ny,PN[1]]),np.concatenate([np.clip(lu,0,1),np.clip(PL,0,1)])],806,1054,72,28)
# ================= XIFOS =================
XG,XP=.052,.565                 # de la guarda a la punta
MELLAS=((.118,1,.0013),(.176,-1,.0011),(.214,1,.0020),(.262,1,.0010),(.301,-1,.0022),(.343,1,.0014),(.392,-1,.0012),(.421,1,.0026),(.468,-1,.0016),(.503,1,.0011))
def media(x):                   # medio ancho de la hoja
    t=np.clip((x-XG)/(XP-XG),0,1);return np.interp(t,[0,.04,.12,.25,.38,.50,.62,.72,.80,.87,.93,.97,1],[.0205,.0200,.0185,.0172,.0176,.0198,.0228,.0243,.0236,.0203,.0145,.0085,.0008])
def xifos():
    W,Hh=2048,512;C=np.zeros((Hh,W,3),F);NX=np.zeros((Hh,W),F);NY=NX.copy();LU=NX.copy();g=np.random.default_rng(21);w,h=1600,200
    for c in(0,1):
        P=Lienzo(XG-.004,XP+.003,-.0265,.0265,w,h);X,Y=P.X,P.Y;a=np.abs(Y);m=media(X);fl=m-a                       # fl: lo que falta hasta el filo
        P.H+=(rui(h,w,120,5,100+c)-.5)*.000055+(rui(h,w,64,3,103+c)-.5)*.00010                                   # pulido a lo largo
        P.H+=(fb(h,w,6,46,106+c,4)-.5)*.00055                                                                     # martillo
        fi=ss(.0062,.0048,fl);P.H+=fi*(rui(h,w,30,1400,109+c)-.5)*.00005                                          # el filo, a la piedra, de través
        ta=np.zeros((h,w),F);ho=np.zeros((h,w),F)
        for _ in range(210):
            p=np.array([g.uniform(XG,XP),g.uniform(-.025,.025)]);gi=g.normal(0,.5)+(1.2 if g.random()<.4 else 0);l=g.exponential(.012)+.002;v=np.array([math.cos(gi),math.sin(gi)])*l;P.raya(p-v,p+v,P.px*g.uniform(.6,1.3),.00006*g.uniform(.4,2),.3,0,ta)
        for _ in range(9):
            p=np.array([g.uniform(XG+.05,XP-.05),g.uniform(-.018,.018)]);gi=g.uniform(.6,2.4);v=np.array([math.cos(gi),math.sin(gi)])*g.uniform(.004,.011);P.raya(p-v,p+v,.0006,.0004,.6,0,ho)
        pit=ss(.70,.80,rui(h,w,54,560,113+c)*.6+rui(h,w,26,240,115+c)*.4);zona=ss(.44,.64,fb(h,w,3,17,117+c,5,.6)+.22*np.exp(-a/.005)+.20*np.exp(-(X-XG)/.03)-.25*fi);pz=pit*zona;P.H-=pz*.00022
        nub=fb(h,w,4,20,121+c,6,.62);lar=rui(h,w,40,4,125+c)
        A1,A2,A3,OX=map(hexa,('#b4b5b6','#838587','#d2d3d3','#4b382b'));co=mez(np.broadcast_to(A1,(h,w,3)).copy(),A2,np.clip(ss(.40,.68,nub*.7+lar*.3)*.62+.22*np.exp(-a/.004),0,1));co=mez(co,A3,fi*.55);ro=.31+.20*ss(.38,.70,nub*.7+lar*.3)-.05*fi+.05*(lar-.5)
        co=mez(co,hexa('#8d877c'),np.clip(ta,0,1)*.25);ox=np.clip(zona*ss(.62,.84,fb(h,w,12,100,129+c,5,.62)+.10*zona)*.55+pz*.8,0,1);co=mez(co,mez(np.broadcast_to(OX,co.shape),hexa('#2b211b'),ss(.4,.7,rui(h,w,40,300,133))),ox*.60);co=mez(co,A3,np.clip(ho,0,1)*.6)
        for x,l,q in MELLAS:
            d=np.hypot((X-x)*1.0,(m-Y*l)*.9);co=mez(co,hexa('#4a443d'),np.exp(-(d/(q*1.5))**2)*.75);P.H-=.0006*np.exp(-(d/(q*1.3))**2)
        P.H+=.0;lu=lus(0*ro+1,np.clip(ro+.34*ox,0,.72));nx,ny=P.pend();j=c*h;C[j:j+h,:w]=co;NX[j:j+h,:w]=nx;NY[j:j+h,:w]=ny;LU[j:j+h,:w]=lu
    C[2*h:,:w]=C[:Hh-2*h,:w];LU[2*h:,:w]=.7
    # empuñadura: x = a lo largo (−,070…,078), y = alrededor (0…1)
    w,h=W-1600,Hh;P=Lienzo(-.070,.078,0,.100,w,h);X=P.X;an=P.Y/.100
    HU,HUo=hexa('#cdb892'),hexa('#6e5434');b=fb(h,w,10,5,140,6,.6);ve=rui(h,w,150,7,142);P.H+=(ve-.5)*.00010;co=mez(np.broadcast_to(HU,(h,w,3)).copy(),HUo,np.clip(ss(.42,.72,b)*.8+.3*(ve-.5),0,1));ro=.42+.15*b;me=np.zeros((h,w),F)
    # tira de cuero en espiral
    z=(X>-.043)&(X<.037);pa=.0088;v=np.mod(X/pa+an,1);hc=.0010*np.sqrt(np.clip(1-(2*v-1)**6,0,1))+(fb(h,w,22,22,144,4)-.5)*.0004;kz=np.clip((hc-.0006)/.0004,-1,1);cc=mez(mez(np.broadcast_to(hexa('#4b2c1b'),(h,w,3)).copy(),hexa('#170d08'),np.clip(.1-kz,0,1)),hexa('#8c6040'),np.clip(kz,0,1)*.35*ss(.4,.6,b));P.H=np.where(z,hc+.0008,P.H);co=np.where(z[...,None],cc,co);ro=np.where(z,.55-.1*b,ro)
    # bronce: pomo, anillos y guarda
    mb=(X<-.052)|(X>.044)|(np.abs(X+.0455)<.0028)|(np.abs(X-.0400)<.0026)
    HB=.0006*np.exp(-((X-.0475)/.0010)**2)+.0006*np.exp(-((X-.0665)/.0010)**2)+.0009*np.sqrt(np.clip(1-((np.mod(an*26,1)-.5)*2)**2,0,1))*np.exp(-((X-.057)/.0040)**4)+(fb(h,w,8,8,147,4)-.5)*.0010;cb,rb,kb,_,_=bronce(h,w,4,148,HB,P.px,1.1);P.H=np.where(mb,HB,P.H);co=np.where(mb[...,None],cb,co);ro=np.where(mb,rb,ro)
    for x in(-.052,-.0428,.0372,.0427):co=co*(1-.7*np.exp(-((X-x)/.0010)**2))[...,None]
    ba=ss(.58,.74,fb(h,w,8,8,150,5,.6));co=mez(co,BA*.6,ba*.45);nx,ny=P.pend();C[:,1600:]=co;NX[:,1600:]=nx;NY[:,1600:]=ny;LU[:,1600:]=lus(np.where(mb,1,0),ro)
    guarda('x',C,[NX,NY,LU],1024,256,72,36)
# ================= BLASONES =================
def distancia(m,n,k=.12):
    """de una máscara grande a un campo de distancia n×n: ,5 en el borde, ±k de medio lado en 0 y 1"""
    M=m.shape[0];b=m>.5;e=b&~(np.roll(b,1,0)&np.roll(b,-1,0)&np.roll(b,1,1)&np.roll(b,-1,1));y,x=np.nonzero(e);y,x=((y+.5)/M).astype(F),((x+.5)/M).astype(F);q=((np.arange(n)+.5)/n).astype(F);D=np.full((n,n),9,F)
    for i in range(0,len(x),256):D=np.minimum(D,np.min((q[None,:,None]-x[None,None,i:i+256])**2+(q[:,None,None]-y[None,None,i:i+256])**2,2))
    s=np.asarray(Image.fromarray(b.astype(np.uint8)*255).resize((n,n),Image.BOX),F)>127;return np.clip(.5+np.where(s,1,-1)*np.sqrt(D)*2/k*.5,0,1)
def curva(P,n=14,cierra=True):
    P=np.array(P,float);k=len(P);o=[]
    for i in range(k if cierra else k-1):
        a,b,c,d=(P[(i+j)%k] if cierra else P[np.clip(i+j,0,k-1)] for j in(-1,0,1,2))
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-3*c+d-a)*t**3))
    return o
def blason():
    M=1024;T=[]
    class D:
        def __init__(s):s.i=Image.new('L',(M,M));s.d=ImageDraw.Draw(s.i)
        def q(s,p):return[(M/2+x*M/2,M/2-y*M/2) for x,y in p]
        def pol(s,p,v=255):s.d.polygon(s.q(p),fill=v)
        def cir(s,x,y,r,v=255,ry=None):ry=ry or r;s.d.ellipse([*s.q([(x-r,y+ry)])[0],*s.q([(x+r,y-ry)])[0]],fill=v)
        def lin(s,p,w,v=255):
            p=s.q(p)
            for a,b in zip(p,p[1:]):s.d.line([a,b],fill=v,width=int(w*M/2))
            for a in p:r=w*M/4;s.d.ellipse([a[0]-r,a[1]-r,a[0]+r,a[1]+r],fill=v)
        def a(s):return np.asarray(s.i,F)/255
    es=lambda p:[(-x,y) for x,y in p]
    # 0 estrella de ocho puntas, con roseta
    a,b=D(),D()
    for i in range(8):
        t=i*math.pi/4;f=lambda l,s:(l*math.sin(t)+s*math.cos(t),l*math.cos(t)-s*math.sin(t));a.pol([f(.27,-.095),f(.95 if i%2==0 else .86,-.006),f(.95 if i%2==0 else .86,.006),f(.27,.095)])
    a.cir(0,0,.215)
    for i in range(12):t=i*math.pi/6;b.pol(curva([(.055*math.sin(t),.055*math.cos(t)),(.12*math.sin(t-.17),.12*math.cos(t-.17)),(.175*math.sin(t),.175*math.cos(t)),(.12*math.sin(t+.17),.12*math.cos(t+.17))]))
    b.cir(0,0,.036)
    for i in range(8):t=(i+.5)*math.pi/4;b.lin([(.24*math.sin(t),.24*math.cos(t)),(.52*math.sin(t),.52*math.cos(t))],.030);b.cir(.56*math.sin(t),.56*math.cos(t),.034)
    T+=[a.a(),b.a()]
    # 1 gorgona: cara ancha, culebras, colmillos y lengua
    a,b=D(),D()
    for i in range(22):
        t=-2.55+i*5.1/21;x,y=.60*math.sin(t),.05+.56*math.cos(t);u=.93 if i%2 else .84;s=.16*(1 if i%2 else -1);n=(math.cos(t),-math.sin(t));p=curva([(x,y),((x+u*math.sin(t))/2+n[0]*s*.55,(y+u*math.cos(t))/2+n[1]*s*.55),(u*math.sin(t)-n[0]*s*.3,u*math.cos(t)-n[1]*s*.3)],8,False);[a.lin(p[k:k+2],.085-.055*k/len(p)) for k in range(len(p)-1)];h_=np.array(p[-1])-np.array(p[-3]);h_/=np.hypot(*h_)+1e-9;[a.cir(*(np.array(p[-1])+h_*e_),r_) for e_,r_ in((0,.028),(.025,.036),(.055,.026),(.08,.014))]
    a.pol(curva([(0,.62),(.36,.56),(.60,.30),(.64,.0),(.56,-.30),(.34,-.56),(0,-.66),(-.34,-.56),(-.56,-.30),(-.64,0),(-.60,.30),(-.36,.56)]))
    for f in(lambda p:p,es):
        b.pol(curva(f([(.12,.16),(.24,.27),(.40,.25),(.50,.12),(.38,.05),(.22,.06)])));b.lin(curva(f([(.07,.30),(.24,.40),(.44,.36),(.54,.22)]),8,False),.040)
        b.lin(curva(f([(.055,.24),(.05,.05),(.12,-.10),(.055,-.13)]),8,False),.030);b.lin(curva(f([(.54,-.02),(.47,-.14),(.52,-.26)]),8,False),.028)
        for i in range(4):b.lin(curva(f([(.06+i*.12,.55-.02*i*i),(.12+i*.12,.47-.025*i*i),(.18+i*.115,.53-.045*i*i)]),6,False),.034)
    b.pol(curva([(-.42,-.17),(-.2,-.24),(0,-.22),(.2,-.24),(.42,-.17),(.36,-.38),(.16,-.45),(0,-.46),(-.16,-.45),(-.36,-.38)]))
    for i in(-1,1):
        for x in(.30,.20,.10,0.) if i>0 else(-.30,-.20,-.10):b.pol([(x-.038,-.245),(x+.038,-.245),(x+.03,-.305),(x-.03,-.305)],0)
        b.pol([(i*.26,-.42),(i*.33,-.40),(i*.31,-.27)],0);b.pol([(i*.245,-.21),(i*.175,-.22),(i*.205,-.36)],0)
    b.pol(curva([(-.095,-.36),(.095,-.36),(.10,-.55),(0,-.63),(-.10,-.55)]));b.lin([(0,-.40),(0,-.55)],.018,0)
    for i in(-1,1):b.cir(i*.31,.155,.072,0);b.cir(i*.31,.155,.040)
    T+=[a.a(),b.a()]
    # 2 delfín que salta, y olas
    a,b=D(),D()
    a.pol(curva([(-.93,-.12),(-.80,-.02),(-.66,.10),(-.46,.33),(-.12,.47),(.24,.42),(.50,.22),(.64,-.04),(.70,-.28),(.60,-.22),(.48,-.12),(.28,.02),(.02,.08),(-.26,.03),(-.52,-.07),(-.74,-.13)]))
    a.pol(curva([(-.10,.43),(.02,.62),(.22,.72),(.17,.56),(.20,.40)]));a.pol(curva([(-.22,.07),(-.20,-.12),(-.06,-.26),(-.04,-.08),(.04,.10)]))
    a.pol(curva([(.63,-.20),(.52,-.34),(.44,-.50),(.62,-.46),(.72,-.36),(.84,-.44),(.96,-.44),(.90,-.30),(.76,-.18)]))
    b.lin(curva([(-.86,-.09),(-.62,.02),(-.38,.14),(-.05,.22),(.25,.16),(.48,-.0),(.62,-.16)],10,False),.026);b.cir(-.52,.155,.040);b.cir(-.52,.155,.016,0);b.lin(curva([(-.38,.26),(-.33,.16),(-.38,.06)],8,False),.022)
    for k in range(3):b.lin(curva([(-.80+i*.10+k*.06,-.62-.13*k+(.05 if i%2 else -.03)) for i in range(17-k)],8,False),.042)
    T+=[a.a(),b.a()]
    # 3 abeja vista desde arriba
    a,b=D(),D()
    for f in(lambda p:p,es):
        a.pol(curva(f([(.10,.24),(.34,.52),(.66,.66),(.90,.56),(.86,.36),(.58,.18),(.24,.10)])));a.pol(curva(f([(.12,.06),(.40,.12),(.66,.02),(.70,-.16),(.48,-.24),(.22,-.12)])))
        for p in([(.15,.24),(.45,.44),(.80,.54)],[(.18,.18),(.50,.30),(.82,.40)],[(.17,.04),(.42,.0),(.62,-.10)],[(.45,.44),(.50,.30)]):b.lin(curva(f(p),8,False),.022)
        a.lin(curva(f([(.06,.55),(.16,.72),(.13,.86)]),8,False),.034);a.cir(f([(.13,.87)])[0][0],.87,.032);a.lin(curva(f([(.14,-.05),(.36,-.32),(.32,-.52)]),8,False),.036);a.lin(curva(f([(.13,-.2),(.27,-.52),(.21,-.74)]),8,False),.036)
        b.cir(f([(.085,.50)])[0][0],.50,.045)
    a.cir(0,.47,.155,ry=.125);a.cir(0,.18,.185,ry=.20);a.pol(curva([(-.12,.02),(-.235,-.20),(-.20,-.52),(0,-.86),(.20,-.52),(.235,-.20),(.12,.02)]))
    for y,w in((-.10,.205),(-.25,.222),(-.40,.200),(-.55,.145)):b.lin(curva([(-w,y),(0,y-.055),(w,y)],8,False),.060)
    b.lin([(-.13,.335),(.13,.335)],.026);b.lin([(-.115,.0),(.115,.0)],.026);b.lin(curva([(-.10,.24),(0,.12),(.10,.24)],8,False),.030)
    T+=[a.a(),b.a()]
    q=[distancia(t,256) for t in T];im=np.vstack([np.hstack([q[0],q[2],q[1],q[3]]),np.hstack([q[4],q[6],q[5],q[7]])]);Image.fromarray((im*255+.5).astype(np.uint8)).convert('RGB').save(SAL/'lid-hierro-b.webp',quality=78,method=6);print('blasones',(SAL/'lid-hierro-b.webp').stat().st_size//1024,'KB')
# ================= MOTA: se repite. R sangre (umbral), G barro (umbral), B y A relieve fino =================
def mota():
    N=256
    def per(s,lo,hi,e=1.,ax=(1,1)):
        r=np.random.default_rng(s).standard_normal((N,N));f=np.fft.fftfreq(N)*N;k=np.hypot(f[:,None]*ax[1],f[None]*ax[0]);p=np.where((k>=lo)&(k<=hi),1/np.maximum(k,1)**e,0);a=np.real(np.fft.ifft2(np.fft.fft2(r)*p));a-=a.mean();return(a/a.std()).astype(F)
    def gotas(s,n,r0,r1,ca=0.):
        g=np.random.default_rng(s);y,x=np.mgrid[0:N,0:N].astype(F);o=np.zeros((N,N),F)
        for _ in range(n):
            a,b,r=g.random()*N,g.random()*N,r0+(r1-r0)*g.random()**3;dx=np.mod(x-a+N/2,N)-N/2;dy=np.mod(y-b+N/2,N)-N/2;dy=np.where(dy>0,dy/(1+ca*g.random()*3),dy);o=np.maximum(o,np.clip(1.25-np.hypot(dx,dy)/r,0,1)*(.6+.4*g.random()))
        return o
    ran=lambda a:np.argsort(np.argsort(a.ravel())).reshape(N,N).astype(F)/(N*N)
    s=ran(per(1,1,60,1.5)*.7+per(2,1,40,1.2,(3.,.5))*.5+gotas(3,70,2,9,1.)*2.4);b=ran(per(4,1,110,1.35)*.8+gotas(5,150,1.5,7)*2.2);h=per(6,20,128,.35)*.5+per(7,2,128,.3,(.06,1.))*.35+per(8,2,128,.3,(1.,.06))*.35
    gy,gx=np.roll(h,-1,0)-np.roll(h,1,0),np.roll(h,-1,1)-np.roll(h,1,1);k=.16;q=[s,b,cod(np.clip(-gx*k,-.9,.9)),cod(np.clip(gy*k,-.9,.9))];Image.fromarray((np.clip(np.vstack(q),0,1)*255+.5).astype(np.uint8)).convert('RGB').save(SAL/'lid-hierro-m.webp',quality=18,method=6);print('mota',(SAL/'lid-hierro-m.webp').stat().st_size//1024,'KB')
def grano():
    """se repite. R y G relieve del cuero, B su altura (los poros, negros), A fibra de madera a lo largo de x"""
    N=256
    def cel(n,s,k):
        g=np.random.default_rng(s);P=(np.stack(np.meshgrid(np.arange(n),np.arange(n),indexing='ij'),-1)+.5+(g.random((n,n,2))-.5)*k)/n*N;y,x=np.mgrid[0:N,0:N].astype(F);d1=np.full((N,N),999,F);d2=d1.copy()
        for p in P.reshape(-1,2):
            d=np.hypot(np.mod(y-p[0]+N/2,N)-N/2,np.mod(x-p[1]+N/2,N)-N/2);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));d1=np.where(m,d,d1)
        return (d2-d1)*n/N
    def per(s,ax,e,lo,hi):r=np.random.default_rng(s).standard_normal((N,N));f=np.fft.fftfreq(N)*N;k=np.hypot(f[:,None]*ax[1],f[None]*ax[0]);p=np.where((k>=lo)&(k<=hi),1/np.maximum(k,1)**e,0);a=np.real(np.fft.ifft2(np.fft.fft2(r)*p));return((a-a.mean())/a.std()).astype(F)
    h=np.clip(cel(30,1,.9)*2.6,0,1)**.7*.7+np.clip(cel(13,2,.9)*3.4,0,1)**.7*.5+per(3,(1,1),1.2,1,60)*.10;gy,gx=np.roll(h,-1,0)-np.roll(h,1,0),np.roll(h,-1,1)-np.roll(h,1,1);a=np.clip((h-h.min())/(h.max()-h.min()),0,1)
    w=np.clip(.5+per(5,(11.,1.),.15,4,128)*.15+per(6,(26.,1.),.0,24,128)*.12,0,1);k=.7;q=[cod(np.clip(-gx*k,-.9,.9)),cod(np.clip(gy*k,-.9,.9)),a,w];Image.fromarray((np.clip(np.vstack(q),0,1)*255+.5).astype(np.uint8)).convert('RGB').save(SAL/'lid-hierro-g.webp',quality=18,method=6);print('grano',(SAL/'lid-hierro-g.webp').stat().st_size//1024,'KB')
# ================= CASCO: el de Iso, con otra vida =================
BOLLOS=((.066,.070,.052,.034,.0170),(-.060,.060,.040,.026,.0050),(-.035,.100,-.030,.030,.0060),(.075,.030,-.045,.028,.0055),(.01,.035,-.105,.030,.0060),(-.075,.0,-.050,.022,.0040),(.074,-.070,.045,.020,.0040))
def casco():
    B=(AQUI/'lab/datos/iso_casco.glb').read_bytes();n=struct.unpack('<I',B[12:16])[0];j=json.loads(B[20:20+n]);o=28+n;NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4};TA={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:F}
    def ac(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=TA[a['componentType']];k=NC[a['type']];e=np.dtype(t).itemsize;st=v.get('byteStride',k*e);p=o+v.get('byteOffset',0)+a.get('byteOffset',0);r=np.lib.stride_tricks.as_strided(np.frombuffer(B,np.uint8,(a['count']-1)*st+k*e,p),(a['count'],k*e),(st,1)).copy().view(t).reshape(-1,k);return r.astype(F)/(127 if t is np.int8 else 1) if a.get('normalized') else r
    def foto(i):v=j['bufferViews'][j['images'][i]['bufferView']];p=o+v.get('byteOffset',0);return np.asarray(Image.open(io.BytesIO(B[p:p+v['byteLength']])).convert('RGB'),F)/255
    p=j['meshes'][0]['primitives'][0];A=p['attributes'];P=ac(A['POSITION']).astype(float);U=ac(A['TEXCOORD_0']).astype(float);I=ac(p['indices']).reshape(-1,3).astype(int);cen=np.array([(P[:,0].min()+P[:,0].max())/2,1.598,.002]);P-=cen;print('iso',P.min(0),P.max(0),len(I))
    # abolladuras en la malla
    def hunde(Q):
        d=np.zeros(Q.shape[:-1]);dr=np.zeros(Q.shape)
        for x,y,z,r,f in BOLLOS:c=np.array([x,y,z]);q=np.linalg.norm(Q-c,axis=-1)/r;v=np.clip(1-q*.72,0,1)**1.35*f*1.25-.10*f*np.exp(-((q-1.5)/.22)**2);d+=v;dr+=v[...,None]*-(c/np.linalg.norm(c))
        return d,dr
    # posición de cada punto de la textura
    N=1024;pos=np.full((N,N,3),np.nan)
    for t in I:
        uv=U[t]*N;x0,y0=np.floor(uv.min(0)).astype(int)-1;x1,y1=np.ceil(uv.max(0)).astype(int)+2;x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,N),min(y1,N)
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);a,b,c=uv;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(D)<1e-9:continue
        w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/D;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/D;m=(w1>-.02)&(w2>-.02)&(w1+w2<1.02);q=P[t[0]]+(w1[...,None]*(P[t[1]]-P[t[0]])+w2[...,None]*(P[t[2]]-P[t[0]]));s=pos[y0:y1,x0:x1];s[m]=q[m]
    m=~np.isnan(pos[...,0]);Q=np.where(m[...,None],pos,0);d,_=hunde(Q);d=np.where(m,d,0).astype(F)
    C=(foto(0)**2.2)*1.18;C=np.where(foto(2)[...,2:]>.5,C*np.array([1,.98,.90],F),C*.8);NM=foto(1)*2-1;O=foto(2);L=Lienzo(0,.52,0,.52,N,N);g=np.random.default_rng(31);ta=np.zeros((N,N),F)
    for _ in range(420):c=g.uniform(0,.52,2);gi=g.random()*3.14;l=g.exponential(.012)+.002;v=np.array([math.cos(gi),math.sin(gi)])*l;L.raya(c-v,c+v,L.px*g.uniform(.8,1.5),.00010*g.uniform(.4,2),.3,0,ta)
    for c,gi,l in(((.30,.40),.6,.045),((.14,.36),-.9,.03),((.36,.34),2.2,.03),((.42,.42),.2,.035)):v=np.array([math.cos(gi),math.sin(gi)])*l;L.raya(np.array(c)-v,np.array(c)+v,.0020,.0011,.6,.002,ta)
    L.H+=(fb(N,N,60,60,33,3)-.5)*.0006;L.H-=bor(d,2.)*.75
    for x,y,z,r,f in BOLLOS[:4]:      # grietas y pliegues que salen de los golpes gordos
        q=np.where(m,np.linalg.norm(Q-np.array([x,y,z]),axis=-1),9);j_=np.unravel_index(np.argmin(q),q.shape);cx,cy=L.X[j_],L.Y[j_]
        for _ in range(int(f*200)):gi=g.random()*6.28;v=np.array([math.cos(gi),math.sin(gi)]);L.raya(np.array([cx,cy])+v*r*.35,np.array([cx,cy])+v*r*g.uniform(.8,1.2),.0010,.0006,.4,g.normal(0,.004),ta)
    nx,ny=L.pend();nx=nx+NM[...,0];ny=ny+NM[...,1]
    ab=ss(.0008,.005,d);ru=O[...,1]*1.;me=O[...,2];ao=O[...,0];gr=fb(N,N,12,12,35,6,.62);C=mez(C,BRo*.7,ab*.45*(me>.5));C=mez(C,BRl,np.clip(ta,0,1)*.55*(me>.5));ba=ss(.60,.86,gr+.55*ss(.02,-.10,np.where(m,Q[...,1],0))*.35+.10*ab-.05);C=mez(C,BA*.85,ba*.72);C=C*(.45+.55*ao)[...,None]
    ve=ss(.62,.78,fb(N,N,20,20,37,6,.62)-.25*np.clip(hueco(L.H,6)/.0004,-1,1));C=mez(C,VE,ve*.45*(me>.5));me2=me*(1-ba*.42)*(1-ve*.4);lu=mez(lus(0*ru,np.maximum(ru,.75)),lus(0*ru+1,np.clip(ru+.10*ab+.08,.34,.7)),ss(.4,.6,me2));guarda('k',C,[np.clip(nx,-1,1),np.clip(ny,-1,1),lu],448,448,72,28)
    # malla: se sueldan los puntos, se funden aristas (medida de error por planos) sin mover los que quedan; de ahí también la sombra, con los mismos puntos
    _,dr=hunde(P);P=P+dr;key=np.round(P*2e4).astype(int);_,ve_=np.unique(key,axis=0,return_inverse=True);ve_=ve_.ravel()
    def funde(I,meta,duro):
        I=I.copy();nor=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);ar=np.linalg.norm(nor,axis=1);n_=nor/np.maximum(ar,1e-15)[:,None];pl=np.c_[n_,-np.sum(n_*P[I[:,0]],1)];K=np.einsum('i,ij,ik->ijk',ar,pl,pl);G=np.zeros((ve_.max()+1,4,4))
        for c in range(3):np.add.at(G,ve_[I[:,c]],K)
        viv=[tuple(t) for t in I];en={}
        for k,t in enumerate(viv):
            for v in t:en.setdefault(v,set()).add(k)
        def fijo():
            e={}
            for t in viv:
                if t is None:continue
                for a,b in((0,1),(1,2),(2,0)):x,y=ve_[t[a]],ve_[t[b]];e[(min(x,y),max(x,y))]=e.get((min(x,y),max(x,y)),0)+1
            return{v for k,c in e.items() if c==1 for v in k}
        co=np.bincount(ve_,minlength=ve_.max()+1);gem=np.zeros(len(co),int)
        for v in range(len(P)):
            if v in en:gem[ve_[v]]+=1
        bo=fijo() if duro else set();nT=sum(t is not None for t in viv);import heapq;q=[]
        def coste(a,b):
            x=np.append(P[b],1.);return float(x@(G[ve_[a]]+G[ve_[b]])@x)+1e-9*float(np.sum((P[a]-P[b])**2))
        def mete(a,b):
            if duro and(gem[ve_[a]]>1 or ve_[a] in bo):return
            heapq.heappush(q,(coste(a,b),a,b))
        for t in viv:
            for a,b in((0,1),(1,2),(2,0)):mete(t[a],t[b]);mete(t[b],t[a])
        while nT>meta and q:
            c,a,b=heapq.heappop(q)
            if a not in en or b not in en or not(en[a]&en[b]) or abs(coste(a,b)-c)>1e-12+c*.02:
                if a in en and b in en and en[a]&en[b] and coste(a,b)>c:mete(a,b)
                continue
            mal=False
            for k in en[a]-en[b]:
                t=viv[k];s=[b if v==a else v for v in t];n0=np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]);n1=np.cross(P[s[1]]-P[s[0]],P[s[2]]-P[s[0]]);l=np.linalg.norm(n0)*np.linalg.norm(n1)
                if l<1e-16 or n0@n1<.45*l:mal=True;break
            if mal:continue
            for k in list(en[a]&en[b]):
                for v in viv[k]:en[v].discard(k)
                viv[k]=None;nT-=1
            for k in list(en[a]):viv[k]=tuple(b if v==a else v for v in viv[k]);en[b].add(k)
            del en[a];G[ve_[b]]+=G[ve_[a]]
            for k in en[b]:
                for v in viv[k]:
                    if v!=b:mete(v,b);mete(b,v)
        return np.array([t for t in viv if t is not None])
    I2=funde(I,2060,True);IS=funde(I2,230,False);print('casco',len(I2),'sombra',len(IS))
    us=np.unique(np.r_[I2.ravel(),IS.ravel()]);re=np.zeros(len(P),int);re[us]=np.arange(len(us));Pn=P[us];Un=U[us];v2=ve_[us];I2=re[I2];IS=re[IS]
    N_=np.zeros((v2.max()+1,3));fn=np.cross(Pn[I2[:,1]]-Pn[I2[:,0]],Pn[I2[:,2]]-Pn[I2[:,0]])
    # normales: las de la malla de Iso, giradas por las abolladuras (se rehacen por caras vecinas con ángulo menor de 50°)
    fu=fn/np.maximum(np.linalg.norm(fn,axis=1),1e-15)[:,None];No=ac(A['NORMAL']).astype(float)[us];ca=[[] for _ in range(v2.max()+1)]
    for k,t in enumerate(I2):
        for v in t:ca[v2[v]].append(k)
    NN=np.zeros_like(Pn)
    for i in range(len(Pn)):
        s=np.zeros(3)
        for k in ca[v2[i]]:
            if fu[k]@No[i]>.5:s+=fn[k]
        l=np.linalg.norm(s);NN[i]=s/l if l>1e-14 else No[i]
    TT=np.zeros((len(Pn),3));BB=TT.copy()
    for t in I2:
        a,b,c=Pn[t];ua,ub,uc=Un[t]*[1,1];d1,d2=ub-ua,uc-ua;D=d1[0]*d2[1]-d2[0]*d1[1]
        if abs(D)<1e-12:continue
        T_=((b-a)*d2[1]-(c-a)*d1[1])/D;B_=((c-a)*d1[0]-(b-a)*d2[0])/D
        for v in t:TT[v]+=T_;BB[v]+=B_
    TT-=NN*np.sum(TT*NN,1)[:,None];TT/=np.maximum(np.linalg.norm(TT,axis=1),1e-12)[:,None];si=np.where(np.sum(np.cross(NN,TT)*-BB,1)<0,-1,1)   # v hacia arriba en la foto = −v de glTF
    i8=lambda a:np.clip(np.round(a*127),-127,127).astype(np.int8);nV=len(Pn);b=struct.pack('<4I',nV,len(I2),len(IS),0)+np.round(Pn*2e5).astype(np.int16).tobytes()+b'\0'*((-nV*6)%4)+np.c_[i8(NN),i8(TT),i8(si[:,None]/1.)].tobytes()+b'\0'*((-nV*7)%4)+np.round(np.c_[Un[:,0],1-Un[:,1]]*65535).clip(0,65535).astype(np.uint16).tobytes()+I2.astype(np.uint16).tobytes()+IS.astype(np.uint16).tobytes()
    (SAL/'lid-hierro.bin').write_bytes(b);print('bin',len(b)//1024,'KB',nV)
if __name__=='__main__':
    for f in sys.argv[1:] or('fuera','dentro','xifos','casco','blason','mota','grano'):globals()[f]()
