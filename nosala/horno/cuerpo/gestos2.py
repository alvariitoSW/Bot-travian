"""Gestos nuevos encima de ges.*, sin rehacer los que hay.   python3 gestos2.py salida/   (capturas CMU en ./bvh; salida/ ya tiene ges.bin y ges.json)
tira       la fuerza sale de las piernas: el lanzamiento de 124_01, sin la patada del principio. El de antes, que solo movía el brazo, se queda como «tiraanda», para tirar andando
coge       coger del suelo (137_27): se inclina mirando, coge y se lo lleva a la cintura. El de antes, que dejaba el brazo en el aire, se queda como «cogeantes»
cogealto   coger lo que cuelga o está a la altura de la cadera (144_25), con la mano algo más baja que la del actor
pasa       pasar por encima de un tronco, una pierna y luego la otra (143_16); con prisa, el mismo a más ritmo
levanta    levantarse de espaldas (113_08): codo, mano, la otra a la rodilla, y sube. El rumbo gira con la pelvis (unos 70 grados). El de antes se queda como «levantaantes»"""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cuece2 import *
def bulto(F,a,b,c,d):
    """0 → 1 entre a y b, y vuelve a 0 entre c y d (segundos)"""
    t=np.arange(F)/FPS;s=lambda x:x*x*(3-2*x);return s(np.clip((t-a)/(b-a),0,1))*(1-s(np.clip((t-c)/(d-c),0,1)))
def abre(T,g):
    """separa los brazos g grados del cuerpo, cada uno hacia su lado"""
    D=T['D'];f=n1(np.cross(lat(D),[0,1.,0]))
    for s,sg in(('L',1),('R',-1)):
        for j in BRA[s][:3]:D[:,j]=rot(f,np.radians(g[s])*sg)@D[:,j]
    return T
def retoca(T,baja=None,tronco=None,cara=None,mano=None):
    """la cadera baja (m), el tronco se echa adelante (grados), la cara lo compensa, y la muñeca derecha va a su sitio; los pies, donde estaban"""
    D,r=T['D'],T['raiz'];P=fk(D,r);pie={s:P[:,PIE[s][2]].copy() for s in'LR'};giro={s:D[:,PIE[s][2]].copy() for s in'LR'};rod={s:P[:,PIE[s][1]]-(P[:,PIE[s][0]]+P[:,PIE[s][2]])/2 for s in'LR'};e=lat(D)
    if tronco is not None:
        for j in range(1,15):D[:,j]=rot(e,np.radians(tronco)*(.4 if j==1 else .7 if j==2 else 1))@D[:,j]
    if cara is not None:
        for j,k in((4,.3),(5,.65),(6,1.)):D[:,j]=rot(e,np.radians(cara)*k)@D[:,j]
    if baja is not None:r[:,1]-=baja
    P=fk(D,r)
    for s in'LR':a,b,c=PIE[s];ik(D,P[:,a],a,b,c,pie[s],rod[s]+np.cross(e,[0,1.,0])*.05);D[:,c]=giro[s]
    if mano is not None:
        k,m=mano;P=fk(D,r);a,b,c,_=BRA['R'];W=P[:,c];G_=D[:,c].copy();cod=P[:,b]-(P[:,a]+P[:,c])/2;ik(D,P[:,a],a,b,c,W+(m-W)*k[:,None],cod-e*.04);D[:,c]=G_
    return T
def cuelga(T,k,s='L',m=(.10,.46,.10)):
    """el brazo que no trabaja cuelga del hombro por su peso, por fuera de la rodilla (k, 0…1; m: afuera, abajo y adelante del hombro)"""
    D,r=T['D'],T['raiz'];P=fk(D,r);a,b,c,_=BRA[s];l=lat(D);f=n1(np.cross(l,[0,1.,0]));e=l*(1 if s=='L' else -1);q0=aq(D);ik(D,P[:,a],a,b,c,P[:,a]+e*m[0]-np.array([0,m[1],0])+f*m[2],e*.5-f*.8);P=fk(D,r);palma(D,s,n1(P[:,c]-P[:,b])+f*.15,-e+f*-.2);q1=aq(D)
    J_=[a,b,c];D[:,J_]=am(slerp(q0[:,J_],q1[:,J_],np.asarray(k)[:,None,None]));return T
def baja_pierna(T,s,g):
    """cierra g grados la pierna que va por el aire, para que no salga de lado"""
    f=n1(np.cross(lat(T['D']),[0,1.,0]));M=rot(f,np.radians(g)*(-1 if s=='L' else 1))
    for j in PIE[s]:T['D'][:,j]=M@T['D'][:,j]
    return T
def apura(f,u):return en(entera(f),np.interp(np.arange(0,u[-1][0]*FPS+1e-6)/FPS,[x for x,_ in u],[y for _,y in u])*FPS)
def hecho(n,T,g,mira,de):
    F=len(T['D']);P=fk(T['D'],T['raiz']);i=min(F-1,int(round(g['golpe']*FPS)));w=T['raiz'][-1]-T['raiz'][0]
    if mira=='gira':K=avanza(T,'g',giro_(T['D']));K.update(n=n,t='g',g=g,de=de);return K
    d={'mano':P[i,14]-P[i,0],'va':w}[mira];K=avanza(T,'g',np.arctan2(d[0],d[2]));K.update(n=n,t='g',g=g,de=de);return K
def tira():
    a,b,r=3.12,4.72,.83;T=toma('124_01',a,b,r);F=len(T['D']);T['raiz'][:,1]-=np.interp(np.arange(F),[0,8],[.0,0]);go=round((3.70-a)/r,2)
    # suelta y no se dobla hasta el suelo: le queda la vista en el blanco
    k=bulto(F,go,go+.28,go+.75,go+1.2);T=retoca(T,tronco=-17*k,cara=9*k);P=fk(T['D'],T['raiz']);f=n1(nz(np.cross(P[:,8]-P[:,12],[0,1.,0])));m=P[:,14]+f*.19+[0,-.05,0]   # al acabar, el brazo pasa por delante del pecho, no por dentro
    T=retoca(T,mano=(bulto(F,go+.12,go+.36,go+.50,go+.85),m));T=abre(T,dict(L=10*bulto(F,go+.1,go+.4,go+1.,go+1.2),R=0*k));return hecho('tira',T,dict(golpe=go,fin=round((F-7)/FPS,2)),'va','124_01')
def coge():
    a,b,q=5.08,7.14,1.25;T=toma('137_27',a,b,q);F=len(T['D']);go=round((6.06-a)/q,2);k=bulto(F,.25,go-.04,go+.08,go+.42);P=fk(T['D'],T['raiz']);i=int(round(go*FPS));h=n1(nz(P[i,14]-P[i,0]));m=P[i,0]*[1,0,1]+h*max(.50,np.linalg.norm(nz(P[i,14]-P[i,0])))+[0,.15,0]
    T=retoca(T,baja=.12*k,tronco=-7*k,mano=(k,np.tile(m,(F,1))));T=abre(T,dict(L=9+14*bulto(F,.0,.22,.34,.6),R=9*(1-k)));T=cuelga(T,bulto(F,.06,.38,go+.12,go+.46));return hecho('coge',T,dict(golpe=go,fin=round((F-5)/FPS,2)),'mano','137_27')
def cogealto():
    # el actor se queda un rato con el brazo tendido: aquí alarga la mano, coge y vuelve
    T=apura('144_25',[(0,16.62),(.40,17.12),(.58,17.38),(.86,17.68),(1.23,18.05)]);F=len(T['D']);go=.48;k=bulto(F,.06,go-.03,go+.07,go+.42);P=fk(T['D'],T['raiz']);i=int(round(go*FPS));h=n1((P[i,14]-P[i,0])*[1,0,1]);m=P[:,0]*[1,0,1]+h*.56+[0,.72,0]
    y=bulto(F,go,go+.13,go+.15,go+.42);T=retoca(T,baja=-.15*k+.02*y,tronco=11*k-9*y,cara=4*k,mano=(k,m));T=abre(T,dict(L=0*k+10,R=10*(1-k)));return hecho('cogealto',T,dict(golpe=go,fin=round((F-6)/FPS,2)),'mano','144_25')
def pasa_():
    T=toma('143_16',.28,1.86,1.3);F=len(T['D']);k=bulto(F,-.25,.15,.85,1.45);T=abre(T,dict(L=22*k,R=24*k));t=np.arange(F)/FPS;P=fk(T['D'],T['raiz']);y={s:P[:,PIE[s][2],1].max() for s in'LR'};x={s:int(P[:,PIE[s][2],1].argmax())/FPS for s in'LR'};s=max(x,key=x.get);print('pierna de atrás',s,x,y)
    T=baja_pierna(T,s,6*bulto(F,x[s]-.22,x[s]-.02,x[s]+.02,x[s]+.20));return hecho('pasa',T,dict(golpe=round((.95-.28)/1.3,2),fin=round((F-5)/FPS,2)),'va','143_16')
def levanta():
    """de espaldas: se apoya en el codo, planta la mano detrás, mete el pie debajo y sube empujando (113_08)"""
    a,b=10.20,14.05;T=toma('113_08',a,b,1);D,r=T['D'],T['raiz'];F=len(D);t=np.arange(F)/FPS+a;L=lambda x,y:np.interp(t,x,y);P=fk(D,r)
    # el suelo de la captura está alto, y él, tumbado, es más delgado que los marcadores
    y=np.minimum(*[suela(D,P,s)[...,1].min(1) for s in'LR']);pie=y[-12:].mean();r[:,1]-=gauss(L([10.2,11.6,12.1,13.0],[HON[0],HON[0],HON[1],pie])[:,None],2)[:,0]
    # la mano derecha, quieta y plana en el suelo mientras carga
    P=fk(D,r);i=int((12.15-a)*FPS);m=P[i,14]*[1,0,1]+n1(nz(P[int((12.6-a)*FPS),12]-P[i,14]))*.08+[0,.065,0];k=gauss(L([11.45,11.75,12.78,12.98],[0,1,1,0])[:,None],1)[:,0];A,B,C_,_=BRA['R'];l=lat(D);f=n1(np.cross(l,[0,1.,0]));q0=aq(D);ik(D,P[:,A],A,B,C_,np.tile(m,(F,1)),-l*.4-f*.8+[0,.1,0]);d=np.tile(n1((-l[i]*.8-f[i]*.45)[None]),(F,1));palma(D,'R',d,np.tile([0,PAL,0],(F,1)));q1=aq(D);J_=[A,B,C_];D[:,J_]=am(slerp(q0[:,J_],q1[:,J_],k[:,None,None]))
    # sentado, la pelvis se vence hacia atrás, como la de cualquiera: la cadera no tiene que doblar tanto
    v=np.interp(np.arange(F)/FPS,[1.1,1.35,1.9,2.15],[0,1,1,0]);v=np.radians(PEL)*gauss(v[:,None],2)[:,0];e=n1(D[:,0,:,0])
    for j,x in((0,1),(1,.7),(2,.35)):D[:,j]=rot(e,-v*x)@D[:,j]
    # la pierna izquierda, agachado: la rodilla hacia delante y un poco afuera, no tumbada de lado, y el talón menos metido bajo la nalga
    P=fk(D,r);l=lat(D);f=n1(np.cross(l,[0,1.,0]));k=gauss(np.interp(np.arange(F)/FPS,[1.35,1.75,2.62,2.92],[0,1,1,0])[:,None],1.5)[:,0];A,B,C_=PIE['L'];q0=aq(D);G=D[:,C_].copy();t=np.arange(F)/FPS;fo=gauss(np.interp(t,[1.5,1.75,2.0,2.25],[.07,.15,.13,.07])[:,None],1.5);k0=P[:,B]-P[:,C_];ik(D,P[:,A],A,B,C_,P[:,C_]+l*.10+f*fo,f*.8+l*.62+[0,.1,0]);P2=fk(D,r);k1=P2[:,B]-P2[:,C_];w=lambda v:np.arctan2(np.sum(v*l,1),np.sum(v*f,1));D[:,C_]=rot(np.tile([0,1.,0],(F,1)),np.clip((w(k1)-w(k0)+np.pi)%(2*np.pi)-np.pi,-1.2,1.2)*GIR)@G
    z=np.einsum('fab,b->fa',D[:,C_],n1(np.array([.051,0,.25])));z=np.degrees(np.arcsin(np.clip(np.sum(z*n1(P2[:,B]-P2[:,C_]),1),-1,1)));D[:,C_]=rot(n1(D[:,C_,:,0]),np.radians(gauss((np.maximum(0,z-TOB)+np.minimum(0,z+55))[:,None],1)[:,0]))@D[:,C_];q1=aq(D);J_=[A,B];D[:,J_]=am(slerp(q0[:,J_],q1[:,J_],k[:,None,None]))
    # de pie, los pies de la captura quedan de puntillas y en línea: plantados enteros y separados; el izquierdo empuja con la bola y baja el talón al subir
    t=np.arange(F)/FPS;P=fk(D,r);l=lat(D);f=n1(np.cross(l,[0,1.,0]));q0=aq(D)
    r[:,1]-=gauss(np.interp(t,[1.95,2.3,2.75,3.1],[0,.05,.05,.075])[:,None],2)[:,0]
    for s,tal,ab in(('R',([1.95,2.25],[.03,0]),([1.9,2.3],[0,-.08])),('L',([1.9,2.2,2.6,2.95],[.02,.11,.09,0]),([2.2,2.7],[0,.10]))):
        a_,b_,c_=PIE[s];S_=suela(D,P,s);w=ss_(t,1.85,2.15)[:,None];v=S_[:,0]-S_[:,1];lar=np.linalg.norm(v,axis=1);g=np.arcsin(np.clip(v[:,1]/lar,-1,1))-np.arcsin(np.clip(gauss(np.interp(t,*tal)[:,None],1.5)[:,0]/lar,-1,1));n_=n1(np.cross(v,[0,1.,0]));M=rot(n_,-g);G=M@D[:,c_]
        bola=S_[:,1].copy();bola[:,1]=np.maximum(0,bola[:,1]-np.interp(t,[3.3,3.6],[PISO,PISO+(.045 if s=='R' else 0)]));bola+=l*gauss(np.interp(t,*ab)[:,None],2);m_=bola+np.einsum('fab,fb->fa',M,P[:,c_]-S_[:,1]);m_=P[:,c_]*(1-w)+m_*w;rod=P[:,b_]-(P[:,a_]+m_)/2
        ik(D,fk(D,r)[:,a_],a_,b_,c_,m_,rod+f*.12+l*(gauss(np.interp(t,[2.3,2.7],[0,.13])[:,None],2) if s=='L' else 0));D[:,c_]=am(slerp(q0[:,c_],aq(G),w))
        q1=aq(D);D[:,[a_,b_]]=am(slerp(q0[:,[a_,b_]],q1[:,[a_,b_]],w[:,None]))
    # la mano libre se apoya en la rodilla y empuja
    P=fk(D,r);k=gauss(np.interp(t,[.75,1.2,2.75,3.05],[0,1,1,0])[:,None],2)[:,0];A,B,C_,_=BRA['L'];q0=aq(D);mu=n1(P[:,16]-P[:,15]);ik(D,P[:,A],A,B,C_,P[:,16]-mu*.10+l*.01+[0,.055,0],l*.8-f*.3+[0,.2,0]);palma(D,'L',n1(mu*.8+[0,-.35,0]-l*.35),np.tile([0,-1.,0],(F,1)));q1=aq(D);J_=[A,B,C_];D[:,J_]=am(slerp(q0[:,J_],q1[:,J_],k[:,None,None]))
    # la cabeza acompaña al pecho: el actor mira a un lado casi todo el rato
    k=np.interp(t,[.5,1.1,2.6,3.2],[0,.55,.55,.8]);k=gauss(k[:,None],3)[:,0];yv=lambda j:np.unwrap(np.arctan2(-D[:,j,2,0],D[:,j,0,0]));y3,y6=yv(3),yv(6);dy=(y3-y6+np.pi)%(2*np.pi)-np.pi
    for j,x in((4,.33),(5,.66),(6,1.)):D[:,j]=rot(np.tile([0,1.,0],(F,1)),-dy*k*x*SG)@D[:,j]
    q0=aq(D);rec=aq(np.array([ry(a) for a in rumbo(D)]));k=gauss(np.interp(t,[1.9,2.7],[0,.75])[:,None],3)[:,0]
    for j,x in((4,.35),(5,.65),(6,1.)):D[:,j]=am(slerp(q0[:,j],rec,(k*x)[:,None]))
    # la subida, más despacio, y un asiento al llegar
    r[:,1]-=.022*bulto(F,3.05,3.3,3.35,3.75)
    T=dict(D=D,raiz=r);T=en(T,u_(t));print('dura',len(T['D'])/FPS)
    K=hecho('levanta',T,dict(golpe=2.93,fin=3.78),'gira','113_08');return K
def ss_(t,a,b):x=np.clip((t-a)/(b-a),0,1);return x*x*(3-2*x)
def u_(t):
    """cuadros de la captura para una subida un 45 % más lenta entre 2,35 y 3,25 s"""
    d=np.r_[0,np.cumsum(np.interp(t[1:],[.05,.15,.5,.8,2.35,2.6,3.0,3.25],[1,.85,.85,1,1,1.45,1.45,1]))];return np.interp(np.arange(0,d[-1]+1e-6),d,np.arange(len(t)))
def giro_(D):
    """el rumbo va con la pelvis: empieza como acaba la caída y al ponerse en pie ya mira a donde mira"""
    a=rumbo(D);F=len(a);a=np.r_[np.full(40,a[0]),a,np.full(40,a[-8:].mean())];return gauss(a[:,None],7)[40:40+F,0]+np.radians(6)*(1-ss_(np.arange(F),0,40))
PAL=-1.;SG=-1.;PISO=.05
HON=(.155,.13);GIR=.6;PEL=18;TOB=10
if __name__=='__main__':
    o=sys.argv[1];J=json.load(open(o+'/ges.json'));N=J['n'];b=np.fromfile(o+'/ges.bin','<i2');Q=[b[:N*NJ*4].reshape(N,-1)];A=[b[N*NJ*4:].reshape(N,7)];nue=['tira','coge','cogealto','pasa','levanta']
    if 'tiraanda' not in J['g']:
        for x,y in(('tira','tiraanda'),('coge','cogeantes'),('levanta','levantaantes')):
            J['g'][y]=J['g'].pop(x)
            for c in J['clips']:
                if c[0]==x:c[0]=y
    else:
        corte=min(c[2] for c in J['clips'] if c[0] in nue);Q=[Q[0][:corte]];A=[A[0][:corte]];J['clips']=[c for c in J['clips'] if c[0] not in nue];N=corte
        for n in nue:J['g'].pop(n)
    for K in(tira(),coge(),cogealto(),pasa_(),levanta()):
        F=len(K['q']);J['clips'].append([K['n'],'g',N,F]);J['g'][K['n']]=dict(ini=N,n=F,**K['g']);Q.append(np.round(K['q'].reshape(F,-1)*32767));A.append(np.concatenate([K['v']*4000,K['om'][:,None]*3000,K['off']*16000,K['c4']@np.array([1,2,4,8])[:,None]],1));N+=F;i=int(round(K['g']['golpe']*FPS));P=K['P']
        print(K['n'],'%.2f s'%(F/FPS),K['g'],'avanza %.2f'%np.linalg.norm((P[-1,0]-P[0,0])*[1,0,1]),'cadera %.2f..%.2f'%(P[:,0,1].min(),P[:,0,1].max()),'mano en el golpe: alto %.2f, delante %.2f'%(P[i,14,1],np.linalg.norm((P[i,14]-P[i,0])*[1,0,1])))
    J['n']=N;open(o+'/ges.bin','wb').write(np.concatenate(Q).astype('<i2').tobytes()+np.concatenate(A).round().clip(-32768,32767).astype('<i2').tobytes());json.dump(J,open(o+'/ges.json','w'),separators=(',',':'),ensure_ascii=False);print('ges',N,'cuadros',os.path.getsize(o+'/ges.bin')//1024,'KB')
