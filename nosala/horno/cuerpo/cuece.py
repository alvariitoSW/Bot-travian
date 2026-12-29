"""Cuece la lista de capturas → datos/mov.bin + mov.json.   python3 cuece.py salida/ """
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pasa import *;from lista import L
META={'q':(1.,3.,4.),'g':(1.,3.5,5.),'a':(2.,5.,4.),'c':(7.,16.,1.)}   # tronco adelante entre … y …, cabeza hacia abajo
def eje_lat(D):
    f=D[:,0,:,2]*[1,0,1];f=n1(f);return np.stack([f[:,2],0*f[:,0],-f[:,0]],1)
def rot(e,a):
    K=np.zeros((len(e),3,3));K[:,0,1]=-e[:,2];K[:,0,2]=e[:,1];K[:,1,0]=e[:,2];K[:,1,2]=-e[:,0];K[:,2,0]=-e[:,1];K[:,2,1]=e[:,0];return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*(K@K)
def uno(l):
    f,a,z,t=l;T=pasa('bvh/%s.bvh'%f,float(a),float(z));D=T['D'];lo,hi,ca=META[t]
    if t=='c' and np.linalg.norm(cuece(T)['v'],axis=1).min()<.6:lo=2.5
    fr=n1(D[:,0,:,2]*[1,0,1]);v=T['P'][:,IX['neck01']]-T['P'][:,0];an=np.degrees(np.arctan2(np.sum(v*fr,1),v[:,1])).mean();d=np.radians(np.clip(an,lo,hi)-an);e=eje_lat(D)
    R1=rot(e,d*.5);R2=rot(e,d)
    alto=[i for i in range(NJ) if 1<=i<=14]
    for j in alto:D[:,j]=(R1 if j==1 else R2)@D[:,j]
    c=np.degrees(np.arcsin(np.clip(-D[:,IX['head'],1,2],-1,1))).mean();dc=np.radians(ca-c);dc=np.clip(dc,-.5,.5)
    for j,k in((4,.35),(5,.7),(6,1.)):D[:,j]=rot(e,dc*k)@D[:,j]
    T['P']=fk(D,T['raiz']);K=cuece(T);K['n']=f;K['t']=t;K['d']=(float(np.degrees(d)),float(np.degrees(dc)));return K
def apoyos(T):pass
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:R=list(e.map(uno,L))
    ini=0;cl=[];Q=[];A=[];
    for K in R:
        F=len(K['q']);cl.append([K['n'],K['t'],ini,F]);ini+=F;Q.append(K['q'].reshape(F,-1));A.append(np.concatenate([K['v']*4000,K['om'][:,None]*3000,K['off']*16000,K['con4']@np.array([1,2,4,8])[:,None]],1))
        s=np.linalg.norm(K['v'],axis=1);print(K['n'],K['t'],F,'tronco %+.1f cabeza %+.1f'%K['d'],'v %.2f..%.2f giro %.0f'%(s.min(),s.max(),np.degrees(np.abs(K['om'])).max()))
    Q=np.round(np.concatenate(Q)*32767).astype('<i2');A=np.round(np.concatenate(A)).clip(-32768,32767).astype('<i2');o=sys.argv[1];os.makedirs(o,exist_ok=True)
    open(o+'/mov.bin','wb').write(Q.tobytes()+A.tobytes());json.dump(dict(n=ini,fps=30,clips=cl,juntas=[[round(float(x),4) for x in c] for c in C],suela={s:SUELA[s].tolist() for s in'LR'}),open(o+'/mov.json','w'),separators=(',',':'));print(ini,'cuadros',ini/30,'s',os.path.getsize(o+'/mov.bin')/1e6,'MB')
