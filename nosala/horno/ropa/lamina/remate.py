# remate.py: el último repaso de las dos hojas de la cara, sobre cara?_c.png y cara?_n.png (de acaba.py): iguala el tono con los brazos, recupera el rojo del sol, pinta pelo corto bajo el nacimiento y las sienes, alisa la espalda de la oreja y, en la joven, suaviza ojeras y surcos. Escribe los .webp que usa monta.py.
from pinta import *
from scipy.ndimage import distance_transform_edt as edt
from zonas_ import linea
Q=np.load('hoja-cara.npz');MA=Q['MA'];L=1024;ii=edt(~MA,return_distances=False,return_indices=True)
def pl(v):a=np.zeros((L,L)+v.shape[1:],np.float32);a[MA]=v;return a[ii[0],ii[1]]
X=pl(Q['X']);N=pl(Q['N']);x,y,z_=X[...,0],X[...,1],X[...,2];ax=np.abs(x);OM=pl(esoreja(Q['X']).astype(np.float32))>.5
def az(i,j,k):i,j,k=[v.astype(np.uint32) for v in(i,j,k)];h=i*np.uint32(374761393)+j*np.uint32(668265263)+k*np.uint32(873307306);h=(h^(h>>np.uint32(13)))*np.uint32(1274126177);return ((h^(h>>np.uint32(16)))&np.uint32(65535)).astype(np.float32)/65535
def rui(P,s=0):
    q=(P+s*17.31+1000).astype(np.float32);i=np.floor(q).astype(np.int32);u=q-i;u=u*u*(3-2*u);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+az(i[...,0]+a,i[...,1]+b,i[...,2]+c)*(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2])
    return r
ex=lambda c,r,p=2:np.exp(-(np.abs((ax-c[0])/r[0])**p)-(np.abs((y-c[1])/r[1])**p))
# pelo corto bajo el borde: hebras de medio milímetro que bajan; por delante se deshacen
ORB=gaussian_filter(OM.astype(np.float32),1.);lin=linea(ax,z_);import nace;_d,_w=nace.dentro(Q['X'].astype(float),Q['N'].astype(float),CA,nace.mancha(),nace.rejilla(mueve));_l=(Q['X'][:,1]-linea(np.abs(Q['X'][:,0]),Q['X'][:,2]));d=pl(np.where(_w>.12,_d,np.clip(_l,-20,20)).astype(np.float32));# el nacimiento, el mismo que lleva la melena
n1=rui(X/9.,2);on=(n1-.5)*4+(rui(X/3.,3)-.5)*3;sien=ss(38,52,ax)*ss(-8,-22,z_);pat=ss(56,62,ax)*ss(-53,-59,z_)*ss(-80,-74,z_)*ss(-25,-12,y)
heb=rui(np.stack([(x+y*.18+n1*4)*1.5,y*.10,(z_-y*.12+n1*4)*1.5],-1),5);tem=ss(46,54,ax)*ss(12,20,y)*ss(70,58,y)*ss(-70,-60,z_);den=np.maximum.reduce([.42*ss(-7,-.5,d+on)+.58*ss(-.5+3*tem,3.5+5*tem,d+on),pat*.55,ss(-97,-104,z_)*ss(-62,-50,y+on)*(ax>50)])*(y>-62)*(1-ORB);pe=np.clip(den*1.25*(.35+.65*ss(.62-.5*den,.80-.5*den,heb)),0,1)[...,None]
# la espalda de la oreja y el rincón de detrás
_cv=np.unique(F[np.isin(REG,[NR.index(k) for k in('nucai','nucad','pecho')])]);_cv=_cv[(M[_cv,1]<-48)&(M[_cv,2]>-140)];cue=pl(ss(26,3,cKDTree(M[_cv]).query(Q['X'])[0]).astype(np.float32))# junto a la otra hoja, su mismo tono
esp=(OM|((ax>71)&(z_<-72)&(z_>-88)&(np.abs(y+16)<40)))&((N[...,2]<-.12)|(z_<-104));esp=gaussian_filter(esp.astype(np.float32),2.)[...,None];del_=OM&(N[...,2]>.1)
for n,jo in(('cara0',1),('cara1',0)):
    C=li(np.asarray(Image.open(n+'_c.png')).astype(np.float32)/255);B=np.asarray(Image.open(n+'_n.png')).astype(np.float32)/255
    piel=(den<.03)&~OM;l=C@np.array([.2126,.7152,.0722]);me=np.median(C[piel&(y<40)&(y>-50)],0);print(n,'tono antes',me.round(3))
    if jo:
        lo=np.log(np.maximum(l,2e-3));a=gaussian_filter(lo,7.)-gaussian_filter(lo,40.);oj=np.clip(ex((30,-17),(19,9),4)+.9*ex((30,-52),(13,26),4)*ss(-34,-40,y)+.8*ex((0,44),(48,22),4),0,1);k=(-np.minimum(a,0)*.75*oj);C=C*np.exp(k)[...,None];fi=gaussian_filter(lo,1.)-gaussian_filter(lo,7.);C=C*np.exp(-np.minimum(fi,0)*.55*oj)[...,None];B[...,:2]=.5+(B[...,:2]-.5)*(1-.55*oj)[...,None]
    # más bajo y con menos blancos: a pleno sol la cara no se lava ni queda más clara que los brazos
    l=C@np.array([.2126,.7152,.0722]);ref=l[piel&(y<40)&(y>-50)].mean();al=np.clip(np.log(np.maximum(gaussian_filter(l,4.),1e-3)/ref),0,1);C=C*(np.exp((-.15-.45*al)*(1-cue))[...,None])*(1+np.array([.03,0,-.07])*(1-cue)[...,None])
    ro=np.clip(1.0*np.exp(-(ax/11)**2-((y+22)/24)**2)*(z_>4)+.95*ex((41,-24),(17,13))+.35*ex((0,46),(44,16),4)+.35*OM,0,1)*(.65+.7*n1);C=C*np.exp(ro[...,None]*np.array([.07,-.15,-.12]))
    if del_.any():C=C*(1-esp)+np.median(C[del_],0)*np.array([.88,.80,.78])*(.93+.14*n1[...,None])*esp;B=B*(1-esp)+np.array([.5,.5,.60])*esp
    C=C*(1-pe)+np.array([.040,.029,.0195])*(.6+.9*heb[...,None])*(1-.62*ss(1,6,d))[...,None]*pe;B[...,2]=B[...,2]*(1-pe[...,0])+.80*pe[...,0]
    print('después',np.median(C[piel&(y<40)&(y>-50)],0).round(3),'mejilla para el párpado',np.median(C[piel&(ex((44,-10),(8,8))>.4)],0).round(4))
    Image.fromarray((np.clip(sr(C),0,1)*255+.5).astype(np.uint8)).save(n+'_c.webp',quality=88,method=5);Image.fromarray((np.clip(B,0,1)*255+.5).astype(np.uint8)).save(n+'_n.webp',quality=86,method=5);print(os.path.getsize(n+'_c.webp'),os.path.getsize(n+'_n.webp'))
np.savez('orejas.npz',l=ORE['l'],r=ORE['r'])
