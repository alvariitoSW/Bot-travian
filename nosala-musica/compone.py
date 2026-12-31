#!/usr/bin/env python3
"""Compone y graba la música de Nosala con muestras libres (VSCO 2 CE y VCSL: CC0; VocalSet: CC BY 4.0).
   python3 compone.py VSCO VCSL VOZ SALIDA     VOZ = carpeta con los *_long_*.wav de VocalSet
Afinación: tetracordos griegos sobre re. Tranquilo, diatónico; lo divino, enarmónico de Arquitas (28/27, 36/35, 5/4): cuartos de tono."""
import sys,os,json,subprocess,glob,re
import numpy as np,soundfile as sf
from scipy import signal as sg
from scipy.interpolate import interp1d
from math import gcd
SR=44100;VS,VC,VZ,OUT=sys.argv[1:5];SOLO=sys.argv[5:];os.makedirs(OUT,exist_ok=True)
R=np.random.default_rng(325);D=146.832
N={'d':1,'d+':28/27,'eb':256/243,'e*':16/15,'e':9/8,'f':32/27,'g':4/3,'a':3/2,'a+':14/9,'bb':128/81,'b*':8/5,'b':27/16,'c':16/9}
def hz(n): return D*N[n[:-1]]*2**(int(n[-1])-3-(n[0]=='c')) # octavas como se nombran hoy: do4 está debajo de re4
db=lambda x:10**(x/20)
_c={}
def lee(p):
    if p not in _c:
        x,sr=sf.read(p,always_2d=True);x=x.mean(1);g=gcd(sr,SR)
        if sr!=SR:x=sg.resample_poly(x,SR//g,sr//g)
        _c[p]=x-x.mean()
    return _c[p]
def f0(x,lo=50,hi=1100,n=4096):
    x=x[:n]*np.hanning(min(n,len(x)));X=np.fft.rfft(x,4*n);r=np.fft.irfft(abs(X)**2)[:n];w=np.fft.irfft(abs(np.fft.rfft(np.hanning(n),4*n))**2)[:n]
    r=r/(r[0]+1e-12)/(w/w[0]+1e-3);a,b=int(SR/hi),min(int(SR/lo),n//2);k=r[a:b];m=k.max();pk=[i for i in range(1,len(k)-1) if k[i]>k[i-1] and k[i]>=k[i+1] and k[i]>.9*m]
    if not pk:return 0,0
    i=pk[0]+a;d=(r[i-1]-r[i+1])/(2*(r[i-1]-2*r[i]+r[i+1])+1e-12);return SR/(i+d),r[i]
def filt(x,tipo,f,o=2): return sg.sosfiltfilt(sg.butter(o,f,tipo,fs=SR,output='sos'),x,axis=0)
def pico(x,f,g,q=1.):
    A=10**(g/40);w=2*np.pi*f/SR;al=np.sin(w)/2/q;return sg.lfilter([1+al*A,-2*np.cos(w),1-al*A],[1+al/A,-2*np.cos(w),1-al/A],x,axis=0)
def env(n,a,r):
    e=np.ones(n);a=min(int(a*SR),n//2);r=min(int(r*SR),n//2);e[:a]=np.sin(np.linspace(0,np.pi/2,a))**2;e[n-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2;return e
def lee_a(x,pos): return interp1d(np.arange(len(x)),x,'cubic',bounds_error=False,fill_value=0)(pos)
# --- fuentes: (muestra, tono real, trozo estable) ---
def mejor(L,f): return min(L,key=lambda k:abs(np.log2(k[1]/f)))
def tabla(P):
    o=[]
    for p in P:
        x=lee(p);a,c=f0(x[int(.35*len(x)):]);
        if c>.9:o.append((p,a))
    return o
CL=tabla(glob.glob(VS+'/Woodwinds/Clarinet/susLong/*v1*'));OB=tabla([p for p in glob.glob(VS+'/Woodwinds/Oboe/Sus/*v1*')])
FL=tabla([p for p in glob.glob(VC+'/Aerophones/*/Baroque Bass Recorder/**/*.wav',recursive=True) if '_Sus_' in p])
HA=[]
for p in glob.glob(VC+'/Chordophones/Composite*/Folk Harp/**/*v2*.wav',recursive=True):
    m=re.search(r'_([A-G]#?)(\d)_',p);k='C C# D D# E F F# G G# A A# B'.split().index(m[1]);n=k+12*(int(m[2])+2)
    if m[2]=='5':continue
    HA.append((p,440*2**((n-69)/12)))
def tramos(p):
    x=lee(p);h=1024;F=[f0(x[i:i+4096]) for i in range(0,len(x)-4096,h)];F=np.array([a if c>.9 else 0 for a,c in F]);o=[];i=0
    while i<len(F):
        if F[i]>0:
            j=i
            while j+1<len(F) and F[j+1]>0 and abs(12*np.log2(F[j+1]/np.median(F[max(i,j-12):j+1])))<.8:j+=1
            if (j-i)*h/SR>2.1:o.append((p,float(np.median(F[i:j+1])),i*h+3000,j*h))
            i=j+1
        else:i+=1
    return o
H=sum([tramos(f'{VZ}/{s}.wav') for s in 'm1_long_straight_u m3_long_straight_u m5_long_straight_u m6_long_straight_o m6_long_straight_u m8_long_messa_u m8_long_straight_u m8_long_straight_o m5_long_straight_o m7_long_straight_u'.split()],[])
M=sum([tramos(f'{VZ}/{s}.wav') for s in 'f3_long_straight_u f4_long_straight_u f5_long_straight_u f8_long_straight_u f8_long_messa_u f5_long_straight_o f4_long_straight_o'.split()],[])
F8=[k for k in M if 'f8_' in k[0]];F5=[k for k in M if 'f5_long_straight_u' in k[0]]
_p={}
def plana(src):
    """la voz, con el tono sujeto a tres cuartas partes: sigue siendo humana, pero no desafina"""
    if src not in _p:
        p,ff,i,j=src;y=lee(p)[i:j];h=1024;F=[f0(y[k:k+4096]) for k in range(0,len(y)-4096,h)];F=np.array([a if c>.9 and abs(np.log2(a/ff))<.08 else ff for a,c in F]);F=np.convolve(np.pad(F,4,'edge'),np.ones(9)/9,'valid')
        v=(ff/np.interp(np.arange(len(y)),np.arange(len(F))*h+2048,F))**.75;q=np.cumsum(v)-v[0];_p[src]=lee_a(y,q[q<len(y)-2])
    return _p[src]
def sost(src,f,dur,a=.3,r=.5,vib=0,cae=0,sube=0,desde=None,off=0):
    """nota sostenida: lee la toma a la velocidad justa, con entrada deslizada; si se acaba, empalma otra vuelta"""
    p,ff=src[:2];x=lee(p);y=plana(src) if len(src)>2 else x[int(.12*len(x)):int(.72*len(x))];y=y/np.sqrt(np.mean(y**2));n=int(dur*SR);t=np.arange(n)/SR
    c=vib*np.sin(2*np.pi*(4.6*t+.3*np.sin(t)))*np.clip((t-.6)/1.2,0,1)+4*np.sin(2*np.pi*.23*t+off)
    if desde:c=c+1200*np.log2(desde/f)*np.exp(-t/.09)
    if cae:c=c-cae*np.clip((t-dur+.9)/.9,0,1)**2
    if sube:c=c+sube*np.clip(t/dur,0,1)
    v=f/ff*2**(c/1200);pos=np.cumsum(v)-v[0];L=len(y)-2;xf=min(int(.45*SR),L//3);s=L-xf
    if pos[-1]<L-2:o=lee_a(y,pos)
    else:
        o=np.zeros(n)
        for k in range(int(pos[-1]//s)+1):
            q=pos-k*s;g=np.where((q>=0)&(q<L),1.,0.)
            if k:g*=np.sin(np.pi/2*np.clip(q/xf,0,1))
            g*=np.cos(np.pi/2*np.clip((q-s)/xf,0,1)) if k<int(pos[-1]//s) else 1
            o+=g*lee_a(y,q)
    return o*env(n,a,r)
def cuerda(n,v=1.,dur=None):
    f=hz(n);p,ff=mejor(HA,f);x=lee(p);i=np.argmax(abs(x)>abs(x).max()*.08);i=max(0,i-200);y=x[i:]/abs(x).max();m=int(min(dur or 9,(len(y)-3)*ff/f/SR)*SR);o=lee_a(y,np.arange(m)*f/ff)
    o*=env(m,.002,min(.6,m/SR/3));o=filt(o,'low',1500+2600*v,1);return pico(o,320,3,.8)*v
def aulos(n,dur,v=1.,desde=None,**k):
    f=hz(n) if isinstance(n,str) else n;c=sost(mejor(CL,f),f,dur,desde=desde,**k);o=sost(mejor(OB,f),f,dur,desde=desde,**k)
    y=.8*c+.42*o;y=np.tanh(y*.7)/.7;y=pico(pico(y,950,4,1.2),3300,-7,.8);s=filt(R.standard_normal(len(y)),'band',[900,3200],1)*.035*env(len(y),.15,.3)
    return filt(y+s,'low',2600+900*v,1)*v*.3
def flauta(n,dur,v=1.,desde=None,**k):
    f=hz(n);y=sost(mejor(FL,f),f,dur,desde=desde,**k);s=filt(R.standard_normal(len(y)),'band',[f*.9,f*3.2],1)*.12*env(len(y),.05,.4);return filt(y+s,'low',2800,1)*v*.3
def voz(src,n,dur,v=1.,**k):
    f=hz(n) if isinstance(n,str) else n;return filt(sost(src,f,dur,**k),'low',2300,1)*v*.3
def pan(x,p): a=(p+1)*np.pi/4;return np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
def ir(t60,corte,pre=.012,sem=1):
    r=np.random.default_rng(sem);n=int(t60*1.1*SR);t=np.arange(n)/SR;y=r.standard_normal((n,2))*np.exp(-6.9*t/t60)[:,None];y=filt(y,'low',corte,1);y=filt(y,'high',180,1);y[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None]
    y=np.concatenate([np.zeros((int(pre*SR),2)),y]);return y/np.sqrt((y**2).sum(0))
AIRE,SALA=ir(1.7,2400,.02,1),ir(4.6,1900,.03,2)
class Lienzo:
    """tira de tiempo en estéreo; si es de bucle, lo que se sale por el final entra por el principio"""
    def __init__(s,seg,bucle=False): s.n=int(seg*SR);s.b=np.zeros((s.n,2));s.bu=bucle
    def pon(s,t,x,p=0.):
        x=pan(x,p) if x.ndim==1 else x;i=int(t*SR)
        if s.bu:np.add.at(s.b,(i+np.arange(len(x)))%s.n,x)
        else:m=min(len(x),s.n-i);s.b[i:i+m]+=x[:m]
        return s
    def fin(s,ir_,moja,pico_=.5,rms=None):
        n=s.n if s.bu else s.n+len(ir_)
        if s.bu and len(ir_)>n:ir_=ir_[:n]
        w=np.fft.irfft(np.fft.rfft(s.b,n,axis=0)*np.fft.rfft(ir_,n,axis=0),n,axis=0)[:s.n];y=s.b*(1-moja*.4)+w*moja
        if not s.bu:y*=env(s.n,.001,1.2)[:,None];y=filt(y,'high',38,1)
        k=db(rms)/np.sqrt((y**2).mean()) if rms else pico_/abs(y).max();return y*k
O={};pares=[]
def guarda(nom,y,bucle=False,kb=80):
    if SOLO and not any(nom.startswith(s) for s in SOLO):return
    if bucle:m=int(.15*SR);z=np.concatenate([y[-m:],y,y[:m]])
    else:z=y
    if abs(z).max()>.95:z=z*.95/abs(z).max();print('tope',nom)
    w=f'{OUT}/{nom}.wav';sf.write(w,z,SR);subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-c:a','libmp3lame','-b:a',f'{kb}k','-ar','44100',f'{OUT}/{nom}.mp3'],check=True)
    O[nom]={'seg':round(len(y)/SR,4)};
    if bucle:O[nom]['lazo']=[.15,round(.15+len(y)/SR,5)]
def frase(L,seg=None,moja=.32):
    """[(cuándo, nota o [notas], fuerza)…] en la lira, con el pulso de una mano"""
    T=max(t for t,*_ in L)+5.5;l=Lienzo(seg or T)
    for t,n,v in L:
        for k,m in enumerate(n if isinstance(n,list) else [n]):l.pon(max(0,t+R.normal(0,.012)+.045*k),cuerda(m,v*R.uniform(.9,1.05)),R.uniform(-.25,.25))
    return l.fin(AIRE,moja)
# ================= CALMA: la lira. El motivo del náufrago: la re' do' la … sol fa sol … re =================
LIRA=[
 [(0,['d2','a3'],.7),(.95,'d4',.8),(1.4,'c4',.6),(1.85,'a3',.75),(3.2,'g3',.6),(3.65,'f3',.55),(4.1,'g3',.6),(5.1,['a2','d3'],.6)],
 [(0,'a3',.6),(.8,'g3',.5),(1.6,['d2','a3'],.7),(3.1,'c4',.6),(3.6,'d4',.75),(5.0,'a3',.5)],
 [(0,'d3',.6),(.45,'a3',.5),(.9,'d4',.65),(2.4,'e4',.6),(2.85,'d4',.55),(3.7,['g2','b3'],.55),(5.0,'a3',.5)],
 [(0,'g3',.55),(.5,'a3',.6),(1.0,'c4',.6),(2.3,'a3',.5),(2.75,'g3',.5),(3.2,'f3',.5),(4.3,['d2','d3'],.6)],
 [(0,['d3','a3'],.55),(2.2,['d3','g3'],.5),(4.4,['a2','e3'],.5)],
 [(0,'d4',.6),(.42,'c4',.5),(.84,'a3',.55),(1.7,'g3',.5),(3.0,'a3',.55),(4.6,['d2','a2'],.55)],
 [(0,'a3',.45),(1.9,'d4',.5)],
 [(0,'f3',.5),(.5,'g3',.55),(1.0,'a3',.6),(2.2,'d4',.7),(2.7,'e4',.6),(3.2,'f4',.6),(4.5,'d4',.5),(6.0,['d3','a3'],.45)]]
for i,f in enumerate(LIRA):guarda(f'lira{i+1}',frase(f)*(.55+.45*max(v for *_,v in f)))
# la siringa del pastor (caña soplada): de día, lejos
def canta(ins,L,seg,ir_=AIRE,moja=.5,p=0,**k):
    l=Lienzo(seg);ant=None
    for t,n,d,v in L:l.pon(t,ins(n,d,v,desde=ant,**k),p);ant=hz(n) if n else None
    return l.fin(ir_,moja)
guarda('siringa1',canta(flauta,[(0,'a4',1.5,.7),(1.42,'g4',.6,.6),(1.95,'a4',1.9,.7),(4.4,'d4',2.6,.55)],9,a=.09,r=.22,vib=9))
guarda('siringa2',canta(flauta,[(0,'d4',.8,.55),(.72,'e4',.8,.6),(1.45,'g4',2.2,.7),(4.1,'f4',.7,.55),(4.75,'e4',.6,.5),(5.3,'d4',2.4,.5)],10,a=.09,r=.22,vib=9))
guarda('siringa3',canta(flauta,[(0,'c4',.7,.5),(.62,'d4',2.8,.6)],6,a=.12,r=.3,vib=8))
# ================= INQUIETUD: la lira se para; queda una caña sola y el parche =================
def capas(seg,L,ir_,moja,rms):
    l=Lienzo(seg,True)
    for t,x,p in L:l.pon(t,x,p)
    return l.fin(ir_,moja,rms=rms)
guarda('inquieto',capas(22,[(k*5.5+R.uniform(0,.3),aulos(hz('d3')*r,8.2,.8,a=2.6,r=2.8,off=k),p) for k in range(4) for r,p in((1,-.3),(1.0045,.3))]+[(k*11+2,voz(H[k],'a2',6,.5,a=2.4,r=2.6),0) for k in range(2)],AIRE,.45,-27),True)
L=[]
for k in range(5):
    t=k*3.6;L+=[(t,aulos('d3',5.8,.8,a=1.4,r=1.9,off=k),-.35),(t+.9,aulos(['eb3','d+3','eb3','d+3','e*3'][k],4.6,.62,a=1.6,r=1.7),.35),(t+.3,voz(H[(k*3)%len(H)],'d3',5,.45,a=1.6,r=2),-.1),(t+1.6,voz(H[(k*3+1)%len(H)],'a2',5,.55,a=1.6,r=2),.15)]
guarda('peligro',capas(18,L,AIRE,.4,-24),True)
# las cañas que muerden: dos tubos a la vez, cortas
def dos(L,seg):
    l=Lienzo(seg)
    for t,a,b,d,v in L:
        l.pon(t,aulos(a,d,v,a=.06,r=.18,desde=hz(a)*.97),-.3)
        if b:l.pon(t+.01,aulos(b,d,v*.8,a=.08,r=.2),.3)
    return l.fin(AIRE,.35)
guarda('muerde1',dos([(0,'a3','d3',.5,.8),(.45,'bb3','d3',.45,.85),(.85,'a3','d3',1.5,.75)],4.2))
guarda('muerde2',dos([(0,'d4','a3',.35,.7),(.34,'eb4','a3',.35,.8),(.68,'d4','a3',.3,.7),(1.0,'bb3','eb3',1.6,.8)],4.6))
guarda('muerde3',dos([(0,'g3','d3',.4,.7),(.38,'a3','d3',.4,.75),(.76,'bb3','eb3',1.9,.85)],4.6))
# el suspiro: cuando pasa el peligro
def suspiro(L,seg):
    l=Lienzo(seg);ant=None
    for t,n,d,v in L:l.pon(t,aulos(n,d,v,desde=ant,a=.12,r=.35,vib=10),-.1);ant=hz(n)
    l.pon(.2,aulos('d3',seg-3.5,.4,a=1.2,r=2.4),.3);return l.fin(AIRE,.5)
guarda('suspiro1',suspiro([(0,'bb3',1.6,.75),(1.45,'a3',1.3,.7),(2.6,'g3',.9,.6),(3.4,'f3',.9,.55),(4.2,'d3',2.6,.5)],9.5))
guarda('suspiro2',suspiro([(0,'a3',1.9,.7),(1.8,'g3',.8,.6),(2.5,'a3',1.4,.6),(4.0,'d3',3.0,.5)],9.5))
# ================= LO DIVINO =================
vid=[(p,f0(lee(p)[int(.35*len(lee(p))):])[0]) for p in glob.glob(VC+'/Idiophones/Friction*/**/glass4*Slow*Main*',recursive=True)+glob.glob(VC+'/Idiophones/Friction*/**/glass1*Slow*Main*',recursive=True)]
def cristal(f,d,v): return filt(sost(mejor(vid,f),f,d,a=2.2,r=2.6),'low',2400,1)*v*.3
L=[]
for k in range(5):
    t=k*4.4
    for q,(n,g,v,p) in enumerate((('d3',H,.7,-.3),('a3',H,.6,.3),('d4',M,.55,-.15),('a4',M,.3,.2))):
        G=[s for s in g if .72<hz(n)/s[1]<1.3];L.append((t+q*.9+R.uniform(0,.4),voz(G[(k*3+q)%len(G)],n,6.6,v,a=2.,r=2.4),p))
    L.append((t,cristal(hz('d5'),6,.16),0))
guarda('dios-calma',capas(22,L,SALA,.75,-26),True)
L=[]
for k in range(5):
    t=k*4.4
    for q,(n,g,v,p,s) in enumerate((('d3',H,.6,-.1,0),('a3',H,.5,-.5,45),('a+3',H,.45,.5,-50),('d4',M,.5,-.35,50),('d+4',M,.5,.35,50),('e*4',M,.42,0,-60),('a+4',M,.24,.3,-35))):
        G=[x for x in g if .72<hz(n)/x[1]<1.3];L.append((t+q*.6+R.uniform(0,.4),voz(G[(k*3+q)%len(G)],n,6.4,v,a=1.9,r=2.2,sube=s),p))
    L+=[(t,cristal(hz('d5'),6,.15),-.5),(t+1,cristal(hz('d+5'),6,.15),.5)]
guarda('dios-ira',capas(22,L,SALA,.75,-25),True)
def llama(L,seg,src):
    l=Lienzo(seg);ant=None
    for t,n,d,v in L:
        G=min(src,key=lambda s:abs(np.log2(s[1]/hz(n))));l.pon(t,voz(G,n,d,v,desde=ant,a=.35,r=.7,vib=7),0);ant=hz(n)
    return l.fin(SALA,.85)
guarda('dios-voz1',llama([(0,'d4',2.0,.6),(1.7,'d+4',1.6,.6),(3.0,'e*4',2.2,.6),(4.9,'d4',2.6,.5)],11,F8))
guarda('dios-voz2',llama([(0,'a4',1.9,.5),(1.6,'g4',1.5,.5),(2.8,'a4',3.0,.5)],10,F5))
guarda('dios-voz3',llama([(0,'d4',1.4,.5),(1.1,'a4',2.6,.55),(3.4,'g4',1.2,.45),(4.4,'d4',2.8,.5)],11,F8))
# ================= LA CUEVA: aire en una boca de piedra, y una voz muy baja que casi es viento =================
def aliento(seg):
    n=int(seg*SR);y=np.zeros((n,2));fr=np.fft.rfftfreq(n,1/SR)
    for ch in(0,1):
        for f,g,q in((D/2,1.,9),(D*.75,.7,11),(D,.9,14),(D*1.5,.5,18),(D*2,.32,22),(D*3,.16,26)):
            X=np.fft.rfft(R.standard_normal(n));H_=1/(1+1j*q*(fr/f-f/np.maximum(fr,1)));b=np.fft.irfft(X*H_,n);k=R.integers(1,4);y[:,ch]+=g*b/b.std()*(.55+.45*np.sin(2*np.pi*k*np.arange(n)/n+R.uniform(0,6)))
    return y
l=Lienzo(20,True);l.b+=aliento(20)*.05
for k in range(4):l.pon(k*5,voz([s for s in H if s[1]<140][k%4],hz('a2')*(1 if k%2 else D/2/hz('a2')*1.),6.5,.42,a=2.4,r=2.8),(-.3,.3)[k%2])
guarda('cueva',l.fin(SALA,.5,rms=-25),True)
guarda('cueva-llama1',llama([(0,'a3',2.6,.6),(2.2,'g3',3.2,.55)],9,[s for s in H if s[1]>240]))
guarda('cueva-llama2',llama([(0,'d3',1.8,.6),(1.5,'f3',3.4,.55)],9,[s for s in H if s[1]<140]))
# ================= EL RECUERDO: el mismo motivo, cantado con la boca cerrada =================
l=Lienzo(30)
for k in range(7):
    for t,n,v in((0,'d3',.5),(.9,'a3',.36),(1.8,'d4',.4),(2.7,'a3',.3)):
        if k*3.6+t<24.5:l.pon(k*3.6+t+R.normal(0,.015),cuerda(['d3','c3','d3','g3','f3','c3','d3'][k] if n=='d3' else n,v*(1-.03*k)),R.uniform(-.3,.3))
ant=None
for t,n,d,v in((3.6,'a4',1.9,.5),(5.3,'d5',1.1,.5),(6.2,'c5',.9,.45),(6.9,'a4',2.6,.5),(10.6,'g4',1.1,.45),(11.5,'f4',1.0,.42),(12.3,'g4',3.0,.45),(16.2,'a4',1.3,.45),(17.3,'g4',.9,.42),(18.0,'f4',.9,.4),(18.7,'d4',4.4,.42)):
    G=min(F8,key=lambda s:abs(np.log2(s[1]/hz(n))));l.pon(t,voz(G,n,d,v*.9,desde=ant,a=.18,r=.4,vib=12),.05);ant=hz(n)
guarda('recuerdo',l.fin(SALA,.5,.6))
# ================= PARCHES =================
def golpe(nom,pat,ton,corte,dur,pk):
    for i,p in enumerate(sorted(glob.glob(f'{VC}/Membranophones/**/{pat}',recursive=True))[:3]):
        x=lee(p);m=int(min(dur,len(x)/SR/ton*.98)*SR);y=lee_a(x,np.arange(m)*ton);y=filt(y,'low',corte,1);y*=env(m,.002,dur*.5);l=Lienzo(m/SR+.8);l.pon(0,y);guarda(f'{nom}{i+1}',l.fin(AIRE,.18,pk),kb=64)
golpe('parche','HDrumL_Hit_v2*',.94,1500,2.2,.7);golpe('fuerte','HDrumL_Hit_v3*',.9,2000,2.2,.8);golpe('sordo','HDrumL_HitMuted_v2*',.9,1200,1.0,.6);golpe('dedo','HDrumS_Hit_v2*',1.05,2400,1.0,.45)
j=f'{OUT}/musica.json'
if SOLO and os.path.exists(j):O={**json.load(open(j)),**O}
json.dump(O,open(j,'w'));print(len(O),'piezas',sum(os.path.getsize(f'{OUT}/{k}.mp3') for k in O)/1e6,'MB')
