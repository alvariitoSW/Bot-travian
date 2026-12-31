# Cómo está de pie quien pelea, entre golpe y golpe: cadera, pecho y manos de gente grabada (CMU), en unos pocos números para lid-vivo.js.
#   CAPTURAS=<carpeta con bvh/> python3 nosala/horno/lid/vivo.py   → escribe el bloque VIVO de nosala/lid-vivo.js (0,5 s; sale idéntico si no cambia nada)
# De cada trozo sin golpes se guarda lo que la cadera, el pecho y las dos manos se apartan del centro de los pies, visto desde donde mira el hombre. Los pies no: los pone el juego.
import os,re,base64,numpy as np
AQ=os.path.dirname(os.path.abspath(__file__));SAL=AQ+'/../../lid-vivo.js';BV=os.environ.get('CAPTURAS','.')+'/bvh/';HZ=12
# [quién, captura, desde, hasta]: n, los boxeadores que bailan sin pegar; p, la esgrima con los pies plantados
TROZOS=[('n','13_17',22.4,27.2),('n','13_17',33.2,36.5),('n','13_17',5.9,8.2),('n','14_01',9.0,10.8),('n','14_01',16.0,17.4),('p','02_07',1.0,17.5)]
# hx hy hz: cadera (m) · hg hi hl: su giro (rad) · cg ci cl: el del pecho · dx dy dz: mano derecha (m) · ix iy iz: la izquierda. Tope de cada uno, que es lo que vale 127
TOPE=[.16,.12,.14,.5,.25,.25,.6,.3,.3,.14,.14,.14,.14,.14,.14]
def gf(a,s):
    r=int(3*s);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();o=np.asarray(a,float).reshape(len(a),-1);p=np.pad(o,((r,r),(0,0)),'edge')
    return np.stack([np.convolve(p[:,i],k,'valid') for i in range(o.shape[1])],1).reshape(np.shape(a))
def bvh(f):
    t=open(f).read().split();i=0;N=[];P=[];O=[];C=[];st=[];ch=0
    while t[i]!='MOTION':
        w=t[i]
        if w in('ROOT','JOINT','End'):P.append(st[-1] if st else -1);N.append(t[i+1] if w!='End' else '');st.append(len(N)-1);O.append(None);C.append((ch,[]));i+=2
        elif w=='OFFSET':O[st[-1]]=[float(x) for x in t[i+1:i+4]];i+=4
        elif w=='CHANNELS':n=int(t[i+1]);C[st[-1]]=(ch,t[i+2:i+2+n]);ch+=n;i+=2+n
        else:
            if w=='}':st.pop()
            i+=1
    n=int(t[i+2]);dt=float(t[i+5]);D=np.array(t[i+6:i+6+n*ch],float).reshape(n,ch);X=[None]*len(N);R=[None]*len(N)
    def gira(a,k):
        a=np.radians(a);c,s=np.cos(a),np.sin(a);o=np.zeros((n,3,3));u,v=(k+1)%3,(k+2)%3;o[:,k,k]=1;o[:,u,u]=o[:,v,v]=c;o[:,u,v]=-s;o[:,v,u]=s;return o
    for j,(c0,cs) in enumerate(C):
        r=np.tile(np.eye(3),(n,1,1));p=np.tile(np.array(O[j]),(n,1))
        for k,c in enumerate(cs):
            q='XYZ'.index(c[0])
            if c[1]=='p':
                if P[j]<0:p[:,q]=D[:,c0+k]
            else:r=r@gira(D[:,c0+k],q)
        if P[j]<0:R[j],X[j]=r,p
        else:R[j]=R[P[j]]@r;X[j]=X[P[j]]+np.einsum('nij,nj->ni',R[P[j]],p)
    return {k:X[i] for i,k in enumerate(N) if k},dt
def trozo(f,a,b):
    X,dt=bvh(BV+f+'.bvh');la=lambda p,q:np.linalg.norm(X[p][9]-X[q][9]);k=.84/(la('LeftUpLeg','LeftLeg')+la('LeftLeg','LeftFoot'));g=lambda n:X[n]*k
    H=(g('LeftUpLeg')+g('RightUpLeg'))/2;S=(g('LeftArm')+g('RightArm'))/2;hp=g('LeftUpLeg')-g('RightUpLeg');sh=g('LeftArm')-g('RightArm');pi=(g('LeftToeBase')+g('RightToeBase'))/2
    ya=lambda v:np.unwrap(np.arctan2(-v[:,2],v[:,0]));yH,yS=ya(hp),ya(sh);g0=gf(yS,1.1/dt);c,s=np.cos(g0),np.sin(g0)  # hacia dónde pelea: el giro lento del pecho
    m=gf(pi,.22/dt);loc=lambda v:np.stack([v[:,0]*c-v[:,2]*s,v[:,1],v[:,0]*s+v[:,2]*c],1);h=loc(H-m);h[:,1]=H[:,1];t=loc(S-H);es=loc(g('Spine')-H)
    A=[*h.T,yH-g0,np.arctan2(es[:,2],es[:,1]),np.arctan2(hp[:,1],np.hypot(hp[:,0],hp[:,2])),yS-g0,np.arctan2(t[:,2],t[:,1]),np.arctan2(sh[:,1],np.hypot(sh[:,0],sh[:,2]))]
    for n in('RightHand','LeftHand'):
        q=loc(g(n)-m);q[:,1]=g(n)[:,1];A+=[*q.T]
    A=np.stack(A,1);A=gf(A,.035/dt)
    # la inclinación lenta de cada uno no: solo lo que se mueve; y las manos, que en la esgrima barren medio metro, a su justa medida
    A=A-gf(A,1.6/dt)*.75;A=A[int(a/dt):int(b/dt)];A-=A.mean(0)
    for i in range(9,15):A[:,i]*=min(1,.045/max(1e-6,A[:,i].std()))
    for i in range(9):A[:,i]*=min(1,TOPE[i]*.45/max(1e-6,A[:,i].std()))
    return A[::max(1,round(1/HZ/dt))]
L=[]
for q,f,a,b in TROZOS:
    A=trozo(f,a,b);B=np.clip(np.round(A/np.array(TOPE)*127),-127,127).astype(np.int8);L.append(f"['{q}',{len(B)},'{base64.b64encode(B.tobytes()).decode()}']")
    if os.environ.get('MIRA'):print(f,a,b,len(B),'desv cm/grados',(A[:,:3].std(0)*100).round(1),np.degrees(A[:,3:9].std(0)).round(1),(A[:,9:].std(0)*100).round(1))
T=f"/* VIVO: lo escribe horno/lid/vivo.py. {HZ} por segundo; tope de cada número y trozos [quién, cuántos, datos] */\nconst HZ={HZ},TOPE={[float(x) for x in TOPE]},TROZOS=[{','.join(L)}];\n/* fin de VIVO */"
s=open(SAL).read();s2=re.sub(r'/\* VIVO:.*?/\* fin de VIVO \*/',lambda _:T.replace(' ,',','),s,flags=re.S);open(SAL,'w').write(s2);print('escrito',len(T),'letras')
