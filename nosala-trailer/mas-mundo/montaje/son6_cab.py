# Música, efectos y mezcla de «Más mundo». Todo sintetizado aquí o sacado de los sonidos del juego. python son.py
import numpy as np,soundfile as sf,glob,sys
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from edl6 import E,TOT
SR=48000;N=int((TOT+.5)*SR);rg=np.random.default_rng(7)
S='/mnt/project-files/nosala/trailer/de-supervivencia/sonidos/';VZ='/home/user/t/mm/'
db=lambda d:10**(d/20)
def fil(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x,axis=0)
    if hi:x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x,axis=0)
    return x
class Pista:
    def __init__(s):s.b=np.zeros((N,2))
    def pon(s,x,t,g=0,pan=0,fi=.004,fo=.02):
        x=np.asarray(x,float).copy()
        if x.ndim==1:x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
        a,b=int(fi*SR),int(fo*SR)
        if a and len(x)>a:x[:a]*=np.linspace(0,1,a)[:,None]
        if b and len(x)>b:x[-b:]*=np.linspace(1,0,b)[:,None]
        i=int(t*SR);j=0
        if i<0:j=-i;i=0
        n=min(len(x)-j,N-i)
        if n>0:s.b[i:i+n]+=x[j:j+n]*db(g)
def ir(d,hi=6000,lo=120,pre=.02):
    n=int(d*1.3*SR);x=rg.normal(size=(n,2))*np.exp(-6.9*np.arange(n)/SR/d)[:,None];x=fil(x,lo,hi);x=np.concatenate([np.zeros((int(pre*SR),2)),x]);return x/np.sqrt((x**2).sum(0)).max()
SALA=ir(3.6);GRUTA=ir(1.6,3500,150,.01);NAVE=ir(6.5,4500,90,.04)
def rev(x,i,g):
    if x.ndim==1:x=np.stack([x,x],1)
    return np.stack([fftconvolve(x[:,c],i[:,c])[:len(x)] for c in(0,1)],1)*db(g)
def lee(f):
    x,s=sf.read(f);assert s==SR;return x
def bucle(f,d,off=0):
    x=lee(S+f+'.wav');n=int(d*SR);f_=int(.5*SR);o=np.zeros((n,)+x.shape[1:]);i=-int(off*SR)
    w=np.ones(len(x));w[:f_]=np.linspace(0,1,f_)**.5;w[-f_:]=np.linspace(1,0,f_)**.5
    x=x*(w if x.ndim==1 else w[:,None])
    while i<n:
        a=max(0,i);b=min(n,i+len(x))
        if b>a:o[a:b]+=x[a-i:b-i]
        i+=len(x)-f_
    return o
fx=Pista();mu=Pista();vo=Pista()
def amb(f,t0,t1,g,fi=.3,fo=.3,off=0,hi=None,lo=None,pan=0):
    x=bucle(f,t1-t0+fo,off);x=fil(x,lo,hi) if hi or lo else x;fx.pon(x,t0,g,pan,fi,fo)
def s(f,t,g=0,pan=0,tono=1,hi=None,lo=None,p=None):
    x=lee(S+f+'.wav')
    if tono!=1:x=np.interp(np.arange(0,len(x),tono),np.arange(len(x)),x if x.ndim==1 else x[:,0])
    x=fil(x,lo,hi) if hi or lo else x;(p or fx).pon(x,t,g,pan)
# ------------- instrumentos
nota=lambda m:440*2**((m-69)/12)
def lira(m,d=3.,br=.5,v=1.):
    f=nota(m);n=int(d*SR);p=SR/f;L=int(p);b=rg.uniform(-1,1,L);b=np.convolve(np.r_[b,b],np.ones(3)/3,'same')[:L];b-=np.roll(b,max(1,int(L*.17)))*.7
    y=np.zeros(n+L+2);y[:L]=b;r=.9975-.0009*max(0,(m-57)/12);fr=p-L;k=.5+.0*br
    for i in range(L,n,1024 if L>1100 else L-2):  # por bloques, más corto que el periodo
        j=min(n,i+(L-2));idx=np.arange(i,j);y[idx]=r*((.5+.35*br)*y[idx-L]+(.5-.35*br)*y[idx-L-1])
    q=(L+.5-.35*br)/p;y=np.interp(np.arange(n)*q,np.arange(n+L+2),y);y=y*np.exp(-np.arange(n)/SR*1.0);t=np.arange(n)/SR
    y+=.12*np.sin(2*np.pi*f*t)*np.exp(-t*3)+.05*rg.normal(size=n)*np.exp(-t*160)
    return fil(y,80)*v*.5
def coro(ms,d,at=1.5,re=1.5,voc=0,vib=.004):
    n=int(d*SR);t=np.arange(n)/SR;o=np.zeros((n,2));F=[(730,1090,2440),(400,750,2400),(300,2200,2900)][voc]
    for m in ms:
        for k in range(6):
            f=nota(m)*(1+rg.normal()*.0035);ph=np.cumsum(f*(1+vib*np.sin(2*np.pi*(4.6+rg.random())*t+rg.random()*6)+.002*np.sin(2*np.pi*.5*t+k)))/SR
            y=2*((ph+rg.random())%1)-1;pan=rg.uniform(-.8,.8);o[:,0]+=y*np.cos((pan+1)*np.pi/4);o[:,1]+=y*np.sin((pan+1)*np.pi/4)
    y=np.zeros_like(o)
    for f,g in zip(F,(1,.55,.18)):
        y+=g*sosfilt(butter(1,[f*.88,f*1.12],'bp',fs=SR,output='sos'),o,axis=0)
    y+=.10*fil(o,None,350);e=np.minimum(1,t/at)*np.minimum(1,(d-t)/re);return y*np.sin(e*np.pi/2)[:,None]*.09
def cuerda(ms,d,at=1,re=1,br=1200,tr=0):
    n=int(d*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for m in ms:
        for k in range(5):
            f=nota(m)*(1+rg.normal()*.0025);ph=np.cumsum(f*(1+.0025*np.sin(2*np.pi*(5+rg.random())*t+k)))/SR;y=2*((ph+rg.random())%1)-1;p=rg.uniform(-.7,.7);o[:,0]+=y*(1-p)/2;o[:,1]+=y*(1+p)/2
    o=fil(fil(o,60),None,br,2);e=np.sin(np.minimum(1,t/at)*np.minimum(1,(d-t)/re)*np.pi/2)
    if tr:e=e*(.55+.45*np.abs(np.sin(np.pi*tr*t)))
    return o*e[:,None]*.05
def tambor(f=62,d=1.1,v=1,pi=.35):
    n=int(d*SR);t=np.arange(n)/SR;ph=np.cumsum(f*(1+1.6*np.exp(-t*34)))/SR;y=np.sin(2*np.pi*ph)*np.exp(-t*4.6)+.5*np.sin(2*np.pi*ph*1.59)*np.exp(-t*11)+pi*fil(rg.normal(size=n),200,3800)*np.exp(-t*48);return np.tanh(y*1.6)*.55*v
def marco(v=1,ag=False):
    n=int(.35*SR);t=np.arange(n)/SR
    if ag:return fil(rg.normal(size=n),900,7000)*np.exp(-t*42)*.35*v
    return (np.sin(2*np.pi*np.cumsum(118*(1+.5*np.exp(-t*50)))/SR)*np.exp(-t*13)+.25*fil(rg.normal(size=n),500,4000)*np.exp(-t*60))*.6*v
def golpe(v=1,d=4.5):
    n=int(d*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*np.cumsum(31+70*np.exp(-t*9))/SR)*np.exp(-t*1.25)+.7*fil(rg.normal(size=n),40,900)*np.exp(-t*7)+.35*fil(rg.normal(size=n),700,5000)*np.exp(-t*20);return np.tanh(y*1.9)*.7*v
def sube(d,v=1):
    n=int(d*SR);t=np.arange(n)/SR;u=t/d;x=rg.normal(size=n);o=np.zeros(n);B=24
    for k in range(B):
        a,b=k*n//B,(k+1)*n//B;c=300*(18**(k/B));o[a:b]=sosfilt(butter(1,[c*.7,min(20000,c*1.4)],'bp',fs=SR,output='sos'),x[max(0,a-2000):b])[-(b-a):]
    f=110*2**(u*1.6);y=o*u**2*1.6+.25*np.sin(2*np.pi*np.cumsum(f)/SR)*u**3;return np.stack([y*(1-.3*np.sin(u*20)),y*(1+.3*np.sin(u*20))],1)*.35*v
def sub(m,d,at=1,re=1,v=1):
    n=int(d*SR);t=np.arange(n)/SR;f=nota(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t+.4*np.sin(t))+.15*np.sin(6*np.pi*f*t))*np.minimum(1,t/at)*np.minimum(1,(d-t)/re)*.145*v*(1+.12*np.sin(2*np.pi*.23*t))
def agudo(m,d,v=1): # armónicos de cuerda, frío
    return cuerda([m,m+.35,m+1],d,d*.4,.6,6000,0)*.7*v
_nv={}
def voz(f,t,g=0,ini=0,fin=None,sala=None,gs=-14,lo=75,hi=None,pan=0,cerca=0):
    # el volumen se iguala por ESCENA, no por frase: así un susurro sigue siendo susurro y la rabia sube
    x,sr=sf.read(VZ+f);assert sr==SR
    if f not in _nv:
        r=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'));_nv[f]=np.sqrt((x[r>r.max()*.12]**2).mean())
    x=x/_nv[f]*.13
    # compresor suave (2:1) para que lo bajo se oiga sobre la música sin perder el contraste
    r=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'))+1e-5;c=np.clip((r/.13)**-.38,.5,1.9);c[r<.006]=1;c=np.convolve(c,np.ones(4800)/4800,'same');x=x*c
    x=x[int(ini*sr):int(fin*sr) if fin else None].copy();x=fil(x,lo,hi);k=int(.02*SR);x[:k]*=np.linspace(0,1,k);k=int(.12*SR);x[-k:]*=np.linspace(1,0,k)**2
    x=x+.22*fil(x,5500,None);x=np.tanh(x*1.4)/1.4
    if cerca:x=x+cerca*fil(x,None,220)
    vo.pon(x,t,g,pan)
    if sala is not None:
        y=np.concatenate([x,np.zeros(int(3*SR))]);vo.pon(rev(y,sala,gs),t,g)

# ---- instrumentos nuevos: bronce, aulós, chelo solo ----
def gong(m=38,d=9,v=1.,flor=.25):
    n=int(d*SR);t=np.arange(n)/SR;f=nota(m);o=np.zeros((n,2))
    for r,a,q in((1,1,.35),(1.483,.7,.45),(2.02,.62,.55),(2.74,.5,.8),(3.41,.42,1.0),(4.25,.3,1.35),(5.43,.25,1.8),(6.79,.2,2.4),(8.21,.14,3.1),(10.1,.1,4)):
        for c in(0,1):
            w=1+.0009*rg.normal();o[:,c]+=a*np.sin(2*np.pi*f*r*w*t+rg.random()*6)*(1-np.exp(-t/(flor*(.3+.18*r))))*np.exp(-t*q)*(1+.18*np.sin(2*np.pi*(.6+rg.random())*t))
    o+=fil(rg.normal(size=(n,2)),1500,9000)*(np.exp(-t*2.2)*(1-np.exp(-t/.12)))[:,None]*.10
    return o*.16*v
def aulos(notas,v=1.,dron=None):
    # notas: [(midi,seg)]; doble caña: diente de sierra con formantes, aire y ligado
    f=np.concatenate([np.full(int(d*SR),nota(m)) for m,d in notas]);k=int(.05*SR);f=np.convolve(np.pad(f,(k,k),'edge'),np.ones(k)/k,'same')[k:-k];n=len(f);t=np.arange(n)/SR
    f=f*(1+.006*np.sin(2*np.pi*5.1*t)*np.clip(np.sin(t*1.1),0,1)+.0015*np.sin(2*np.pi*1.3*t));ph=np.cumsum(f)/SR;y=np.zeros(n)
    for h in range(1,15):
        a=[.55,1,.85,.9,.5,.42,.3,.24,.16,.12,.09,.07,.05,.04][h-1];y+=a*np.sin(2*np.pi*h*ph+h*.4)
    en=np.ones(n);i=0
    for m,d in notas:
        q=int(d*SR);en[i:i+q]=.72+.28*np.sin(np.pi*np.linspace(0,1,q))**.6;i+=q
    y=y*en+.35*fil(rg.normal(size=n),900,5200)*en*.35;b=int(.18*SR);y[:b]*=np.linspace(0,1,b)**1.5;b=int(.5*SR);y[-b:]*=np.linspace(1,0,b)**1.3
    return fil(y,170,4600)*.075*v
def chelo(notas,v=1.):
    f=np.concatenate([np.full(int(d*SR),nota(m)) for m,d in notas]);k=int(.09*SR);f=np.convolve(np.pad(f,(k,k),'edge'),np.ones(k)/k,'same')[k:-k];n=len(f);t=np.arange(n)/SR;o=np.zeros((n,2))
    for q in range(3):
        g=f*(1+(.0045*np.sin(2*np.pi*(5.0+.3*q)*t+q)+.0016*(q-1))*np.clip(t*1.2,0,1));ph=np.cumsum(g)/SR+rg.random();y=np.zeros(n)
        for h in range(1,18):y+=np.sin(2*np.pi*h*ph)/h*(1.5 if 2<=h<=4 else 1)*(1 if h<8 else .7)
        o[:,0]+=y*(1.1-.3*q);o[:,1]+=y*(.5+.3*q)
    en=np.ones(n);i=0
    for m,d in notas:
        q=int(d*SR);u=np.linspace(0,1,q);en[i:i+q]=.62+.38*np.sin(np.pi*u)**.8;i+=q
    o=o*en[:,None]+fil(rg.normal(size=(n,2)),500,3500)*en[:,None]*.05;b=int(.35*SR);o[:b]*=(np.linspace(0,1,b)**1.4)[:,None];b=int(.9*SR);o[-b:]*=(np.linspace(1,0,b)**1.3)[:,None]
    return fil(o,55,2600)*.055*v
def trueno(t,g=0,v=5):
    n=int(v*SR);q=np.arange(n)/SR;y=fil(rg.normal(size=(n,2)),25,420)*(np.exp(-q*1.1)*(1+.9*np.sin(q*9+rg.random()*6)*np.exp(-q)))[:,None]+.5*fil(rg.normal(size=(n,2)),900,7000)*np.exp(-q*16)[:,None];fx.pon(np.tanh(y*2.2)*.55,t,g)
e=E
