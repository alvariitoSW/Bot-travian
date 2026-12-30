"""Correr y esprintar.   python3 corre.py salida/   (capturas en ./bvh). Los de correr (tipo c) se añaden a mov.bin, que antes tiene que haber cocido cuece.py; los de esprintar (e) van en esp.bin.
Aquí los brazos son los del actor, no una postura puesta encima: se eligió a quien mejor corre (sujeto 104: trote, carrera, arrancar y parar del mismo hombre) y a los demás
se les acerca a él la media de los brazos y nada más. Las vueltas son zancadas dobles que se muerden la cola, varias distintas para que no se repita siempre la misma; unas rectas y otras en curva."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cuece import *;import cuece2 as c2
FPS=30;nz=lambda v:v*[1,0,1];suave=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def lleva(a,b):
    """giros más cortos que llevan las direcciones a a las b"""
    a=n1(a);b=n1(b);V=np.cross(a,b);c=np.sum(a*b,1);K=np.zeros((len(V),3,3));K[:,0,1]=-V[:,2];K[:,0,2]=V[:,1];K[:,1,0]=V[:,2];K[:,1,2]=-V[:,0];K[:,2,0]=-V[:,1];K[:,2,1]=V[:,0];return np.eye(3)+K+K@K/(1+c)[:,None,None]
def ejes(u):
    """hacia dónde dobla el codo si el antebrazo no va ni hacia dentro ni hacia fuera"""
    h=np.tile([-1.,0,0],(len(u),1));h=n1(h-u*np.sum(h*u,1)[:,None]);p=np.cross(h,u);return p,np.cross(u,p)
def lee_brazo(D,Y,s):
    """(adelante, separado, codo, hacia dentro) en grados: los cuatro ángulos del brazo que se ve"""
    sg=1 if s=='L' else -1;u=np.einsum('fab,fb->fa',Y,D[:,IX['upperarm01.'+s]]@BR[s][0]);w=np.einsum('fab,fb->fa',Y,D[:,IX['lowerarm01.'+s]]@BR[s][1]);p,q=ejes(u)
    vu=lambda a:(lambda x:x-2*np.pi*np.round(x.mean()/2/np.pi))(np.unwrap(a))
    return np.degrees(np.stack([vu(np.arctan2(u[:,2],-u[:,1])),np.arcsin(np.clip(sg*u[:,0],-1,1)),np.arccos(np.clip(np.sum(u*w,1),-1,1)),sg*vu(np.arctan2(np.sum(w*q,1),np.sum(w*p,1)))],1)),u,w
def pon_brazo(D,Y,s,an,u,w):
    sg=1 if s=='L' else -1;a,b,c,d=np.radians(an).T;U=np.stack([sg*np.sin(b),-np.cos(b)*np.cos(a),np.cos(b)*np.sin(a)],1);p,q=ejes(U);t=sg*d;W=U*np.cos(c)[:,None]+(p*np.cos(t)[:,None]+q*np.sin(t)[:,None])*np.sin(c)[:,None];iu,il,im=[IX[k+'.'+s] for k in('upperarm01','lowerarm01','wrist')]
    Yt=T_(Y);D[:,iu]=Yt@lleva(u,U)@Y@D[:,iu];R=Yt@lleva(w,W)@Y;D[:,il]=R@D[:,il];D[:,im]=R@D[:,im]
# la media de los brazos del sujeto 104 corriendo (adelante, separado, codo, hacia dentro) y cuánto van y vienen (adelante, codo)
MED=dict(c=(-36,11,102,18),e=(-36,13,86,16));AMP=dict(c=(66,16),e=(82,24))
ALTO=dict(c=(5,1),e=(10,5)) # todo el vaivén, unos grados más adelante y el codo algo más cerrado: la mano sube del vientre al pecho bajo (el 104 iba sin nada que empujar)
def brazos2(D,ang,v,t,w,muelle=12,todo=False,cansa=0.):
    """w = cuánto se acerca la media del actor a la del 104 (0 = se deja como está). El movimiento, siempre el del actor; solo se agranda si va encogido"""
    Y=np.array([ry(-a) for a in ang]);vs=gauss(np.linalg.norm(v,axis=1)[:,None],5)[:,0];wc=suave(1.7,2.7,vs)*w;me=np.array(MED[t],float);inf=[]
    for s in'LR':
        an,u,W=lee_brazo(D,Y,s);m=np.repeat(an.mean(0)[None],len(an),0) if todo else gauss(an,muelle);d=an-m;am=2.83*np.sqrt(np.mean(d**2,0) if todo else gauss(d**2,16));am=np.broadcast_to(am,an.shape);inf.append((*an.mean(0),am[:,0].mean(),am[:,2].mean()))
        k=np.ones_like(an);k[:,0]=np.clip(AMP[t][0]/np.maximum(am[:,0],1),.8,1.7);k[:,2]=np.clip(AMP[t][1]/np.maximum(am[:,2],1),.45,1.2);k=1+(k-1)*np.minimum(1,wc*1.5)[:,None];nu=m+(me-m)*wc[:,None]+d*k*[1.08,1,1,1]*(1-.26*cansa)+np.array([2,2,-13,-4])*cansa # cansado: los brazos, más bajos y con menos ganas
        nu[:,[0,2]]+=np.array(ALTO[t])*(suave(1.7,2.7,vs)*(1-.7*cansa))[:,None]
        if not todo:
            # al parar el codo se abre según frena: parado, los brazos cuelgan, no se queda con las manos por delante. Al arrancar, al revés: se cierra enseguida
            i=int(vs.argmax());j=np.arange(len(vs));nu[:,2]*=1-.38*(1-np.where(j>=i,suave(.5,1.8,vs),suave(.05,.4,vs)));ar=np.where(j<i,suave(.15,.6,vs)*(1-suave(2.4,3.2,vs)),0);nu[:,2]+=.9*np.maximum(0,90-nu[:,2])*ar;nu[:,0]=np.where(nu[:,0]<-45,-45+(nu[:,0]+45)*(1-.35*ar),nu[:,0])
        pon_brazo(D,Y,s,nu,u,W)
        # la mano, casi recta con el antebrazo: los marcadores de la muñeca bailaban
        l,h=IX['lowerarm01.'+s],IX['wrist.'+s];Q=T_(D[:,l])@D[:,h];M=media(Q,0 if todo else 12);D[:,h]=D[:,l]@(pot(Q@T_(M),.7)@pot(M,.4))
    return inf
def cuello(D,P,ang,tope=13.):
    """la barbilla no va por delante: si el cuello se echa adelante de más, vuelve; la cara sigue mirando adonde miraba"""
    f=np.stack([np.sin(ang),0*ang,np.cos(ang)],1);v=P[:,IX['head']]-P[:,IX['neck01']];a=np.degrees(np.arctan2(np.sum(v*f,1),v[:,1]));d=np.radians(np.minimum(0,tope-gauss(a[:,None],14)[:,0]));l=np.stack([np.cos(ang),0*ang,-np.sin(ang)],1)
    for j,k in((IX['neck01'],1.),(IX['neck03'],1.)):D[:,j]=eje(l,d*k)@D[:,j]
    return float(np.degrees(d.mean()))
def topa(D,P,ang,desde=13.,k=.5):
    """al arrancar el actor se dobla mucho hacia delante: de lo que pasa de tantos grados se quita una parte"""
    f=np.stack([np.sin(ang),0*ang,np.cos(ang)],1);v=P[:,IX['neck01']]-P[:,0];a=gauss(np.degrees(np.arctan2(np.sum(v*f,1),v[:,1]))[:,None],3)[:,0];d=-np.radians(np.maximum(0,a-desde)*k);l=np.stack([np.cos(ang),0*ang,-np.sin(ang)],1)
    for j in[i for i in range(NJ) if 1<=i<=5 or i in(7,11)]:D[:,j]=eje(l,d*(.5 if j==1 else 1))@D[:,j]
    for j in(4,5):D[:,j]=eje(l,-d*(.5 if j==4 else .8))@D[:,j]
    return float(np.degrees(d.min()))
def acorta(T,k):
    """lo mismo en menos metros: los pasos salen más cortos, los pies igual de separados"""
    r=T['raiz'];d=r[-1]-r[0];a=np.arctan2(d[0],d[2]);T=c2.gira(T,-a,r[0]);T['P']=fk(T['D'],T['raiz']);to=pies(T);z0=T['raiz'][0,2]
    for s in'LR':to[s][:,2]=z0+(to[s][:,2]-z0)*k
    T['raiz'][:,2]=z0+(T['raiz'][:,2]-z0)*k;pon_pies(T,to);T=c2.gira(T,a,T['raiz'][0]);T['P']=fk(T['D'],T['raiz']);return T
def clavi(D,k=1.):
    """la clavícula: sin el encogido fijo de cada actor (el que traía de su postura de reposo), pero con su ir y venir"""
    for s in'LR':
        c=IX['clavicle.'+s];p=IX['spine02'];L=T_(D[:,p])@D[:,c];M=media(L,0);D[:,c]=D[:,p]@pot(L@T_(M),k)
def pies(T):return{s:T['P'][:,IX['foot.'+s]].copy() for s in'LR'}
def pon_pies(T,to):
    D,r=T['D'],T['raiz'];P=fk(D,r)
    for s in'LR':f=D[:,IX['foot.'+s]].copy();pierna(D,P,s,to[s]);D[:,IX['foot.'+s]]=f
    T['P']=fk(D,r)
def ritmo(T,kt,kz,ky,kr=1.,ks=1.,sube=0.):
    """kt = más vivo; kz = zancada más corta o larga; ky = cuánto sube y baja la cadera; kr = cuánto se ladea; ks = vaivén de lado a lado"""
    F=len(T['D']);n=int(round((F-1)/kt));T=c2.en(T,np.arange(n+1)*(F-1)/n);T['P']=fk(T['D'],T['raiz']);to=pies(T);r=T['raiz'];D=T['D']
    for s in'LR':to[s][:,2]*=kz
    r[:,2]*=kz;m=r[:-1,1].mean();r[:,1]=m+sube+(r[:,1]-m)*ky;mx=r[:-1,0].mean();r[:,0]=mx+(r[:,0]-mx)*ks
    if kr!=1:
        a=np.arcsin(np.clip(D[:,0,1,0],-1,1));a=(a-a[:-1].mean())*(1-kr);f=np.stack([D[:,0,0,2],0*a,D[:,0,2,2]],1);D[:,0]=eje(n1(f),-a)@D[:,0]
        for j,k in((1,.4),):D[:,j]=eje(n1(f),-a*k)@D[:,j]
    pon_pies(T,to);return T
def yergue(T,vs,ky=.6,k=.5,alto=.935):
    """arrancar y parar, sin sentarse: la cadera sube parte de lo que se hundía y rebota lo mismo que corriendo. Hasta donde llega la pierna que pisa, ni un dedo más"""
    D,r=T['D'],T['raiz'];P=T['P']=fk(D,r);to=pies(T);y=r[:,1];le=gauss(y[:,None],6)[:,0];w=suave(.8,2.4,vs);n=le+k*np.maximum(0,alto-le)+(y-le)*(1+(ky-1)*w);LP=np.linalg.norm(C[IX['lowerleg01.L']]-C[IX['upperleg01.L']])+np.linalg.norm(C[IX['foot.L']]-C[IX['lowerleg01.L']]);tope=np.full(len(y),9.)
    for s in'LR':
        h=P[:,IX['upperleg01.'+s]];t=to[s];vp=np.linalg.norm(np.gradient(suela(D,P,s)[:,1],axis=0),axis=1)*FPS;pisa=(vp<np.maximum(.4*vs,.3))&(suela(D,P,s)[...,1].min(1)<.05);d2=np.sum((t-h)[:,[0,2]]**2,1);m=t[:,1]+np.sqrt(np.maximum((.990*LP)**2-d2,.01))-(h[:,1]-y);tope=np.where(pisa,np.minimum(tope,np.maximum(m,y)),tope)
    n=np.minimum(n,tope);r[:,1]=np.minimum(gauss(n[:,None],1.)[:,0],tope);pon_pies(T,to)
def rodilla(T,k,desde=15.):
    """esprintando, la rodilla que va por el aire sube más: lo que el muslo pasa de tantos grados se agranda; la espinilla cuelga como colgaba y al pisar ya no queda nada"""
    D=T['D'];P=T['P']=fk(D,T['raiz']);to=pies(T)
    for s in'LR':
        m=P[:,IX['lowerleg01.'+s]]-P[:,IX['upperleg01.'+s]];a=np.arctan2(m[:,2],-m[:,1]);d=k*np.maximum(0,a-np.radians(desde))*suave(.02,.11,suela(D,P,s)[...,1].min(1));to[s]+=np.einsum('fab,fb->fa',eje([1.,0,0],-d),m)-m
    pon_pies(T,to)
def vuelta(T,rep,lo=.52,hi=.98,medio=False):
    """una zancada doble que se muerde la cola: lo que no casa entre el final y el principio se reparte por toda la vuelta"""
    g=c2.rumbo(T['D']).mean();q=T['raiz'];d=q[-1]-q[0];T=c2.gira(T,-np.arctan2(d[0],d[2]),q[0]);T['raiz']=T['raiz']-nz(T['raiz'][0]);u=np.arange(0,len(T['D'])-1+1e-6,.25);A=c2.en(T,u);P=fk(A['D'],A['raiz']-nz(A['raiz']));V=np.gradient(P,axis=0);F=len(u);mj=(9e9,0,0)
    for L in range(int(lo*FPS*4),min(F-2,int(hi*FPS*4))):
        for a in range(1,F-L-1):
            c=np.sum((P[a]-P[a+L])**2)+60*np.sum((V[a]-V[a+L])**2)
            if c<mj[0]:mj=(c,a,L)
    c,a,L=mj;n=int(round(L/4));X=c2.en(T,(a+np.arange(n+1)*L/n)/4);t=np.arange(n+1)/n-.5;D,R=X['D'],X['raiz'];dz=R[-1,2]-R[0,2]
    for k in range(NJ):v=log((D[0,k]@D[-1,k].T)[None])[0];D[:,k]=exp(v*t[:,None])@D[:,k]
    R=R+(R[0]-R[-1]+[0,0,dz])*t[:,None];R[:,0]-=R[:-1,0].mean();return D,R,(n/FPS,dz,c**.5)
def repite(D,R,rep):
    n=len(D)-1;dz=R[-1,2]-R[0,2];D,R=D[:-1],R[:-1].copy()
    for k in range(15):q=conti(aq(np.concatenate([D[:,k]]*3)));D[:,k]=am(n1(gauss(q,.7)[n:2*n]))
    return dict(D=np.concatenate([D]*rep+[D[:1]]),raiz=np.concatenate([R+[0,0,dz*i] for i in range(rep)]+[R[:1]+[0,0,dz*rep]])),n,dz
def planta(T,vs,n):
    """el pie que pisa no patina: la bola se queda donde menos se movía, y lo que le falta se reparte mientras va por el aire. Devuelve cuándo pisa cada bola"""
    D,r=T['D'],T['raiz'];P=fk(D,r);F=len(D);ap=np.zeros((F,2),int);to={}
    for i,s in enumerate('LR'):
        S=suela(D,P,s);b=S[:,1];y=S[...,1].min(1);v=np.linalg.norm(np.gradient(b[:,[0,2]],axis=0),axis=1)*FPS;baja=(y<np.percentile(y,6)+.030)&(v<np.maximum(.45*vs,.3))&(vs>0);u=[];e=[];k=0
        while k<F:
            if not baja[k]:k+=1;continue
            a=k
            while k+1<F and baja[k+1]:k+=1
            m=a+int(np.argmin(v[a:k+1]));x,z=max(0,min(a,m-1)),min(F-1,max(k,m+1));z=min(z,x+max(4,int(n*(.34 if vs[m]>3 else .42))))
            while x>0 and b[x-1,1]<SUELA[s][1][1]+.021 and v[x-1]<vs[m]*.75:x-=1 # desde que la bola toca, clavada
            ap[x:z+1,i]=1;q=np.array([b[m,0],SUELA[s][1][1],b[m,2]])
            for j in range(x,z+1):u.append(j);e.append(q-b[j]-[0,min(0,(S[j,:,1]-S[j,1,1]).min()+SUELA[s][1][1]),0])
            k=max(k,z)+1
        o=P[:,IX['foot.'+s]].copy()
        if u:e=np.array(e);o+=np.stack([np.interp(np.arange(F),u,e[:,c]) for c in range(3)],1)
        to[s]=o
    pon_pies(T,to);return ap
def ladea(T,R,v):
    """en la curva, el cuerpo echado hacia dentro; los pies, donde estaban"""
    D,r=T['D'],T['raiz'];T['P']=fk(D,r);to=pies(T);al=min(np.radians(12),.55*v*v/(9.8*abs(R)))*np.sign(R);k=[IX['foot.'+s] for s in'LR'];f=D[:,k].copy();D[:]=eje([0,0,1.],-al)@D;D[:,k]=f;y=r[:,1].copy();r[:,0]+=np.sin(al)*y;r[:,1]=y*np.cos(al)
    for j,c in((4,.3),(5,.6),(6,.9)):D[:,j]=eje([0,0,1.],al*c)@D[:,j]
    pon_pies(T,to)
def limpio(D,raiz,ang,pos,c4,n,t):
    """al molde del banco, con un avance del todo liso"""
    F=len(D);dp=np.gradient(pos,axis=0)*FPS;c,s=np.cos(ang),np.sin(ang);v=np.stack([dp[:,0]*c-dp[:,1]*s,dp[:,0]*s+dp[:,1]*c],1);o=raiz.copy();o[:,[0,2]]-=pos;off=np.stack([o[:,0]*c-o[:,2]*s,o[:,1],o[:,0]*s+o[:,2]*c],1);L=D.copy();L[:,0]=np.array([ry(-a) for a in ang])@D[:,0]
    for j in range(1,NJ):L[:,j]=T_(D[:,PA[j]])@D[:,j]
    return dict(n=n,t=t,q=conti(aq(L)),v=v,om=np.gradient(ang)*FPS,off=off,con4=c4,h=1)
# captura, desde, hasta (s), tipo, metros por segundo que tiene que dar, y opciones: w = brazos hacia el 104 · kt = más vivo · ky = sube y baja · R = radios de curva · rep = vueltas · lo,hi = inclinación del tronco · ca = cara hacia abajo · cansa = derrengado, recién salido del mar
PREF=.8 # cuánto mejor tiene que casar otro actor para que se le elija a él y no al 104
CIC='''
104_04 .15 1.6 c 3.2 kt=1.10 ky=.70 rep=3 R=0,8 lo=9 hi=10
104_06 1.35 2.75 c 3.2 kt=1.12 ky=.62 sube=.022 rep=3 R=0,6 lo=9 hi=10
104_08 1.25 2.55 c 3.2 kt=1.09 ky=.62 sube=.022 rep=3 R=0,10 lo=9 hi=10
104_10 .25 1.4 c 3.2 kt=1.14 ky=.55 sube=.025 rep=3 R=0,4.5,14 lo=9 hi=10
104_09 .25 1.45 c 3.2 kt=1.14 ky=.58 sube=.022 rep=3 R=0,6.8 lo=9 hi=10
104_09 .25 1.45 c 2.7 kt=1.02 ky=.62 sube=.012 rep=3 R=0,7 lo=14 hi=15 ca=10 cue=18 cansa=1 ks=1.5 kr=1. cabeza=.35
104_04 .15 1.6 c 2.7 kt=1.0 ky=.66 rep=3 R=0 lo=14 hi=15 ca=11 cue=18 cansa=1 ks=1.5 kr=1. cabeza=.35
35_24 .05 1.25 c 3.2 w=.7 ky=.9 rep=3 R=0,6
09_04 .05 1.15 c 3.2 w=.7 ky=.9 rep=3 R=0
104_10 .25 1.4 c 2.8 kt=1.10 ky=.55 sube=.02 rep=4 R=1.5,2.4 lo=9 hi=10
104_48 .06 .95 e 5.2 kt=1.07 ky=.85 rep=4 R=0,11,5 lo=15 alza=.45
104_37 .06 1.2 e 5.2 kt=1.20 ky=.75 rep=4 R=0,8 lo=15 alza=.45
102_10 .05 .97 e 5.2 w=.7 kt=1.06 ky=.85 rep=4 R=0,9 lo=15 alza=.3
127_07 .3 1.6 e 5.2 w=.7 kt=1.10 ky=.85 rep=4 R=0 lo=15 alza=.3
'''
# lo que no se repite: arrancar, parar, doblar. captura, desde, hasta, tipo, opciones (v = más deprisa de lo que iba el actor; kz = en menos metros)
TRA='''
104_06 .1 2.75 c w=0
104_06 .1 2.75 c w=0 v=1.3 kz=.9
104_08 .1 2.55 c w=0
104_08 .1 2.55 c w=0 v=1.3 kz=.88
104_09 .06 2.85 c w=0
104_09 .06 2.85 c w=0 v=1.35 kz=.78
104_10 .06 2.75 c w=0
104_10 .06 2.75 c w=0 v=1.6 kz=.66
104_53 .1 2.45 c w=0
104_54 .1 2.05 c w=0
104_55 1.35 3.6 c w=0
104_56 .06 3.05 c w=0
104_57 .06 3.15 c w=0 v=1.3 kz=.8
104_53 .3 2.45 e w=0 v=1.15
104_54 .2 2.05 e w=0 v=1.15
104_56 .06 1.6 e w=0 v=1.15
16_08 .06 1.95 c
16_57 .06 2.15 c
16_37 .06 1.45 c
16_39 .06 1.15 c
16_40 .06 1.55 c
16_42 .06 1.65 c
16_43 .06 1.75 c
16_44 .06 1.75 c
16_54 .06 1.15 c
127_04 .1 3.65 c
127_16 .06 2.1 c
127_17 .06 3.15 c
127_18 .06 3.25 c
127_20 .06 2.9 c
128_07 .06 2.85 c
143_42 .2 4.4 c
143_04 .3 8.9 c
38_03 .1 6.3 c
'''
def pide(l):o=dict(x.split('=') for x in l);return lambda k,d:type(d)(o[k]) if k in o and not isinstance(d,str) else o.get(k,d)
def tramo(l):
    f,a,b,t=l[:4];o=pide(l[4:]);T=pasa('bvh/%s.bvh'%f,float(a),float(b),fino=True,recta=('actor',92));kv=o('v',1.)
    if kv!=1:T=c2.en(T,np.arange(0,len(T['D'])-1+1e-6,kv));T['P']=fk(T['D'],T['raiz'])
    if o('kz',1.)!=1:T=acorta(T,o('kz',1.))
    D,r=T['D'],T['raiz'];F=len(D);vs=np.linalg.norm(np.gradient(gauss(r[:,[0,2]],4),axis=0)*FPS,axis=1);lo,hi,ca=META[t]
    if vs.min()<.8:lo=2.5;hi=26.
    if o('ergue',1.):yergue(T,vs)
    d,dc=endereza(D,T['P'],o('lo',float(lo)),o('hi',float(hi)),o('ca',float(ca)));K=cuece(T)
    # el rumbo, sin el vaivén de la cadera cuando ya corre
    g=np.unwrap(np.arctan2(D[:,0,0,2],D[:,0,2,2]));w=suave(1.4,2.6,vs);an=(1-w)*K['ang']+w*gauss(g[:,None],7)[:,0];an=gauss(an[:,None],1.5)[:,0];v=np.stack([0*vs,vs],1);tp=topa(D,T['P'],an,o('topa',12.),.72);b_=brazos2(D,an,v,t,o('w',.6));clavi(D,o('cl',1.));cuello(D,fk(D,r),an,o('cue',16.));cabeza(D,an,o('cabeza',.65))
    T['P']=fk(D,r);c4=cuece(T,vap=.9)['con4'];ap=planta(T,np.where(vs>1.3,vs,-1.),60);c4=np.where((vs>1.7)[:,None],np.stack([0*ap[:,0],ap[:,0],0*ap[:,0],ap[:,1]],1),c4);return limpio(D,r,an,K['pos'],c4,'t'+f,t),'%s %s %d v %.2f..%.2f tronco %+.1f %+.1f cabeza %+.1f'%(f,t,F,vs.min(),vs.max(),np.degrees(d),tp,np.degrees(dc))+' brazos '+' '.join('%.0f/%.0f/%.0f/%.0f ±%.0f ±%.0f'%x for x in b_)
def ciclo(l):
    f,a,b,t,v0=l[:5];o=pide(l[5:]);v0=float(v0);T=pasa('bvh/%s.bvh'%f,fino=True,recta=('actor',92));T=c2.en(T,np.arange(float(a)*FPS,float(b)*FPS+1e-6));D,R,inf=vuelta(T,1);v=inf[1]/inf[0];kt=o('kt',1.);kz=v0/(v*kt)
    T,n,dz=repite(D,R,3);T=ritmo(T,kt,kz,o('ky',1.),o('kr',.8),o('ks',1.),sube=o('sube',0.));n=(len(T['D'])-1)//3 if (len(T['D'])-1)%3==0 else round((len(T['D'])-1)/3)
    if o('alza',0.):rodilla(T,o('alza',0.))
    # otra vez una vuelta justa, ya con su ritmo
    F=len(T['D'])-1;T=c2.en(T,F/3+np.arange(n+1)*(F/3)/n);T['raiz']=T['raiz']-nz(T['raiz'][0]);rep=o('rep',4);T,n,dz=repite(T['D'],T['raiz'],rep)
    D=T['D'];P=fk(D,T['raiz']);m=np.minimum(suela(D,P,'L')[...,1].min(1),suela(D,P,'R')[...,1].min(1));T['raiz']=T['raiz']-[0,np.percentile(m,8),0];T['P']=fk(D,T['raiz']);lo,hi,ca=META[t];d,dc=endereza(D,T['P'],o('lo',float(lo)),o('hi',float(hi)),o('ca',float(ca)))
    F=len(D);ce=np.zeros(F);vs=np.full(F,dz/n*FPS);b_=brazos2(D,ce,np.stack([0*vs,vs],1),t,o('w',0.),todo=True,cansa=o('cansa',0.));clavi(D,o('cl',1.));cu=cuello(D,fk(D,T['raiz']),ce,o('cue',13.));cabeza(D,ce,o('cabeza',.65));ap=planta(T,vs,n);sal=[]
    for R in o('R','0').split(','):
        R=float(R);K=dict(D=T['D'].copy(),raiz=T['raiz'].copy());z=np.arange(F)*dz/n;an=ce;pos=np.stack([0*z,z],1)
        if R:
            ladea(K,R,vs[0]);K['P']=fk(K['D'],K['raiz']);r0=K['raiz'][0].copy();d_=K['raiz'][-1]-r0;K=curva(K,R);an=z/R;x0=T['raiz'][:-1,0].mean();pos=np.stack([R-R*np.cos(an),R*np.sin(an)],1)
            # la curva se dobla desde la cadera del primer cuadro: el avance liso pasa por la media
            e=K['raiz'][:,[0,2]]-pos;c,s=np.cos(an),np.sin(an);lx=(e[:,0]*c-e[:,1]*s)[:-1].mean();lz=(e[:,0]*s+e[:,1]*c)[:-1].mean();pos=pos+np.stack([lx*c+lz*s,-lx*s+lz*c],1)
        else:pos=pos+[T['raiz'][:-1,0].mean(),(T['raiz'][:,2]-z)[:-1].mean()]
        sal.append(limpio(K['D'],K['raiz'],an,pos,np.stack([0*ap[:,0],ap[:,0],0*ap[:,0],ap[:,1]],1),'%s%s%s'%('k' if o('cansa',0.) else'v',f,'' if not R else 'r%g'%R),t))
    print(f,t,'%.2f m/s, zancada %.2f s y %.2f m; costura %.3f; antes iba a %.2f, largo ×%.2f'%(vs[0],n/FPS,dz,inf[2],v,kz),'tronco %+.1f cabeza %+.1f cuello %+.1f'%(np.degrees(d),np.degrees(dc),cu),'apoyo %.2f'%ap.mean(),'brazos',' '.join('%.0f/%.0f/%.0f/%.0f ±%.0f ±%.0f'%x for x in b_));return sal
def marca(o,nom):
    p=o+'/%s.json'%nom;J_=json.load(open(p));J_['clips']=[c[:4]+[1,0 if '104_' in c[0] else PREF] if c[1] in'ce' else c for c in J_['clips']];json.dump(J_,open(p,'w'),separators=(',',':'))
def junta(R,o):
    """los de correr van detrás de los de andar en mov.bin (si ya había otros, los sustituye)"""
    J_=json.load(open(o+'/mov.json'));n=J_['n'];b=np.fromfile(o+'/mov.bin','<i2');Q=b[:n*NJ*4].reshape(n,-1);A=b[n*NJ*4:].reshape(n,7);guarda(R,o,'_c');Jc=json.load(open(o+'/_c.json'));m=Jc['n'];b=np.fromfile(o+'/_c.bin','<i2');cl=[];i=[];k=0
    for c in J_['clips']:
        if c[1]!='c':cl.append([c[0],c[1],k,c[3]]);i+=range(c[2],c[2]+c[3]);k+=c[3]
    cl+=[[c[0],c[1],k+c[2],c[3]] for c in Jc['clips']];open(o+'/mov.bin','wb').write(Q[i].tobytes()+b[:m*NJ*4].tobytes()+A[i].tobytes()+b[m*NJ*4:].tobytes());J_.update(n=k+m,clips=cl);json.dump(J_,open(o+'/mov.json','w'),separators=(',',':'));os.remove(o+'/_c.json');os.remove(o+'/_c.bin');marca(o,'mov');print('mov:',k,'+',m,'cuadros',os.path.getsize(o+'/mov.bin'))
if __name__=='__main__':
    with ProcessPoolExecutor(2) as e:A=list(e.map(ciclo,c2.filas(CIC)));B_=list(e.map(tramo,c2.filas(TRA)))
    for _,i in B_:print(i)
    R=[k for a in A for k in a]+[k for k,_ in B_];junta([k for k in R if k['t']=='c'],sys.argv[1]);guarda([k for k in R if k['t']=='e'],sys.argv[1],'esp');marca(sys.argv[1],'esp')
