# Las piedras del edificio nuevo, sin costuras: python piedras.py <carpeta>. Colores del arte de Nosala.
import numpy as np,sys,cv2;from PIL import Image
N=512;D=sys.argv[1];G=np.random.default_rng(3);yy,xx=np.mgrid[0:N,0:N]/N
def ru(b,sx=1,sy=1):
    """ruido sin costuras. b: cuánto pesan las manchas grandes; sx, sy: se estira"""
    f=np.fft.fftfreq(N)[:,None]*N*sy,np.fft.fftfreq(N)[None]*N*sx;r=np.hypot(*f);r[0,0]=1;a=np.fft.ifft2(np.fft.fft2(G.normal(size=(N,N)))*r**-b*(r<N/2.2)).real;a-=a.mean();return a/a.std()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));mez=lambda a,b,t:a+(b-a)*t[...,None];C=lambda *h:np.array(h,float)
def pon(n,a,rel=None,k=.55):
    if rel is not None:
        gx=np.roll(rel,-1,1)-np.roll(rel,1,1);gy=np.roll(rel,-1,0)-np.roll(rel,1,0);a=a*(1+k*np.clip(-gx*.7-gy,-.6,.6))[...,None]
    Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(f'{D}/{n}.webp',quality=88,method=5)
L=lambda r:mez(C(*r[0]),C(*r[1]),ss(-1.6,1.6,ru(1.5)))
# grietas: el borde entre celdas
def celdas(n,al=.5,ax=1,ay=1):
    P=np.stack(np.meshgrid((np.arange(n)+.5)/n,(np.arange(n)+.5)/n),-1).reshape(-1,2)+G.uniform(-al,al,(n*n,2))/n;d1=np.full((N,N),9.);d2=d1.copy();i1=np.zeros((N,N),int)
    for i,p in enumerate(P):
        dx=np.abs(xx-p[0]%1);dx=np.minimum(dx,1-dx);dy=np.abs(yy-p[1]%1);dy=np.minimum(dy,1-dy);d=np.hypot(dx*ax,dy*ay);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));i1=np.where(m,i,i1);d1=np.where(m,d,d1)
    return d2-d1,i1
f1,f2,f3=ru(1),ru(.5),ru(1.7)
# revoco: cal gastada, con desconchones que enseñan el barro y churretes
des=ss(1.25,1.45,ru(1.35)+.15*f2);chu=ss(.4,2.2,ru(1.2,.12,1));a=L([(.80,.74,.65),(.97,.92,.83)])*(1+.030*f2+.045*f1)[...,None];a=mez(a,C(.74,.60,.44),des*.85);a=mez(a,a*C(.74,.70,.66),chu*.55);pon('revoco',a,-des*1.0+f2*.05,.5)
# sillares: hiladas de piedra ocre, trabadas, comidas por las esquinas
def silla(nf,no,jun,w=.018):
    wx,wy=xx+.006*ru(1.6),yy+.006*ru(1.6);r=np.floor(wy*nf);v=wy*nf-r;u0=wx*no+.5*(r%2)+.13*np.sin(r*2.4)*0;c=np.floor(u0);u=u0-c;ds=np.minimum(np.minimum(u,1-u)/no,np.minimum(v,1-v)/nf);s=ss(w*.35,w,ds+.004*f1);t=np.abs(np.sin((r%nf)*12.9898+(c%no)*78.233)*43758.5453)%1;return s,t,ds
s,t,ds=silla(6,3,0);ve=ru(1.3,.25,1.6);a=mez(C(.62,.51,.39),C(.86,.76,.62),t*.75+.12*(ve+2)/2)*(1+.045*f1+.03*f2+.05*ve)[...,None];pi=ss(1.1,1.9,ru(.75));a=a*(1-.30*pi)[...,None];a=mez(C(.50,.40,.30),a,s);pon('sillar',a,s*.8+.10*f1-.3*pi,.5)
# piedra lisa de columnas, basas y cornisas
ve=ru(1.4,.5,1.8);a=L([(.80,.72,.60),(.97,.91,.80)])*(1+.05*ve+.03*f1+.02*f2)[...,None];po=ss(1.3,2.0,ru(.8));a=a*(1-.28*po)[...,None];pon('lisa',a,-po+.12*f1,.4)
# fuste: catorce estrías por vuelta (dan 1,4 de ancho), más gastado abajo
e=np.abs(np.sin(np.pi*xx*10));ca=.60+.42*np.sin(np.pi*((xx*10)%1))**.6;b=a*ca[...,None];li=((xx*10)%1);b=b*(1-.12*(li<.5))[...,None];tam=ss(.985,.999,np.abs(2*((yy*2+.02*ru(1.5))%1)-1));b=b*(1-.35*tam)[...,None];pon('fuste',b,None)
# losas del suelo
d,i=celdas(5,.42,1,1.25);q=G.uniform(0,1,64)[i];s=ss(.006,.017,d+.003*f1);a=mez(C(.70,.60,.47),C(.92,.84,.70),q)*(1+.05*f1+.03*f2+.05*f3)[...,None];de=ss(1.0,2.0,ru(1.0));a=a*(1-.16*de)[...,None];a=mez(C(.58,.49,.38),a,s);pon('losa',a,s*.35+.08*f1,.45)
# teja
r=yy*6;v=r%1;a=mez(C(.64,.41,.28),C(.88,.66,.48),ss(-1.5,1.5,ru(1.1)))*(1+.05*f2)[...,None];qq=np.abs(np.sin(np.floor(r)*7.1+np.floor(xx*9)*3.7)*437.5)%1;a=a*(.86+.24*qq)[...,None]*(.66+.40*ss(0,.25,v))[...,None];mo=ss(1.0,1.9,ru(1.2));a=mez(a,C(.62,.56,.42),mo*.55);pon('teja',a,f2*.1,.4)
# roca: gris neutro con grano, el color lo pone el sombreador por alturas
d,i=celdas(9,.5,1,1.7);cr=1-ss(.0,.022,d+.006*f1);a=(.80+.09*f1+.05*f2+.08*f3)[...,None]*C(1,.985,.96);a=a*(1-.45*cr)[...,None];pon('roca',a,.22*f1+.35*f3-cr*.7,.9)
# hierba plateada de la loma
h=ru(.55,1.7,.5);a=mez(C(.36,.39,.20),C(.76,.73,.48),ss(-1.7,1.7,f3*.7+h*.8))*(1+.10*h)[...,None];pon('hierba',a,h*.3,.5)
# madera
h=ru(1.05,2.2,.10);a=mez(C(.36,.22,.13),C(.68,.47,.30),ss(-1.8,1.8,h))*(1+.05*f2)[...,None];pon('madera',a,h*.25,.5)
# paño
u=np.sin(xx*2*np.pi*64)*np.sin(yy*2*np.pi*64);a=(.86+.07*u+.06*f1)[...,None]*C(1,1,1);pon('pano',a)
