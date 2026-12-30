# melena.py: el pelo de la lámina como volumen. La silueta de las tres vistas dice cuánto abulta sobre el cráneo; la foto de cada vista, qué rizo hay en cada sitio; lo que no se ve (coronilla y nuca) se cose con trozos de lo que sí.
# El nacimiento lo dice nace.py. Escribe melena.npz (malla en el sistema de la cabeza del juego) y melena.png (dibujo: rojo y verde, lo claro; alfa, el recorte).
import os,sys;AQ=os.path.dirname(os.path.abspath(__file__));H_=os.environ.get('HORNO',AQ+'/../horno');os.chdir(H_);sys.path.insert(0,H_)
import zonas as Zo
os.chdir(AQ);sys.path.insert(0,AQ)
import pinta as pi
from pinta import *
from scipy.spatial import cKDTree;from scipy.ndimage import gaussian_filter1d,median_filter;from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator;from scipy.ndimage import distance_transform_edt as edt,binary_erosion,binary_dilation,binary_opening
import scipy.sparse as sp
import nace;NA=nace.mancha();MV=nace.rejilla(mueve);LP=576;rng=np.random.default_rng(5)
X=Zo.z['P'].astype(float);TC=Zo.z['T'];ix_=Zo.z['idx'];Mh=M[ix_].astype(float)
# del cuerpo a la lámina: giro, escala y traslado
NX=Zo.nor(normales(X,TC));q=Zo.zonas(X,NX);cr=(q['y']>-60)&(q['ore']<.5);a=X[cr];b=Mh[cr];ca,cb=a.mean(0),b.mean(0);U,S_,Vt=np.linalg.svd((a-ca).T@(b-cb));D_=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);RG=U@D_@Vt;es=(S_*np.diag(D_)).sum()/((a-ca)**2).sum();aM=lambda P:(P-ca)@RG*es+cb;deM=lambda P:(P-cb)/es@RG.T+ca
print('encaje cabeza-lámina mm',np.linalg.norm(aM(a)-b,axis=1).mean().round(3),'escala',round(es,2),flush=True)
# ---- la zona: el pelo y un dedo más por la frente, para que quepa el flequillo ----
lin,y_,zf,ax,ore=q['lin'],q['y'],q['zf'],q['ax'],q['ore'];mar=np.where(zf>-20,np.interp(ax,[0,40,62],[27,24,12]),np.where(zf>-58,11,6));ear_=np.isin(ix_,np.r_[np.asarray(ORE['l']),np.asarray(ORE['r'])]);or2=np.exp(-((zf+92)/np.where(zf<-92,11.,18.))**2-((y_+24)/29)**2)*(ax>60);den=np.where(ear_|(or2>.30),-9.,y_-lin+mar)
or2_=lambda P:np.exp(-(((q_:=deM(P)-Zo.E0)@Zo.fr*1000+92)/np.where(q_@Zo.fr*1000<-92,11.,18.))**2-((q_@Zo.up*1000+24)/29)**2)*(np.abs(q_@Zo.ej)*1000>60)
kp=(den[TC]>0).all(1);tc=TC[kp];u,i=np.unique(tc,return_inverse=True);tc=i.reshape(-1,3);Pb=aM(X[u]);n0=len(u)
import scipy.sparse.csgraph as cg
# suaviza la normal: el pelo sale del cráneo, no de cada bulto
def ady(t,n):e=np.unique(np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);g=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr();return g+g.T,e
def sub(P,t,*otros):
    A,e=ady(t,len(P));k={(a,b):len(P)+i for i,(a,b) in enumerate(e)};f=lambda V:np.vstack([V,(V[e[:,0]]+V[e[:,1]])/2]);m=lambda a,b:k[(min(a,b),max(a,b))];T2=[]
    for a,b,c in t:x,y,z_=m(a,b),m(b,c),m(c,a);T2+=[[a,x,z_],[x,b,y],[z_,y,c],[x,y,z_]]
    return f(P),np.array(T2),*[f(o) for o in otros]
Nb=NX[u]@RG;A_a,_=ady(tc,n0)
for _ in range(14):Nb=nor(Nb+A_a@Nb)
Pb,tc,Nb,Du,Hl=sub(Pb,tc,Nb,den[u][:,None],(y_-lin)[u][:,None]);Nb=nor(Nb);Du=Du[:,0];n=len(Pb);Ad,ed=ady(tc,n);gr=np.asarray(Ad.sum(1))[:,0]
cu=np.bincount(np.sort(np.vstack([tc[:,[0,1]],tc[:,[1,2]],tc[:,[2,0]]]),1)@[1,n],minlength=1);ek=np.sort(np.vstack([tc[:,[0,1]],tc[:,[1,2]],tc[:,[2,0]]]),1);k_,c_=np.unique(ek,axis=0,return_counts=True);bo=np.zeros(n,bool);bo[k_[c_==1].ravel()]=True
G=sp.coo_matrix((np.linalg.norm(Pb[ed[:,0]]-Pb[ed[:,1]],axis=1),(ed[:,0],ed[:,1])),(n,n)).tocsr();db=cg.dijkstra(G,directed=False,indices=np.where(bo)[0],min_only=True)# mm al borde
# ---- cuánto abulta: de la piel hacia fuera, hasta salirse de la silueta de alguna vista ----
gt=np.arange(0,46,.5);hu=np.full(n,99.);ti=np.zeros(n);sd_=np.zeros(n);sw_=np.zeros(n)+1e-6
for k,esp in(('f',0),('t',0),('p',0),('f',1),('t',1),('p',1)):
    c=CA[k];su=SUJ[k,'j'][0].astype(np.float32);d=np.zeros(n);viv=np.ones(n,bool);Q=np.array([-1 if esp else 1,1,1.])
    for g in gt:
        p=c.p((Pb+Nb*g)*Q);s=map_coordinates(su,[p[:,1]-.5,p[:,0]-.5],order=1,mode='nearest');viv&=s>.5;d[viv]=g
    e=c.ojo();ve=nor(e-(Pb+Nb*d[:,None])*Q);co=np.abs((ve*(Nb*Q)).sum(1));m=d<hu;ti=np.where(m,(co<.38)&(d<40),ti);hu=np.minimum(hu,d);w=ss(.42,.05,co)*(d<40)*(1.6 if k=='f' else 1);sd_+=w*d;sw_+=w
ti=ti.astype(bool);me_=sd_/sw_;hu=np.where((sw_>.25)&(Pb[:,1]>20),.25*hu+.75*np.minimum(me_,hu+10),hu);t=np.where(ti,hu,14.);L_=sp.diags(1/np.maximum(gr,1))@Ad
for _ in range(400):t=np.where(ti,.6*hu+.4*t,L_@t);t=np.minimum(t,hu)
cap=np.interp(Pb[:,1],[-40,0,30,70,100],[9,12,16,24,30]);t=np.minimum(t+1.6*ss(60,95,Pb[:,1]),cap)-.8
for _ in range(10):t=.4*t+.6*(L_@t)
fr_=(np.abs(Pb[:,0])<66)&(Pb[:,2]>-30);t=np.maximum(t,.8);t=.7+(t-.7)*ss(0,np.where(fr_,26,17),db)**.8
# el nacimiento, medido en la lámina, y la corona de rizos: lo que falta o sobra hasta la silueta, repartido con suavidad
DN,vi_=nace.dentro(Pb,Nb,CA,NA,MV);yl=Hl[:,0];DN=np.where(vi_>.10,DN,np.minimum(yl-14,30.));DN=np.where(or2_(Pb)>.30,-9,DN);co_=np.zeros(n);cw_=np.zeros(n)
for k in 'ftp':
    gs=gaussian_filter((NA[k]['g']|(SUJ[k,'j'][0]&(np.arange(756)[:,None]>330))).astype(np.float32),2.)
    for e in(1.,-1.):
        Q=np.array([e,1,1.]);c=CA[k]
        if e<0 and k=='f':continue
        P_=(Pb+Nb*t[:,None])*Q;D_v=nor(P_-c.ojo());cs=np.abs((D_v*(Nb*Q)).sum(1));w=ss(.30,.05,cs)*(DN>2.5)*(1 if e>0 else .6);g_=np.arange(-9,14,.5);cor=np.full(n,-9.);viv=np.ones(n,bool)
        for g in g_:p=c.p(P_+Nb*Q*g);s=map_coordinates(gs,[p[:,1]-.5,p[:,0]-.5],order=1,mode='nearest');viv&=s>.5;cor[viv]=g
        w=w*(cor<13);co_+=w*cor;cw_+=w
an_=cw_>.15;cr_=np.where(an_,co_/np.maximum(cw_,1e-6),0);L2=sp.diags(1/np.maximum(gr,1))@Ad
for _ in range(500):cr_=np.where(an_,.5*cr_+.5*np.clip(co_/np.maximum(cw_,1e-6),-9,13),L2@cr_)
for _ in range(24):cr_=.5*cr_+.5*(L2@cr_)
cr_-=(-.4+3.2*ss(-100,-140,Pb[:,2]))*ss(4,14,DN)# lo que luego levantan los mechones
_ta=np.isin(Zo.z['idx'],np.load(H_+'/tapa.npy')) if os.path.exists(H_+'/tapa.npy') else np.zeros(len(X),bool);lib=ss(5,15,cKDTree(aM(X[~_ta])).query(Pb)[0]);t=np.maximum(t+cr_,1.2-5.5*lib);# donde el cráneo va recortado (no se ve nunca), el pelo puede meterse hasta la silueta de la lámina
rap=ss(-2,np.where(fr_,13,16),DN)**.7;t=np.where(DN>-1,1.2+(t-1.2)*rap,1.);print('corrige mm',np.percentile(cr_[DN>6],[5,50,95]).round(1),flush=True)
print('puntos',n,'triángulos',len(tc),'grueso mm',np.percentile(t,[5,25,50,75,95]).round(1),'topados',ti.mean().round(2),flush=True)
S0=Pb+Nb*t[:,None]
# ---- el dibujo: media cabeza en un disco visto desde la sien; la otra media, en espejo ----
CC=np.array([0,28.,-92.]);V=nor(S0-CC);xa=np.abs(V[:,0]);r=np.arccos(np.clip(xa,-1,1))/(np.pi/2);h=np.maximum(np.hypot(V[:,1],V[:,2]),1e-6);uv=np.stack([r*V[:,2]/h,-r*V[:,1]/h],1);mi,ma=uv.min(0),uv.max(0);uv=(uv-mi)/(ma-mi).max()*(LP-14)/LP+7/LP
iz=S0[:,0]<=1.;gx,gy=np.meshgrid((np.arange(LP)+.5)/LP,(np.arange(LP)+.5)/LP);g=np.stack([gx.ravel(),gy.ravel()],1);TXm=np.zeros((LP,LP),bool)
from PIL import Image,ImageDraw
im=Image.new('L',(LP,LP),0);d=ImageDraw.Draw(im);[d.polygon([tuple(uv[j]*LP) for j in f],fill=255) for f in tc if iz[f].all()];TXm=np.asarray(im)>0
P3=np.where(np.isnan(p_:=LinearNDInterpolator(uv[iz],S0[iz])(g)),NearestNDInterpolator(uv[iz],S0[iz])(g),p_);N3=nor(NearestNDInterpolator(uv[iz],Nb[iz])(g));DB=np.nan_to_num(LinearNDInterpolator(uv[iz],db[iz])(g)).reshape(LP,LP);HL=np.nan_to_num(LinearNDInterpolator(uv[iz],Hl[iz,0])(g)).reshape(LP,LP)
m=TXm.ravel();lum=lambda c:c@np.array([.2126,.7152,.0722]);ble=lambda a,w,s:gaussian_filter(a*w,s)/np.maximum(gaussian_filter(w.astype(float),s),1e-4);LU=[];WE=[];SK=[];CO=[]
for k in 'ftp':
    C,v,cv,p=capa_(P3[m],N3[m],k,'j');w=v*ss(.12,.55,cv)**1.3*(1.15 if k=='p' else 1);l=lum(C);a=np.zeros((LP,LP));a[TXm]=l;b=np.zeros((LP,LP));b[TXm]=w;LU.append(a);WE.append(b);s=C[:,0]/(C.sum(1)+1e-4);a=np.zeros((LP,LP));a[TXm]=s;SK.append(a);CO.append(C[(l<.12)&(w>.4)])
LU,WE=np.stack(LU),np.stack(WE);W=np.stack([gaussian_filter(w,4.) for w in WE])*(WE>.02);W=W**5;su=W.sum(0);LL=(LU*W).sum(0)/np.maximum(su,1e-12);VI=WE.max(0);co=(VI>.20)&TXm
# piel u oreja donde debería haber pelo: fuera; en el borde, en cambio, la piel manda en el recorte
piel=(gaussian_filter(LL,2.2)>.20)&(HL>58);VI=WE.max(0);SKm=(np.stack(SK)*W).sum(0)/np.maximum(su,1e-12);sk_=np.maximum(ss(.045,.10,LL)*ss(.475,.525,SKm),ss(.13,.22,LL));ref=np.clip(ble(LL,((sk_>.9)&(VI>.1)).astype(float),12.),.08,.5);k_=ss(46,62,HL);AL=np.where(VI>.10,np.clip(1-sk_,0,1)*(1-k_)+k_,ss(0,14,HL));bor=(HL<50)|(DB<9);SIE=np.zeros((LP,LP));SIE[TXm]=ss(48,56,np.abs(P3[m,0]))*ss(8,16,P3[m,1])*ss(66,56,P3[m,1])*ss(-66,-56,P3[m,2]);DT=np.full((LP,LP),-9.);DT[TXm]=np.nan_to_num(LinearNDInterpolator(uv[iz],DN[iz])(g)[m],nan=-9.);_d,_w=nace.dentro(P3[m]-N3[m]*np.nan_to_num(LinearNDInterpolator(uv[iz],t[iz])(g)[m])[:,None],N3[m],CA,NA,MV);DT[TXm]=np.where((_w>.25)&(DT[TXm]>-8.5),_d,DT[TXm]);co&=DT>2.5;co&=~(piel&~bor);co=binary_erosion(co,iterations=2)|(co&bor)
_lg=np.log(np.clip(LL,.004,.5));_h=_lg-ble(_lg,co,3.5);_c=np.sqrt(ble(_h*_h,co,7.));print('dibujo',np.percentile(_c[co],[5,25,50,75]).round(3));co=co&(_c>np.percentile(_c[co],30));co=binary_erosion(binary_dilation(co,iterations=3),iterations=3)&co|binary_opening(co,iterations=4);lo=np.log(np.clip(LL,.004,.5));osc=(LL<.075)&(VI>.05);SKm=(np.stack(SK)*W).sum(0)/np.maximum(su,1e-12);des=np.where(AL<.98,np.clip((LL-(1-AL)*ref)/np.maximum(AL,.25),.011,.046),np.clip(LL,.006,.12));lo=np.where(bor,np.log(des),lo)
med=ble(lo,co,34);lo2=np.where(co,lo-med*.8,0);sd=lo2[co].std();print('contraste',sd.round(2),'visto',(co.sum()/TXm.sum()).round(2),flush=True)
# ---- lo que ninguna vista enseña: se cose con trozos de 28 mm de lo que sí, eligiendo el que mejor casa ----
B,OV=56,18;src=binary_erosion(co&(DB>16)&(VI>.42),iterations=2);uso=np.zeros(0,int);US=[];IS=np.pad(src.astype(np.int32).cumsum(0).cumsum(1),((1,0),(1,0)));full=IS[B:,B:]-IS[:-B,B:]-IS[B:,:-B]+IS[:-B,:-B];cy,cx=np.where(full>=B*B*.97);print('sitios de donde copiar',len(cy),flush=True)
he=co.copy();O=lo2.copy();falta=TXm&~co;st=B-OV
from numpy.lib.stride_tricks import sliding_window_view
bl=[(y,x) for y in range(0,LP-B+1,st) for x in range(0,LP-B+1,st)]+[(LP-B,x) for x in range(0,LP-B+1,st)]+[(y,LP-B) for y in range(0,LP-B+1,st)]
bl=sorted(bl,key=lambda b:-he[b[0]:b[0]+B,b[1]:b[1]+B].sum()*(falta[b[0]:b[0]+B,b[1]:b[1]+B].any()))
pend=[b for b in bl if falta[b[0]:b[0]+B,b[1]:b[1]+B].any()]
while pend:
    j=max(range(len(pend)),key=lambda j:he[pend[j][0]:pend[j][0]+B,pend[j][1]:pend[j][1]+B].sum());y,x=pend.pop(j);h_=he[y:y+B,x:x+B];
    if h_.all() or not (falta&~he)[y:y+B,x:x+B].any():continue
    c=rng.choice(len(cy),min(700,len(cy)),replace=False);cand=np.stack([lo2[cy[q]:cy[q]+B,cx[q]:cx[q]+B] for q in c]);co_=((cand-O[y:y+B,x:x+B])**2*h_).sum((1,2))/max(h_.sum(),1);co_=co_*np.array([1+2.5*sum(np.exp(-((cy[q]-a)**2+(cx[q]-b)**2)/2/22**2) for a,b in US) for q in c]);q=np.argsort(co_)[rng.integers(3)];US.append((cy[c[q]],cx[c[q]]));N_=cand[q];dd=edt(h_) if h_.any() and not h_.all() else np.zeros((B,B));f=1-np.clip(dd/6,0,1) if h_.any() else np.ones((B,B));O[y:y+B,x:x+B]=np.where(h_,O[y:y+B,x:x+B]*(1-f)+N_*f,N_);he[y:y+B,x:x+B]=True
# por fuera de lo pintado, se estira el borde (para que no sangre al reducir)
i=edt(~(TXm&he),return_distances=False,return_indices=True);O=O[i[0],i[1]];AL=ss(-2.2,1.4,gaussian_filter(DT,1.5)-3.5*SIE+np.clip(O,-1.5,1.5)*1.6)*ss(.6,2.5,DB);j=edt(~binary_erosion(TXm,iterations=1),return_distances=False,return_indices=True);AL=AL[j[0],j[1]]
R=np.exp(np.clip((O-np.median(O[TXm]))*.82,-1.9,1.35));f=lambda x:(.20+1.62*x)*(.35+.80*x);tx=np.linspace(0,1,512);x=np.interp(np.clip(R*.62,f(0),f(1)),f(tx),tx)
im=np.stack([x,x,np.zeros_like(x),AL],-1);Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8),'RGBA').save('melena.png')
# el rizo también abulta: lo claro, hacia fuera
gO=gaussian_filter(np.where(TXm,O,0),5.);gu=map_coordinates(gO,[uv[:,1]*LP-.5,uv[:,0]*LP-.5],order=1,mode='nearest');gu/=gO[TXm].std();S1=S0+Nb*(np.clip(gu,-2,2)*1.5*ss(5,22,db))[:,None]
Ns=nor(Nb+.55*normales(S1,tc)*np.sign((normales(S1,tc)*Nb).sum(1,keepdims=True)))
COL=np.concatenate(CO).mean(0);print('color medio del pelo',COL.round(4))
from scipy.ndimage import minimum_filter;al_=map_coordinates(minimum_filter(AL,11),[uv[:,1]*LP-.5,uv[:,0]*LP-.5],order=1,mode='nearest');tc=np.stack([tc[0::4,0],tc[1::4,1],tc[2::4,2]],1);kk_=(DN[tc]>-4.).any(1)# la malla, sin partir: va debajo de los mechones
print('triángulos que quedan',kk_.sum());np.savez('melena.npz',den=DN.astype(np.float32),Nb=nor(Nb@RG.T).astype(np.float32),al=al_.astype(np.float32),hl=Hl[:,0].astype(np.float32),col=COL,P=deM(S1).astype(np.float32),N=nor(Ns@RG.T).astype(np.float32),uv=uv.astype(np.float32),T=tc[kk_],db=db.astype(np.float32),piel=deM(Pb).astype(np.float32),t=t.astype(np.float32),base=u);print('ACABADO')
