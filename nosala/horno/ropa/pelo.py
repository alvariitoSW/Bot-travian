# 2.º paso de la cabeza: color de la piel punto a punto, ojos, casquete, rizos, cejas y barba. Lee cab.npz y ropa.pkl; escribe cabeza.pkl con las piezas en el mismo formato.
from ropa import *
import pickle
rng=np.random.default_rng(23);z=np.load('cab.npz');X=z['P'];T=z['T'];Wc=z['W'];OL,OR=z['l'],z['r'];ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
NN=normales(X,T);n=len(X);A=adj(T,n);M_=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
E0=(OL[:3]+OR[:3])/2;ej=OL[:3]-OR[:3];ej/=np.linalg.norm(ej);up=np.array([0,1.,0]);up-=ej*(up@ej);up/=np.linalg.norm(up);fr=np.cross(ej,up);loc=lambda V:np.stack([(V-E0)@ej,(V-E0)@up,(V-E0)@fr],-1)*1000 # milimetros de cara
q=loc(X);ax=np.abs(q[:,0]);y_,zf=q[:,1],q[:,2];nl=np.stack([NN@ej,NN@up,NN@fr],1)
print('cara mm: alto',y_.max().round(),'nariz',zf.max().round(),'ancho',ax.max().round(),'ojo',(np.linalg.norm(OL[:3]-OR[:3])*1000).round())
fb=lambda V,f,s=0:sum(np.sin((V@nor(np.random.default_rng(s*7+k).normal(size=3)))*f*(1.7**(k%4))+k*2.1+s) for k in range(12))/12
# --- piel ---
P1=np.array([.222,.116,.075]);col=np.tile(P1,(n,1));mez=lambda a,b,k:a*(1-np.asarray(k)[:,None])+np.asarray(b)*np.asarray(k)[:,None]
hue=((X-M_@X)*NN).sum(1)*1000;hue=.5*hue+.5*(M_@hue) # hondura
fre=ss(-.1,.3,nl[:,2]);g=lambda x,y,a,b:np.exp(-((ax-x)/a)**2-((y_-y)/b)**2)*fre
col=mez(col,[.255,.108,.072],np.clip(.6*g(0,-42,15,13)+.5*g(36,-30,16,14),0,.8));lab=np.exp(-(ax/25)**4-((y_+71)/8.5)**4)*fre;col=mez(col,[.185,.068,.052],.75*lab);col=mez(col,[.060,.024,.018],np.exp(-(ax/24)**4-((y_+71)/1.6)**2)*fre*.9)
for O_ in(OL,OR):
    c=loc(O_[:3]);r=np.hypot((q[:,0]-c[0])/19,(y_-c[1])/11);col=mez(col,[.135,.060,.042],.55*ss(1.6,.8,r)*fre)
col*=(1-np.clip(hue*-.55,-.10,.42))[:,None]*(.96+.10*fb(X,60,1))[:,None]
# --- por dónde crece el pelo ---
raya=66-10*np.exp(-(ax/20)**2)*0-ss(30,58,ax)*4;hl=np.where(zf>-40,raya+ss(48,66,ax)*-22,raya);ore=np.exp(-((zf+92)/20)**2-((y_+22)/34)**2)*(ax>62)
cue=-78+ss(-60,-150,zf)*-18;pel=ss(-4,5,y_-np.where(zf>-62,hl,np.where(zf>-104,14+(-62-zf)*-.2,cue)))*(ore<.35);pel=np.clip(pel,0,1)
bar=np.clip(ss(-50,-62,y_-np.maximum(0,ax-34)*.75)+ss(-49,-53,y_)*(ax<30),0,1)*ss(-108,-60,zf)*(1-ss(.5,.9,lab))*ss(-140,-118,y_);pat=np.exp(-((zf+58)/13)**2)*(ax>55)*ss(20,5,y_)*ss(-70,-50,y_+20);bar=np.maximum(bar,pat*.95)*(ore<.5)
PEL=np.array([.046,.0255,.0145]);col=mez(col,PEL*1.5,np.maximum(.94*pel,.80*bar));cej=np.exp(-((ax-29)/17)**4-((y_-(16+3*np.sin(np.clip((ax-12)/34,0,1)*2.6)))/4.2)**2)*fre;col=mez(col,PEL*1.6,.80*np.clip(cej,0,1))
Pz=[]
# --- casquete: la cabeza, unos milímetros por fuera, con bultos de mechón ---
dentro=ss(5,14,y_-np.where(zf>-62,hl,np.where(zf>-104,14+(-62-zf)*-.2,cue)))*(ore<.2);kp=(dentro[T]>.45).all(1);tc=T[kp];u,i=np.unique(tc,return_inverse=True);tc=i.reshape(-1,3);bb=lazos_(tc,len(u)) if 0 else borde(tc,len(u));d=np.where(bb,0.,99.);Ac=adj(tc,len(u))
if 1:pass
for _ in range(9):d=np.minimum(d,np.minimum.reduceat(d[Ac.indices]+.006,Ac.indptr[:-1]))
dt=np.zeros(n);dt[u]=d;np.save('tapa.npy',z['idx'][np.where(dt>.012)[0]])# puntos del cráneo que el pelo tapa siempre
alto=.010*ss(0,.022,d)*(1+.35*fb(X[u],95,5));Xc=X[u]+NN[u]*(alto+.0008)[:,None];Pz.append(('pelo',Xc,normales(Xc,tc),Wc[u],tc,np.tile(PEL*.9,(len(u),1))*(.8+.5*fb(X[u],120,8))[:,None],'pelo',64))
# --- mechones: cintas que salen del cuero, siguen el remolino y se rizan en la punta ---
kd=cKDTree(X);LX=[];LN=[];LW=[];LT=[];LC=[];LQ=[];o_=0;cor=E0+(up*92+fr*-128)/1000
def mechon(p0,nn0,di,largo,ancho,riza,lev,c_,seg=4):
    global o_
    p=p0+nn0*lev*.35;d_=nor(di-nn0*(di@nn0));P_=[];id_=rng.random();gi=rng.choice([-1,1])
    for k in range(seg+1):
        v=k/seg;ds,j=kd.query(p,3);nn=nor(NN[j].mean(0));h=((p-X[j].mean(0))*nn).sum();p=p+nn*(lev*(.55+.6*np.sin(v*2.6))-h)*.8;la=np.cross(nn,d_);an=ancho*(.62+.55*np.sin(np.pi*min(v*1.15+.12,1)))*(1-.80*v**3);P_.append((p-la*an/2-nn*an*.16,p+nn*an*.22,p+la*an/2-nn*an*.16,nn,la,v))
        d_=nor(d_+la*gi*riza*(.35+v)+up*-.05);p=p+d_*largo/seg
    ww=Wc[kd.query(p0)[1]]
    for a,m,b,nn,la,v in P_:
        LX.extend([a,m,b]);LN.extend([nor(nn-la*.75),nn,nor(nn+la*.75)]);LW.extend([ww]*3);k=c_*(.62+.50*v+.25*(v>.7));LC.extend([k,k*1.15,k]);LQ.extend([[64,int(255*x),int(255*v),int(255*id_)] for x in(0,.5,1)])
    for k in range(seg):
        for c in(0,1):a=o_+k*3+c;LT.extend([[a,a+3,a+1],[a+1,a+3,a+4]])
    o_+=(seg+1)*3
def siembra(m,sep,f):# puntos repartidos por la malla, a distancia parecida
    t_=T[(m[T].mean(1)>.5)];ar=np.linalg.norm(np.cross(X[t_[:,1]]-X[t_[:,0]],X[t_[:,2]]-X[t_[:,0]]),axis=1);k=rng.choice(len(t_),9000,p=ar/ar.sum());b=rng.dirichlet([1,1,1],9000);C_=np.einsum('nk,nkc->nc',b,X[t_[k]]);el=[]
    for i,c in enumerate(C_):
        if all(((C_[j]-c)**2).sum()>sep**2 for j in el):el.append(i)
    print(f,len(el));return C_[el]
for p in sorted(siembra(pel,.0125,'pelo'),key=lambda p:p[1]):
    l=loc(p);nn=nor(NN[kd.query(p,3)[1]].mean(0));r=nor(p-cor);di=r+rng.normal(size=3)*.28+(-up*.55 if l[1]<70 else 0)+(fr*.25+up*.1 if l[2]>-20 else 0);fl=l[2]>-30 and l[1]>45;mechon(p,nn,di,rng.uniform(.026,.040)*(1.05 if not fl else .85),rng.uniform(.010,.0145),rng.uniform(.10,.42),rng.uniform(.010,.0155),PEL*rng.uniform(.75,1.55)*np.array([1,rng.uniform(.94,1.08),1]))
KP=len(LT)
def pelillo(p,nn,di,largo,ancho,c_,alza=.35):# un pelo suelto: un solo triángulo, con la luz de la piel de debajo para que no salga negro
    global o_
    d_=nor(nor(di-nn*(di@nn))+nn*alza);la=nor(np.cross(nn,d_));ww=Wc[kd.query(p)[1]];id_=rng.random();LX.extend([p-la*ancho/2-nn*.0003,p+la*ancho/2-nn*.0003,p+d_*largo]);LN.extend([nor(nn*1.0-d_*.15)]*2+[nor(nn+d_*.3)]);LW.extend([ww]*3);LC.extend([c_*.8,c_*.8,c_*1.35]);LQ.extend([[64,int(255*x),int(255*v),int(255*id_)] for x,v in((0,0),(1,0),(.5,1))]);LT.append([o_,o_+1,o_+2]);o_+=3
def rala(m,num,sep):# como siembra, pero con más puntos y a ojo de rejilla: deprisa
    t_=T[(m[T].max(1)>.05)];ar=np.linalg.norm(np.cross(X[t_[:,1]]-X[t_[:,0]],X[t_[:,2]]-X[t_[:,0]]),axis=1);k=rng.choice(len(t_),num*4,p=ar/ar.sum());b=rng.dirichlet([1,1,1],num*4);C_=np.einsum('nk,nkc->nc',b,X[t_[k]]);w=np.einsum('nk,nk->n',b,m[t_[k]]);C_=C_[rng.random(len(C_))<w];q=np.floor(C_/sep).astype(int);C_=C_[np.unique(q,axis=0,return_index=True)[1]];print('ralo',len(C_));return C_
linea=np.clip(1-np.abs(y_-hl)/7,0,1)*(zf>-62)*(ore<.2)
for p in rala(linea,900,.0014):# el nacimiento del pelo, en la frente y las sienes
    l=loc(p);pelillo(p,nor(NN[kd.query(p,3)[1]].mean(0)),up*.8+ej*np.sign(l[0])*.5+rng.normal(size=3)*.5,rng.uniform(.008,.017),rng.uniform(.0008,.0014),PEL*rng.uniform(1.2,2.4)*np.array([1.05,1,.92]),alza=.5)
KP=len(LT)
for p in rala(np.clip(bar*1.15,0,1),2600,.0020):
    l=loc(p);nn=nor(NN[kd.query(p,3)[1]].mean(0));bi=l[1]>-64 and abs(l[0])<30;ch=l[1]<-78;di=-up+fr*.3+(ej*np.sign(l[0])*1.1 if bi else ej*np.sign(l[0])*(-.25 if l[1]<-60 else 0))+rng.normal(size=3)*.42
    pelillo(p,nn,di,rng.uniform(.009,.016) if ch else rng.uniform(.0055,.0095) if bi else rng.uniform(.006,.012),rng.uniform(.0011,.0021),PEL*rng.uniform(.9,2.3)*np.array([1.18,1,.80]),alza=rng.uniform(.25,.7))
for p in rala(np.clip(cej*1.1,0,1),760,.0010):
    l=loc(p);nn=nor(NN[kd.query(p,3)[1]].mean(0));pelillo(p,nn,ej*np.sign(l[0])+up*(.60-.024*(abs(l[0])-12))+rng.normal(size=3)*.12,rng.uniform(.006,.0095),rng.uniform(.0006,.0010),PEL*rng.uniform(1.0,2.0),alza=.18)
# el pelo se quita con el casco; la barba y las cejas, no
for nom,t_ in(('pelo',LT[:KP]),('barba',LT[KP:])):Pz.append((nom,np.array(LX),np.array(LN),np.array(LW),np.array(t_),np.array(LC),'pelo',np.array(LQ)))
# --- ojos: casquete de aros apretados delante, mirando al frente ---
ho=hu.index('head')
for O_ in(OL,OR):
    c,r=O_[:3]-fr*.0004,O_[3]*.985;an=np.radians([0,5,9,10.5,19,21.5,24,34,48,66,90]);nt=20;VX=[c+fr*r];VC=[[.004]*3]
    for a in an[1:]:
        for k in range(nt):
            b=k/nt*2*np.pi;VX.append(c+r*(fr*np.cos(a)+(ej*np.cos(b)+up*np.sin(b))*np.sin(a)));gr=np.degrees(a);VC.append([.004]*3 if gr<10 else [.075,.040,.018] if gr<20 else [.018,.010,.007] if gr<23 else [.36,.31,.27] if gr<50 else [.24,.17,.14])
    VT=[[0,1+k,1+(k+1)%nt] for k in range(nt)]
    for j in range(len(an)-2):
        for k in range(nt):a=1+j*nt+k;b=1+j*nt+(k+1)%nt;VT+=[[a,a+nt,b],[b,a+nt,b+nt]]
    VX=np.array(VX);w=np.zeros((len(VX),nh));w[:,ho]=1;Pz.append(('ojos',VX,nor(VX-c),w,np.array(VT),np.array(VC),'x',192))
print([(z[0],len(z[1]),len(z[4])) for z in Pz],'total',sum(len(z[4]) for z in Pz));pickle.dump(Pz,open('cabeza.pkl','wb'))
