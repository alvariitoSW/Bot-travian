"""1.º Encaja nuestro cuerpo de estudio (con huesos) dentro de la escultura: giro de cada articulación y largo de cada hueso"""
from comun import *;from scipy.optimize import least_squares;from scipy.spatial import cKDTree;from scipy.spatial.transform import Rotation as Ro;import time
z=np.load('esc.npz');SP,ST=z['P'],z['T'];SN=normales(SP,ST);E,B,TE=estudio();EN=normales(E,TE)
J={a:i for i,a in enumerate(ART)};H={h:i for i,h in enumerate(HU)}
def de(n):
    s=n[-2:];b=n[:-2]
    if n in J:return J[n]
    if n.startswith('pelvis'):return 0
    if n=='spine04':return 1
    if n=='spine01':return 3
    if n=='neck02':return 4
    for k,v in(('shoulder','clavicle'),('upperarm','upperarm01'),('lowerarm','lowerarm01'),('upperleg','upperleg01'),('lowerleg','lowerleg01')):
        if b.startswith(k):return J[v+s]
# 21 articulaciones + 15 por mano
FN=[h for h in HU if h.startswith('finger')]
NOM=ART+FN;NB=len(NOM);PAD=PA+[0]*len(FN);CC=np.zeros((NB,3));CC[:21]=C
def _hu():
    d=json.load(open(D+'piel.json'));return d
for l in'LR':
    for i,p in enumerate(MA[l]['j']):
        k=NOM.index(f'finger{i//3+1}-{i%3+1}.{l}');CC[k]=p;PAD[k]=J['wrist.'+l] if i%3==0 else k-1
W=np.zeros((len(E),NB))
for i,h in enumerate(HU):W[:,NOM.index(h) if h.startswith('finger') else de(h)]+=B[:,i]
W/=W.sum(1,keepdims=1)
HIJO={'clavicle':'upperarm01','upperarm01':'lowerarm01','lowerarm01':'wrist','upperleg01':'lowerleg01','lowerleg01':'foot'}
EJ=np.zeros((NB,3))
for i,n in enumerate(NOM):
    if n.startswith('finger'):
        k=int(n[8-0]) if False else int(n.split('-')[1][0]);o=CC[i+1]-CC[i] if k<3 else CC[i]-CC[i-1]
    elif '.' in n and n[:-2] in HIJO:o=CC[J[HIJO[n[:-2]]+n[-2:]]]-CC[i]
    elif n in('root','spine05','spine03','spine02','neck01','neck03'):o=np.array([0,1.,0])
    else:o=np.array([0,0,0.])
    EJ[i]=o/max(np.linalg.norm(o),1e-9)
def matrices(R,K,G,t):
    """R giros locales (NB vectores), K largo de cada hueso, G grueso, t cadera → A (3×3) y b de cada hueso"""
    q=Ro.from_rotvec(R).as_matrix();A=np.zeros((NB,3,3));M=np.zeros((NB,3,3));X=np.zeros((NB,3))
    for i in range(NB):
        p=PAD[i] if i else -1
        if p<0:M[i]=q[i];X[i]=CC[0]+t
        else:M[i]=M[p]@q[i];X[i]=X[p]+A[p]@(CC[i]-CC[p])
        e=EJ[i];A[i]=M[i]@(G[i]*(np.eye(3)-np.outer(e,e))+K[i]*np.outer(e,e)) if e@e>0 else M[i]*G[i]
    return M,A,X
def posa(P,W,R,K,G,t):
    M,A,X=matrices(R,K,G,t);b=X-np.einsum('bij,bj->bi',A,CC);return np.einsum('vb,bij,vj->vi',W,A,P,optimize=True)+W@b,M,A,X
