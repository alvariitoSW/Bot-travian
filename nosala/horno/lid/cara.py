# La cara de cerca, desenrollada en un cilindro: python3 nosala/horno/lid/cara.py  → datos/lid-cara_c.webp y lid-cara_n.webp (las usa lid-cara.js)
# _c: color de la piel, ya sin la barba pintada (de la foto de lid-piel, CC0), con sus zonas, venillas, pecas y cortes; el alfa, los pelos cortos de la barba, uno a uno.
# _n: relieve (r,g: la pendiente), b: lo mojado que está, a: barro seco salpicado.
# u: de −1,4 a 1,4 radianes alrededor del cuello (0, la nariz); v: de 1,440 a 1,660 m de alto, en reposo. Un punto, 0,27 mm.
import json,os,math,numpy as np
from PIL import Image,ImageDraw
Q=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../datos/')
W,H,AN,Y0,Y1=1024,832,1.4,1.440,1.660;MM=.1*2*AN/W*1000
R=np.random.default_rng(325)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);an=((xx+.5)/W*2-1)*AN;alt=Y1-(yy+.5)/H*(Y1-Y0)
X=(an-.025)*100;Y=(alt-1.57)*1000   # milímetros desde el entrecejo de los ojos; +x, su izquierda
px=lambda x:((x/100+.025)/AN+1)*.5*W
py=lambda y:(Y1-(y/1000+1.57))/(Y1-Y0)*H
lin=lambda s:np.where(s<.04045,s/12.92,((s+.055)/1.055)**2.4);srg=lambda l:np.where(l<.0031308,l*12.92,1.055*np.clip(l,0,None)**(1/2.4)-.055)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bor(a,s):
    if s<.3:return a
    k=np.arange(-int(s*3)-1,int(s*3)+2);k=np.exp(-k*k/(2*s*s));k/=k.sum();n=len(k)//2
    f=lambda v:np.convolve(np.pad(v,n,'reflect' if n<len(v) else 'edge'),k,'valid')
    return np.apply_along_axis(f,0,np.apply_along_axis(f,1,a)).astype(np.float32)
def rui(mm,s=0):  # ruido suave de ese tamaño, de −1 a 1 más o menos
    a=bor(R.standard_normal((H,W)).astype(np.float32),mm/MM/2.2);return a/(a.std()*2)
G=lambda x,y,a,b,g=0:(lambda u,v:np.exp(-(u/a)**2-(v/b)**2))((X-x)*math.cos(g)+(Y-y)*math.sin(g),(Y-y)*math.cos(g)-(X-x)*math.sin(g))
def foto():  # la foto de la piel, pasada al cilindro
    d=json.load(open(Q+'lid-piel.json'));g=d['g']['piel'];b=open(Q+'lid-piel.bin','rb').read();n=g['n'];P=np.frombuffer(b,np.uint16,n*4,g['p']).reshape(n,4)[:,:3]*np.array(g['e'])+np.array(g['mi']);U=np.frombuffer(b,np.uint16,n*2,g['u']).reshape(n,2)*g['us']+g['u0'];I=np.frombuffer(b,np.uint16,g['t']*3,g['i']);T=np.asarray(Image.open(Q+'lid-piel_c.webp').convert('RGB')).astype(np.float32)/255
    a=np.arctan2(P[:,0]-.0265,P[:,2]+.01);x=(a/AN+1)*.5*W-.5;y=(Y1-P[:,1])/(Y1-Y0)*H-.5;z=np.hypot(P[:,0]-.0265,P[:,2]+.01);o=np.zeros((H,W,3),np.float32);zb=np.full((H,W),-9.)
    for k,s,c in d['grupos']:
        if k!='cara':continue
        for i in range(s,s+c,3):
            t=I[i:i+3];X_,Y_=x[t],y[t]
            if np.ptp(X_)>200:continue
            x0,x1,y0,y1=int(max(0,X_.min())),int(min(W-1,X_.max()+1)),int(max(0,Y_.min())),int(min(H-1,Y_.max()+1));de=(Y_[1]-Y_[2])*(X_[0]-X_[2])+(X_[2]-X_[1])*(Y_[0]-Y_[2])
            if x1<x0 or y1<y0 or abs(de)<1e-6:continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));l0=((Y_[1]-Y_[2])*(gx-X_[2])+(X_[2]-X_[1])*(gy-Y_[2]))/de;l1=((Y_[2]-Y_[0])*(gx-X_[2])+(X_[0]-X_[2])*(gy-Y_[2]))/de;l2=1-l0-l1;m=(l0>-.02)&(l1>-.02)&(l2>-.02);zz=l0*z[t[0]]+l1*z[t[1]]+l2*z[t[2]];m&=zz>zb[gy,gx]
            uv=(l0[...,None]*U[t[0]]+l1[...,None]*U[t[1]]+l2[...,None]*U[t[2]])*2048-.5;a_=np.clip(uv.astype(int),0,2046);f=np.clip(uv-a_,0,1);u,v=a_[...,0],a_[...,1];fx,fy=f[...,:1],f[...,1:]
            o[gy[m],gx[m]]=((T[v,u]*(1-fx)+T[v,u+1]*fx)*(1-fy)+(T[v+1,u]*(1-fx)+T[v+1,u+1]*fx)*fy)[m];zb[gy[m],gx[m]]=zz[m]
    return o,zb>0
C,hay=foto();C=lin(C)
# ---------- la barba, dónde nace ----------
aX=np.abs(X);n6,n2=rui(7),rui(2.4)
linea=np.interp(aX,[0,10,17,24,34,48,62,78,95,115,140],[-51,-51,-53,-47,-39,-34,-27,-14,8,16,16])   # hasta dónde sube, por el pómulo y la patilla
bajoN=ss(-52,-56,Y+.5*n2)*ss(27,23,aX)                                                              # el bigote empieza bajo la nariz
D=ss(5,-9,Y-linea+3.2*n6+1.6*n2);D=np.where(aX<24,np.maximum(np.where(Y<-52,bajoN,0),0)*np.where(aX>17,1,1),D);D=bor(D.astype(np.float32),3)
labio=np.exp(-(np.maximum(0,(np.abs(X)/27)**2+((Y+70)/8.6)**2-1)*1.6)**2);boca=((X/28)**2+((Y+70)/9.2)**2<1).astype(np.float32);boca=bor(boca,2.5)
surco=G(0,-57.5,3.2,5)                                                                                # el canal bajo la nariz, casi pelado
mosca=G(-12,-84,5,6)+G(12,-84,5,6)                                                                    # a los lados de la mosca clarea
D=D*(1-boca)*(1-.75*surco)*(1-.45*np.clip(mosca,0,1))*ss(-128,-118,Y)
D*=np.clip(1-.30*(rui(9)>.75),0,1)
# ---------- el color ----------
pelo_=((C.sum(2)<.13)&((Y>22)|(aX>58)))|(~hay)
bu=ss(.02,.16,D)                                                                                      # donde había barba pintada
we=((~pelo_)&(D<.02)&(boca<.05)&(aX<72)&(Y>-34)).astype(np.float32);we*=1-np.clip(G(-31,1,20,12)+G(31,1,20,12)+G(0,-30,14,24),0,1)
s=30;b0=bor(we,s)+1e-4;camp=np.dstack([bor(C[...,i]*we,s)/b0 for i in range(3)]);lej=ss(.002,.03,b0)[...,None];med=(C*we[...,None]).sum((0,1))/we.sum();camp=camp*lej+med*(1-lej)
piel=np.where(pelo_[...,None],camp,C);de=bor(np.where(pelo_,1.,0.).astype(np.float32),5);k=np.clip(np.maximum(bu,de),0,1)[...,None];K=piel*(1-k)+camp*k
lu=K@np.array([.3,.59,.11],np.float32);K=K*.93+lu[...,None]*.07                                       # la foto venía encarnada
K*=np.array([1.14,1.13,1.04],np.float32)
def tine(m,c):  # multiplica por c donde m
    global K;K=K*(1+(np.array(c,np.float32)-1)*np.clip(m,0,1)[...,None])
mo=rui(9);m3=rui(3.2);m1=rui(1.1)
tine(np.clip(ss(8,34,Y)*ss(95,55,aX)*(.8+.25*mo),0,1),[.86,.77,.66])                                   # la frente, tostada
for l in(-1,1):
    tine(G(l*47,-17,24,13,l*.35)*(.85+.3*mo),[.93,.82,.72])                                            # los pómulos
    tine(G(l*42,-24,17,13)*(.8+.4*m3),[.98,.89,.86])
    tine(G(l*30,-9.5,17,5.5,-l*.10)*.8,[.78,.66,.70]);tine(G(l*17,-7,8,7)*.55,[.80,.66,.70])          # ojeras: moradas, más hacia la nariz
    tine(G(l*31,8,17,5)*.8,[.84,.72,.70])                                                              # el párpado de arriba
    tine(G(l*13,-42,7,8)*.9,[.98,.77,.71])                                                             # aletas de la nariz
    tine(G(l*86,-8,20,34)*.5,[.88,.88,.95])
tine(G(0,-36,11,13)*(.85+.4*m3),[1.0,.80,.74]);tine(G(0,-12,7,20)*.7,[.94,.82,.74])                    # nariz: la punta, roja; el lomo, quemado
tine(D*.45,[.90,.93,.96]);tine(ss(-95,-120,Y),[.80,.82,.88])                                           # bajo la barba no da el sol
# los labios: secos, casi del color de la piel
la=bor((((X/25.5)**2+((Y+70)/np.where(Y>-70,6.8,8.0))**2)<1).astype(np.float32),2.0);lab=np.array([.240,.112,.090],np.float32)*(1+.10*m3+.12*rui(.8))[...,None];K=K*(1-.72*la[...,None])+lab*.72*la[...,None]
tine(np.exp(-((Y+70-.10*np.sin(X*.5))/1.1)**2)*ss(27,22,aX),[.42,.30,.30])
K*=(1+.055*mo+.055*m3+.045*m1)[...,None];K*=1+np.dstack([.035*mo,-.045*rui(5),-.05*rui(5)])
def lunar(n,zona,r0,r1,c,f):
    global K;k=0
    while k<n:
        x,y=R.uniform(-85,85),R.uniform(-60,72)
        if R.random()>zona(x,y):continue
        k+=1;r=r0+(r1-r0)*R.random()**3;a,b=int(px(x)),int(py(y));q=int(r/MM*2.5)+2;s_=(slice(max(0,b-q),b+q),slice(max(0,a-q),a+q))
        if K[s_].size==0:continue
        e=1+.5*R.random();t=R.uniform(0,3.1);u=(X[s_]-x)*math.cos(t)+(Y[s_]-y)*math.sin(t);v=(Y[s_]-y)*math.cos(t)-(X[s_]-x)*math.sin(t);m=ss(1.25,.55,np.sqrt((u/e)**2+v*v)/r)*f*R.uniform(.5,1);K[s_]=K[s_]*(1+(np.array(c)-1)*m[...,None])
sol=lambda x,y:.12+.9*math.exp(-((abs(x)-34)/22)**2-((y+18)/13)**2)+.6*math.exp(-(x/12)**2-((y+22)/20)**2)+.35*(y>16)
lunar(420,sol,.25,1.0,[.70,.56,.46],.75);lunar(60,sol,.6,2.2,[.72,.58,.48],.6);lunar(26,lambda x,y:.5,.35,.9,[.42,.30,.26],.9);lunar(90,sol,.4,1.3,[1.02,.70,.66],.8)
# ---------- trazos: arrugas, venas, cortes ----------
def traza(P,n=90):
    P=np.array(P,float);t=np.linspace(0,len(P)-1,n);i=np.minimum(t.astype(int),len(P)-2);f=(t-i)[:,None];a=P[np.maximum(i-1,0)];b=P[i];c=P[i+1];d=P[np.minimum(i+2,len(P)-1)]
    return .5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def surca(M,P,an_,fu,cab=.18,tie=.12):  # deja en M lo más hondo; P en mm, an_ ancho en mm
    q=traza(P,int(60+len(P)*50));n=len(q);t=np.linspace(0,1,n);w=an_*(.45+.55*np.minimum(1,np.minimum(t,1-t)/cab));g=fu*np.minimum(1,np.minimum(t,1-t)/cab)*(1+tie*np.sin(t*37+q[0][0]))
    x0,x1=int(max(0,px(q[:,0].min()-an_*3))),int(min(W,px(q[:,0].max()+an_*3)+1));y0,y1=int(max(0,py(q[:,1].max()+an_*3))),int(min(H,py(q[:,1].min()-an_*3)+1))
    if x1<=x0 or y1<=y0:return
    s_=(slice(y0,y1),slice(x0,x1));o=M[s_];gx,gy=X[s_],Y[s_]
    for i in range(0,n):o[:]=np.maximum(o,g[i]*np.exp(-((gx-q[i,0])**2+(gy-q[i,1])**2)/(w[i]*w[i])))
fina=np.zeros((H,W),np.float32);honda=np.zeros((H,W),np.float32)
for y,x0,x1,f,a in((24,-46,30,.8,1.1),(31,-52,8,1.,1.2),(32.5,14,50,.9,1.2),(39,-40,46,.85,1.2),(46.5,-30,22,.6,1.1),(20,12,38,.5,.9)):
    P=[(x,y+3.0*math.cos(x/21)-1.5+R.normal(0,.45)) for x in np.linspace(x0,x1,8)];surca(honda,P,a,f)
for k in range(26):  # y entre ellas, otras muchas de nada
    x=R.uniform(-50,46);y=R.uniform(15,54);l=R.uniform(7,20);surca(fina,[(x+l*t,y+3*math.cos((x+l*t)/21)+R.normal(0,.3)) for t in(0,.33,.66,1)],.45,R.uniform(.25,.7))
surca(honda,[(-5.5,12),(-4.6,18),(-5.4,25),(-6.6,30)],1.3,1.1);surca(honda,[(5.2,13),(4.4,19),(5.4,24)],1.2,.75);surca(fina,[(-1,15),(-.4,21),(-1,27)],.7,.5)      # el entrecejo
surca(honda,[(-7,3),(0,4.4),(7,3)],1.1,.55);surca(fina,[(-6,6.5),(0,7.6),(6,6.5)],.7,.5)
for l in(-1,1):
    e=(1.0,.8)[l>0]
    for g,lo,f in((.42,15,.8),(.12,19,1),(-.16,17,.9),(-.45,13,.7),(-.72,10,.5)):                       # patas de gallo
        x0,y0=l*52.5,1+g*4;surca(fina,[(x0+l*lo*t*math.cos(g),y0+lo*t*math.sin(g)-1.8*t*t*(1 if g<0 else -.4)+R.normal(0,.55)) for t in(0,.3,.65,1)],.8,f*e*R.uniform(.7,1.1))
    surca(honda,[(l*16.5,-5.5),(l*21,-10.2),(l*30,-12.8),(l*41,-11.2),(l*48,-7)],1.25,.95*e);surca(fina,[(l*20,-14),(l*28,-17.6),(l*38,-17)],1.0,.55);surca(fina,[(l*19,-7),(l*28,-9.6),(l*39,-8.6)],.6,.7);surca(fina,[(l*24,-7.6),(l*33,-8.4),(l*44,-5.2)],.45,.55)   # la bolsa del ojo
    surca(honda,[(l*50,4),(l*42,9.6),(l*31,11.4),(l*20,9.2),(l*15.5,5)],.9,.8)                          # el pliegue del párpado
    surca(honda,[(l*16.5,-37),(l*20.5,-44),(l*26,-54),(l*31,-64),(l*33,-72)],2.0,1.25*e);surca(fina,[(l*24,-40),(l*30,-49),(l*35,-59)],1.1,.45)    # de la nariz a la boca
    surca(honda,[(l*28,-72),(l*30,-78),(l*30,-85)],1.5,.7);surca(honda,[(l*12.5,-37.5),(l*15.4,-42),(l*14.5,-48)],1.0,.9)
surca(honda,[(-13,-83.5),(0,-81.5),(13,-83.5)],2.4,.8)
for x in np.arange(-23,23.5,1.15):  # grietas del labio
    x+=R.normal(0,.3);q=math.sqrt(max(0,1-(x/25)**2));surca(fina,[(x*.97,-70.6),(x,-66.5),(x*1.02,-70+6.2*q)],.35,R.uniform(.2,.75));surca(fina,[(x*.97,-70.8),(x,-74.5),(x*1.03,-70-7*q)],.38,R.uniform(.3,.95))
vena=np.zeros((H,W),np.float32)
for l in(-1,1):
    for k in range(30):
        x,y=l*R.uniform(9,62),R.uniform(-46,-10);g=R.uniform(0,6.28);P=[(x,y)]
        for j in range(R.integers(3,7)):g+=R.normal(0,.7);x+=1.5*math.cos(g);y+=1.5*math.sin(g);P.append((x,y))
        surca(vena,P,.22,R.uniform(.25,.8)*math.exp(-((abs(x)-28)/26)**2))
azul=np.zeros((H,W),np.float32);surca(azul,[(-66,4),(-69,14),(-64,24),(-68,36)],1.5,.8);surca(azul,[(-64,24),(-58,30),(-56,40)],1.2,.6);surca(azul,[(67,8),(70,20),(65,34)],1.5,.7)
tine(vena*.75,[1.0,.62,.60]);tine(bor(azul,2)*.8,[.80,.92,1.02]);tine(honda*.62,[.66,.52,.48]);tine(fina*.42,[.68,.56,.52])
# cortes: uno con su costra en el pómulo, otro en la nariz, la ceja partida de hace años
cor=np.zeros((H,W),np.float32);cla=np.zeros((H,W),np.float32)
surca(cor,[(37,-21),(44,-25),(52,-27.5)],.62,1.);surca(cor,[(41,-26.5),(46,-29.5)],.4,.7);surca(cor,[(-4,-14),(2,-16.5),(6.5,-17)],.6,.95);surca(cor,[(-58,20),(-52,16.5)],.55,.8);surca(cor,[(-34,-31),(-31,-33.5)],.5,.8);surca(cla,[(33,31),(36.5,23),(38,15)],1.0,1.);surca(cla,[(-20,-101),(-9,-98)],1.,.7)
tine(bor(cor,5)*1.5,[1.05,.62,.58]);cr=cor*(.75+.5*(rui(.7)>-.3));K=K*(1-np.clip(cr*1.15,0,1)[...,None])+np.array([.105,.011,.007])*np.clip(cr*1.15,0,1)[...,None];tine(cla*.8,[1.28,1.30,1.32])
# ---------- los pelos ----------
S=3;L=Image.new('L',(W*S,H*S));dr=ImageDraw.Draw(L);N=0
def dirige(x,y):  # hacia dónde crece: el bigote, abajo y afuera; el carrillo, abajo y atrás; la barbilla, abajo
    s_=1 if x>0 else -1
    if y>-68 and abs(x)<27:return -math.pi/2+s_*(.35+abs(x)*.022)
    if abs(x)<16:return -math.pi/2+R.normal(0,.12)
    return -math.pi/2+s_*(.10+.30*ss(20,70,abs(x)))-(s_*.25 if y<-105 else 0)
def pelo_en(x,y,g,l,v,w):
    q=[];c=R.normal(0,.05)
    for j in range(5):q+=[px(x)*S,py(y)*S];x+=l/4*math.cos(g);y+=l/4*math.sin(g);g+=c
    dr.line(q,fill=int(v*255),width=w)
n6_=None
for k in range(60000):
    x,y=R.uniform(-139,139),R.uniform(-124,22);i,j=int(py(y)),int(px(x))
    if not(0<=i<H and 0<=j<W):continue
    d_=D[i,j]
    if R.random()>d_*.62*(.65+.35*(y<-60)):continue
    pelo_en(x,y,dirige(x,y)+R.normal(0,.30),R.uniform(1.1,3.4)*(.6+.5*d_),R.uniform(.45,1),2 if R.random()<.72 else 3);N+=1
for k in range(1300):  # sueltos, por encima de la línea
    x=R.uniform(-90,90);y=float(np.interp(abs(x),[0,17,24,34,48,62,78,95],[-60,-60,-47,-39,-34,-27,-14,8]))+R.exponential(6)-2
    if abs(x)<25 or y>10:continue
    pelo_en(x,y,dirige(x,y)+R.normal(0,.45),R.uniform(1.,2.6),R.uniform(.35,.8),2);N+=1
for l in(-1,1):  # las cejas, por debajo de las de malla
    for k in range(620):
        t=R.random()**.85;x=l*(13+38*t);y=19.5+2.6*math.sin(min(1,t*1.05)*2.6)+R.normal(0,2.0*(1-.55*t))
        if l>0 and abs(x-37.3)<1.3:continue                                                            # la partida
        g=(math.pi/2-l*(.35+1.35*min(1,t*2.2)) if y<21 else -l*.1+(0 if l>0 else math.pi)-l*.25);pelo_en(x,y,g+R.normal(0,.2),R.uniform(2.2,4.2)*(1-.3*t),R.uniform(.45,.95),2)
A=np.asarray(L.resize((W,H),Image.BOX)).astype(np.float32)/255;print('pelos',N)
A=np.clip(A*1.35,0,1)*(1-.9*boca)
# ---------- barro seco, solo por un lado, y sudor ----------
B=np.zeros((H,W),np.float32)
def gota(x,y,r,al,g,f=1.):
    a,b=px(x),py(y);q=int(r*al/MM*1.6)+3;s_=(slice(max(0,int(b)-q),max(0,int(b)+q)),slice(max(0,int(a)-q),max(0,int(a)+q)))
    if B[s_].size==0:return
    u=(X[s_]-x)*math.cos(g)+(Y[s_]-y)*math.sin(g);v=(Y[s_]-y)*math.cos(g)-(X[s_]-x)*math.sin(g);t=np.arctan2(v,u);d_=np.sqrt((u/al)**2+v*v)/r*(1+.08*np.sin(2*t+x)+.05*np.sin(5*t+y));B[s_]=np.maximum(B[s_],ss(1.15,.15,d_)*f)
fo=(-120,-30)                                                                                          # de dónde le vino
for k in range(420):
    x=-26-abs(R.normal(0,30));y=R.normal(-8,34)
    if R.random()<.16:x=R.uniform(-30,60)
    if ((x+30)/19)**2+((y-1)/9)**2<1 or y<-62:continue
    r=(.16+1.5*R.random()**7)*(1 if x<-24 else .45);gota(x,y,r,1+1.6*R.random()**3,math.atan2(y-fo[1],x-fo[0]),R.uniform(.7,1))
for x,y,r in((-58,-22,3.4),(-66,-30,6.5),(-50,-33,2.2),(-74,-14,7),(-62,31,2.6),(-71,20,5),(-80,-2,6)):
    gota(x,y,r,1.35,R.uniform(-.6,.6))
    for j in range(16):g=R.uniform(-1.4,1.4);d_=r*(1.1+1.5*R.random());gota(x+d_*math.cos(g),y+d_*math.sin(g),r*R.uniform(.06,.24),1.5,g)
cos_=rui(2.2);B*=np.clip(1.1-.45*ss(.35,1.0,cos_)+.15*rui(.9),0,1)                                                 # ha saltado a trozos
rest=ss(.10,1.1,rui(13)+.55*rui(4)+.25*rui(1.2)+1.25*ss(-46,-98,X)-.85)*(1-np.clip(G(-30,1,22,11),0,1));B=np.clip(np.maximum(B,rest*.62*(.6+.4*(rui(.8)+.5))),0,1);B*=1-.7*boca
gi=np.zeros((H,W),np.float32)
surca(gi,[(-74,-24),(-70,-27),(-67,-31),(-62,-32)],.35,.9);surca(gi,[(-70,-27),(-68,-22)],.3,.8);surca(gi,[(-60,-26),(-58,-21),(-55,-19)],.3,.9);surca(gi,[(-79,-10),(-74,-14),(-70,-12)],.35,.9)
sud=np.clip(G(0,34,44,19)*(.75+.35*mo)+.9*G(0,-26,8,22)+.75*(G(30,-12,17,5)+G(-30,-12,17,5))+.55*(G(46,-20,14,8)+G(-46,-20,14,8))+.7*G(0,-56,20,4)+.5*(G(62,16,10,24)+G(-62,16,10,24)),0,1)
sud=sud*(.55+.45*ss(-.5,.6,rui(4.5)))
gl=np.zeros((H,W),np.float32);k=0
while k<420:
    x,y=R.uniform(-68,68),R.uniform(-60,54);i,j=int(py(y)),int(px(x))
    if R.random()>sud[i,j]**1.3:continue
    k+=1;r=.22+.55*R.random()**3;q=int(r/MM*2)+2;s_=(slice(max(0,i-q),i+q),slice(max(0,j-q),j+q));u=np.sqrt(((X[s_]-x)/r)**2+((Y[s_]-y)/(r*1.2))**2);gl[s_]=np.maximum(gl[s_],np.sqrt(np.clip(1-u*u,0,1))*r)
for P in([(58,26),(60,14),(59,4),(63,-8)],[(-24,30),(-25.5,24)],[(20,38),(21,31),(20,26)],[(-9,-20),(-11,-28)]):  # y alguna que corre
    surca(gl,P,.55,.45,cab=.08);x,y=P[-1];i,j=int(py(y)),int(px(x));s_=(slice(i-8,i+8),slice(j-8,j+8));gl[s_]=np.maximum(gl[s_],np.sqrt(np.clip(1-((X[s_]-x)/.95)**2-((Y[s_]-y)/1.4)**2,0,1))*.95)
gl*=(B<.3)
# ---------- relieve, en milímetros ----------
po=bor(R.standard_normal((H,W)).astype(np.float32),.85);po-=bor(po,2.2);po/=po.std();por=np.clip(-po-.9,0,2)*(.45+.9*G(0,-28,17,20)+.8*(G(34,-24,20,14)+G(-34,-24,20,14))+.5*G(0,34,50,22))*(1-.6*D)
Z=-.34*honda-.13*fina-.075*por+.030*rui(1.5)+.05*rui(3.4)+.16*gl+B*(.26+.12*rui(1.1))-.20*gi*B-.20*np.clip(cor*1.4-.5,0,1)+.12*bor(cor,2.4)-.10*cla+.05*A
Z+=-.10*D*(rui(.9)>.6)
dx=(np.roll(Z,-1,1)-np.roll(Z,1,1))/(2*MM);dy=(np.roll(Z,1,0)-np.roll(Z,-1,0))/(2*MM);q=1/np.sqrt(1+dx*dx+dy*dy)
tine(np.clip(por*.30,0,.6),[.72,.60,.55]);K=np.clip(K,.004,.9)
moj=np.clip(.30*sud+(gl>.05)*.75,0,1)*(1-B)*(1-np.clip(bor(cor,2)*2.5,0,1))
al=np.clip(A,0,1);im=np.dstack([np.clip(srg(K),0,1),al]);Image.fromarray((im*255+.5).astype(np.uint8),'RGBA').save(Q+'lid-cara_c.webp',quality=84,method=6,alpha_quality=80,exact=True)
no=np.dstack([.5+.5*dx*q,.5+.5*dy*q,moj,B*(1-.55*gi)]);Image.fromarray((np.clip(no,0,1)*255+.5).astype(np.uint8),'RGBA').save(Q+'lid-cara_n.webp',quality=84,method=6,alpha_quality=80,exact=True)
print(*(f+' '+str(os.path.getsize(Q+f)//1000)+' KB' for f in('lid-cara_c.webp','lid-cara_n.webp')))
if os.environ.get('MIRA'):
    p=os.environ['MIRA'];Image.fromarray((np.clip(srg(K),0,1)*255).astype(np.uint8)).save(p+'-c.png');Image.fromarray((al*255).astype(np.uint8)).save(p+'-a.png');Image.fromarray((np.clip(no[...,:3],0,1)*255).astype(np.uint8)).save(p+'-n.png');Image.fromarray((B*255).astype(np.uint8)).save(p+'-b.png')
    h=np.array([.05,.033,.022]);v=K*(1-.9*al[...,None])+h*.9*al[...,None];v=v*(1-B[...,None])+np.array([.17,.13,.09])*B[...,None];v=v*np.clip(.9-1.1*dx+1.1*dy,.2,2)[...,None]+(moj**2*np.clip(dy-.1,0,1))[...,None]*.5;Image.fromarray((np.clip(srg(v),0,1)*255).astype(np.uint8)).save(p+'.png')
