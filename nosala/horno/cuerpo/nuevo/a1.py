from ajusta import *
rng=np.random.default_rng(1);esc=.9
mano=W[:,[i for i,n in enumerate(NOM) if n.startswith(('finger','wrist'))]].sum(1);pie=W[:,[J['foot.L'],J['foot.R']]].sum(1)
pan=(E[:,1]>.60)&(E[:,1]<1.0)&(mano<.01)&(np.abs(E[:,0])<.3)
libre=(mano<.3)&~pan&~((E[:,1]>1.62)) # sin manos, sin pantalón, sin pelo
ids=rng.choice(np.where(libre)[0],2600,replace=False)
act=[i for i in range(21) if not NOM[i].startswith('wrist')];LAR=['clavicle','upperarm01','lowerarm01','upperleg01','lowerleg01'];col=[0,1,2,3,4,5]
kL=[[J[a+'.L'],J[a+'.R']] for a in LAR]+[[c] for c in col];gG=[[J['upperarm01.L'],J['upperarm01.R']],[J['lowerarm01.L'],J['lowerarm01.R']],[J['upperleg01.L'],J['upperleg01.R']],[J['lowerleg01.L'],J['lowerleg01.R']],[J['foot.L'],J['foot.R']],[0,1,2,3,J['clavicle.L'],J['clavicle.R']],[4,5],[6]]
R=np.zeros((NB,3))
# arranque: brazos rectos hacia donde van
def gira(a,b):
    a,b=a/np.linalg.norm(a),b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);return c/max(s,1e-9)*np.arctan2(s,a@b)
for l,s in(('L',1),('R',-1)):
    h,e,w=[J[x+'.'+l] for x in('upperarm01','lowerarm01','wrist')];du=np.array([.168*s,-.23,-.01]);df=np.array([.125*s,-.2,.06]);ru=gira(CC[e]-CC[h],du);R[h]=ru;f=Ro.from_rotvec(ru).as_matrix()@(CC[w]-CC[e]);rf=Ro.from_rotvec(gira(f,df)).as_matrix();U=Ro.from_rotvec(ru).as_matrix();R[e]=Ro.from_matrix(U.T@rf@U).as_rotvec()
def abre(x):
    r=np.zeros((NB,3));r[act]=x[:len(act)*3].reshape(-1,3);k=len(act)*3;t=x[k:k+3];k+=3;s=esc;k+=1;K=np.ones(NB);G=np.ones(NB)
    for g in kL:K[g]=np.exp(x[k]);k+=1
    for g in gG:G[g]=np.exp(x[k]);k+=1
    return r,K,G,t,s
nx=len(act)*3+4+len(kL)+len(gG);x=np.zeros(nx);x[:len(act)*3]=R[act].ravel();x[len(act)*3+3]=np.log(esc);R0=x[:len(act)*3].copy()
PR=np.full(len(act)*3,.012);PK=np.full(len(kL)+len(gG),.08)
for j in(4,5,6):PR[act.index(j)*3:act.index(j)*3+3]=.1
PK[len(LAR)+4:len(LAR)+6]=.6
t0=time.time()
for it in range(14):
    r,K,G,t,s=abre(x);SPs=SP*s;V,M,A,X=posa(E,W,r,K,G,t);VN=normales(V,TE);tr=cKDTree(np.c_[SPs,SN*.12]);d,i=tr.query(np.c_[V[ids],VN[ids]*.12]);lim=max(.02,.12*.75**it);ok=d<max(lim,np.quantile(d,.5));q=SP[i]/1.;n=SN[i];id_=ids[ok];q,n=q[ok],n[ok]
    Pi,Wi=E[id_],W[id_]
    def f(x):
        r,K,G,t,s=abre(x);v=posa(Pi,Wi,r,K,G,t)[0];e=v-q*s;c=(e*n).sum(1);a=len(act)*3
        return np.concatenate([c*3,(e*.6).ravel()[::2],(x[:a]-R0)*PR,x[a+4:]*PK])
    so=least_squares(f,x,loss='soft_l1',f_scale=.02,max_nfev=5);x=so.x;print(it,len(id_),'error medio mm',np.abs(((posa(Pi,Wi,*abre(x)[:4])[0]-q*esc)*n).sum(1)).mean()*1000,'escala',esc,round(time.time()-t0),flush=True)
r,K,G,t,s=abre(x);np.savez('aj1.npz',r=r,K=K,G=G,t=t,s=s);print('K',{NOM[g[0]]:round(K[g[0]],3) for g in kL});print('G',{NOM[g[0]]:round(G[g[0]],3) for g in gG});V,M,A,X=posa(E,W,r,K,G,t);print(np.degrees(np.linalg.norm(r[:21],axis=1)).round())
cS=np.tile([230,120,90.],(len(SP),1));cE=np.tile([90,160,240.],(len(V),1))
P2=np.r_[SP*s,V];N2=np.r_[SN,normales(V,TE)];c2=np.r_[cS,cE]
junta([foto(P2,N2,c2,az=a,alto=900) for a in(0,90,180)],'v1.jpg')
