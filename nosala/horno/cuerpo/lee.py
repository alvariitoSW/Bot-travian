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
    nf=int(t[i+2]);dt=float(t[i+5]);i+=6;nc=sum(map(len,can));M=np.array(t[i:i+nf*nc],float).reshape(-1,nc);return dict(nom=nom,pad=pad,off=np.array(off),can=can,M=M,dt=dt)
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
