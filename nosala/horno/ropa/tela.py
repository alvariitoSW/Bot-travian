# La túnica de lana, cortada sobre el cuerpo nuevo: camisa con mangas de una pieza, falda con tablas, cinturón y ribete del cuello. Lee cuerpo.pkl; escribe ropa.pkl (nombre, P, N, W, T, tono, color, uv en metros) y escote.npz.
from ropa import *
import pickle
from scipy.ndimage import gaussian_filter1d as gf, gaussian_filter as g2
C=pickle.load(open('cuerpo.pkl','rb'));PB,F,UV,WS,hn=C['P'],C['F'],C['UV'],C['WS'],C['hn'];mj=np.array(json.load(open(D+'mov.json'))['juntas']);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
WS=np.maximum(WS,0);WS/=WS.sum(1,keepdims=True);TB=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])]);UB=np.array([[u[i] for i in k] for u in UV for k in((0,1,2),(0,2,3))])*4096/2150
NB=normales(PB,TB);cx=(mj[8]+mj[12])[0]/2;CIN=1.055
def bra(X):# cuánto se va por el brazo (0 hombro, 1 codo) y de qué lado
    r=np.full(len(X),-1.)
    for s,(a,b) in((1,(8,9)),(-1,(12,13))):
        u=mj[b]-mj[a];L=np.linalg.norm(u);u/=L;d=X-mj[a];h=d@u;rad=np.linalg.norm(d-np.outer(h,u),axis=1);k=((X[:,0]-cx)*s>.10)&(rad<.12)&(h>-.05);r=np.where(k,h/L,r)
    return r
br=np.maximum(bra(PB),WS[:,[i for i,h in enumerate(hu) if h.startswith(('lowerarm','wrist'))]].sum(1)*2);cab=WS[:,[i for i,h in enumerate(hu) if h.startswith(('head','neck'))]].sum(1)
k=(PB[TB][:,:,1].min(1)>CIN-.05)&(br[TB].max(1)<.86)&(PB[TB][:,:,1].max(1)<1.50)&(PB[TB].mean(1)[:,1]<1.485);ot=np.array([W0_ for W0_ in [WS[:,[i for i,h in enumerate(hu) if h.startswith(('upperleg','lowerleg','foot'))]].sum(1)]])[0];k&=(ot[TB].max(1)<.5)
t=TB[k];uvt=UB[k];u_,i=np.unique(t,return_inverse=True);t=i.reshape(-1,3);n0=len(u_);l=cc(sp.coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),(n0,n0)),False)[1];g=np.argmax(np.bincount(l));k=l[t[:,0]]==g;t=t[k];uvt=uvt[k];v_,i=np.unique(t,return_inverse=True);t=i.reshape(-1,3);u_=u_[v_];Q=PB[u_].copy();W_=WS[u_].copy();print('tela de partida',len(Q),len(t))
def parte(P,W,t,uv):
    E=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,i=np.unique(E,axis=0,return_inverse=True);a,b,c=i.ravel().reshape(3,-1)+len(P);A,B,C_=uv[:,0],uv[:,1],uv[:,2];ab,bc,ca=(A+B)/2,(B+C_)/2,(C_+A)/2;s=lambda *q:np.stack(q,1)
    return np.vstack([P,P[u].mean(1)]),np.vstack([W,W[u].mean(1)]),np.vstack([np.c_[t[:,0],a,c],np.c_[t[:,1],b,a],np.c_[t[:,2],c,b],np.c_[a,b,c]]),np.vstack([s(A,ab,ca),s(B,bc,ab),s(C_,ca,bc),s(ab,bc,ca)])
Q,W_,t,uvt=parte(Q,W_,t,uvt);n=len(Q);A=adj(t,n);b=borde(t,n)
# --- aire entre la tela y la piel: se separa, se alisa (la lana no marca músculos) y se vuelve a separar donde toque ---
kb=cKDTree(PB);t_b=bra(Q);aire=.0085+.010*ss(.10,.62,t_b)*(t_b>-.5)+.006*ss(1.30,1.12,Q[:,1])
def fuera(X,m,it=1):
    d,j=kb.query(X,4);w=1/(d+2e-3)**2;w/=w.sum(1,keepdims=True);p=(PB[j]*w[...,None]).sum(1);nn=nor((NB[j]*w[...,None]).sum(1));h=((X-p)*nn).sum(1);return X+nn*np.maximum(m-h,0)[:,None]
Q=Q+normales(Q,t)*aire[:,None]
for _ in range(5):Q=alisa(Q,A,7,fijo=b,k=.55);Q=fuera(Q,aire*.8)
W_=alisa(W_,A,5)
# --- cortes limpios: cuello, bocamangas y cintura ---
def corta(Q,niv,t,uvt):
    E_=np.unique(np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);x=niv[E_[:,0]]*niv[E_[:,1]]<0;E_=E_[x];tt=niv[E_[:,0]]/(niv[E_[:,0]]-niv[E_[:,1]]);Q0=Q.copy();Q=Q.copy();ya={}
    for (a,b_),v in sorted(zip(E_.tolist(),tt),key=lambda z:min(z[1],1-z[1])):
        k_=a if v<.5 else b_
        if k_ not in ya:ya[k_]=1;Q[k_]=Q0[a]*(1-v)+Q0[b_]*v;niv[k_]=0
    f=niv[t].mean(1)>0;return Q,t[f],uvt[f],np.array(sorted(ya))
CE=np.array([cx+.004,1.476,-.022]);RE=[.106,.158,.092,.128]# boca del cuello: más honda por delante, con un pico
niv=lambda V:np.linalg.norm((V-CE)/np.stack([RE[0]*(1-.30*np.clip((CE[1]-.05-V[:,1])/.10,0,1)*(V[:,2]>CE[2])),np.where(V[:,2]>CE[2],RE[1],RE[2]),np.full(len(V),RE[3])],1),axis=1)-1 if False else np.sqrt(((V[:,0]-CE[0])/(RE[0]*(1-.35*np.clip((CE[1]-.045-V[:,1])/.10,0,1)*(V[:,2]>CE[2]))))**2+((V[:,2]-CE[2])/np.where(V[:,2]>CE[2],RE[1],RE[2]))**2+((V[:,1]-CE[1])/RE[3])**2)-1
np.savez('escote.npz',c=CE,r=RE);Q,t,uvt,bc=corta(Q,niv(Q),t,uvt)
rng=np.random.default_rng(7);t_b=bra(Q);bm=[]
for s in(1,-1):
    a,b_=(8,9) if s>0 else (12,13);u=nor(mj[b_]-mj[a]);e1=nor(np.array([0,0,1.])-u*u[2]);e2=np.cross(u,e1);q=Q-mj[a];an=np.arctan2(q@e2,q@e1);co=.66 if s>0 else .60;f=co+.035*np.sin(2*an+s)+.02*np.sin(5*an)+(.17*np.exp(-(((an-1.9+np.pi)%(2*np.pi)-np.pi)/.16)**2) if s>0 else .0)*-1;z=np.where(((Q[:,0]-cx)*s>.10),f-t_b,1.);Q,t,uvt,x=corta(Q,z,t,uvt);bm.append(x);t_b=bra(Q)
Q,t,uvt,ba=corta(Q,Q[:,1]-CIN,t,uvt)
A=adj(t,len(Q));use=np.unique(t);b=np.zeros(len(Q),bool);b[borde(t,len(Q))]=True;t_b=bra(Q)
# --- pliegues ---
cz=(Q[ba][:,2].max()+Q[ba][:,2].min())/2;ang=lambda P:np.arctan2(P[:,2]-cz,P[:,0]-cx)
def pl(a,s=0):f=a+.10*np.sin(2*a+1.3)+.055*np.sin(5*a+.4)+.03*np.sin(9*a+2.);v=np.sin(17*f+s);w=np.sin(29*f+1.1+s*1.7);return .62*(1-np.abs(v))**1.3*-1+.30*w*.6+.25
yy=Q[:,1];th=ang(Q);ma=np.clip((t_b+.02)/.10,0,1)*(t_b>-.5);am=.0095*(1-.80*ss(1.12,1.36,yy))*(1-ma);bol=.026*np.exp(-((yy-1.103)/.032)**2)*(1-ma);hom=.0048*ss(1.16,1.33,yy)*np.sin(34*np.arctan2(Q[:,0]-cx,1.62-yy)+1.5*np.sin(27*yy))*(1-ma*.3)*ss(.02,.12,niv(Q))
# en la manga, pliegues que caen del hombro y se abren hacia la boca
rad=np.zeros(len(Q))
for s,(a,b_) in((1,(8,9)),(-1,(12,13))):
    u=nor(mj[b_]-mj[a]);e1=nor(np.array([0,0,1.])-u*u[2]);e2=np.cross(u,e1);q=Q-mj[a];an=np.arctan2(q@e2,q@e1);m=((Q[:,0]-cx)*s>.10)&(t_b>-.5);rad+=np.where(m,(.0045*np.sin(9*an+1.2*np.sin(2*an)+3*t_b)+.0030*np.sin(17*an+t_b*4))*ss(.05,.45,t_b)+.006*ss(.30,.62,t_b),0)
d1=pl(th)*am+bol*(1+.5*pl(th))+hom+rad;fb=np.zeros(len(Q));fb[ba]=1;fb[bc]=1;d1*=(1-fb);N1=normales(Q,t);Q=Q+N1*d1[:,None];Q[:,1]-=np.where(fb>0,0,.020*np.exp(-((yy-1.092)/.022)**2)*(1+.5*pl(th))*(1-ma));Q=np.where((fb>0)[:,None],Q,fuera(Q,.0045));c1=.80+np.clip(d1/.012,-.35,.35)*.45
# --- falda: de la cintura nueva al bajo roto; por fuera de caderas y muslos ---
nT=96;Th=np.arange(nT)*2*np.pi/nT-np.pi
def envuelve(Pp,ys,dy,q=1.):
    a=ang(Pp);r=np.hypot(Pp[:,0]-cx,Pp[:,2]-cz);R=np.full((len(ys),nT),np.nan)
    for i,yv in enumerate(ys):
        s=np.abs(Pp[:,1]-yv)<dy
        for j in range(nT):
            h=np.abs((a[s]-Th[j]+np.pi)%(2*np.pi)-np.pi)<.12
            if h.any():R[i,j]=np.quantile(r[s][h],q)
        x=R[i];ok=~np.isnan(x)
        if ok.sum()>3:R[i]=np.interp(np.arange(-nT,2*nT),np.where(np.tile(ok,3))[0]-nT,np.tile(x,3)[np.tile(ok,3)])[nT:2*nT]
    return R
ys=np.linspace(1.062,.664,16);cint=gf(envuelve(Q[ba],[CIN],.02,.5)[0],3,mode='wrap');cu_=PB[(np.abs(PB[:,1]-.85)<.32)&(np.abs(PB[:,0]-cx)<.30)&(WS[:,[i for i,h in enumerate(hu) if h.startswith(('wrist','lowerarm','upperarm'))]].sum(1)<.1)];R=envuelve(cu_,ys,.022,1.);R=np.maximum.accumulate(g2(R,(1.0,2.5),mode=('nearest','wrap')),0)
u=(1.062-ys)/(1.062-.664);f=np.array([pl(Th,.5*v) for v in u]);Rr=np.maximum(cint*(1+.10*ss(0,.25,u))[:,None],R+.012+(.052*u**1.2)[:,None]);Rr=g2(Rr,(1.3,2.5),mode=('nearest','wrap'));Rr[0]=cint;Rr=Rr+f*(.004+.023*u**.8)[:,None]
S=np.stack([cx+Rr*np.cos(Th),np.repeat(ys[:,None],nT,1)+(u**3)[:,None]*(.010*np.sin(3*Th+.6)+.012*np.sin(2*Th-1.)+.005*f*2+.0015*np.sin(31*Th)+.062*np.exp(-(((Th-.95+np.pi)%(2*np.pi)-np.pi)/.10)**2)+.040*np.exp(-(((Th+2.3+np.pi)%(2*np.pi)-np.pi)/.07)**2)),cz+Rr*np.sin(Th)],2).reshape(-1,3)
def malla_t(nf,nt,o=0):
    i,j=np.meshgrid(np.arange(nf-1),np.arange(nt),indexing='ij');a=i*nt+j;b_=i*nt+(j+1)%nt;c=a+nt;d=b_+nt;return np.vstack([np.stack([a,b_,c],-1).reshape(-1,3),np.stack([b_,d,c],-1).reshape(-1,3)])+o
def pesos(X,Ps,Wss,K=24,s=.03):
    d,i=cKDTree(Ps).query(X,K);w_=np.exp(-(d/s)**2/2)+1e-6;v=np.einsum('nk,nkh->nh',w_,Wss[i]);return v/v.sum(1,keepdims=True)
fal=np.unique(I[tela&(y<1.12)]);S=np.vstack([S,S[-nT:]+np.c_[-np.cos(Th)*.008,np.full(nT,.005),-np.sin(Th)*.008]]);ts=malla_t(len(ys)+1,nT);Wsf=pesos(S,P[fal],W[fal],40,.045);As=adj(ts,len(S));Wsf=alisa(Wsf,As,6)
# la falda va con el muslo que tiene debajo: si no, al correr la pierna la atraviesa. En el centro se reparte entre los dos; hacia la cintura manda la cadera
sig=ss(1.0,.79,S[:,1])*np.where(S[:,2]>0,.90,.76);izq=ss(-.135,.135,S[:,0]);Wa=np.zeros_like(Wsf);pel=[hu.index(h) for h in hu if h.startswith('pelvis') or h=='root' or h=='spine05'];base=Wsf.copy();base[:,[i for i,h in enumerate(hu) if h.startswith(('upperleg','lowerleg','foot'))]]=0;base/=np.maximum(base.sum(1,keepdims=True),1e-6)
for l_,q_ in(('L',izq),('R',1-izq)):
    u1=ss(.98,.72,S[:,1]);Wa[:,hu.index('upperleg01.'+l_)]+=q_*(1-u1);Wa[:,hu.index('upperleg02.'+l_)]+=q_*u1
Wsf=alisa(base*(1-sig)[:,None]+Wa*sig[:,None],As,3)
kw=ss(1.03,1.062,S[:,1])[:,None];Wsf=Wsf*(1-kw)+pesos(S,Q[ba],W_[ba],12,.03)*kw# arriba, pegada a la camisa
cs=(.80+.5*np.clip(f*(.2+.8*u[:,None]),-.4,.3))*(1-.10*np.exp(-((u[:,None]-.93)/.02)**2));cs=np.r_[cs.ravel(),cs[-1]*.6];uvS=np.stack([np.tile(Th*.19,len(ys)+1),np.repeat(np.r_[ys,ys[-1]+.005],nT)],1)
# --- cinturón y ribete ---
def cordon(C,w_,rx,ry,nv=8):
    n=len(C);T_=np.roll(C,-1,0)-np.roll(C,1,0);T_/=np.linalg.norm(T_,axis=1,keepdims=True);o=C-C.mean(0);o-=(o*T_).sum(1,keepdims=True)*T_;o/=np.linalg.norm(o,axis=1,keepdims=True);b_=np.cross(T_,o);a=np.arange(nv)*2*np.pi/nv;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    X=np.concatenate([C+o*np.cos(x)*rx+b_*np.sin(x)*ry for x in a]);t_=malla_t(nv+1,n)%(nv*n);return X,np.tile(w_,(nv,1)),t_,np.stack([np.tile(L,nv),np.repeat(np.sin(a)*ry,n)],1)
# el borde del cuello, ordenado alrededor
qc=Q[bc];cc_=qc.mean(0);tc=np.arange(64)*2*np.pi/64-np.pi;aE=np.arctan2(qc[:,2]-cc_[2],qc[:,0]-cc_[0]);da=np.abs((aE[None]-tc[:,None]+np.pi)%(2*np.pi)-np.pi);w_=np.exp(-(da/.075)**2/2);w_/=w_.sum(1,keepdims=True);rE=np.hypot(qc[:,0]-cc_[0],qc[:,2]-cc_[2]);e_=w_@rE+.0015;Cc=np.stack([cc_[0]+e_*np.cos(tc),w_@qc[:,1]+.0015,cc_[2]+e_*np.sin(tc)],1);CU=cordon(Cc,pesos(Cc,Q[bc],W_[bc],6,.015),.0042,.0065)
rb=cint+.005;Cb=np.stack([cx+rb*np.cos(Th),np.full(nT,1.062)+.003*np.sin(Th*2),cz+rb*np.sin(Th)],1)[::2];CI=cordon(Cb,pesos(Cb,Q[ba],W_[ba],12,.03),.0065,.015)
# bocamangas: un dobladillo hacia dentro para que se vea grosor
Z=[]
def saca_(n,X,W2,t2,c,co,uv,nn=None):
    NN=normales(X,t2) if nn is None else nn;ce=np.array([cx,0,cz]) if n=='falda' else X.mean(0);e_=(X-ce)*([1,0,1] if n=='falda' else 1)
    if n!='camisa' and (e_*NN).sum()<0:t2=t2[:,::-1];NN=-NN
    Z.append((n,X,NN,W2,t2,c,co,uv));print(n,len(X),len(t2))
NQ=normales(Q,t);kk={};ix=[];uu=[];T2=[]
for f_,uvf in zip(t,uvt):
    q=[]
    for v,x in zip(f_,uvf):
        kx=(int(v),round(float(x[0]),4),round(float(x[1]),4))
        if kx not in kk:kk[kx]=len(ix);ix.append(v);uu.append(x)
        q.append(kk[kx])
    T2.append(q)
ix=np.array(ix);saca_('camisa',Q[ix],W_[ix],np.array(T2),c1[ix],'lana',np.array(uu),NQ[ix])
saca_('falda',S,Wsf,ts,cs,'lana',uvS);saca_('ribete',CU[0],CU[1],CU[2],np.full(len(CU[0]),.9),'lana',CU[3]);saca_('cinto',CI[0],CI[1],CI[2],np.full(len(CI[0]),.9),'cinto',CI[3])
pickle.dump(Z,open('ropa.pkl','wb'));pal=dict(piel=[.75,.55,.42],lana=[.60,.17,.12],cinto=[.33,.20,.11])
kp=(niv(PB[TB].mean(1))<.25)|(PB[TB].mean(1)[:,1]>1.47)|(br[TB].min(1)>.40)|(PB[TB].mean(1)[:,1]<.86)
z=[(PB,NB,TB[kp],np.tile(pal['piel'],(len(PB),1)))]+[(X,N_,t_,np.outer(c,pal[co])) for n,X,N_,w,t_,c,co,uv in Z];guarda([dib(z,gi=a) for a in(.4,1.7,3.5)],'tun3.jpg')
