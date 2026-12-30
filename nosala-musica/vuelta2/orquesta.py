"""Una orquesta grabada nota a nota (VSCO 2 CE, VCSL: CC0) y un coro (VocalSet: CC BY 4.0). Aquí no se compone: se toca."""
import numpy as np,soundfile as sf,glob,re,os,subprocess,pickle
from math import gcd
from scipy import signal as sg
from scipy.ndimage import map_coordinates
SR=44100;VS=os.environ.get('VSCO','/home/user/sgossner/vsco');VC=os.environ.get('VCSL','/home/user/sgossner/vcsl');VZ=os.environ.get('VOZ','')
db=lambda x:10**(x/20);PC=dict(zip('c c# d d# e f f# g g# a a# b'.split(),range(12)));PC.update(eb=3,bb=10,ab=8,db=1,gb=6)
def midi(n): return PC[n[:-1].lower()]+12*(int(n[-1])+1)
def hz(m): return 440*2**((m-69)/12)
def lee(p,_c={}):
    if p not in _c:
        x,s=sf.read(p,always_2d=True);x=x[:,:2] if x.shape[1]>1 else np.repeat(x,2,1)
        if s!=SR:g=gcd(s,SR);x=sg.resample_poly(x,SR//g,s//g,axis=0)
        _c[p]=x-x.mean(0)
    return _c[p]
def ac(x,f,rango=.7):
    """tono real cerca del esperado, por autocorrelación; devuelve (hz, claridad)"""
    n=min(len(x),16384);x=x[:n].mean(1)*np.hanning(n);X=np.fft.rfft(x,2*n);r=np.fft.irfft(abs(X)**2)[:n];w=np.fft.irfft(abs(np.fft.rfft(np.hanning(n),2*n))**2)[:n];r=r/r[0]/(w/w[0]+1e-3)
    a,b=int(SR/f*2**(-rango/12)),int(SR/f*2**(rango/12))+2;i=a+np.argmax(r[a:b]);d=(r[i-1]-r[i+1])/(2*(r[i-1]-2*r[i]+r[i+1])+1e-12);return SR/(i+np.clip(d,-1,1)),r[i]
INS={'vn':('Strings/Violin Section/susVib/*',),'va':('Strings/Viola Section/susvib/*',),'vc':('Strings/Cello Section/susvib/*',),'cb':('Strings/Solo Contrabass/SusVib/*',),'solo':('Strings/Solo Violin/Arco Vib/*',),'tr':('Brass/F Horn/sus/*',),'fl':('Woodwinds/Flute/susvib/*',),'ob':('Woodwinds/Oboe/Vib/*',),'cl':('Woodwinds/Clarinet/susLong/*',),'fg':('Woodwinds/Bassoon/vib/*',),'ar':('Strings/Harp/*',),'pz':('Strings/Cello Section/pizzT/*',)}
def carga():
    c='/tmp/orq.pkl'
    if os.path.exists(c):return pickle.load(open(c,'rb'))
    T={}
    for k,(g,) in INS.items():
        L=[]
        for p in sorted(glob.glob(f'{VS}/{g}.wav')):
            m=re.search(r'_([A-G]#?)(\d)_?',os.path.basename(p));v=re.search(r'_v(\d)|_(pp|mp|mf|f|ff|p)(?:_|\.)',os.path.basename(p));v=int(v[1]) if v and v[1] else {'p':1,'pp':1,'mp':1,'mf':2,'f':3,'ff':4}.get(v and v[2],2);L.append([p,midi(m[1]+m[2]),v])
        for l in L:
            x=lee(l[0]);i=int(.3*len(x)) if k not in('ar','pz') else int(.12*SR);best=max(((ac(x[i:],hz(l[1]+o)),o) for o in(0,12)),key=lambda q:q[0][1]-(.03 if q[1]==0 else 0));l+=[best[1],best[0][0],best[0][1]]
        of=12 if sum(l[3]==12 for l in L)*2>len(L) else 0
        o=[]
        for p,m,v,_,_,_ in L:
            x=lee(p);i=int(.3*len(x)) if k not in('ar','pz') else int(.12*SR);f,cl=ac(x[i:],hz(m+of));f=f if cl>.6 else hz(m+of);y=x[int(.25*len(x)):int(.65*len(x))];o.append((p,f,v,float(np.sqrt((y**2).mean()))))
        T[k]=o;print(k,'octava',of//12,len(o),'desafinación máx',round(max(abs(1200*np.log2(a[1]/hz(round(69+12*np.log2(a[1]/440))))) for a in o)))
    pickle.dump(T,open(c,'wb'));return T
T=carga()
def en(x,pos): return np.stack([map_coordinates(x[:,c],[pos],order=3,mode='constant',prefilter=False) for c in(0,1)],1)
def fade(n,a,r):
    e=np.ones(n);a=max(8,min(int(a*SR),n//2));r=max(8,min(int(r*SR),n//2));e[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2;e[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2;return e[:,None]
R=np.random.default_rng(146)
def lento(n,hzs=1.):
    """ruido lento y suave, de músico: ni recto ni a saltos"""
    k=max(4,int(n/SR*hzs)+4);return np.interp(np.arange(n),np.linspace(0,n,k),R.standard_normal(k))
def lectura(p,f0_,f,n,ini,cents,xf=.7):
    x=lee(p);a=int(ini*SR);fin=int(len(x)*.8);v=f/f0_*2**(cents/1200);pos=np.cumsum(v)-v[0]
    if a+pos[-1]<fin:return en(x,a+pos)
    b=int(max(.25*len(x),SR*.8));L=fin-b;q=int(min(xf*SR,L*.35));s=L-q;o=en(x,np.minimum(a+pos,fin+10))*np.clip((fin-a-pos)/q,0,1)[:,None]**.5;k=1;t0=fin-q-a
    while t0<pos[-1]:
        u=pos-t0;m=(u>=0)&(u<L);g=np.where(m,np.clip(u/q,0,1)**.5*np.clip((L-u)/q,0,1)**.5,0)[:,None];o+=en(x,b+np.clip(u,0,L))*g;t0+=s;k+=1
    return o
def sost(ins,m,dur,dyn=.5,liga=False,a=None,r=.45,crec=(1,1,1),desde=None,vib=0):
    """nota sostenida. dyn 0..1 elige y mezcla intensidades; crec = forma (principio, medio, final)"""
    f=hz(m);n=int((dur+r)*SR);C=T[ins];d=min(abs(np.log2(c[1]/f)) for c in C);G=[c for c in C if abs(np.log2(c[1]/f))<d+.02];vs=sorted({c[2] for c in G});ini=.32 if liga else .0
    c=2.5*lento(n,1.5)+R.normal(0,2.);t=np.arange(n)/SR
    if desde is not None and liga:c+=100*(desde-m)*np.exp(-t/.035)
    if vib:c+=vib*np.sin(2*np.pi*4.9*t+R.uniform(0,6))*np.clip((t-.5)/1,0,1)
    forma=np.interp(t,[0,dur*.45,dur],crec);u=np.clip(dyn*forma,0,1)*(len(vs)-1);o=0
    for i,v in enumerate(vs):
        w=np.clip(1-abs(u-i),0,1)
        if w.max()<=0:continue
        g=[c_ for c_ in G if c_[2]==v];p,ff,_,rm=g[R.integers(len(g))];o=o+lectura(p,ff,f,n,ini,c)*(np.sqrt(w)/rm)[:,None]
    return o*fade(n,a if a is not None else(.11 if liga else .05),r+.1)*(db(-26+20*np.clip(dyn*forma,0,1))*(1+.05*lento(n,.8)))[:,None]
def toque(ins,m,dyn=.5,dur=8):
    f=hz(m);C=T[ins];d=min(abs(np.log2(c[1]/f)) for c in C);G=[c for c in C if abs(np.log2(c[1]/f))<d+.02];p,ff,*_=G[R.integers(len(G))];x=lee(p);k=abs(x).max();i=max(0,np.argmax(abs(x).max(1)>.06*k)-120);n=int(min(dur,(len(x)-i-9)*ff/f/SR)*SR);y=en(x[i:]/k,np.arange(n)*f/ff)*fade(n,.001,min(1.2,n/SR/3));return filt(y,'low',900+5200*dyn,1)*db(-24+18*dyn)
def filt(x,t,f,o=2): return sg.sosfiltfilt(sg.butter(o,f,t,fs=SR,output='sos'),x,axis=0)
def lira(m,dyn=.5,_h=[]):
    if not _h:
        for p in glob.glob(VC+'/Chordophones/Composite*/Folk Harp/**/*v[23]*.wav',recursive=True):
            q=re.search(r'_([A-G]#?)(\d)_v(\d)',p)
            if q[2]!='5':_h.append((p,hz(midi(q[1]+q[2])+12),int(q[3])))
    f=hz(m);d=min(abs(np.log2(c[1]/f)) for c in _h);G=[c for c in _h if abs(np.log2(c[1]/f))<d+.01];p,ff,_=min(G,key=lambda c:abs(c[2]-(3 if dyn>.55 else 2)));x=lee(p);k=abs(x).max();i=max(0,np.argmax(abs(x).max(1)>.06*k)-120);n=int(min(7,(len(x)-i-9)*ff/f/SR)*SR);return filt(en(x[i:]/k,np.arange(n)*f/ff)*fade(n,.001,min(1,n/SR/3)),'low',1400+4200*dyn,1)*db(-24+18*dyn)
# ---- coro ----
VOZ={}
def coro_carga():
    c='/tmp/coro.pkl'
    if os.path.exists(c):VOZ.update(pickle.load(open(c,'rb')));return
    for sexo,notas in(('f',(60,72,77)),('m',(48,60,65))):
        L=[]
        for p in sorted(glob.glob(f'{VZ}/{sexo}*_long_*.wav')):
            if not re.search(r'(straight|pp|messa)_[uo]\.wav',p):continue
            x=lee(p);h=2048
            for m in notas:
                F=[ac(x[i:i+4096],hz(m),1.) for i in range(0,len(x)-4096,h)];ok=np.array([c>.93 for _,c in F]);i=0;F=np.array([a for a,_ in F])
                while i<len(ok):
                    j=i
                    while j<len(ok) and ok[j]:j+=1
                    if (j-i)*h/SR>2.3:
                        y=x[i*h+h:j*h-h];z=F[i+1:j-1];z=np.convolve(np.pad(z,3,'edge'),np.ones(7)/7,'valid')
                        if np.std(1200*np.log2(z/np.median(z)))<35:
                            v=(hz(m)/np.interp(np.arange(len(y)),np.arange(len(z))*h+h,z))**.85;q=np.cumsum(v)-v[0];y=en(y,q[q<len(y)-3]);L.append((m,y/np.sqrt((y**2).mean()),os.path.basename(p)[:3]))
                    i=max(j,i+1)
        VOZ[sexo]=L
    pickle.dump(VOZ,open(c,'wb'));print({k:len(v) for k,v in VOZ.items()})
def coro(sexo,m,dur,dyn=.5,n_=7,crec=(.7,1,.6),r=.9):
    """varias gargantas a la vez, cada una con su afinación, su entrada y su sitio"""
    L=[v for v in VOZ[sexo] if abs(v[0]-m)<=5.2] or sorted(VOZ[sexo],key=lambda v:abs(v[0]-m))[:6];n=int((dur+r)*SR);o=np.zeros((n,2));t=np.arange(n)/SR
    for k in range(n_):
        s,y,_=L[R.integers(len(L))];v=2**((m-s)/12+(R.normal(0,7)+4*lento(n,1.2)+R.uniform(6,13)*np.sin(2*np.pi*R.uniform(4.6,5.4)*t+R.uniform(0,6))*np.clip(t-.4,0,1))/1200);pos=np.cumsum(v)-v[0];Ly=len(y)-4;q=int(.4*Ly);st=Ly-q;w=np.zeros((n,2));pos+=R.uniform(0,Ly*.3);j=0
        while j*st<pos[-1]:
            u=pos-j*st;g=np.where((u>=0)&(u<Ly),(np.clip(u/q,0,1) if j else 1)**.5*np.clip((Ly-u)/q,0,1)**.5,0);w+=en(y,np.clip(u,0,Ly))*g[:,None];j+=1
        a=(R.uniform(-.8,.8)+1)*np.pi/4;d=int(R.uniform(0,.09)*SR);w=np.roll(w.mean(1),d)[:,None]*[np.cos(a),np.sin(a)];o+=w*fade(n,.45+R.uniform(0,.3),r)
    o=filt(o,'low',1500+1500*dyn,1);return o/np.sqrt(n_)*(db(-27+17*np.interp(t,[0,dur*.45,dur],crec)*dyn))[:,None]
# ---- sala y mesa ----
def sala(t60=3.3,sem=5):
    r=np.random.default_rng(sem);n=int(t60*1.25*SR);t=np.arange(n)/SR;y=np.zeros((n,2))
    for lo,hi,k in((60,250,1.1),(250,1000,1.),(1000,2500,.78),(2500,5000,.5),(5000,9000,.3)):
        z=sg.sosfilt(sg.butter(2,[lo,hi],'band',fs=SR,output='sos'),r.standard_normal((n,2)),axis=0);y+=z/z.std()*np.exp(-6.91*t/(t60*k))[:,None]*{60:.8,250:1.,1000:.8,2500:.42,5000:.18}[lo]
    y*=(1-np.exp(-t/.035))[:,None];
    for k in range(14):i=int(r.uniform(.012,.085)*SR);y[i,r.integers(2)]+=r.choice([-1,1])*r.uniform(1.5,4)*np.exp(-i/SR/.05)
    y=np.concatenate([np.zeros((int(.022*SR),2)),y]);return y/np.sqrt((y**2).sum(0))
class Mesa:
    # sitio: (izquierda-derecha, volumen dB, cuánta sala)
    S={'vn':(-.42,1,.3),'v2':(-.18,-3.5,.33),'va':(.2,-4,.33),'vc':(.42,-4,.3),'cb':(.5,-3,.25),'solo':(-.12,1,.32),'tr':(-.25,-3,.5),'fl':(.02,2,.36),'ob':(.12,0,.36),'cl':(.1,0,.36),'fg':(.2,-3,.36),'ar':(-.35,5,.3),'pz':(.35,1,.3),'lira':(-.2,8,.26)}
    def __init__(s,seg): s.n=int(seg*SR);s.p={}
    def pon(s,ins,t,x):
        b=s.p.setdefault(ins,np.zeros((s.n,2)));i=max(0,int(t*SR));m=min(len(x),s.n-i)
        if m>0:b[i:i+m]+=x[:m]
    def mezcla(s,lufs=-18,solo=None,t60=2.8):
        ir=sala(t60);o=np.zeros((s.n,2));e=np.zeros((s.n,2))
        for k,b in s.p.items():
            if solo and k not in solo:continue
            pa,v,w=s.S[k];g=db(v)*np.array([np.cos((pa+1)*np.pi/4),np.sin((pa+1)*np.pi/4)])*1.41;mid=b.mean(1,keepdims=True);x=(mid+.6*(b-mid))*g;o+=x*(1-.35*w);e+=x*w
        e=sg.fftconvolve(filt(e,'high',110,1),ir,axes=0)[:s.n];y=o+e*.95;y=filt(y,'high',32,1);y-=.22*sg.sosfiltfilt(sg.butter(1,[2200,4800],'band',fs=SR,output='sos'),y,axis=0)
        return y
def graba(y,f,lufs=-18,kb=160):
    y=y*fade(len(y),.01,2.5);sf.write('/tmp/m.wav',y/max(1,abs(y).max()),SR);r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','/tmp/m.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]);y=y/max(1,abs(y).max())*db(lufs-I);k=np.maximum(abs(y).max(1),1e-9);g=np.minimum(1,.8/sg.sosfiltfilt(sg.butter(1,12,'low',fs=SR,output='sos'),np.maximum(k,.8)));y=y*g[:,None];y=np.clip(y,-.97,.97)
    w=f[:-4]+'.wav';sf.write(w,y,SR);subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-b:a',f'{kb}k',f]);return y
