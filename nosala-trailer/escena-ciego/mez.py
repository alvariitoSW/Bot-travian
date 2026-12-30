# mezcla de «¿Quién hay ahí?». Voces: el gigante baja y crece; el soldado, de cerca.
import re,json,os
src=open('/home/user/t/mon/son6_cab.py').read();src=src[:src.index('\ne=E')]
src=re.sub(r"from edl6 import.*","TOT=69.0;MEZ=\"ci/mezcla.wav\"",src)
exec(src)
P=json.load(open('ci/plan.json'))
_c={}
def carga(f):
    x,sr=sf.read(('ci/alta/' if os.path.exists('ci/alta/'+f) else 'ci/')+f)
    if sr!=SR:x=resample_poly(x,SR//sr,1) if SR%sr==0 else np.interp(np.arange(0,len(x),sr/SR),np.arange(len(x)),x)
    return x
def dice(f,ini,fin,t,g,quien,pan=0,lej=0):
    if f not in _c:
        x=carga(f);r=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'));_c[f]=x/np.sqrt((x[r>r.max()*.12]**2).mean())*.13
    x=_c[f][int(ini*SR):int(fin*SR)].copy();k=int(.015*SR);x[:k]*=np.linspace(0,1,k);k=int(.1*SR);x[-k:]*=np.linspace(1,0,k)**2
    r=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'))+1e-5;c=np.clip((r/.13)**-.35,.5,1.8);c[r<.006]=1;x=x*np.convolve(c,np.ones(4800)/4800,'same')
    if quien=='c':
        q=2**(-P.get('baja',2)/12);x=np.interp(np.arange(0,len(x)-1,q),np.arange(len(x)),x)
        # pecho: refuerzo grave y una octava por debajo, muy poca
        n=len(x);y=np.interp(np.arange(0,n/2,.5),np.arange(n),x);x=x+.35*fil(x,60,210)+.10*fil(np.tanh(x*3),45,140);x=fil(x,55);x=x+.25*fil(x,3500)
        if lej:x=fil(x,None,9000-5200*lej)
        x=np.tanh(x*1.3)/1.3;vo.pon(x,t,g,pan);y=np.concatenate([x,np.zeros(int(2.5*SR))]);vo.pon(rev(y,GRUTA,-15+7*lej),t,g);vo.pon(rev(y,NAVE,-21+9*lej),t,g)
    else:
        x=fil(x,85);x=x+.22*fil(x,5500)+.35*fil(x,None,220);vo.pon(np.tanh(x*1.4)/1.4,t,g,pan)
for v in P['voces']:dice(*v)
# ---- la noche ----
amb('noche',0,P['fin'],-3,1.5,.05);amb('viento1',0,P['fin'],-7,1.5,.05,lo=90)
fx.pon(fil(rg.normal(size=(int(3.2*SR),2)),1200,7000)*(np.sin(np.linspace(0,np.pi,int(3.2*SR)))**2)[:,None]*.045,6.5)
# pasos del gigante: golpe hondo y hierba que se aparta
def pisa(t,g=0,pan=0):
    n=int(.7*SR);q=np.arange(n)/SR;y=np.sin(2*np.pi*np.cumsum(38+46*np.exp(-q*22))/SR)*np.exp(-q*7)*.8+fil(rg.normal(size=n),60,500)*np.exp(-q*14)*.35
    fx.pon(np.tanh(y*1.5)*.5,t,g,pan);n=int(1.1*SR);q=np.arange(n)/SR;fx.pon(fil(rg.normal(size=n),900,6500)*np.sin(np.pi*np.clip(q/1.1,0,1))**2*.10,t-.35,g,pan)
for t,g,p in P['pasos']:pisa(t,g,p)
def aire(t,d,g,pan=0,f=700): # respira por la nariz
    n=int(d*SR);w=np.sin(np.pi*np.linspace(0,1,n))**1.4;fx.pon((fil(rg.normal(size=n),f*.45,f*1.7)*.5+.25*fil(rg.normal(size=n),70,190))*w*.25,t,g,pan)
for a in P['aire']:aire(*a)
def silbo(t):
    f=np.r_[np.linspace(1500,2150,int(.22*SR)),np.zeros(int(.09*SR)),np.linspace(2150,1650,int(.38*SR))];n=len(f);e=np.convolve((f>0)*1.,np.ones(900)/900,'same');f=np.where(f>0,f,1800);y=(np.sin(2*np.pi*np.cumsum(f*(1+.006*np.sin(np.arange(n)/SR*36)))/SR)+.25*fil(rg.normal(size=n),1300,3200))*e*.09
    fx.pon(y,t,0);fx.pon(rev(np.concatenate([y,np.zeros(SR)]),GRUTA,-12),t,0)
for t in P['silbo']:silbo(t)
for n,t,g in P['fx']:s(n,t,g)
for t,g in P['lat']:s('latido1',t,g)
# ---- música: casi nada; un grave que se cierra y un armónico frío
mu.pon(sub(26,18,4,3,.8),15.5);mu.pon(agudo(74,12,.30),38);mu.pon(sub(25,17,3,.05,1.1),P['fin']-17)
mu.pon(chelo([(50,2.6),(57,3.2),(56,3.4)],.38),P['ternura']);mu.pon(sube(3.2,.8),P['ruge']-3.2,-3)
mu.pon(golpe(1.0),P['ruge'],-1);m=fx.b*db(1)+mu.b*db(-4)+vo.b*db(P.get('gv',4))
m=fil(m,28);k=int(P['fin']*SR);m[k:]=0;fx=Pista();fx.b=np.zeros((N,2))
pisa(P['fin']+1.3,3);q=fx.b.copy();m+=q+rev(q,NAVE,-10)
pk=np.convolve(np.abs(m).max(1),np.ones(480)/480,'same');m=np.tanh(m*1.15)
m*=.85/np.abs(m).max();sf.write(MEZ,m[:int(P['total']*SR)],SR);print('pico',np.abs(m).max())
