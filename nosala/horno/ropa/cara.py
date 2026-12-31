# 5.º paso (cabeza): la cara, el cuello y el escote en la hoja, con las medidas de la cara en milímetros desde el centro de los ojos. Escribe cara.npz (C, H).
import numpy as np,pickle
from atlas import P0,F,W,hn,cKDTree
A_=pickle.load(open('atlas.pkl','rb'));fi,ba,TR,REG,NR=A_['fi'],A_['ba'],A_['TR'],A_['REG'],A_['NR'];z=np.load('cab.npz');rng=np.random.default_rng(23)
MA=fi>=0;t_=fi[MA];b_=ba[MA].astype(np.float32);rg=REG[TR[t_,0]];m=np.isin(rg,[NR.index(k) for k in('cara','orejas','nucai','nucad','pecho')]);t_,b_,rg=t_[m],b_[m],rg[m];V3=np.stack([F[TR[:,0],TR[:,j]] for j in(1,2,3)],1);PC=z['PC'];n=len(t_)
nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9);TF=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])]);fn=np.cross(PC[TF[:,1]]-PC[TF[:,0]],PC[TF[:,2]]-PC[TF[:,0]]);NV=np.zeros_like(PC);[np.add.at(NV,TF[:,q],fn) for q in range(3)];NV=nor(NV)
it=lambda a:np.einsum('nk,nk...->n...',b_,a[V3[t_]].astype(np.float32));X=it(PC);N=nor(it(NV));ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def az(i,j,k):i,j,k=[v.astype(np.uint32) for v in(i,j,k)];h=i*np.uint32(374761393)+j*np.uint32(668265263)+k*np.uint32(873307306);h=(h^(h>>np.uint32(13)))*np.uint32(1274126177);return ((h^(h>>np.uint32(16)))&np.uint32(65535)).astype(np.float32)/65535
def rui(p,f,s=0):
    q=(p*f+s*17.31+1000).astype(np.float32);i=np.floor(q).astype(np.int32);u=q-i;u=u*u*(3-2*u);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+az(i[:,0]+a,i[:,1]+b,i[:,2]+c)*(u[:,0] if a else 1-u[:,0])*(u[:,1] if b else 1-u[:,1])*(u[:,2] if c else 1-u[:,2])
    return r
fbm=lambda p,f,s=0,o=3:sum(rui(p,f*2.1**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
OL,OR=z['l'],z['r'];E0=(OL[:3]+OR[:3])/2;ej=nor(OL[:3]-OR[:3]);up=np.array([0,1.,0]);up=nor(up-ej*(up@ej));fr=np.cross(ej,up);loc=lambda V:np.stack([(V-E0)@ej,(V-E0)@up,(V-E0)@fr],-1)*1000
q=loc(X).astype(np.float32);xs,y,zf=q.T;ax=np.abs(xs);nl=np.stack([N@ej,N@up,N@fr],1);fre=ss(-.1,.3,nl[:,2])
C=np.tile(np.array([.215,.112,.071],np.float32),(n,1));H=np.zeros(n,np.float32)
def mez(c,k):
    global C
    k=np.clip(k,0,1);C=C*(1-k[:,None])+np.asarray(c,np.float32)*k[:,None]
def por(c,k):
    global C
    C=C*(1+(np.asarray(c,np.float32)-1)*np.clip(k,0,1)[:,None])
G=lambda x,y0,a,b,p=2:np.exp(-np.abs((ax-x)/a)**p-np.abs((y-y0)/b)**p)
big=fbm(X,14,1);med=fbm(X,48,2);fino=fbm(X,190,3,2);C*=(.88+.22*big+.12*(med-.5)+.08*(fino-.5))[:,None]
# sol en frente, nariz y pómulos; sombra bajo la mandíbula; sangre en nariz, mejillas y orejas; ojeras
por([.84,.74,.66],.55*ss(-.1,.8,nl[:,1])*fre+.25);por([1.12,.80,.72],.75*G(0,-40,17,15)*fre+.60*G(37,-30,18,15)*fre+.35*ss(.5,.75,med));ore=np.exp(-((zf+92)/22)**2-((y+22)/38)**2)*(ax>60);por([1.14,.80,.74],ore*.7);por([.92,.94,1.0],ss(-70,-110,y)*fre*.4)
for O in(OL,OR):
    c=loc(O[:3]);r=np.hypot((xs-c[0])/20,(y-c[1]+2)/12);por([.80,.66,.66],.75*ss(1.7,.8,r)*fre);r2=np.hypot((xs-c[0])/16.5,(y-c[1])/7.5);por([.62,.50,.46],.55*np.exp(-((r2-1)/.22)**2)*fre)
# labios: dos tonos, la raya y las estrías
yl=-71;la=np.exp(-(ax/25.5)**6-np.abs((y-yl)/9)**4)*fre;mez([.200,.075,.056],.72*la);por([.80,.74,.74],la*ss(yl-1,yl+5,y)*.6);H-=(.16*la*np.abs(np.sin(xs*1.35+.8*rui(X,300,9)))**3).astype(np.float32);mez([.050,.018,.014],np.exp(-(ax/25)**6-((y-yl)/1.5)**2)*fre*.9)
# arrugas: frente, entrecejo, patas de gallo, de la nariz a la boca, cuello
def arr(d,h,w,k):
    global H
    g=np.exp(-(d/w)**2)*k;H-=(h*g).astype(np.float32);H+=(h*.45*np.exp(-((np.abs(d)-w*2.4)/(w*1.2))**2)*k).astype(np.float32);por([.80,.72,.70],g*.55)
for j,(y0,h) in enumerate(((34,.22),(43,.26),(52,.18))):arr(y-(y0+3.2*np.sin(xs*.055+j)+1.2*np.sin(xs*.17+j*2)),h,.75,ss(46,28,ax)*fre*(.5+.7*rui(X,40,20+j)))
arr(ax-(7.5+.12*np.abs(y-18)),.30,.8,np.exp(-((y-19)/8)**2)*fre)
for O in(OL,OR):
    c=loc(O[:3]);dx=(xs-c[0])*np.sign(c[0])
    for a in(-14,6,24):arr((y-c[1])-(dx-19)*np.tan(np.radians(a)),.20,.6,ss(18,22,dx)*ss(34,26,dx)*fre)
arr(ax-(19+.36*(-34-y)),.30,1.5,ss(-34,-42,y)*ss(-72,-60,y)*fre)
for y0 in(-128,-143):arr(y-(y0+3*np.cos(xs*.03)),.22,.9,ss(-.2,.4,nl[:,2]))
# cuello y pecho: los dos músculos largos, la nuez, las clavículas y el hueco del cuello
cu=ss(-108,-122,y);H+=(1.3*np.exp(-((ax-(12+.30*(y+185)))/6)**2)*cu*ss(-190,-170,y)*ss(0,.5,nl[:,2])).astype(np.float32);H+=(1.2*np.exp(-(xs/7)**2-((y+138)/9)**2)*fre).astype(np.float32)
# poros: más anchos en nariz y mejillas; barba de días como puntos; lunares; una cicatriz vieja que cruza la ceja izquierda y otra en el pómulo derecho
gp=.6+.9*G(0,-36,20,22)+.6*G(34,-34,22,20);p1=rui(X,760,4);p2=rui(X,1500,5);H-=(.10*gp*ss(.62,.86,p1)).astype(np.float32);H+=(.045*(p2-.5)).astype(np.float32);por([.86,.80,.78],ss(.68,.9,p1)*gp*.35)
def cic(a,b,w,k=.75):
    global H
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;s=(xs-a[0])*d[0]+(y-a[1])*d[1];t=(xs-a[0])*-d[1]+(y-a[1])*d[0]+.9*np.sin(s*.35);f=ss(-1,3,s)*ss(L+1,L-3,s)*fre;g=np.exp(-(t/w)**2)*f;mez([.340,.190,.145],g*k);H-=(.34*g).astype(np.float32);H+=(.22*np.exp(-((np.abs(t)-w*1.8)/.7)**2)*f).astype(np.float32);return g
cs=cic([24,34],[33,3],1.25)+cic([-52,-18],[-30,-32],1.0,.6)
k=rng.choice(n,14);d,j=cKDTree(X[k]).query(X);mez([.055,.025,.016],ss(1.2,.6,d*1000/rng.uniform(.6,1.2,14)[j])*.8)
# por dónde crece el pelo (igual que en pelo.py): sombra debajo del pelo, de la barba y de las cejas
raya=66-ss(30,58,ax)*4;hl=np.where(zf>-40,raya+ss(48,66,ax)*-22,raya);cue=-78+ss(-60,-150,zf)*-18;pel=np.clip(ss(-6,4,y-np.where(zf>-62,hl,np.where(zf>-104,14+(-62-zf)*-.2,cue))+5*(rui(X,300,6)-.5))*(ore<.35),0,1)
lab=np.exp(-(ax/25)**4-((y+71)/8.5)**4)*fre;bar=np.clip(ss(-50,-62,y-np.maximum(0,ax-34)*.75)+ss(-49,-53,y)*(ax<30),0,1)*ss(-108,-60,zf)*(1-ss(.5,.9,lab))*ss(-140,-118,y);pat=np.exp(-((zf+58)/13)**2)*(ax>55)*ss(20,5,y)*ss(-70,-50,y+20);bar=np.maximum(bar,pat*.95)*(ore<.5);cej=np.clip(np.exp(-((ax-29)/17)**4-((y-(16+3*np.sin(np.clip((ax-12)/34,0,1)*2.6)))/4.2)**2)*fre,0,1)*(1-np.clip(cs*1.2,0,1))
PEL=np.array([.040,.022,.013]);pun=.55+.45*ss(.35,.6,rui(X,900,12));mez(PEL*1.3,np.maximum(.93*pel,np.maximum(.80*bar*pun,.78*cej*pun)));H+=(.10*bar*rui(X,900,12)).astype(np.float32)
# sal y arena secas en la frente, la sien y el cuello
su=ss(.50,.70,fbm(X,52,70))*(.20+.35*ss(-100,-150,y));mez([.34,.25,.17],su*.5)
np.savez('cara.npz',C=C,H=H);print('cara',n)
