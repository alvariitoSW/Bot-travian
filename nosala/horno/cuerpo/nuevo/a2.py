from ajusta import *;import sys
l=sys.argv[1];sg=1 if l=='L' else -1;a=np.load('aj1.npz');R,K,G,t,s=a['r'].copy(),a['K'].copy(),a['G'].copy(),a['t'],float(a['s'])
w=J['wrist.'+l];e=J['lowerarm01.'+l];fi=[NOM.index(f'finger{d}-{k}.{l}') for d in range(1,6) for k in(1,2,3)];hu=[w]+fi
V0,M0,A0,X0=posa(E,W,R,K,G,t);SPs=SP*s
# la mano de la escultura: lo que queda más allá de la muñeca
eje=M0[e]@EJ[e];ds=(SPs-X0[w])@eje;sm=np.where((ds>-.05)&(np.linalg.norm(SPs-X0[w],axis=1)<.26)&(np.abs(SPs[:,0])>.3))[0];Q,QN=SPs[sm],SN[sm]
vm=np.where((W[:,hu].sum(1)>.5))[0];rng=np.random.default_rng(2)
# las yemas: los cinco puntos más lejos de la muñeca andando por la piel
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import dijkstra
u_,inv=np.unique(SP.round(6),axis=0,return_inverse=True);inv=inv.ravel();EA=np.unique(np.sort(np.r_[inv[ST[:,[0,1]]],inv[ST[:,[1,2]]],inv[ST[:,[2,0]]]],1),axis=0);en=np.zeros(len(u_),bool);en[inv[sm]]=True;EA=EA[en[EA].all(1)&(EA[:,0]!=EA[:,1])]
us=u_*s;Lg=np.linalg.norm(us[EA[:,0]]-us[EA[:,1]],axis=1);Gf=coo_matrix((np.r_[Lg,Lg],(np.r_[EA[:,0],EA[:,1]],np.r_[EA[:,1],EA[:,0]])),shape=(len(u_),)*2).tocsr()
ids_=np.where(en)[0];src=ids_[np.argmin(np.linalg.norm(us[ids_]-X0[w],axis=1))];dg=dijkstra(Gf,indices=src);dg[~np.isfinite(dg)]=-1;yem=[]
kt=cKDTree(us[ids_]);
for i in np.argsort(-dg):
    if len(yem)==5 or dg[i]<.06:break
    if (us[i]-X0[w])@eje<.05:continue
    c=ids_[kt.query_ball_point(us[i],.008)]
    if dg[c].max()>dg[i]+1e-6:continue
    # otra yema solo si por la piel está lejos
    if all(dijkstra(Gf,indices=i,limit=.05)[y]==np.inf for y in yem):yem.append(i)
YE=np.array([[.438,.789,.054],[.518,.74,.071],[.563,.743,.052],[.587,.765,.027],[.582,.799,.001]])*[sg,1,1]
# la yema de verdad más cercana: el sitio más lejos de la muñeca en 2,5 cm a la redonda
YE=np.array([us[max(ids_[kt.query_ball_point(y,.02)],key=lambda i:dg[i])] for y in YE]);print(l,'yemas',YE.round(3).tolist(),flush=True)
TI=[]
for d in range(5):
    k=fi[d*3+2];c=np.where(W[:,k]>.9)[0];TI.append(c[np.argmax((E[c]-CC[k])@EJ[k])])
def abre(x):
    r,k,g=R.copy(),K.copy(),G.copy();r[hu]=x[:48].reshape(-1,3);k[hu]=np.exp(x[48]);g[hu]=np.exp(x[48]);k[fi]*=np.repeat(np.exp(x[49:54]),3);g[fi]*=np.exp(x[54]);return r,k,g,t
fo=NB-len(FN)
def corre(x,ni,n,quieto,it0=0):
    x0=x.copy()
    for it in range(ni):
        ids=rng.choice(vm,min(n,len(vm)),replace=False);V=posa(E,W,*abre(x))[0];VN=normales(V,TE);pe=.02;tr=cKDTree(np.c_[Q,QN*pe]);d,i=tr.query(np.c_[V[ids],VN[ids]*pe]);q,nn=Q[i],QN[i]
        # y al revés: que cada punto de la escultura tenga a quién parecerse
        j=rng.choice(len(Q),min(n,len(Q)),replace=False);j=j[(Q[j]-X0[w])@eje>.03];tv=cKDTree(np.c_[V[vm],VN[vm]*pe]);d2,i2=tv.query(np.c_[Q[j],QN[j]*pe]);i2=vm[i2]
        P1,W1,P3,W3=E[ids],W[ids],E[i2],W[i2];P_=np.r_[P1,P3];W_=np.r_[W1,W3];q_=np.r_[q,Q[j]];n_=np.r_[nn,QN[j]]
        pr=np.full(48,.004);pr[:3]=0;pr[6:12]=.01
        for d_ in range(5):pr[3+d_*9+3:3+d_*9+9]=.012
        def f(x):
            v=posa(P_,W_,*abre(x))[0];er=v-q_;ti=posa(E[TI],W[TI],*abre(x))[0]-YE;return np.concatenate([(ti*(20 if quieto else 6)).ravel()*.3,(er*n_).sum(1)*2,(er*.7).ravel(),(x[:48])*pr*(3 if quieto else 1),x[48:]*.05])
        so=least_squares(f,x,loss='soft_l1',f_scale=.006 if not quieto else .05,max_nfev=8 if quieto else 4);x=so.x
    return x,np.r_[d,d2].mean()*1000
mej=None
for g in range(-120,121,40):
    x=np.zeros(55);loc=R[e]*0;ax=M0[e]@EJ[e];q=Ro.from_matrix(M0[e]).inv()*Ro.from_rotvec(ax*np.radians(g))*Ro.from_matrix(M0[e]);x[:3]=q.as_rotvec();x,er=corre(x,3,250,True)
    ti=np.linalg.norm(posa(E[TI],W[TI],*abre(x))[0]-YE,axis=1).max()*1000;er+=ti*.5+np.abs(x[:48]).sum()*.3;print(l,g,round(er,2),round(ti,1),flush=True)
    if mej is None or er<mej[1]:mej=(x,er,g)
x,er=corre(mej[0],12,700,False);r,k,g,_=abre(x);print(l,'final',mej[2],round(er,2),'escala',np.exp(x[48:]).round(3));np.savez(f'aj2{l}.npz',r=r[hu],k=k[hu],g=g[hu],hu=hu)
V=posa(E,W,r,k,g,t)[0];P2=np.r_[Q,V[vm]];N2=np.r_[QN,normales(V,TE)[vm]];c2=np.r_[np.tile([230,120,90.],(len(Q),1)),np.tile([90,160,240.],(len(vm),1))];c0=X0[w]+eje*.09
junta([foto(P2,N2,c2,az=z,el=v,alto=520,caja=[*c0,.13]) for z,v in((0,0),(90,0),(180,0),(270,0))],f'v2{l}.jpg')
