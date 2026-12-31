# El taller de HERACLEA: el edificio por fuera, el vestíbulo con una puerta por tema, y dos salas (la caída y la isla). python oficina3d.py <muestras> <lado del mapa de luz> <carpeta de salida>
# Usa las mismas piezas (Malla, materiales) que la biblioteca: se leen de su archivo para no tenerlas dos veces.
import sys,os,math,random
AQ=os.path.dirname(os.path.abspath(__file__));SAL=sys.argv[3]
exec(open(AQ+'/../../biblioteca/horno/sala3d.py').read().split("A=Malla('obra')")[0].replace("OUT=os.path.dirname(os.path.abspath(__file__))+'/sala'","OUT=SAL"))
COL.update(ia1=(.62,.22,.12),ia2=(.05,.36,.30),ia3=(.08,.20,.46),ia4=(.24,.10,.30),arena=(.78,.62,.40),losa1=(.74,.64,.51),losa2=(.68,.58,.46),losa3=(.79,.70,.57),junta=(.42,.34,.26),roca=(.62,.50,.36),cipres=(.05,.13,.05),blanco=(.88,.84,.76),sombra=(.10,.05,.04),ocre=(.72,.45,.14),cera=(.10,.09,.08),bronce=(.45,.27,.10),papiro=(.85,.73,.50))
class Pieza(Malla):
    T=G=None
    def cara(s,pts,m,uv=None,smooth=False):
        if s.T:
            if uv is None:
                a=Vector(pts[1])-Vector(pts[0]);b=Vector(pts[-1])-Vector(pts[0]);n=a.cross(b);k=max(range(3),key=lambda c:abs(n[c]));uv=[((p[2],p[1]) if k==0 else (p[0],p[2]) if k==1 else (p[0],p[1])) for p in pts]
            pts=[s.T(*p) for p in pts]
        if s.G:
            if uv is None:
                a=Vector(pts[1])-Vector(pts[0]);b=Vector(pts[-1])-Vector(pts[0]);n=a.cross(b);k=max(range(3),key=lambda c:abs(n[c]));uv=[((p[2],p[1]) if k==0 else (p[0],p[2]) if k==1 else (p[0],p[1])) for p in pts]
            pts=[s.G(*p) for p in pts]
        Malla.cara(s,pts,m,uv,smooth)
A=Pieza('obra');B=Pieza('cosas')
X,Z0,Z1,H=5.0,-7.7,8.0,4.7;hx,ha,hb=1.7,-5.2,3.6   # sala y hueco del techo
# suelo: losas, paño central con cenefa y un disco
A.cara([(-X,0,Z1),(X,0,Z1),(X,0,Z0),(-X,0,Z0)],'suelo')
A.caja(-.95,.95,0,.008,-3.2,Z1,'turquesa','y');
for s in(-1,1):A.caja(min(s*.95,s*1.06),max(s*.95,s*1.06),0,.012,-3.2,Z1,'oro','y')
A.torno(0,-.4,[(1.75,0),(1.75,.014),(0,.014)],'marmol',48);A.torno(0,-.4,[(1.6,.014),(1.6,.018),(1.5,.018),(1.5,.014)],'oro',48);A.torno(0,-.4,[(1.35,.014),(1.35,.019),(0,.019)],'ia2',48)
for i in range(16):
    a0=i/16*2*math.pi;p=lambda r,a:(r*math.cos(a),.024,-.4+r*math.sin(a));A.cara([p(1.25,a0),p(.42,a0-.19),p(.12,a0),p(.42,a0+.19)],'marmol' if i%2 else 'oro')
def pano(z,s,x0,x1,tr):
    for y0,y1,m in tr:
        q=[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)];A.cara(q if s>0 else q[::-1],m)
def gira(cx,cz,l):   # lo que se dibuja contra el muro del fondo (z=Z0), llevado al costado: l=1 al este, -1 al oeste
    return lambda x,y,z:(cx+l*(Z0-z),y,cz+l*x)
# los dos costados: cinco puertas cada uno, media columna entre puerta y puerta, y encima un friso
PZ=(-5.9,-2.9,.1,3.1,6.1);ISLA=2;DL,HL=.78,2.45
def portada(cx,abierta=False,dl=DL,hl=HL):
    for l in(-1,1):
        a,b=sorted((cx+l*dl,cx+l*(dl+.17)));A.caja(a,b,0,hl+.17,Z0-.45 if abierta else Z0-.12,Z0+.1,'marmol','y')
    A.caja(cx-dl,cx+dl,hl,hl+.17,Z0-.45 if abierta else Z0-.12,Z0+.1,'marmol');A.caja(cx-dl-.3,cx+dl+.3,hl+.17,hl+.27,Z0-.02,Z0+.2,'marmol')
    if not abierta:
        A.cara([(cx-dl,0,Z0-.1),(cx+dl,0,Z0-.1),(cx+dl,hl,Z0-.1),(cx-dl,hl,Z0-.1)],'madera')
        for l in(-1,1):
            u=cx+l*dl*.5
            for y0,y1 in((.12,.98),(1.12,2.3)):
                for a,b,c,d in((-.3,.3,y0,y0+.05),(-.3,.3,y1-.05,y1),(-.3,-.25,y0,y1),(.25,.3,y0,y1)):A.caja(u+a,u+b,c,d,Z0-.1,Z0-.06,'madera')
            B.torno(cx+l*.12,Z0-.02,[(.0,1.0),(.035,1.03),(.035,1.07),(0,1.1)],'bronce',10)
        A.caja(cx-.012,cx+.012,0,hl,Z0-.1,Z0-.055,'cera')
for l in(-1,1):
    A.G=B.G=gira(l*X,0,l);cs=[l*z for z in PZ];lo,hi=sorted((l*Z0,l*Z1));TL=[(0,.95,'rojo'),(.95,HL,'muro')];x=lo
    for c in sorted(cs):
        ab=abs(c-l*PZ[ISLA])<.01;pano(Z0,1,x,c-DL,TL);A.caja(x,c-DL-.17,.93,1.0,Z0,Z0+.06,'marmol');A.caja(x,c-DL-.17,0,.16,Z0,Z0+.09,'marmol','y');portada(c,ab);x=c+DL
    pano(Z0,1,x,hi,TL);A.caja(x+.17,hi,.93,1.0,Z0,Z0+.06,'marmol');pano(Z0,1,lo,hi,[(HL,3.55,'muro'),(3.55,3.8,'greca'),(3.8,H,'muro')])
    for i in range(4):
        c=l*(PZ[i]+1.5);A.caja(c-.2,c+.2,0,.12,Z0+.02,Z0+.36,'marmol','y');A.torno(c,Z0+.16,[(.15,.12),(.16,.17),(.13,.23)],'marmol',20);A.torno(c,Z0+.16,[(.13,.23),(.125,1.4),(.105,3.3)],'marmol',24,.07);A.torno(c,Z0+.16,[(.105,3.3),(.17,3.44),(.17,3.48)],'marmol',20);A.caja(c-.18,c+.18,3.48,3.55,Z0,Z0+.34,'marmol')
    A.G=B.G=None
# fondo
DP,HP=1.45,3.0   # la puerta de la sala de la caída
for a,b in((-X,-DP),(DP,X)):pano(Z0,1,a,b,[(0,.95,'rojo'),(.95,HP,'muro')]);A.caja(a,b,.93,1.0,Z0,Z0+.06,'marmol');A.caja(a,b,0,.16,Z0,Z0+.1,'marmol','y')
pano(Z0,1,-X,X,[(HP,3.55,'muro'),(3.55,3.8,'greca'),(3.8,H,'muro')])
for l in(-1,1):
    a,b=sorted((l*DP,l*(DP+.26)));A.caja(a,b,0,HP+.26,Z0-.45,Z0+.12,'marmol','y')
    u=l*(DP+.62);A.caja(u-.22,u+.22,0,.12,Z0+.16,Z0+.6,'marmol','y');A.torno(u,Z0+.38,[(.18,.12),(.19,.18),(.155,.24)],'marmol',20);A.torno(u,Z0+.38,[(.155,.24),(.15,1.4),(.125,2.86)],'marmol',24,.07);A.torno(u,Z0+.38,[(.125,2.86),(.2,3.0),(.2,3.04)],'marmol',20);A.caja(u-.23,u+.23,3.04,3.16,Z0+.15,Z0+.61,'marmol')
A.caja(-DP,DP,HP,HP+.26,Z0-.45,Z0+.12,'marmol');A.caja(-DP-1.0,DP+1.0,3.16,3.28,Z0+.05,Z0+.68,'marmol');A.caja(-DP-.9,DP+.9,3.28,3.78,Z0+.08,Z0+.6,'madera');A.caja(-DP-1.05,DP+1.05,3.78,3.88,Z0+.04,Z0+.72,'marmol')
A.cara([(-DP-.85,3.88,Z0+.6),(DP+.85,3.88,Z0+.6),(0,4.5,Z0+.6)],'ia1')
for l in(-1,1):
    q=[(l*(DP+1.05),3.88,Z0+.72),(0,4.56,Z0+.72),(0,4.56,Z0+.05),(l*(DP+1.05),3.88,Z0+.05)];A.cara(q if l>0 else q[::-1],'teja');q=[(l*(DP+1.05),3.88,Z0+.72),(l*(DP+.8),3.88,Z0+.72),(0,4.42,Z0+.72),(0,4.56,Z0+.72)];A.cara(q[::-1] if l>0 else q,'marmol')
# ---------- la sala de la caída: seis mesas contra la pared, cada agente delante de su tabla, y el trabajo al fondo ----------
# entrada y terraza
D=1.8;HD=3.55
for s in(-1,1):
    a,b=sorted((s*D,s*X));pano(Z1,-1,a,b,[(0,.95,'rojo'),(.95,HD,'muro')]);A.caja(min(s*D,s*(D+.3)),max(s*D,s*(D+.3)),0,HD+.3,Z1-.1,Z1+.4,'marmol','y')
pano(Z1,-1,-X,X,[(HD,H,'muro')]);A.caja(-D,D,HD,HD+.3,Z1-.1,Z1+.4,'marmol')
A.cara([(-X,0,Z1+4),(X,0,Z1+4),(X,0,Z1),(-X,0,Z1)],'suelo');A.caja(-.95,.95,0,.008,Z1,Z1+3.9,'turquesa','y')
for u in(-4.5,-2.35,2.35,4.5):
    z=Z1+3.3;A.caja(u-.42,u+.42,0,.18,z-.42,z+.42,'marmol','y');A.torno(u,z,[(.36,.18),(.38,.27),(.31,.36)],'marmol',24);A.torno(u,z,[(.31,.36),(.30,2.0),(.245,4.05)],'marmol',32,.07);A.torno(u,z,[(.245,4.05),(.29,4.08),(.29,4.14)],'oro',24);A.torno(u,z,[(.26,4.14),(.42,4.36),(.42,4.4)],'marmol',24);A.caja(u-.44,u+.44,4.4,4.55,z-.44,z+.44,'marmol')
for s in(-1,1):a,b=sorted((s*D,s*X));pano(Z1+.3,1,a,b,[(0,.95,'rojo'),(.95,HD,'muro')])
pano(Z1+.3,1,-X,X,[(HD,4.55,'muro')])
A.caja(-X-.1,X+.1,4.55,4.85,Z1,Z1+3.75,'marmol');A.caja(-X,X,4.85,5.5,Z1+.1,Z1+3.68,'ia3');A.caja(-X-.25,X+.25,5.5,5.68,Z1,Z1+3.95,'marmol');A.cara([(-X+.2,5.68,Z1+3.62),(X-.2,5.68,Z1+3.62),(0,7.15,Z1+3.62)],'rojo')
for l in(-1,1):
    q=[(l*(X+.3),5.68,Z1+4.0),(0,7.45,Z1+4.0),(0,7.45,Z1-1.5),(l*(X+.3),5.68,Z1-1.5)];A.cara(q if l>0 else q[::-1],'teja');q=[(l*(X+.3),5.68,Z1+4.0),(l*(X-.35),5.68,Z1+4.0),(0,7.2,Z1+4.0),(0,7.45,Z1+4.0)];A.cara(q[::-1] if l>0 else q,'marmol');B.torno(l*(X+.1),Z1+3.8,[(.05,5.75),(.2,5.95),(.09,6.3),(0,6.4)],'oro',12)
B.torno(0,Z1+3.8,[(.08,7.45),(.28,7.75),(.1,8.2),(0,8.35)],'oro',14)
# techo con hueco, vigas y borde
for x0,x1,z0,z1 in[(-X,-hx,Z0,Z1),(hx,X,Z0,Z1),(-hx,hx,Z0,ha),(-hx,hx,hb,Z1)]:
    A.cara([(x0,H,z0),(x1,H,z0),(x1,H,z1),(x0,H,z1)],'techo');A.cara([(x0,H+.4,z1),(x1,H+.4,z1),(x1,H+.4,z0),(x0,H+.4,z0)],'teja')
for i in range(14):
    z=Z0+.5+i*1.13
    if ha<z<hb:
        for l in(-1,1):A.caja(min(l*hx,l*X),max(l*hx,l*X),H-.2,H,z-.08,z+.08,'madera','YxX')
    else:A.caja(-X,X,H-.2,H,z-.08,z+.08,'madera','YxX')
for x0,x1,z0,z1 in[(-hx-.18,-hx+.04,ha-.18,hb+.18),(hx-.04,hx+.18,ha-.18,hb+.18),(-hx,hx,ha-.18,ha+.04),(-hx,hx,hb-.04,hb+.18)]:A.caja(x0,x1,H-.34,H+.42,z0,z1,'marmol')
def flor(c,n,sx,sy,sz,cae=0):
    n=int(n*2.1);g=lambda q:max(-1.45,min(1.45,random.gauss(0,.8)))*q
    ramas=[(c[0]+g(sx),c[2]+g(sz),cae*random.random()**1.3) for _ in range(max(1,int(sz*26)))] if cae else None
    for i in range(n):
        if ramas and i%5>1:x,z,L=random.choice(ramas);t=random.random();p=Vector((x+g(.05)*(1.1-t),c[1]-L*t,z+g(.06)*(1.1-t)))
        else:p=Vector((c[0]+g(sx),c[1]+g(sy),c[2]+g(sz)))
        u=Vector([random.gauss(0,1) for _ in range(3)]).normalized();v=u.orthogonal().normalized();m=random.choices(['flor','flor2','hoja'],[5,1,8])[0];r=random.uniform(.014,.024) if m!='hoja' else random.uniform(.020,.036)
        B.cara([tuple(p+r*(a*u+b_*v)) for a,b_ in((-1,-.5),(1,-.5),(1,.5),(-1,.5))],m,[(0,0)]*4)
for l in(-1,1):flor((l*hx,H-.1,-3.4),800,.09,.09,.75,.75);flor((l*hx,H-.05,1.7),600,.09,.09,.55,.6)

def maceta(x,z,k=1):
    B.torno(x,z,[(.16*k,0),(.30*k,.2*k),(.34*k,.42*k),(.28*k,.55*k),(.36*k,.62*k),(.33*k,.62*k),(.2*k,.5*k),(0,.5*k)],'barro',18);flor((x,.95*k,z),int(380*k),.2*k,.17*k,.2*k)
for l in(-1,1):maceta(l*2.35,7.35,.9);maceta(l*3.4,12.6,1.3)
def rollo(M_,x,y,z,ex,lar=.34,r=.035,m='papiro'):
    d=(math.cos(ex)*lar/2,math.sin(ex)*lar/2);M_.tubo((x-d[0],y,z-d[1]),(x+d[0],y,z+d[1]),r,m,10);e=1.12;M_.tubo((x-d[0]*e,y,z-d[1]*e),(x+d[0]*e,y,z+d[1]*e),r*.3,'oro',6)
# estantes de rollos a los lados del fondo
for l in(-1,1):
    for y in(1.35,1.85,2.35):
        a,b=sorted((l*2.35,l*4.0));A.caja(a,b,y,y+.045,Z0,Z0+.38,'madera')
        for i in range(22):
            if random.random()<.15:continue
            x=a+.1+i*(b-a-.2)/21;r=random.uniform(.03,.038);B.tubo((x,y+.045+r,Z0+.03),(x,y+.045+r,Z0+.36+random.uniform(-.05,.05)),r,random.choice(['papiro']*5+['rojo','turquesa']),8)
# lámparas de bronce colgadas
def lampara(x,z,y=3.05):
    B.tubo((x,y+.1,z),(x,H-.1,z),.008,'bronce',5);B.torno(x,z,[(0,y-.06),(.16,y),(.21,y+.09),(.17,y+.10),(0,y+.05)],'oro',18)
    for i in range(3):
        a=i/3*6.283;B.tubo((x+.19*math.cos(a),y+.09,z+.19*math.sin(a)),(x,y+.5,z),.005,'bronce',4)
for x,z in((-3.3,4.6),(3.3,4.6),(-3.3,-4.4),(3.3,-4.4)):lampara(x,z,3.2)
# ---------- las mesas ----------
def puesto(cx,cz,g,ia,obj,lado):
    c,s_=math.cos(g),math.sin(g);A.T=B.T=lambda u,y,d:(cx+c*u+s_*d,y,cz-s_*u+c*d)
    # templete
    A.caja(-1.72,1.72,0,.14,-1.62,-1.02,'marmol','y');A.caja(-1.28,1.28,.14,3.0,-1.5,-1.42,ia);
    for l in(-1,1):
        u=l*1.46;A.caja(u-.19,u+.19,.14,.22,-1.44,-1.06,'marmol');A.torno(u,-1.25,[(.165,.22),(.175,.27),(.14,.33)],'marmol',20);A.torno(u,-1.25,[(.14,.33),(.137,1.4),(.115,2.72)],'marmol',24,.07);A.torno(u,-1.25,[(.115,2.72),(.135,2.74),(.135,2.79)],'oro',20);A.torno(u,-1.25,[(.12,2.79),(.19,2.9),(.19,2.93)],'marmol',20);A.caja(u-.2,u+.2,2.93,3.02,-1.45,-1.05,'marmol')
    A.caja(-1.72,1.72,3.02,3.14,-1.52,-1.0,'marmol');A.caja(-1.66,1.66,3.14,3.54,-1.5,-1.06,'madera');A.caja(-1.8,1.8,3.54,3.63,-1.55,-.94,'marmol')
    t=.52
    A.cara([(-1.62,3.63,-1.1),(1.62,3.63,-1.1),(0,3.63+t,-1.1)],ia);A.cara([(1.7,3.63,-1.5),(-1.7,3.63,-1.5),(0,3.63+t,-1.5)],'marmol')
    for l in(-1,1):
        p0,p1=(l*1.8,3.63),(0,3.63+t+.03);n=(l*.04*t/1.8*1.8,.085)
        q=[(p0[0],p0[1]),(p1[0],p1[1]),(p1[0],p1[1]+.10),(p0[0],p0[1]+.09)]
        for d,o in((-.94,1),(-1.52,-1)):
            f=[(a,b,d) for a,b in q];A.cara(f if o*l<0 else f[::-1],'marmol')
        f=[(q[3][0],q[3][1],-1.52),(q[3][0],q[3][1],-.94),(q[2][0],q[2][1],-.94),(q[2][0],q[2][1],-1.52)];A.cara(f if l<0 else f[::-1],'teja')
        f=[(q[0][0],q[0][1],-1.1),(q[0][0],q[0][1],-.94),(q[1][0],q[1][1],-.94),(q[1][0],q[1][1],-1.1)];A.cara(f[::-1] if l<0 else f,'marmol')
        B.torno(l*1.74,-1.23,[(0,3.70),(.07,3.75),(.035,3.82),(.06,3.88),(0,3.97)],'oro',12)
    B.torno(0,-1.23,[(.05,4.24),(.10,4.29),(.045,4.36),(.08,4.42),(0,4.52)],'oro',14);B.torno(0,-1.08,[(.2,3.83),(.2,3.84),(0,3.84)],'oro',4) if 0 else None
    # disco del tímpano
    for i in range(20):
        a0,a1=i/20*6.2832,(i+1)/20*6.2832;A.cara([(0,3.83,-1.085),(.13*math.cos(a0),3.83+.13*math.sin(a0),-1.085),(.13*math.cos(a1),3.83+.13*math.sin(a1),-1.085)],'oro')
    # marco de la pantalla: 2,36 x 1,33 a 2,14 de alto
    w,h,cy,gr=1.18,.664,2.14,.07
    for a0,a1,y0,y1 in((-w-gr,-w,-h-gr,h+gr),(w,w+gr,-h-gr,h+gr),(-w,w,h,h+gr),(-w,w,-h-gr,-h)):A.caja(a0,a1,cy+y0,cy+y1,-1.42,-1.33,'oro')
    # mesa cerrada por delante, con greca
    A.caja(-1.08,1.08,.72,.78,-.28,.5,'madera');A.caja(-1.0,1.0,0,.72,.36,.42,'marmol','yY');A.caja(-1.0,1.0,.55,.66,.42,.435,'greca');A.caja(-1.0,1.0,.05,.10,.42,.435,'oro')
    for l in(-1,1):A.caja(min(l*.94,l*1.0),max(l*.94,l*1.0),0,.72,-.22,.36,'marmol','yY')
    A.caja(-.45,.45,.18,.48,.42,.432,ia)
    A.torno(0,-.66,[(.19,0),(.16,.06),(.05,.14),(.05,.32),(.17,.39),(.2,.41),(.2,.45),(0,.46)],'madera',18)
    # lo que hay encima: tablilla, rollos, tintero y candil
    B.caja(-.22,.22,.785,.805,-.2,.08,'papiro');B.caja(-.26,.26,.78,.788,-.23,.11,'madera')
    for i,(u,d,e) in enumerate(((-.62,.18,.3),(-.60,.27,.2),(-.61,.22,.25))):rollo(B,u,.815+(.062 if i==2 else 0),d,e)
    B.torno(.48,.02,[(.045,.78),(.05,.85),(.03,.87),(.03,.88),(0,.86)],'cera',12);B.tubo((.49,.86,.02),(.56,1.05,-.03),.006,'papiro',5)
    B.torno(.74,.22,[(.07,.78),(.02,.81),(.02,.98),(.085,1.02),(.09,1.05),(0,1.03)],'oro',14)
    # peana con el objeto de su trabajo
    u=lado*1.62;d=.12;A.torno(u,d,[(.27,0),(.27,.07),(.2,.12),(.19,.78),(.26,.84),(.26,.90),(0,.90)],'marmol',24)
    K=lambda a,b,e,f,i,j,m='marmol':B.caja(u+a,u+b,.90+e,.90+f,d+i,d+j,m)
    if obj=='gigante':
        K(-.16,.16,0,.05,-.16,.17);K(-.12,.12,.05,.22,-.15,-.02);K(-.13,.13,.05,.44,-.17,-.13)
        for l in(-1,1):
            a,b=sorted((l*.02,l*.10));K(a,b,.05,.21,.05,.12);K(a,b,.17,.235,-.05,.12);K(a,b,.05,.075,.08,.16);a,b=sorted((l*.105,l*.15));K(a,b,.23,.42,-.10,-.04);K(a,b,.225,.265,-.08,.10)
        K(-.105,.105,.21,.44,-.12,-.02);B.torno(u,d-.06,[(.035,1.33),(.035,1.37),(.062,1.41),(.064,1.47),(.04,1.52),(0,1.53)],'marmol',14)
    elif obj=='yelmo':
        B.torno(u,d,[(.10,.90),(.10,.93),(.05,.95),(.05,1.02)],'madera',14);B.torno(u,d,[(.135,1.02),(.125,1.10),(.125,1.2),(.115,1.27),(.07,1.33),(0,1.35)],'bronce',22)
        for i in range(12):
            a0=-.5+i*.23;a1=a0+.24;r0,r1=.13,.21;q=lambda r,a:(1.2+r*math.cos(a),r*math.sin(a));(ya,za),(yb,zb),(yc,zc),(yd,zd)=q(r0,-a0-.9+1.0),q(r0,-a1-.9+1.0),q(r1,-a1-.9+1.0),q(r1,-a0-.9+1.0)
            for x in(-.018,.018):B.cara([(u+x,ya,d+za),(u+x,yb,d+zb),(u+x,yc,d+zc),(u+x,yd,d+zd)],'rojo')
        K(-.014,.014,.16,.30,.10,.14,'bronce');K(-.075,-.03,.12,.21,.115,.13,'cera');K(.03,.075,.12,.21,.115,.13,'cera')
    elif obj=='isla':
        B.torno(u,d,[(.255,.90),(.255,.925),(0,.925)],'ia3',28);random.seed(8)
        for a,b,r,h in((-.02,-.02,.19,.16),(.05,-.06,.12,.30),(-.09,.05,.09,.20)):
            n=9;R=[[r*k_*random.uniform(.85,1.12) for _ in range(n)] for k_ in(1,.72,.38)];Y=[.92,.92+h*.45,.92+h]
            q=lambda i,j:(u+a+R[i][j%n]*math.cos(j%n/n*6.283),Y[i],d+b+R[i][j%n]*math.sin(j%n/n*6.283))
            for i in range(2):
                for j in range(n):B.cara([q(i,j+1),q(i,j),q(i+1,j),q(i+1,j+1)],'arena' if i==0 else 'barro')
            B.cara([q(2,j) for j in range(n)][::-1],'hoja')
        for i in range(-1,2):
            for j in(-1,1):B.torno(u+.05+i*.03,d-.06+j*.025,[(.008,1.22),(.008,1.30)],'marmol',8)
        B.caja(u+.05-.045,u+.05+.045,1.30,1.315,d-.06-.036,d-.06+.036,'marmol')
    else:   # el muñeco de entrenar, cayendo
        V_=lambda a,b,c_:(u+a,.90+b,d+c_)
        for a,b,r in(((0,.17,-.12),(0,.30,.03),.05),((0,.17,-.12),(.05,.27,-.02),.03),((.05,.27,-.02),(.05,.10,.10),.024),((0,.17,-.12),(-.06,.30,-.13),.03),((-.06,.30,-.13),(-.06,.42,-.03),.024),((0,.29,.02),(.11,.16,.06),.02),((.11,.16,.06),(.10,.02,.11),.017),((0,.29,.02),(-.12,.33,.10),.02),((-.12,.33,.10),(-.13,.20,.17),.017)):B.tubo(V_(*a),V_(*b),r,'madera',10)
        B.torno(u,d+.085,[(0,1.20),(.045,1.225),(.055,1.265),(.04,1.31),(0,1.325)],'madera',14);B.tubo(V_(0,0,-.12),V_(0,.15,-.12),.012,'bronce',8);B.torno(u,d,[(.19,.90),(.19,.92),(0,.92)],'arena',20)
    A.T=B.T=None
def escritorio(cx,cz,g,c_,k):
    c,s_=math.cos(g),math.sin(g);A.T=B.T=lambda u,y,d:(cx+c*u+s_*d,y,cz-s_*u+c*d)
    # tabla en la pared con marco, y el letrero encima
    w,h,cy,gr=.86,.484,1.86,.05
    for a0,a1,y0,y1 in((-w-gr,-w,-h-gr,h+gr),(w,w+gr,-h-gr,h+gr),(-w,w,h,h+gr),(-w,w,-h-gr,-h)):A.caja(a0,a1,cy+y0,cy+y1,0,.09,'oro')
    A.caja(-.96,.96,2.46,2.84,0,.12,'madera')
    A.caja(-1.0,1.0,.70,.76,.04,.82,'madera')
    for l in(-1,1):A.caja(min(l*.90,l*.96),max(l*.90,l*.96),0,.70,.1,.76,'marmol','yY')
    A.caja(-.90,.90,.12,.70,.1,.14,c_,'yY')
    # medio muro entre mesa y mesa, con una planta
    for l in((-1,1) if k==0 else (1,) if g<0 else (-1,)):
        A.caja(l*1.25-.09,l*1.25+.09,0,1.18,0,1.0,'muro','y');A.caja(l*1.25-.12,l*1.25+.12,1.18,1.25,0,1.04,'marmol')
    A.torno(0,1.38,[(.19,0),(.16,.06),(.05,.14),(.05,.32),(.17,.39),(.2,.41),(.2,.45),(0,.46)],'madera',18)
    # el cuaderno abierto, tintero, rollos y candil
    B.caja(.38,.80,.762,.772,.34,.66,c_);
    for l in(0,1):B.caja(.40+l*.195,.585+l*.195,.772,.784,.36,.64,'papiro')
    for l in(0,1):
        for i in range(6):B.caja(.425+l*.195,.555+l*.195-.03*(i%3),.7845,.7855,.40+i*.036,.407+i*.036,'cera')
    B.caja(-.20,.20,.762,.782,.38,.64,'papiro');B.torno(-.42,.3,[(.045,.76),(.05,.80),(.03,.83),(.03,.845),(0,.84)],'barro',12)
    for i,(u,d,e) in enumerate(((-.66,.30,.3),(-.65,.40,.2),(-.655,.35,.25))):rollo(B,u,.795+(.058 if i==2 else 0),d,e,.28)
    A.T=B.T=None
# ---------- las salas: mesas contra la pared, cada agente delante de su tabla, y al fondo el trabajo en grande ----------
def sala(SX,SB,MZ,cs,DP,HP,hs):
    SA,SH=Z0-.45,4.1   # estrecha a propósito: en un móvil de pie, las mesas se tienen que ver desde la puerta
    A.cara([(-SX,0,SA+.6),(SX,0,SA+.6),(SX,0,SB),(-SX,0,SB)],'suelo');A.caja(-.8,.8,0,.008,SB+.5,Z0+.3,cs,'y')
    for l in(-1,1):A.caja(min(l*.8,l*.9),max(l*.8,l*.9),0,.012,SB+.5,Z0+.3,'oro','y')
    TR=[(0,.95,'rojo'),(.95,3.1,'muro'),(3.1,3.35,'greca'),(3.35,SH,'muro')]
    pano(SB,1,-SX,SX,TR)
    for a,b in((-SX,-DP),(DP,SX)):pano(SA,-1,a,b,TR)
    pano(SA,-1,-DP,DP,[(HP,3.1,'muro'),(3.1,3.35,'greca'),(3.35,SH,'muro')])
    for l in(-1,1):
        for y0,y1,m in TR:
            q=[(l*SX,y0,SA),(l*SX,y0,SB),(l*SX,y1,SB),(l*SX,y1,SA)];A.cara(q if l>0 else q[::-1],m)
        A.caja(min(l*SX,l*(SX-.06)),max(l*SX,l*(SX-.06)),.93,1.0,SB,SA,'marmol');A.caja(min(l*SX,l*(SX-.09)),max(l*SX,l*(SX-.09)),0,.15,SB,SA,'marmol','y')
    za,zb=SB+1.7,-9.6
    for x0,x1,z0,z1 in((-SX,-hs,SB,SA),(hs,SX,SB,SA),(-hs,hs,SB,za),(-hs,hs,zb,SA)):A.cara([(x0,SH,z0),(x1,SH,z0),(x1,SH,z1),(x0,SH,z1)],'techo');A.cara([(x0,SH+.35,z1),(x1,SH+.35,z1),(x1,SH+.35,z0),(x0,SH+.35,z0)],'teja')
    for x0,x1,z0,z1 in((-hs-.14,-hs+.03,za-.14,zb+.14),(hs-.03,hs+.14,za-.14,zb+.14),(-hs,hs,za-.14,za+.03),(-hs,hs,zb-.03,zb+.14)):A.caja(x0,x1,SH-.28,SH+.37,z0,z1,'marmol')
    for i in range(int((SA-SB-.6)/1.2)+1):
        z=SB+.5+i*1.2
        for l in(-1,1):A.caja(min(l*hs,l*SX),max(l*hs,l*SX),SH-.18,SH,z-.07,z+.07,'madera','YxX')
    for i,z in enumerate(MZ):escritorio(-SX,z,math.pi/2,cs,i);escritorio(SX,z,-math.pi/2,cs,i)
    # el trabajo, al fondo: una pantalla grande entre dos columnas
    w,h,cy,gr=1.62,.911,1.98,.08
    for a0,a1,y0,y1 in((-w-gr,-w,-h-gr,h+gr),(w,w+gr,-h-gr,h+gr),(-w,w,h,h+gr),(-w,w,-h-gr,-h)):A.caja(a0,a1,cy+y0,cy+y1,SB,SB+.12,'oro')
    A.caja(-1.75,1.75,3.12,3.5,SB,SB+.14,'madera')
    for l in(-1,1):
        u=l*2.15;A.caja(u-.2,u+.2,0,.12,SB+.05,SB+.45,'marmol','y');A.torno(u,SB+.25,[(.16,.12),(.17,.18),(.14,.24)],'marmol',20);A.torno(u,SB+.25,[(.14,.24),(.135,1.4),(.11,3.4)],'marmol',24,.07);A.torno(u,SB+.25,[(.11,3.4),(.18,3.54),(.18,3.58)],'marmol',20);A.caja(u-.2,u+.2,3.58,SH,SB+.05,SB+.45,'marmol')
        maceta(l*2.68,SB+.62,.8);maceta(l*2.55,SA-.45,.75)
        flor((l*hs,SH-.12,-11.6),300,.08,.08,1.2,.6);flor((l*hs,SH-.12,SB+3.9),300,.08,.08,1.2,.6)
MC=(-10.1,-12.6,-15.1,-17.6);MI=(-10.1,-12.6,-18.4,-20.9);RI=3.75;FI=-23.4;TI=-15.5   # la isla: más ancha, con la mesa de la maqueta entre la segunda fila y la tercera
sala(3.0,-20.1,MC,'ia1',DP,HP,.95)
A.G=B.G=gira(X,PZ[ISLA],1);sala(RI,FI,MI,'ia4',DL,HL,1.35)
A.caja(-1.12,1.12,0,.10,TI-1.12,TI+1.12,'marmol','y');A.caja(-1.0,1.0,.10,.70,TI-1.0,TI+1.0,'madera','yY')
for u0,u1,d0,d1 in((-1.1,1.1,-1.1,-1.02),(-1.1,1.1,1.02,1.1),(-1.1,-1.02,-1.02,1.02),(1.02,1.1,-1.02,1.02)):A.caja(u0,u1,.70,.86,TI+d0,TI+d1,'oro')
A.caja(-1.02,1.02,.70,.72,TI-1.02,TI+1.02,'ia3','xXyzZ')
for l in(-1,1):
    for m in(-1,1):B.torno(l*1.06,TI+m*1.06,[(.05,.86),(.07,.9),(.03,.95),(0,1.0)],'oro',12)
A.G=B.G=None
# la sala de la lucha, al oeste (espejo de la de la isla), con círculo de arena, escudo y espada en su soporte
A.G=B.G=gira(-X,PZ[ISLA],-1);sala(RI,FI,MI,'ia1',DL,HL,1.35)
A.torno(0,TI,[(1.16,0),(1.15,.14),(1.03,.14),(1.03,.10),(0,.10)],'marmol',44)
A.torno(0,TI,[(1.06,.14),(1.06,.155),(1.02,.155),(1.02,.14)],'oro',44)
A.torno(0,TI,[(1.03,.10),(1.03,.115),(0,.115)],'arena',44)
# soporte central con escudo redondo y espada
B.torno(0,TI,[(.32,.11),(.28,.20),(0,.20)],'marmol',20)
B.caja(-.26,.26,.20,.26,TI-.14,TI+.14,'madera');B.caja(-.06,.06,.26,1.19,TI-.05,TI+.05,'madera');B.caja(-.26,.26,.87,.94,TI-.05,TI+.05,'madera')
for l in(-1,1):B.caja(l*.24-.03,l*.24+.03,.87,1.01,TI-.04,TI+.04,'bronce')
# escudo (aspis)
for i in range(28):
    a0,a1=i/28*6.2832,(i+1)/28*6.2832;r=.41;cx_,cy_,cz_=-.09,.73,TI+.11
    p0=(cx_+r*math.cos(a0),cy_+r*math.sin(a0),cz_);p1=(cx_+r*math.cos(a1),cy_+r*math.sin(a1),cz_);pc=(cx_,cy_,cz_+.09)
    B.cara([p0,p1,pc],'bronce',smooth=True);B.cara([p1,p0,(cx_,cy_,cz_-.02)],'madera')
B.torno(-.09,TI+.14,[(.09,.72),(.09,.74),(0,.74)],'oro',14)
# espada (xiphos) junto al escudo
B.caja(.23,.29,.33,1.01,TI+.01,TI+.03,'marmol');B.caja(.18,.34,1.01,1.04,TI,TI+.04,'bronce');B.tubo((.26,1.04,TI+.02),(.26,1.19,TI+.02),.019,'madera',10);B.torno(.26,TI+.02,[(0,1.19),(.032,1.22),(0,1.25)],'oro',12)
A.G=B.G=None
PF=((-4.3,15.2,.42),(4.3,15.2,-.42));puesto(*PF[0],'ia2','yelmo',-1);puesto(*PF[1],'ia3','gigante',1)
oa,ob=A.hace(),B.hace();print('caras',len(oa.data.polygons),len(ob.data.polygons),flush=True)
resto=open(AQ+'/../../biblioteca/horno/sala3d.py').read()
# luz: el sol entra por el hueco y por un costado; lámparas cálidas delante de cada templete
def area(nom,p,dirc,a,b,en,col=(1,.84,.62)):
    l=bpy.data.lights.new(nom,'AREA');l.shape='RECTANGLE';l.size=a;l.size_y=b;l.energy=en;l.color=col;o=bpy.data.objects.new(nom,l);o.location=P(*p);o.rotation_euler=Vector(P(*dirc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
for l in(-1,1):
    for z in PZ:area('puerta',(l*(X-1.5),4.3,z),(l*.8,-1.0,0),1.4,.4,40)
area('portico',(0,4.4,Z1+2),(0,-1,-.6),8,.5,60)
area('fondo',(0,4.2,-6.6),(0,-.6,-1),6,.4,60)
def luces(SX,SB,MZ,G=lambda x,y,z:(x,y,z)):
    o=G(0,0,0);D_=lambda a,b,c:tuple(p-q for p,q in zip(G(a,b,c),o));SH=4.1
    for l in(-1,1):
        for z in MZ:area('puesto',G(l*(SX-1.5),SH-.35,z),D_(l*.55,-1.0,0),1.6,.4,42)
    area('sala',G(0,SH-.3,SB+1.7),D_(0,-.75,-1),3.4,.4,60)
luces(3.0,-20.1,MC);luces(RI,FI,MI,gira(X,PZ[ISLA],1));area('maqueta',gira(X,PZ[ISLA],1)(0,3.9,TI),(0,-1,0),1.6,1.6,70)
luces(RI,FI,MI,gira(-X,PZ[ISLA],-1));area('arena',gira(-X,PZ[ISLA],-1)(0,3.9,TI),(0,-1,0),1.6,1.6,70)
exec('\n'.join(l for l in resto[resto.index('# luces\n'):].split('\n') if not l.startswith(("for l in(-1,1):","    a=bpy.data.lights.new('pared'","a=bpy.data.lights.new('fondo'"))))
exec(open(AQ+'/fachada.py').read())
