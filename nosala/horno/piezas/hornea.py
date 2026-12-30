# Las pieles de las piezas: 8 capas de 512², que casan al repetirse. Sale datos/pz_c.webp (color) y datos/pz_n.webp (relieve x | relieve y | aspereza).
#   python3 hornea.py <carpeta con los juegos de ambientCG en 1K> <carpeta de salida> [muestra.jpg]
# La veta va SIEMPRE a lo ancho (u = a lo largo de la pieza). El color sale con la media fijada en M: el color por vértice solo lo multiplica.
import sys,glob
import numpy as np
from PIL import Image
S,OUT=sys.argv[1],sys.argv[2];N=512
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
srg=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,None)**(1/2.4)-.055)
def lee(n,m,gris=False):
    im=Image.open(glob.glob(f'{S}/{n}_*_{m}.jpg')[0]);im=im.convert('L' if gris else 'RGB');return np.asarray(im,np.float32)/255
def encoge(a,w=N,h=N):# media de bloques si cabe justo; si no, Lanczos
    H,W=a.shape[:2]
    if W%w==0 and H%h==0:
        fx,fy=W//w,H//h;return a.reshape(h,fy,w,fx,*a.shape[2:]).mean((1,3))
    c=a if a.ndim==3 else a[...,None];return np.squeeze(np.stack([np.asarray(Image.fromarray(c[...,k]).resize((w,h),Image.LANCZOS)) for k in range(c.shape[-1])],-1))
def gira(a):return np.rot90(a,1)# lo vertical pasa a ir a lo ancho
class Capa:pass
def foto(n,gir=False,fuerza=1.,ao=1.):
    c=Capa();c.c=encoge(lin(lee(n,'Color')));m=lee(n,'NormalGL')*2-1;m[...,2]=np.maximum(m[...,2],.15);x=encoge(m[...,0]/m[...,2]);y=encoge(m[...,1]/m[...,2]);c.r=encoge(lee(n,'Roughness',True))
    if ao:
        try:c.c=c.c*(encoge(lee(n,'AmbientOcclusion',True))**ao)[...,None]
        except IndexError:pass
    try:c.h=encoge(lee(n,'Displacement',True))
    except IndexError:c.h=None
    if gir:c.c,c.r=gira(c.c),gira(c.r);c.h=None if c.h is None else gira(c.h);x,y=gira(-y),gira(x)
    c.x,c.y=x*fuerza,y*fuerza;return c
def media(c,M,con=1.,sat=1.):# color: gris a sat, contraste con, media en M
    l=c.c@np.array([.2126,.7152,.0722]);k=l[...,None]+(c.c-l[...,None])*sat;k=np.clip(k,1e-4,None)/k.mean((0,1));k=k**con;c.c=k/k.mean((0,1))*np.array(M);return c
# ---- ruido que casa ----
def ruido(se,fx,fy,oct=5,p=.5):
    r=np.random.default_rng(se);s=np.zeros((N,N));a=1.;t=0
    for o in range(oct):
        gx,gy=min(N,fx<<o),min(N,fy<<o);g=r.random((gy,gx));X=np.arange(N)*gx/N;Y=np.arange(N)*gy/N;i=X.astype(int);j=Y.astype(int);u=X-i;v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);i1=(i+1)%gx;j1=(j+1)%gy;v=v[:,None]
        s+=a*((g[np.ix_(j,i)]*(1-u)+g[np.ix_(j,i1)]*u)*(1-v)+(g[np.ix_(j1,i)]*(1-u)+g[np.ix_(j1,i1)]*u)*v);t+=a;a*=p
    return s/t
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def relieve(h,k):# pendientes de una altura que casa; k = fuerza. v crece hacia arriba en la tarjeta
    return -(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k,(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k
def poros(se,n,r0,r1,ax=1.):# hoyos sueltos, alargados ax veces a lo largo
    r=np.random.default_rng(se);h=np.zeros((N,N));Y,X=np.mgrid[0:N,0:N]
    for _ in range(n):
        x,y=r.random(2)*N;R=r0+(r1-r0)*r.random()**3;w=int(R*ax*2+3);q=int(R*2+3);xi=np.arange(int(x)-w,int(x)+w+1);yi=np.arange(int(y)-q,int(y)+q+1);d=np.hypot((xi-x)[None,:]/ax,(yi-y)[:,None])/R;b=ss(1.25,.35,d)*(.5+.5*r.random());I=np.ix_(yi%N,xi%N);h[I]=np.maximum(h[I],b)
    return h
C=[]
# 0 corteza: seca, gris, con las grietas a lo largo
c=foto('Bark002',True,.75,1.2);C.append(media(c,(.158,.112,.078),1.45,.80))
# 1 madera pelada por el mar: gris de plata con la veta abierta y algún nudo
c=foto('Wood011',True,2.6,1.);m=ruido(3,3,24,4);media(c,(.262,.215,.163),2.05,.60);k=ss(.35,.70,m)[...,None];c.c=c.c*(1-.0*k)*(np.array([1.10,1.02,.92])*k+np.array([.93,1.0,1.08])*(1-k));c.r=.80+.14*(c.r-c.r.mean())/max(1e-3,c.r.std())*.3;C.append(c)
# 2 cuerda de cáñamo: hebras torcidas; pelusa y alguna fibra más clara
c=foto('Rope001',False,.95,0);l=c.c.mean(-1);media(c,(.365,.262,.145),1.15,.95);f=ruido(5,8,64,4);c.c*=(.72+.56*f)[...,None];C.append(c)
# 3 lino: trama de tafetán, con hilos gordos sueltos. Casi blanco roto: lo tiñe el vértice
c=foto('Fabric061',False,1.25,1.);b=foto('Fabric036',False,.8,0);media(c,(1,1,1),.95,.25);media(b,(1,1,1),2.2,0);c.c=c.c*b.c;c.x+=b.x;c.y+=b.y;media(c,(.520,.468,.375),1,1);C.append(c)
# 4 cuero de remo: grano, arrugas y rozado seco
c=foto('Leather028',True,2.3,0);b=foto('Leather033C',False,.55,0);w=encoge(lin(lee('Leather033C','Color')));l=w.mean(-1);l=l/l.mean();media(c,(.150,.082,.047),1.3,.9);c.c=c.c*(.55+.45*np.clip(l,0,2.6))[...,None]*np.stack([1+.10*(l-1),1+.02*(l-1),1-.05*(l-1)],-1);media(c,(.150,.082,.047));c.x+=b.x;c.y+=b.y;c.r=np.clip(.56+.16*(l-1),.34,.86);C.append(c)
# 5 piedra que rompe en concha: anillos (a lo ancho, v = distancia al golpe) y nubes. Hecha aquí
c=Capa();q=ruido(11,4,8,7,.62);q2=ruido(12,13,17,5,.7);mo=ss(.46,.74,q)*(.45+.9*q2);ve_=np.exp(-((ruido(19,3,5,5,.55)-.5)/.012)**2)*.16*ss(.45,.65,ruido(29,7,9,4));mi=ss(.70,.80,ruido(13,40,48,3,.6))*ss(.42,.62,ruido(20,6,6,3));v=(np.arange(N)/N)[:,None]+.030*(ruido(14,3,2,3)-.5);on=np.zeros((N,N));r=np.random.default_rng(15)
for f,a in((5,1.),(11,.55),(23,.30)):on+=a*np.sin(2*np.pi*(f*v+r.random()))/f*5*(.35+.65*ruido(16+f,2,f,2))
hz=ruido(17,96,3,3,.6)# estrías que salen del golpe
h=on*1.0+.10*(hz-.5)+.16*(ruido(18,60,60,3)-.5);c.x,c.y=relieve(h,.40);t=.70+.55*mo+.45*(q2-.5)+ve_+.55*mi+.42*(ruido(41,110,120,3,.7)-.5)-.30*ss(.70,.80,ruido(42,60,70,3,.6));c.c=np.stack([t,t*.955,t*(.90+.05*mo)],-1);media(c,(.40,.375,.345),1.1);c.r=np.clip(.25+.12*(q2-.5)+.10*mo+.25*mi,.1,1);C.append(c)
# 6 hueso viejo: surcos a lo largo, poro y grietas finas. Hecho aquí
c=Capa();su=ruido(21,3,72,4,.6);g=ruido(22,4,5,5);p=poros(23,900,.8,2.1,2.6);p2=poros(24,60,2,5.5,2.2);fi=np.zeros((N,N));r=np.random.default_rng(25)
for _ in range(26):
    x,y,L=r.random()*N,r.random()*N,60+260*r.random()**2
    for k in range(int(L)):
        y+=(r.random()-.5)*.9;w=np.sin(np.pi*k/L)
        for d in(-1,0,1):fi[int(y+d)%N,int(x+k)%N]=max(fi[int(y+d)%N,int(x+k)%N],w*(1 if d==0 else .35))
h=.9*su-1.2*p-1.6*p2-1.1*fi+.7*ruido(26,40,40,3);c.x,c.y=relieve(h,1.15);t=1+.55*(su-.5)+.55*(g-.5);s=np.clip(.95*p+1.1*p2+.8*fi+.55*ss(.56,.74,g),0,1)[...,None];c.c=t[...,None]*(np.array([1,.93,.78])*(1-s)+np.array([.40,.28,.16])*s);media(c,(.50,.425,.305));c.r=np.clip(.62+.25*(g-.5)+.22*s[...,0],.3,1);C.append(c)
# 7 bronce con verdín: el metal donde manda el rojo, sal verde donde manda el verde (el sombreado lo lee del color)
c=foto('Metal017',True,1.0,0);b=foto('Metal058C',True,.8,0);w=b.c;g=np.clip((w[...,1]-w[...,0])/(w[...,1]+1e-3),0,1)+.55*(ruido(31,6,8,6,.62)-.5);ve=ss(.42,.76,g)[...,None];ne=np.exp(-((g-.40)/.14)**2)[...,None];l=c.c.mean(-1);l/=l.mean();l=.55+.45*l+.35*(ruido(34,9,60,4)-.5)
br=np.stack([.335*l**1.2,.178*l**1.3,.070*l**1.35],-1);w_=w.mean(-1);w_=(w_/w_.mean())**.7*(.55+.9*ruido(32,30,30,4,.65));vd=np.stack([.105*w_+.02,.205*w_+.02,.128*w_+.012],-1);c.c=br*(1-.72*ne)*(1-ve)+vd*ve;ve=ve[...,0];h=ve*(.4+1.1*ruido(33,40,40,4,.65))-.35*ne[...,0]*ruido(35,60,60,2);x,y=relieve(h,1.7);c.x+=b.x*ve+x;c.y+=b.y*ve+y;c.r=np.clip(.33+.12*(1-l)+.22*ne[...,0]+.55*ve,.24,.95);C.append(c)
# ---- a las dos tiras ----
col=np.concatenate([np.clip(srg(c.c),0,1) for c in C],0);rel=[]
for i,c in enumerate(C):
    z=1/np.sqrt(1+c.x**2+c.y**2);rel.append(np.concatenate([c.x*z*.5+.5,c.y*z*.5+.5,np.asarray(Image.fromarray(np.clip(c.r,0,1).astype(np.float32)).resize((N//2,N//2),Image.BOX).resize((N//2,N),Image.BICUBIC))],1));print(i,'media',np.round(c.c.mean((0,1)),3),'pend',round(float(np.hypot(c.x,c.y).mean()),3),'aspereza',round(float(c.r.mean()),2))
rel=np.concatenate(rel,0);b8=lambda a:(np.clip(a,0,1)*255+.5).astype(np.uint8)
A=Image.fromarray(b8(col));B=Image.fromarray(b8(rel)).convert('RGB')
A.save(OUT+'/pz_c.webp',quality=int(sys.argv[4]) if len(sys.argv)>4 else 74,method=6);B.save(OUT+'/pz_n.webp',quality=int(sys.argv[5]) if len(sys.argv)>5 else 56,method=6)
import os;print({f:os.path.getsize(OUT+'/'+f) for f in('pz_c.webp','pz_n.webp')})
if len(sys.argv)>3:# cada capa puesta 2×2, para ver si casa; debajo, su relieve con luz de lado
    M=Image.new('RGB',(8*240,480))
    for i,c in enumerate(C):
        a=np.tile(np.clip(srg(c.c),0,1),(2,2,1));z=1/np.sqrt(1+c.x**2+c.y**2);lu=np.clip((-c.x*.6+c.y*.45+.66)*z,0,1.4)[...,None];d=np.tile(np.clip(srg(c.c*lu*1.6),0,1),(2,2,1))[:720,:720]
        M.paste(Image.fromarray(b8(a)).resize((240,240),Image.LANCZOS),(i*240,0));M.paste(Image.fromarray(b8(d)[:420,:420]).resize((240,240),Image.LANCZOS),(i*240,240))
    M.save(sys.argv[3],quality=92)
