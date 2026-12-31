"""Gestos nuevos encima de ges.*, sin rehacer los que hay.   python3 gestos2.py salida/   (capturas CMU en ./bvh; salida/ ya tiene ges.bin y ges.json)
tira       la fuerza sale de las piernas: el lanzamiento de 124_01, sin la patada del principio. El de antes, que solo movía el brazo, se queda como «tiraanda», para tirar andando
coge       coger del suelo (137_27): se inclina mirando, coge y se lo lleva a la cintura. El de antes, que dejaba el brazo en el aire, se queda como «cogeantes»
cogealto   coger lo que cuelga o está a la altura de la cadera (144_25), con la mano algo más baja que la del actor
pasa       pasar por encima de un tronco, una pierna y luego la otra (143_16); con prisa, el mismo a más ritmo
cae · levanta     golpe de frente: cae de espaldas (90_18), rueda, planta las manos y sube (139_18). Los de antes, «caeantes» y «levantaantes»
rueda      golpe por la espalda: tropieza, rueda y sale de pie (128_10)
caef · levantaf   de bruces (90_16), empuja con las manos y sube (140_01); en la noche, solo si muere"""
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
def ss_(t,a,b):x=np.clip((t-a)/(b-a),0,1);return x*x*(3-2*x)
def giro_(D):
    """el rumbo va con la pelvis: empieza como acaba la caída y al ponerse en pie ya mira a donde mira"""
    a=rumbo(D);F=len(a);a=np.r_[np.full(40,a[0]),a,np.full(40,a[-8:].mean())];return gauss(a[:,None],7)[40:40+F,0]+np.radians(6)*(1-ss_(np.arange(F),0,40))
def junta_piernas(T,g):
    """cierra las piernas g grados cada una, en el plano del propio cuerpo (vale tumbado)"""
    e=n1(T['D'][:,0,:,2])
    for s,sg in(('L',-1),('R',1)):
        M=rot(e,np.radians(g)*sg)
        for j in PIE[s]:T['D'][:,j]=M@T['D'][:,j]
    return T
def dobla(T,cad,tro,cue=0):
    """encoge el cuerpo por delante, en grados: muslos hacia el pecho (cad), tronco (tro) y cuello (cue)"""
    D=T['D'];e=n1(D[:,0,:,0])
    for j in range(1,15):D[:,j]=rot(e,np.radians(tro)*(.4 if j==1 else .75 if j==2 else 1))@D[:,j]
    for j,k in((4,.4),(5,.7),(6,1.)):D[:,j]=rot(e,np.radians(cue)*k)@D[:,j]
    for s in'LR':
        for j in PIE[s]:D[:,j]=rot(e,-np.radians(cad)*(1 if j==PIE[s][0] else -.6))@D[:,j]
    return T
def estrecha(T,m,a,b):
    """los pies se plantan m metros más juntos cada uno, desde a (aún en el aire) hasta b (segundos)"""
    D,r=T['D'],T['raiz'];F=len(D);P=fk(D,r);l=lat(D);k=ss_(np.arange(F)/FPS,a,b)[:,None];f=n1(np.cross(l,[0,1.,0]))
    for s,sg in(('L',-1),('R',1)):
        a_,b_,c=PIE[s];G=D[:,c].copy();pol=P[:,b_]-(P[:,a_]+P[:,c])/2+f*.05;q0=aq(D);ik(D,P[:,a_],a_,b_,c,P[:,c]+l*sg*m*k,pol);q1=aq(D);D[:,[a_,b_]]=am(slerp(q0[:,[a_,b_]],q1[:,[a_,b_]],np.minimum(1,k*6)[:,None]));D[:,c]=G
    return T
def golpazo(T,de):
    """lo que hace el cuerpo al recibir el golpe, encima de la toma: primero cede el tronco, un poco después la cabeza y luego los brazos. de = 1, en el pecho (se dobla); -1, en la espalda (se arquea)"""
    D=T['D'];F=len(D);e=n1(D[:,0,:,0]).copy();b=lambda *a:bulto(F,*a)
    if de>0:T=dobla(T,30*b(.02,.24,.44,.80),30*b(-.02,.14,.36,.74),24*b(.06,.22,.34,.60)-16*b(.40,.56,.60,.80));k={'L':-46*b(.07,.27,.42,.78),'R':-38*b(.05,.24,.40,.80)};c={'L':-30*b(.10,.32,.42,.80),'R':-36*b(.08,.28,.42,.82)}
    else:T=dobla(T,0*b(0,.1,.2,.3),-20*b(-.02,.10,.16,.40),-20*b(.02,.15,.20,.42)+12*b(.26,.40,.46,.70));k={'L':34*b(.04,.17,.22,.50),'R':28*b(.05,.19,.24,.52)};c={'L':-18*b(.06,.2,.26,.5),'R':-22*b(.06,.2,.26,.5)}
    for s in'LR':
        a,b_,w,*_=BRA[s]
        for j in(a,b_,w):D[:,j]=rot(e,np.radians(k[s]))@D[:,j]
        for j in(b_,w):D[:,j]=rot(e,np.radians(c[s]))@D[:,j]
    return T
def encima(T,a,b):
    """al acabar de erguirse, la cadera queda encima de los pies y no delante"""
    D,r=T['D'],T['raiz'];F=len(D);P=fk(D,r);k=ss_(np.arange(F)/FPS,a,b)[:,None];m=nz((suela(D,P,'L')[:,:2].mean(1)+suela(D,P,'R')[:,:2].mean(1))/2-P[:,0]);print('cadera por delante de los pies, cm',(np.linalg.norm(m[-1])*100).round(1));m=m[-1]*k
    M={s:(P[:,PIE[s][2]].copy(),D[:,PIE[s][2]].copy(),P[:,PIE[s][1]]-(P[:,PIE[s][0]]+P[:,PIE[s][2]])/2) for s in'LR'};r+=m;P=fk(D,r)
    for s in'LR':a_,b_,c=PIE[s];ik(D,P[:,a_],a_,b_,c,M[s][0],M[s][2]);D[:,c]=M[s][1]
    return T
def tobillos(T,mx=11):
    """el pie no se tuerce de lado ni gira sobre la pierna más de mx grados, que es lo que da un tobillo"""
    D=T['D']
    for s in'LR':
        _,b,c=PIE[s];q=aq(np.swapaxes(D[:,b],1,2)@D[:,c]);q=conti(q)*np.sign(q[:1,3:]+1e-9);w=2*np.arctan2(np.linalg.norm(q[:,:3],axis=1),q[:,3]);v=q[:,:3]/np.maximum(1e-6,np.linalg.norm(q[:,:3],axis=1))[:,None]*w[:,None];m=np.radians(mx);v[:,1:]=m*np.tanh(v[:,1:]/m);v=gauss(v,1);a=np.linalg.norm(v,axis=1);D[:,c]=D[:,b]@rot(v/np.maximum(1e-6,a)[:,None],a)
    return T
def cae():
    """el golpe viene de frente: se dobla (76_03), se le van los pies y cae sentado y luego tendido (90_18)"""
    T=une(toma('76_03',3.72,4.10,1.05),apura('90_18',[(0,.64),(.52,1.14),(.97,1.5),(1.5,2.1)]),7);F=len(T['D']);t=np.arange(F)/FPS;c=.72   # c: cuando el trasero toca el suelo
    k=bulto(F,.22,.42,.50,.80);T=dobla(T,14*k,14*k,10*k);T['raiz'][:,1]+=.035*bulto(F,c+.02,c+.10,c+.11,c+.22);k=bulto(F,c-.02,c+.09,c+.12,c+.34);T=dobla(T,12*k,0*k,-9*k)   # rebota: suben las piernas y se le va la cabeza
    # tendido, todo pesa: los antebrazos y los talones, al suelo
    k=ss_(t,1.0,1.45);T=dobla(T,-7*k,0*k);D,r=T['D'],T['raiz'];P=fk(D,r);l=lat(D)
    for s,sg in(('L',1),('R',-1)):
        a,b,c,_=BRA[s];m=P[:,b]*[1,0,1]+n1(nz(P[:,b]-P[:,a])*.6+l*sg*.5)*.24+[0,.07,0];q0=aq(D);ik(D,P[:,a],a,b,c,m,l*sg*.6+[0,-.6,0]);palma(D,s,n1(nz(m-P[:,b])),np.tile([0,1.,0],(F,1)));q1=aq(D);J_=[a,b,c];D[:,J_]=am(slerp(q0[:,J_],q1[:,J_],k[:,None,None]))
    return hecho('cae',tobillos(T),dict(golpe=.70,fin=.93),'gira','90_18')
def levanta():
    """de espaldas: rueda de lado, planta las dos manos, mete los pies debajo y sube (139_18)"""
    T=apura('139_18',[(0,.45),(1.15,1.95),(2.2,3.3),(3.1,4.45),(3.5,4.95)]);T=une(T,toma('139_18',6.45,6.95,1.1),7);T=estrecha(T,.11,2.75,3.25);F=len(T['D']);T=encima(T,(F-20)/FPS,(F-4)/FPS);return hecho('levanta',tobillos(T),dict(golpe=3.0,fin=round(F/FPS-.15,2)),'gira','139_18')
def caef():
    """el golpe viene por la espalda: sale despedido y cae de bruces, con las manos por delante (90_16)"""
    T=apura('90_16',[(0,3.18),(.42,3.66),(.62,3.90),(1.0,4.35)]);F=len(T['D']);r=T['raiz'];t=np.arange(F)/FPS
    r[:,1]=gauss(np.minimum(r[:,1],np.interp(t,[0,.10,.30,.42],[.98,.94,.55,9]))[:,None],1.2)[:,0]   # el actor saltaba: aquí no sube, lo empujan
    T=junta_piernas(T,11*ss_(t,.0,.3));return hecho('caef',tobillos(T),dict(golpe=.45,fin=.9),'gira','90_16')
GRUESO={0:.115,1:.11,2:.115,3:.12,4:.07,5:.065,6:.085,8:.065,12:.065,15:.09,18:.09,9:.04,13:.04,10:.03,14:.03,16:.055,19:.055,17:.05,20:.05}
def rueda_en_suelo(T,a,b):
    """mientras rueda (de a a b, en segundos) lo más bajo del cuerpo toca el suelo: ni flota ni se hunde"""
    F=len(T['D']);P=fk(T['D'],T['raiz']);y=np.min([P[:,j,1]-g for j,g in GRUESO.items()],0);k=bulto(F,min(-1,a-.12) if a<.1 else a-.12,min(a,0) if a<.1 else a,b,b+.12);print('rodando, del suelo a la espalda (cm)',(y[::3]*100).round(0));T['raiz'][:,1]-=gauss((y*k)[:,None],1.3)[:,0];return T
def rueda():
    """el golpe viene por la espalda: tropieza, mete el hombro, rueda y sale de pie (128_10), sin costuras"""
    T=apura('128_10',[(0,.2),(1.72,1.92),(2.25,2.55),(2.6,3.15)]);T=golpazo(T,-1);T=rueda_en_suelo(T,.62,1.45);F=len(T['D']);return hecho('rueda',tobillos(T),dict(golpe=1.0,fin=round((F-4)/FPS,2)),'va','128_10')
def ruedaat():
    """el golpe viene de frente: se le van los pies y cae sentado (90_18, sin costura: pegarle delante otra toma daba un tirón en la mano), y con el impulso rueda hacia atrás por encima del hombro y queda de pie, mirando a quien le pegó (128_10, del final al principio)"""
    T=golpazo(toma('90_18',.36,1.18,1),1);T=une(T,apura('128_10',[(0,1.56),(.34,1.22),(.91,.62),(1.26,.32),(1.66,.10)]),10);F=len(T['D']);T=rueda_en_suelo(T,.02,1.25);return hecho('ruedaat',tobillos(T),dict(golpe=.6,fin=round((F-3)/FPS,2)),'gira','128_10')
def levantaf():
    """de bruces: manos al suelo, empuja, un pie delante y arriba (140_01)"""
    T=apura('140_01',[(0,1.05),(.35,1.5),(1.05,2.35),(1.85,3.35),(2.75,4.35),(3.05,4.72),(3.3,5.3)]);T=une(T,toma('139_18',6.45,6.95,1.1),7)   # acaba de erguirse como en la otra, que es el mismo actor
    T=estrecha(T,.07,2.25,2.8);F=len(T['D']);T=encima(T,(F-20)/FPS,(F-4)/FPS);return hecho('levantaf',tobillos(T),dict(golpe=2.2,fin=round(F/FPS-.15,2)),'gira','140_01')
if __name__=='__main__':
    o=sys.argv[1];J=json.load(open(o+'/ges.json'));N=J['n'];b=np.fromfile(o+'/ges.bin','<i2');Q=[b[:N*NJ*4].reshape(N,-1)];A=[b[N*NJ*4:].reshape(N,7)];nue=['tira','coge','cogealto','pasa','levanta','cae','caef','levantaf','rueda','ruedaat']
    if 'tiraanda' not in J['g']:
        for x,y in(('tira','tiraanda'),('coge','cogeantes'),('levanta','levantaantes'),('cae','caeantes')):
            J['g'][y]=J['g'].pop(x)
            for c in J['clips']:
                if c[0]==x:c[0]=y
    else:
        corte=min(c[2] for c in J['clips'] if c[0] in('tira','coge','cogealto','pasa'));Q=[Q[0][:corte]];A=[A[0][:corte]];J['clips']=[c for c in J['clips'] if c[2]<corte];N=corte
        for n in nue:
            if n in J['g'] and J['g'][n]['ini']>=corte:J['g'].pop(n)
        if 'caeantes' not in J['g'] and 'cae' in J['g']:
            J['g']['caeantes']=J['g'].pop('cae')
            for c in J['clips']:
                if c[0]=='cae':c[0]='caeantes'
    for K in(tira(),coge(),cogealto(),pasa_(),cae(),levanta(),caef(),levantaf(),rueda(),ruedaat()):
        F=len(K['q']);J['clips'].append([K['n'],'g',N,F]);J['g'][K['n']]=dict(ini=N,n=F,**K['g']);Q.append(np.round(K['q'].reshape(F,-1)*32767));A.append(np.concatenate([K['v']*4000,K['om'][:,None]*3000,K['off']*16000,K['c4']@np.array([1,2,4,8])[:,None]],1));N+=F;i=int(round(K['g']['golpe']*FPS));P=K['P']
        print(K['n'],'%.2f s'%(F/FPS),K['g'],'avanza %.2f'%np.linalg.norm((P[-1,0]-P[0,0])*[1,0,1]),'cadera %.2f..%.2f'%(P[:,0,1].min(),P[:,0,1].max()),'mano en el golpe: alto %.2f, delante %.2f'%(P[i,14,1],np.linalg.norm((P[i,14]-P[i,0])*[1,0,1])))
    J['n']=N;open(o+'/ges.bin','wb').write(np.concatenate(Q).astype('<i2').tobytes()+np.concatenate(A).round().clip(-32768,32767).astype('<i2').tobytes());json.dump(J,open(o+'/ges.json','w'),separators=(',',':'),ensure_ascii=False);print('ges',N,'cuadros',os.path.getsize(o+'/ges.bin')//1024,'KB')
