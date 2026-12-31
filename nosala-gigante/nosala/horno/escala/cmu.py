"""De una captura de la CMU con los huesos de su AMC (13_34.bvh: lhipjoint, lfemur, thorax…) a lo que pide cuece.mjs: cómo se mueve el tronco al subir una escala.
  python3 -I cmu.py 13_34.bvh salida.json [sube|baja] [desde hasta]     en segundos; sin ellos, todos los pasos enteros (dos peldaños)
Sale: q = giros locales de 9 articulaciones (eje·ángulo), r = la cadera, P = cuadros en que se posa un pie (subiendo, el primero es el izquierdo; bajando, el derecho), a 30 por segundo. Mira a +z y mide como el soldado."""
import sys,json,numpy as np
HU=['root','lowerback','upperback','thorax','lowerneck','upperneck','head','lclavicle','rclavicle'];PAD=[-1,0,1,2,3,4,5,3,3]
def lee(f):
    t=open(f).read().split();N=[];pila=[];i=0
    while t[i]!='Frames:':
        w=t[i]
        if w in('ROOT','JOINT','End'):N.append(dict(n=t[i+1],p=pila[-1] if pila else -1,c=[]));i+=1
        elif w=='{':pila.append(len(N)-1)
        elif w=='}':pila.pop()
        elif w=='OFFSET':N[-1]['o']=np.array([float(x) for x in t[i+1:i+4]]);i+=3
        elif w=='CHANNELS':k=int(t[i+1]);N[-1]['c']=t[i+2:i+2+k];i+=1+k
        i+=1
    F=int(t[i+1]);dt=float(t[i+4]);return N,np.array(t[i+5:],float).reshape(F,-1),dt
def eje(a,x):
    c,s=np.cos(x),np.sin(x);R=np.zeros((len(x),3,3));i='XYZ'.index(a);j,k=(i+1)%3,(i+2)%3;R[:,i,i]=1;R[:,j,j]=c;R[:,k,k]=c;R[:,j,k]=-s;R[:,k,j]=s;return R
def mundo(N,M):
    R=[];P=[];h=0
    for n in N:
        r=np.tile(np.eye(3),(len(M),1,1));o=np.tile(n['o'],(len(M),1))
        for c in n['c']:
            if c[1:]=='position':o[:,'XYZ'.index(c[0])]=M[:,h]+(n['o']['XYZ'.index(c[0])] if n['p']>=0 else 0)
            else:r=r@eje(c[0],np.radians(M[:,h]))
            h+=1
        if n['p']<0:R.append(r);P.append(o)
        else:R.append(R[n['p']]@r);P.append(P[n['p']]+np.einsum('fab,fb->fa',R[n['p']],o))
    return R,P
def log(R):
    c=np.clip((np.trace(R,axis1=1,axis2=2)-1)/2,-1,1);a=np.arccos(c);v=np.stack([R[:,2,1]-R[:,1,2],R[:,0,2]-R[:,2,0],R[:,1,0]-R[:,0,1]],1);return v*(np.where(a<1e-5,.5,a/(2*np.sin(np.maximum(a,1e-6)))))[:,None]
def liso(x,s):
    r=int(3*s+1);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();y=np.pad(x,[(r,r)]+[(0,0)]*(x.ndim-1),'edge');return sum(k[i]*y[i:i+len(x)] for i in range(2*r+1))
N,M,dt=lee(sys.argv[1]);R,P=mundo(N,M);I={n['n']:i for i,n in enumerate(N)};rz=0;g=lambda n:P[I[n]]
LP=np.linalg.norm(N[I['ltibia']]['o'])+np.linalg.norm(N[I['lfoot']]['o']);k=.8154/LP;ps=round(1/30/dt);t=np.arange(0,len(M),ps)*dt
lat=np.mean(g('lfemur')-g('rfemur'),0);a=np.arctan2(-lat[2],lat[0]);Y=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]])# el lado izquierdo, a +x
D=[Y@R[rz if h=='root' else I[h]][::ps] for h in HU];print('escala',round(k,4),'giro',round(np.degrees(a)),'dura',round(t[-1],1))
raiz=(P[rz][::ps]@Y.T)*k;pie=[(g(n)[::ps]@Y.T)*k for n in('lfoot','rfoot')]
q=np.stack([log(D[i] if PAD[i]<0 else np.swapaxes(D[PAD[i]],1,2)@D[i]) for i in range(9)],1)
S=[]
for l,p in enumerate(pie):
    y=liso(p[:,1],1.2);v=np.gradient(y)*30;b=y[0];mv=False
    for f in range(2,len(y)-2):
        if abs(v[f])>.35:mv=True
        if mv and abs(v[f])<.12 and abs(y[f]-b)>.15:S.append((f,l,round(float(y[f]-b),2)));b=y[f];mv=False
S.sort();print('se posan (cuadro, 0 izquierdo, lo que sube)',S);print('cadera, alto cada medio segundo',np.round(raiz[::15,1],2).tolist())
baja=len(sys.argv)>3 and sys.argv[3]=='baja'
if len(sys.argv)>5:A,B=float(sys.argv[4])*30,float(sys.argv[5])*30;S=[s for s in S if A<=s[0]<=B]
Q=[];S=[s for s in S if (s[2]<0)==baja]
for i,s in enumerate(S):
    if not Q or Q[-1][1]!=s[1]:Q.append(s)
# el primer paso y el último, del suelo o al suelo, son de un solo peldaño: su principio sirve, su final no
while len(Q)>1 and abs(Q[-1][2])<.42:Q.pop()
while Q and Q[0][1]!=(1 if baja else 0):Q.pop(0)
json.dump(dict(baja=baja,q=np.round(liso(q,1),4).tolist(),r=np.round(liso(raiz,1),4).tolist(),P=[int(s[0]) for s in Q]),open(sys.argv[2],'w'));print('pasos',[s[0] for s in Q])
