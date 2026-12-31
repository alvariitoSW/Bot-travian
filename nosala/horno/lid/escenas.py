"""Los gestos con un actor debajo (caer, levantarse, llegar corriendo) y los de la escena del noqueo (rematar, arrodillarse, hablar, tirar de ti)."""
from golpes import *
import json,os
from golpes import haz as haz_golpe
def m2m(n,a=0,b=None,ritmo=1.):
    T,K=pasa_('m2m',n,'suelto');F=len(T['D']);b=(F-1)/30 if b is None else b;T=muestra(T,np.clip(np.arange(a*30,b*30+1e-6,ritmo),0,F-1));return T
def muestra(T,u):
    """el actor en los cuadros u (con decimales, y en el orden que se quiera)"""
    u=np.asarray(u,float);D,r=T['D'],T['raiz'];i=np.clip(np.floor(u).astype(int),0,len(D)-2);k=u-i;q=aq(D);return dict(D=np.stack([am(slerp(q[i,j],q[i+1,j],k[:,None])) for j in range(NJ)],1),raiz=r[i]*(1-k)[:,None]+r[i+1]*k[:,None])
def cmu(f,a,b,m=0,rum=None,suave=1.):
    """una captura, de a a b (si a > b, al revés), mirando a +z en su primer cuadro (o girada rum grados más)"""
    x,y=min(a,b),max(a,b);T=toma(f,x,y,1,m)
    if a>b:T=dict(D=T['D'][::-1].copy(),raiz=T['raiz'][::-1].copy())
    T=gira(dict(D=T['D'],raiz=T['raiz']),-rumbo(T['D'])[0]+GR(rum or 0));T['raiz']=T['raiz']-[T['raiz'][0,0],0,T['raiz'][0,2]];T['raiz']=gauss(T['raiz'],suave);return T
def como_piedra(T,g=6.5,v0=0.,fin=None):
    """vuelve a contar el tiempo para que la cadera baje como baja un cuerpo que cae (lo que un actor hizo despacio o al revés)"""
    y=T['raiz'][:,1];y=np.minimum.accumulate(y);F=len(y);i=np.arange(F);a=y[0];z=y[-1]+.004;q=y>z;m=q.sum();t=np.zeros(F)
    h=np.maximum(a-y,0);t=(-v0+np.sqrt(v0*v0+2*g*h))/g*30                                          # cuándo llegaría a esa altura
    t=np.maximum(t,i*.30);dt=np.maximum(np.diff(t),.28);dt[m:]=np.linspace(.6,1.,len(dt[m:]));dt=gauss(dt[:,None],2.)[:,0];t=np.concatenate([[0],np.cumsum(dt)]);n=int(t[-1])
    return muestra(T,np.interp(np.arange(n+1),t,i))
def tobillo_(T,k):
    """pies que el que levantaba al actor dejó retorcidos: se acercan k (0 a 1) a como van con la espinilla"""
    D=T['D']
    for s in'LR':b,c=PIE[s][1:];D[:,c]=entre(D[:,c],D[:,b],k)
    return T
def lleva(T,g=0,x=0,z=0):
    """gira g grados y lleva la salida a (x,z)"""
    T=gira(T,GR(g));T['raiz']=T['raiz']-[T['raiz'][0,0]-x,0,T['raiz'][0,2]-z];return T
def entre_c(A,B,k):
    """como entre(), pero sin cambiar de lado a mitad de camino cuando las dos posturas están casi enfrentadas"""
    q=conti(aq(np.swapaxes(A,1,2)@B));m=int(np.argmin(abs(k-.35)));q=q*(1 if q[m,3]>=0 else -1);an=2*np.arccos(np.clip(q[:,3],-1,1));return A@rot(n1(q[:,:3]+1e-12),an*k)
def pega(A,B,t0,dur,brazos=None,sitio=True):
    """de A a B: B empieza en t0 y manda del todo en t0+dur. brazos=(t0,dur): los brazos cambian a otro ritmo. sitio: B se arrima a donde va A"""
    i0=int(round(t0*30));w=int(round(dur*30));F=i0+len(B['D']);i=np.arange(F);u=ss_((i-i0)/w);ia=np.minimum(i,len(A['D'])-1);ib=np.clip(i-i0,0,len(B['D'])-1);rB=B['raiz'].copy()
    if sitio:m=min(i0+w//2,len(A['D'])-1);rB=rB+(A['raiz'][m]-B['raiz'][min(w//2,len(rB)-1)])*[1,0,1]
    va=np.gradient(A['raiz'],axis=0)[-1]*0;D=np.zeros((F,NJ,3,3));ub=u if brazos is None else ss_((i/30-brazos[0])/brazos[1])
    for j in range(NJ):D[:,j]=entre_c(A['D'][ia,j],B['D'][ib,j],ub if 7<=j<=14 else u)
    return dict(D=D,raiz=A['raiz'][ia]*(1-u)[:,None]+rB[ib]*u[:,None])
def suelo_(o,tierra=.0):
    """nada por debajo del suelo: sube lo justo, sin saltos; y dice qué toca"""
    D=o['D'];r=o['raiz'];P=fk(D,r);b=[];R_={0:.10,1:.10,2:.11,3:.11,5:.06,6:.09,8:.05,9:.04,10:.03,12:.05,13:.04,14:.03,16:.055,19:.055}
    for j,q in R_.items():b.append(P[:,j,1]-q)
    for s in'LR':b.append(suela(D,P,s)[...,1].min(1))
    b=-np.minimum(np.min(b,0)-tierra,0);w=np.maximum.reduce([np.roll(np.pad(b,6,'edge'),k)*np.exp(-.5*(k/2.)**2) for k in range(-5,6)])[6:-6];o['raiz']=r+Y_*gauss(np.maximum(b,w)[:,None],1.);P=fk(D,o['raiz']);q=avanza(dict(D=D,raiz=o['raiz']),'g',0.);o['c4']=q['c4'];o['ma']=q['ma'];return o
def clavados(o):
    """pie que pisa, pie quieto: lo que se corre se reparte mientras va por el aire"""
    D=o['D'];P=fk(D,o['raiz']);t=np.arange(len(D))
    for q,s in enumerate('LR'):
        S=suela(D,P,s);c=o['c4'][:,q*2:q*2+2];on=c.any(1);k=[];e=[]
        for i,j in tramos(on):
            if j-i<3:continue
            p=S[:,1] if c[i:j+1,1].mean()>.5 else S[:,0];m=np.median(p[i:j+1],0)
            for f in range(i,j+1):k.append(f);e.append((m-p[f])*[1,0,1])
        if not k:continue
        e=np.array(e);d=np.stack([np.interp(t,k,e[:,x]) for x in range(3)],1);a,b,c_=PIE[s];F_=D[:,c_].copy();A=P[:,b]-P[:,a];B=P[:,c_]-P[:,a];ik(D,P[:,a],a,b,c_,P[:,c_]+d,n1(A-n1(B)*np.sum(A*n1(B),1)[:,None]+n1(D[:,0][:,:,2])*.02));D[:,c_]=F_
    return o
def punta_(o,hasta=70):
    """la hoja no se clava en el suelo: la muñeca la levanta lo que falte"""
    D=o['D'];P=fk(D,o['raiz']);p=P[:,14]+ap(D[:,14],PUNO['R']-C[14]);d=ap(D[:,14],EJ['R']);y=p[:,1]+d[:,1]*.62;fa=np.maximum(0,.03-y)/.62;s1=d[:,1];s2=np.clip(s1+fa,-1,.99);an=np.clip(np.arcsin(s2)-np.arcsin(np.clip(s1,-1,1)),0,GR(hasta));an=gauss(np.maximum(an,0)[:,None],1.2)[:,0];D[:,14]=rot(n1(np.cross(d,Y_)+1e-9),an)@D[:,14];return o
def queda_(T,s):
    """se queda como acaba, respirando fuerte"""
    n=int(s*30);D=np.concatenate([T['D'],np.tile(T['D'][-1:],(n,1,1,1))]);r=np.concatenate([T['raiz'],np.tile(T['raiz'][-1:],(n,1))]);t=np.arange(n)/30;k=np.concatenate([np.zeros(len(D)-n),ss_(t/.3)*np.sin(t*2*np.pi*.9)]);l=n1(T['D'][-1,3][:,0])
    for j,g in((2,2.),(3,3.),(4,2.),(5,1.),(6,-3.)):D[:,j]=rot(np.tile(l,(len(D),1)),-GR(g)*k)@D[:,j]
    return dict(D=D,raiz=r-Y_*.006*k[:,None])
E={}
def es(n,golpe=0,**k):
    def d(f):E[n]=(f,golpe,k);return f
    return d
def tit(d,claves,gp=None,tem=1,kt=.6,terco=.2,**k):
    H=tira_de(d,claves,**k);H.terco=terco;H.mu=A_[0] if gp is None else suelta_(H['t'],gp);menea(H,TREMOR(tem),kt);return cuerpo_(H)
# ---------------- caer ----------------
def herido(rec,d=.6,giro_=0,x=0):
    """el golpe que lo mata: el pecho cede donde le dan y los brazos se abren"""
    return tit(d,[(.10,dict(cad=[.0+x,.80,-.12],pel=[-36+giro_*.3,2,0],tor=[-22+giro_,rec,3*np.sign(giro_ or 1)],cab=[4,rec+18,4],man=[-.48,1.20,.14],hoj=[-.45,.6,.65],esc=[.32,1.02,.30],nor=[.35,.0,1])),
      (.30,dict(cad=[.02+x*2,.77,-.30],pel=[-30+giro_*.5,rec*.6,0],tor=[-10+giro_*1.4,rec*1.6,6*np.sign(giro_ or 1)],cab=[8,rec*1.2-6,6],man=[-.56,1.10,.04],hoj=[-.7,.2,.65],esc=[.44,.92,.16],nor=[.7,-.1,.7])),
      (d,dict(cad=[.02+x*3,.74,-.44]))],pR=[(.05,.26,[-.22,-.64,-52],.05)],fin=False)
@es('cae_a',.95,queda=1)
def _():
    # hacia atrás: le vence el pecho, se sienta sobre los talones, la espalda, la cabeza y las piernas, que llegan tarde
    A=herido(-12);B=m2m('death-d',.72,2.15,1.12);return pega(A,B,.20,.34,(.22,.40))
@es('cae_b',.92,queda=1)
def _():
    # de lado: se le va la pierna, se sienta mal y rueda sobre el costado (un actor levantándose, contado al revés y a la velocidad a la que cae un cuerpo)
    A=herido(16,.6,22,.03);B=como_piedra(cmu('140_03',5.15,.25),7.);return pega(A,tobillo_(B,.5),.16,.36,(.2,.4))
@es('cae_c',1.75,queda=1)
def _():
    # de rodillas, un momento así, y de bruces
    A=herido(22,.6);B=m2m('death-a',1.62,4.35,1.35);return pega(A,B,.18,.34,(.24,.5))
@es('al_suelo',.55,queda=1)
def _():
    A=herido(24,.6);B=como_piedra(cmu('140_01',4.25,2.25),6.5);T=pega(A,B,.12,.34,(.16,.34));return queda_(T,.8)
@es('alza',0)
def _():
    # de rodillas y manos a la guardia
    B=cmu('139_16',2.20,3.80);G_=tit(1.1,[(0,{})],kt=.8);return pega(B,G_,1.12,.55,(.55,.75))
@es('cae_lado',.85,queda=1)
def _():
    A=tit(.5,[(0,dict(ARRIBA)),(.09,dict(cad=[.16,.80,.16],pel=[-6,4,18],tor=[-10,-4,26],cab=[-20,-6,-10],man=[.02,1.84,.06],hoj=[-.2,.6,-.75])),(.30,dict(cad=[.44,.72,.10],pel=[10,0,34],tor=[4,2,44],cab=[-14,4,-6],man=[-.30,1.62,.20],hoj=[-.7,.6,.1])),(.5,dict(cad=[.66,.60,.06]))],ini=en(0,**ARRIBA),fin=False)
    B=m2m('death-b',.36,1.95,1.15);return pega(A,lleva(B,0),.12,.30,(.14,.34))
# ---------------- la escena ----------------
ARRIBA=dict(cad=[0,.865,.02],pel=[-10,-4,0],tor=[-8,-14,0],cab=[-2,26,0],man=[-.07,1.86,-.02],hoj=[.12,.55,-.82],cod=[-.9,.1,.5],esc=[.34,1.52,.20],nor=[.6,.3,.7],ant=[-.7,.7,.1],pL=[.19,.20,14],pR=[-.20,-.16,-34],tL=[4],tR=[14],junta=[1],coi=[.9,.1,.5])
@es('remata',2.55,sost=[1.25,2.05],sin='e')
def _():
    B=ARRIBA;n={k:v for k,v in B.items() if k not in('pL','pR')};bajo=dict(cad=[.0,.60,.10],pel=[-8,34,0],tor=[-4,60,0],cab=[0,46,0],man=[-.05,.58,.62],hoj=[.10,-.62,.78],cod=[-.45,-.85,.1],coi=[.8,-.5,-.1],tL=[8],tR=[30])
    return tit(3.5,[(0,dict(junta=[0],coi=[.8,-.6,0])),(.30,dict(cad=[0,.80,-.02],tor=[-20,18,0],cab=[-2,34,0],man=[-.22,1.02,.32],hoj=[.2,.9,.3],junta=[.4])),(.55,dict(cad=[0,.78,-.02],pel=[-20,14,0],tor=[-14,24,0],cab=[0,40,0],man=[-.10,1.05,.36],hoj=[.1,.85,.4],junta=[1])),
      (1.05,n),(1.25,dict(n)),(1.65,dict(n,cad=[0,.875,.015],tor=[-8,-17,0],man=[-.07,1.885,-.05],hoj=[.12,.46,-.88])),(2.05,dict(n)),(2.25,dict(cad=[0,.87,.03],tor=[-8,-18,0],man=[-.07,1.88,-.07],hoj=[.10,.30,-.95])),
      (2.43,dict(pel=[-8,14,0],tor=[-5,8,0],cab=[0,36,0],man=[-.05,1.72,.30],hoj=[.06,.92,-.2])),(2.49,dict(man=[-.05,1.30,.60],hoj=[.05,.72,.68])),(2.55,bajo),(2.75,dict(bajo,cad=[0,.585,.10],man=[-.05,.55,.62])),(3.05,dict(bajo,cad=[0,.60,.08],junta=[1])),(3.5,dict(cad=[0,.80,-.02],pel=[-24,8,0],tor=[-20,16,0],cab=[0,34,0],man=[-.20,.98,.30],hoj=[.1,.5,.8],junta=[1]))],
      ini=GUARDIA,pL=[(.10,.42,B['pL'])],pR=[(.38,.72,B['pR'])],fin=False,gp=2.55,kt=.7)
@es('grita',.52,golpes=[.52,.86],grito=[1.10,1.95])
def _():
    e1=dict(esc=[.13,1.12,.42],nor=[-.55,.12,.85],ant=[-.80,.22,-.55]);lejos=dict(man=[-.40,1.24,.42],hoj=[.35,.80,.50],cod=[-.9,-.5,0]);cerca=dict(man=[-.22,1.16,.60],hoj=[.92,.22,.28],cod=[-.9,-.3,.1])
    return tit(2.7,[(.22,dict(tor=[-40,9,0],cad=[0,.80,-.05])),(.36,dict(lejos,**e1)),(.52,dict(cerca,tor=[-24,14,0],esc=[.15,1.11,.40])),(.56,dict(esc=[.17,1.10,.37])),(.70,dict(lejos,man=[-.44,1.28,.40],esc=[.13,1.12,.42],tor=[-38,10,0])),(.86,dict(cerca,tor=[-22,15,0],cad=[.01,.785,.0])),(.90,dict(esc=[.17,1.10,.37])),
      (1.20,dict(cad=[.0,.855,.02],pel=[-30,-2,0],tor=[-16,-12,0],cab=[0,-14,0],man=[-.44,1.86,.12],hoj=[-.10,.98,.12],cod=[-.8,-.3,-.2],esc=[.52,1.02,.20],nor=[.75,.10,.65],ant=[-.55,.15,.8],tR=[24])),
      (1.45,dict(cab=[-8,-17,2],tor=[-20,-14,-2],man=[-.45,1.89,.10],esc=[.54,1.03,.18])),(1.70,dict(cab=[8,-15,-2],tor=[-10,-13,2],man=[-.43,1.87,.12])),(1.95,dict(cad=[.0,.85,.02],cab=[0,-8,0],tor=[-16,-10,0],man=[-.44,1.82,.12],hoj=[-.05,.98,.15],esc=[.48,1.02,.22],nor=[.65,.1,.75]))],kt=.8)
@es('mazazo',1.13)
def _():
    return tit(1.95,[
      # uno: se abre a su derecha con la maza colgando atrás, sin prisa
      (.36,dict(cad=[-.06,.80,-.12],pel=[-66,4,-4],tor=[-78,8,-6],cab=[-8,6,-4],man=[-.64,1.06,-.10],hoj=[-.60,-.35,-.60],cod=[-.5,-.5,-.6],esc=[.28,.98,.40],nor=[.0,.1,1],tL=[8])),
      (.62,dict(cad=[-.07,.79,-.15],pel=[-72,3,-5],tor=[-88,4,-8],cab=[-12,6,-5],man=[-.54,1.42,-.18],hoj=[-.30,.55,-.78],cod=[-.9,-.2,.3])),
      (.84,dict(cad=[-.06,.785,-.14],pel=[-70,4,-4],tor=[-92,3,-8],man=[-.52,1.49,-.20],hoj=[-.18,.50,-.85],cod=[-.9,-.1,.35])),
      # dos: cadera, y el tronco entero detrás; la maza llega tumbada a la cabeza
      (.97,dict(pel=[-14,7,2],tor=[-46,8,2],cab=[-6,8,0],man=[-.56,1.49,.18],hoj=[-.80,.50,-.30],cod=[-.8,-.6,.3],esc=[.36,.99,.28],nor=[.45,.05,1])),
      (1.02,dict(man=[-.36,1.50,.52],hoj=[-.86,.34,.38],cod=[-.6,-.85,.2])),
      (1.07,dict(cad=[.07,.78,.26],pel=[24,9,6],tor=[30,12,7],cab=[2,10,4],man=[.02,1.49,.66],hoj=[-.28,.22,.93],cod=[-.45,-.9,.1],esc=[.44,.98,.06],nor=[.9,.0,.6],ant=[-.7,.1,.7],tR=[34])),
      (1.14,dict(man=[.20,1.46,.60],hoj=[.10,.14,.98])),(1.20,dict(man=[.31,1.38,.48],hoj=[.45,.08,.89])),
      (1.33,dict(cad=[.10,.765,.30],pel=[34,12,8],tor=[64,18,12],cab=[14,12,6],man=[.41,1.26,.26],hoj=[.86,-.05,.50],cod=[-.4,-.85,.3],esc=[.46,.96,-.06],nor=[1,.0,.3])),
      (1.46,dict(cad=[.10,.77,.29],pel=[32,11,7],tor=[54,17,11],man=[.39,1.24,.27],hoj=[.87,-.05,.48]))],pL=[(.80,1.00,[.18,.72,4],.08)],pR=[(1.46,1.78,[-.17,.12,-48],.05)],fin=en(.40),gp=1.13)
@es('corre_para',1.0)
def _():
    # un actor que llega corriendo y clava los pies; los brazos llevan el escudo y el hierro
    T=cmu('127_05',0,1.55,1,suave=.6);F=len(T['D']);d=(F-1)/30;H=tira_de(d,[(0,dict(cad=[0,.8,0],esc=[.19,1.00,.34],nor=[.1,.1,1],man=[-.40,1.05,.10],hoj=[.05,.9,.3])),(.5,dict(esc=[.20,1.08,.36],man=[-.46,1.20,-.02],hoj=[.0,.95,-.1])),(.95,dict(esc=[.22,.90,.42],man=[-.40,.98,.14],hoj=[.15,.8,.5])),(d,dict())]);r=T['raiz'];y=r[:,1:2]-.82
    for n in('man','esc'):H[n]=H[n]+y*[0,1,0]+np.sin(np.arange(F)/30*2*np.pi*2.8)[:,None]*np.exp(-np.arange(F)/12)[:,None]*[.01,.02,.03]
    f=n1(T['D'][:,3][:,:,2]);z=f[:,2].clip(.2,1);H['man'][:,2]+=f[:,2]*0;pe=fk(T['D'],r)[:,3];a=(pe-r)[:,[0,2]]*.8
    for n in('man','esc'):H[n][:,[0,2]]+=a-[0,.06]
    o=cuerpo_(H,T);G_=tit(.9,[(0,{})],kt=.8);o=pega(o,G_,1.05,.5,(.95,.5));return o
@es('derriba',.72,remate=1.52)
def _():
    B=dict(cad=[.05,.70,1.62],pel=[-58,24,4],tor=[-62,38,6],cab=[-6,20,2],esc=[.13,1.12,.56],nor=[-.05,.10,1],ant=[-.88,.30,.2],man=[-.47,1.12,-.02],hoj=[.05,.98,-.15],cod=[-.7,-.75,-.35])
    return tit(2.35,[(0,dict(cad=[0,.80,.0])),(.18,dict(cad=[0,.79,.34],pel=[-20,18,0],tor=[-28,30,0],cab=[0,10,0],esc=[.15,1.06,.40],man=[-.44,1.04,.10],hoj=[.05,.98,.1])),(.42,dict(cad=[.0,.78,.98],pel=[-44,18,0],tor=[-52,30,0],esc=[.15,1.06,.36],man=[-.46,1.04,.02],hoj=[.05,.99,.0])),
      # el hombro va metido detrás del escudo y sigue empujando después de chocar
      (.72,B),(.88,dict(B,cad=[.06,.72,1.92],tor=[-50,30,6],esc=[.15,1.24,.62],nor=[-.05,.35,1],man=[-.46,1.24,-.06],hoj=[.12,.95,.25])),(1.10,dict(cad=[.03,.80,2.10],pel=[-54,8,0],tor=[-60,10,0],cab=[-4,30,0],esc=[.24,1.12,.38],nor=[.1,.1,1],man=[-.44,1.40,-.02],hoj=[.18,-.35,.90],cod=[-.8,.2,-.6])),
      (1.34,dict(cad=[.02,.815,2.10],pel=[-56,6,0],tor=[-66,8,-2],cab=[-4,36,0],man=[-.43,1.48,-.06],hoj=[.20,-.45,.86],cod=[-.8,.4,-.6])),
      (1.52,dict(cad=[.05,.70,2.36],pel=[6,30,2],tor=[18,46,6],cab=[2,44,2],man=[-.22,.92,.66],hoj=[.25,-.62,.74],cod=[-.95,.1,.0],esc=[.40,.96,.14],nor=[.7,.1,.8],ant=[-.8,.15,.5],tR=[34])),(1.64,dict(man=[-.22,.90,.66],cad=[.05,.695,2.36])),
      (1.86,dict(cad=[.02,.79,2.26],pel=[-30,10,0],tor=[-28,16,0],man=[-.38,1.08,.24],hoj=[.2,.2,.95]))],
      pL=[(.02,.16,[.13,.62,2],.09),(.40,.62,[.15,1.92,8],.09),(1.24,1.46,[.17,2.72,6],.06)],pR=[(.14,.40,[-.12,1.12,-14],.12),(.76,1.00,[-.17,1.74,-46],.07),(1.72,2.02,[-.17,2.10,-48],.05)],fin=en(2.32,pL=[.17,2.72,6],pR=[-.17,2.10,-48]),gp=1.50,kt=.5)
ROD=dict(cad=[.0,.47,-.02],pel=[-14,26,0],tor=[-10,56,0],cab=[-2,70,0],esc=[.44,.46,.16],nor=[.75,.12,.5],ant=[-.25,-.35,.9],man=[-.10,.30,.52],hoj=[.80,-.1,.45],cod=[-.8,.2,-.2],tL=[0],tR=[62]);PIE_R=dict(pL=[.20,.36,10],pR=[-.14,-.46,-8])
@es('arrodilla',1.45,sin='h',puno_=[[0,.7],[.9,.35],[1.3,.6]])
def _():
    z=1.5;R=dict(ROD);R['cad']=[0,.47,-.02+z];ini=en(0,cad=[0,.80,0],pel=[-6,12,0],tor=[-4,20,0],cab=[0,34,0],pL=[.12,-.30,4],pR=[-.12,.26,-8],tL=[38],tR=[0],man=[-.35,.74,.10],hoj=[.20,-.45,.87],cod=[-.25,-.15,-1],esc=[.26,1.02,.26],nor=[.4,.1,1])
    return tit(1.8,[(.28,dict(cad=[.0,.81,.42],esc=[.28,1.0,.22])),(.62,dict(cad=[0,.77,.98],pel=[-8,14,0],tor=[-6,24,0],cab=[0,44,0],tL=[0],tR=[10],man=[-.33,.72,.28])),(.95,dict(cad=[0,.62,1.34],pel=[-12,20,0],tor=[-8,38,0],cab=[0,56,0],tR=[40],esc=[.42,.72,.18],nor=[.7,.1,.6],ant=[-.4,-.1,.9],man=[-.26,.60,.46],cod=[-.55,-.45,-.6])),(1.20,dict(R,cad=[0,.465,1.47],tor=[-10,52,0],man=[-.13,.36,.52])),(1.45,R),(1.8,dict(R))],
      ini=ini,kt=.2,terco=.9,pL=[(.02,.34,[.13,.66,4],.09),(.62,.90,[.20,.36+z,10],.07)],pR=[(.34,.66,[-.13,-.46+z,-8],.07)],fin=False)
@es('habla',.5,bucle=1,sin='h')
def _():
    d=6.0;t=np.arange(int(d*30)+1)/30;R=ROD;ini=en(0,**ROD,**PIE_R);atras=dict(tor=[34,38,0],cab=[128,16,0],pel=[-6,22,0],cad=[.02,.485,-.05],man=[-.12,.31,.50])
    H=tira_de(d,[(0,dict(R)),(.9,dict(cab=[-3,68,2],tor=[-10,57,0])),(2.3,dict(R)),(2.62,atras),(3.35,dict(atras,cab=[140,14,-3],tor=[37,37,0])),(3.72,dict(R)),(4.6,dict(cab=[0,72,-3],tor=[-9,58,0],cad=[0,.468,.0])),(d,dict(R))],ini=ini,fin=en(0,**ROD))
    # las sacudidas: el hombro empuja y todo él va detrás
    for a,b,hz,k in((.35,1.25,3.2,1.),(3.95,4.75,3.6,.8)):
        w=(ss_((t-a)/.12)*ss_((b-t)/.25)*np.sin(2*np.pi*hz*(t-a)))[:,None]*k;H['man']+=w*[.012,.022,.040];H['tor']+=w*[1.5,2.5,.0];H['cab']+=np.roll(w,2)*[0,3.0,1.5]
    x=resto('140_06',8.5,8.5+d,2.5,24);H.terco=.8;menea(H,x,.2);sopla(H,3/d,1.6);return cuerpo_(H)
@es('tiende',1.12,sin='h',puno_=[[0,.7],[.5,.25],[.95,.25],[1.12,.85],[3.0,.85],[3.15,.1],[4.3,.2],[4.8,.5]])
def _():
    # tirar de uno que está en el suelo. El tronco y la cadera son de una persona que levantó a otra (CMU 22_01), que da también a dónde mira él (23_01); de rodillas a de pie, los pies y las manos, a mano. El camino de tus ojos, sacado de la 23_01, va en lid-alza.js: si cambia uno, cambia el otro
    d=5.0;t=np.arange(int(d*30)+1)/30;A,B=entera('22_01'),entera('23_01');PA_,PB=fk(A['D'],A['raiz']),fk(B['D'],B['raiz']);u=n1((PB[60,0]-PA_[70,0])*[1,0,1]);l=np.array([u[2],0,-u[0]])
    # qué segundo de la captura toca en cada segundo del gesto: el tirón, un poco más vivo; el tanteo, más corto
    q=curva([(0,[1.6]),(.60,[1.75]),(1.05,[2.05]),(1.42,[2.45]),(1.88,[3.0]),(2.25,[3.40]),(2.62,[3.80]),(3.1,[4.2]),(d,[4.35])],t)[:,0];m=lambda x:np.stack([np.interp(q,np.arange(len(x))/30,c) for c in gauss(x,1.5).T],1)
    ade=lambda D,j,e:np.degrees(np.arctan2(D[:,j][:,:,1]@e,D[:,j][:,1,1]))
    tor=m(np.stack([ade(A['D'],3,u),ade(A['D'],3,l)],1));pel=m(np.stack([ade(A['D'],0,u),ade(A['D'],0,l)],1));w=ss_((t-1.15)/.5)*ss_((3.5-t)/.6)
    P0=dict(ROD);P0.update(tor=[-10,66,0],cab=[-2,60,0]);ini=en(0,**P0,**PIE_R)
    H=tira_de(d,[
      # se endereza un palmo y asienta el pie de delante; la mano sale a buscarte
      (.42,dict(cad=[.01,.485,-.05],pel=[-10,20,0],tor=[-2,50,0],cab=[-2,56,0],man=[-.24,.50,.50],hoj=[.85,.45,.2],cod=[-.8,-.5,-.3])),
      # te coge: echado sobre ti, el hombro detrás de la mano
      (.98,dict(cad=[.02,.465,.045],pel=[2,26,0],tor=[16,52,2],cab=[-2,58,0],man=[-.03,.37,.68],hoj=[.75,.62,.2],cod=[-.6,.8,-.1],esc=[.46,.52,.04],nor=[.80,.12,.45],ant=[-.25,-.30,.9])),
      (1.12,dict(man=[-.03,.37,.66])),
      # tensión: la cadera se va atrás, el brazo se estira, y no pasa nada
      (1.42,dict(cad=[.01,.425,-.045],pel=[-6,20,0],tor=[8,38,5],cab=[-2,40,3],man=[-.03,.385,.665],esc=[.47,.56,-.03])),
      # y empuja con las piernas, colgado hacia atrás: el peso es el tuyo
      (1.68,dict(cad=[-.01,.495,-.12],pel=[-12,10,0],tor=[0,24,9],cab=[-2,32,6],man=[-.04,.47,.60])),
      (1.98,dict(cad=[-.03,.655,-.20],pel=[-22,2,0],tor=[-14,6,7],cab=[-2,24,4],man=[-.05,.70,.50],esc=[.50,.86,-.08],nor=[.85,.10,.40],ant=[-.3,.0,.9])),
      (2.26,dict(cad=[-.03,.765,-.235],pel=[-26,-1,0],tor=[-24,-3,2],cab=[-2,14,1],man=[-.08,.90,.50])),
      (2.60,dict(cad=[-.02,.842,-.19],pel=[-20,2,0],tor=[-16,1,0],cab=[-2,10,0],man=[-.10,1.10,.46],esc=[.46,1.0,.10])),
      (2.92,dict(cad=[-.02,.852,-.12],man=[-.13,1.12,.40])),
      # te suelta y te coge del hombro
      (3.14,dict(cad=[-.01,.852,-.05],pel=[-6,3,0],tor=[12,8,0],cab=[0,7,0],man=[-.36,1.40,.44],hoj=[.95,.25,.1],cod=[-.9,-.5,-.1],esc=[.42,1.0,.18],nor=[.72,.1,.7],ant=[-.55,.05,.8])),
      (3.32,dict(cad=[.0,.855,.02],pel=[0,4,0],tor=[26,12,0],man=[-.27,1.455,.60])),
      (3.44,dict(man=[-.255,1.375,.61])),(3.92,dict(cad=[.0,.855,.02],tor=[24,12,0],man=[-.255,1.38,.605],cab=[0,8,0])),
      (4.06,dict(man=[-.27,1.455,.565])),(4.18,dict(man=[-.255,1.375,.61])),(4.30,dict(man=[-.265,1.40,.57])),
      (4.75,dict(cad=[.0,.86,.0],pel=[-10,2,0],tor=[-4,4,0],cab=[0,6,0],man=[-.34,.94,.20],hoj=[.1,-.2,.97],cod=[-.35,-.5,-.8],esc=[.40,.96,.18]))],
      ini=ini,pL=[(.08,.40,[.19,.40,8],.05),(2.88,3.16,[.15,.24,6],.05)],pR=[(1.58,1.92,[-.19,-.70,-46],.06),(2.52,2.90,[-.17,-.06,-22],.07)],fin=False)
    k=lambda x,b:(x-b)*w
    H['tor'][:,1]+=k(tor[:,0],curva([(1.4,[17]),(2.35,[-3]),(3.2,[2])],t)[:,0]);H['tor'][:,2]+=k(tor[:,1],0)*.45;H['pel'][:,1]+=k(pel[:,0],-3)*.7;H['pel'][:,2]+=k(pel[:,1],0)*.3
    H['tR'][:,0]=curva([(0,[62]),(1.4,[64]),(1.58,[52]),(1.92,[30]),(2.35,[14]),(2.52,[20]),(2.90,[2]),(d,[6])],t)[:,0]
    # con los brazos estirados, las dos muñecas caen en la recta que va de su hombro al tuyo: así tiran de verdad y los antebrazos se cruzan como en un apretón de antebrazo
    import copy;H.terco=.8;H.largo=.995;c=cuerpo_(copy.deepcopy(H));P=fk(c['D'],c['raiz']);oj=ojos();oj=np.stack([np.interp(t,oj[:,0],oj[:,j]) for j in(1,2,3)],1)/1.05;hb=gauss(P[:,12],1.5);tu=oj+[.165,-.265,-.01];v=tu-hb;D_=np.linalg.norm(v,axis=1);L_=np.clip(D_-.41,.36,.522);mu_=hb+v/D_[:,None]*L_[:,None]+n1(v)*.085+np.array([0,-.012,0]);w=(ss_((t-.80)/.25)*ss_((3.02-t)/.22))[:,None];mu_=mu_-c['raiz']*[1,0,1];H['man']=H['man']*(1-w)+mu_*w
    menea(H,TREMOR(2),.35);c=cuerpo_(H);c['D_']=D_;return c
def ojos():
    """el camino de tus ojos, tal como está escrito en lid-alza.js: [s, x, alto, z, …]"""
    import re;s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../lid-alza.js')).read();return np.array(json.loads(re.sub(r'(?<![\d])(-?)\.',r'\g<1>0.',re.search(r'OJO=(\[\[.*?\]\]);',s).group(1))))
@es('vigila',.5,bucle=1)
def _():
    d=7.0;q=dict(cad=[0,.83,-.02],pel=[-30,4,0],tor=[-24,8,0],cab=[-2,4,0],man=[-.38,.93,.24],hoj=[.08,.80,.60],cod=[-.30,-.75,-.65],esc=[.26,.98,.33],nor=[.18,.08,1]);ini=en(0,**q)
    H=tira_de(d,[(0,q),(.7,dict(cab=[-4,5,0])),(1.15,dict(cab=[58,3,-3],tor=[-4,8,0],pel=[-22,4,0],cad=[.03,.825,.01],esc=[.32,1.00,.31],nor=[.4,.05,1])),(1.9,dict(cab=[66,2,-3],tor=[0,8,0])),(2.45,dict(cab=[30,5,0],tor=[-12,9,0])),(3.0,dict(cab=[24,4,0])),(3.5,dict(cab=[-66,4,3],tor=[-46,9,0],pel=[-38,5,0],cad=[-.03,.82,-.04],man=[-.42,.98,.20],hoj=[.03,.84,.54],esc=[.21,.99,.35],nor=[.0,.08,1])),(4.4,dict(cab=[-74,2,3],tor=[-50,8,0])),(4.75,dict(cab=[-52,6,2])),(5.3,dict(cab=[-58,3,2],tor=[-44,9,0])),(5.95,dict(cab=[6,5,0],tor=[-22,8,0])),(d,q)],ini=ini,fin=ini)
    menea(H,resto('140_06',8.0,8.0+d,2.5,24),.55);H.terco=1.2;sopla(H,3/d,1.3);return cuerpo_(H)
SUELO=('cae_a','cae_b','cae_c','al_suelo','alza','cae_lado','corre_para')
ORDEN=['al_suelo','alza','cae_a','cae_b','cae_c','grita','mazazo','remata','cae_lado','corre_para','derriba','arrodilla','habla','tiende','vigila']
def haz(n):
    f,g,k=E[n];o=f();k=dict(k)
    if n in SUELO:o=punta_(suelo_(o));o=clavados(o) if n in('alza','corre_para','al_suelo') else o
    F=len(o['D']);p=k.pop('puno_',None)
    if p:o['puno']=np.stack([np.ones(F),curva([(a,[b]) for a,b in p],np.arange(F)/30)[:,0]],1)
    o['k']=k;o['golpe']=o.get('golpe',g);return o
if __name__=='__main__':
    L=[]
    for x in sys.argv[2:]:
        n,_,q=x.partition(':');o=haz(n);F=len(o['D']);a,b=(float(v) for v in q.split('-')) if q else (0,(F-1)/30);cu=np.round(np.linspace(a*30,b*30,16)).astype(int)
        if 'H' in o:print(ficha_(n,o))
        L.append(tira(o,None,cu,W=122,H=140,tit=n,esc='e' not in o['k'].get('sin',''),esp='h' not in o['k'].get('sin',''),maza=n=='mazazo'))
    hoja(L,sys.argv[1])
