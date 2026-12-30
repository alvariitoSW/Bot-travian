# campo.py: la cabeza de MakeHuman llevada a la persona de la lámina con un campo suave del espacio (gaussianas de cuatro tamaños, casi simétrico): lo de dentro (párpado, nariz, boca) sigue a lo de fuera. Escribe ajuste.npz
import sys
from resuelve import *
import resuelve
B0=M0[:N0].copy()
def centros(P,s):# puntos repartidos cada s mm
    P=P[np.random.default_rng(1).permutation(len(P))];tr=cKDTree(P);v=np.ones(len(P),bool)
    for i in range(len(P)):
        if v[i]:v[tr.query_ball_point(P[i],s)]=False;v[i]=True
    return P[v]
PE=B0[CAB];PE=PE[PE[:,0]>-4];fr_=PE[(PE[:,2]>-25)&(PE[:,1]>-112)&(PE[:,1]<75)&(np.abs(PE[:,0])<62)]
ESC_=[(60.,12.),(30.,6.),(15.,2.6),(8.,1.1)];CEN=[centros(PE,45.),centros(PE,24.),centros(np.vstack([fr_,PE[(np.abs(PE[:,0])>55)&(np.abs(PE[:,1]+15)<45)]]),12.),centros(fr_,6.8)]
print('centros',[len(c) for c in CEN]);AS=.15
def bases(X):# valores de cada gaussiana en X, por su prior: parte simétrica (par) y parte suelta
    S,U=[],[]
    for(s,a),C in zip(ESC_,CEN):
        g=lambda Y:np.exp(-((X[:,None]-Y[None])**2).sum(2)/(2*s*s))*a
        S.append((g(C),g(C*[-1,1,1])))
        if s>9:U.append(g(np.vstack([C,C*[-1,1,1]]))*AS)
    return np.hstack([x for x,_ in S]),np.hstack([y for _,y in S]),np.hstack(U)
def diseño(X,J):# filas: residuo = J·d(X)
    A,Bm,U=bases(X);sg=np.array([-1.,1,1]);return np.hstack([(A[:,:,None]*J[:,None]+Bm[:,:,None]*(J*sg)[:,None]).reshape(len(X),-1),(U[:,:,None]*J[:,None]).reshape(len(X),-1)])
def aplica(X,w):
    A,Bm,U=bases(X);n=A.shape[1];a=w[:n*3].reshape(n,3);b=w[n*3:].reshape(-1,3);return A@a+Bm@(a*[-1,1,1])+U@b
FUERA=None
def marcas0():# qué punto de la piel es cada marca: se mira una vez, en la malla de partida, que es una cara limpia
    CA={'f':Cam([0,0,0,2.06,224,308,1400]),'t':Cam([np.radians(31),0,0,2.06,275,308,1400]),'p':Cam([np.radians(80),0,0,2.06,310,308,1400])};im={k:rend(B0,CA[k],k,2)[0] for k in 'ft'}
    import ajusta
    for k,i in im.items():Image.fromarray(i).resize((672,900)).save(f'_r{k}.png')
    L=detecta({k:np.asarray(Image.open(f'_r{k}.png')) for k in 'ft'});return CA,L,puntos(B0,CA,L)
if __name__=='__main__':
    CA,Lr,PT=marcas0();M=B0.copy();w=None
    if len(sys.argv)>2:_z=np.load(sys.argv[2]);M=_z['M'];CA={k:Cam(_z['c'+k]) for k in 'ftp'}
    # del lado derecho de la cara (el que enseñan las otras dos vistas), cada marca queda atada al mismo punto en todas
    for k in 'ft':print(k,'marcas buenas',PT[k][2][:468].sum())
    PRI.update(p=[81,-1,0])
    for it in range(int(sys.argv[1]) if len(sys.argv)>1 else 7):
        CA=camaras(M,CA,Lr,PT,1.);q=CA['p'].q
        if q[0]<np.radians(80):
            PRI['p'][0]=82;q=q.copy();q[0]=np.radians(81);CA['p']=Cam(q)
        R=[]
        for k in 'ft':
            tt,b,ok=PT[k];ok=ok&(np.arange(478)<468);X=np.einsum('nk,nkc->nc',b,M[T[tt]]);r=MK[k]-CA[k].p(X);J=CA[k].J(X);s=1.2+.0*r[:,0]
            for e in(0,1):R.append((tt[ok],b[ok],J[ok][:,e],r[ok][:,e],1/(s[ok]*np.sqrt(1+(np.abs(r[ok][:,e])/9)**2))*.7))
        tt,b,ok=PT['f'];I=[i for i in PM if ok[i]];X=np.einsum('nk,nkc->nc',b[I],M[T[tt[I]]]);J=CA['p'].J(X);r=np.array([PM[i] for i in I])-[896,0]-CA['p'].p(X)
        for e in(0,1):R.append((tt[I],b[I],J[:,e],r[:,e],np.full(len(I),1/1.3)))
        for k in 'ftp':
            for(pl,nl),sg,ng,dm in((SI[k],.55 if k=='p' else .9,16.,22. if it<3 else 9.),(CR[k],4.,20.,80.)):
                pl,nl=pl[::3],nl[::3];ps,ns,ts,bs=silu(M,CA,k);tr=cKDTree(np.c_[ps,ns*ng]);d,j=tr.query(np.c_[pl,nl*ng]);X=np.einsum('nk,nkc->nc',bs[j],M[T[ts[j]]]);J=CA[k].J(X);r=((pl-ps[j])*nl).sum(1);ok=((ns[j]*nl).sum(1)>.6)&(d<dm*1.8);R.append((ts[j][ok],bs[j][ok],np.einsum('nd,ndc->nc',nl[ok],J[ok]),r[ok],(.95/sg*(1+1.8*((k=='p')&(pl[:,1]<316)&(pl[:,0]>250)&(sg<1))))[ok]))
        Do=oreja(M,CA);v=np.r_[ORE['l'],ORE['r']];v=v[::4];fz=np.array([np.where((T==x).any(1))[0][0] for x in v])
        for e in range(3):R.append((fz,(T[fz]==v[:,None]).astype(float),np.tile(np.eye(3)[e]*2.,(len(v),1)),Do[v,e]*2.,np.full(len(v),.6)))
        an=np.where(CAB&(B0[:,1]<-178))[0][::3];fz=np.array([np.where((T==x).any(1))[0][0] for x in an])
        for e in range(3):R.append((fz,(T[fz]==an[:,None]).astype(float),np.tile(np.eye(3)[e],(len(an),1)),(B0-M)[an,e],np.full(len(an),.5)))
        fr=[i for i in(10,109,338,67,297,103,332,54,284,21,251) if PT['t'][2][i]];tt,b,ok=PT['t']
        for x in R[2:4]:pass
        tt,b,J,r,wt=[np.concatenate(x) for x in zip(*R)];X0=np.einsum('nk,nkc->nc',b,B0[T[tt]]);dc=np.einsum('nk,nkc->nc',b,(M-B0)[T[tt]]);y=r+(J*dc).sum(1);G=diseño(X0,J)*wt[:,None];K=G.T@G;K[np.diag_indices(len(K))]+=1.;w=np.linalg.solve(K,G.T@(wt*y));M=B0.copy();M[CAB]+=aplica(B0[CAB],w)*np.clip((B0[CAB,1:2]+200)/25,0,1)
        e_=[np.sqrt((x[3]**2).mean()).round(2) for x in R];print(it,'px: marcas f',e_[0:2],'t',e_[2:4],'perfil',e_[4:6],'siluetas/cráneo',e_[6:12],'oreja',e_[12:15],{k:np.round(c.q[:3]*57.3,1).tolist() for k,c in CA.items()},flush=True)
        np.savez('ajuste.npz',M=M,**{'c'+k:c.q for k,c in CA.items()})
    d=(M-B0)[rg];W_=(np.clip((B0[rg,1]-70)/14,0,1)+np.clip((-62-B0[rg,2])/14,0,1)*np.clip((B0[rg,1]+78)/20,0,1)).clip(0,1);W_[ix[np.r_[ORE['l'],ORE['r']]]]=0
    for _ in range(60):d=d+W_[:,None]*.6*(sp.diags(1/np.maximum(dg,1))@A_@d-d)# el cráneo, sin arrugas
    M[rg]=B0[rg]+d
    np.savez('ajuste.npz',M=M,**{'c'+k:c.q for k,c in CA.items()})
    import resuelve as RS;RS._CF[0]=CA['f'];np.savez('rostro.npz',i=rg.astype(np.uint16),M=M[rg].astype(np.float32),ol=bola(M,'l'),**{'or':bola(M,'r')},ro=RO);print('ojos',bola(M,'l').round(1),bola(M,'r').round(1))
