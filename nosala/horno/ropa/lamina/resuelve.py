from ajusta import *
# puntos marcados a mano en el perfil (píxeles de la vista) y su pareja entre las 478 marcas
PM={33:(1201.5,317.5),64:(1252.5,396),98:(1262,409.5),2:(1283.5,415.5),1:(1319.3,393),61:(1233.5,460),0:(1284.2,444.5),13:(1271,457),17:(1277,474),168:(1278.6,299),159:(1238,306),145:(1236,326),70:(1193,295)}
# contorno de las orejas: perfil, frente (su derecha y su izquierda) y tres cuartos
OP={'p':[(1028,296),(1006,306),(996,333),(1003,360),(1014,380),(1027,397),(1045,411),(1060,418),(1074,412)],'f-':[(63,306),(55,330),(58,345),(63,362),(72,392),(80,408),(91,416)],'f+':[(386,304),(393,325),(391,345),(385,367),(377,388),(370,402),(355,416)],'t':[(521,300),(502,328),(505,350),(517,380),(531,401),(553,418)]}
iv={v:i for i,v in enumerate(range(N0))};ORE={}
for s_ in 'lr':
    D_=np.linalg.norm(tg('ears/'+s_+'-ear-wing-incr')[:N0],axis=1);ORE[s_]=np.where(D_>.02*D_.max())[0]
FE=[l for l in sorted(os.path.basename(x)[:-10] for x in glob.glob(TD+'ears/*.target.gz'))]
if not os.path.exists('formas_o.npy'):np.save('formas_o.npy',np.stack([tg('ears/'+f)[:N0] for f in FE]).astype(np.float32))
B2=np.concatenate([B,np.load('formas_o.npy')]);F2=FO+FE;_s=[i for i,f in enumerate(F2) if not f.startswith(('r-','asym'))];FT=[F2[i] for i in _s];BB=np.stack([B2[i]+(B2[F2.index('r-'+F2[i][2:])] if F2[i].startswith('l-') else 0) for i in _s]);nw=len(FT)
_d,ESP=cKDTree(M0[:N0]).query(M0[:N0]*[-1,1,1]);print('espejo',_d[CAB].max())
adj=sp.coo_matrix((np.ones(len(T)*6),(np.r_[T[:,0],T[:,1],T[:,1],T[:,2],T[:,2],T[:,0]],np.r_[T[:,1],T[:,0],T[:,2],T[:,1],T[:,0],T[:,2]])),(N0,N0)).tocsr();adj.data[:]=1
rg=np.where(CAB)[0];ix=-np.ones(N0,int);ix[rg]=np.arange(len(rg));A_=adj[rg][:,rg];dg=np.asarray(A_.sum(1)).ravel();LAP=sp.diags(np.ones(len(rg)))-sp.diags(1/np.maximum(dg,1))@A_
def filas(M,CA,Lr,PT,pes):# cada fila: (triángulo, bari, dirección 3D, residuo, peso)
    R=[]
    for k in 'ft':
        if k not in Lr:continue
        tt,b,ok=PT[k];X=np.einsum('nk,nkc->nc',b,M[T[tt]]);pr=CA[k].p(X);r=MK[k]-pr;J=CA[k].J(X);ii=np.arange(478);ok=ok&(ii<468)&(np.linalg.norm(r,axis=1)<40)
        w_=np.ones(478)*pes['m'];w_[list(range(0))]=1
        for e in(0,1):R.append((tt[ok],b[ok],J[ok][:,e],r[ok][:,e],w_[ok]))
    # perfil a mano: el mismo punto de la piel que marca la vista de frente
    tt,b,ok=PT['f'];I=[i for i in PM if ok[i]];X=np.einsum('nk,nkc->nc',b[I],M[T[tt[I]]]);J=CA['p'].J(X);r=np.array([PM[i] for i in I])-[896,0]-CA['p'].p(X)
    for e in(0,1):R.append((tt[I],b[I],J[:,e],r[:,e],np.full(len(I),pes['p'])))
    # siluetas
    for k in 'ftp':
        ps,ns,ts,bs=silu(M,CA,k);pl,nl=SI[k];tr=cKDTree(np.c_[ps,ns*pes['ng']]);d,j=tr.query(np.c_[pl,nl*pes['ng']]);X=np.einsum('nk,nkc->nc',bs[j],M[T[ts[j]]]);J=CA[k].J(X);r=((pl-ps[j])*nl).sum(1);ok=(np.abs(r)<pes['ds'])&((ns[j]*nl).sum(1)>.6)&(d<pes['ds']*2.);R.append((ts[j][ok],bs[j][ok],np.einsum('nd,ndc->nc',nl[ok],J[ok]),r[ok],np.full(ok.sum(),pes['s'])))
    for k in 'ftp':# cráneo
        ps,ns,ts,bs=silu(M,CA,k);pl,nl=CR[k];tr=cKDTree(np.c_[ps,ns*20]);d,j=tr.query(np.c_[pl,nl*20]);X=np.einsum('nk,nkc->nc',bs[j],M[T[ts[j]]]);J=CA[k].J(X);r=((pl-ps[j])*nl).sum(1);ok=((ns[j]*nl).sum(1)>.7)&(d<70);R.append((ts[j][ok],bs[j][ok],np.einsum('nd,ndc->nc',nl[ok],J[ok]),r[ok],np.full(ok.sum(),pes['c'])))
    return [np.concatenate(x) for x in zip(*R)]
def caja(K,g,x):# mínimos cuadrados con cada peso entre 0 y 1, por coordenadas
    x=x.copy();q=K@x-g;d=np.diag(K)
    for _ in range(160):
        for i in range(len(x)):
            n=min(.6,max(0.,x[i]-q[i]/d[i]));e=n-x[i]
            if e:q+=K[:,i]*e;x[i]=n
    return x
PRI={'f':[1,-1,0],'t':[33,-1,0],'p':[81,-1,0]}
def oreja(M,CA):# a dónde debe ir cada punto de las orejas: la malla de MakeHuman, llevada por una afinidad a la oreja de la lámina
    D=np.zeros((N0,3));c=CA['p'];ex,ey,ez=c.R;v=ORE['r'];X=M0[v]-M0[v].mean(0);O_=np.array(OP['p'],float)-[896,0];O_=np.stack([(O_[:,0]-c.cx)/c.e,(c.cy-O_[:,1])/c.e],1);q=np.stack([X@ex,X@ey],1);A=np.eye(2);t=O_.mean(0)*0+(O_.max(0)+O_.min(0))/2
    for _ in range(40):
        p=q@A.T+t;I=[];cm=(p.max(0)+p.min(0))/2
        for o in O_:u=nor(o-cm);I.append(np.argmax((p-cm)@u-.5*np.abs((p-cm)@np.array([-u[1],u[0]]))))
        G=np.c_[q[I],np.ones(len(I))];S=np.linalg.solve(G.T@G+np.diag([40,40,0.]),G.T@O_+np.array([[40,0],[0,40],[0,0.]]));A=S[:2].T;t=S[2]
    p=q@A.T+t;k=c.d/(c.d-(M[v]@ez).mean());p=p/k;h=X@ez*np.sqrt(abs(np.linalg.det(A)));Y=p[:,:1]*ex+p[:,1:]*ey+h[:,None]*ez;f=CA['f']
    for s_,xo in(('r',55),('l',393)):
        W=Y*[1 if s_=='r' else -1,1,1];pr=f.p(W)[:,0];dx=(xo-(pr.min() if s_=='r' else pr.max()))/f.e;W=W+[dx,0,0]
        if s_=='r':D[v]=W-M[v]
        else:D[ESP[v]]=W-M[ESP[v]]
    return D
def camaras(M,CA,Lr,PT,lib,D_=1400.):
    dat={}
    for k in 'ftp':
        if k=='p':tt,b,ok=PT['f'];I=np.array([i for i in PM if ok[i]]);Y=np.array([PM[i] for i in I])-[896,0];w=np.full(len(I),3.)
        else:tt,b,ok=PT[k];I=np.where(ok&(np.arange(478)<468))[0];Y=MK[k][I];w=np.ones(len(I))
        dat[k]=(np.einsum('nk,nkc->nc',b[I],M[T[tt[I]]]),Y,w)
    def cam(u,j,k):return Cam(np.r_[np.radians(PRI[k])+np.radians(u[1+6*j:4+6*j]*np.array([8 if k=='t' else 3,2.5,2.5])),2.06*(1+.0004*u[4+6*j]),[224,200,270]['ftp'.index(k)]+60*u[5+6*j],312+20*u[6+6*j],D_])
    def f(u):
        r=[u[0]*.1]
        for j,k in enumerate('ftp'):X,Y,w=dat[k];r+=[((cam(u,j,k).p(X)-Y)*w[:,None]).ravel(),u[1+6*j:5+6*j]*np.array([12 if k=='f' else 1.5 if k=='t' else 6,14,14,8])*lib]
        return np.concatenate([np.atleast_1d(x) for x in r])
    s_=least_squares(f,np.zeros(19),loss='soft_l1',f_scale=2.);return {k:cam(s_.x,j,k) for j,k in enumerate('ftp')}
SX=sp.kron(sp.coo_matrix((np.ones(len(rg)),(np.arange(len(rg)),np.maximum(ix[ESP[rg]],0))),(len(rg),len(rg))),sp.diags([-1.,1,1])).tocsr();ASI=sp.eye(len(rg)*3)-SX;ASI=(ASI.T@ASI).tocsr()
def resuelve(M,R,al,be,fijo,ga,Do,wo):# desplazamiento suave
    tt,b,J,r,w=R;n=len(rg);m=len(r);v=T[tt];o=(ix[v]>=0).all(1);tt,b,J,r,w,v=[x[o] for x in(tt,b,J,r,w,v)];m=len(r);row=np.repeat(np.arange(m),9);col=(ix[v][:,:,None]*3+np.arange(3)).reshape(-1);dat=(b[:,:,None]*J[:,None,:]).reshape(-1)*np.repeat(w,9);G=sp.csr_matrix((dat,(row,col)),(m,n*3));L3=sp.kron(LAP,sp.eye(3));K=G.T@G+al*(L3.T@L3)+sp.kron(sp.diags(be+fijo+wo),sp.eye(3))+ga*ASI;as_=ga*(ASI@(M-M0[:N0])[rg].ravel());return splu(K.tocsc()).solve(G.T@(w*r)+(Do*wo[:,None]).ravel()-as_).reshape(-1,3)
y=M0[rg,1];FIJ=np.where(y<-165,40.*np.clip((-165-y)/30,0,1)**2,0)# el cuello bajo casi no se mueve
OJV={'l':OL,'r':OR};ANI={};RO=12.6
for s_,O_ in OJV.items():
    v=M0[O_];c=(v.max(0)+v.min(0))/2;r=np.ptp(v,0)[:2].mean()/2;q=M0[:N0]-c;d_=np.linalg.norm(q,axis=1);ANI[s_]=np.where((d_<r+1.6)&(q[:,2]>4)&(np.abs(q[:,0])<19)&(np.abs(q[:,1])<11))[0]
_CF=[None]
def bola(M,s_):# centro de la bola de radio RO que toca el borde de los párpados
    V=M[ANI[s_]];c=np.median(V,0)-[0,0,RO-2.];f=lambda x:np.r_[(np.linalg.norm(V-x,axis=1)-RO-.5),(x[0]-c[0])*.3]
    x=least_squares(f,c,loss='soft_l1',f_scale=.6).x;k=_CF[0]
    if k is None:return x
    q=MK['f'][468 if s_=='r' else 473]+[0,-1.];o,d=k.rayos(q[None]);t=(x[2]+RO-o[0,2])/d[0,2];p=o[0]+d[0]*t;p=np.array([p[0],p[1],0]);g=lambda u:np.r_[(np.linalg.norm(V-[p[0],p[1],u[0]],axis=1)-RO-.4)];return np.array([p[0],p[1],least_squares(g,[x[2]],loss='soft_l1',f_scale=.5).x[0]])
def ojos(M):
    O=M0[N0:].copy()
    for s_,O_ in OJV.items():v=M0[O_];c0=(v.max(0)+v.min(0))/2;r0=np.ptp(v,0).max()/2;O[O_-N0]=(v-c0)*(RO/(r0-1.))*1.0+bola(M,s_)
    return O
import ajusta;ajusta.OJ_=lambda M:ojos(M)-M0[N0:]
if __name__=='__main__':
    CA={'f':Cam([0,0,0,2.12,224,312,1400]),'t':Cam([np.radians(38),0,0,2.12,240,312,1400]),'p':Cam([np.radians(87),0,0,2.12,270,312,1400])};w=np.zeros(nw);M=M0[:N0].copy();DE=np.zeros((N0,3));i0=int(sys.argv[1]) if len(sys.argv)>1 else 0;i1=int(sys.argv[2]) if len(sys.argv)>2 else 10
    if i0:zz=np.load('ajuste.npz');M,w,DE=zz['M'],zz['w'],zz['DE'];CA={k:Cam(zz['c'+k]) for k in 'ftp'}
    for it in range(i0,i1):
        im={k:rend(M,CA[k],k)[0] for k in 'ft'};Lr=detecta(im);PT=puntos(M,CA,Lr)
        CA=camaras(M,CA,Lr,PT,1.);
        R=filas(M,CA,Lr,PT,dict(m=1.,p=3.,s=.8,c=.35,ng=14.,ds=26. if it<3 else 14.));tt,b,J,r,wt=R;e0=np.sqrt((r**2).mean())
        if it<3:# pesos
            v=T[tt];G=np.einsum('nk,wnkc,nc->nw',b,BB[:,v],J)*wt[:,None];cur=G@w;la=38.;w=caja(G.T@G+la*la*np.eye(nw),G.T@(wt*r+cur),w);M=M0[:N0]+np.einsum('w,wnc->nc',w,BB)+DE
        else:
            d=np.zeros((N0,3));Do=oreja(M,CA);wo=np.zeros(N0);wo[ORE['l']]=wo[ORE['r']]=2.;d[rg]=resuelve(M,R,{3:300.,4:120.,5:50.,6:22.,7:12.,8:8.,9:6.}[it],.004,FIJ,{3:12.,4:9.,5:6.,6:4.,7:3.,8:2.5,9:2.}[it],Do[rg],wo[rg]);DE+=d;M=M+d
        print(it,'error px',flush=True,end=' ');print('',round(e0,2),{k:np.round(c.q*[57.3,57.3,57.3,1,1,1,1],2).tolist() for k,c in CA.items()},'pesos',(w>.05).sum())
        np.savez('ajuste.npz',M=M,w=w,DE=DE,**{'c'+k:c.q for k,c in CA.items()})
    print(sorted([(round(x,2),FT[i]) for i,x in enumerate(w) if x>.25],reverse=True)[:40])
