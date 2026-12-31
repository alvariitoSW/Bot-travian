# La mezcla de los doce segundos del capitán, con sonidos que ya tiene el juego (créditos: nosala/CREDITOS-SONIDOS.md y assets/sonido/LICENSE.txt).
#   python3 nosala/horno/prologo/mezcla.py salida.wav [singritos]      (hacen falta numpy, scipy y ffmpeg)
import numpy as np,subprocess,sys,json,pathlib
from scipy.signal import butter,sosfilt
SR=48000;D=12.0;N=int(SR*D);OUT=np.zeros((N,2));AMB=np.zeros((N,2));MAD=np.zeros((N,2));rng=np.random.default_rng(7);RA=pathlib.Path(__file__).resolve().parents[3];AS=str(RA/'assets/sonido')+'/';SJ=json.loads((RA/'nosala/datos/son.json').read_text())['s'];SB=(RA/'nosala/datos/son.bin').read_bytes()
_c={}
def lee(f,vel=1.0):
    k=(f,vel)
    if k not in _c:
        if '/' in f:dat=open(f,'rb').read()
        else:n,i=f.rsplit('_',1);o,l=SJ[n]['m'][int(i)];dat=SB[o:o+l]
        r=subprocess.run(['ffmpeg','-v','error','-i','-','-af',f'asetrate={int(48000*vel)},aresample=48000' if vel!=1 else 'aresample=48000','-ac','2','-f','f32le','-'],input=dat,capture_output=True).stdout
        x=np.frombuffer(r,'<f4').reshape(-1,2).astype(float).copy();x/=max(1e-6,np.sqrt((x**2).mean()))*10  # a −20 dB de media
        _c[k]=x
    return _c[k]
def fil(x,lo=None,hi=None,o=2):
    if hi:x=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x,axis=0)
    if lo:x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x,axis=0)
    return x
def pan(x,p):  # −1 izquierda, 1 derecha
    m=x.mean(1);a=(p+1)*np.pi/4;return np.stack([m*np.cos(a),m*np.sin(a)],1)*1.41
def env(P):return np.interp(np.arange(N)/SR,[a for a,_ in P],[b for _,b in P])[:,None]
db=lambda d:10**(d/20)
def pon(b,x,t,d,corta=None,at=.004,re=.03):
    x=x*db(d);i=int(t*SR);n=min(len(x),N-i)
    if corta:n=min(n,int((corta-t)*SR))
    if n<=0:return
    x=x[:n].copy();a=min(n,int(at*SR));x[:a]*=np.linspace(0,1,a)[:,None];r=min(n,int(re*SR));x[-r:]*=np.linspace(1,0,r)[:,None];b[i:i+n]+=x
def lazo(b,f,d,E=None,ini=0,**k):
    x=lee(f);x=x[int((ini+.07)*SR):];x=np.tile(x,(int(np.ceil(N/len(x))),1))[:N];x=fil(x,**k) if k else x;b+=x*db(d)*(env(E) if E else 1)
# lo que no calla
lazo(AMB,'temporal_0',-3,[(0,1),(2.6,1.15),(3.2,.75),(5.2,.7),(5.6,1.35),(7,1),(12,1)],ini=2)
lazo(AMB,'viento_0',-12,[(0,.8),(2.8,1.5),(4,1),(5.5,.7),(8.4,1.4),(12,.9)])
lazo(AMB,'lluvia_0',-17);lazo(AMB,'sordo_0',-10);lazo(MAD,'jarcia_0',-17);lazo(MAD,'cuaderna_0',-9,ini=3)
# la proa que cae, y el agua que corre por el pasillo hasta los pies
pon(OUT,fil(lee('golpemar_1',.78),hi=5000),5.36,5);pon(OUT,fil(lee('golpemar_0',.6),hi=900),5.40,4);pon(OUT,pan(lee('golpemar_3',.95),-.5),5.62,-4);pon(OUT,pan(lee('golpemar_2',1.0),.5),5.75,-5)
pon(OUT,fil(lee('ola_2'),hi=4500),1.6,-7,at=.8,re=.6);pon(OUT,fil(lee('ola_5'),hi=5000),7.7,-6,at=1.0,re=.8)
# truenos: llegan tarde y graves
pon(OUT,fil(lee('trueno_0'),hi=1500),3.0,-4,corta=8,re=2.4,at=.05);pon(OUT,fil(lee('trueno_2',.9),hi=700),6.9,-7,corta=9.6,re=1.2,at=.3);pon(OUT,fil(lee('trueno_3',.85),hi=1300),11.05,0,at=.08)
# la madera del barco cuando trabaja
for t,n,v,d,p in[(.55,0,.8,-9,-.3),(2.0,4,.7,-5,.2),(2.55,2,.62,-6,-.4),(4.75,3,.75,-8,.3),(5.55,4,.55,-1,0),(6.6,1,.7,-6,-.5),(7.6,0,.6,-6,.4),(8.35,2,.66,-6,0),(9.95,3,.5,-7,-.2),(11.3,1,.6,-8,.3)]:pon(MAD,pan(fil(lee(f'cruje_{n}',v),hi=5200),p),t,d,at=.02,re=.2)
# doscientos hombres: toletes, palas y aliento, cada uno a su aire
for k in range(5):
    t0=k*2.6
    for j in range(16):pon(MAD,pan(fil(lee(f'madera_{rng.integers(5)}',float(rng.choice([.6,.7,.8]))),hi=2600),rng.uniform(-.8,.8)),max(0,t0+.10+rng.normal(0,.09)),-19+rng.uniform(-4,2))
    for j in range(6):
        pon(OUT,pan(fil(lee(f'brazada_{rng.integers(4)}',float(rng.choice([.7,.8,.9]))),hi=3200),(-1)**j*rng.uniform(.4,.95)),max(0,t0+.12+rng.normal(0,.08)),-15,at=.05,re=.2)
        pon(OUT,pan(fil(lee(f'brazada_{rng.integers(4)}',float(rng.choice([.9,1.0]))),lo=500,hi=4200),(-1)**j*rng.uniform(.4,.95)),t0+1.05+rng.normal(0,.10),-21,at=.05,re=.3)
    if t0<9 or t0>9.9:
        for j in range(12):pon(OUT,pan(fil(lee(f'jadeo_{rng.integers(5)}',float(rng.choice([.72,.8,.88,.95]))),lo=180,hi=2600),rng.uniform(-.7,.7)),t0+.62+abs(rng.normal(0,.14)),-20+rng.uniform(-4,1),at=.05,re=.2)
# un aliento solo, el tuyo, cuando se apaga la luz; y otro al final
pon(OUT,fil(lee('aliento_1',.9),hi=4200),10.12,-11,at=.05,re=.2);pon(OUT,fil(lee('aliento_1',.84),hi=4200),11.35,-14,at=.05,re=.2)
# bajan las cosas: al taparse la primera luz queda la madera; al apagarse la segunda, casi nada
OUT_=OUT*env([(0,1),(6.1,1),(6.9,.7),(8.2,.6),(9.75,.6),(9.82,.45),(10.6,.5),(10.9,1),(12,1)])
MIX=AMB*env([(0,1),(6.1,1),(6.9,.62),(7.9,.6),(9.78,.58),(9.84,.34),(10.6,.36),(11.2,.9),(12,1)])*.5+OUT_*.5+MAD*env([(0,1),(6.1,1),(6.9,1.25),(9.8,1.0),(9.9,.7),(12,.9)])*.42
# los gritos: de muy lejos, sin palabras, y se cortan con su luz. Agua y ochenta metros por medio: sin agudos ni graves
if len(sys.argv)<3:
    G=np.zeros((N,2));lej=lambda f,v=1.:fil(lee(f,v),lo=420,hi=1700,o=3)
    pon(G,pan(lej(AS+'panico3.mp3',.96),.35),4.6,-9,corta=6.0,at=.4,re=.45)
    pon(G,pan(lej(AS+'panico1.mp3',.94),.62),8.05,-1,corta=9.8,at=.25,re=.012);pon(G,pan(lej(AS+'panico2.mp3',1.03),.70),8.7,0,corta=9.8,at=.25,re=.012);pon(G,pan(lej(AS+'panico3.mp3',1.08),.66),9.0,-1,corta=9.8,at=.05,re=.012)
    # eco corto del agua, que también se corta
    e=np.zeros_like(G)
    for d,g in[(.071,.35),(.113,.28),(.171,.2),(.26,.13)]:
        n=int(d*SR);e[n:]+=G[:-n]*g
    c=int(9.8*SR);w=int(.10*SR);e[c:c+w]*=np.linspace(1,0,w)[:,None];e[c+w:]=0;MIX+=(G+fil(e,hi=1300))*.5
MIX*=env([(0,0),(.12,1),(11.45,1),(11.98,0),(12,0)])
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-af','loudnorm=I=-19:TP=-1.5:LRA=14','-ar','48000',sys.argv[1]],input=MIX.astype('<f4').tobytes(),check=True)
