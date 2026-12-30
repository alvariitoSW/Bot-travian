# peina.py: peina la cabeza mechón a mechón. Cada mechón nace en el cuero, sigue el camino que llevan los rizos en la propia lámina (la dirección de las hebras en la foto), se curva en gancho y acaba en punta. Donde la lámina no enseña (coronilla y nuca), sigue el remolino. Lee melena.npz; escribe peina.npz (ejes, anchos, normales y claridad), que planta pelo.py.
import os,sys;AQ=os.path.dirname(os.path.abspath(__file__));H_=os.environ.get('HORNO',AQ+'/../horno');os.chdir(H_);sys.path.insert(0,H_)
import zonas as Zo
os.chdir(AQ);sys.path.insert(0,AQ)
from pinta import *
import nace
from scipy.spatial import cKDTree;from scipy.ndimage import zoom
rng=np.random.default_rng(int(os.environ.get('SEM','12')));NA=nace.mancha();MV=nace.rejilla(mueve);ML=np.load('melena.npz')
X=Zo.z['P'].astype(float);TC=Zo.z['T'];Mh=M[Zo.z['idx']].astype(float);NX=nor(normales(X,TC));q=Zo.zonas(X,NX);cr=(q['y']>-60)&(q['ore']<.5);a=X[cr];b=Mh[cr];ca,cb=a.mean(0),b.mean(0);U_,S_,Vt=np.linalg.svd((a-ca).T@(b-cb));D_=np.diag([1,1,np.sign(np.linalg.det(U_@Vt))]);RG=U_@D_@Vt;es=(S_*np.diag(D_)).sum()/((a-ca)**2).sum();aM=lambda P:(P-ca)@RG*es+cb;deM=lambda P:(P-cb)/es@RG.T+ca
Pb,Nb,t0,den,T3=aM(ML['piel'].astype(float)),nor(ML['Nb'].astype(float)@RG),ML['t'].astype(float),ML['den'].astype(float),ML['T']
Sk=aM(X);Nk=NX@RG;ES=Esc(Sk,TC);_e=np.isin(Zo.z['idx'],np.r_[np.asarray(ORE['l']),np.asarray(ORE['r'])]);kO=cKDTree(Sk[_e])
# la superficie de fuera, muestreada fina: punto, normal, grueso y cuánto dentro del pelo
def parte(T,*V):
    k={};L=[list(v) for v in V];R=[]
    def m(a,b):
        c=(min(a,b),max(a,b))
        if c not in k:
            k[c]=len(L[0]);[l.append((l[a]+l[b])/2) for l in L]
        return k[c]
    for a,b,c in T:x,y,z_=m(a,b),m(b,c),m(c,a);R+=[[a,x,z_],[x,b,y],[z_,y,c],[x,y,z_]]
    return np.array(R),*[np.array(l) for l in L]
Tf,Pf,Nf,tf,df=parte(T3,Pb,Nb,t0,den);Tf,Pf,Nf,tf,df=parte(Tf,Pf,Nf,tf,df);u=np.unique(Tf);lej=cKDTree(Pf[u]).query(Sk)[0]>5;lej&=(Sk[:,1]>-90)&~_e
_bu=2.4*(Zo.fbm(Pf/1000.,62,7)-.5)*2;tf=tf+_bu*ss(6,16,df)*ss(3,8,tf)# la corona abulta a trozos, como los rizos
SP=np.vstack([Pf[u],Sk[lej]]);SN=nor(np.vstack([Nf[u],Nk[lej]]));ST=np.r_[tf[u],np.full(lej.sum(),1.2)];kS=cKDTree(SP)
def cuero(p,k=5):# el punto del cuero más cercano: sitio, normal y grueso
    d,j=kS.query(p,k);w=1/(d+.6)**2;w/=w.sum(1,keepdims=True);n=nor((SN[j]*w[...,None]).sum(1));s=(SP[j]*w[...,None]).sum(1);return p-n*((p-s)*n).sum(1,keepdims=True),n,(ST[j]*w).sum(1)
# ---- hacia dónde van las hebras en cada foto ----
OR={}
for k in 'ftp':
    l=np.log(np.clip(NA[k]['l'],.004,.3));l=np.where(NA[k]['m'],l,np.log(.02));l=zoom(l,2,order=1);gy,gx=gaussian_filter(l,1.3,order=(1,0)),gaussian_filter(l,1.3,order=(0,1));f=lambda v:gaussian_filter(v,3.4);xx,yy,xy=f(gx*gx),f(gy*gy),f(gx*gy);e=xx+yy+1e-9
    lu=gaussian_filter(NA[k]['l']*NA[k]['m'],1.3)/np.maximum(gaussian_filter(NA[k]['m'].astype(float),1.3),.05);OR[k]=dict(c=-(xx-yy)/e,s=-2*xy/e,l=lu/np.median(NA[k]['l'][NA[k]['m']]))# el doble del ángulo de la hebra (perpendicular al cambio de luz)
mu=lambda a,p,e=1:map_coordinates(a,[p[:,1]*e-.5,p[:,0]*e-.5],order=1,mode='nearest')
def rui3(p,f,s):return Zo.fbm(p/1000.,f,s)-.5
COR=np.array([7.,104,-122])
def remolino(p,n):# por donde caería el pelo sin rizo: de la coronilla hacia fuera y abajo; por delante, hacia la frente
    f=nor(p-COR);f=f+np.array([0,-.55,0])*(p[:,1:2]<78)+np.array([0,0,.75])*ss(-85,-55,p[:,2:3])*ss(50,66,p[:,1:2])-np.array([0,0,.25])*ss(-70,-95,p[:,2:3])*ss(40,0,p[:,1:2]);return nor(f-n*(f*n).sum(1,keepdims=True))
VI=[('f',1.),('t',1.),('p',1.),('t',-1.),('p',-1.)]
def mejor(p,n):# qué vista mira mejor cada sitio
    w=[]
    for k,e in VI:
        Q=np.array([e,1,1.]);D=nor(p*Q-CA[k].ojo());co=-((n*Q)*D).sum(1);v=np.clip((co-.30)/.5,0,1)*(1.25 if k=='f' else 1.)
        if e<0:v=v*(p[:,0]>4)*.72
        elif k!='f':v=v*(p[:,0]<6)
        px=CA[k].p(p*Q);w.append(v*(mu(NA[k]['d'],px)>-1.5)*(mu(NA[k]['m'].astype(float),px)>.3))
    w=np.array(w);return w.argmax(0),w.max(0)
def rumbo(p,n,vi,Dz):# dirección de la hebra en la foto, puesta sobre la cabeza
    r=np.zeros_like(p);c_=np.zeros(len(p));lu=np.ones(len(p));bo=np.full(len(p),9.)
    for i,(k,e) in enumerate(VI):
        m=vi==i
        if not m.any():continue
        Q=np.array([e,1,1.]);c=CA[k];P=p[m]*Q;n_=n[m]*Q;px=c.p(P);bo[m]=mu(NA[k]['d'],px);ps=px+(Dz[m] if e<0 else 0);ps=np.where((mu(NA[k]['d'],ps)>1)[:,None],ps,px);a,b=mu(OR[k]['c'],ps,2),mu(OR[k]['s'],ps,2);co=np.hypot(a,b);th=np.arctan2(b,a)/2;d=np.stack([np.cos(th),np.sin(th)],1);lu[m]=mu(OR[k]['l'],ps)
        e1=nor(np.cross(n_,np.array([0,1.,.02])));e2=np.cross(n_,e1);J=c.J(P);A=np.stack([(J*e1[:,None]).sum(2),(J*e2[:,None]).sum(2)],2)/c.e;dt=np.linalg.det(A);dt=np.where(np.abs(dt)<.25,.25*np.sign(dt+1e-9),dt);x=(A[:,1,1]*d[:,0]-A[:,0,1]*d[:,1])/dt;y=(-A[:,1,0]*d[:,0]+A[:,0,0]*d[:,1])/dt;r[m]=nor(e1*x[:,None]+e2*y[:,None])*Q;c_[m]=co*ss(.22,.5,-(n_*nor(P-c.ojo())).sum(1))
    return r,c_,lu,bo
def gira(d,n,a):return d*np.cos(a)[:,None]+np.cross(n,d)*np.sin(a)[:,None]
def anda(p0,L,gancho,ext,sig=.92,ds=1.5,on=.55,sie=0.):# todos los mechones a la vez, paso a paso
    m=len(p0);p,n,_=cuero(p0);vi,ve=mejor(p,n);vi=np.where(ve>.03,vi,-1);Dz=np.stack([rng.uniform(-22,-6,m),rng.uniform(4,20,m)],1);pas=int(L.max()/ds)+1;R=np.full((m,pas+1,3),np.nan);N=np.zeros((m,pas+1,3));LU=np.ones((m,pas+1));R[:,0],N[:,0]=p,n;viv=np.ones(m,bool);fue=np.zeros(m);largo=np.zeros(m);ref=remolino(p,n);d=nor(ref+on*np.where(vi<0,1.9,1.)[:,None]*(rui3(p,26,3)[:,None]*3.2*np.cross(n,ref)));fa=rng.uniform(0,6.28,m);fr_=rng.uniform(.10,.22,m);am=rng.uniform(.02,.10,m)*on/.55*np.where(vi<0,2.6,1.);gancho=gancho*np.where(vi<0,1.3,1.)
    for i in range(1,pas+1):
        v=i*ds/L;f,c,lu,_=rumbo(p,n,vi,Dz);bo=dens(p,n);f=f*np.sign((f*(d if i>1 else ref)).sum(1)+1e-9)[:,None];w=(ss(.05,.26,c)*sig*(1-.5*ss(.65,.95,v)))[:,None];rf=remolino(p,n);d1=nor(d+.10*rf);d=nor(d1*(1-w)+f*w*1.0);d=gira(d,n,gancho*ss(.50,.85,v)*ds+am*np.sin(fa+i*ds*fr_*2)*(1-w[:,0]));d=nor(d-n*(d*n).sum(1,keepdims=True))
        p2,n2,_=cuero(p+d*ds);fue+=np.where(bo<.3+sie*ss(48,56,np.abs(p[:,0]))*ss(8,16,p[:,1])*ss(66,56,p[:,1])*ss(-66,-56,p[:,2]),ds,0);viv&=(fue<=ext)&(i*ds<=L)&(kO.query(p2)[0]>2.4);p=np.where(viv[:,None],p2,p);n=np.where(viv[:,None],n2,n);R[viv,i]=p[viv];N[viv,i]=n[viv];LU[:,i]=lu;largo[viv]=i*ds
    LU[:,0]=LU[:,1];s_=vi<0;LU[s_]=(np.exp((Zo.fbm(p0/1000.,70,21)-.5)*3.2)*rng.uniform(.8,1.25,m))[s_][:,None];return R,N,LU,largo,vi
def monta(R,N,LU,la,fil,sua=2):# a filas iguales, más cuanto más se curva; suavizado
    o=[]
    for r,n,l,g in zip(R,N,LU,la):
        k=int(round(g/1.5))+1;x=np.linspace(0,k-1,fil);j=np.arange(k);r,n,l=r[:k].copy(),n[:k],l[:k]
        for _ in range(sua):r[1:-1]=(r[1:-1]*2+r[2:]+r[:-2])/4
        d_=nor(np.diff(r,axis=0));gi_=np.degrees(np.arccos(np.clip((d_[1:]*d_[:-1]).sum(1),-1,1)).sum());fi=int(np.clip(round(fil-2.3+gi_/32),fil-2,fil+3));x=np.linspace(0,k-1,fi)
        o.append((np.stack([np.interp(x,j,r[:,c]) for c in range(3)],1),nor(np.stack([np.interp(x,j,n[:,c]) for c in range(3)],1)),np.interp(x,j,l)))
    return o
Af=np.linalg.norm(np.cross(Pf[Tf[:,1]]-Pf[Tf[:,0]],Pf[Tf[:,2]]-Pf[Tf[:,0]]),axis=1)*(1+tf[Tf].mean(1)/90)**2
def dens(p,n):# mm dentro del pelo; donde no se ve, lo que dice melena.py
    d,w=nace.dentro(p,n,CA,NA,MV);j=kd_.query(p)[1];return np.minimum(np.where(w>.10,d,df[j]),np.where(p[:,2]<-92,p[:,1]+85,99))
kd_=cKDTree(Pf)
def siembra(cond,sep,num=40000):
    k=rng.choice(len(Tf),num,p=Af/Af.sum());b=rng.dirichlet([1,1,1],num);C=np.einsum('nk,nkc->nc',b,Pf[Tf[k]]);N_=nor(np.einsum('nk,nkc->nc',b,Nf[Tf[k]]));C=C[cond(C,dens(C,N_))];tr=cKDTree(C);v=np.ones(len(C),bool)
    for i in range(len(C)):
        if v[i]:v[tr.query_ball_point(C[i],sep(C[i]) if callable(sep) else sep)]=False;v[i]=True
    return C[v]
MECH=[]# cada uno: puntos (mm, lámina), media anchura (vector), normal, claridad por fila, clase
def lazo(Q_,W_,N_,c,cl):MECH.append((Q_,W_,N_,c,cl))
def planta(R,N,LU,la,fil,an,baj,alt,lev,rol,cl,tono,raiz=.55,mid=.35,minl=8.):
    ok=la>=minl
    for i,(r,n,l) in zip(np.where(ok)[0],monta(R[ok],N[ok],LU[ok],la[ok],fil)):
        v=np.linspace(0,1,len(r));_,_,tt=cuero(r);h=np.where(v<mid,-raiz+(raiz-baj[i])*ss(0,mid,v),-baj[i])*tt+alt[i]*ss(0,mid,v)+lev[i]*ss(.55,1.,v)**1.3;P=r+n*np.maximum(tt+h,np.minimum(tt-1.2,0)+.5+.4*v)[:,None];tg=nor(np.gradient(P,axis=0));la_=nor(np.cross(n,tg));a=rol[i]*(1-.3*v);w=nor(la_*np.cos(a)[:,None]+n*np.sin(a)[:,None]);nr=np.cross(tg,w);nr*=np.sign((nr*n).sum(1,keepdims=True)+1e-9);lazo(P,w*(an[i]/2*(1-.12*v))[:,None],nor(n*.75+nr*.55),np.clip(l,.45,2.2)**.5*tono[i]*np.interp(v,[0,.3,1],[.70,.95,1.12]),cl)
U=rng.uniform
# ---- 1) el cuerpo: tres capas de mechones que se montan ----
P0=siembra(lambda C,d:(d>1.8)&(kO.query(C)[0]>4),lambda c:7.5 if c[1]>10 else 6.9);m=len(P0);bajo=P0[:,1]<18;capa=rng.permutation(m)%3
_,_,tt0=cuero(P0);L=np.where(bajo,U(16,28,m),U(24,42,m));L=np.where((P0[:,2]>-60)&(P0[:,1]>50),U(20,36,m),L);R_=anda(P0,L,U(.04,.15,m)*rng.choice([-1,1],m),U(0,3.,m),sie=2.2);atr=ss(-120,-150,P0[:,2]);lad=ss(66,74,np.abs(P0[:,0]))*ss(40,25,P0[:,1])*ss(-14,0,P0[:,1])
planta(*R_[:4],7,np.where(bajo,U(6,10,m),U(7,12.5,m)),np.array([.34,.16,.02])[capa]+U(-.06,.06,m)+.12*atr,np.array([0,.3,.9])[capa]*(1-atr)+2.5*lad,U(-.6,1.9,m)*np.where(capa==2,1.3,.6)*(1-.7*atr)+1.5*lad+U(2.,6.5,m)*ss(-12,6,P0[:,2])*ss(48,58,P0[:,1])*(capa>0),rng.normal(size=m)*.32*(1-.6*atr),'largo',U(.86,1.16,m));n1=len(MECH)
# ---- 2) el borde: mechones cortos y finos en frente, sien, patilla, nuca y detrás de la oreja ----
P0=siembra(lambda C,d:(d>np.where((np.abs(C[:,0])>44)&(C[:,1]>10)&(C[:,1]<60)&(C[:,2]>-68),1.6,-.3))&(d<7)&(kO.query(C)[0]>np.where(C[:,2]<-72,6.5,3.4)),lambda c:6.0 if c[1]>30 else 5.2)
c_=(Sk[TC[:,0]]+Sk[TC[:,1]]+Sk[TC[:,2]])/3;n_=nor(Nk[TC].sum(1));k=(dens(c_,n_)>.3)&(kO.query(c_)[0]>7)&(kd_.query(c_)[0]>4)&(c_[:,1]>-75)&((kO.query(c_)[0]<22));C=c_[k];C=C[rng.permutation(len(C))];tr=cKDTree(C);v_=np.ones(len(C),bool)
for i in range(len(C)):
    if v_[i]:v_[tr.query_ball_point(C[i],4.6)]=False;v_[i]=True
print('junto a la oreja',v_.sum());P0=np.vstack([P0,C[v_]]);m=len(P0);fre=P0[:,1]>42;pat=(P0[:,2]>-84)&(P0[:,1]<14)
R_=anda(P0,np.where(fre,U(9,20,m),U(7,15,m)),U(.05,.20,m)*rng.choice([-1,1],m),np.where(fre,U(.3,3.8,m),U(0,2.2,m)));planta(*R_[:4],5,np.where(fre,U(4.5,8,m),U(4.5,8,m)),U(.0,.35,m),1.6*pat,U(-.3,1.6,m)+1.2*pat,rng.normal(size=m)*.25,'fino',U(.85,1.1,m),minl=5.);n2=len(MECH)
# ---- 3) los que asoman: pocos, cortos, de distinto alto ----
P0=siembra(lambda C,d:(d>9)&(C[:,1]>20),21.);m=len(P0);R_=anda(P0,U(12,24,m),U(.08,.22,m)*rng.choice([-1,1],m),np.zeros(m),on=1.3);ok=R_[3]>=9
for i,(r,n,l) in zip(np.where(ok)[0],monta(R_[0][ok],R_[1][ok],R_[2][ok],R_[3][ok],6)):
    v=np.linspace(0,1,len(r));_,_,tt=cuero(r);A=U(.3,2.7)*(1-.8*ss(-120,-150,r[0,2]));h=-5+(A+5)*np.sin(np.pi*np.minimum(v*U(.45,.9),1.))**.8;P=r+n*np.maximum(tt+h,np.minimum(tt-1.2,0)+.8)[:,None];tg=nor(np.gradient(P,axis=0));la_=nor(np.cross(n,tg));a=U(.3,1.05)*rng.choice([-1,1]);w=nor(la_*np.cos(a)+np.cross(tg,la_)*np.sin(a));lazo(P,w*(U(5,8)/2),nor(n+.3*tg),np.clip(l,.5,2.)**.5*np.interp(v,[0,.3,1],[.75,1.,1.05]),'fino')
n3=len(MECH)
# ---- 4) los rizos de la frente, calcados uno a uno de la vista de frente (píxeles de la vista) ----
Zf=lambda L:[((x/2.5+60)/1.5,(y/2.5+80)/1.5) for x,y in L]
FR=[([(640,330),(640,385),(622,440),(585,490),(535,522),(484,508)],4.6),([(604,335),(602,395),(578,452),(530,492),(470,494)],3.4),([(462,350),(448,410),(434,455),(414,502),(384,548)],4.4),([(642,372),(655,425),(676,462),(682,492),(671,528)],1.8),([(842,300),(862,365),(864,420),(842,478),(796,536)],3.6),([(884,315),(886,375),(868,430),(830,486)],3.0),([(952,325),(982,400),(1004,466),(1040,508),(1082,518)],4.6),([(930,330),(958,395),(988,455),(1022,520),(1062,556)],3.2),([(1046,420),(1080,490),(1112,560),(1140,612)],4.6),([(344,400),(330,470),(300,545),(270,604)],4.8),([(420,370),(398,430),(352,482),(296,500)],4.0),([(762,330),(778,385),(800,420),(806,456)],1.8)]
for j,(L_,an) in enumerate(FR):
    p=np.array(Zf(L_));k=len(p);x=np.linspace(0,k-1,60);from scipy.interpolate import CubicSpline;s=CubicSpline(np.arange(k),p)(x);g=np.r_[0,np.linalg.norm(np.diff(s,axis=0),axis=1).cumsum()];p=np.stack([np.interp(np.linspace(0,g[-1],8),g,s[:,c]) for c in(0,1)],1);O,D=CA['f'].rayos(p);t_,_,h=ES.tira(O,D);S3=O+D*h[:,None];_,n,tt=cuero(S3);v=np.linspace(0,1,8);al=np.interp(v,[0,.3,.65,1],[5.5,5.0,3.6,U(1.2,3.2)]);co=np.maximum(-(D*n).sum(1),.45);P=S3-D*(al/co)[:,None];tg=nor(np.gradient(P,axis=0));la_=nor(np.cross(n,tg));a=rng.normal()*.2;w=nor(la_*np.cos(a)+n*np.sin(a));lazo(P,w*(1.8*an/2*np.interp(v,[0,.5,1],[1,1,.8]))[:,None],nor(n+np.cross(tg,w)*.2),np.interp(v,[0,.4,1],[.8,1.,1.1])*U(.9,1.1),'rizo')
print('mechones: cuerpo',n1,'borde',n2-n1,'asoman',n3-n2,'frente',len(MECH)-n3,'puntos',2*sum(len(a[0]) for a in MECH),flush=True)
fi=np.array([len(a[0]) for a in MECH]);cat=lambda i:np.concatenate([a[i] for a in MECH])
np.savez('peina.npz',fil=fi,P=deM(cat(0)).astype(np.float32),W=(cat(1)/es@RG.T).astype(np.float32),N=nor(cat(2)@RG.T).astype(np.float32),c=cat(3).astype(np.float32),cl=np.array([a[4] for a in MECH]))

if os.environ.get('MIRA'):
    from PIL import Image,ImageDraw
    w_=Image.open('joven.jpg').convert('RGB').resize((2688,1512));d=ImageDraw.Draw(w_)
    for P,W,N,c,cl in MECH:
        for i,k in enumerate('ftp'):
            p=CA[k].p(P)*2+[896*i,0];co=-(N*nor(P-CA[k].ojo())).sum(1).mean()
            if co>.15:d.line([tuple(a) for a in p],fill='#ff3' if cl=='largo' else '#3cf',width=1);d.ellipse([p[0][0]-2,p[0][1]-2,p[0][0]+2,p[0][1]+2],fill='#f33')
    w_.crop((0,80,2688,1000)).resize((1344,460)).save(os.environ['MIRA'])
