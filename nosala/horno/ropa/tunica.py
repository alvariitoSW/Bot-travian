from ropa import *
from scipy.ndimage import gaussian_filter1d as gf, gaussian_filter as g2
rng=np.random.default_rng(7);CIN=1.055;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- torso: el mayor trozo soldado, alisado y metido hacia dentro, y partido una vez para que quepan los pliegues ----
m=tela&(cen[:,1]>CIN-.012);l=trozos(m);k=np.bincount(l);id_=np.where(m)[0];m=np.zeros(len(I),bool);m[id_[l==k.argmax()]]=True;print('trozos',np.sort(k)[::-1][:8])
P1,W1,t1,u1=saca(m);n1=len(P1);A=adj(t1,n1);b1=borde(t1,n1);
def lazos(t,n,minimo=16,P_=None):
    E=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,c=np.unique(E,axis=0,return_counts=True);e=u[c==1];_,l=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False);k=np.bincount(l);[print('  lazo',k[i],np.ptp(P_[l==i],0).round(3),P_[l==i].mean(0).round(3)) for i in range(len(k)) if k[i]>5 and P_ is not None];b=np.zeros(n,bool);b[e.ravel()]=True;return b&(k[l]>=minimo)
b1=lazos(t1,n1,P_=P1);man=b1&(P1[:,1]>1.10)&(np.abs(P1[:,0])>.17);cue=b1&(P1[:,1]>1.38)&~man;aba=b1&(P1[:,1]<1.08)

nk=P[np.unique(I[(cla==0)&(np.abs(y-1.472)<.014)&(np.hypot(cen[:,0]-.0157,cen[:,2]+.05)<.10)])];c0=np.array([(nk[:,0].max()+nk[:,0].min())/2,(nk[:,2].max()+nk[:,2].min())/2]);print('cuello a 1.47',len(nk),c0,np.ptp(nk,0))
an=np.arctan2(nk[:,2]-c0[1],nk[:,0]-c0[0]);rn=np.hypot(nk[:,0]-c0[0],nk[:,2]-c0[1]);q=P1[cue];aq=np.arctan2(q[:,2]-c0[1],q[:,0]-c0[0]);w_=np.exp(-(np.abs((an[None]-aq[:,None]+np.pi)%(2*np.pi)-np.pi)/.25)**2/2);rq=(w_@rn)/w_.sum(1)+.003;P1[cue]=np.c_[c0[0]+rq*np.cos(aq),np.full(len(q),1.474),c0[1]+rq*np.sin(aq)]
Q=alisa(P1,A,45,fijo=man|aba|cue);Wm=alisa(W1,A,12)
def parte(P,W,t):
    E=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,i=np.unique(E,axis=0,return_inverse=True);i=i.ravel().reshape(3,-1)+len(P);a,b,c=i
    return np.vstack([P,P[u].mean(1)]),np.vstack([W,W[u].mean(1)]),np.vstack([np.c_[t[:,0],a,c],np.c_[t[:,1],b,a],np.c_[t[:,2],c,b],np.c_[a,b,c]])
dl=np.linalg.norm(Q-alisa(Q,A,12,fijo=man|aba|cue),axis=1);raro=dl>.006;raro[man|aba|cue]=False;print('raros',raro.sum(),Q[raro].round(3).tolist()[:8]);Q=np.where(raro[:,None],alisa(Q,A,40,fijo=~raro),Q)
Q,Wm,t1=parte(Q,Wm,t1);A=adj(t1,len(Q));b=lazos(t1,len(Q));Q=alisa(Q,A,14,fijo=b)
cx,cz=(Q[Q[:,1]<1.15][:,[0,2]].max(0)+Q[Q[:,1]<1.15][:,[0,2]].min(0))/2;print('centro',cx,cz)
N1=normales(Q,t1);ma=np.clip((np.abs(Q[:,0]-cx)-.17)/.05,0,1);Q-=N1*(.013*(1-ma)*np.where(b&(Q[:,1]>1.3),0,1))[:,None]
ang=lambda P:np.arctan2(P[:,2]-cz,P[:,0]-cx)
def pl(a,s=0): # pliegues: canales estrechos y lomos anchos, sin compas
    f=a+.10*np.sin(2*a+1.3)+.055*np.sin(5*a+.4)+.03*np.sin(9*a+2.);v=np.sin(17*f+s);w=np.sin(29*f+1.1+s*1.7);return .62*(1-np.abs(v))**1.3*-1+.30*w*.6+.25
yy=Q[:,1];th=ang(Q);am=.0100*(1-.72*ss(1.14,1.38,yy))*(1-ma);bol=.030*np.exp(-((yy-1.103)/.034)**2)
hom=.0060*ss(1.15,1.33,yy)*np.sin(38*np.arctan2(Q[:,0]-cx,1.62-yy)+1.5*np.sin(9*yy*3))*(1-ma*.4)
d1=pl(th)*am+bol*(1+.55*pl(th))+hom;d1[b]=0;Q+=N1*d1[:,None];Q[:,1]-=np.where(b,0,.020*np.exp(-((yy-1.092)/.022)**2)*(1+.5*pl(th)));c1=.80+np.clip(d1/.012,-.35,.35)*.45
_,ig=np.unique(np.round(Q*1e4),axis=0,return_index=True)
for _ in range(3):
    M1=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;dl=np.linalg.norm(Q-M1@Q,axis=1);med_=np.median(dl);malo=(dl>.0085)&~b;malo|=(A@malo.astype(float)>0)&~b;print('picos',malo.sum(),Q[dl>.0055][:6].round(3).tolist());Q=np.where(malo[:,None],alisa(Q,A,60,fijo=~malo),Q)
# ---- escote ----
qc=Q[:n1][cue];cc_=qc.mean(0);print('cuello',cc_)
niv=np.linalg.norm((Q-[cx+.012,1.475,-.03])/np.stack([np.full(len(Q),.112),np.where(Q[:,2]>-.03,.172,.120),np.full(len(Q),.150)],1),axis=1)-1
np.savez('escote.npz',c=[cx+.012,1.475,-.03],r=[.112,.172,.120,.150])
E_=np.unique(np.sort(np.vstack([t1[:,[0,1]],t1[:,[1,2]],t1[:,[2,0]]]),1),axis=0);x=niv[E_[:,0]]*niv[E_[:,1]]<0;E_=E_[x];tt_=niv[E_[:,0]]/(niv[E_[:,0]]-niv[E_[:,1]]);Q0=Q.copy();ya={}
for (a,b_),v in sorted(zip(E_.tolist(),tt_),key=lambda z:min(z[1],1-z[1])):
    k_=a if v<.5 else b_
    if k_ not in ya:ya[k_]=1;Q[k_]=Q0[a]*(1-v)+Q0[b_]*v;niv[k_]=0
aE=np.arctan2(Q[:,2]-cc_[2],Q[:,0]-cc_[0]);den=niv[t1].mean(1)<0;tE=t1[den];t1=t1[~den];con=np.array(sorted(ya))
nuca=(cla==0)&(y<1.462)&(y>1.40)&(np.abs(cen[:,0]-cc_[0])<.13)&(tw(di('upperarm','shoulder'))<.3)
# ---- faldas ----
fal=np.unique(I[tela&(y<1.12)]);Pf,Wf=P[fal],W[fal];nT=96;Th=np.arange(nT)*2*np.pi/nT-np.pi
def envuelve(Pp,ys,dy,q=1.):# radio mayor por angulo y altura
    a=ang(Pp);r=np.hypot(Pp[:,0]-cx,Pp[:,2]-cz);R=np.full((len(ys),nT),np.nan)
    for i,yv in enumerate(ys):
        s=np.abs(Pp[:,1]-yv)<dy
        for j in range(nT):
            h=np.abs((a[s]-Th[j]+np.pi)%(2*np.pi)-np.pi)<.11
            if h.any():R[i,j]=np.quantile(r[s][h],q)
    for i in range(len(ys)):
        x=R[i];ok=~np.isnan(x)
        if ok.sum()>3:R[i]=np.interp(np.arange(-nT,2*nT),np.where(np.tile(ok,3))[0]-nT,np.tile(x,3)[np.tile(ok,3)])[nT:2*nT]
    return R
ys=np.linspace(1.062,.688,15);cint=envuelve(Q[Q[:,1]<1.075],[1.062],.02,.6)[0];cint=gf(cint,3,mode='wrap')
R=envuelve(Pf,ys,.03,.92);R=np.maximum.accumulate(R,0);R=g2(R,(1.4,3),mode=('nearest','wrap'));mu=np.unique(I[(cla==0)&(y<.75)&(y>.55)]);Rm=envuelve(P[mu],ys,.03,1.)
u=(1.062-ys)/(1.062-.688);f=np.array([pl(Th,.5*v) for v in u])
Rr=cint*(1-ss(0,.5,u))[:,None]+(R*(.955+.05*u[:,None]))*ss(0,.5,u)[:,None]+f*(.004+.030*u**.8)[:,None]
Rr=np.where(np.isnan(Rm),Rr,np.maximum(Rr,np.nan_to_num(Rm)+.010));Rr=g2(Rr-f*(.03*u**.8)[:,None],(1.2,2.5),mode=('nearest','wrap'))+f*(.03*u**.8)[:,None];
S=np.stack([cx+Rr*np.cos(Th),np.repeat(ys[:,None],nT,1)+(u**3)[:,None]*(.010*np.sin(3*Th+.6)+.012*np.sin(2*Th-1.)+.012*f*2+.003*np.sin(31*Th)+.058*np.exp(-(((Th-.95+np.pi)%(2*np.pi)-np.pi)/.10)**2)+.036*np.exp(-(((Th+2.3+np.pi)%(2*np.pi)-np.pi)/.07)**2)),cz+Rr*np.sin(Th)],2).reshape(-1,3)
def malla_t(nf,nt,o=0):
    i,j=np.meshgrid(np.arange(nf-1),np.arange(nt),indexing='ij');a=i*nt+j;b_=i*nt+(j+1)%nt;c=a+nt;d=b_+nt;return np.vstack([np.stack([a,b_,c],-1).reshape(-1,3),np.stack([b_,d,c],-1).reshape(-1,3)])+o
def pesos(X,Ps,Wss,K=24,s=.03):
    d,i=cKDTree(Ps).query(X,K);w_=np.exp(-(d/s)**2/2)+1e-6;v=np.einsum('nk,nkh->nh',w_,Wss[i]);return v/v.sum(1,keepdims=True)
S=np.vstack([S,S[-nT:]+np.c_[-np.cos(Th)*.008,np.full(nT,.005),-np.sin(Th)*.008]]);ts=malla_t(len(ys)+1,nT);Wsf=pesos(S,Pf,Wf,40,.045);As=adj(ts,len(S));Wsf=alisa(Wsf,As,6);cs=(.80+.5*np.clip(f*(.2+.8*u[:,None]),-.4,.3))*(1-.10*np.exp(-((u[:,None]-.93)/.02)**2));cs=np.r_[cs.ravel(),cs[-1]*.6]
# ---- mangas ----
XC=.172
def manga(l):# la tela del cuerpo se corta por un plano limpio en el hombro (XC) y la manga es un tubo que gira desde ese plano hasta el del brazo
    e=[i for i,h in enumerate(hu) if h.startswith('upperarm') and h.endswith(l)];s=W[:,e].sum(1)>.75;Pp=P[np.intersect1d(np.where(s)[0],np.unique(I[cla==0]))]
    
    piel_=np.zeros(len(P),bool);piel_[np.unique(I[cla==0])]=True;do=W.argmax(1);me_=lambda *q:P[piel_&np.isin(do,[i for i,h in enumerate(hu) if h.startswith(q) and h.endswith(l)])];cod=me_('lowerarm01');med=me_('upperarm02');cc=lambda X:(np.quantile(X,.03,0)+np.quantile(X,.97,0))/2;D=cc(cod)-cc(med);D/=np.linalg.norm(D);c=cc(med)
    Dz=np.linalg.svd(med-med.mean(0),full_matrices=False)[2][0];print('brazo',D.round(2),'pca',Dz.round(2),c.round(3),cc(cod).round(3),len(med),len(cod));lado=np.sign(c[0]-cx);n0=np.array([lado,0,0.]);nt=48;t=np.arange(nt)*2*np.pi/nt
    ar=np.unique(I[(cla==0)&(y>1.05)]);Pq=np.vstack([P[ar],Q]);Wq=np.vstack([W[ar],Wm]);Pq_=Pq[(Pq[:,0]-cx)*lado>.10]
    se=Q[np.abs((Q[:,0]-cx)*lado-XC)<.012];c0=np.array([cx+lado*XC,(se[:,1].max()+se[:,1].min())/2,(se[:,2].max()+se[:,2].min())/2]);h=(Pp-c)@D;c1_=c+D*.018;homb[(cla==0)&((cen-c1_)@D<-.012)&((cen[:,0]-cx)*lado>.12)&(y>1.1)]=True;U_=np.array([-.10,-.02,.08,.2,.34,.48,.62,.76,.89,1.]);RR=[];FR=[]
    for v in U_:
        k_=ss(0,1,v);nn=n0*(1-k_)+D*k_;nn/=np.linalg.norm(nn);g1=np.array([0,0,1.])-nn[2]*nn;g1/=np.linalg.norm(g1);g2_=np.cross(nn,g1);ce=c0+(c1_-c0)*v+n0*.018*np.sin(np.pi*np.clip(v,0,1));q=Pq_-ce;h=q@nn;a=np.arctan2(q@g2_,q@g1);r=np.hypot(q@g1,q@g2_);x=np.full(nt,np.nan)
        for j in range(nt):
            w_=(np.abs(h)<.016)&(np.abs((a-t[j]+np.pi)%(2*np.pi)-np.pi)<.20)&(r<(.125 if v<.3 else .11-.035*v))
            if w_.any():x[j]=np.quantile(r[w_],.9)
        ok=~np.isnan(x);x=np.interp(np.arange(-nt,2*nt),np.where(np.tile(ok,3))[0]-nt,np.tile(x,3)[np.tile(ok,3)])[nt:2*nt];RR.append(gf(x,1.8,mode='wrap'));FR.append((ce,g1,g2_))
    RR=g2(np.array(RR),(.8,0),mode='nearest');print('manga',l,'centro',c0.round(3),'fin',c1_.round(3),'radios',RR.min(1).round(3),RR.max(1).round(3))
    X=[];co_=[]
    for i,v in enumerate(U_):
        w=max(v,0);p_=np.sin(9*t+1.2*np.sin(2*t));r=RR[i]+[-.012,.0015,.004,.006,.007,.008,.009,.010,.012,.014][i]+.0055*w*p_;ce,g1,g2_=FR[i];X.append(ce+np.outer(r*np.cos(t),g1)+np.outer(r*np.sin(t),g2_));co_.append((.80+.13*w*p_)*(1-.12*(i==8)))
    X.append(ce+np.outer((r-.008)*np.cos(t),g1)+np.outer((r-.008)*np.sin(t),g2_)-D*.003);co_.append(np.full(nt,.5));X=np.vstack(X);t_=malla_t(len(U_)+1,nt);return X,alisa(pesos(X,Pq,Wq,24,.02),adj(t_,len(X)),3),t_,np.concatenate(co_)
homb=np.zeros(len(I),bool)
ML=manga('.L');MR=manga('.R');t1=t1[(np.abs(Q[t1][:,:,0]-cx)<XC+.012).all(1)]
# ---- cuello y cinturon: un cordon redondo sobre un lazo ----
def cordon(C,w_,rx,ry,nv=8):# C: lazo cerrado de n puntos
    n=len(C);T_=np.roll(C,-1,0)-np.roll(C,1,0);T_/=np.linalg.norm(T_,axis=1,keepdims=True);o=C-C.mean(0);o-=(o*T_).sum(1,keepdims=True)*T_;o/=np.linalg.norm(o,axis=1,keepdims=True);b_=np.cross(T_,o);a=np.arange(nv)*2*np.pi/nv
    X=np.concatenate([C+o*np.cos(x)*rx+b_*np.sin(x)*ry for x in a]);t=malla_t(nv+1,n)%(nv*n);return X,np.tile(w_,(nv,1)),t
tc=np.arange(56)*2*np.pi/56-np.pi;rE=np.hypot(Q[:,0]-cc_[0],Q[:,2]-cc_[2]);da=np.abs((aE[con][None]-tc[:,None]+np.pi)%(2*np.pi)-np.pi);w_=np.exp(-(da/.10)**2/2);w_/=w_.sum(1,keepdims=True);e_=w_@rE[con]+.002
Cc=np.stack([cc_[0]+e_*np.cos(tc),w_@Q[con][:,1]+.002,cc_[2]+e_*np.sin(tc)],1);CU=cordon(Cc,pesos(Cc,Q,Wm,12,.02),.006,.009)
rb=cint+.006;Cb=np.stack([cx+rb*np.cos(Th),np.full(nT,1.062)+.003*np.sin(Th*2),cz+rb*np.sin(Th)],1)[::2];CI=cordon(Cb,pesos(Cb,Q,Wm,16,.03),.0075,.016)
# ---- espinillas ----
pi_=(cla==0)&(y<.80)&(y>.30)&(tw(di('upperleg','lowerleg'))>.5)&(cl!=2)&(ratio>1.38);bajo=greba|pi_;l=trozos(bajo);k=np.bincount(l);print('piernas',np.sort(k)[::-1][:6]);id_=np.where(bajo)[0];bajo[id_[k[l]<60]]=False
P2,W2,t2,u2=saca(bajo);n2=len(P2);b2=borde(t2,n2);A2=adj(t2,n2);g_=np.zeros(nw,bool);g_[J[greba].ravel()]=True;g_=g_[u2].astype(float);M2=sp.diags(1/np.asarray(A2.sum(1)).ravel())@A2
for _ in range(5):g_=.4*g_+.6*(M2@g_)
fi=b2&((P2[:,1]>.70)|(P2[:,1]<.13));
def taubin(P,A,n,fijo):
    for _ in range(n):P=alisa(P,A,1,fijo=fijo,k=.55);P=alisa(P,A,1,fijo=fijo,k=-.58)
    return P
Q2=taubin(P2,A2,14,fi);d=np.where(fi,0,9.)
for _ in range(14):d=np.minimum(d,np.minimum.reduceat(d[A2.indices]+.012,A2.indptr[:-1]))
Q2=Q2-normales(Q2,t2)*(.009*g_*np.clip(d/.03,0,1))[:,None];Q2=taubin(Q2,A2,8,fi)
for s_ in (1,-1):# rotula, gemelo y canto de la espinilla
    q=np.sign(Q2[:,0]-.02)==s_;ro=q&(np.abs(Q2[:,1]-.50)<.05);N_=normales(Q2,t2);gs=lambda v,c,a:np.exp(-((v-c)/a)**2)
    fr=np.clip(N_[:,2],0,1)**2;de=np.clip(-N_[:,2],0,1);Q2=Q2+N_*(q*(.007*gs(Q2[:,1],.505,.035)*fr-.003*gs(Q2[:,1],.445,.02)*fr+.011*gs(Q2[:,1],.355,.075)*de+.004*gs(Q2[:,1],.33,.12)*np.abs(N_[:,0])))[:,None]
homb[(cla==0)&~bajo&(y>.30)&(y<.95)&(brazo<.2)]=True;np.save('bajo.npy',bajo);np.save('homb.npy',homb);muc=np.median(cm[(cla==0)&(y>.45)&(y<.66)],0);print('piel',muc)
az=np.random.default_rng(3).normal(size=len(Q2));az=g2(az,0);[None for _ in range(3)];M3=sp.diags(1/np.asarray(A2.sum(1)).ravel())@A2
for _ in range(4):az=.4*az+.6*(M3@az)
az/=az.std();fr=np.clip(normales(Q2,t2)[:,2],0,1);cpi=np.clip(.93+.035*az-.10*np.exp(-((Q2[:,1]-.505)/.03)**2)*fr-.10*np.exp(-((Q2[:,1]-.12)/.05)**2)-.12*ss(.62,.72,Q2[:,1]),.5,1.1)
pal=dict(piel=muc,lana=[.60,.17,.12],cinto=[.33,.20,.11]);Z=[]
for n,(X,W_,t,c,co) in dict(torso=(Q,Wm,t1,c1,'lana'),escote=(Q,Wm,tE,np.full(len(Q),1.),'piel'),falda=(S,Wsf,ts,cs,'lana'),mL=(*ML,'lana'),mR=(*MR,'lana'),cuello=(*CU,np.full(len(CU[0]),.9),'lana'),cinto=(*CI,np.full(len(CI[0]),.9),'cinto'),piel=(Q2,W2,t2,cpi,'piel')).items():
    NN=normales(X,np.vstack([t1,tE]) if n in('torso','escote') else t)
    ce=np.array([cx,0,cz]);
    if n in('falda',):
        if ((X-ce)*NN*[1,0,1]).sum()<0:t=t[:,::-1];NN=-NN
    if n in('mL','mR','cuello','cinto'):
        e_=X.reshape(-1,3)-X.mean(0)
        if (e_*NN).sum()<0:t=t[:,::-1];NN=-NN
    Z.append((n,X,NN,W_,t,c,co));print(n,len(X),len(t))
import pickle;pickle.dump(Z,open('ropa.pkl','wb'))
np.save('nuca.npy',nuca);f=cla==0;Pt=P[I].reshape(-1,3);Nt=N[I].reshape(-1,3);It=np.arange(len(I)*3).reshape(-1,3);C=np.repeat(cm.clip(0,1),3,0)
z=[(Pt,Nt,It[((f|casco)&~nuca&~bajo&~homb)],C)]+[(X,NN,t,np.outer(c,pal[co])) for n,X,NN,W_,t,c,co in Z]
guarda([dib(z,gi=a) for a in (.4,1.7,3.5)],'tun2.jpg')
