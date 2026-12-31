import numpy as np,sys,os
def leer(r):
    t=open(r).read().split();i=0;nom,pad,off,can,pila=[],[],[],[],[]
    while t[i]!='MOTION':
        k=t[i]
        if k in('ROOT','JOINT'):nom.append(t[i+1]);pad.append(pila[-1] if pila else -1);off.append(None);can.append([]);i+=2
        elif k=='End':nom.append('_fin');pad.append(pila[-1]);off.append(None);can.append([]);i+=2
        elif k=='{':pila.append(len(nom)-1);i+=1
        elif k=='}':pila.pop();i+=1
        elif k=='OFFSET':off[pila[-1]]=[float(x) for x in t[i+1:i+4]];i+=4
        elif k=='CHANNELS':n=int(t[i+1]);can[pila[-1]]=t[i+2:i+2+n];i+=2+n
        else:i+=1
    nf=int(t[i+2]);dt=float(t[i+5]);i+=6;nc=sum(map(len,can));M=np.array(t[i:i+nf*nc],float).reshape(-1,nc);return como_cmu(dict(nom=nom,pad=pad,off=np.array(off),can=can,M=M,dt=dt))
# 100STYLE (Ian Mason y otros, CC BY 4.0, zenodo.org/records/8127870): los mismos huesos con otros nombres, y sin el cuadro 0 con los brazos en cruz
CIEN=dict(Chest='LowerBack',Chest2='Spine',Chest4='Spine1',Neck='Neck1',RightCollar='RightShoulder',RightShoulder='RightArm',RightElbow='RightForeArm',RightWrist='RightHand',LeftCollar='LeftShoulder',LeftShoulder='LeftArm',LeftElbow='LeftForeArm',LeftWrist='LeftHand',
 RightHip='RightUpLeg',RightKnee='RightLeg',RightAnkle='RightFoot',RightToe='RightToeBase',LeftHip='LeftUpLeg',LeftKnee='LeftLeg',LeftAnkle='LeftFoot',LeftToe='LeftToeBase')
def como_cmu(b):
    if 'Chest4' not in b['nom']:return b
    b['nom']=[CIEN.get(n,n) for n in b['nom']];b['nom'][b['nom'].index('Neck1')]='Neck';k=b['nom'].index('Head');cero=np.zeros((1,b['M'].shape[1]));cero[0,1]=np.median(b['M'][:,1]);b['M']=np.concatenate([cero,b['M']]);b['cien']=True;return b
def mundo(b,cu):
    M=b['M'][cu];F=len(M);J=len(b['nom']);R=np.zeros((F,J,3,3));P=np.zeros((F,J,3));c=0
    for j in range(J):
        L=np.tile(np.eye(3),(F,1,1));tr=np.tile(b['off'][j],(F,1))
        for ch in b['can'][j]:
            v=M[:,c];c+=1
            if ch.endswith('position'):tr[:,'XYZ'.index(ch[0])]=v
            else:
                a=np.radians(v);co,si=np.cos(a),np.sin(a);E=np.tile(np.eye(3),(F,1,1));k='XYZ'.index(ch[0]);p,q=(k+1)%3,(k+2)%3;E[:,p,p]=co;E[:,p,q]=-si;E[:,q,p]=si;E[:,q,q]=co;L=L@E
        p=b['pad'][j]
        if p<0:R[:,j]=L;P[:,j]=tr
        else:R[:,j]=R[:,p]@L;P[:,j]=P[:,p]+np.einsum('fij,fj->fi',R[:,p],tr)
    return R,P
def _suelto(b,j):
    """giro local de una articulación en cada cuadro, y en qué columnas está"""
    k=b['nom'].index(j);c=sum(map(len,b['can'][:k]))+[x.endswith('rotation') for x in b['can'][k]].index(True);a=np.radians(b['M'][:,c:c+3]);R=np.tile(np.eye(3),(len(a),1,1))
    for i,x in enumerate(b['can'][k][-3:]):
        E=np.tile(np.eye(3),(len(a),1,1));q='XYZ'.index(x[0]);p,r=(q+1)%3,(q+2)%3;E[:,p,p]=E[:,r,r]=np.cos(a[:,i]);E[:,r,p]=np.sin(a[:,i]);E[:,p,r]=-E[:,r,p];R=R@E
    return R,c
def _bisagra(u,t):K=np.array([[0,-u[2],u[1]],[u[2],0,-u[0]],[-u[1],u[0],0]]);t=np.atleast_1d(t)[:,None,None];return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def sana(b):
    """La rodilla del sujeto 104 «rebota»: es una bisagra que en su captura no sabe pasar de 90 grados. Cuando dobla más, el ángulo sale reflejado (180−x: 124 se lee 56) y el pie, del revés; por eso
    al volar parecía tener el tobillo roto. El eje no cambia (±0,0°), así que se deshace el reflejo y sale lo que el actor hizo de verdad. Del pie solo se pierden esas décimas: va de un borde sano al otro."""
    if b.get('cien'):return []
    ang=lambda R:np.degrees(np.arccos(np.clip((np.trace(R,axis1=1,axis2=2)-1)/2,-1,1)));n=len(b['M']);inf=[];M=b['M']=b['M'].copy()
    for s in('Left','Right'):
        R,cr=_suelto(b,s+'Leg');F,cp=_suelto(b,s+'Foot');t=ang(R);f=ang(F);mal=f>75;mal[0]=mal[1]
        if not mal.any() or np.median(t[mal])>100 or t[1:].max()>105:continue
        v=np.stack([R[:,2,1]-R[:,1,2],R[:,0,2]-R[:,2,0],R[:,1,0]-R[:,0,1]],1);u=np.median((v/(np.linalg.norm(v,axis=1,keepdims=True)+1e-12))[(t>15)&(t<75)],0);u/=np.linalg.norm(u);k=1
        while k<n:
            if not mal[k]:k+=1;continue
            z=k
            while z+1<n and mal[z+1]:z+=1
            if t[max(1,k-5):z+6].max()<84:k=z+1;continue # al andar la rodilla no llega a 90: ese pie torcido es otra cosa, y la rodilla estaba bien
            # el salto venía alisado: tres o cuatro cuadros de cada borde no valen
            a0,a1=k-4,k+4;z0,z1=z-4,z+4;x=np.arange(max(1,k-12),min(n,z+13));bien=(x<=a0)|(x>=z1)|((x>=a1)&(x<=z0));y=np.where((x>=a1)&(x<=z0),180-t[x],t[x]);X=x[bien];Y=y[bien];q=np.arange(max(1,a0),min(n,z1+1));T=np.empty(len(q))
            for i,p in enumerate(q):
                if p in X:T[i]=Y[np.searchsorted(X,p)];continue
                w=np.exp(-.5*((X-p)/3.2)**2);w=np.where(w>1e-4,w,0);T[i]=np.polyfit(X-p,Y,2,w=w)[-1]
            N=_bisagra(u,np.radians(T));e0,e1=max(1,a0),min(n-1,z1);A=F[e0] if a0>=1 else F[e1];B=F[e1] if z1<=n-1 else F[e0];D=A.T@B;d=np.radians(ang(D[None])[0]);g=np.array([D[2,1]-D[1,2],D[0,2]-D[2,0],D[1,0]-D[0,1]]);g=g/(np.linalg.norm(g)+1e-12);h=(q-q[0])/max(1,len(q)-1);G=A@_bisagra(g,d*h*h*(3-2*h))
            for c,W in((cr,N),(cp,G)):M[q,c:c+3]=np.degrees(np.stack([np.arctan2(W[:,1,0],W[:,0,0]),np.arcsin(np.clip(-W[:,2,0],-1,1)),np.arctan2(W[:,2,1],W[:,2,2])],1))
            inf.append((s[0],k,z,round(float(T.max()),1)));k=z+1
    return inf
