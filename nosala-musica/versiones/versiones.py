"""Versiones de la música de Suno. La base (timbres y armonía) es su audio, separado en capas; las melodías nuevas salen de su frase con operaciones exactas:
 frase en grados de la escala dórica de re:  re sol la sol la | sol fa mi | do re fa mi re  =  0 3 4 3 4 | 3 2 1 | -1 0 2 1 0
 espejo x -> 4-x · del revés x[n] -> x[N-n] · tiempo por 2, por 3 o por 1/2 · otra escala (el mismo grado, otra nota) · eco a distancias áureas
 encaje: de todas las transformaciones y momentos posibles se queda la que mejor consuena con las notas que Suno toca ahí (transcritas con basic-pitch)."""
import sys,json,os;os.chdir(os.path.dirname(os.path.abspath(__file__)));from orquesta import *
S='suno/';DOR=(0,2,3,5,7,9,10);FRI=(0,1,3,5,7,8,10);PHI=(1+5**.5)/2
TEMA=[(0,1.5),(3,.5),(4,4),(3,1),(4,1),(3,1.5),(2,.5),(1,4),(None,2),(-1,1),(0,1.5),(2,.5),(1,1),(0,4)]  # (grado, tiempos)
espejo=lambda M,e=4:[(None if g is None else e-g,d) for g,d in M]
reves=lambda M:M[::-1]
tiempo=lambda M,k:[(g,d*k) for g,d in M]
sube=lambda M,k:[(None if g is None else g+k,d) for g,d in M]
def alt(g,base,esc=DOR): return base+12*(g//7)+esc[g%7]
def seg(f,a,b): x,s=sf.read(S+f,start=int(a*SR),stop=int(b*SR),always_2d=True);return x
def rms(x): return np.sqrt((x**2).mean()+1e-12)
def niebla(x,k,win=.35,sem=1):
    """estira k veces sin ataques: se guardan las alturas (módulos) y se barajan las fases"""
    r=np.random.default_rng(sem);n=int(win*SR)//2*2;w=(1-np.linspace(-1,1,n)**2)**1.25;h=n//2;N=int(len(x)*k/h);o=np.zeros((N*h+n,2));p=0.
    for i in range(N):
        j=int(p);c=x[j:j+n]
        if len(c)<n:c=np.vstack([c,np.zeros((n-len(c),2))])
        F=np.fft.rfft(c*w[:,None],axis=0);F=abs(F)*np.exp(1j*r.uniform(0,2*np.pi,(len(F),1)));o[i*h:i*h+n]+=np.fft.irfft(F,axis=0)*w[:,None];p+=h/k
    o=o[n//2:N*h];e=np.sqrt(np.maximum(sg.oaconvolve((o**2).mean(1),np.hanning(4*SR)/(2*SR),'same'),1e-12));return o*((np.median(e)/np.maximum(e,.15*np.median(e)))**.7)[:,None]  # nivel parejo: sin oleadas de ruido
def tono(x,st): v=2**(st/12);return en(x,np.arange(int(len(x)/v)-2)*v)
def cierra(x,L,X=5):
    """un tramo de base de L segundos que empalma consigo mismo"""
    n,q=int(L*SR),int(X*SR);assert len(x)>=n+q,(len(x)/SR,L);t=np.linspace(0,np.pi/2,q)[:,None];y=x[q:q+n].copy();y[-q:]=y[-q:]*np.cos(t)+x[:q]*np.sin(t);return y
def nivel(x,d,f=150): return x*db(d)/rms(filt(x,'high',f,1)) if abs(x).max()>0 else x
class V:
    def __init__(s,L,beat): s.L=L;s.b=beat;s.capas=[];s.m=Mesa(L*2);s.dib=[]
    def base(s,x,d): s.capas.append(nivel(x[:int(s.L*SR)],d))
    def canta(s,ins,M,t0,base,dyn=.5,esc=DOR,beat=None,vib=0,dibuja=True,crec=(.8,1.05,.7)):
        b=beat or s.b;t=t0;ant=None;D=[(g,d*b) for g,d in M]
        for i,(g,d) in enumerate(D):
            if g is not None:
                m=alt(g,base,esc);l=ant is not None;fin=i+1==len(D) or D[i+1][0] is None
                s.m.pon(ins,t-.05+R.normal(0,.012),sost(ins,m,d+(.06 if not fin else 0),dyn*(1.04 if d>2*b else .94),l,desde=ant,vib=vib,r=.9 if fin else .25,crec=crec if d>2*b else (.95,1,.95),a=.16 if not l else None));ant=m
                if dibuja:s.dib.append([round(t,2),round(d,2),m,ins])
            else:ant=None
            t+=d
        return t
    def pulsa(s,M,t0,base,dyn=.45,esc=DOR,beat=None,ins='lira',eco=(),dibuja=True):
        b=beat or s.b;t=t0
        for g,d in M:
            if g is not None:
                m=alt(g,base,esc);x=lira(m,dyn+R.normal(0,.02)) if ins=='lira' else toque(ins,m,dyn+R.normal(0,.02),2.5)
                s.m.pon(ins,t+R.normal(0,.012),x)
                if dibuja:s.dib.append([round(t,2),round(d*b,2),m,ins])
                for k,(dt,v) in enumerate(eco):s.m.pon(ins,t+dt,filt(x,'low',2600/(k+1.3),1)*v)
            t+=d*b
        return t
    def fin(s,f,mel=-3.,lufs=-18,limpia=None,t60=3.4):
        n=int(s.L*SR);y=s.m.mezcla(t60=t60);w=np.zeros((n,2));np.add.at(w,np.arange(len(y))%n,y);B=sum(s.capas) if s.capas else 0
        e=np.sqrt(np.maximum(sg.oaconvolve((filt(w,'high',150,1)**2).mean(1),np.ones(SR//2)/(SR//2),'same'),0));act=e>e.max()*.12;rw=np.sqrt((e[act]**2).mean());w*=db(mel)*rms(filt(B,'high',150,1))/rw
        o=B+w;o=filt(np.vstack([o]*3),'high',30,1)[n:2*n];p=int(.15*SR);z=np.vstack([o[-p:],o,o[:p]]);k=abs(z).max();sf.write(f'/tmp/v{f}.wav',z/k*.7,SR);r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f'/tmp/v{f}.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]);z=z/k*.7*db(lufs-I)
        pk=abs(z).max();z=np.where(abs(z)>.7,np.sign(z)*(.7+.25*np.tanh((abs(z)-.7)/.25)),z);os.makedirs('ver',exist_ok=True);sf.write(f'ver/{f}.wav',z,SR);json.dump(dict(L=n/SR,notas=s.dib),open(f'ver/{f}.json','w'));print(f,'vuelta',round(n/SR,4),'pico',round(float(pk),2),flush=True)
CONS={0:.6,1:-2.2,2:-.35,3:1,4:1,5:.4,6:-.8,7:1,8:.8,9:.9,10:-.2,11:-1.6}
def encaja(tr,a,L,cand,t0s,beat,base):
    """tr: notas de Suno del tramo [a,a+L]. Devuelve la mejor (nota, momento) de todas las candidatas; pesa consonancia y castiga pisar sus ataques"""
    N=[(x[0]-a,x[1]-a,x[2],x[3]) for x in json.load(open(S+tr)) if x[1]>a-1 and x[0]<a+L];best=None;n=0
    for nom,M in cand:
        for t0 in t0s:
            t=t0;s=0;T=0
            for g,d in M:
                d*=beat
                if g is not None:
                    m=alt(g,base)
                    for x in N:
                        ov=min(x[1],t+d)-max(x[0],t)
                        if ov>.05:s+=CONS[abs(m-x[2])%12]*ov*x[3]*(1.4 if x[2]>=57 else .6);T+=ov*x[3]
                        if x[2]>=60 and abs(x[0]-t)<.35 and x[3]>.5:s-=.12
                t+=d
            n+=1;q=s/max(T,1e-3)
            if best is None or q>best[0]:best=(q,nom,M,t0)
    return best,n
CAND=[('original',TEMA),('espejo',espejo(TEMA)),('del revés',reves(TEMA)),('espejo del revés',espejo(reves(TEMA)))]
CAND+=[(n+', una tercera arriba',sube(M,2)) for n,M in CAND]
def camino():
    a,L=13.,79.2;b=1.1;v=V(L,b);v.base(cierra(seg('calma1-other.wav',a-5,a+L)+seg('calma1-bass.wav',a-5,a+L),L),-22)
    q,n=encaja('calma1.json',a,L,CAND,np.arange(20,L-30,.55),b,62);print('camino',n,'encajes; gana',q[1],round(q[0],2),q[3]);v.canta('solo',q[2],q[3],74,.46,vib=5)
    q2,_=encaja('calma1.json',a,L,[c for c in CAND if c[0]!=q[1]],[t for t in np.arange(0,L,.55) if t+26.4<q[3] or q[3]+26<t<L-27] or [0],b,62);print('  y',q2[1],round(q2[0],2),q2[3]);v.canta('fl',q2[2],q2[3],62,.42,vib=5);v.fin('camino',-4)
def peligro():
    b=60/92;L=80*b;v=V(L,b);k=1.0;v.base(cierra(seg('tema2-bass.wav',118,118+L+5.2),L),-23);v.base(filt(cierra(tono(seg('tema2-other.wav',128,160),-12),L),'low',1100,1),-27)
    d,_=sf.read(S+'tema2-drums.wav');e=np.maximum(sg.oaconvolve((d**2).mean(1),np.ones(441)/441,'same'),0)**.5;H=[]
    e2=e.copy()
    while len(H)<14:
        i=int(np.argmax(e2));H.append(i);e2[max(0,i-SR):i+SR]=0
    hits=[]
    for i in H:
        j=max(0,i-int(.05*SR));w=d[j:j+int(1.1*SR)];o=np.argmax(abs(w).max(1)>.15*abs(w).max());w=w[max(0,o-60):];hits.append(w/abs(w).max()*fade(len(w),.001,.5))
    br=lambda h:float((np.fft.rfftfreq(len(h),1/SR)*(X:=abs(np.fft.rfft(h.mean(1)))**2)).sum()/X.sum());hits.sort(key=br);G,M_,A_=hits[0],hits[3],hits[7]  # grave, medio y seco: siempre los mismos tres
    n=int(L*SR);p=np.zeros((n+2*SR,2));PAT=[(0,1),(1.5,.35),(2,.5),(3,.8),(4,.45)]
    for c in range(16):
        for t,g in PAT+([(4.5,.4)] if c%4==3 else []):
            if c%8==7 and t<3:continue
            h=G if g>.7 else M_ if g>.42 else A_;i=int((c*5+t)*b*SR+R.normal(0,200))%n;p[i:i+len(h)]+=h*g*(.75+.25*np.sin(np.pi*(c+.5)/16))
    p[:2*SR]+=p[n:];v.base(filt(p[:n],'low',5000,1),-23)
    cel=[(0,.5),(0,.5),(3,.5),(4,.5),(3,.5),(None,.5),(1,.5),(0,1.5)]   # la cabeza de la frase, a la mitad de tiempo, en frigio
    for c in range(16):
        if c%4!=3:v.pulsa(cel if c%2==0 else espejo(cel),c*5*b,50,.55,FRI,ins='pz',dibuja=c<8)
    v.canta('tr',tiempo(espejo(TEMA)[:8],2),20*b,50,.46,FRI);v.canta('vc',tiempo(TEMA[9:],1.5),60*b,50,.5,FRI);v.canta('cb',[(0,20),(1,20),(0,40)],0,38,.45,FRI,dibuja=False);v.canta('va',[(4,18),(None,2),(5,10),(4,10)],40*b,50,.34,FRI,dibuja=False);v.fin('peligro',-1)
def dioses():
    # Suno en canon consigo mismo: a su velocidad y, a la vez, al doble de lento y una octava abajo; encima, la frase en 1, 2 y 3 veces su tiempo
    L=96.;b=1.0;v=V(L,b);v.base(cierra(seg('tema1-other.wav',58,58+L+5.2),L),-24);v.base(filt(cierra(tono(seg('tema1.wav',78,132),-12),L,6),'low',2600,1),-23);y=niebla(tono(seg('tema1-other.wav',2,18),12),6.6,.5,5);v.base(filt(cierra(np.vstack([y]*2),L,8),'high',700,1)*(.6+.4*np.sin(2*np.pi*np.arange(int(L*SR))/SR/16))[:,None],-34)
    M=TEMA;v.canta('vn',M,6,74,.42);v.canta('vn',espejo(M),50,74,.5);v.canta('tr',tiempo(M,2),6,50,.44);v.canta('vc',tiempo(M,3),6,38,.5);v.fin('dioses',-3,t60=5.5)
def hoguera():
    L=90.;b=1.2;v=V(L,b);f=lambda x:x-.55*sg.sosfiltfilt(sg.butter(1,[300,2400],'band',fs=SR,output='sos'),x,axis=0)
    v.base(f(cierra(seg('calma2-other.wav',HO,HO+L+5.2)*.8+seg('calma2-bass.wav',HO,HO+L+5.2),L)),-24);v.pulsa(tiempo(reves(TEMA),1.5),4,74,.3,eco=[(b*1.5/PHI,.3)]);v.pulsa(tiempo(TEMA[9:],2),62,74,.27,eco=[(b*2/PHI,.3)]);v.fin('hoguera',-8)
HO=100
def cueva():
    L=72.;b=1.3;v=V(L,b);v.base(filt(cierra(tono(seg('tema2-other.wav',4,44)+.8*seg('tema2-bass.wav',4,44),-12),L),'low',1500,1),-23)
    ec=[(.9*sum(PHI**-j for j in range(k+1)),.62**(k+1)) for k in range(6)]
    v.pulsa(tiempo(espejo(TEMA)[:5],1.6),5,62,.5,eco=ec);v.pulsa(tiempo(espejo(TEMA)[5:8],2),30,62,.44,eco=ec);v.pulsa(tiempo(reves(TEMA)[:5],1.5),48,62,.46,eco=ec);v.fin('cueva',-2,t60=6)
def travesia():
    a,L=96.,66.;b=1.0;v=V(L,b);v.base(cierra(seg('tema1.wav',a-5,a+L),L),-20)
    q,n=encaja('tema1-other.json',a,L,CAND,np.arange(2,L-26,.5),b,62);print('travesia',n,'encajes; gana',q[1],round(q[0],2),q[3]);v.canta('vn',q[2],q[3],74,.72);v.canta('tr',q[2],q[3],50,.62,dibuja=False)
    R0=[t for t in np.arange(0,L-24,.5) if abs(t-q[3])>=25]
    if R0:q2,_=encaja('tema1-other.json',a,L,[c for c in CAND if c[0]!=q[1]],R0,b,50);print('  y',q2[1],round(q2[0],2),q2[3]);v.canta('vc',q2[2],q2[3],50,.6)
    v.fin('travesia',-3)
if __name__=='__main__':
    for f in sys.argv[1:]:globals()[f]()
