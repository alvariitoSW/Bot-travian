"""Cuece la lista de capturas → datos/mov.bin + mov.json.   python3 cuece.py salida/ [lista]"""
import sys,os,json,importlib;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pasa import *;from estilo import *
META={'q':(-1.5,.5,4.),'g':(-.5,2.,5.),'a':(2.,5.,3.),'c':(7.,13.,0.),'e':(11.,17.,2.),'s':(20,37,2),'d':(9,14,22)}   # tronco adelante entre … y …, cabeza hacia abajo
RECTA={'q':(.9985,60),'g':(.9965,85),'a':(.9955,92),'c':(.968,92),'e':(.968,92),'d':(.9955,92)}
def eje_lat(D):
    f=D[:,0,:,2]*[1,0,1];f=n1(f);return np.stack([f[:,2],0*f[:,0],-f[:,0]],1)
def rot(e,a):
    K=np.zeros((len(e),3,3));K[:,0,1]=-e[:,2];K[:,0,2]=e[:,1];K[:,1,0]=e[:,2];K[:,1,2]=-e[:,0];K[:,2,0]=-e[:,1];K[:,2,1]=e[:,0];return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*(K@K)
def endereza(D,P,lo,hi,ca):
    """el tronco, de media entre lo y hi grados adelante; la cara, ca grados hacia abajo"""
    fr=n1(D[:,0,:,2]*[1,0,1]);v=P[:,IX['neck01']]-P[:,0];an=np.degrees(np.arctan2(np.sum(v*fr,1),v[:,1])).mean();d=np.radians(np.clip(an,lo,hi)-an);e=eje_lat(D)
    R1=rot(e,d*.5);R2=rot(e,d)
    for j in[i for i in range(NJ) if 1<=i<=6 or i in(7,11)]:D[:,j]=(R1 if j==1 else R2)@D[:,j]
    c=np.degrees(np.arcsin(np.clip(-D[:,IX['head'],1,2],-1,1))).mean();dc=np.radians(ca-c);dc=np.clip(dc,-.6,.6)
    for j,k in((4,.35),(5,.7),(6,1.)):D[:,j]=rot(e,dc*k)@D[:,j]
    return d,dc
PLOMO={'q':.062,'g':.062}   # parado: cuánto cae la cadera por delante de los tobillos (m)
def plomo(T,meta,tope=.09):
    """la cadera, encima de los pies: el esqueleto de los actores la trae unos centímetros adelantada y de pie parecía que se iba de bruces. Los pies no se mueven y las piernas siguen igual de estiradas"""
    D,r=T['D'],T['raiz'];ca,to=[IX['upperleg01.'+s] for s in'LR'],[IX['foot.'+s] for s in'LR'];P=fk(D,r);t=P[:,to].copy();fr=n1(gauss(n1(D[:,0,:,2]*[1,0,1]),15));q=float(np.clip(np.mean(np.sum((P[:,ca]-t).mean(1)*fr,1))-meta,0,tope))
    la=np.linalg.norm(P[:,ca]-t,axis=2);P=P-(fr*q)[:,None];v=P[:,ca]-t;r=r-fr*q+[0,np.mean(np.sqrt(np.maximum(la**2-v[...,0]**2-v[...,2]**2,.01))-v[...,1]),0];P=fk(D,r)
    for i,s in enumerate('LR'):pierna(D,P,s,t[:,i])
    T['raiz']=r;T['P']=fk(D,r);return q
def uno(l):
    f,a,z,t=l[:4];o=dict(x.split('=') for x in l[4:]);T=pasa('bvh/%s.bvh'%f,float(a),float(z),fino=True,recta=RECTA.get(t));D=T['D'];lo,hi,ca=META[t]
    if t in PLOMO:plomo(T,PLOMO[t])
    if t=='c' and np.linalg.norm(cuece(T)['v'],axis=1).min()<.6:lo=2.5
    d,dc=endereza(D,T['P'],lo,hi,ca)
    K=cuece(T);w=float(o.get('brazos',1));inf=brazos(D,K['ang'],K['v'],t,w) if w>0 else{'L':(0,1),'R':(0,1)};cabeza(D,K['ang'],float(o.get('cabeza',.65)))
    if 'R' in o:T=curva(T,float(o['R']))
    T['P']=fk(T['D'],T['raiz']);K=cuece(T,vap=.9);K['n']=o.get('nom',f);K['t']=t;K['d']=(float(np.degrees(d)),float(np.degrees(dc)));K['inf']=inf;K['T']=(T['gs'],T['sube']);return K
def guarda(R,o,nom='mov',g=None):
    ini=0;cl=[];Q=[];A=[]
    for K in R:F=len(K['q']);cl.append([K['n'],K['t'],ini,F]);ini+=F;Q.append(K['q'].reshape(F,-1));A.append(np.concatenate([K['v']*4000,K['om'][:,None]*3000,K['off']*16000,K['con4']@np.array([1,2,4,8])[:,None]],1))
    Q=np.round(np.concatenate(Q)*32767).astype('<i2');A=np.round(np.concatenate(A)).clip(-32768,32767).astype('<i2');os.makedirs(o,exist_ok=True)
    open(o+'/%s.bin'%nom,'wb').write(Q.tobytes()+A.tobytes());J_=dict(n=ini,fps=30,clips=cl,juntas=[[round(float(x),4) for x in c] for c in C],suela={s:SUELA[s].tolist() for s in'LR'})
    if g:J_['g']=g
    json.dump(J_,open(o+'/%s.json'%nom,'w'),separators=(',',':'));print(ini,'cuadros',ini/30,'s',os.path.getsize(o+'/%s.bin'%nom)/1e6,'MB');return ini
if __name__=='__main__':
    L=importlib.import_module(sys.argv[2] if len(sys.argv)>2 else'lista').L
    with ProcessPoolExecutor(3) as e:R_=list(e.map(uno,L))
    for K in R_:
        s=np.linalg.norm(K['v'],axis=1);print(K['n'],K['t'],len(K['q']),'tronco %+.1f cabeza %+.1f'%K['d'],'v %.2f..%.2f giro %.0f'%(s.min(),s.max(),np.degrees(np.abs(K['om'])).max()),'vaivén I %.0f×%.2f D %.0f×%.2f'%(*K['inf']['L'],*K['inf']['R']),'cadera %+.1f'%(K['T'][1]*100))
    guarda(R_,sys.argv[1])
