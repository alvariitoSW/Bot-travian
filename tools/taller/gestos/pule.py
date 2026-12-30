"""Perfecciona los gestos de Mesh2Motion (CC0) ya pasados al soldado: tiempos con esfuerzo, peso del cuerpo, mirada, mano que toca antes de subir,
golpe con rebote, y entrada y salida de pie. Al final vuelve a clavar manos y pies.   HORNO=…/nosala/horno/cuerpo python3 pule.py abiertos sal/gestos"""
from pasa_m2m import *
import struct
Z_=np.array([0,0,1.]);S2=lambda a,b,x:ss_((np.asarray(x,float)-a)/(b-a));LIM=('mL','mR','pL','pR')
class Ge: # un gesto: giros D, cadera r, puntos de manos y pies p[k], cuáles aguantan c[k], cuánto cierra cada mano u[k] y lo que ha subido Y
    def __init__(s,D,r,p,c,u,Y=None):s.D,s.r,s.p,s.c,s.u=D,r,p,c,u;s.Y=np.zeros(len(D)) if Y is None else Y
    F=property(lambda s:len(s.D));t=property(lambda s:np.arange(len(s.D))/30)
    def pose(s,i):
        i=i%s.F;return Ge(s.D[i:i+1].copy(),s.r[i:i+1].copy(),{k:v[i:i+1].copy() for k,v in s.p.items()},{k:v[i:i+1].copy() for k,v in s.c.items()},{k:v[i:i+1].copy() for k,v in s.u.items()},s.Y[i:i+1].copy())
    def trozo(s,a,b):return Ge(s.D[a:b].copy(),s.r[a:b].copy(),{k:v[a:b].copy() for k,v in s.p.items()},{k:v[a:b].copy() for k,v in s.c.items()},{k:v[a:b].copy() for k,v in s.u.items()},s.Y[a:b].copy())
    def mueve(s,d):
        d=np.asarray(d,float);s.r=s.r+d;s.p={k:v+d for k,v in s.p.items()};return s
def coge_(n,modo,cierra=(1,1),**k):
    T,K=pasa_('abiertos',n,modo,**k);F=len(T['D']);p={'m'+s:K['pal'][s][:F].copy() for s in'LR'};p.update({'p'+s:K['bola'][s][:F].copy() for s in'LR'});g=Ge(T['D'],T['raiz'],p,{q:K['apoyo'][q][:F].astype(float) for q in LIM},{'L':np.full(F,float(cierra[0])),'R':np.full(F,float(cierra[1]))},K['Y'][:F,1].copy());g.sube=K.get('sube',0);return g
def puntos(D,P):
    o={'m'+s:P[:,BRA[s][2]]+ap(D[:,BRA[s][2]],PUNO[s]-C[BRA[s][2]]) for s in'LR'};o.update({'p'+s:P[:,PIE[s][2]]+ap(D[:,PIE[s][2]],SUELA[s][1]-C[PIE[s][2]]) for s in'LR'});return o
def de_pie():
    j=json.load(open(os.environ['HORNO']+'/../../datos/mov.json'));b=open(os.environ['HORNO']+'/../../datos/mov.bin','rb').read();n=j['n'];f=60;q=np.frombuffer(b,'<i2',NJ*4,f*NJ*8).reshape(NJ,4)/32767;a=np.frombuffer(b,'<i2',7,n*NJ*8+f*14);L=am(n1(q[None]))[0];D=np.zeros((1,NJ,3,3));D[0,0]=L[0]
    for i in range(1,NJ):D[0,i]=D[0,PA[i]]@L[i]
    r=np.array([[a[3],a[4],a[5]]])/16000.;p=puntos(D,fk(D,r));y=min(p['pL'][0,1],p['pR'][0,1]);d=-(p['pL']+p['pR'])[0]/2*[1,0,1];d[1]=.004-y;g=Ge(D,r,p,{k:np.array([float(k[0]=='p')]) for k in LIM},{'L':np.array([.35]),'R':np.array([.35])});return g.mueve(d)
def tiempo(g,ks,bucle=False):
    """ks=[(antes,ahora)…] en segundos: dónde se demora y dónde corre"""
    a,b=np.array(ks,float).T;N=int(round(b[-1]*30))+(0 if bucle else 1);tn=np.arange(N)/30;m=np.gradient(a,b);h=np.diff(b);s=np.diff(a)/h;m=np.concatenate([[s[0]],np.where(s[1:]*s[:-1]>0,2*s[1:]*s[:-1]/(s[1:]+s[:-1]+1e-9),0),[s[-1]]]) # curva que nunca da marcha atrás
    if bucle:m[0]=m[-1]=(s[0]+s[-1])/2
    i=np.clip(np.searchsorted(b,tn,'right')-1,0,len(h)-1);u=(tn-b[i])/h[i];to=(2*u**3-3*u*u+1)*a[i]+(u**3-2*u*u+u)*h[i]*m[i]+(-2*u**3+3*u*u)*a[i+1]+(u**3-u*u)*h[i]*m[i+1];x=np.clip(to*30,0,g.F if bucle else g.F-1);i0=np.floor(x).astype(int);w=x-i0;i1=i0+1;F=g.F
    if bucle:sb=g.sube;i0m,i1m=i0%F,i1%F;Yf=lambda i:g.Y[i%F]+(i//F)*sb
    else:i0m,i1m=np.minimum(i0,F-1),np.minimum(i1,F-1);Yf=lambda i:g.Y[np.minimum(i,F-1)]
    q=lambda v:v[i0m]*(1-w[:,None])+v[i1m]*w[:,None];o=Ge(am(slerp(aq(g.D[i0m]),aq(g.D[i1m]),w[:,None,None])),q(g.r),{k:q(v) for k,v in g.p.items()},{k:np.minimum(v[i0m],v[i1m]) for k,v in g.c.items()},{k:v[i0m]*(1-w)+v[i1m]*w for k,v in g.u.items()},Yf(i0)*(1-w)+Yf(i1)*w);o.sube=getattr(g,'sube',0);return o
def suelta(c,s=2.,bucle=False):
    F=len(c);return gauss(np.tile(c,3)[:,None],s)[F:2*F,0] if bucle else gauss(c[:,None],s)[:,0]
SUB=[4,5,6,7,8,9,10,11,12,13,14]
def tuerce(g,eje,an,js=((1,.3),(2,.65),(3,1.)),bucle=False):
    """dobla el tronco (grados): 'ade' hacia delante, 'gira' hacia su izquierda, 'lado' hacia su izquierda. Lo que aguanta no se mueve; lo suelto va detrás"""
    an=np.radians(np.broadcast_to(an,(g.F,)).astype(float));e={'ade':lat(g.D),'gira':np.tile(Y_,(g.F,1)),'lado':np.cross(lat(g.D),Y_)*[-1,1,-1]*-1}[eje];e=-e if eje=='lado' else e;A=puntos(g.D,fk(g.D,g.r));D=g.D.copy()
    for j,k in js:D[:,j]=rot(e,an*k)@g.D[:,j]
    R=rot(e,an*js[-1][1])
    for j in (SUB if js[0][0]<4 else [x for x in(4,5,6) if x>js[-1][0]]):
        w=np.zeros(g.F)
        if j in(10,14):w=suelta(g.c['mL' if j==10 else 'mR'],2,bucle)
        D[:,j]=am(slerp(aq(R@g.D[:,j]),aq(g.D[:,j]),w[:,None]))
    B=puntos(D,fk(D,g.r));g.D=D
    for s in'LR':k='m'+s;w=suelta(g.c[k],2,bucle)[:,None];g.p[k]=g.p[k]+(B[k]-A[k])*(1-w)
    return g
def mira(g,ade=0,gira=0):
    J3=((4,.3),(5,.65),(6,1.));tuerce(g,'ade',ade,J3);return tuerce(g,'gira',gira,J3)
def cadera(g,d,bucle=False,brazos=1.):
    d=np.asarray(d,float);g.r=g.r+d
    for s in'LR':w=suelta(g.c['m'+s],2,bucle)[:,None];g.p['m'+s]=g.p['m'+s]+d*(1-w)*brazos
    return g
EJE={'L':n1(np.array([-.503,.583,.637])),'R':n1(np.array([.503,.583,.637]))}
def empuna(g,s,dir,w=1.,sg=None,pal=None):
    """el puño cerrado sobre un mango, una soga o un palo que va en la dirección dir: gira la muñeca lo justo"""
    dir=n1(np.broadcast_to(dir,(g.F,3)).astype(float));c=BRA[s][2];b=BRA[s][1];sg=sg or (np.sign(np.sum(ap(g.D[:,c],EJE[s])*dir,1).mean()) or 1);f=ap(g.D[:,b],ANT(s));t=marco(dir*sg,f)@marco(EJE[s],ANT(s)).T
    if pal is not None:n0=np.cross(EJE[s],ANT(s));pal=np.tile(np.asarray(pal,float),(g.F,1));pal=pal*(np.sign(np.sum(ap(g.D[:,c],n0)*pal,1).mean()) or 1);t=marco(dir*sg,pal)@marco(EJE[s],n0).T
    g.D[:,c]=am(slerp(aq(g.D[:,c]),aq(t),np.broadcast_to(np.asarray(w,float),(g.F,))[:,None]));return sg
def resuelve(g,bucle=False,manos=1.,it=40,emp=()):
    if emp:
        emp=[tuple(e)+(1.,None,None)[len(e)-2:] for e in emp];sg=[empuna(g,*e) for e in emp];resuelve_(g,bucle,manos,it);[empuna(g,*e[:3],sg=x,pal=e[4]) for e,x in zip(emp,sg)]
    return resuelve_(g,bucle,manos,it)
def calma(R,bucle=False,tope=1100):
    """si la muñeca da un latigazo que no es del golpe, lo reparte entre varios cuadros"""
    F=len(R);q=conti(aq(np.concatenate([R]*3)) if bucle else aq(R));v=np.degrees(2*np.arccos(np.clip(np.abs(np.sum(q[1:]*q[:-1],-1)),0,1)))*30
    if v.max()<tope:return R
    k=np.zeros(len(q));[np.maximum(k,np.exp(-.5*((np.arange(len(q))-i-.5)/4)**2),out=k) for i in np.where(v>=tope)[0]];l=n1(gauss(q,2.6));q=n1(q*(1-k[:,None])+l*k[:,None]);return am(q[F:2*F] if bucle else q)
def polo_(v,bis,bucle):
    """hacia dónde mira el codo: sin saltos"""
    p=np.cross(n1(v),bis);q=np.tile(p,(3,1)) if bucle else p;q=gauss(q,2.5 if bucle else 4.);F=len(p);q=q[F:2*F] if bucle else q;return n1(q+1e-6)
def resuelve_(g,bucle=False,manos=1.,it=40):
    """brazos y piernas a su punto; si algo que aguanta no llega, se acerca el tronco"""
    for s_ in'LR':g.D[:,BRA[s_][2]]=calma(g.D[:,BRA[s_][2]],bucle)
    F=g.F;W={k:g.D[:,(BRA if k[0]=='m' else PIE)[k[1]][2]].copy() for k in LIM};pu={'m':lambda s:PUNO[s]-C[BRA[s][2]],'p':lambda s:SUELA[s][1]-C[PIE[s][2]]};M_={k:g.p[k]-ap(W[k],pu[k[0]](k[1])) for k in LIM};bis={s:ap(g.D[:,BRA[s][0]],BIS(s)) for s in'LR'};de=np.zeros((F,3));G_=lambda x,z:gauss(np.tile(x,(3,1)),z)[F:2*F] if bucle else gauss(x,z)
    for _ in range(it):
        P=fk(g.D,g.r+de);em=np.zeros((F,3))
        for k in LIM:
            a,b,c=(BRA if k[0]=='m' else PIE)[k[1]][:3];v=M_[k]-P[:,a];r=no(v);L=(no(C[b]-C[a])+no(C[c]-C[b]))*(.985 if k[0]=='m' else .992);em+=n1(v)*(np.maximum(0,r-L)*np.where(g.c[k]>.5,1.,.15)*(manos if k[0]=='m' else 1))[:,None]
        de+=em*.6;de=G_(de,1.)
    g.r=g.r+de;P=fk(g.D,g.r)
    for k in LIM:
        s=k[1]
        if k[0]=='m':
            a,b,c=BRA[s][:3];v=M_[k]-P[:,a];ik(g.D,P[:,a],a,b,c,M_[k],getattr(g,'polo',{}).get(s,None) if s in getattr(g,'polo',{}) else polo_(v,bis[s],bucle));q=aq(np.swapaxes(g.D[:,b],1,2)@W[k]);f=ANT(s);t=np.unwrap((2*np.arctan2(np.sum(q[:,:3]*f,1),q[:,3])+np.pi)%(2*np.pi)-np.pi);t-=2*np.pi*round(np.median(t)/2/np.pi);t=np.clip(t,-1.5,1.5);t=gauss(np.tile(t,3)[:,None],1.6)[F:2*F,0] if bucle else gauss(t[:,None],1.6)[:,0];g.D[:,b]=g.D[:,b]@rot(np.tile(f,(F,1)),t)
        else:a,b,c=PIE[s];v=M_[k]-P[:,a];ik(g.D,P[:,a],a,b,c,M_[k],np.cross(v,g.D[:,a][:,:,0].copy()))
        g.D[:,c]=W[k]
    g.de=no(de).max()*100;P=fk(g.D,g.r);R=puntos(g.D,P);g.err={k:no(R[k]-g.p[k])*100 for k in LIM};return g
def puente(a,b,n,**v):
    """de una postura a otra: cada mano y cada pie en su turno. v[k]=(empieza, acaba, (arco x,y,z)); cad=(empieza, acaba); hunde=lo que baja antes la cadera"""
    k=np.arange(1,n+1)/(n+1);w=lambda x:S2(x[0],x[1],k);cad=v.get('cad',(0,1));tr=v.get('tronco',cad);D=np.zeros((n,NJ,3,3));qa,qb=aq(a.D[0]),aq(b.D[0]);tu={10:'mL',14:'mR',8:'mL',9:'mL',7:'mL',12:'mR',13:'mR',11:'mR',15:'pL',16:'pL',17:'pL',18:'pR',19:'pR',20:'pR'}
    for j in range(NJ):x=v.get(tu.get(j,''),None) or tr;D[:,j]=am(slerp(np.tile(qa[j],(n,1)),np.tile(qb[j],(n,1)),w(x)[:,None]))
    c=w(cad)[:,None];r=a.r*(1-c)+(b.r+[0,b.Y[0]-a.Y[0],0])*c;h=v.get('hunde',0);r[:,1]-=h*np.sin(np.pi*np.clip(k/max(cad[1],.01)*1.0,0,1))**2;p={};cc={};u={}
    for q in LIM:
        x=v.get(q,(0,1,(0,0,0)));z=w(x)[:,None];ar=np.sin(np.pi*z)*np.array(x[2] if len(x)>2 else (0,0,0));p[q]=a.p[q]*(1-z)+(b.p[q]+[0,b.Y[0]-a.Y[0],0])*z+ar;cc[q]=np.where(k<=x[0],a.c[q][0],np.where(k>=x[1],b.c[q][0],0.));
        if np.linalg.norm(p[q][-1]-p[q][0])<.015 and a.c[q][0] and b.c[q][0]:cc[q][:]=1
    for s in'LR':z=w(v.get('m'+s,(0,1)));ab=v.get('abre',{}).get(s,0);u[s]=np.clip(a.u[s][0]*(1-z)+b.u[s][0]*z-ab*np.sin(np.pi*z),0,1)
    return Ge(D,r,p,cc,u,np.full(n,a.Y[0]))
def pega(*L):
    o=L[0]
    for g in L[1:]:
        o=Ge(np.concatenate([o.D,g.D]),np.concatenate([o.r,g.r]),{k:np.concatenate([o.p[k],g.p[k]]) for k in LIM},{k:np.concatenate([o.c[k],g.c[k]]) for k in LIM},{k:np.concatenate([o.u[k],g.u[k]]) for k in'LR'},np.concatenate([o.Y,g.Y]))
    return o
def costura(g,fs,w=4):
    """quita el parón de una unión: alisa giros y cadera alrededor de esos cuadros; manos y pies que aguantan siguen en su sitio"""
    k=np.zeros(g.F)
    for f in fs:k=np.maximum(k,np.exp(-.5*((np.arange(g.F)-f)/w)**2))
    q=conti(aq(g.D));l=n1(np.stack([gauss(q[:,j],2.2) for j in range(NJ)],1));g.D=am(slerp(q,l,k[:,None,None]));g.r=g.r*(1-k[:,None])+gauss(g.r,2.2)*k[:,None]
    for q_ in LIM:z=(k*(1-suelta(g.c[q_],1.5)))[:,None];g.p[q_]=g.p[q_]*(1-z)+gauss(g.p[q_],1.8)*z
    return g
def aliento(g,hz,am_,fase=0,bucle=False):
    if bucle:hz=max(1,round(hz*g.F/30))*30/g.F
    return tuerce(g,'ade',-am_*np.sin(2*np.pi*(hz*g.t+fase)),((2,.6),(3,1.)),bucle)
def temblor(g,am_,sem=1):
    """el brazo cargado tiembla: poco, rápido e irregular"""
    r=np.random.default_rng(sem);n=gauss(r.normal(size=(g.F,1)),.9)[:,0];n/=n.std()+1e-9;return tuerce(g,'ade',n*am_,((2,.6),(3,1.)))
def onda(t,t0,am_,hz=7,cae=9):x=np.maximum(0,t-t0);return am_*np.exp(-cae*x)*np.sin(2*np.pi*hz*x)*(t>=t0)
PIE_=de_pie()
def pie(z=0,x=0,y=0):return PIE_.pose(0).mueve([x,y,z])
def cambio(a,b,n=14,paso=.05,**v):
    """de pie a la postura b (o al revés), dando los pasos que hagan falta, uno detrás de otro"""
    d={k:np.linalg.norm((b.p[k]-a.p[k])[0,[0,2]]) for k in('pL','pR')};o=sorted(d,key=d.get,reverse=True);q={}
    for i,k in enumerate(o):q[k]=((.0,.52) if i==0 else (.45,1.)) + ((0,min(.09,.03+d[k]*.25),0),) if d[k]>.02 else (0,1,(0,0,0))
    q.update(v);return puente(a,b,n,**q)
# ---------------- los gestos ----------------
def trepar():
    g=coge_('climb-wall','pared');T0=g.F/30;g=tiempo(g,[(0,0),(.12,.20),(.72,.80),(1.03,1.32),(1.15,1.50),(1.55,1.98),(T0,2.6)],True);F=g.F;t=g.t;L=2.6;c=np.cos(2*np.pi*t/L);s=np.sin(2*np.pi*t/L)
    # primero agarra, después sube: el cuerpo espera a la mano y luego tira
    P=.5*S2(.72,1.36,t)+.5*S2(1.92,2.6,t);n=g.Y-g.Y[0];Yn=(n*.45+P*g.sube*.55);d=Yn-n;g.Y=Yn
    for k in LIM:g.p[k][:,1]-=d
    # el peso pasa al lado que aguanta y la cadera se pega a la roca
    al=np.interp(t,[0,.3,.7,1.15,1.6,2.0,2.6],[-.3,1,1,.2,-1,-1,-.3]);al=gauss(np.tile(al,3)[:,None],4)[F:2*F,0];cadera(g,np.stack([.040*al,0*t,.055+.018*np.abs(al)],1),True)
    tuerce(g,'lado',-4*al,bucle=True);tuerce(g,'gira',-5*al,bucle=True)
    es=np.maximum(0,np.sin(2*np.pi*(t-.72)/1.3))**2;tuerce(g,'ade',3*es,bucle=True)
    J3=((4,.3),(5,.65),(6,1.));tuerce(g,'ade',-12+7*es,J3,True);tuerce(g,'gira',11*al,J3,True)
    for q,l in(('mL','L'),('mR','R')):g.u[l]=.35+.6*suelta(g.c[q],1.6,True)
    resuelve(g,True);g.sube=float(Yn[-1]+(Yn[-1]-Yn[-2])) if 0 else g.sube;return g
TR=None
def agarrar(tr):
    b=tr.pose(0);su=.03;a=pie(-.20,0,su);n=52;g=puente(a,b,n,mR=(.05,.44,(-.05,0,.10)),mL=(.20,.54,(.05,0,.10)),pL=(.46,.72,(.05,.04,-.09)),pR=(.74,.98,(-.03,.02,-.07)),cad=(.34,1.),tronco=(.05,.85),hunde=.05,abre={'L':.35,'R':.35});g.p={k:v for k,v in g.p.items()};g.r[:,1]+=0
    t=np.arange(n)/n;mira(g,-14*np.sin(np.pi*np.clip(t/.6,0,1)),0);g=pega(a,g);costura(g,[1],2);resuelve(g);g.suelo=su;return g
def alzar(tr):
    """del último agarre al borde y arriba. y=0 es el borde; la roca queda donde estaba al trepar"""
    A=coge_('ledge-climb-up','borde').mueve([0,0,.22]);A=tiempo(A,[(.45,0),(.75,.62),(1.0,1.20),(1.12,1.42),(1.5,1.92),(1.85,2.36),(2.3,3.05),(2.62,3.5)]);t=A.t
    # las manos no se despegan del canto hasta que el pecho ha pasado; el pie empuja en la roca
    k0=int(1.38*30)
    for q in('mL','mR'):x=A.p[q][:k0].mean(0);x[1]=.012;w=S2(1.30,1.62,t)[:,None];A.p[q]=np.where(t[:,None]<1.62,x*(1-w)+A.p[q]*w,A.p[q]);A.c[q]=((t<1.34)|((t>1.80)&(t<2.42))).astype(float)
    m={q:A.p[q][(t>1.80)&(t<2.42)].mean(0)*[1,0,1]+[0,.012,0] for q in('mL','mR')}
    for q in m:w=(S2(1.66,1.80,t)*(1-S2(2.42,2.70,t)))[:,None];A.p[q]=A.p[q]*(1-w)+m[q]*w
    f=A.p['pL'].copy();y=np.interp(t,[0,.5,1.1,1.42],[-1.36,-1.30,-1.14,-.98]);w=(1-S2(1.30,1.62,t))[:,None];A.p['pL']=np.stack([f[:,0],y,np.full(A.F,.245)],1)*w+f*(1-w)
    es=np.sin(np.pi*np.clip(t/1.35,0,1));tuerce(A,'ade',5*es+7*np.exp(-((t-2.45)/.30)**2));tuerce(A,'lado',5*np.sin(2*np.pi*t/1.9)*(1-S2(1.4,1.9,t)));tuerce(A,'gira',-6*np.exp(-((t-1.55)/.3)**2));mira(A,-10*(1-S2(.9,1.4,t))-8*S2(2.7,3.4,t),0);A=temblor(A,.35*1) if 0 else A
    a=tr.pose(0);H=float(a.p['mR'][0,1]);h=1.52 # el canto queda al alcance de la mano que sube
    B=A.pose(0);a.mueve([0,-(h+.42),0]);a.Y[:]=0;E=puente(a,B,34,mR=(.04,.42,(0,.10,-.05)),mL=(.42,.80,(0,.10,-.06)),pR=(.55,1.,(-.05,.05,-.06)),pL=(.25,.6,(.05,.04,-.05)),cad=(.05,1),abre={'L':.3,'R':.3})
    Z=A.pose(-1);f=(Z.p['pL']+Z.p['pR'])[0]/2;fi=pie(f[2],f[0]);S=cambio(Z,fi,16,cad=(0,.9),mL=(0,.9,(.06,0,.02)),mR=(.06,1.,(-.06,0,.02)));g=pega(a,E,A,S,fi);costura(g,[1,1+E.F,1+E.F+A.F],3);T1=(1+E.F+A.F)/30;tuerce(g,'ade',3.5*np.exp(-((g.t-T1)/.5)**2)*np.sin(2*np.pi*(g.t-T1)/1.1));resuelve(g,manos=.8);g.baja=-(h+.42);return g
def colgar():
    g=coge_('ledge-hang','borde');p=g.pose(0);y=float((p.p['mL']+p.p['mR'])[0,1])/2;p.mueve([0,-y+.012,.22]);N=132;g=Ge(np.tile(p.D,(N,1,1,1)),np.tile(p.r,(N,1)),{k:np.tile(v,(N,1)) for k,v in p.p.items()},{k:np.full(N,float(k[0]=='m')) for k in LIM},{s:np.ones(N) for s in'LR'});g.sube=0;t=g.t;w=2*np.pi/(N/30);x=np.sin(w*t)+.35*np.sin(2*w*t+1);z=np.sin(2*w*t+.6)
    cadera(g,np.stack([.105*x,-.012*np.abs(x)+.012*np.sin(3*w*t),.022*z-.02],1),True)
    for q,l,b in(('pL',.35,.02),('pR',.55,-.02)):g.p[q]=g.p[q]+np.stack([.105*(np.sin(w*t-l)+.35*np.sin(2*w*t+1-2*l))*1.75+b,.015*np.sin(w*t-l),.05*np.sin(2*w*t+.6-l)-.02],1)
    # la pierna que busca apoyo y no lo encuentra
    b=np.exp(-((t-2.9)/.28)**2);g.p['pR']+=np.stack([-.04*b,.17*b,.10*b],1);tuerce(g,'lado',-6*x,bucle=True);mira(g,-6+30*np.exp(-((t-1.5)/.45)**4),-16*np.exp(-((t-1.5)/.45)**4)+6*np.sin(w*t));aliento(g,.68,2.6,bucle=True);k_=np.exp(-((t-3.75)/.13)**4);g.p['mR']+=np.stack([-.03*k_,.055*k_,-.035*k_],1);g.c['mR'][k_>.02]=0;g.u['R']-=.6*k_;resuelve(g,True);return g
def palo():
    g=coge_('climb-pipe','pared');T0=g.F/30;g=tiempo(g,[(0,0),(.5,.52),(.75,.86),(1.45,1.72),(T0,2.2)],True);t=g.t;x=np.sin(2*np.pi*t/2.2);cadera(g,np.stack([.022*x,0*t,0*t+.03],1),True);tuerce(g,'lado',-3*x,bucle=True);J3=((4,.3),(5,.65),(6,1.));tuerce(g,'ade',-9+4*np.sin(4*np.pi*t/2.2),J3,True)
    for q in('mL','mR'):v=np.gradient(np.concatenate([g.p[q][:,1]+g.Y]*1))*30;g.u[q[1]]=.4+.55*(np.abs(v)<.5)
    for l in'LR':g.u[l]=suelta(g.u[l],1.6,True)
    resuelve(g,True,emp=[('L',Y_),('R',Y_)]);return g
def coger():
    g=tiempo(coge_('pick-up','suelto'),[(0,0),(.35,.36),(.72,.80),(1.0,1.02),(1.25,1.34),(1.7,1.86),(1.95,2.1)]);t=g.t
    # va una mano; la otra se apoya en el muslo. La vista llega antes que la mano
    w=(S2(.25,.8,t)*(1-S2(1.25,1.8,t)))[:,None];h_=g.trozo(0,g.F);resuelve(h_);K_=fk(h_.D,h_.r)[:,16];mu=K_+[.01,.06,.08];g.p['mL']=g.p['mL']*(1-w)+mu*w;a=np.exp(-((t-.95)/.34)**4)[:,None];g.p['mR']=g.p['mR']*(1-a)+(np.array([-.07,.115,.40]))*a;g.c['mR']=((t>.86)&(t<1.03)).astype(float)
    tuerce(g,'gira',10*a[:,0]);tuerce(g,'ade',7*a[:,0]);tuerce(g,'lado',-5*a[:,0]);cadera(g,np.stack([-.02*a[:,0],0*t,-.02*a[:,0]],1),brazos=0);mira(g,16*np.exp(-((t-.25)/.22)**2)-8*S2(1.5,2,t),0)
    g.u['R']=.25+.70*S2(.90,1.02,t);g.u['L']=np.full(g.F,.3);pi=pie(.11);b=g.pose(-1);e=cambio(pi,g.pose(0),9);
    # y se la guarda en el cinto, sin mirar
    z=pie(.11);z.p['mR']=np.array([[-.17,.98,.24]]);z.D[0,14]=rot(X_[None],np.array([-.5]))[0]@z.D[0,14];z.u['R'][:]=.95;s1=cambio(b,z,13,mR=(0,1,(-.05,0,.04)),mL=(0,.9,(.04,0,.02)));z2=z.pose(0);z2.u['R'][:]=.5;q=pega(*[z2]*4);s2=cambio(z2,pi,11,mR=(0,1,(-.06,0,0)));g=pega(pi,e,g,s1,q,s2,pi);i=1+9;costura(g,[1,i,i+len(t),i+len(t)+13,i+len(t)+17],2.5);resuelve(g,manos=.4);g.golpe=(i+int(.95*30))/30;return g
def cogerpeso():
    g=tiempo(coge_('pick-up','suelto'),[(0,0),(.35,.4),(.72,.95),(1.0,1.45),(1.15,1.95),(1.45,2.65),(1.72,3.25),(1.95,3.6)]);t=g.t;k=S2(.8,1.0,t);
    # primero suben las caderas, luego se endereza la espalda, y acaba echado atrás para compensar
    y=np.interp(t,[0,.95,1.50,2.0,2.7,3.3,3.6],[.87,.13,.13,.20,.52,.90,.88]);y=gauss(y[:,None],3)[:,0]
    for q,sg in(('mL',1),('mR',-1)):v=g.p[q];w=S2(.45,.95,t)[:,None];g.p[q]=v*(1-w)+np.stack([np.full(g.F,sg*.185),y,np.interp(t,[0,.95,2.0,3.3,3.6],[.3,.38,.34,.28,.28])],1)*w;g.c[q]=((t>.98)&(t<1.52)|(t>1.52)).astype(float)
    tuerce(g,'ade',10*np.exp(-((t-1.75)/.5)**2)-15*S2(2.4,3.2,t));cadera(g,np.stack([.012*np.sin(2*np.pi*t/1.3)*S2(1.5,2,t)*(1-S2(3,3.5,t)),+.03*S2(3.0,3.5,t)+.05*np.exp(-((t-2.0)/.35)**2),.02-.05*np.exp(-((t-2.0)/.4)**2)],1),brazos=0);mira(g,14*np.exp(-((t-.25)/.25)**2)-10*np.exp(-((t-2.2)/.5)**2),0);r=np.random.default_rng(3);n=gauss(r.normal(size=(g.F,1)),1.)[:,0];n/=n.std();f=(S2(1.5,1.7,t)*(1-S2(2.9,3.3,t)));tuerce(g,'lado',.5*n*f)
    for s in'LR':g.u[s]=.25+.6*S2(.92,1.05,t)
    pi=pie(.11);g=pega(pi,cambio(pi,g.pose(0),9),g);costura(g,[1,10],2.5);resuelve(g,manos=1);g.golpe=(10+1.5*30)/30;g.queda=1;g.c['mL'][:]=0;g.c['mR'][:]=0;g.lleva=[round(g.golpe,2),round(g.F/30,2)];return g
def mesa():
    # alarga la mano, coge y se lo lleva al hombro (la bolsa); el cuerpo gira detrás de la mano
    g=tiempo(coge_('pickup-table','suelto'),[(0,0),(.12,.22),(.30,.50),(.36,.66),(.62,1.16),(.72,1.36),(1.0,1.9)]);t=g.t;a=np.exp(-((t-.57)/.24)**4);g.p['mL']=g.p['mL']*(1-a[:,None])+np.array([.10,.93,.56])*a[:,None];g.c['mL']=((t>.50)&(t<.66)).astype(float);tuerce(g,'ade',11*a);tuerce(g,'gira',-12*a+4*np.exp(-((t-1.2)/.25)**2));cadera(g,np.stack([0*t,-.02*a,.05*a],1),brazos=0);mira(g,14*np.exp(-((t-.45)/.35)**2),14*a-16*np.exp(-((t-1.2)/.3)**2)*0);g.u['L']=.2+.72*S2(.52,.64,t)*(1-.5*S2(1.3,1.5,t));g.u['R']=np.full(g.F,.35)
    f=(g.p['pL']+g.p['pR'])[0]/2;pi=pie(f[2],f[0]);e=cambio(pi,g.pose(0),12);s=cambio(g.pose(-1),pi,14);n=g.F;g=pega(pi,e,g,s,pi);costura(g,[1,13,13+n],2.5);resuelve(g,manos=.6);g.golpe=(13+.58*30)/30;return g
def martillar():
    """de rodillas: la izquierda sujeta la estaca y la derecha da con el mazo. La mano sube y baja por fuera del hombro, nunca por delante de la cara"""
    G0=coge_('hammering','suelto');T0=(G0.F-1)/30;R=[];Dm=[];go=[];i=0;TOP=.63;E=np.array([.13,TOP,.44]);LO=np.array([.10,.98,.27]);d0=n1(np.array([.80,-.10,.60]));IMP=E+[0,.075,0]-d0*.205
    for f,al,L in((.75,.55,1.14),(1.0,.8,1.2),(1.25,.9,1.4)): # tantea, pega, remata
        h=.42*L;ti=h+.24;g=tiempo(G0,[(0,0),(.17,h+.04),(.35,ti),(.39,ti+.16),(.58,ti+.34),(T0,L)]);t=g.t;b=S2(0,1,np.full(1,al))[0];an=np.exp(-((t-h+.02)/.17)**2);gol=S2(ti-.10,ti,t)*np.exp(-np.maximum(0,t-ti)/.16)
        a0=(-.34,.92,.36);arr=(-.40-.03*al,1.10+.24*al,.10-.12*al)
        g.p['mR']=claves(t,[(0,a0),(h-.03,arr),(h+.03,arr),(ti-.09,(-.34,1.06,.34)),(ti,IMP),(ti+.06,IMP+[-.02,.05*f,-.01]),(ti+.13,IMP+[-.02,.02,-.01]),(ti+.24,(-.12,.75,.32)),(L,a0)])
        Dm.append(claves(t,[(0,(.10,.75,.55)),(h-.03,(-.12,.80,-.55)),(h+.03,(-.12,.80,-.55)),(ti-.09,(.12,.85,.50)),(ti,d0),(ti+.06,d0+[0,.22,0]),(ti+.13,d0+[0,.06,0]),(ti+.24,(.62,.30,.60)),(L,(.10,.75,.55))]))
        tuerce(g,'gira',-13*an*al+9*gol*f);tuerce(g,'ade',-7*an*al+5+8*gol*f);cadera(g,np.stack([0*t,-.25+.012*an*al-.04*gol*f,.02*gol*f],1),brazos=0);tuerce(g,'ade',onda(t,ti,1.4*f,9,10));mira(g,12-4*gol,-8+4*an);R.append(g);go.append(i+ti);i+=g.F/30
        g.p['mR']=claves(t,[(0,a0),(h-.03,arr),(h+.03,arr),(ti-.09,(-.34,1.06,.34)),(ti,IMP),(ti+.06,IMP+[-.02,.05*f,-.01]),(ti+.13,IMP+[-.02,.02,-.01]),(ti+.24,(-.12,.75,.32)),(L,a0)])
    g=pega(*R);fr=np.cumsum([x.F for x in R]);n=g.F;dm=n1(np.concatenate(Dm));x0=g.p['mR'].copy();g.p['mL'][:]=E+[.02,-.13,0];g.c['mL'][:]=1;g.u={'L':np.full(n,.85),'R':np.full(n,1.)};pi=pie(.08,-.04);e=cambio(pi,g.pose(0),18,mR=(0,1,(-.10,0,.18)));s=cambio(g.pose(-1),pi,18,mR=(0,1,(-.10,0,.18)));g=pega(pi,e,g,s,pi);costura(g,[1,19,19+fr[0],19+fr[1],19+fr[2]],2.5);g.p['mR'][19:19+n]=x0
    k=S2(0,1,np.arange(19)/19)[:,None];dq=n1(np.array([.1,-.45,.88]));dm=np.concatenate([n1(dq*(1-k)+dm[0]*k),dm,n1(dm[-1]*(1-k)+dq*k)]);dm=n1(gauss(dm,.6))
    g.polo={'R':np.tile(n1(np.array([-.85,-.45,-.25])),(g.F,1))};resuelve(g,manos=.1,emp=[('R',dm,1.,1),('L',Y_,suelta(g.c['mL'],2))]);g.golpes=[round(x+19/30,2) for x in go];g.golpe=g.golpes[0];g.util=dict(largo=.34,mano='R',estaca=[round(float(v),3) for v in E]);return g
def tirar():
    G=coge_('rope-pull','fijas');T0=G.F/30;G.sube=0;g=tiempo(G,[(0,0),(.13,.32),(.52,.98),(.68,1.12),(.82,1.42),(1.2,2.02),(T0,2.2)],True);t=g.t;L=2.2;F=g.F
    # la soga, recta: las manos corren por ella
    for q in('mL','mR'):g.p[q][:,0]=.0;g.p[q][:,1]=.985+(g.p[q][:,1]-.95)*.45;
    e=np.maximum(0,np.cos(4*np.pi*(t-.42)/L))**1.5 # cada tirón, uno por mano
    e=gauss(np.tile(e,3)[:,None],2)[F:2*F,0];g.p['pL'][:,2]-=.13;tr_=min(g.p['pL'][:,2].mean(),g.p['pR'][:,2].mean());cadera(g,np.stack([0*t,-.02-.07*e,(tr_-g.r[:,2])*1.0-.03-.15*e],1),True,brazos=0);tuerce(g,'ade',-37-12*e,bucle=True);sg=np.cos(2*np.pi*(t-.42)/L);tuerce(g,'gira',-15*sg,bucle=True);J3=((4,.3),(5,.65),(6,1.));tuerce(g,'ade',18+9*e,J3,True);g.u={'L':np.full(F,.95),'R':np.full(F,.95)}
    for q in('mL','mR'):g.p[q][:,0]=.03;g.p[q][:,1]=1.10-.10*(g.p[q][:,2]-.15)
    v={q:np.gradient(np.tile(g.p[q][:,2],3))[F:2*F]*30 for q in('mL','mR')}
    for q in v:g.u[q[1]]=.55+.42*suelta((v[q]<.15).astype(float),1.5,True)
    resuelve(g,True,manos=.3,emp=[('L',Z_),('R',Z_)]);return g
def lanzar():
    g=tiempo(coge_('spear-throw','suelto'),[(0,0),(.12,.30),(.32,.78),(.38,.92),(.50,1.06),(.60,1.17),(.70,1.31),(.80,1.58),(1.0,1.98),(1.33,2.45)]);t=g.t;an=np.exp(-((t-.84)/.26)**2);ti=1.07;go=S2(ti-.12,ti+.08,t)*np.exp(-np.maximum(0,t-ti-.12)/.30)
    # carga atrás, la cadera sale antes que el brazo, y el cuerpo se va detrás de la lanza
    cadera(g,np.stack([0*t,-.035*an-.02*go,-.04*an+.10*np.exp(-((t-1.12)/.18)**2)],1));tuerce(g,'gira',-13*an+13*go);tuerce(g,'ade',-5*an+17*go);tuerce(g,'lado',7*an);g.p['mR']+=np.stack([0*t,.03*an,-.06*an],1);g.p['mR'][:,1]+=.10*np.exp(-((t-1.05)/.07)**2);mira(g,4*an-15*go,13*an-11*go)
    # el pie de atrás se levanta y llega con el cuerpo
    w=S2(1.10,1.42,t)*(1-S2(1.75,2.2,t));g.p['pR']+=np.stack([.0*w,.05*np.sin(np.pi*S2(1.10,1.42,t))+.05*np.sin(np.pi*S2(1.75,2.2,t)),.20*w],1);g.c['pR']=((t<1.10)|((t>1.42)&(t<1.75))|(t>2.2)).astype(float);g.u['R']=1-.85*S2(ti-.02,ti+.05,t)+.2*S2(1.4,2,t);g.u['L']=.3+0*t
    f=g.p['pL'][0]*.5+g.p['pR'][0]*.5;pi=pie(f[2],f[0]);e=cambio(pi,g.pose(0),18,mR=(0,1,(-.10,.05,.10)));s=cambio(g.pose(-1),pi,12);n=g.F;pi0=pi.pose(0);pi0.u['R'][:]=1;e.u['R'][:]=1;g=pega(pi0,e,g,s,pi);costura(g,[1,19,19+n],2.5);resuelve(g,manos=.5);g.golpe=19/30+ti;return g
def ficha2(n,g):
    P=puntos(g.D,fk(g.D,g.r));re=[]
    for k in LIM:
        w=P[k]+np.outer(g.Y,Y_);re.append(max([no(w[i:j+1]-w[i:j+1].mean(0)).max()*100 for i,j in tramos(g.c[k]>.5) if j-i>2] or [0]))
    q=conti(aq(g.D));dv=np.degrees(2*np.arccos(np.clip(np.abs(np.sum(q[1:]*q[:-1],-1)),0,1)))*30;j=np.abs(np.diff(P['mL']+0,2,axis=0)).max()
    return '%-10s %5.2fs · resbala mI %.1f mD %.1f pI %.1f pD %.1f cm · no llega %.1f · se acerca %.1f · giro máx %.0f°/s (%s, %.2fs)'%((n,g.F/30)+tuple(re)+(max(e[g.c[k]>.5].max(initial=0) for k,e in g.err.items()),g.de,dv.max(),ART[dv.max(0).argmax()],dv.max(1).argmax()/30))
def guarda2(L,sal):
    ini=0;cl=[];Q=[];A=[];G_={}
    for n,g,b in L:
        F=g.F;M=dict(D=g.D,raiz=g.r,ma=np.zeros((F,2),int));v=np.abs(g.p['pL'][:,1]);su=b.get('suelo',False);M['c4']=np.stack([0*g.c['pL'],g.c['pL'],0*g.c['pR'],g.c['pR']],1).astype(int) if su else np.zeros((F,4),int);B=dict(q=conti(aq(np.stack([M['D'][:,j] if PA[j]<0 else np.swapaxes(M['D'][:,PA[j]],1,2)@M['D'][:,j] for j in range(NJ)],1))),v=np.zeros((F,2)),om=np.zeros(F),off=g.r,c4=M['c4']);yb=b.get('yb',0);o=B['off']-[0,yb,0];Y=g.Y+yb
        ro=[(k,round(float(np.where(g.c[k]>.5,e,0).max()),1),round(float(np.where(g.c[k]>.5,e,0).argmax()/30),2)) for k,e in g.err.items() if np.where(g.c[k]>.5,e,0).max()>1.2];ro and print('   ojo',ro)
        assert abs(o).max()<2.047,(n,o.min(0),o.max(0));cl.append([n,'G',ini,F]);Q.append(B['q'].reshape(F,-1));A.append(np.concatenate([B['v']*4000,B['om'][:,None]*3000,o*16000,B['c4']@np.array([1,2,4,8])[:,None]],1));x=dict(ini=ini,n=F,golpe=round(float(getattr(g,'golpe',0)),2),fin=round((F-1)/30,2))
        if b.get('bucle'):x['sost']=[0,round(F/30,3)];x['sube']=round(float(g.sube),3)
        if not su:x['y']=[round(float(v),3) for v in Y];x.setdefault('sube',0)
        for k in('vuelta','util'):
            if hasattr(g,k):x[k]=getattr(g,k)
        if hasattr(g,'golpes'):x['golpes']=g.golpes
        if hasattr(g,'queda'):x['queda']=1;x['lleva']=g.lleva
        ap_=sum((g.c[k]>.5).astype(int)<<i for i,k in enumerate(LIM));x['apoyo']=base64.b64encode(ap_.astype('u1').tobytes()).decode();x['puno']=base64.b64encode(np.round(np.stack([g.u['L'],g.u['R']],1).clip(0,1)*255).astype('u1').tobytes()).decode()
        # dónde está cada mano y cada pie que aguanta, respecto al cero del gesto: [cuál, desde, hasta, x, y, z]
        W={k:g.p[k]+np.outer(Y-yb,Y_) for k in LIM};x['fijo']=[[k,i,j]+[round(float(q),3) for q in W[k][i:j+1].mean(0)] for k in LIM for i,j in tramos(g.c[k]>.5) if j-i>2]
        for k in('suelo_y','baja','roca'):
            if k in b:x[k]=b[k]
        G_[n]=x;ini+=F;print(ficha2(n,g))
    Q=np.round(np.concatenate(Q)*32767).astype('<i2');A=np.round(np.concatenate(A)).clip(-32768,32767).astype('<i2');open(sal+'.bin','wb').write(Q.tobytes()+A.tobytes());json.dump(dict(n=ini,fps=30,clips=cl,juntas=[[round(float(x),4) for x in c] for c in C],suela={s:SUELA[s].tolist() for s in'LR'},g=G_),open(sal+'.json','w'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize(sal+'.bin')//1024,'KB +',os.path.getsize(sal+'.json')//1024,'KB,',round(ini/30,1),'s')
def claves(t,ks):
    """curva suave que pasa por cada clave (segundo, valor…) y se para donde la clave es un extremo"""
    b=np.array([k[0] for k in ks],float);V=np.array([np.ravel(k[1]) for k in ks],float);h=np.diff(b);s=np.diff(V,axis=0)/h[:,None];m=np.zeros_like(V);m[1:-1]=np.where(s[1:]*s[:-1]>0,2*s[1:]*s[:-1]/(s[1:]+s[:-1]+1e-12),0);i=np.clip(np.searchsorted(b,t,'right')-1,0,len(h)-1);u=np.clip((t-b[i])/h[i],0,1)[:,None];H=h[i][:,None];return (2*u**3-3*u*u+1)*V[i]+(u**3-2*u*u+u)*H*m[i]+(-2*u**3+3*u*u)*V[i+1]+(u**3-u*u)*H*m[i+1]
def mango(g,ks):
    """una herramienta a dos manos. Claves (t, mano izquierda, dirección del mango, dónde va la derecha en el mango): las dos manos salen del mango, nunca al revés"""
    t=g.t;a=claves(t,[(k[0],k[1]) for k in ks]);d=n1(claves(t,[(k[0],k[2]) for k in ks]));s=claves(t,[(k[0],k[3]) for k in ks]);g.p['mL']=a;g.p['mR']=a+d*s;g.dir=d;return d
def rueda(g,f):
    """el mismo bucle, empezado en otro cuadro"""
    r=lambda v:np.roll(v,-f,0);o=Ge(r(g.D),r(g.r),{k:r(v) for k,v in g.p.items()},{k:r(v) for k,v in g.c.items()},{k:r(v) for k,v in g.u.items()},g.Y);o.sube=0;return o
def repite(g,n):
    o=pega(*[g]*n);o.dir=np.concatenate([g.dir]*n);return o
def talar():
    G=coge_('chop-tree','suelto');T0=G.F/30;L=1.7;g=tiempo(G,[(0,0),(.03,.30),(.12,.44),(.22,.54),(.30,.86),(.62,1.24),(T0,L)],True);t=g.t;hi=.54
    an=np.exp(-((t-.26)/.2)**2)+np.exp(-((t-L-.1)/.25)**2);gol=S2(.38,hi,t)*(1-S2(.86,1.25,t))
    # la cadera empuja antes que los brazos; las rodillas ceden al dar
    tuerce(g,'gira',-24*an+22*gol);tuerce(g,'ade',7*gol);cadera(g,np.stack([.05*S2(.32,.5,t)*(1-S2(.9,1.5,t))-.03*an,-.05*gol,.05*S2(.32,.5,t)*(1-S2(.9,1.5,t))-.04*an],1));tuerce(g,'ade',onda(t,hi,1.6,8,9));mira(g,0,32*an-10*gol)
    A=(-.17,1.20,.24);dA=(-.52,.40,-.76);H=(.16,.93,.40);dH=(-.24,-.03,.97)
    mango(g,[(0,A,dA,.40),(.28,(-.21,1.24,.20),(-.44,.38,-.82),.42),(.43,(.10,1.08,.40),(-.93,.22,.18),.30),(hi,H,dH,.15),(.80,H,dH,.15),(.92,(.14,.97,.30),(-.26,.06,.96),.20),(1.25,(.10,1.02,.34),(-.75,.40,.40),.34),(L,A,dA,.40)]);g.u={k:np.ones(g.F) for k in'LR'}
    n=3;W=repite(g,n);f=(g.p['pL']+g.p['pR'])[0]/2;pi=pie(f[2]-.02,f[0]);e=cambio(pi,g.pose(0),22,mR=(0,1,(-.06,0,.14)),mL=(0,1,(0,0,.10)));s=cambio(g.pose(-1),pi,22,mR=(0,1,(-.06,0,.14)),mL=(0,1,(0,0,.10)));o=pega(pi,e,W,s,pi);a0=1+e.F;d=np.concatenate([[ (-.2,-.6,.77)]*1,[(-.2,-.6,.77)]*e.F,W.dir,[(-.2,-.6,.77)]*(s.F+1)]);k=np.arange(e.F)/e.F;d[1:a0]=n1((1-S2(0,1,k))[:,None]*n1(np.array([-.5,.0,.85]))+S2(0,1,k)[:,None]*n1(np.array(dA)));d[0]=d[1];k=np.arange(s.F)/s.F;b0=a0+W.F;d[b0:b0+s.F]=n1((1-S2(0,1,k))[:,None]*n1(np.array(dA))+S2(0,1,k)[:,None]*n1(np.array([-.5,.0,.85])));d[-1]=d[-2]
    costura(o,[1,a0,b0,b0+s.F],2.5);o.dir=n1(gauss(d,1.));w=np.ones(o.F);w[:a0]=S2(0,1,np.arange(a0)/a0);w[b0:]=1-S2(0,1,np.arange(o.F-b0)/(o.F-b0))
    q=W.p;M=slice(a0,b0);o.p['mL'][M]=q['mL'];o.p['mR'][M]=q['mR'];resuelve(o,manos=.7,emp=[('R',o.dir,1.,1),('L',o.dir,w,1)]);o.golpes=[round(a0/30+hi+i*L,2) for i in range(n)];o.golpe=o.golpes[0];o.vuelta=[round(a0/30,3),round((a0+g.F)/30,3)];o.util=dict(largo=.80,mano='L',punta=[round(float(v),3) for v in np.array(H)+n1(np.array(dH))*.72]);return o
def labrar():
    G=coge_('shovel-dig','suelto');G.sube=0;T0=G.F/30;G=rueda(G,63);G.sube=0;L=2.1;g=tiempo(G,[(0,0),(.12,.34),(1.0,.52),(2.0,.66),(2.6,1.16),(3.3,1.55),(T0,L)],True);t=g.t;hi=.66
    an=np.exp(-((t-.30)/.24)**2)+np.exp(-((t-L-.05)/.3)**2);gol=S2(.44,hi,t)*(1-S2(1.15,1.7,t))
    tuerce(g,'ade',-13*an+9*gol);cadera(g,np.stack([0*t,.02*an-.03*gol,-.02*an-.05*S2(.70,1.15,t)*(1-S2(1.2,1.7,t))],1));tuerce(g,'ade',onda(t,hi,1.5,8,9));mira(g,8*an,0)
    A=(.02,1.30,.36);dA=(-.52,.70,-.50);H=(.07,.63,.36);dH=(-.10,-.70,.70);K=(.07,.70,.17);dK=(-.10,-.76,.64)
    mango(g,[(0,A,dA,.36),(.30,(.01,1.38,.33),(-.54,.62,-.58),.38),(.50,(.05,1.12,.48),(-.30,.55,.78),.34),(hi,H,dH,.30),(.76,H,dH,.30),(1.16,K,dK,.32),(1.50,(.06,.92,.26),(-.14,-.10,.98),.36),(L,A,dA,.36)]);g.u={k:np.ones(g.F) for k in'LR'};return monta_(g,3,hi,L,dA,(.0,-.25,.97),dict(largo=.95,mano='L',punta=[round(float(v),3) for v in np.array(H)+n1(np.array(dH))*.86]),26)
def monta_(g,n,hi,L,dA,d0,util,ne=22):
    """entrada de pie, n vueltas y salida de pie, con la herramienta en las manos todo el rato"""
    W=repite(g,n);f=(g.p['pL']+g.p['pR'])[0]/2;pi=pie(f[2]-.02,f[0]);v=dict(mR=(0,1,(-.10,0,.30)),mL=(0,1,(.04,0,.22)));e=cambio(pi,g.pose(0),ne,**v);s=cambio(g.pose(-1),pi,ne,**v);o=pega(pi,e,W,s,pi);a0=1+ne;b0=a0+W.F;x=np.concatenate([S2(0,1,np.arange(a0)/a0),np.ones(W.F),1-S2(0,1,np.arange(ne+1)/ne)]);dd=np.concatenate([np.tile(n1(np.array(dA)),(a0,1)),W.dir,np.tile(n1(np.array(dA)),(ne+1,1))]);o.dir=n1(gauss(n1(np.tile(n1(np.array(d0,float)),(o.F,1))*(1-x)[:,None]+dd*x[:,None]),1.))
    costura(o,[1,a0,b0,b0+ne],2.5);M=slice(a0,b0);o.p['mL'][M]=W.p['mL'];o.p['mR'][M]=W.p['mR'];resuelve(o,manos=.7,emp=[('R',o.dir,1.,1),('L',o.dir,x,1)]);o.golpes=[round(a0/30+hi+i*L,2) for i in range(n)];o.golpe=o.golpes[0];o.vuelta=[round(a0/30,3),round((a0+g.F)/30,3)];o.util=util;return o
def atar():
    """de rodillas: la izquierda sujeta el cruce, la derecha da tres vueltas de cuerda y luego tiran las dos, dos veces"""
    g=tiempo(coge_('fixing-kneeling','suelto'),[(0,0),(.9,1.1),(1.2,1.5),(3.6,4.3),(5.0,5.7),(5.35,6.2),(6.45,7.5)]);t=g.t;B=np.array([.03,.33,.55]);w=(S2(.85,1.45,t)*(1-S2(5.75,6.35,t)))[:,None]
    a=2*np.pi*claves(t,[(0,0),(1.4,0),(2.2,1),(2.95,2),(3.75,3),(7.5,3)])[:,0];ti=np.exp(-((t-4.35)/.17)**2)+1.0*np.exp(-((t-5.15)/.22)**2);v=S2(3.75,4.1,t);R=B+np.stack([-.045-.02*np.cos(a)-.25*ti-.02*v,.145*np.cos(a),-.14*np.sin(a)-.01],1);I=B+np.stack([.062+.23*ti,.02+0*t-.02*ti,0*t-.03],1)
    g.p['mR']=g.p['mR']*(1-w)+R*w;g.p['mL']=g.p['mL']*(1-w)+I*w;g.c['mL']=((t>1.5)&(t<4.0)).astype(float);J3=((4,.3),(5,.65),(6,1.));tuerce(g,'ade',(3+4*np.sin(a))*w[:,0]-14*ti);tuerce(g,'gira',6*np.sin(a)*w[:,0]);tuerce(g,'lado',-5*np.cos(a)*w[:,0]*(t<3.8));mira(g,8*w[:,0]-3*ti,0);g.p['mR']=g.p['mR']*(1-w)+R*w;g.p['mL']=g.p['mL']*(1-w)+I*w;g.u={'L':.35+.6*w[:,0],'R':.35+.6*w[:,0]}
    f=(g.p['pL']+g.p['pR'])[0]/2;pi=pie(f[2],f[0]);n=g.F;e=cambio(pi,g.pose(0),12);s=cambio(g.pose(-1),pi,12);o=pega(pi,e,g,s,pi);costura(o,[1,13,13+n,25+n],2.5);resuelve(o,manos=.5);o.golpes=[round(13/30+4.35,2),round(13/30+5.15,2)];o.golpe=o.golpes[0];o.util=dict(cruce=B.tolist());return o
def plantar():
    """coge un poste del suelo, lo pone de pie y lo hinca en el hoyo de dos empujones"""
    g=tiempo(coge_('pick-up','suelto'),[(0,0),(.35,.34),(.72,.76),(1.0,1.1),(1.15,1.42),(1.45,1.95),(1.72,2.4),(1.93,2.75),(1.95,5.2)]);t=g.t;h1,h2=3.95,4.60;em=np.exp(-((t-h1)/.13)**2)+.8*np.exp(-((t-h2)/.13)**2);su=np.exp(-((t-h1+.33)/.17)**2)+.6*np.exp(-((t-h2+.30)/.15)**2)
    ce=claves(t,[(0,(0,.095,.40)),(1.25,(0,.095,.40)),(1.7,(0,.30,.36)),(2.2,(0,.84,.34)),(2.75,(.02,.98,.50)),(3.25,(0,1.11,.44)),(3.38,(0,1.11,.42)),(h1-.24,(0,1.31,.42)),(h1,(0,1.04,.42)),(h2-.26,(0,1.20,.42)),(h2,(0,.93,.42)),(5.2,(0,.93,.42))]);an=claves(t,[(0,0),(2.15,0),(3.25,1),(5.2,1)])[:,0]*np.pi/2;d=np.stack([np.cos(an),np.sin(an),-.12*np.sin(2*an)],1);d=n1(d);sp=claves(t,[(0,.19),(1.9,.20),(2.6,.31),(3.25,.27),(3.6,.17),(5.2,.17)]);w=S2(.45,1.15,t)[:,None];g.p['mL']=g.p['mL']*(1-w)+(ce+d*sp)*w;g.p['mR']=g.p['mR']*(1-w)+(ce-d*sp)*w
    gi=np.sin(2*an);x=(g.p['mL']).copy(),(g.p['mR']).copy();tuerce(g,'ade',8*np.exp(-((t-1.6)/.4)**2)-7*S2(2.1,2.6,t)*(1-S2(3.0,3.5,t))-9*su+20*em);tuerce(g,'lado',-7*gi);cadera(g,np.stack([.03*gi,.04*su-.17*em,-.03*S2(1.3,1.9,t)*(1-S2(3,3.5,t))+.02*em],1),brazos=0);mira(g,-10*np.exp(-((t-3.0)/.5)**2)+10*S2(3.4,3.7,t),0);g.p['mL'],g.p['mR']=x
    g.u={k:.3+.7*S2(1.02,1.2,t) for k in'LR'};f=(g.p['pL']+g.p['pR'])[0]/2;pi=pie(.11);e=cambio(pi,g.pose(0),9);n=g.F;s=cambio(g.pose(-1),pi,20,mR=(.1,1,(-.05,0,.03)),mL=(.0,.85,(.10,0,.03)));o=pega(pi,e,g,s,pi);costura(o,[1,10,10+n,30+n],2.5);D=np.concatenate([np.tile(d[0],(10,1)),d,np.tile(d[-1],(21,1))]);ww=np.concatenate([np.zeros(10),w[:,0],1-S2(0,.85,np.arange(21)/20)]);o.p['mL'][10:10+n],o.p['mR'][10:10+n]=x;resuelve(o,manos=.7,emp=[('R',D,ww,1),('L',D,ww,-1)]);k=10/30;o.golpes=[round(k+h1,2),round(k+h2,2)];o.golpe=round(k+1.25,2);o.lleva=[o.golpe,round(k+5.2,2)];o.queda=1;P0=(o.p['mL']+o.p['mR'])/2;o.util=dict(largo=2.2,entre='LR',hoyo=[0,0,.42]);return o
def sembrar():
    g=tiempo(coge_('farm-plantseed','suelto'),[(0,0),(.55,.62),(.9,1.1),(1.55,2.1),(1.85,2.45),(2.3,3.1),(2.77,3.7)]);t=g.t;b=np.exp(-((t-1.55)/.5)**4);tuerce(g,'ade',13*b);mira(g,6*b,0);w=(S2(.75,1.2,t)*(1-S2(2.35,2.8,t)))[:,None];R=claves(t,[(0,(-.10,.30,.40)),(1.15,(-.06,.12,.60)),(1.30,(.04,.045,.58)),(1.47,(.0,.17,.58)),(1.64,(-.07,.045,.64)),(1.81,(-.11,.17,.62)),(1.98,(-.18,.045,.66)),(2.10,(-.17,.05,.66)),(2.34,(.03,.045,.56)),(2.6,(-.05,.25,.45)),(3.7,(-.1,.5,.3))]);g.p['mR']=g.p['mR']*(1-w)+(R+[g.p['pL'][20,0]*.0,0,0])*w;f=(g.p['pL']+g.p['pR'])[0]/2;pi=pie(f[2],f[0]);n=g.F;e=cambio(pi,g.pose(0),12);s=cambio(g.pose(-1),pi,12);g.u['R']=.9-.75*sum(np.exp(-((t-k-.03)/.07)**2) for k in(1.30,1.64,1.98))-.6*S2(2.0,2.2,t)*(1-S2(2.5,2.9,t));sx=claves(t,[(0,0),(1.3,1),(1.64,0),(1.98,-1),(2.34,.8),(2.9,0),(3.7,0)])[:,0];q_=g.p['mR'].copy();tuerce(g,'gira',6*sx);g.p['mR']=q_;o=pega(pi,e,g,s,pi);costura(o,[1,13,13+n,25+n],2.5);resuelve(o,manos=.4);o.golpes=[round(13/30+k,2) for k in(1.30,1.64,1.98)];o.golpe=o.golpes[0];return o
if __name__=='__main__':
    tr=trepar();ag=agarrar(tr);al=alzar(tr);p0=pie();p0=pega(p0,p0,p0,p0);p0.err={k:np.zeros(4) for k in LIM};p0.de=0;L=[('pie0',p0,dict(suelo=1)),('agarra',ag,dict(suelo_y=ag.suelo,roca=.30)),('trepa',tr,dict(bucle=1,roca=.30)),('alza',al,dict(baja=round(al.baja,3),roca=.30)),('cuelga',colgar(),dict(bucle=1,roca=.30)),('palo',palo(),dict(bucle=1)),('coge2',coger(),dict(suelo=1)),('cogepeso',cogerpeso(),dict(suelo=1)),('mesa',mesa(),dict(suelo=1)),('martilla',martillar(),dict(suelo=1)),('cuerda',tirar(),dict(suelo=1,bucle=1)),('jabalina',lanzar(),dict(suelo=1)),('tala',talar(),dict(suelo=1)),('labra',labrar(),dict(suelo=1)),('ata',atar(),dict(suelo=1)),('planta',plantar(),dict(suelo=1)),('siembra',sembrar(),dict(suelo=1))];guarda2(L,sys.argv[2])
