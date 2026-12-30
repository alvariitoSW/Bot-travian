# Quita triángulos sin mover ni un punto: los que quedan usan los mismos vértices, así que la malla ligera y la de la sombra son solo otro índice. Menor error primero (Garland y Heckbert).
import numpy as np,heapq
def aligera(P,T,meta,suelda=False,fijos=None):# suelda: junta los puntos que están en el mismo sitio aunque la hoja los separe (para la sombra)
    T=np.asarray(T);_,g,gi=np.unique(np.round(P*2e5).astype(np.int64),axis=0,return_index=True,return_inverse=True);gi=gi.ravel();T0=T.copy()
    if suelda:T=g[gi[T]];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    n=len(P);cu=np.bincount(gi[np.unique(T)],minlength=len(g));fij=np.zeros(n,bool) if fijos is None else fijos.copy()
    if not suelda:fij|=cu[gi]>1
    N=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ar=np.linalg.norm(N,axis=1,keepdims=True);N=N/np.maximum(ar,1e-12);pl=np.c_[N,-(N*P[T[:,0]]).sum(1)];Qt=pl[:,:,None]*pl[:,None]*ar[:,:,None];Q=np.zeros((n,4,4));[np.add.at(Q,T[:,k],Qt) for k in range(3)]
    E=np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);Eu,c=np.unique(E,axis=0,return_counts=True);bo=np.zeros(n,bool);bo[Eu[c==1].ravel()]=True;fij|=bo if not suelda else False
    if suelda:
        for a,b in Eu[c==1]:# el borde pesa: que no se encoja
            d=P[b]-P[a];
            for v in(a,b):u=np.eye(3)*.02*np.linalg.norm(d);Q[v][:3,:3]+=u;Q[v][:3,3]-=u@P[v];Q[v][3,:3]-=u@P[v];Q[v][3,3]+=P[v]@u@P[v]
    F=[list(map(int,t)) for t in T];viva=[True]*len(F);V=[set() for _ in range(n)]
    for i,t in enumerate(F):
        for v in t:V[v].add(i)
    ve=[0]*n;H=[];h1=lambda v:np.append(P[v],1.)
    def cuesta(a,b):q=Q[a]+Q[b];x=h1(b);return float(x@q@x)+1e-9*float(((P[a]-P[b])**2).sum())
    def mete(a,b):
        for x,y in((a,b),(b,a)):
            if not fij[x]:heapq.heappush(H,(cuesta(x,y),x,y,ve[x],ve[y]))# x desaparece en y
    for a,b in Eu:mete(int(a),int(b))
    k=len(F)
    while k>meta and H:
        c,a,b,va,vb=heapq.heappop(H)
        if va!=ve[a] or vb!=ve[b] or not V[a] or not V[b]:continue
        co=V[a]&V[b];
        if len(co)>2 or not co:continue
        na={v for i in V[a] for v in F[i]};nb={v for i in V[b] for v in F[i]}
        if len((na&nb)-{a,b})>len(co):continue
        mal=False
        for i in V[a]-co:
            p=[P[v] for v in F[i]];q=[P[b] if v==a else P[v] for v in F[i]];n0=np.cross(p[1]-p[0],p[2]-p[0]);n1=np.cross(q[1]-q[0],q[2]-q[0])
            if n0@n1<.25*np.linalg.norm(n0)*np.linalg.norm(n1) or np.linalg.norm(n1)<1e-12:mal=True;break
        if mal:continue
        for i in list(co):
            viva[i]=False;k-=1
            for v in F[i]:V[v].discard(i)
        for i in list(V[a]):F[i]=[b if v==a else v for v in F[i]];V[b].add(i)
        V[a].clear();Q[b]+=Q[a];ve[a]+=1;ve[b]+=1
        for v in {v for i in V[b] for v in F[i]}-{b}:mete(b,v)
    return np.array([f for f,o in zip(F,viva) if o])
