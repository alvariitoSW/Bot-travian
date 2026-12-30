# Música, efectos y mezcla del tráiler. Todo sintetizado aquí o sacado de los sonidos del juego. python son.py
import numpy as np,soundfile as sf,glob,sys
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from edl import E,TOT
SR=48000;N=int((TOT+.5)*SR);rg=np.random.default_rng(7)
S='/mnt/project-files/nosala/trailer/de-supervivencia/sonidos/';VZ='/home/user/t/hq/'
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
e=E
# ============ A. la tormenta ============
fx.pon(fil(rg.normal(size=(int(9.2*SR),2)),700,9000)*.05*(1+.4*np.sin(np.arange(int(9.2*SR))/SR*1.3))[:,None],0,-2,0,.8,.02)
amb('rumor1',0,8.6,0,.8,.03);amb('viento1',0,8.6,3,.6,.03,2);amb('ola1',.6,8.6,5,.5,.03);amb('ola3',3.2,8.6,5,.2,.03)
def trueno(t,g=0,v=5):
    n=int(v*SR);q=np.arange(n)/SR;y=fil(rg.normal(size=(n,2)),25,420)*(np.exp(-q*1.1)*(1+.9*np.sin(q*9+rg.random()*6)*np.exp(-q)))[:,None]+.5*fil(rg.normal(size=(n,2)),900,7000)*np.exp(-q*16)[:,None];fx.pon(np.tanh(y*2.2)*.55,t,g)
for t,g in((.75,-2),(2.95,-5),(4.7,-6),(6.15,-7)):trueno(t,g)
mu.pon(sub(33,9,1.5,.05,1.2),0,0);mu.pon(cuerda([45,46],8.6,5,.05,900,6),0,-2)
CR=e['t2']+3.55
for f,t in(('escudo2',CR),('cae1',CR+.05),('lena1',CR+.02),('lena2',CR+.14),('chasca3',CR+.2)):s(f,t,3,tono=.6)
fx.pon(golpe(1.,2),CR,-3);trueno(CR,1,1.0)
# ============ bajo el agua ============
a=e['t3'];b=e['d1'];fx.pon(golpe(.9,3),a,-3);fx.pon(fil(rg.normal(size=(int((b-a)*SR),2)),40,260)*.16,a,0,0,.02,.8);s('agua2',a,2,tono=.5,hi=900);s('agua4',a+.2,0,tono=.45,hi=700)
for i in range(5):s('latido1',a+.7+i*.98,3-i*1.6,hi=300)
mu.pon(coro([45,52,57],b-a+1.5,2.2,1.6,1),a+.3,-5);mu.pon(sub(33,b-a+.4,1,1),a,-3)
# ============ B. despertar ============
c=e['d1'];d=e['vas'];amb('dia',c+.5,d-.4,1,2.2,1.2);amb('orilla1',c+.7,e['l1'],0,1.6,1.);amb('ola2',c+1.4,e['l1']+1,-3,1.5,1);amb('orilla2',e['j1'],e['l2'],-2,.6,.8,.5)
for f,t,p in(('gaviota1',c+2.4,-.5),('gaviota3',c+5.3,.6),('gaviota2',e['d2']+1.,.3),('gaviota4',e['j1']+1.8,-.4)):s(f,t,-7,p)
s('jadeo2',c+.9,-6);s('jadeo4',c+2.3,-10)
# tema de la lira: modo de re sobre la
BPM=60/72;tt=c+3.0
TEMA=[(0,57),(.5,64),(1,69),(1.5,67),(2,64),(3,60),(3.5,62),(4,64),(5,57),(5.5,62),(6,65),(6.5,64),(7,62),(8,55),(8.5,62),(9,67),(9.5,65),(10,64),(11,60),(11.5,59),(12,57),(12.5,64),(13,69),(13.5,72),(14,71),(14.5,69),(15,67),(16,53),(16.5,60),(17,65),(17.5,69),(18,67),(18.5,65),(19,64),(20,52),(20.5,59),(21,64),(21.5,68),(22,71),(22.5,68),(23,64),(24,57),(24.5,64),(25,69),(25.5,76),(26,74),(26.5,72),(27,71),(28,69),(29,64),(30,57)]
for q,m in TEMA:
    t=tt+q*BPM+rg.normal()*.008
    if t<d-1.2:mu.pon(lira(m,3.4,.45,.9 if q%1==0 else .65),t,-5,-.15+.3*rg.random())
L=e['l1']
for ms,t,dd in(([45,57,60,64],L-.5,4.2),([41,57,60,65],L+3.3,4.0),([43,55,59,62],L+6.9,3.9),([45,57,60,64],L+10.4,4.),([41,57,60,65],L+14,4),([40,56,59,64],L+17.6,3.4),([45,57,60,64],L+20.6,d-L-21.2)):
    mu.pon(cuerda(ms,dd+1.2,1.3,1.4,1500),t,1.5);mu.pon(coro([m for m in ms if m>50],dd+1.2,1.6,1.5,0),t,-6)
mu.pon(sub(33,7,1.5,2,.8),L-.4,-4)
for i in range(6):s(f'paso{i%5+1}',e['j1']+.25+i*.62,-9,.05)
for i in range(6):s(f'corre{i%5+1}',e['j3']+.1+i*.33,-7,.1)
for i in range(6):s(f'paso{i%5+1}',e['l2']+.2+i*.6,-12,lo=300)
s('viento1',e['l1'],-4);s('viento1',e['l2'],-4)
s('llama1',e['j5']+2.2,-14)
# ============ D. la vasija ============
v=e['vas'];amb('llama1',v,v+12.6,3,.4,.05);amb('brasas1',v,v+12.6,0,.4,.05)
for i in range(9):s(f'chasca{i%8+1}',v+.4+i*1.27+rg.random()*.5,-6,rg.uniform(-.5,.5))
P=[(0,57),(.75,60),(1.,59),(1.5,57),(2.25,64),(3,62),(3.75,60),(4,59),(4.5,57),(5.25,52)]
for r in range(2):
    for q,m in P:
        if r*6+q<9.6:mu.pon(lira(m-12*(r==1 and q<1),1.6,.25,.8),v+.5+(r*6+q)*.70,-7,.1)
for i in range(12):mu.pon(marco(.6 if i%2==0 else .35,i%2==1),v+.5+i*.70,-8)
for i in range(26):
    u=i/26;t=v+8.6+2.35*(1-(1-u)**1.35) if 0 else v+8.6+2.3*u;mu.pon(marco(.4+.8*u,i%3==1),t,-6);mu.pon(tambor(70,.6,.25+.6*u),t,-8)
mu.pon(sube(2.35,1.1),v+8.6,-3)
G=v+10.95;mu.pon(golpe(1.1,3.5),G,0);s('carne2',G,3,tono=.7);s('lena3',G,3,tono=.7);s('muere1',G+.12,4,tono=.52);s('muere2',G+.3,0,tono=.45);mu.pon(cuerda([45,46,51,52],1.7,.02,1.3,3500,9),G,2)
# ============ E. la noche ============
n=e['n1'];f=e['f1'];amb('noche',n,f,4,1.5,.4);amb('ola4',n,n+5,2,.5,2.5);amb('rumor1',n,e['n6'],-5,1,1);amb('tension1',e['n3'],e['n6'],0,2,.2)
mu.pon(sub(33,e['v1']-n,2,.1,1.2),n,0);mu.pon(sub(28,e['v1']-e['n4'],1,.1,1),e['n4'],-2)
mu.pon(agudo(81,e['n4']-n,.8),n,-6);mu.pon(agudo(82,e['v1']-e['n4'],1),e['n4'],-4);mu.pon(cuerda([45,46],e['v1']-e['n3'],5,.05,700,3.2),e['n3'],0)
for t in(.48,.90,1.83,2.23,2.63):
    t=e['n2']+t-.1-.0;s('piedra1' if t%1<.5 else 'piedra3',t,8);x=lee(S+'piedra2.wav');fx.pon(rev(np.concatenate([x,np.zeros(3*SR)]),NAVE,-6),t,6)
for t in(1.0,1.42,3.2,3.6):x=lee(S+'piedra4.wav');fx.pon(rev(np.concatenate([x,np.zeros(3*SR)]),NAVE,-4),e['n3']+t,0,.6)
for i in range(5):s('latido1',e['n4']+i*1.25,-2+i*.5,hi=400)
for i in range(5):s('latido1',e['n5']+.3+i*.8,1+i*.6,hi=500)
s('jadeo1',e['n5']+1.7,-4);s('siseo2',e['n5']+.9,-2,-.6);s('siseo3',e['n5']+2.2,-1,.6);s('grito_e2',e['n6']+.45,2,tono=.8)
mu.pon(sube(e['v1']-e['n5'],1.3),e['n5'],-3)
# el recuerdo
r=e['v1'];mu.pon(golpe(1,3.5),r,-1);q=np.arange(int(3.5*SR))/SR;mu.pon(np.sin(2*np.pi*2960*q)*np.exp(-q*.6)*.05,r,-2)
for i in range(13):
    t=r+.45+i*.20+.62
    if t<r+3.3:s(['carne1','carne2','carne3'][i%3],t,1,rg.uniform(-.5,.5),tono=.8,hi=2500);s(f'piedra{i%4+1}',t+.01,0,rg.uniform(-.5,.5),tono=.6,hi=2600)
s('herida1',r+1.1,-3,hi=2500);s('herida3',r+2.2,-3,hi=2000);s('jadeo5',r+2.9,-3,hi=2000);mu.pon(coro([57,58,64],3.6,.4,.3,0),r,-3)
# el amigo muerto
h=e['n7'];mu.pon(coro([45,57,60],6.6,1.5,1.4,1),h,-4)
for t,m in((.6,69),(1.3,64),(2.3,60),(3.4,65),(4.1,64),(5.0,57)):mu.pon(lira(m,3.5,.2,.7),h+t,-7)
mu.pon(sub(33,6,1,.6,.8),h,-3)
# ============ F. todo encima ============
g=e['g1'];bt=60/132
i=0;t=f
while t<g-1.6:
    ac=i%8 in(0,3,6);mu.pon(tambor(52 if ac else 74,1.0,1.0 if ac else .5),t,4 if ac else -1,-.2 if i%2 else .2);ac and mu.pon(marco(1,False),t,0)
    if i%2:mu.pon(marco(.8,True),t,-1)
    if i%16==14:mu.pon(tambor(92,.4,.8),t+bt/4,-4)
    t+=bt/2;i+=1
for k in('f1','f2','f4','f3','f6','f5','f7','f8'):mu.pon(golpe(.9,1.8),e[k],-1)
for ms,k,k2 in(([33,45,46,52],'f1','f4'),([36,48,51,55],'f4','f6'),([34,46,50,53],'f6','f7'),([40,52,56,59],'f7',None)):
    dd=(e[k2] if k2 else g-1.0)-e[k];mu.pon(cuerda(ms,dd+.1,.05,.1,2600,132/60*2),e[k],0);mu.pon(coro([m+12 for m in ms[1:]],dd+.1,.1,.1,0),e[k],1)
amb('viento1',f,g-1.2,0,.1,.1)
for i in range(7):s(f'patas{i%5+1}',e['f1']+i*.2,-1+i*.5,-.3+.05*i)
s('grito_e1',e['f1']+1.0,3);s('tajo1',e['f2']+.22,3);s('escudo1',e['f2']+.45,2);s('grito_e3',e['f2']+.5,1,.4);s('siseo1',e['f4']+.2,0);s('grito_e4',e['f4']+.3,-1);s('jadeo3',e['f3']+.2,1);s('siseo4',e['f3']+.6,4,-.5)
s('grito_e5',e['f6']+.1,3,.3);s('tajo2',e['f6']+.3,3);s('escudo3',e['f6']+.55,3)
for i in range(5):s(f'corre{i+1}',e['f5']+i*.3,0);s(f'corre_e{i+1}',e['f5']+.12+i*.27,-1,-.5)
s('jadeo5',e['f5']+.5,1);s('tajo3',e['f7']+.2,3);s('carne3',e['f7']+.42,4);s('muere1',e['f7']+.48,1);s('cae2',e['f7']+.95,1);s('herida2',e['f8']+.02,3);s('cae1',e['f8']+.5,3);s('escudo4',e['f8']+.6,2);s('apaga1',e['f8']+.7,2)
mu.pon(sube(2.6,1.2),e['f5'],-3)
# ============ G. el alba ============
k=e['h2'];amb('dia',g+.4,k,-3,1.2,.15,8);amb('orilla3',g+.4,k,-3,1.,.2);s('gaviota2',g+1.0,-15,.6)
for t,m in((3.9,57),(4.5,64),(5.1,65)):mu.pon(lira(m,3,.2,.6),g+t,-8)
# ============ H. solo yo lo sé ============
z=e['fin'];amb('llama1',k,e['h1'],2,.05,.05);amb('noche',k,z,2,.05,.03);mu.pon(sub(33,z-k,.3,.01,1.2),k,0);mu.pon(cuerda([45,46,52],z-k,3.5,.01,1800,132/60*2),k,3);mu.pon(sube(z-k,1.5),k,0);mu.pon(coro([57,58,64,69],z-e['h1'],1.2,.01,0),e['h1'],3)
for i in range(4):s('latido1',k+.1+i*.62,3)
t=e['h1'];i=0
while t<z-.05:mu.pon(tambor(54 if i%3==0 else 76,.8,.6+.12*i*.5),t,3);t+=bt/2;i+=1
for i in range(9):s(f'corre{i%5+1}',e['h1']+i*.31,-1);s(f'corre_e{i%6+1}',e['h1']+.1+i*.29,-1,-.5)
s('grito_e1',e['h1']+1.2,1,-.5);s('grito_e4',e['h1']+2.1,2,-.3)
# ============ I. ¿quién hay ahí? ============
TI=z+3.3;mu.pon(golpe(1.25,6),TI,1);mu.pon(coro([45,52,57,60,64],6.3,.3,3.5,0),TI,1);mu.pon(cuerda([33,45,52],6,.2,3.5,900),TI,2);amb('ola5',z+.6,TOT,-3,1.2,2.5)
for t,m in((.0,57),(.10,64),(.2,69),(1.7,72),(2.4,71),(3.1,64),(4.2,57)):mu.pon(lira(m,4,.4,.9),TI+t,-4)
# ============ voces ============
import json;V=json.load(open('voces5.json'))
for q in V:voz(q['f'],e[q['en']]+q['t'],q.get('g',0),q.get('ini',0),q.get('fin'),{'sala':SALA,'gruta':GRUTA,'nave':NAVE,None:None}[q.get('sala')],q.get('gs',-14),q.get('lo',75),q.get('hi'),q.get('pan',0),q.get('cerca',0))
# ============ mezcla ============
AU=np.interp(np.arange(N)/SR,[0,E['d1'],E['d1']+2,E['vas']-.5,E['vas'],E['n1'],E['n7'],E['n7']+1,E['f1']-.05,E['f1'],E['g1'],E['fin'],TOT],[0,0,2,2,0,0,0,3,3,-1.5,0,1.5,1.5]);mu.b*=(10**(AU/20))[:,None]
AF=np.interp(np.arange(N)/SR,[E['f1']-.02,E['f1'],E['g1']-1.2,E['g1']],[0,5,5,0]);fx.b*=(10**(AF/20))[:,None]
mub=mu.b+rev(mu.b,SALA,-11);fxb=fx.b+rev(fx.b,GRUTA,-20)
# la voz abre hueco en lo demás
env=np.abs(vo.b).max(1);h=int(.05*SR);en=np.maximum.reduceat(env,np.arange(0,N,h));k=np.zeros(len(en));x=0
for i,a in enumerate(en):
    a=min(1,a/.10);x=a if a>x else x+(a-x)*.07;k[i]=x
k=np.interp(np.arange(N),np.arange(len(k))*h-.06*SR,k);du=(1-.62*k)[:,None];du2=(1-.40*k)[:,None]
B={'mus':mub*du*db(-3),'fx':fxb*du2*db(-3),'voz':vo.b*db(4.5)}
if len(sys.argv)>1:
    for n_,x in B.items():sf.write(f'q_{n_}.wav',x,SR)
m=sum(B.values());m=fil(m,28)
# limitador suave
def lim(m,te):
    p=np.abs(m).max(1);h=240;bl=np.maximum.reduceat(p,np.arange(0,N,h));bl=np.maximum(bl,np.r_[bl[1:],0]);bl=np.maximum(bl,np.r_[0,bl[:-1]]);g=np.minimum(1,te/(bl+1e-9));x=1
    for i in range(len(g)):x=g[i] if g[i]<x else x+(g[i]-x)*.03;g[i]=x
    return np.clip(m*np.interp(np.arange(N),np.arange(len(g))*h,g)[:,None],-te,te)
m=lim(m*db(-.5),.86);sf.write('mezcla5.wav',m[:int(TOT*SR)],SR)
for k_ in e:
    pass
print('pico',np.abs(m).max(),'rms',20*np.log10(np.sqrt((m**2).mean())))
