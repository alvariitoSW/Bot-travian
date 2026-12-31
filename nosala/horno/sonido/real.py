"""Los sonidos de Nosala a partir de grabaciones de verdad (FSD50K, solo CC0). Escribe nuevo/<nombre>@i.wav y usado.json.
Cada uno: se corta el trozo, se le quita el retumbo de fondo, se le suaviza solo lo que pincha (2,5–6 kHz) y se iguala a lo que ya medía el viejo, para no mover el equilibrio del juego."""
"""Los sonidos de Nosala a partir de grabaciones de verdad (FSD50K, solo CC0). Escribe nuevo/<nombre>@i.wav y usado.json.
Cada uno: se corta el trozo, se le quita el retumbo de fondo, se le suaviza solo lo que pincha (2,5–6 kHz) y se iguala a lo que ya medía el viejo, para no mover el equilibrio del juego."""
import numpy as np,subprocess,json,os,sys,glob
from scipy import signal as g
R=48000;U={};N={};rng=np.random.default_rng(7)
_c={}
def L(k):
    if k not in _c:_c[k]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'orig/{k}.wav','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float)
    return _c[k]
def hp(x,f,o=2):return g.sosfiltfilt(g.butter(o,f,'high',fs=R,output='sos'),x)
def lp(x,f,o=1):return g.sosfiltfilt(g.butter(o,f,'low',fs=R,output='sos'),x)
def suave(x,db=5,a=2500,b=6200):return x-(1-10**(-db/20))*g.sosfiltfilt(g.butter(1,[a,b],'band',fs=R,output='sos'),x)
def tono(x,k):
    """más grave (k<1) y más largo, como una cinta"""
    from fractions import Fraction as F;q=F(k).limit_denominator(60);return g.resample_poly(x,q.denominator,q.numerator)
def hueco(x,db=8,a=130,b=480):return x-(1-10**(-db/20))*g.sosfiltfilt(g.butter(1,[a,b],'band',fs=R,output='sos'),x)   # sitio para las pisadas del cíclope
def pA(x):
    f=np.fft.rfftfreq(len(x),1/R)+1e-6;f2=f*f;A=1.2589*12194**2*f2*f2/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2));return np.fft.irfft(np.fft.rfft(x)*A,len(x))
def nivel(x,lazo=False,v=.1):
    y=pA(np.pad(x,(0,max(0,int(R*v)-len(x)))))**2
    if lazo:return 10*np.log10(y.mean()+1e-14)
    w=int(R*v);c=np.cumsum(np.r_[0,y]);return 10*np.log10(((c[w:]-c[:-w])/w).max()+1e-14)
def bor(x,a=.004,b=.08):
    x=x.copy();n,m=max(2,int(a*R)),min(len(x)//2,int(b*R));x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2;x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2;return x
def T(k,a,b,ent=.004,sal=.08):
    if b>len(L(k))/R+.02:print('CORTA',N['n'],k,a,b,round(len(L(k))/R,2))
    x=L(k)[int(a*R):int(b*R)];U.setdefault(N['n'],set()).add(k);return bor(x,ent,sal)
def env(x,h=240):n=len(x)//h;return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-14)
def golpes(k,f=120,n=4,d=.5,um=.2,sep=.25,pre=.012,sal=.12,salta=0):
    """busca los golpes sueltos de una toma y da los n más parecidos en fuerza"""
    x=hp(L(k),f);e=env(x);M=np.sort(e)[-max(2,len(e)//150)];o=[];l=-99
    for i in range(3,len(e)):
        if e[i]>um*M and e[i]>2*e[max(0,i-8):i-1].mean() and i/200-l>sep:o.append(i/200);l=i/200
    U.setdefault(N['n'],set()).add(k);c=[]
    for j,t in enumerate(o):
        fin=min(t+d,(o[j+1]-.02) if j+1<len(o) else 1e9,len(x)/R)
        if fin-t>min(.1,d*.5):c.append(bor(x[max(0,int((t-pre)*R)):int(fin*R)],.003,min(sal,(fin-t)*.5)))
    if not c:return []
    p=[nivel(y) for y in c];m=np.percentile(p,65);return [c[i] for i in np.argsort([abs(q-m) for q in p])[salta:salta+n]]
def lazo(x,cruce=2.,llano=0):
    """bucle sin costura; llano: cuánto se aplanan los subidones, para que no se note la vuelta"""
    if llano:
        e=np.sqrt(np.maximum(g.sosfiltfilt(g.butter(1,.6,'low',fs=R/480,output='sos'),env(x,480)**2),1e-12));e=np.interp(np.arange(len(x)),np.arange(len(e))*480,e);x=x*(np.median(e)/e)**llano
    c=int(cruce*R);y=x[:-c].copy();w=np.linspace(0,1,c);y[:c]=y[:c]*np.sqrt(w)+x[-c:]*np.sqrt(1-w);return y
def ancho(x,k=.47):return np.stack([x,np.roll(x,int(len(x)*k))])
def mez(*L_,d=None):
    n=int(d*R) if d else max(int(t*R)+len(x) for x,v,t in L_);o=np.zeros(n)
    for x,v,t in L_:
        i=int(t*R);m=min(len(x),n-i)
        if m>0:o[i:i+m]+=v*x[:m]
    return o
def u(x):return x/(10**(nivel(x)/20))      # todos a la misma fuerza antes de mezclar
def ul(x):return x/(10**(nivel(x,True)/20))
def techo(x,cr):
    '''en los bucles, baja los chasquidos que se salen: ninguno pasa de cr dB sobre el cuerpo'''
    if not cr:return x
    r=np.sqrt(np.median(np.mean(x[...,:x.shape[-1]//2400*2400].reshape(*x.shape[:-1],-1,2400)**2,-1)))*10**(cr/20);p=abs(x) if x.ndim==1 else abs(x).max(0)
    from scipy.ndimage import maximum_filter1d as mf,uniform_filter1d as uf
    q=uf(mf(np.maximum(p/r,1),960,mode='wrap'),480,mode='wrap');return x/q
S={}
def pon(n,X,laz=False,db=0,sin=False):S[n]=dict(x=X if isinstance(X,list) else [X],lazo=laz,db=db)
def en(n):N['n']=n
def curva(n,*p):t=np.arange(n)/R;return np.interp(t,[a for a,_ in p],[b for _,b in p])

# ------- lo que no calla -------
en('lluvia');a=lp(suave(hp(T('395937',.3,29.5,.01,.01),170),7),4500);b=lp(tono(a,.72),1800)
pon('lluvia',ancho(mez((lazo(ul(a)[:int(27*R)],3,.4),1,0),(lazo(ul(b)[:int(27*R)],3,.4),.22,0))),-1);S['lluvia']['x']=[hueco(v,9,150,900) for v in S['lluvia']['x']]
en('temporal');a=hp(T('82270',.3,27.8,.01,.01),45);b=hp(T('372020',.3,27.5,.01,.01),60);pon('temporal',ancho(lazo(mez((ul(a),1,0),(ul(b),.55,0),d=27),4,.3)),1);S['temporal']['x']=[hueco(v,9,120,700) for v in S['temporal']['x']]
en('rumor');pon('rumor',lazo(lp(hp(T('392663',.3,19.2,.01,.01),55),1600),3,.6),1)
en('viento');a=lazo(ul(lp(hp(T('182912',.2,15,.01,.01),110),2600)),2.2,.2);b=lazo(ul(lp(hp(T('238040',.2,9,.01,.01),110),2200)),1.5,.2);n=len(a);pon('viento',mez((a,1,0),(np.roll(lazo(ul(tono(b,.6))[:int(12*R)],.4) if 0 else np.pad(b,(0,max(0,n-len(b))),'wrap')[:n],0),.0,0),d=n/R),-1);S['viento']['x']=[hueco(v,10,120,900) for v in S['viento']['x']]
en('jarcia');pon('jarcia',lazo(lp(suave(hp(T('327771',.3,24.5,.01,.01),200),4),3500),3,.45),1)
en('sordo');pon('sordo',lazo(mez((ul(lp(hp(T('82270',.3,16.3,.01,.01),35),160,2)),1,0),(ul(lp(tono(T('55246',1,9,.01,.01),.5),420,2)),.16,0),d=16),3,.4),1)
en('cuaderna');q=[('125956',.3,3.1,.62),('104103',.2,2.0,.5),('273466',.4,3.6,.6),('104103',2.0,3.9,.55),('104094',.2,2.6,.5)];o=np.zeros(20*R);t=0
for (k,a,b,z),v in zip(q,(1,.6,.9,.5,.6)):
    y=u(lp(hp(tono(T(k,a,b,.15,.4),z),70),1700));i=int(t*R);ix=(np.arange(len(y))+i)%len(o);o[ix]+=v*y;t+=4
pon('cuaderna',o,1)
en('cruje');pon('cruje',[lp(hp(tono(T(k,a,b,.06,.3),z),80),2600) for k,a,b,z in [('125956',.3,1.6,.7),('273466',.5,2.0,.7),('104103',.3,1.3,.6),('104094',.2,1.4,.6),('273466',2.4,3.8,.65)]])
en('grillos');pon('grillos',lazo(suave(hp(T('146033',.2,12.3,.01,.01),900),2,3000,6500),2.5,.4),1)
en('llama');pon('llama',lazo(mez((ul(suave(hp(T('418274',.2,17.7,.01,.01),120),5)),.75,0),(ul(hp(np.resize(T('234548',.2,14.2,.01,.01),int(17.5*R)),55)),.8,0),d=17.4),3,.4),1)
en('baja');pon('baja',lazo(suave(hp(T('264312',.2,15,.01,.01),120),6),2.5,.5),1)
en('brasas');pon('brasas',lazo(lp(suave(hp(T('410404',.2,16.3,.01,.01),150),6),3800),2.5,.4),1)

# ------- mar -------
def olas(k,n,pre,pos,f=45):
    x=hp(L(k),f);e=np.convolve(env(x,4800),np.ones(5)/5,'same');o=[];U.setdefault(N['n'],set()).add(k)
    for i in np.argsort(-e):
        t=i/10
        if t>pre*.6 and t<len(x)/R-pos*.75 and all(abs(t-q)>3 for q in o):o.append(t)
        if len(o)==n:break
    return [bor(x[max(0,int((t-pre)*R)):int((t+pos)*R)],min(pre*.85,t*.8),pos*.6) for t in o]
en('ola');pon('ola',[suave(x,3) for x in olas('405459',2,2.6,4.8)+olas('425074',2,2.6,4.8)+olas('425073',2,2.6,4.8)+olas('392647',2,2.8,5)],db=-4);S['ola']['x']=[hueco(np.asarray(v),5,60,500) for v in S['ola']['x']]
en('gaviota');pon('gaviota',[x for k in ('174899','174903','331685') for x in golpes(k,350,2,1.6,.3,.9,.05,.4)][:5]);S['gaviota']['x']=[lp(suave(x,8,1800,6500),4200) for x in S['gaviota']['x']]
en('orilla');pon('orilla',[suave(hp(x,140),4) for x in olas('333923',3,1.1,2.4)+olas('77468',2,1.1,2.4)],db=-2)
en('golpemar');pon('golpemar',[mez((u(a),1,0),(u(lp(tono(b,.6),900)),.6,.05)) for a,b in zip([bor(x[int(.9*R):],.05,1.4) for x in olas('376799',2,1.1,3)+olas('222468',2,1.1,3)],[T('398032',0,1.3),T('190081',0,2),T('398032',0,1.3),T('190081',0,2)])])
# ------- cielo -------
en('trueno');pon('trueno',[bor(lp(hp(T(k,a,b,.05,2.5),32),z),.05,2.5) for k,a,b,z in [('253953',1,10,900),('341947',2,12,1200),('243779',3,12,1200),('189794',2,12,700)]])
en('rayo')
def desde(k,pre,d,f=32):
    x=hp(L(k),f);e=env(x);i=int(np.argmax(np.diff(np.r_[e[0],e])))/200;U.setdefault(N['n'],set()).add(k);return bor(x[max(0,int((i-pre)*R)):int((i+d)*R)],.004,d*.5)
pon('rayo',[suave(desde('328391',.03,5.5),4),suave(desde('324417',.03,5.5),4)])
# ------- madera, tela -------
en('parte');a=u(T('183450',.0,2.3,.004,.3));b=u(tono(T('109359',0,4.5,.004,.5),.75));c=u(lp(tono(T('354104',0,5.4,.004,.8),.7),3000));pon('parte',suave(mez((c,.7,0),(a,1,1.05),(b,.7,1.1),d=4),4))
en('cae_palo');q=golpes('400188',30,3,.9,.4);pon('cae_palo',mez((u(tono(q[0],.65)),1,.0),(u(lp(T('183453',0,1.5),2500)),.6,.0),(u(T('398032',0,1.3)),.5,.12)))
en('restalla');pon('restalla',[suave(x,4) for x in golpes('280205',160,4,.7,.3,.4,.03,.3)])
en('tela_sacude');pon('tela_sacude',[suave(x,4) for x in golpes('280205',150,3,.8,.2,.5,.08,.4,4)])
en('tela_posa');pon('tela_posa',[suave(hp(T('60381',a,a+.9,.12,.4),110),4) for a in (1,3.2,5.1)])
# ------- agua -------
en('brazada');pon('brazada',[suave(hp(x,90),3) for x in [T('316574',.1,1.5,.03,.5),T('164592',0,1.4,.03,.5),T('164595',.1,1.7,.03,.5),tono(T('398032',0,1.2,.03,.4),.85)]])
en('burbujas');pon('burbujas',[lp(T('411761',a,a+2.2,.05,.7),2500) for a in (1,6,11)]+[lp(T('332658',a,a+2,.05,.7),2500) for a in (1,5)])
en('traga');a=olas('376799',1,1.,3.5)[0];n=int(4.6*R);x=np.r_[a,np.zeros(max(0,n-len(a)))][:n];w=curva(n,(0,1),(1,1),(1.6,0),(4.6,0))**.5;y=x*w+lp(x,190,2)*(1-w)*2.2;pon('traga',mez((u(y),1,0),(u(lp(tono(T('55246',3,6,.4,1.2),.6),700)),.5,1.1),d=4.6))
en('chapuz');pon('chapuz',[suave(hp(x,70),3) for x in [T('164591',0,1.4),T('164595',0,1.6),T('398039',0,1.3)]])
en('colea');pon('colea',[lp(suave(hp(x,90),5),3000) for x in golpes('386437',90,3,.8,.25,.5,.02,.3)])
# ------- él -------
en('boquea');pon('boquea',[lp(hp(T('21983',a,b,.05,.25),110),5200) for a,b in [(.1,1.6),(2.7,4.2)]])
en('tos');pon('tos',[lp(hp(tono(x,.95),90),5000) for x in golpes('125418',90,2,.8,.25,.5,.02,.25)+golpes('155904',90,2,.8,.25,.5,.02,.25)])
en('jadeo');pon('jadeo',[lp(hp(x,120),4800) for x in golpes('345464',150,5,1.,.25,.6,.12,.35)])
en('bebe');pon('bebe',[lp(hp(T('271456',a,a+1.6,.05,.3),120),4500) for a in (.5,4)])
en('muerde');pon('muerde',[lp(suave(x,5),4000) for x in golpes('137231',120,4,.5,.3,.5,.02,.2)])
en('roza_arena');pon('roza_arena',[lp(suave(hp(T('162254',a,a+1.3,.2,.5),150),6),6000) for a in (.6,4,8)])
# ------- el gigante -------
def recio(x,k,f):
    y=u(tono(x,k));y=np.tanh(2.2*y/abs(y).max())
    return u(lp(hp(y,42),f))+.75*u(lp(hp(np.tanh(6*lp(y,160)),130),600))
def tier(i):return u(lp(hp(T('162254',1+i*1.7,1.55+i*1.7,.01,.4),180),2600))
en('pisada');B=[T('346692',0,1.3),T('346694',0,1.5),T('346695',0,1.3),golpes('400188',30,3,.7,.4)[0]];pon('pisada',[mez((recio(bor(x,.003,.3),.68,1500),1,0),(tier(i),.6,.03)) for i,x in enumerate(B)])
en('mazazo');pon('mazazo',[mez((recio(B[i],.58,1400),1,0),(u(lp(T(k,0,1.4),3000)),.6,0),(tier(i),.6,.06)) for i,k in [(0,'183453'),(3,'369078')]])
en('aliento');pon('aliento',[lp(hp(tono(T('256519',a,b,.2,.7),.85),60),2600) for a,b in [(1,3.6),(5,7.6),(9,11.6)]])
en('dolor');pon('dolor',[lp(hp(tono(T('20208',a,b,.04,.4),z),60),3600) for a,b,z in [(.2,1.5,1.1),(2.5,3.9,1.),(5,6.3,1.05)]])
# ------- golpes sueltos -------
en('clava');pon('clava',[lp(x,2600) for x in golpes('420054',60,4,.4,.4,.3)])
en('madera');pon('madera',[suave(x,4) for x in golpes('154465',80,5,.4,.3,.2)])
en('suelta');pon('suelta',[lp(tono(x,.9),3200) for x in golpes('154465',80,4,.4,.3,.2,salta=5)])
en('lena');pon('lena',[suave(mez((u(a),1,0),(u(b),.7,.11),(u(c),.6,.27)),4) for a,b,c in [golpes('386222',70,3,.6,.2,salta=i) for i in (0,2,4)]])
en('carne');pon('carne',[lp(x,2400) for x in [T('209627',0,.6),T('210897',0,.6),T('209392',0,.6)]])
en('cae');pon('cae',[lp(x,3000) for x in [T('346692',0,1.3),T('346694',0,1.5),T('346695',0,1.3)]])
en('conchas');pon('conchas',[lp(suave(x,5),6000) for x in [tono(y,.75) for y in golpes('336630',250,4,.5,.3,.3,.01,.25)]+golpes('336625',250,2,.6,.3,.3,.01,.25)])
en('llamarada');pon('llamarada',[lp(hp(T('244926',0,1.6,.02,.7),60),3500),lp(hp(T('386385',0,.74,.02,.4),60),3500)])
en('apaga');pon('apaga',[lp(suave(desde(k,.05,2.6,160),5),6000) for k in ('405753','213802','45579')])
# ------- fabricar (nombres de ruidos-obra.js) -------
O='obra_'
en(O+'talla');q1=golpes('389692',160,8,.3,.35,.15,.008,.15);q2=golpes('269483',120,8,.3,.3,.15,.008,.15);q3=golpes('381156',90,3,.32,.3,.12,.006,.15)+golpes('369981',90,4,.32,.3,.2,.006,.15);pie=[lp(mez((u(q1[i%len(q1)]),.7,0),(u(q2[(i*3)%len(q2)]),.6,.004),(u(q3[i%len(q3)]),.7,0)),5500) for i in range(8)];gor=[lp(tono(x,.8),1800) for x in golpes('369981',90,6,.3,.3,.2)];pon(O+'talla',[suave(mez((u(a),1,0),(u(gor[i%len(gor)]),.35,0)),4) for i,a in enumerate(pie[:8])])
en(O+'lasca_salta');pon(O+'lasca_salta',[lp(suave(x,5),6000) for k in ('336624','336630') for x in golpes(k,250,3,.25,.2,.15,.006,.12)])
en(O+'lia');pon(O+'lia',[lp(suave(hp(x,150),3),6000) for x in golpes('349847',130,5,.5,.25,.3,.03,.22)+golpes('208689',130,3,.45,.25,.3,.03,.2)])
en(O+'lia_tela');pon(O+'lia_tela',[suave(hp(T('60381',a,a+.8,.1,.35),120),3) for a in (2,4.1,7,8.8)])
en(O+'cruje_cuero');pon(O+'cruje_cuero',[lp(hp(T('127555',a,a+.6,.06,.25),110),4500) for a in (.6,2.1,3.7,5.6)])
en(O+'nudo');pon(O+'nudo',[lp(suave(hp(T('349847',a,a+.6,.05,.25),140),3),5000) for a in (2,5,9)])
en(O+'asienta');pon(O+'asienta',[suave(x,3) for x in [T('386226',0,.6,.003,.25)]+[lp(y,3500) for y in golpes('386223',60,1,.5,.3,.3)+golpes('420054',60,3,.4,.4,.3)]])
en(O+'traquetea');pon(O+'traquetea',[suave(mez((u(q[i%len(q)]),1,0),(u(q[(i+3)%len(q)]),.6,.13)),4) for q in [golpes('154465',90,9,.2,.2,.15)] for i in range(4)])
en(O+'hacha');pon(O+'hacha',[suave(mez((u(a),1,0),(u(lp(tono(b,.8),900)),.45,0)),4) for a,b in zip(golpes('386222',55,3,.9,.3,.6)+golpes('419928',60,3,.8,.3,.5),golpes('265035',60,6,.7,.3,.5))])
en(O+'hacha_floja');pon(O+'hacha_floja',[lp(suave(x,4),4000) for x in golpes('265035',80,4,.6,.3,.5)])
en(O+'astillas');pon(O+'astillas',[lp(suave(hp(x,120),5),5500) for x in [T('354095',0,1.15,.01,.4),T('109359',.0,1.3,.01,.5),T('378287',.2,1.4,.01,.5),T('144890',.3,1.5,.01,.5)]])
en(O+'madera_cede');pon(O+'madera_cede',[suave(mez((u(lp(tono(T('273466',.5,2.3,.1,.5),.8),2500)),.6,0),(u(T('354104',0,3,.01,.8)),1,.5)),4)])
en(O+'cae_tronco');pon(O+'cae_tronco',mez((u(suave(T('354097',0,1.6,.01,.6),5)),.6,0),(recio(B[1],.6,1400),1,.55),(u(lp(T('183453',0,1.5),2500)),.5,.55)))
en(O+'clava_poste');pon(O+'clava_poste',[mez((u(lp(a,2500)),1,0),(recio(b,.8,900),.45,0)) for a,b in zip(golpes('420054',50,4,.6,.4,.3),(B*2)[:4])])
en(O+'rasga');pon(O+'rasga',[suave(lp(hp(T('378297',0,1.6,.03,.3),120),6500),8),suave(lp(hp(T('221679',0,.7,.03,.2),120),6000),8)])
en('roce_cuerda');q=[T('349847',a,a+1.7,.01,.01) for a in (1,4,7)];x=np.concatenate([ul(suave(hp(y,180),4)) for y in q]);pon('roce_cuerda',lazo(lp(x,4200),.5,.9),1)
en('roce_piedra');a=hp(T('390858',.05,min(6,len(L('390858'))/R-.05),.01,.01),170);b=hp(T('420061',.2,min(8,len(L('420061'))/R-.05),.01,.01),200);n=int(4.5*R);pon('roce_piedra',lazo(lp(suave(mez((ul(np.resize(a,n)),.8,0),(ul(np.resize(b,n)),.7,0)),6),5500),.6,.9),1)
if __name__=='__main__':
    import soundfile as sf
    os.makedirs('nuevo',exist_ok=True);[os.remove(f) for f in glob.glob('nuevo/*')];cfg=json.load(open('viejo.json'));out={}
    TARDA=dict(cruje=90,orilla=280,trueno=220,parte=640,brazada=110,burbujas=50,traga=150,chapuz=20,boquea=120,pisada=15,mazazo=15,aliento=250,carne=20,cae=20,llamarada=60,conchas=20,dolor=30,obra_astillas=60,obra_madera_cede=490,obra_cae_tronco=630,obra_rasga=60,obra_nudo=60)
    LARGO=dict(trueno=(6.5,3.5),pisada=(1.1,.5))
    def pronto(x,ms):
        # el juego lanza el ruido en el momento del golpe: la toma no puede llegar tarde
        m=x if x.ndim==1 else x.mean(0);h=480;e=np.sqrt((m[:len(m)//h*h].reshape(-1,h)**2).mean(1));i=int(np.argmax(e>e.max()*.35))*h;c=max(0,i-int(ms/1000*R))
        return x if c<h else bor(x[...,c:],min(.12,ms/1000*.4+.002),.02)
    S['obra_talla']['db']+=3;S['obra_asienta']['db']+=3
    S['nudo' if 'nudo' in S else 'obra_nudo']['db']+=6
    for n,s in S.items():
        if n in TARDA:s['x']=[pronto(np.asarray(x),TARDA[n]) for x in s['x']]
        if n in LARGO:s['x']=[bor(x[:int(LARGO[n][0]*R)],.002,LARGO[n][1]) for x in s['x']]
        old=sorted(glob.glob(f'viejo/{n}@*'));L0=None
        if old:L0=np.median([nivel(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float),bool(s['lazo'])) for f in old])
        L1=(L0 if L0 is not None else -26)+s['db'];mx=0
        X=[]
        for x in s['x']:
            x=np.asarray(x);x=techo(x,16 if s['lazo'] else 0);y=x*10**((L1-nivel(x if x.ndim==1 else x.mean(0)*2**.5,bool(s['lazo'])))/20);X.append(y);mx=max(mx,abs(y).max())
        baja=min(1,.95/mx);out[n]=dict(k=len(X),lazo=bool(s['lazo']),dur=round(X[0].shape[-1]/R,2),nivel=round(float(L1),1),sube=round(-20*np.log10(baja),1),de=sorted(U[n]))
        for i,y in enumerate(X):sf.write(f'nuevo/{n}@{i}.wav',(y*baja).T,R,subtype='PCM_16')
    json.dump(out,open('usado.json','w'));print(len(out));print({n:(o['k'],o['dur'],o['sube']) for n,o in out.items()})
