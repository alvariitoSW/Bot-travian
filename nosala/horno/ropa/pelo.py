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
PEL=np.array([.030,.0165,.0095]);col=mez(col,PEL*1.5,np.maximum(.94*pel,.80*bar));cej=np.exp(-((ax-29)/17)**4-((y_-(16+3*np.sin(np.clip((ax-12)/34,0,1)*2.6)))/4.2)**2)*fre;col=mez(col,PEL*1.6,.80*np.clip(cej,0,1))
ESC=np.load('escote.npz');niv=lambda V:np.linalg.norm((V-ESC['c'])/np.stack([np.full(len(V),ESC['r'][0]),np.where(V[:,2]>ESC['c'][2],ESC['r'][1],ESC['r'][2]),np.full(len(V),ESC['r'][3])],1),axis=1)-1
bajo_=X[T].mean(1)[:,1]<1.470;Tcu=T[bajo_&(X[T][:,:,1]>1.440).all(1)]
# el escote de la túnica sube hasta pegarse al cuello de verdad: una sola piel
Z=pickle.load(open('ropa.pkl','rb'));ie=[k for k,z_ in enumerate(Z) if z_[0]=='escote'][0];nom,XE,NE,WE,tE,cE,coE=Z[ie];XE=XE.copy();usE=np.unique(tE);kq=cKDTree(X[(X[:,1]>1.36)&(q[:,2]<40)]);iq=np.where((X[:,1]>1.36)&(q[:,2]<40))[0]
dE,j=kq.query(XE[usE],4);j=iq[j];w4=1/(dE+1e-4);w4/=w4.sum(1,keepdims=True);pj=(X[j]*w4[...,None]).sum(1);nj=nor((NN[j]*w4[...,None]).sum(1));pe=XE[usE]-nj*(((XE[usE]-pj)*nj).sum(1)-.0006)[:,None];kE=(ss(-.10,-.38,niv(XE[usE]))*ss(.05,.02,dE[:,0]))[:,None];XE[usE]=XE[usE]*(1-kE)+pe*kE
WE=WE.copy();WE[usE]=WE[usE]*(1-kE)+(Wc[j]*w4[...,None]).sum(1)*kE;N3=normales(XE,np.vstack([tE,Z[ie-1][4]]));N3[usE]=nor(N3[usE]*(1-kE)+nj*kE);Z[ie]=(nom,XE,N3,WE,tE,cE,coE);pickle.dump(Z,open('ropa2.pkl','wb'))
Pz=[]
# --- casquete: la cabeza, unos milímetros por fuera, con bultos de mechón ---
kp=(pel[T]>.45).all(1);tc=T[kp];u,i=np.unique(tc,return_inverse=True);tc=i.reshape(-1,3);bb=lazos_(tc,len(u)) if 0 else borde(tc,len(u));d=np.where(bb,0.,99.);Ac=adj(tc,len(u))
if 1:pass
for _ in range(9):d=np.minimum(d,np.minimum.reduceat(d[Ac.indices]+.006,Ac.indptr[:-1]))
dt=np.zeros(n);dt[u]=d;Pz+=[('cuello2',X,NN,Wc,Tcu,col,'x',255),('cara',X,NN,Wc,T[~bajo_&~((dt[T]>.010).all(1)&kp)],col,'x',255)]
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
for p in siembra(np.where(bar>.5,1.,0)*(zf>-72),.0078,'barba'):
    l=loc(p);nn=nor(NN[kd.query(p,3)[1]].mean(0));di=-up+fr*.25+ej*np.sign(l[0])*(-.15 if l[1]>-66 else .0)+(ej*np.sign(l[0])*.9 if l[1]>-64 and abs(l[0])<28 else 0)+rng.normal(size=3)*.22;mechon(p,nn,di,(rng.uniform(.017,.026) if l[1]<-60 else rng.uniform(.011,.016)),rng.uniform(.0044,.0066),rng.uniform(.1,.40),rng.uniform(.0028,.0058),PEL*rng.uniform(.8,1.7),seg=2)
for p in siembra(np.where(cej>.5,1.,0),.0042,'cejas'):
    l=loc(p);nn=nor(NN[kd.query(p,3)[1]].mean(0));mechon(p,nn,ej*np.sign(l[0])+up*(.55-.022*(abs(l[0])-12)),.0095,.0026,.02,.0009,PEL*rng.uniform(1.1,1.7),seg=1)
Pz.append(('pelo',np.array(LX),np.array(LN),np.array(LW),np.array(LT),np.array(LC),'pelo',np.array(LQ)))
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
if __name__=='__main__':
    L=[(a,b,t,np.sqrt(np.clip(c*1.2,0,1))) for _,a,b,w,t,c,co,ti in Pz]+[(a,b,c,np.outer(k,[.5,.15,.12])) for n_,a,b,W_,c,k,co in Z if n_ in('torso','cuello')]+[(XE,Z[ie][2],tE,np.tile(np.sqrt(P1*1.2),(len(XE),1)))]
    L=[(a,b,c[(a[c][:,:,1]>1.36).all(1)],k) for a,b,c,k in L];guarda([dib(L,gi=a,y0=1.38,y1=1.82,S=560,AL=700) for a in(0,.8,1.57,3.14)],'cab2.jpg')
