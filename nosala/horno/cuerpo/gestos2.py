"""Gestos nuevos encima de ges.*, sin rehacer los que hay.   python3 gestos2.py salida/   (capturas CMU en ./bvh; salida/ ya tiene ges.bin y ges.json)
tira       la fuerza sale de las piernas: el lanzamiento de 124_01, sin la patada del principio. El de antes, que solo movía el brazo, se queda como «tiraanda», para tirar andando
coge       coger del suelo (137_27): se inclina mirando, coge y se lo lleva a la cintura. El de antes, que dejaba el brazo en el aire, se queda como «cogeantes»
cogealto   coger lo que cuelga o está a la altura de la cadera (144_25), con la mano algo más baja que la del actor
pasa       pasar por encima de un tronco, una pierna y luego la otra (143_16); con prisa, el mismo a más ritmo"""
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
    F=len(T['D']);P=fk(T['D'],T['raiz']);i=min(F-1,int(round(g['golpe']*FPS)));w=T['raiz'][-1]-T['raiz'][0];d={'mano':P[i,14]-P[i,0],'va':w}[mira];K=avanza(T,'g',np.arctan2(d[0],d[2]));K.update(n=n,t='g',g=g,de=de);return K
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
if __name__=='__main__':
    o=sys.argv[1];J=json.load(open(o+'/ges.json'));N=J['n'];b=np.fromfile(o+'/ges.bin','<i2');Q=[b[:N*NJ*4].reshape(N,-1)];A=[b[N*NJ*4:].reshape(N,7)];nue=['tira','coge','cogealto','pasa']
    if 'tiraanda' not in J['g']:
        for x,y in(('tira','tiraanda'),('coge','cogeantes')):
            J['g'][y]=J['g'].pop(x)
            for c in J['clips']:
                if c[0]==x:c[0]=y
    else:
        corte=min(c[2] for c in J['clips'] if c[0] in nue);Q=[Q[0][:corte]];A=[A[0][:corte]];J['clips']=[c for c in J['clips'] if c[0] not in nue];N=corte
        for n in nue:J['g'].pop(n)
    for K in(tira(),coge(),cogealto(),pasa_()):
        F=len(K['q']);J['clips'].append([K['n'],'g',N,F]);J['g'][K['n']]=dict(ini=N,n=F,**K['g']);Q.append(np.round(K['q'].reshape(F,-1)*32767));A.append(np.concatenate([K['v']*4000,K['om'][:,None]*3000,K['off']*16000,K['c4']@np.array([1,2,4,8])[:,None]],1));N+=F;i=int(round(K['g']['golpe']*FPS));P=K['P']
        print(K['n'],'%.2f s'%(F/FPS),K['g'],'avanza %.2f'%np.linalg.norm((P[-1,0]-P[0,0])*[1,0,1]),'cadera %.2f..%.2f'%(P[:,0,1].min(),P[:,0,1].max()),'mano en el golpe: alto %.2f, delante %.2f'%(P[i,14,1],np.linalg.norm((P[i,14]-P[i,0])*[1,0,1])))
    J['n']=N;open(o+'/ges.bin','wb').write(np.concatenate(Q).astype('<i2').tobytes()+np.concatenate(A).round().clip(-32768,32767).astype('<i2').tobytes());json.dump(J,open(o+'/ges.json','w'),separators=(',',':'),ensure_ascii=False);print('ges',N,'cuadros',os.path.getsize(o+'/ges.bin')//1024,'KB')
