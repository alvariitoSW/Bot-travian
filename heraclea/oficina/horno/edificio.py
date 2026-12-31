# El edificio de HERACLEA por fuera, con el aspecto de Nosala: piedra ocre, roca a vetas, pueblo en la ladera y el ojo de aire arriba.
# python edificio.py <muestras> <lado del mapa de luz> <salida>. Va aparte de las salas (oficina3d.py). Las medidas por donde se anda son las de ../plantas.js.
# Deja fuera.glb (forma, con materiales por nombre) y fuera.npy (solo la luz); las piedras las pone la página.
import sys,os,math,random
AQ=os.path.dirname(os.path.abspath(__file__));SAL=sys.argv[3]
exec(open(AQ+'/../../biblioteca/horno/sala3d.py').read().split("A=Malla('obra')")[0].replace("OUT=os.path.dirname(os.path.abspath(__file__))+'/sala'","OUT=SAL"))
import numpy as np
COL.update(piedra=(.62,.50,.37),revoco=(.74,.60,.43),revoco2=(.80,.72,.60),azul=(.25,.42,.47),ocre=(.66,.42,.18),rojo=(.42,.12,.07),verde=(.24,.36,.28),losa=(.62,.53,.42),columna=(.78,.68,.55),marmol=(.76,.68,.57),friso=(.70,.58,.44),teja=(.56,.25,.13),oscuro=(.05,.035,.03),alfombra=(.45,.13,.08),oro=(.75,.50,.18),roca=(.60,.42,.30),pino=(.10,.17,.06),pino2=(.17,.24,.08),olivo=(.25,.30,.19),olivo2=(.36,.40,.28),cipres=(.045,.10,.045),cipres2=(.08,.15,.06),flor=(.62,.12,.28))
R=random.Random(11);PLZ=Malla('plaza');A=Malla('alto');HOJ=Malla('hojas');MON=Malla('monte')
Y=(0,5.75,11.2,16.65);XA,XB,ZA,ZB=16.4,18.8,12.4,4.0
# ---------- la plaza ----------
F0,F1,FX=12.0,27.0,19.2
PLZ.cara([(-FX,0,F1),(FX,0,F1),(FX,0,4.4),(-FX,0,4.4)],'losa')
PLZ.caja(-FX,FX,-3.4,.0,F1,F1+.6,'piedra','zY');PLZ.cara([(-FX,.0,F1+.6),(FX,.0,F1+.6),(FX,.0,F1),(-FX,.0,F1)],'marmol')
for l in(-1,1):PLZ.caja(min(l*FX,l*(FX+.5)),max(l*FX,l*(FX+.5)),-3.4,.55,14.75,F1+.6,'piedra','y')
PLZ.caja(-1.15,1.15,.001,.014,F0,F1-.6,'alfombra','y')
for l in(-1,1):PLZ.caja(min(l*1.15,l*1.27),max(l*1.15,l*1.27),.001,.017,F0,F1-.6,'oro','y')
# ---------- piezas ----------
def col(x,y,z,h,r=.27,n=14):
    A.caja(x-r*1.3,x+r*1.3,y,y+.10,z-r*1.3,z+r*1.3,'marmol','y')
    # de abajo arriba se estrecha con un poco de panza; collar, almohadilla y losa
    A.torno(x,z,[(r,y+.10),(r*1.0,y+h*.33),(r*.93,y+h*.66),(r*.80,y+h-.34)],'columna',n)
    A.torno(x,z,[(r*.84,y+h-.34),(r*.84,y+h-.30),(r*1.12,y+h-.17),(r*1.30,y+h-.12)],'marmol',n);A.caja(x-r*1.38,x+r*1.38,y+h-.12,y+h,z-r*1.38,z+r*1.38,'marmol')
def friso(a,b,y,z0,z1,c,n=None):
    """arquitrabe, friso de triglifos y metopas pintadas, y cornisa. z1: la cara de delante"""
    A.caja(a,b,y,y+.32,z0,z1,'marmol');A.caja(a,b,y+.32,y+.39,z0,z1+.05,'oro');A.caja(a,b,y+.39,y+.98,z0,z1-.03,c)
    n=n or max(2,round((b-a)/1.0));w=(b-a)/n
    for i in range(n+1):
        x=min(b-.16,max(a+.16,a+i*w))
        for k in(-1,0,1):A.caja(x+k*.105-.042,x+k*.105+.042,y+.41,y+.95,z1-.03,z1+.05,'friso','z')
    A.caja(a-.12,b+.12,y+.98,y+1.14,z0,z1+.34,'marmol')
def tejado(a,b,y0,z0,y1,z1):
    A.cara([(a,y0,z0),(b,y0,z0),(b,y1,z1),(a,y1,z1)],'teja')
    n=int((b-a)/.46)
    for i in range(n+1):
        x=a+.08+i*(b-a-.16)/n;A.tubo((x,y0+.03,z0+.02),(x,y1+.03,z1),.075,'teja',5,False);A.cara([(x-.10,y0-.04,z0+.03),(x+.10,y0-.04,z0+.03),(x+.05,y0+.20,z0+.03),(x-.05,y0+.20,z0+.03)],'teja')
def hojas(c,n,r,ms,s=.10,plano=1):
    for i in range(n):
        d=Vector([R.gauss(0,1) for _ in range(3)]).normalized()*r*(.72+.34*R.random());p=Vector((c[0]+d.x,c[1]+d.y*plano,c[2]+d.z));u=(d.normalized()+Vector([R.gauss(0,.8) for _ in range(3)])).normalized().orthogonal().normalized();v=u.cross(d.normalized()+Vector((.01,.02,.01))).normalized();k=s*R.uniform(.7,1.3)
        HOJ.cara([tuple(p+k*(a*u+b*v)) for a,b in((-1,-.55),(1,-.55),(1,.55),(-1,.55))],R.choice(ms),[(0,0)]*4)
def cuelga(x0,x1,y,z,n,cae=1.6):
    for _ in range(n):
        x=R.uniform(x0,x1);L=cae*R.random()**1.6;m=max(4,int(L*11))
        for i in range(m):hojas((x+R.gauss(0,.10),y-L*i/m,z+R.uniform(0,.12)),2,.10,['pino2','olivo','pino2','olivo','flor'] if i<m*.7 else ['olivo2','pino2'],.075)
# ---------- las plantas ----------
WP=(16.2,14.6,13.0);EP=(5.6,2.7,2.7);ZC=(7.9,2.6,-5.4);ZT=(4.5,-.8,-8.8);ZF=(None,3.98,-4.02,-12.0);HC=4.0;CF=(('rojo','azul'),('verde','rojo'),('rojo','verde'))
for k in range(3):
    W,y,E=WP[k],Y[k],EP[k];zf,zt=ZC[k],ZT[k]
    for l in(-1,1):
        a,b=sorted((l*E,l*W))
        # pared del fondo: zócalo pintado, revoco y una franja; a los lados, los muros
        for y0,y1,m in((0,.95,'rojo'),(.95,1.05,'marmol'),(1.05,3.35,'revoco'),(3.35,3.6,CF[k][0 if l<0 else 1]),(3.6,HC+.1,'revoco')):A.caja(a,b,y+y0,y+y1,zt-.3,zt+(.03 if m=='marmol' else 0),m,'xXyYz')
        for xx in(a+.2,b-.2):A.caja(xx-.2,xx+.2,y,y+HC,zt,zf-.35,'piedra','y');A.caja(xx-.24,xx+.24,y,y+HC,zf-.35,zf-.05,'marmol','y') if 0 else None
        A.caja(a,b,y+HC-.02,y+HC+.02,zt,zf,'madera')
        for i in range(int((b-a)/1.1)):A.caja(a+.6+i*1.1-.07,a+.6+i*1.1+.07,y+HC-.2,y+HC-.02,zt,zf-.2,'madera','Y')
        n=max(5,round((b-a)/1.95)+1)
        for i in range(n):col(a+.35+i*(b-a-.7)/(n-1),y,zf,HC)
        friso(a-.08,b+.08,y+HC,zf-.3,zf+.28,CF[k][0 if l<0 else 1])
        tejado(a-.25,b+.25,y+HC+1.14,zf+.62,y+HC+1.86,zt)
        for xx,s in((a-.02,-1),(b+.02,1)):
            f=[(xx,y+HC+1.14,zf+.3),(xx,y+HC+1.14,zt),(xx,y+HC+1.84,zt)];A.cara(f if s<0 else f[::-1],'revoco')
        A.caja(a,b,y,y+HC+1.75,zt-.5,zt-.3,'piedra','yZ')
        PLZ.cara([(a,.006,zf+.9),(b,.006,zf+.9),(b,.006,zt),(a,.006,zt)],'losa') if k==0 else None
for k in(1,2,3):
    y=Y[k];W=(18.8,14.7,13.1,11.4)[k] if k>1 else 14.7;z=ZF[k]
    zz=(None,-9,-17,-34)[k]
    # suelo, canto y muro que la aguanta, con contrafuertes
    A.caja(-W,W,y-.30,y,zz,z+.10,'losa','yxXzZ');A.caja(-W-.12,W+.12,y-.36,y-.0,z-.02,z+.22,'marmol','z');A.caja(-W,W,Y[k-1]-.5,y-.36,z-8,z,'piedra','yYz')
    for l in(-1,1):A.caja(min(l*W,l*(W+.12)),max(l*W,l*(W+.12)),y-.36,y,zz,z+.1,'marmol','z')
    n=9
    for i in range(n):
        x=-W+.4+i*(2*W-.8)/(n-1)
        if abs(x)>3:A.caja(x-.28,x+.28,Y[k-1],y-.36,z,z+.16,'piedra','zy')
    if k<3:   # la escalera del centro a la siguiente
        z0,z1=((2.4,-4.0),(-5.6,-12.0))[k-1];n=26;h=(Y[k+1]-y)/n;d=(z0-z1)/n
        for i in range(n):
            yy=y+i*h;zz_=z0-i*d;A.caja(-2.0,2.0,yy,yy+h,zz_-d,zz_,'marmol','zyxX')
            A.cara([(-.75,yy+.004,zz_+.012),(.75,yy+.004,zz_+.012),(.75,yy+h+.012,zz_+.012),(-.75,yy+h+.012,zz_+.012)],'alfombra');A.cara([(-.75,yy+h+.012,zz_+.012),(.75,yy+h+.012,zz_+.012),(.75,yy+h+.012,zz_-d),(-.75,yy+h+.012,zz_-d)],'alfombra')
        for l in(-1,1):
            i_,o_=l*1.98,l*2.4;a_=z0+.12;q=lambda *p:A.cara(p if l>0 else p[::-1],'piedra');u=.72
            q((o_,y,a_),(o_,y,z1),(o_,Y[k+1]+u,z1),(o_,y+u,a_));q((i_,y,z1),(i_,y,a_),(i_,y+u,a_),(i_,Y[k+1]+u,z1));f=[(i_,y+u,a_),(o_,y+u,a_),(o_,Y[k+1]+u,z1),(i_,Y[k+1]+u,z1)];A.cara(f if l>0 else f[::-1],'marmol')
            x0,x1=sorted((i_,o_));A.caja(x0-.05,x1+.05,y,y+.95,a_-.02,a_+.42,'marmol','y');A.torno((i_+o_)/2,a_+.2,[(.10,y+.95),(.24,y+1.12),(.27,y+1.22),(0,y+1.18)],'oro',14)
            A.caja(x0,x1,Y[k+1],Y[k+1]+u,z1-.2,z1,'marmol','y')
# rellanos y escaleras de los lados
for s in(-1,1):
    n=34;h=Y[1]/n;d=(ZA-ZB)/n;xa,xb=sorted((s*XA,s*XB));m=(xa+xb)/2
    for i in range(n):
        yy=i*h;zz_=ZA-i*d;A.caja(xa,xb,yy,yy+h,zz_-d,zz_,'marmol','zyxX')
        A.cara([(m-.62,yy+.004,zz_+.012),(m+.62,yy+.004,zz_+.012),(m+.62,yy+h+.012,zz_+.012),(m-.62,yy+h+.012,zz_+.012)],'alfombra');A.cara([(m-.62,yy+h+.012,zz_+.012),(m+.62,yy+h+.012,zz_+.012),(m+.62,yy+h+.012,zz_-d),(m-.62,yy+h+.012,zz_-d)],'alfombra')
    xa,xb=sorted((s*14.5,s*(XB+.35)));A.cara([(xa,Y[1]+.005,ZB),(xb,Y[1]+.005,ZB),(xb,Y[1]+.005,2.6),(xa,Y[1]+.005,2.6)],'losa');A.caja(xa,xb,Y[1],Y[1]+2.7,2.1,2.6,'piedra','y');A.caja(xa-.05,xb+.05,Y[1]+2.7,Y[1]+2.86,2.0,2.7,'marmol')
    for xi,xo in((XB,XB+.35),(XA-.35,XA)):
        a,b=sorted((s*xi,s*xo));e=2.6 if xi==XB else ZB;alt=lambda z:max(0,min(Y[1],(ZA-z)/(ZA-ZB)*Y[1]))+.72;zs=[ZA+.35,ZA,ZB]+([2.6] if xi==XB else [])
        for z0,z1 in zip(zs,zs[1:]):
            A.cara([(a,alt(z0),z0),(b,alt(z0),z0),(b,alt(z1),z1),(a,alt(z1),z1)],'marmol');A.cara([(a,-2.8,z1),(a,-2.8,z0),(a,alt(z0),z0),(a,alt(z1),z1)],'piedra');A.cara([(b,-2.8,z0),(b,-2.8,z1),(b,alt(z1),z1),(b,alt(z0),z0)],'piedra')
        A.caja(a-.06,b+.06,-.1,1.05,ZA+.1,ZA+.62,'marmol','y');A.torno((a+b)/2,ZA+.36,[(.09,1.05),(.22,1.2),(.25,1.3),(0,1.26)],'oro',12)
# un mosaico redondo donde hay sitio
for a,y,z in((3.9,Y[1],3.3),(13.6,Y[1],3.3),(3.9,Y[2],-4.75),(12.0,Y[2],-4.75)):
    for s in(-1,1):A.torno(s*a,z,[(.52,y),(.52,y+.012),(0,y+.012)],'rojo',20);A.torno(s*a,z,[(.38,y+.012),(.38,y+.017),(0,y+.017)],'oro',20);A.torno(s*a,z,[(.22,y+.017),(.22,y+.022),(0,y+.022)],'azul',16)
# ---------- el templo ----------
y,W=Y[3],7.4
for i in range(3):A.caja(-W+i*.42,W-i*.42,y+i*.28,y+(i+1)*.28,-26.4+i*.4,-13.9-i*.42,'marmol','y')
y+=.84
for y0,y1,m in((0,1.1,'rojo'),(1.1,1.22,'marmol'),(1.22,4.7,'revoco'),(4.7,5.0,'azul'),(5.0,5.8,'revoco')):A.caja(-W+2.4,W-2.4,y+y0,y+y1,-25.4,-18+(.03 if m=='marmol' else 0),m,'yY')
for i in range(6):col(-W+1.5+i*(2*W-3.0)/5,y,-15.5,5.7,.45,18)
for l in(-1,1):
    for i in range(1,5):col(l*(W-1.5),y,-15.5-i*2.1,5.7,.45,18)
a=W-.95;friso(-a,a,y+5.7,-24.9,-14.95,'azul',9)
for l in(-1,1):A.caja(min(l*(a-.02),l*(a+.05)),max(l*(a-.02),l*(a+.05)),y+6.1,y+6.66,-24.8,-15,'azul','')
yf,t,b=y+6.84,2.5,W-.55
# el frontón, con el ojo de aire: una almendra que lo atraviesa, tres veces más larga que alta
def almendra(n,w,h,cx,cy):return [(cx+w*math.copysign(abs(math.cos(q))**1.0,math.cos(q)),cy+h*math.sin(q)*abs(math.sin(q))**.35) for q in [i/n*2*math.pi for i in range(n)]]
N=48;ojo=almendra(N,1.75,.56,0,yf+.92)
def borde(i):
    q=i/N*2*math.pi;dx,dy=math.cos(q),math.sin(q);cx,cy=0,yf+.92;T_=9
    for nx,ny,c in((0,-1,-yf),(t/b,1,yf+t),(-t/b,1,yf+t)):
        den=nx*dx+ny*dy
        if den>1e-6:T_=min(T_,(c-nx*cx-ny*cy)/den)
    return(cx+dx*T_,cy+dy*T_)
for zz_,s in((-15.0,1),(-15.7,-1)):
    for i in range(N):
        j=(i+1)%N;f=[(*ojo[i],zz_),(*borde(i),zz_),(*borde(j),zz_),(*ojo[j],zz_)];A.cara(f if s>0 else f[::-1],'revoco2')
for i in range(N):j=(i+1)%N;A.cara([(*ojo[j],-15.0),(*ojo[j],-15.7),(*ojo[i],-15.7),(*ojo[i],-15.0)],'ocre',None,True)
# vertientes solo sobre el frontón y la cela: detrás del ojo se ve el cielo
for l in(-1,1):
    f=[(l*(b+.3),yf-.02,-14.5),(0,yf+t+.14,-14.5),(0,yf+t+.14,-15.9),(l*(b+.3),yf-.02,-15.9)];A.cara(f if l>0 else f[::-1],'teja');A.cara([(p[0],p[1]-.16,p[2]) for p in(f[::-1] if l>0 else f)],'madera')
    A.tubo((l*(b+.28),yf+.04,-14.55),(0,yf+t+.18,-14.55),.15,'marmol',8);A.tubo((l*(b+.28),yf+.04,-15.9),(0,yf+t+.18,-15.9),.12,'marmol',6);A.torno(l*b,-14.7,[(.05,yf+.05),(.26,yf+.35),(.10,yf+.85),(0,yf+1.0)],'oro',10)
A.torno(0,-14.7,[(.1,yf+t+.15),(.40,yf+t+.65),(.13,yf+t+1.5),(0,yf+t+1.7)],'oro',12);A.caja(-b+.3,b-.3,yf-.06,yf+.02,-24.9,-15.7,'losa')
# ---------- la ladera ----------
rn=np.random.default_rng(5);PE=rn.permutation(512)
def ru(x,z):
    i,j=math.floor(x),math.floor(z);f,g=x-i,z-j;f=f*f*(3-2*f);g=g*g*(3-2*g);h=lambda a,b:PE[(PE[a&511]+b)&511]/511;return(h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g
def fb(x,z,o=4):return sum(ru(x*2**k+k*7.3,z*2**k+k*3.1)*.5**(k+1) for k in range(o))
def borde_x(z):return 19.4 if z>2 else 15.6 if z>-6 else 14.0 if z>-14 else 12.4
def base(x,z):
    """alto de la ladera: sube hacia el norte en bancales de roca y cae al mar por los lados y por delante"""
    d=max(0,abs(x)-borde_x(z));up=max(0,min(1,(15-z)/50));h=-3+up*27*(1-.35*up)+3.2*max(0,min(1,(15-z)/9))
    h+=(fb(x*.09+3,z*.09)-.47)*11*min(1,d/4+.15);lado=max(0,(abs(x)-34)/15);h-=lado**1.6*26;h-=max(0,(z-13)/3.2)**1.3*3.2 if z>13 else 0
    q=2.6;b=h/q;f=b-math.floor(b);h2=q*(math.floor(b)+min(1,max(0,(f-.62)/.38))**.8);k=.72 if h>-1 else 0;h=h*(1-k)+h2*k
    return max(-4.2,h+(fb(x*.5,z*.5,3)-.45)*.9)
NX,NZ=120,96;X0,X1,Z0_,Z1_=-52,52,24,-58;H={}
for i in range(NX+1):
    for j in range(NZ+1):
        x=X0+(X1-X0)*i/NX;z=Z0_+(Z1_-Z0_)*j/NZ;y_=base(x,z);W_=borde_x(z)
        if abs(x)<W_-.2 and z>-33:y_=min(y_,-4.2) if z>4 else min(y_,Y[2 if z>-14 else 3]-1.4 if z<-6 else Y[1]-1.4)
        H[i,j]=(x+(fb(z*.3+9,y_*.4,2)-.4)*1.3*(abs(x)>W_+1.5),y_,z)
for i in range(NX):
    for j in range(NZ):
        f=[H[i,j],H[i+1,j],H[i+1,j+1],H[i,j+1]]
        if max(p[1] for p in f)>-4:MON.cara(f,'roca',None,True)
suelo=lambda x,z:base(x,z)
# el peñasco del ojo: detrás del templo, la roca se abre en otra almendra por la que se ve el cielo
def penasco():
    cx,cy,cz,w,h=0,33.0,-41,9.2,3.1;N=72;K=9;V_={}
    ext=lambda q:(17.5+3.2*math.sin(q*2+.6)+2.4*math.sin(q*5+2),9.6+1.8*math.sin(q*3+1.1)+1.2*math.sin(q*7))
    for c in(0,1):
        for i in range(N):
            q=i/N*2*math.pi;co,si=math.cos(q),math.sin(q);e=(cx+w*co,cy+h*si*abs(si)**.35);ex,ey=ext(q);o=(cx+ex*co,cy+(ey*si if si>0 else 24*si))
            for r in range(K+1):
                u=r/K;x=e[0]+(o[0]-e[0])*u;y_=e[1]+(o[1]-e[1])*u;g=(1-(2*u-1)**2)**.5 if 0<u<1 else 0;ca=(fb(x*.22+c*9,y_*.35,4)-.45)*5*min(1,3*min(u,1-u)+.12);z=cz+(1 if c==0 else -1)*(1.4+4.2*g*(1.4-.35*si)+ca);V_[c,i,r]=(x+(fb(y_*.8,z*.4,3)-.45)*1.6*u,y_,z)
    for c in(0,1):
        for i in range(N):
            for r in range(K):
                j=(i+1)%N;f=[V_[c,i,r],V_[c,i,r+1],V_[c,j,r+1],V_[c,j,r]];MON.cara(f if c==0 else f[::-1],'roca',None,True)
    for i in range(N):
        j=(i+1)%N
        for r in(0,K):f=[V_[0,j,r],V_[1,j,r],V_[1,i,r],V_[0,i,r]];MON.cara(f if r==0 else f[::-1],'roca',None,True)
    return V_
PV=penasco()
for i in(9,14,20,26,31):hojas((PV[0,i,9][0],PV[0,i,9][1]+.8,-41),240,1.5,['pino','pino2','olivo'],.24,.62)
# ---------- el pueblo ----------
CA=[]
def casa(x,z,w,d,h,m,y0):
    A.caja(x-w/2,x+w/2,y0-3,y0+h,z-d/2,z+d/2,m,'yYz');A.caja(x-w/2-.06,x+w/2+.06,y0+h,y0+h+.18,z-d/2-.06,z+d/2+.06,'revoco2','y')
    A.caja(x-w/2+.2,x+w/2-.2,y0+h+.18,y0+h+.19,z-d/2+.2,z+d/2-.2,'losa','yxXzZ')
    zf=z+d/2;pl=max(1,int(h/2.5))
    for p in range(pl):
        for u in([0] if w<2.8 else [-w*.26,w*.26]):
            yy=y0+.95+p*2.5
            if p==0 and u<=0 and R.random()<.7:A.caja(x+u-.42,x+u+.42,y0,y0+1.95,zf,zf+.03,'oscuro','z');A.caja(x+u-.55,x+u+.55,y0+1.95,y0+2.12,zf,zf+.09,'madera','z')
            else:
                A.caja(x+u-.33,x+u+.33,yy,yy+.95,zf,zf+.03,'oscuro','z');A.caja(x+u-.43,x+u+.43,yy-.1,yy,zf,zf+.14,'marmol','z')
                if R.random()<.35:
                    for s in(-1,1):A.caja(min(x+u+s*.33,x+u+s*.68),max(x+u+s*.33,x+u+s*.68),yy,yy+.95,zf,zf+.05,R.choice(['azul','verde']),'z')
    for i in range(int(w/.62)):A.tubo((x-w/2+.35+i*.62,y0+h-.28,zf-.1),(x-w/2+.35+i*.62,y0+h-.28,zf+.32),.055,'madera',5)
    s=1 if x<0 else -1;xs=x+s*w/2
    A.caja(min(xs,xs+s*.03),max(xs,xs+s*.03),y0+h-1.7,y0+h-.8,z-.3,z+.3,'oscuro')
    if R.random()<.32:
        A.caja(x-w*.42,x+w*.42,y0+2.15,y0+2.22,zf,zf+1.0,'madera');[A.caja(x+q-.04,x+q+.04,y0+2.22,y0+2.9,zf+.92,zf+1.0,'madera') for q in(-w*.4,-w*.13,w*.13,w*.4)];A.caja(x-w*.42,x+w*.42,y0+2.86,y0+2.94,zf+.9,zf+1.02,'madera')
for t_ in range(1400):
    if len(CA)>=58:break
    s=R.choice((-1,1));z=R.uniform(9.5,-34);x=s*R.uniform(borde_x(z)+2.6,37);w=R.uniform(2.3,4.4);d=R.uniform(2.4,3.8);y0=max(suelo(x,z+d/2),suelo(x-w/2,z+d/2),suelo(x+w/2,z+d/2))
    if y0<1 or any(abs(x-a)<(w+b)/2+.05 and abs(z-c)<(d+e)/2+.55 for a,c,b,e in CA) or abs(x)-w/2<borde_x(z)+.9 or z>1.5 and abs(x)<21.5:continue
    CA.append((x,z,w,d));casa(x,z,w,d,R.choice((2.7,2.7,3.2,5.0,5.3,7.4)),R.choice(['revoco','revoco','revoco2','revoco2','piedra','ocre','azul','rojo']),y0)
print('casas',len(CA))
libre=lambda x,z,r:all(abs(x-a)>b/2+r or abs(z-c)>e/2+r for a,c,b,e in CA)
def tronco(x,y,z,h,r):HOJ.tubo((x,y-.6,z),(x+R.uniform(-.3,.3)*h*.12,y+h*.5,z),r,'madera',6,False);HOJ.tubo((x,y+h*.45,z),(x+R.uniform(-.15,.15)*h*.3,y+h,z),r*.7,'madera',6,False)
def cipres(x,z,h):
    y=suelo(x,z)-.2;HOJ.tubo((x,y-.3,z),(x,y+.8,z),.12,'madera',6,False)
    for i in range(20):
        t_=i/19;r=.60*(math.sin(math.pi*min(1,t_*.92+.08))**.62)*h/7.5+.04;hojas((x,y+.5+t_*h,z),44,r,['cipres','cipres','cipres2'],.17,.9)
for x,z,h in((-20.9,1.2,8),(21.0,1.0,8),(-17.6,-4.6,7.5),(17.7,-5,8.5),(-16.6,-10.5,7),(16.4,-11.5,8),(-14.6,-19,8.5),(14.8,-20,7.5),(-15.2,-27,8),(15.0,-28,9),(-24.5,6.5,6.5),(25,7,7)):cipres(x,z,h)
n_=0
for _ in range(900):
    if n_>=30:break
    s=R.choice((-1,1));z=R.uniform(11,-46);x=s*R.uniform(borde_x(z)+1.2,43);y_=suelo(x,z)
    if y_<1.2 or not libre(x,z,.8):continue
    n_+=1;CA.append((x,z,1.5,1.5));h=R.uniform(2.4,4.8)
    if R.random()<.45:
        tronco(x,y_,z,h,.16)
        for k in range(4):hojas((x+R.uniform(-1.1,1.1),y_+h+R.uniform(-.1,.45),z+R.uniform(-1,1)),105,.95,['pino','pino2','pino2'],.20,.42)
    else:
        h*=.6;tronco(x,y_,z,h,.15)
        for k in range(4):hojas((x+R.uniform(-.7,.7),y_+h+R.uniform(-.25,.45),z+R.uniform(-.7,.7)),85,.72,['olivo','olivo','olivo2'],.15,.8)
for _ in range(170):
    s=R.choice((-1,1));z=R.uniform(12,-40);x=s*R.uniform(borde_x(z)+.4,44);y_=suelo(x,z)
    if y_>.6 and libre(x,z,.2):hojas((x,y_+.12,z),18,.36*R.uniform(.7,1.5),['olivo','pino2','olivo2'],.13,.6)
for k,W in((1,14.5),(2,12.9),(3,11.2)):
    for s in(-1,1):cuelga(min(s*(W-2.6),s*W),max(s*(W-2.6),s*W),Y[k]-.02,ZF[k]+.24,26,2.4);cuelga(min(s*3,s*4.2),max(s*3,s*4.2),Y[k]-.02,ZF[k]+.24,9,1.4)
def tiesto(x,y,z,k=1):
    HOJ.torno(x,z,[(.17*k,y),(.30*k,y+.28*k),(.27*k,y+.52*k),(.33*k,y+.58*k),(0,y+.54*k)],'barro',12);hojas((x,y+.86*k,z),70,.30*k,['olivo','pino2','flor','olivo2'],.085)
for s in(-1,1):
    tiesto(s*14.2,Y[1],3.55,1.05);tiesto(s*12.7,Y[2],-4.45,1.05);tiesto(s*10.7,Y[3],-12.6,1.2);tiesto(s*8.4,Y[3],-12.6,1.0)
# el barco, en el muelle
bz=F1+3.4
for s_ in range(18):
    f=lambda t:1.4*math.sin(math.pi*min(1,max(0,t)))**.6;g=lambda t:.2+2.4*abs(2*t-1)**3;t0,t1=s_/18,(s_+1)/18;x0,x1=-6.5+11*t0,-6.5+11*t1
    for l in(-1,1):HOJ.cara([(x0,-3.4,bz),(x1,-3.4,bz),(x1,-1.4+g(t1),bz+l*f(t1)),(x0,-1.4+g(t0),bz+l*f(t0))][::l],'madera')
HOJ.tubo((-1,-3,bz),(-1,3.4,bz),.09,'madera',8);HOJ.tubo((-3.4,3.0,bz),(1.4,3.0,bz),.06,'madera',6)
for i in range(7):HOJ.tubo((-3.3+i*.68,2.84,bz+.05),(-2.62+i*.68,2.84,bz+.05),.15,'revoco2',8)
# ---------- cocer ----------
pl,al,ho,mo=PLZ.hace(),A.hace(),HOJ.hace(),MON.hace();print('caras',*(len(o.data.polygons) for o in(pl,al,ho,mo)),flush=True)
# la entrada ya está hecha en las salas: aquí solo hace sombra
SO=Malla('sombra')
for u in(-4.5,-2.35,2.35,4.5):SO.torno(u,11.3,[(.33,0),(.27,4.4)],'marmol',10)
SO.caja(-5.2,5.2,4.5,5.7,8,11.9,'marmol')
for l in(-1,1):f=[(l*5.3,5.7,12),(0,7.45,12),(0,7.45,6.5),(l*5.3,5.7,6.5)];SO.cara(f if l>0 else f[::-1],'teja')
SO.caja(-5.2,5.2,-.1,-.05,4,8,'losa');SO.caja(-5.1,-4.9,0,4.6,8,8.3,'marmol');SO.caja(4.9,5.1,0,4.6,8,8.3,'marmol');SO.caja(-5,5,0,5,7.6,7.8,'marmol');so_=SO.hace()
for l_ in(-1,1):
    for z in(15.2,):SO2=None
sun=bpy.data.lights.new('sol','SUN');sun.energy=5.4;sun.color=(1,.80,.56);sun.angle=.03;so=bpy.data.objects.new('sol',sun);d=Vector(P(-.60,-.62,-.52));so.rotation_euler=d.to_track_quat('-Z','Y').to_euler();S.collection.objects.link(so)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.58,.86,1);w.node_tree.nodes['Background'].inputs[1].default_value=.95
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.max_bounces=4;S.cycles.diffuse_bounces=3;S.cycles.use_denoising=False
im=bpy.data.images.new('luz',RES,RES,float_buffer=True,alpha=False)
for o in bpy.data.objects:o.select_set(False)
for o,z0_,z1_ in((pl,0,.10),(al,.104,1)):
    bpy.context.view_layer.objects.active=o;o.select_set(True);u_=o.data.uv_layers.new(name='luz');o.data.uv_layers.active=u_
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0006,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
    u_=o.data.uv_layers['luz'];ar=np.empty(len(u_.data)*2,np.float32);u_.data.foreach_get('uv',ar);ar=ar.reshape(-1,2);print('despliegue',o.name,ar.min(0),ar.max(0),flush=True);ar[:,0]=ar[:,0]/ar[:,0].max();ar[:,1]=z0_+ar[:,1]/ar[:,1].max()*(z1_-z0_);u_.data.foreach_set('uv',ar.ravel());o.select_set(False)
for m in bpy.data.materials:nd=m.node_tree.nodes.new('ShaderNodeTexImage');nd.image=im;m.node_tree.nodes.active=nd
b=S.render.bake;b.target='IMAGE_TEXTURES';b.use_pass_color=False;b.use_pass_direct=b.use_pass_indirect=True;b.margin=3;b.use_clear=False
for o in(pl,al):bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.bake(type='DIFFUSE');o.select_set(False);print('cocido',o.name,flush=True)
np.save(OUT+'/fuera.npy',np.array(im.pixels[:],dtype=np.float32).reshape(RES,RES,4)[::-1,:,:3])
for m in bpy.data.materials:
    for nd in[x for x in m.node_tree.nodes if x.type=='TEX_IMAGE']:m.node_tree.nodes.remove(nd)
b.target='VERTEX_COLORS';S.cycles.samples=max(64,SP)
for o,co in((ho,True),(mo,False)):
    b.use_pass_color=co;bpy.context.view_layer.objects.active=o;o.select_set(True);c=o.data.color_attributes.new('Color','FLOAT_COLOR','CORNER' if co else 'POINT');o.data.color_attributes.active_color=c;bpy.ops.object.bake(type='DIFFUSE');ar=np.empty(len(c.data)*4,np.float32);c.data.foreach_get('color',ar);ar=ar.reshape(-1,4);ar[:,:3]=np.clip(ar[:,:3]/3,0,1);ar[:,3]=1;c.data.foreach_set('color',ar.ravel());o.select_set(False);print('cocido',o.name,flush=True)
    m=bpy.data.materials.new('m_'+o.name);o.data.materials.clear();o.data.materials.append(m);o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons));o.data.uv_layers.remove(o.data.uv_layers[0])
for o in(pl,al,ho,mo):o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT+'/fuera.glb',use_selection=True,export_format='GLB',export_lights=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT',export_yup=True)
print('listo',os.path.getsize(OUT+'/fuera.glb'))
