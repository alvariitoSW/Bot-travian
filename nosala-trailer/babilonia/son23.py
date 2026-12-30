# Música y mezcla de «No fue así». Usa los instrumentos del tráiler.
import sys,os,json;sys.path.insert(0,'/home/user/t/mon2')
from edl import E,TOT
src=open('/home/user/t/mon/son.py').read().split('# ============ A. la tormenta')[0].replace('from edl import E,TOT','').replace("VZ='/home/user/t/voz/'","VZ='/home/user/t/voz3/'")
exec(src);e=E
def golpe_p(t,k=1.,lejos=False):# aporrean el portón: madera, bronce y sala
    n=int(3.5*SR);q=np.arange(n)/SR;y=np.zeros(n)
    for d,a in((0,1),(.055,.6),(.12,.35)):
        i=int(d*SR);w=q[:n-i];y[i:]+=a*(np.sin(2*np.pi*np.cumsum(48*(1+1.1*np.exp(-w*30)))/SR)*np.exp(-w*7)+.5*np.sin(2*np.pi*131*w)*np.exp(-w*13)+.45*fil(rg.normal(size=n-i),120,1600)*np.exp(-w*26)+.10*(np.sin(2*np.pi*417*w)+.7*np.sin(2*np.pi*688*w))*np.exp(-w*5))
    y=np.tanh(y*1.5)*.55*k
    if lejos:y=fil(y,None,420)
    fx.pon(y,t,0);fx.pon(rev(y,NAVE,-5),t,0)
def gota(t,g=0,f=900):
    n=int(.5*SR);q=np.arange(n)/SR;y=np.sin(2*np.pi*np.cumsum(f*(1+.9*np.minimum(1,q*9)))/SR)*np.exp(-q*19)*.3;fx.pon(rev(np.concatenate([y,np.zeros(3*SR)]),NAVE,-2),t,g);fx.pon(y,t,g-6)
def atras(t0,d,g=0):# el tiempo que vuelve: todo al revés
    n=int(d*SR);y=(golpe(1,d)[:n]*.8+fil(rg.normal(size=n),300,5000)*np.exp(-np.arange(n)/SR*2.2)*.35)[::-1];mu.pon(y,t0,g);mu.pon(rev(np.concatenate([tambor(52,1.2,1),np.zeros(n)])[:n],NAVE,0)[::-1],t0,g);mu.pon(coro([57,58,63,64],d,.05,.05,0)*np.linspace(.2,1.2,n)[:,None]**2,t0,g)
G1=[1.2,3.6,6.4];G2=[.8-.3,2.6-.3,5-.3];G5=[2.2-.3];G6=[.8-.2,2.6-.2,3.6-.2]
B=e['b1'];V_=e['pal'];P=e['p1'];
# palacio
amb('llama1',B+1.5,V_,-6,2,.6);amb('rumor1',B,V_,-16,2,.5,3,hi=260);amb('viento1',B,V_,-13,2,1,1,hi=500)
mu.pon(sub(33,V_-B+.6,4,1.2,1.4),B,0);mu.pon(cuerda([33,45],V_-B,6,1,420,0),B,0);mu.pon(agudo(76,V_-e['b2'],.7),e['b2'],-9)
for b,L in(('b1',G1),('b2',G2),('b5',G5),('b6',G6)):
    for t in L:golpe_p(e[b]+t,1. if b!='b1' else .8,b in('b1','b6'));gota(e[b]+t+.10,-3 if b in('b1','b6') else -16,700+rg.random()*400)
for i in range(4):s('jadeo2',e['b5']+.3+i*2.6,-17,.4,tono=.7,hi=1500)# el que respira al fondo
TE=[(0,57),(1.5,64),(3,60),(4.5,59),(6,57),(8,52)]
for q,m in TE:mu.pon(lira(m,4,.25,.8),e['b2']+.4+q*1.1,-6,.2)
mu.pon(sube(3.2,1.),e['b6']+2.4,-6);s('agua2',V_-.35,-2,tono=.55,hi=1200)
# la vasija
amb('brasas1',V_-3,P,-4,2,1);amb('llama1',V_-3,P,-6,2,1)
v0=V_-4.45;p2=v0+6.9;p3=v0+12.2
Q=[(0,57),(1,64),(1.5,62),(2,60),(3,59),(4,57),(5,60),(5.5,62),(6,64),(7,57)]
for q,m in Q:
    t=v0+1.0+q*.72
    if t<p2:mu.pon(lira(m,2.4,.35,.8),t,-6,.1)
for i in range(16):
    t=v0+1+i*.36
    if t<p2:mu.pon(marco(.5 if i%2==0 else .28,i%2==1),t,-11)
u=p2+2.95
for i in range(18):mu.pon(tambor(66,.6,.2+.8*i/18),p2+.3+2.5*(i/18)**.8,-7)
mu.pon(sube(2.7,1.1),p2+.2,-4);mu.pon(golpe(1,4.),u,-1);mu.pon(np.sin(2*np.pi*2960*np.arange(3*SR)/SR)*np.exp(-np.arange(3*SR)/SR*.9)*.04,u,-4)
for i in range(6):s(f'piedra{i%4+1}',u+.05+i*.42,-4-i*2,rg.uniform(-.6,.6),tono=.6)
# tema de los remos: el que vuelve cuando graba el nombre de su amigo
R_=[(0,57),(1,64),(2,69),(3,67),(3.5,65),(4,64),(5,60),(6,62),(7,64),(8,53),(9,60),(10,65),(11,64),(11.5,62),(12,60),(13,59),(14,57)]
def tema(t0,k,fin,g=0,cor=True):
    for q,m in R_:
        t=t0+q*k
        if t<fin:mu.pon(lira(m,4.2,.4,.95),t,-4+g,-.1);
        if t<fin and q in(0,4,8,12):mu.pon(lira(m-12,4,.2,.7),t,-7+g,.2)
    if cor:
        for ms,a in(([45,57,60,64],0),([41,57,60,65],4),([45,53,60,65],8),([40,56,59,64],12)):
            t=t0+a*k
            if t<fin-.5:d=min(4*k+1,fin-t+1);mu.pon(cuerda(ms,d,.8,1,1500),t,1+g);mu.pon(coro(ms[1:],d,1,1,0),t,-6+g)
tema(p3+.5,.86,P+3.5);amb('ola2',p3+.5,P+4.6,-8,2,1,hi=2500)
for i in range(14):s('chasca'+str(i%8+1),p3+1+i*.31,-8,tono=.7)
# la playa
Z=e['b4'];amb('orilla2',P,e['r1'],-4,1,.1);amb('noche',P,e['r1'],-3,1,.1);s('vadea1',P+.5,-7);s('lena2',P+2.6,-8,tono=.8)
amb('llama1',e['p2'],e['r1'],0,.4,.05);mu.pon(sub(33,e['r1']-e['p2'],3,.05,.8),e['p2'],-3);mu.pon(agudo(81,e['r1']-e['p2'],.7),e['p2'],-8)
for t,h in((.75,0),(.93,-6),(1.1,-11)):
    n=int(1.6*SR);q=np.arange(n)/SR;y=sum(a*np.sin(2*np.pi*f*q)*np.exp(-q*d_) for f,a,d_ in((4210,1,7),(6890,.6,9),(9350,.4,12)))*.12;fx.pon(rev(np.concatenate([y,np.zeros(2*SR)]),SALA,-8),e['p4']+t,h);fx.pon(y,e['p4']+t,h)
for t in(1.0,4.8):s('latido1',e['p5a']+t,-3,hi=300)
def vuelta(id,d,i):
    t=e[id];golpe_p(t,1.1);mu.pon(golpe(.8,3),t,-2);atras(t+.15,d-.15,1 if i else -1)
    for g in((1.1,) if not i else(1.1,2.2,3.2)):
        if g<d:golpe_p(t+g,.7,True)
vuelta('r1',3.0,0);vuelta('r2',4.2,1)
for a,b in(('p5b','r2'),('p5c','p8')):amb('llama1',e[a],e[b],0,.05,.1);amb('noche',e[a],e[b],-5,.05,.3,9);mu.pon(sub(33,e[b]-e[a],.2,.05,.7),e[a],-4)
for i in range(6):s('latido1',e['p5c']+.2+i*1.15,-1-i*.6,hi=260)
# lo dice, y graba el nombre
W=e['p8'];amb('llama1',W,e['p9'],-3,.3,.6);amb('noche',W,e['p9'],-8,.4,.6,4);tema(W-.6,.98,e['p9']+4.5,1.5)
rs=np.random.default_rng(3)
for i in range(22):# la hoja en la madera
    n=int((.16+.16*rs.random())*SR);q=np.arange(n)/n;y=fil(rs.normal(size=n),900,5200)*np.sin(np.pi*q)**.6*(1+.8*np.sign(np.sin(q*n/SR*2*np.pi*(46+20*rs.random()))))*.16;fx.pon(y,W+.15+i*.33+rs.random()*.06,-1,.1)
amb('orilla1',e['p9'],Z,-1,.8,.6);amb('ola5',e['p9']+1.6,Z+.5,-4,1.2,1)
# la puerta se abre
F=e['fin'];amb('llama1',Z,F,-8,.4,.05);mu.pon(sub(33,F-Z,1,.02,1.2),Z,0);golpe_p(Z+.2,1.2);
n=int(4.8*SR);q=np.arange(n)/SR;cr=fil(rg.normal(size=n),70,700)*(.4+.6*np.abs(np.sin(2*np.pi*np.cumsum(9+7*np.sin(q*2.1))/SR))**8)*np.sin(np.pi*q/4.8)*.5;fx.pon(rev(cr,NAVE,-4),Z+.9,2);fx.pon(cr,Z+.9,-2)
for ms,t,d in(([45,57,60,64],Z+.8,4.2),([41,53,57,60,65],Z+4.2,4),([40,52,59,64,68],Z+7.6,3.4),([45,57,60,64,69],Z+10.6,F-Z-10.6)):mu.pon(cuerda(ms,d+.6 if t+d<F-.5 else d,1.2,.6 if t+d<F-.5 else .02,2200),t,4);mu.pon(coro(ms[1:],d+.6 if t+d<F-.5 else d,1.2,.6 if t+d<F-.5 else .02,0),t,0)
amb('viento1',Z+1,F,-4,2,.02);mu.pon(sube(F-e['b7'],1.),e['b7'],-3)
for i in range(6):s('latido1',e['b3']+i*1.35,-2+i,hi=260)
gota(F+1.0,4,640);mu.pon(golpe(1.1,6),F+2.2,0);mu.pon(coro([45,52,57,60,64],6,.3,3.5,0),F+2.2,0);mu.pon(cuerda([33,45,52],6,.2,3.5,900),F+2.2,1)
for t,m in((0,57),(.12,64),(.24,69),(1.8,67),(2.5,64),(3.6,57)):mu.pon(lira(m,4,.4,.9),F+2.2+t,-4)
for q in json.load(open('voces3.json')):voz(q['f'],e[q['en']]+q['t'],q.get('g',0),q.get('ini',0),q.get('fin'),{'sala':SALA,'gruta':GRUTA,'nave':NAVE,None:None}[q.get('sala')],q.get('gs',-14),q.get('lo',75),q.get('hi'),q.get('pan',0),q.get('cerca',0))
AU=np.interp(np.arange(N)/SR,[0,e['pal'],e['pal']+1,e['p1'],e['r1']-.05,e['r1'],e['p5b'],e['p8']-1,e['p8']+1,e['p9']+4,Z,TOT],[2.5,2,3.5,3.5,3.5,0,3.5,3.5,5,5,1,1]);mu.b*=(10**(AU/20))[:,None];fx.b*=10**(2.5/20)
cola='mub=mu.b+rev'+open('/home/user/t/mon/son.py').read().split('mub=mu.b+rev',1)[1];exec(cola.replace('mezcla.wav','mezcla3.wav'))
