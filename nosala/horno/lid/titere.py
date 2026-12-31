"""El títere: un cuerpo entero llevado por hilos (cadera, pecho, cabeza, pies, puño y hoja, escudo) que se tiran en momentos distintos.
Los golpes de la lid se componen aquí: cada hilo tiene sus propias claves, y por eso la fuerza puede nacer del pie, pasar a la cadera,
al hombro y a la mano, y llegar la hoja la última. Encima va el temblor de un actor de verdad (CMU), y debajo, si se quiere, el cuerpo entero de un actor.
  Coordenadas: metros, y arriba, mira a +z, x crece a SU izquierda. Ángulos en grados: rumbo + = gira a su izquierda; ade + = se echa adelante; lado + = se tuerce a su izquierda.
  hilos  cad [x,y,z] raíz de la cadera · pel, tor, cab [rumbo,ade,lado] de cadera, pecho y cabeza, en el mundo · man [x,y,z] puño derecho, contado desde debajo de la cadera (y desde el suelo)
         hoj hacia dónde apunta la hoja · cod hacia dónde mira el codo derecho · esc [x,y,z] centro del escudo (como man) · nor cara de fuera del escudo · ant del codo a la mano, por detrás del escudo
         pL, pR [x,z,rumbo] bola de cada pie · tL, tR grados de talón levantado"""
from pasa_m2m import *
CAP=os.environ.get('CAPTURAS','.');os.chdir(CAP) # aquí dentro: bvh/ (CMU) y m2m/ (Mesh2Motion abiertos con abre.mjs)
GR=np.radians
EJ={'L':n1(np.array([-.503,.583,.637])),'R':n1(np.array([.503,.583,.637]))}  # por dónde va el mango dentro del puño
KE=n1(np.cross(EJ['L'],ANT('L')));KE=n1(KE-ANT('L')*(KE@ANT('L')))              # dorso del antebrazo izquierdo: la cara de fuera del escudo
CE_F,CE_K=.04,.052 # el centro del escudo, desde el codo: a lo largo del antebrazo y hacia fuera
RO=dict(cad=[0,.81,-.03],pel=[-40,5,0],tor=[-34,13,0],cab=[-2,8,0],man=[-.36,1.04,.31],hoj=[.16,.88,.44],cod=[-.55,-.9,-.3],esc=[.20,1.00,.36],nor=[-.02,.10,1],ant=[-.90,.18,.34],pL=[.15,.28,8],pR=[-.17,-.28,-48],tL=[0],tR=[16])
GUARDIA={k:np.array(v,float) for k,v in RO.items()}
def curva(ks,t):
    """claves (t,v) → curva sin rebotes de propina: donde se para, se para"""
    ks=sorted(ks,key=lambda k:k[0]);b=np.array([k[0] for k in ks],float);v=np.array([k[1] for k in ks],float)
    if len(b)==1:return np.repeat(v,len(t),0)
    h=np.diff(b)[:,None];s=np.diff(v,axis=0)/h;m=np.zeros_like(v)
    if len(b)>2:
        w1=2*h[1:]+h[:-1];w2=h[1:]+2*h[:-1];ok=s[1:]*s[:-1]>1e-12;m[1:-1]=np.where(ok,(w1+w2)/np.where(ok,w1/np.where(ok,s[:-1],1)+w2/np.where(ok,s[1:],1),1),0)
    i=np.clip(np.searchsorted(b,t,'right')-1,0,len(b)-2);hh=h[i];u=np.clip((t-b[i])[:,None]/hh,0,1)
    return (2*u**3-3*u*u+1)*v[i]+(u**3-2*u*u+u)*hh*m[i]+(-2*u**3+3*u*u)*v[i+1]+(u**3-u*u)*hh*m[i+1]
def giro(a):
    """[rumbo, ade, lado] en grados → giro del mundo"""
    a=GR(a);F=len(a);return np.array([ry(x) for x in a[:,0]])@rot(np.tile(X_,(F,1)),a[:,1])@rot(np.tile(Z_,(F,1)),a[:,2]*-1)
def entre(A,B,k):return am(slerp(aq(A),aq(B),np.broadcast_to(np.asarray(k,float),(len(A),))[:,None]))
def pasos(k0,L,t):
    """pie que va a pasos: L=[(sale, llega, [x,z,rumbo], alto)…]. Entre paso y paso, clavado"""
    F=len(t);p=np.tile(np.asarray(k0,float),(F,1));y=np.zeros(F);vu=np.zeros(F);a=np.asarray(k0,float)
    for s,l,b,*al in sorted(L,key=lambda x:x[0]):
        b=np.asarray(b,float);u=np.clip((t-s)/(l-s),0,1);d=np.hypot(*(b-a)[:2]);al=al[0] if al else .035+.10*min(1,d/.7);k=u*u*(3-2*u);k=.35*k+.65*np.clip(u*1.0,0,1)**1.25*(1-(1-u)**3*(1-u)) if False else k
        q=(t>s)&(t<l);p=np.where((t>s)[:,None],a+(b-a)*k[:,None],p);y=np.where(q,al*np.sin(np.pi*u**.8)**1.2,y);vu=np.where(q,u,vu);vu=np.where(t>=l,0,vu);a=b
    return p,y,vu
class Hilo(dict):pass
def tira_de(dur,claves,pL=(),pR=(),ini=None,fin=None,vida=None,base=None,quita=()):
    """claves=[(t,{hilo:valor})…]. ini y fin: postura de entrada y de salida (GUARDIA si no se dice; fin=False: acaba en lo último que se pidió). Devuelve los hilos muestreados"""
    F=int(round(dur*30))+1;t=np.arange(F)/30;ini=ini or GUARDIA;H=Hilo(t=t)
    for k in GUARDIA:
        if k in('pL','pR'):continue
        ks=[(a,c[k]) for a,c in claves if k in c]
        if k not in ini:ini=dict(ini,**{k:RO[k]})
        if not ks or ks[0][0]>0:ks=[(0,ini[k])]+ks
        if fin is not False and ks[-1][0]<dur-1e-6:ks=ks+[(dur,(fin or GUARDIA)[k])]
        H[k]=curva([(a,np.atleast_1d(np.asarray(v,float))) for a,v in ks],t)
    for k in {k for _,c in claves for k in c}-set(GUARDIA):
        ks=[(a,c[k]) for a,c in claves if k in c];H[k]=curva([(a,np.atleast_1d(np.asarray(v,float))) for a,v in ks],t)
    H['pL'],H['yL'],H['uL']=pasos(ini['pL'],pL,t);H['pR'],H['yR'],H['uR']=pasos(ini['pR'],pR,t);return H
def zapato(H,s):
    """giro y tobillo de un pie: clavado por la bola, con el talón levantado lo que diga tL/tR y el despegue del paso"""
    p,y,u=H['p'+s],H['y'+s],H['u'+s];m=SUELA[s][2]-SUELA[s][0];a0=np.arctan2(m[0],m[2]);an=GR(p[:,2]);R=np.array([ry(a-a0) for a in an]);f=np.stack([np.sin(an),0*an,np.cos(an)],1)
    ta=H['t'+s][:,0]+np.where(u>0,26*np.sin(np.pi*np.clip(u*1.35,0,1))-16*np.sin(np.pi*np.clip((u-.45)/.55,0,1)),0);ta=gauss(ta[:,None],.7)[:,0];R=rot(np.cross([0,1.,0],f),GR(ta))@R
    b=np.stack([p[:,0],y+SUELA[s][1][1],p[:,1]],1);j=PIE[s][2];S=SUELA[s]-SUELA[s][1];W=b[:,None]+np.einsum('fab,kb->fka',R,S);b[:,1]+=np.maximum(0,.003-W[...,1].min(1));return R,b+ap(R,C[j]-SUELA[s][1]),b,ta
def blando(d,tope,ancho):
    """llega al tope sin chocar con él"""
    x=(d-(tope-ancho))/ancho;return np.where(x<=0,d,tope-ancho+ancho*np.tanh(np.maximum(x,0)))
A0=float(np.degrees(np.arccos(EJ['R']@ANT('R'))));A_=(61.,114.);PSI=80. # lo que da la muñeca entre hoja y antebrazo, y lo que gira el antebrazo a cada lado
def gir(e,a):
    """giros de a (…) radianes alrededor de e (…,3) o de un eje fijo"""
    a=np.asarray(a,float);e=np.broadcast_to(e,a.shape+(3,));K=np.zeros(a.shape+(3,3));K[...,0,1]=-e[...,2];K[...,0,2]=e[...,1];K[...,1,0]=e[...,2];K[...,1,2]=-e[...,0];K[...,2,0]=-e[...,1];K[...,2,1]=e[...,0];s=a[...,None,None];return np.eye(3)+np.sin(s)*K+(1-np.cos(s))*(K@K)
def brazo_dcho(D,P,man,hd,cod,s='R',minc=A_[0],terco=.20,largo=.955):
    """del puño y la hoja al brazo. Se prueba con el codo más arriba o más abajo y con el antebrazo más o menos girado, y se queda el camino que mejor sigue a la hoja sin pasar de lo que da un brazo"""
    a,b,c=BRA[s][:3];F=len(man);L1,L2=no(C[b]-C[a]),no(C[c]-C[b]);LL=L1+L2;pu=PUNO[s]-C[c];g=ANT(s);S=P[:,a];n0=n1(np.cross(EJ[s],g));e0=EJ[s];A1=n1(C[b]-C[a]);h0=BIS(s);B0=marco(A1,h0).T;B1=marco(g,h0).T
    v=man-S;d=no(v);man=S+v*(blando(d,LL*largo+.07,.07 if largo<.96 else .015)/np.maximum(d,1e-6))[:,None];cod=n1(cod);eje=n1(man-S)
    minc=np.broadcast_to(np.asarray(minc,float),(F,))
    def arma(phi,psi,al):
        """phi (codo), psi (antebrazo), al (muñeca; None = la que mejor siga a la hoja), en grados, de forma (F,…)"""
        ex=phi.shape[1:];aj=lambda x:np.broadcast_to(x.reshape((F,)+(1,)*len(ex)+x.shape[1:]),(F,)+ex+x.shape[1:]);S_,m_,h_=aj(S),aj(man),aj(hd);po=np.einsum('...ab,...b->...a',gir(aj(eje),GR(phi)),aj(cod));mu=m_-n1(m_-S_)*.075;Rp=gir(g,GR(psi))
        for _ in range(5):
            q=mu-S_;dq=np.linalg.norm(q,axis=-1,keepdims=True);e=np.clip(dq,.175,LL*(.972 if largo<.96 else .992));w=q/np.maximum(dq,1e-6);p=n1(po-w*np.sum(po*w,-1,keepdims=True));k=(L1*L1-L2*L2+e*e)/(2*e);m=w*k+p*np.sqrt(np.maximum(L1*L1-k*k,1e-9));fo=n1(w*e-m);h=n1(np.cross(m,fo));Da=np.stack([n1(m),h,np.cross(n1(m),h)],-1)@B0;Db=np.stack([fo,h,np.cross(fo,h)],-1)@B1@Rp
            if al is None:
                x=np.einsum('...ba,...b->...a',Db,h_);an=np.degrees(np.arctan2(x@n1(e0-g*(e0@g)),x@g));an=np.where(an<-60,A_[1],an);an=np.clip(an,minc.reshape((F,)+(1,)*(an.ndim-1)),A_[1])
            else:an=al
            Dc=Db@gir(n0,GR(A0-an));mu=m_-Dc@pu
        return Da,Db,Dc,an,Dc@e0,choca(np.stack([S_+m*.8,S_+m,S_+m*.6+(mu-S_)*.4,S_+m*.25+(mu-S_)*.75,mu,m_],-2))
    def choca(X):
        """cuánto se meten codo, antebrazo y puño en el pecho (centímetros, a ojo de elipse)"""
        c_=P[:,2].reshape((F,)+(1,)*(X.ndim-2)+(3,));x=np.einsum('fba,f...b->f...a',D[:,2],X-c_) if X.ndim==3 else np.einsum('fba,fknb->fkna',D[:,2],X-c_);r=np.sqrt((x[...,0]/.225)**2+((x[...,2]-.01)/.175)**2);return np.sum(np.where((x[...,1]>-.35)&(x[...,1]<.36),np.maximum(0,1-r)*18,0),-1)
    if arma.__doc__ and np.degrees(np.arccos(np.clip((gir(n0,np.array(GR(20.)))@e0)@g,-1,1)))>A0:n0=-n0
    p1=np.arange(-98,99,14.);p2=np.arange(-72,73,18.);X1,X2=[x.ravel() for x in np.meshgrid(p1,p2,indexing='ij')];_,_,_,_,B,X=arma(np.tile(X1,(F,1)),np.tile(X2,(F,1)),None)
    er=np.degrees(np.arccos(np.clip(np.einsum('fka,fa->fk',B,hd),-1,1)));K=er**2+(X1*terco)**2+(X2*.10)**2+(X*9)**2;dG=((X1[:,None]-X1[None])**2*.5+(X2[:,None]-X2[None])**2*.35);A=K[0];de=[]
    for f in range(1,F):m=A[None]+dG;i=m.argmin(1);de.append(i);A=m.min(1)+K[f]
    i=A.argmin();w=[i]
    for x in de[::-1]:i=x[i];w.append(i)
    w=np.array(w[::-1]);phi=gauss(X1[w][:,None],1.6)[:,0];psi=gauss(X2[w][:,None],1.2)[:,0]
    # afina: el antebrazo busca la hoja sin salirse, a pasos pequeños
    for paso in(10.,5.,2.5,1.2):
        dp=np.array([-1,0,1])*paso;q=np.clip(psi[:,None]+dp,-PSI,PSI);_,_,_,_,B,X=arma(np.tile(phi[:,None],(1,3)),q,None);er=np.degrees(np.arccos(np.clip(np.einsum('fka,fa->fk',B,hd),-1,1)))+X*4;psi=gauss(q[np.arange(F),er.argmin(1)][:,None],.7)[:,0]
    _,_,_,al,_,_=arma(phi,psi,None);al=gauss(al[:,None],.6)[:,0];Da,Db,Dc,_,B,_=arma(phi,psi,al);D[:,a]=Da;D[:,b]=Db;D[:,c]=Dc
    return al,psi,np.degrees(np.arccos(np.clip(np.sum(B*hd,1),-1,1)))
def brazo_izq(D,P,suelo,H):
    """la izquierda sin escudo: H['izq']=[x,y,z] puño, H['pal'] hacia dónde va el mango (o los nudillos cruzados), H['coi'] codo, H['wiz'] cuánto manda (0 la deja con el escudo)"""
    w=H['wiz'][:,0];D2=D.copy();brazo_dcho(D2,P,suelo+H['izq'],n1(H['pal']),H['coi'],'L')
    for j in(8,9,10):D[:,j]=entre(D[:,j],D2[:,j],w)
def suelta_(t,g,a=48.,antes=.16,des=.30):
    """cuánto deja la muñeca que la hoja se alargue con el brazo: solo alrededor del golpe, que es cuando la empuñadura corre en la palma"""
    return A_[0]-(A_[0]-a)*ss_((t-g+antes+.10)/.10)*ss_((g+des+.15-t)/.15)
def fuera(D,P,p,m):
    """una mano no se mete en el pecho: rodea la coraza (elipse en el pecho, m = holgura)"""
    x=np.einsum('fba,fb->fa',D[:,2],p-P[:,2]);q=np.sqrt((x[:,0]/.215)**2+((x[:,2]-.02)/.185)**2);k=np.where((x[:,1]>-.42)&(x[:,1]<.36),np.maximum(1,m/np.maximum(q,.2)),1);k=gauss(k[:,None],1.)[:,0];x[:,0]*=k;x[:,2]=(x[:,2]-.02)*k+.02;return P[:,2]+np.einsum('fab,fb->fa',D[:,2],x)
def cuerpo_(H,T=None,rodilla=.5):
    """de los hilos al cuerpo. T = un actor debajo: manda en cadera, tronco, cabeza y piernas, y de los hilos solo salen los brazos (y lo que se sume en H['mas'])"""
    F=len(H['t']);D=np.tile(np.eye(3),(F,NJ,1,1))
    if T is None:
        A=giro(H['pel']);B=giro(H['tor']);K=giro(H['cab'])
        D[:,0]=A
        for j,k in((1,.30),(2,.66),(3,1.)):D[:,j]=entre(A,B,k)
        for j,k in((4,.30),(5,.65),(6,1.)):D[:,j]=entre(B,K,k)
        r=H['cad'].copy()
    else:D[:]=T['D'][:F];r=T['raiz'][:F].copy()
    for j in(7,11):D[:,j]=D[:,3]
    Rf={};tob={};bo={}
    if T is None:
        for s in'LR':Rf[s],tob[s],bo[s],H['ta'+s]=zapato(H,s)
        # si una pierna no llega, la cadera cede (sin tirones)
        L_=(no(C[16]-C[15])+no(C[17]-C[16]))*.985;ba=np.zeros(F)
        for _ in range(3):
            P=fk(D,r-Y_*ba[:,None])
            for s in'LR':v=tob[s]-P[:,PIE[s][0]];h=np.hypot(v[:,0],v[:,2]);y=np.sqrt(np.maximum(1e-4,L_**2-h*h));ba=np.maximum(ba,ba+np.maximum(0,-v[:,1]-y))
        w=np.maximum.reduce([np.roll(ba,k)*np.exp(-.5*(k/2.2)**2) for k in range(-5,6)]) if ba.max()>0 else ba;H['cede']=ba.max();r=r-Y_*gauss(np.maximum(w,ba)[:,None],1.)
    P=fk(D,r);suelo=np.stack([r[:,0],0*r[:,1],r[:,2]],1)
    # ---- brazo del escudo: el codo cuelga del hombro y el antebrazo va pegado por detrás
    f=n1(H['ant']);n=H['nor'];n=n1(n-f*np.sum(n*f,1)[:,None]);ce=suelo+H['esc'];q=ce+f*.23-n*.05;q2=fuera(D,P,q,1.22);q=ce+f*.10-n*.05;ce=ce+gauss(q2-ce-f*.23+n*.05+fuera(D,P,q,1.18)-q,.8);co=ce-f*CE_F-n*CE_K
    # el hombro acompaña al codo y al puño
    def hombro(D,P,j,c,hacia,k):
        v0=C[c]-C[j];a=ap(D[:,j],v0);e=n1(hacia-P[:,j]);b=n1(n1(a)*(1-k)+e*k);x=np.cross(n1(a),b);s=no(x);an=np.arcsin(np.clip(s,0,1));an=np.minimum(an,.42);D[:,j]=rot(n1(x+1e-12),an)@D[:,j]
    hombro(D,P,7,8,co,.16);man=suelo+H['man']
    man=fuera(D,P,man,1.12);hombro(D,P,11,12,man,.20);P=fk(D,r)
    a,b,c=8,9,10;u=n1(co-P[:,a]);codo=P[:,a]+u*no(C[b]-C[a]);h=np.cross(u,f);h=n1(np.where(no(h)[:,None]<.05,ap(D[:,3],X_),h));D[:,a]=marco(u,h)@marco(n1(C[b]-C[a]),BIS('L')).T;D[:,b]=marco(f,n)@marco(ANT('L'),KE).T;D[:,c]=D[:,b]
    H['Pesc']=codo+f*CE_F+n*CE_K;H['nor_'],H['ant_']=n,f
    # ---- brazo del hierro: puño en su sitio, hoja en su dirección. El codo busca, cerca de donde se le pide, el sitio donde ni la muñeca se quiebra ni el antebrazo se retuerce
    H['dobla'],H['tuerce'],H['alcanza']=brazo_dcho(D,P,man,n1(H['hoj']),H['cod'],minc=getattr(H,'mu',A_[0]),terco=getattr(H,'terco',.20),largo=getattr(H,'largo',.955))
    if 'junta' in H:
        # la otra mano, en el mismo puño: agarra donde de verdad ha quedado la empuñadura
        P2=fk(D,r);d=ap(D[:,14],EJ['R']);p=P2[:,14]+ap(D[:,14],PUNO['R']-C[14])-d*.10;w=H['junta'][:,0];D2=D.copy();brazo_dcho(D2,P2,p,d,H['coi'],'L',50.)
        for j in(8,9,10):D[:,j]=entre(D[:,j],D2[:,j],w)
    if 'izq' in H:brazo_izq(D,fk(D,r),suelo,H)
    # ---- piernas
    if T is None:
        P=fk(D,r);fl=n1(np.stack([np.sin(GR(H['pel'][:,0])),0*r[:,0],np.cos(GR(H['pel'][:,0]))],1));c4=[]
        for s in'LR':
            a,b,c=PIE[s];an=GR(H['p'+s][:,2]);fp=np.stack([np.sin(an),0*an,np.cos(an)],1);sg=1 if s=='L' else -1;lt=np.stack([fl[:,2],0*an,-fl[:,0]],1)*sg;po=n1(fp*(1-rodilla)+fl*rodilla+lt*.16+Y_*.12);ik(D,P[:,a],a,b,c,tob[s],po);D[:,c]=Rf[s];en=H['u'+s]<=0;c4+=[en&(np.abs(H['ta'+s])<4),en&(H['ta'+s]<70)]
        c4=np.stack(c4,1).astype(int)
    else:c4=T.get('c4')
    o=dict(D=D,raiz=r,H=H)
    if c4 is not None:o['c4']=c4
    return o
def ficha_(n,o):
    H=o['H'];P=fk(o['D'],o['raiz']);v=no(np.gradient(P[:,14]+ap(o['D'][:,14],PUNO['R']-C[14]+EJ['R']*.6),axis=0))*30;e={}
    for s in'LR':a,b,c=BRA[s][:3];e[s]=np.degrees(np.arccos(np.clip(np.sum(n1(P[:,b]-P[:,a])*n1(P[:,c]-P[:,b]),1),-1,1)))
    return f"{n:14}{len(P)/30:5.2f}s  punta {v.max():4.1f} m/s a {v.argmax()/30:.2f}s · hoja/antebrazo {H['dobla'].min():.0f}–{H['dobla'].max():.0f}° · giro antebrazo {H['tuerce'].min():.0f}…{H['tuerce'].max():.0f}° · codo dcho {e['R'].min():.0f}–{e['R'].max():.0f}° izq {e['L'].min():.0f}–{e['L'].max():.0f}° · la hoja se aparta de lo pedido {H['alcanza'].mean():.0f}° de media, {H['alcanza'].max():.0f}° a {H['alcanza'].argmax()/30:.2f}s · cede {H.get('cede',0)*100:.1f} cm"
# ---- el temblor de un actor de verdad ----
@lru_cache(16)
def resto(f,a,b,s=2.,bucle=0):
    """lo que se menea un actor quieto alrededor de su postura media: giros (vectores en el mundo) de cadera, pecho y cabeza, y sitio de la cadera. bucle = cuadros que se funden para que dé la vuelta"""
    T=toma(f,a,b+bucle/30);T=gira(T,-rumbo(T['D']).mean());o={}
    for k,j in(('pel',0),('tor',3),('cab',6)):
        q=conti(aq(T['D'][:,j]));m=n1(q.mean(0));w=aq(T['D'][:,j]@am(m[None])[0].T);w=w*np.where(w[:,3:]<0,-1,1);o[k]=gauss(2*w[:,:3],s)
    r=gauss(T['raiz'],s);o['cad']=r-r.mean(0)
    if bucle:
        k=np.arange(bucle)/bucle;k=(k*k*(3-2*k))[:,None]
        for q in o:x=o[q];n=len(x)-bucle;y=x[:n].copy();y[:bucle]=x[n:n+bucle]*(1-k)+x[:bucle]*k;o[q]=np.concatenate([y,y[:1]])
    return{k:v-v.mean(0) for k,v in o.items()}
def menea(H,R,k=1.,giro_=1.):
    """suma ese temblor a los hilos; lo que cuelga del pecho va con él"""
    F=len(H['t']);i=np.arange(F)%len(R['cad']);k=np.broadcast_to(np.asarray(k,float),(F,))[:,None];t=H['t'];vu=len(R['cad'])<=F
    if not vu:k=k*(ss_(t/.35)*ss_((t[-1]-t)/.35))[:,None] # un golpe sale de la guardia justa y vuelve a ella
    d=R['cad'][i]*k*(1 if vu else .45);H['cad']=H['cad']+d;g=lambda w:np.degrees(np.stack([w[:,1],w[:,0],-w[:,2]],1))
    for n in('pel','tor','cab'):H[n]=H[n]+g(R[n][i]*k)*giro_
    w=R['tor'][i]*k*giro_
    for n in('man','esc'):v=H[n]-[0,1.0,0];H[n]=H[n]+np.cross(w,v)+d*[0,1,0]
    return H
def sopla(H,hz=.33,k=1.):
    """respirar: el pecho sube y se abre, los hombros y lo que llevan suben con él"""
    s=np.sin(2*np.pi*hz*H['t']);H['tor'][:,1]-=1.3*k*s;H['cab'][:,1]-=.4*k*s;H['cad'][:,1]+=.003*k*s
    for n in('man','esc'):H[n][:,1]+=.008*k*s
    return H
def sacude(H,t0,hilos,hz=8,cae=9):
    """un golpe que se queda temblando: hilos={hilo:[amplitud…]}"""
    x=np.maximum(0,H['t']-t0);w=(np.exp(-cae*x)*np.sin(2*np.pi*hz*x)*(H['t']>=t0))[:,None]
    for n,a in hilos.items():H[n]=H[n]+w*np.array(a,float)
    return H
