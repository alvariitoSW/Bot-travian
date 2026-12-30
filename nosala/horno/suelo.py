# Hornea cinco losas que se repiten sin costura: tierra pisada, hierba tumbada, corteza de baniano, roca arenisca y arena. Todo calculado aquí: no viene de ninguna foto.
# python3 horno/suelo.py datos   →  tie_n.webp, yer_n.webp, cor_n.webp, roc_n.webp, arn_n.webp   (rojo y verde: inclinación; azul: luz del color, con lo hondo más oscuro)
import sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as gf, map_coordinates
OUT=sys.argv[1];N=1024;R=np.random.default_rng(325)
g=lambda a,s:gf(a,s,mode='wrap')
def ruido(b=2.,lo=1,hi=400,ax=1.,ay=1.,n=N):
    f=np.fft.fftfreq(n)*n;X,Y=np.meshgrid(f*ax,f*ay);k=np.hypot(X,Y);k[0,0]=1;A=np.where((k>=lo)&(k<=hi),k**(-b/2),0)
    z=np.fft.ifft2(np.fft.fft2(R.standard_normal((n,n)))*A).real;z-=z.mean();return z/z.std()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def guarda(nom,H,L,esc,hondo=(3,.0),q=80):
    # esc = metros por punto; H en metros
    gx=(np.roll(H,-1,1)-np.roll(H,1,1))/(2*esc);gy=(np.roll(H,-1,0)-np.roll(H,1,0))/(2*esc);l=1/np.sqrt(1+gx*gx+gy*gy)
    o=np.stack([.5+.5*gx*l,.5+.5*gy*l,np.clip(L,0,1)],-1);Image.fromarray((o*255+.5).astype('u1')).save(f'{OUT}/{nom}.webp',quality=q,method=6);return o
# ---- la tierra del camino: 2 m de lado ----
def tierra():
    e=2/N;y,x=np.mgrid[0:N,0:N].astype(float)
    base=ruido(3.2,1,40)*.0065+ruido(2.2,20,300)*.0011+ruido(.6,150,500)*.00028
    H=base.copy();tono=.50+.055*ruido(2.6,1,60)+.03*ruido(1.2,60,400);W1,W2=ruido(2.4,6,90),ruido(2.4,6,90)
    # barro seco: grietas finas, solo a trozos
    P=R.random((230,2))*N;d1=np.full((N,N),1e9);d2=d1.copy();xx=x+W1*5;yy=y+W2*5
    for px,py in P:
        dx=(xx-px+N/2)%N-N/2;dy=(yy-py+N/2)%N-N/2;d=np.hypot(dx,dy);d2=np.where(d<d1,d1,np.minimum(d2,d));d1=np.minimum(d1,d)
    gr=ss(3.2,.4,d2-d1)*ss(.2,1.0,ruido(3,1,8));H-=gr*.0035;tono-=gr*.16
    def canto(cx,cy,r,al,hu,to):
        a=R.random()*np.pi;m=int(r*2.1)+4;j=np.arange(-m,m+1);X,Y=np.meshgrid(j,j);u=(X*np.cos(a)+Y*np.sin(a))/r;v=(-X*np.sin(a)+Y*np.cos(a))/(r*al)
        th=np.arctan2(v,u);f=R.random(5)*6.28;q=np.hypot(u,v)*(1+.10*np.sin(2*th+f[0])+.08*np.sin(3*th+f[1])+.05*np.sin(5*th+f[2]))
        h=np.sqrt(np.clip(1-q**2.6,0,1));ix=(int(cx)+j)%N;iy=(int(cy)+j)%N;S=np.ix_(iy,ix);z=base[int(cy)%N,int(cx)%N]-r*e*hu+h*r*e*(.62+.2*R.random())+W1[S]*.0002;m_=(z>H[S])&(q<1)
        # la tierra se arrima al pie de cada piedra
        H[S]=np.where(m_,z,H[S]+.0010*np.exp(-((q-1)/.35)**2)*(q>1));tono[S]=np.where(m_,to+.05*W2[S]+.10*(h-.6),tono[S]-.10*np.exp(-((q-1)/.16)**2)*(q>1))
    dens=ruido(3,1,7)
    for n,r0,r1 in((2600,1.2,3.4),(420,3.4,7),(74,7,14),(9,15,24)):
        k=0
        while k<n:
            cx,cy=R.random(2)*N
            if dens[int(cy),int(cx)]+R.standard_normal()*.7<.1:continue
            canto(cx,cy,r0+(r1-r0)*R.random()**1.6,.6+.35*R.random(),.25+.3*R.random(),.34+.46*R.random());k+=1
    # pajitas
    im=Image.new('L',(N*2,N*2));d=ImageDraw.Draw(im)
    for _ in range(300):
        a,l=R.random()*6.28,R.uniform(14,70);cx,cy=R.random(2)*N*2;b=a+R.normal()*.3
        for ox in(-2*N,0,2*N):
            for oy in(-2*N,0,2*N):d.line([(cx+ox,cy+oy),(cx+ox+np.cos(a)*l,cy+oy+np.sin(a)*l),(cx+ox+np.cos(a)*l+np.cos(b)*l,cy+oy+np.sin(a)*l+np.sin(b)*l)],fill=int(R.uniform(110,255)),width=3)
    p=np.asarray(im.resize((N,N),Image.LANCZOS))/255.;H+=g(p,.6)*.0016;tono+=p*.20
    ao=np.clip((g(H,7)-H)/.004,-.6,1)*.20+np.clip((g(H,2)-H)/.0012,-.5,1)*.10
    return guarda('tie_n',H,tono-ao,e)
# ---- la hierba corta y tumbada: 1,3 m de lado ----
def hierba():
    S=2;M=N*S;e=1.3/M;A=Image.new('RGB',(M,M),(128,128,30));d=ImageDraw.Draw(A);Z=Image.new('L',(M,M),0);dz=ImageDraw.Draw(Z);vi=.6;dirn=ruido(3.2,1,5)
    n=15000
    for i in range(n):
        k=i/n;cx,cy=R.random(2)*M;a=dirn[int(cy)//S,int(cx)//S]*.9+R.normal()*.75+vi;L=R.uniform(45,150)*(.7+.5*k)*S/2;w=R.uniform(2.0,4.4)*S/2;cu=R.normal()*.9;to=(.16+.50*k**1.3)*R.uniform(.72,1.28);seca=R.random()<.10
        P=[];x,y=cx,cy;m=7
        for j in range(m+1):
            u=j/m;b=a+cu*u*u;P.append((x,y,b,w*(1-u**2.2)*min(1,.45+u*2.2)));x+=np.cos(b)*L/m;y+=np.sin(b)*L/m
        X=[p[0]for p in P];Y=[p[1]for p in P];ox_=[0]+([M]if min(X)<8 else[])+([-M]if max(X)>M-8 else[]);oy_=[0]+([M]if min(Y)<8 else[])+([-M]if max(Y)>M-8 else[])
        for j in range(m):
            (x0,y0,b0,w0),(x1,y1,b1,w1)=P[j],P[j+1];u=(j+.5)/m;lz=to*(.45+.75*u)*(1.45 if seca else 1)
            for l in(-1,1):# cada mitad de la hoja mira a un lado: queda un nervio en medio
                nx,ny=-np.sin(b0)*l,np.cos(b0)*l;t=.55;gx,gy=-nx*t+np.cos(b0)*(.35-.7*u),-ny*t+np.sin(b0)*(.35-.7*u);c=(int(128+110*np.clip(gx,-1,1)),int(128+110*np.clip(gy,-1,1)),int(255*np.clip(lz*(1.06 if l>0 else .92),0,1)))
                for ox in ox_:
                    for oy in oy_:d.polygon([(x0+ox,y0+oy),(x1+ox,y1+oy),(x1+ox-np.sin(b1)*l*w1,y1+oy+np.cos(b1)*l*w1),(x0+ox-np.sin(b0)*l*w0,y0+oy+np.cos(b0)*l*w0)],fill=c)
    a=np.asarray(A.resize((N,N),Image.LANCZOS)).astype(float);a[...,2]=np.clip(a[...,2]*(1+.10*ruido(2.6,1,20)),0,255);Image.fromarray(a.astype('u1')).save(f'{OUT}/yer_n.webp',quality=78,method=6);return a/255
# ---- corteza de baniano: 1,2 m de vuelta por 2,4 de largo ----
def corteza():
    e=1.2/N;y,x=np.mgrid[0:N,0:N].astype(float);w=ruido(3,1,10)*26
    s=lambda b,lo,hi,ax,ay:map_coordinates(ruido(b,lo,hi,ax,ay),[y,(x+w)%N],order=1,mode='wrap')
    c1=s(2.6,2,120,1,5.5);c2=s(2.0,8,300,1,4.);rid=1-np.abs(c1)*.9;rid=np.clip(rid,-1,1);hu=ss(.35,-.35,c2)          # costillas y surcos a lo largo
    ar=ruido(1.6,30,400,5.,1);ar=map_coordinates(ar,[(y+c1*7)%N,x],order=1,mode='wrap')                     # arruguitas de través
    H=c1*.0052+g(np.abs(c2),1)*-.0030+ar*.00042*ss(-.8,.6,ruido(3,1,8))+ruido(.8,120,500)*.00016
    len_=np.zeros((N,N))
    for _ in range(900):# lentejuelas: los puntos claros por donde respira
        cx,cy=R.random(2)*N;a,b=R.uniform(2.5,7),R.uniform(1.1,2.2);j=np.arange(-9,10);X,Y=np.meshgrid(j,j);q=np.hypot(X/a,Y/b);S_=np.ix_((int(cy)+j)%N,(int(cx)+j)%N);len_[S_]=np.maximum(len_[S_],ss(1,.3,q)*R.uniform(.4,1))
    H+=len_*.0011;li=ss(.75,1.25,ruido(2.4,2,90))*ss(-.6,.3,c1)
    L=.46+.10*c1*.6-.20*ss(.0,.0045,g(H,5)-H)-.12*ss(.0,.0012,g(H,1.6)-H)+len_*.10+.05*ruido(2,3,200)+li*.30
    return guarda('cor_n',H,L,e)
# ---- arenisca: 2,6 m de lado, las capas tumbadas ----
def roca():
    e=2.6/N;y,x=np.mgrid[0:N,0:N].astype(float);W1,W2=ruido(2.6,2,60),ruido(2.6,2,60)
    def bloques(n,ax,am,inc):# trozos partidos: cada uno a su altura y con su inclinación; más anchos que altos
        P=R.random((n,2))*N;h=R.random(n);ti=(R.random((n,2))-.5)*inc;xx=x+W1*am;yy=y+W2*am;d1=np.full((N,N),1e9);d2=d1.copy();H=np.zeros((N,N))
        for i,(px,py) in enumerate(P):
            dx=(xx-px+N/2)%N-N/2;dy=(yy-py+N/2)%N-N/2;d=np.hypot(dx*ax,dy);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));H=np.where(m,h[i]+ti[i,0]*dx/60+ti[i,1]*dy/60,H);d1=np.minimum(d1,d)
        return H,ss(3.0,.3,d2-d1)
    A,ga=bloques(70,.42,9,.55);B,gb=bloques(420,.5,5,.7);B2=ss(-.3,.9,ruido(2.8,1,9))
    cap=ruido(2.0,2,150,7,1);cap=map_coordinates(cap,[(y+W2*4+A*22)%N,x],order=1,mode='wrap')     # láminas finas, cortadas en cada bloque
    grano=ruido(.5,120,500);H=A*.030+B*B2*.011+cap*.0016+ruido(2.8,2,60)*.004+grano*.00030;gr=np.maximum(ga,gb*B2*.7)
    H=g(H,1.1)+grano*.00016-gr*.0075
    po=ruido(1.4,20,120);po=ss(1.6,2.4,po);H-=po*.004                                             # picaduras de sal
    L=.52+.05*cap+.10*(A-.5)+.06*(B-.5)*B2+.035*ruido(2.4,1,90)-gr*.24-po*.14-np.clip((g(H,9)-H)/.012,-.7,1)*.20-np.clip((g(H,2.2)-H)/.0022,-.6,1)*.08
    return guarda('roc_n',H,L,e)
# ---- arena: 0,6 m de lado, grano a grano ----
def arena():
    n=512;e=.6/n;w=lambda s:(lambda z:z/z.std())(gf(R.standard_normal((n,n)),s,mode='wrap'));H=w(.7)*.00022+w(1.5)*.00030+w(5)*.0007+ruido(2.6,1,40,n=n)*.0010
    L=.50+.085*w(.55)+.05*w(1.6)+.03*ruido(2.2,1,60,n=n);cl=w(.75);L=L+ss(2.3,3.1,cl)*.42-ss(2.2,3.0,-cl)*.34                 # algún grano muy claro o muy oscuro
    return guarda('arn_n',H,L,e,q=84)
QUE=sys.argv[3:]
for f in(tierra,hierba,corteza,roca,arena):
    if QUE and f.__name__ not in QUE:continue
    o=f();b=o[...,2];z=np.sqrt(np.clip(1-(o[...,0]*2-1)**2-(o[...,1]*2-1)**2,0,1));l=np.clip((o[...,0]*2-1)*-.55+(o[...,1]*2-1)*-.45+z*.7,0,1);print(f.__name__,b.mean().round(3),b.std().round(3),(o[...,0]*2-1).std().round(3));Image.fromarray((np.clip(b*l*1.5,0,1)*255).astype('u1')).save(f'{OUT}/../../_ver_{f.__name__}.png')if len(sys.argv)>2 else None
