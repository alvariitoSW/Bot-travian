"""Andar con los brazos del actor y agacharse como quien se esconde de verdad → retoca mov.* y mov2.*   python3 andares.py salida/   (capturas CMU en ./bvh; salida/ ya tiene los dos)
Andar: la postura fija que se les ponía encima dejaba el codo casi recto (10°) y doblaba el vaivén; los actores llevan el codo a 28° y mueven menos el brazo. Se cambian solo los giros: ni un cuadro más ni menos.
Agachado: antes, un andar a gatas con la cadera a 60 cm y las manos puestas a mano. Ahora es el sujeto 77 escondiéndose, con sus giros, sus paradas y sus brazos; solo se le baja la cadera."""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import estilo
estilo.REF['a']=(-7,7,33,14,0);estilo.VAI['a']=(27,1.)
from cuece import *;import cuece2 as c2,curvas as cu;from cuece3 import talon;from corre import lee_brazo,pon_brazo
from lista import L as LA
from lista3 import L3
BAJA=.17;TR=(51,58,6)
BRAZO=dict(L=(2,15,94,24),R=(-10,14,88,24));JUNTA=.03   # la media de cada brazo (adelante, separado, codo, hacia dentro): la del sujeto 77 cuando más se esconde; y cuánto junta los pies
# cuánto baja la cadera (m); tronco entre … y …, y cabeza hacia abajo
# captura, desde, hasta, tipo. Los tramos llevan sus giros y sus paradas
S='''
77_31 1.7 17.3 s
77_32 1.3 14.9 s
77_33 1.6 24.0 s
77_34 1.5 9.2 s
77_15 .6 8.8 s
77_34 3.6 5.1 k
77_34 8.0 9.3 k
'''
def bajo(l):
    f,a,z,t,*o=l;op=dict(x.split('=') for x in o);T=pasa('bvh/%s.bvh'%f,float(a),float(z),fino=True);D,P=T['D'],T['P'];endereza(D,P,*TR);K=cuece(T);cabeza(D,K['ang'],.5);Y=np.array([ry(-x) for x in K['ang']]);la=np.stack([np.cos(K['ang']),0*K['ang'],-np.sin(K['ang'])],1)
    for s in'LR':an,u,w=lee_brazo(D,Y,s);me=np.stack([gauss(an[:,i:i+1],25)[:,0] for i in range(4)],1);an=me*.25+np.array(BRAZO[s])*.75+(an-me)*[1.5,.8,1.2,.6];pon_brazo(D,Y,s,an,u,w)
    r=T['raiz'].copy();P=fk(D,T['raiz']);F=len(D)
    to={s:P[:,IX['foot.'+s]]-la*JUNTA*(1 if s=='L' else -1) for s in'LR'};fD={s:D[:,IX['foot.'+s]].copy() for s in'LR'}
    # la cadera baja, más donde el actor se erguía, para que la altura no dé saltos de un tramo a otro
    y=r[:,1];l_=gauss(y[:,None],22)[:,0];r[:,1]=y-BAJA-.55*(l_-.83)
    for s in'LR':D[:,IX['foot.'+s]]=fD[s];T['tal'+s]=talon(D,r,s,to[s],np.radians(2),30)
    T['raiz']=r;T['P']=fk(D,r);K=cuece(T,vap=.9);K['n']=op.get('nom',f);K['t']=t;K['T']=T;return K
def quieto(f,a,g,x,y):
    """agachado y quieto: su postura al pararse, que respira como la de otro"""
    B=bajo([f,a-.3,a+.3,'k']);T0={k:B['T'][k][9:10] for k in('D','raiz')};T=c2.vida(T0,g,x,y,manos=False,k=.75);c4=T['c4'];T['P']=fk(T['D'],T['raiz']);K=cuece(T);K['con4']=c4;K['n']=f;K['t']='k';return K
def lee(o,n):J_=json.load(open(o+'/%s.json'%n));b=np.fromfile(o+'/%s.bin'%n,'<i2');N=J_['n'];return J_,b[:N*NJ*4].reshape(N,-1).copy(),b[N*NJ*4:].reshape(N,7).copy()
def pon(o,n,J_,Q,A):J_['n']=len(Q);open(o+'/%s.bin'%n,'wb').write(Q.astype('<i2').tobytes()+A.astype('<i2').tobytes());json.dump(J_,open(o+'/%s.json'%n,'w'),separators=(',',':'));print(n,len(Q),'cuadros')
def cambia(c,Q,K):
    assert len(K['q'])==c[3],(c,len(K['q']));Q[c[2]:c[2]+c[3]]=np.round(K['q'].reshape(c[3],-1)*32767)
def _c(l):return cu.enrolla(uno([l[0],l[1],l[2],'a','R=%s'%l[3],'nom=r'+l[0]]))
if __name__=='__main__':
    o=sys.argv[1]
    with ProcessPoolExecutor(3) as e:
        R1=list(e.map(uno,LA));a3=[l.split() for l in L3.strip().split('\n') if l.split()[3]=='a'];R3=list(e.map(uno,a3));RC=list(e.map(_c,cu.L5));RS=list(e.map(bajo,[l.split() for l in S.strip().split('\n')]))
    J_,Q,A=lee(o,'mov');[cambia(c,Q,K) for c,K in zip([c for c in J_['clips'] if c[1] in'qag'],R1)];pon(o,'mov',J_,Q,A)
    J_,Q,A=lee(o,'mov2');RS.append(quieto('77_34',4.3,'140_07',.2,10.2))
    vi=[(c,Q[c[2]:c[2]+c[3]],A[c[2]:c[2]+c[3]]) for c in J_['clips'] if c[1] not in'ska']
    for K in R3+RC+RS:
        F=len(K['q']);s=np.linalg.norm(K['v'],axis=1);print(K['n'],K['t'],'%.1f s'%(F/30),'v %.2f..%.2f'%(s.min(),s.max()),'cadera %.2f..%.2f'%(K['off'][:,1].min(),K['off'][:,1].max()),'giro',int(np.degrees(np.abs(K['om'])).max()))
        vi.append(([K['n'],K['t'],0,F],np.round(K['q'].reshape(F,-1)*32767),np.round(np.concatenate([K['v']*4000,K['om'][:,None]*3000,K['off']*16000,K['con4']@np.array([1,2,4,8])[:,None]],1)).clip(-32768,32767)))
    k=0;cl=[]
    for c,q,a in vi:cl.append([c[0],c[1],k,c[3],*c[4:]]);k+=c[3]
    J_['clips']=cl;pon(o,'mov2',J_,np.concatenate([q for _,q,_ in vi]),np.concatenate([a for *_,a in vi]))
