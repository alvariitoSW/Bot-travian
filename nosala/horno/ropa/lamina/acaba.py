# acaba.py: repasa la hoja cosida (hoja-cara.npz): quita la luz gruesa que quede, borra los mechones que caen por la frente, y saca relieve y brillo. Escribe cara0_c/_n y cara1_c/_n (png y webp).
import sys,os;from pinta import *
from scipy.ndimage import grey_closing,maximum_filter,minimum_filter,percentile_filter,distance_transform_edt as edt
Q=np.load('hoja-cara.npz');MA=Q['MA'];L=MA.shape[0];ii=edt(~MA,return_distances=False,return_indices=True);ext=lambda a:a[ii[0],ii[1]]
def pl(v):
    a=np.zeros((L,L)+v.shape[1:],np.float32);a[MA]=v;return ext(a)
X=pl(Q['X']);N=pl(Q['N']);x,y,z_=X[...,0],X[...,1],X[...,2];ax=np.abs(x);g=lambda a,s:gaussian_filter(a,s)
g_3=lambda a,s:np.stack([g(a[...,k],s) for k in range(3)],-1)
nb=lambda a,w,s:np.stack([g(a[...,k]*w,s) for k in range(3)],-1)/np.maximum(g(w,s),1e-4)[...,None]
def az(i,j,k):i,j,k=[v.astype(np.uint32) for v in(i,j,k)];h=i*np.uint32(374761393)+j*np.uint32(668265263)+k*np.uint32(873307306);h=(h^(h>>np.uint32(13)))*np.uint32(1274126177);return ((h^(h>>np.uint32(16)))&np.uint32(65535)).astype(np.float32)/65535
def rui(f,s=0):
    q=(X/1000*f+s*17.31+1000).astype(np.float32);i=np.floor(q).astype(np.int32);u=q-i;u=u*u*(3-2*u);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+az(i[...,0]+a,i[...,1]+b,i[...,2]+c)*(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2])
    return r
fbm=lambda f,s=0,o=3:sum(rui(f*2.1**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
R1,R2,R3=rui(820,4),rui(1500,5),rui(430,8);GR=fbm(60,2);on=(rui(55,6)-.5)*9+(rui(190,7)-.5)*7
# nacimiento del pelo (mm): el mismo que usa pelo.py
from zonas_ import linea;lin=linea(ax,z_)
OM=np.zeros((L,L),bool);OM[MA]=esoreja(Q['X']);OM=ext(OM.astype(np.float32))>.5;OMs=g(OM.astype(np.float32),1.5)
PEL_=ss(-3,7,y-lin+on*.6)*(1-OMs)
PEL0=PEL_
_cv=np.unique(F[np.isin(REG,[NR.index(k) for k in('nucai','nucad','pecho')])]);_cv=_cv[(M[_cv,1]<-48)&(M[_cv,2]>-140)];CUE=pl(ss(20,2,cKDTree(M[_cv]).query(Q['X'])[0]).astype(np.float32));TCU=np.load(H+'tono.npy')# cerca de la junta con el cuello, su mismo tono
def repasa(e):
    global PEL_
    S=Q[e].astype(np.float32).copy();lu=S@np.array([.3,.59,.11],np.float32);_l=li(np.clip(np.stack([g(S[...,k],1.5) for k in range(3)],-1),0,1));_y=_l@np.array([.2126,.7152,.0722]);_r=_l[...,0]/(_l.sum(-1)+1e-4);sk0=np.maximum(ss(.045,.10,_y)*ss(.475,.525,_r),ss(.13,.22,_y)).astype(np.float32);sk=sk0*(Q[e+'c']>.5)*(y<lin+50);PEL_=PEL0*ss(-64,-78,z_)# donde la foto enseña piel, no se pinta cuero cabelludo
    # ---- frente: fuera los mechones del flequillo ----
    fz=ss(34,44,y)*ss(74,60,ax)*(N[...,2]>-.1)*(1-ss(4,9,y-lin));ref=g(percentile_filter(lu[::4,::4],72,17).repeat(4,0).repeat(4,1),6);osc=(lu<ref*.92)&(fz>.05);osc=maximum_filter(osc.astype(np.float32),7);w=(1-osc)*(y<lin-1);w=np.where(fz>.05,w,(PEL_<.03).astype(np.float32))
    li_=llena(S,w,(3,6,12,24,48));fino=S-np.stack([g(S[...,k],3.) for k in range(3)],-1);li_=li_+(R1[...,None]-.5)*.022+(R3[...,None]-.5)*.022
    k=g(np.where(fz>.05,1-w,0),2.0)[...,None];k=np.clip(k*1.6,0,1);S=S*(1-k)+li_*k
    # ---- las sienes: los pelos que las cruzan se funden con la piel de al lado; queda el grano ----
    tz=ss(47,58,ax)*ss(8,16,y)*ss(-90,-58,z_)*(1-OMs)*(1-.95*np.exp(-((ax-32)/23)**6-((y-15)/9)**4))*(1-PEL_);W_=((sk0>.9)&(ax<57)&(y>-34)&((y<8)|((y>25)&(y<46)))&~((ax>10)&(ax<56)&(y>-14)&(y<8))).astype(np.float32);lS=np.log(np.clip(S,.02,1));TT=nb(lS,W_,45);S=np.exp(lS+(TT-g_3(lS,5.))*tz[...,None]*.92-.35*np.clip(lS-g_3(lS,5.),-.5,.5)*tz[...,None])
    # ---- las orejas: fuera el pelo que se les proyecta encima ----
    ls=S@np.array([.3,.59,.11],np.float32);bue=(minimum_filter(ls,5)>.36)&OM;Se=llena(S,bue.astype(np.float32),(2,4,8,16));k=g(np.where(OM&~bue,1.,0.).astype(np.float32),1.6)*OM;S=S*(1-k[...,None])+Se*k[...,None]
    # ---- la luz gruesa: brillo de frente y pómulos fuera, sombra de los lados fuera; las cuencas se quedan algo hundidas ----
    lo=np.log(np.clip(li(S),2e-3,1));w=((PEL_<.05)&~((ax>13)&(ax<55)&(y>-12)&(y<30))&~((ax<29)&(y>-85)&(y<-62))&~((ax<19)&(y<-44)&(y>-56))).astype(np.float32);wb=w*(1 if e=='j' else (1-.85*ss(-30,-55,y)))
    fin=nb(lo,wb,17);an=nb(lo,wb,120);d=(fin-an);ll=d.mean(-1,keepdims=True);co=np.where(ll>0,.72,.50);ojo_=np.exp(-((ax-32)/25)**4-((y-4)/17)**4);nu=lo-ll*(co*(1-.75*ojo_[...,None]*(ll<0)))*np.clip(g(w,6)+.35,0,1)[...,None]
    cr=d-ll;nu=nu-cr*np.clip(ll*2.4,0,.6)*(cr[...,:1]<.0)# el brillo también roba color
    que=np.clip(np.exp(-(ax/13)**2-((y+18)/26)**2)+np.exp(-((ax-42)/20)**2-((y+24)/17)**2)+.6*np.exp(-(ax/22)**2-((y+40)/12)**2),0,1);ro=np.array([.085,-.075,-.045])*(1. if e=='j' else .75);nu=nu+ro*(que*(.55+.9*(GR-.2)))[...,None]# nariz y pómulos quemados del sol
    m_=nu.mean(-1);fr_=g(m_,3.)-g(m_,12.);zb=np.clip(np.exp(-(ax/15)**4-((y+22)/32)**4)+.7*np.exp(-(ax/40)**4-((y-46)/22)**4)+.6*np.exp(-((ax-42)/18)**4-((y+16)/12)**4),0,1);nu=nu-(np.clip(fr_,0,.5)*.75*zb)[...,None]
    s_=nu[...,0]-nu[...,2];nu[...,2]+=np.clip(s_-1.50,0,1)*.7;s_=nu[...,0]-nu[...,1];nu[...,1]+=np.clip(s_-.86,0,1)*.55# ni un naranja
    if e=='c':nu=nu-(.22*ss(-44,-60,y+.35*np.maximum(0,ax-30))*(1-np.exp(-(ax/27)**6-((y+73)/10)**4)))[...,None]
    C=np.exp(nu);return C,S
EX=.86
def acaba(e,TONO):
    C,S=repasa(e);l=np.log(np.clip(C.mean(-1),1e-3,1));ceja=np.exp(-((ax-32)/21)**6-((y-15.5)/8)**4);ojo=np.exp(-((ax-32)/17)**6-((y-0)/9)**4);labio=np.exp(-(ax/27)**6-((y+73)/10)**4)
    b1=l-g(l,1.3);b2=g(l,1.3)-g(l,4.);b3=g(l,4.)-g(l,11.);H=.055*np.clip(b1*7,-1,1)+.16*np.clip(b2*5,-1,1)+.30*np.clip(b3*3.0,-1,1);H*=(1-.55*ceja)*(1-.75*ojo)*(1-PEL_);viv=np.exp(-(ax/62)**6)*(y<62)*(1-PEL_)
    poro=ss(.62,.90,R1)*(.35+1.0*np.exp(-(ax/18)**2-((y+34)/20)**2)+.6*np.exp(-((ax-33)/18)**2-((y+28)/18)**2)+.25*ss(20,40,y));H-=.055*poro*viv*(1-labio)*(1-ojo);H+=(.035*(R2-.5)+.040*(R3-.5))*(1-.6*ojo);C=C*(1-.10*poro*viv*(1-labio))[...,None]*(1+.05*(R2-.5)+.05*(GR-.5))[...,None]
    # ---- el cuero bajo el pelo ----
    k=(PEL_*(.93+.05*ss(.45,.72,rui(1050,12))))[...,None];C=C*(1-k)+np.array([.030,.0195,.014])*k
    C=C*TONO
    if os.path.exists(f'corr-{e}.npy'):C=C*np.exp(np.load(f'corr-{e}.npy'))*(1-PEL_[...,None])+C*PEL_[...,None];lc=np.log(np.clip(C,2e-3,1));w=(PEL_<.05).astype(np.float32);C=np.exp(lc+(np.log(TCU/EX)-nb(lc,w,10))*(CUE*(1-PEL_))[...,None]*.9)# lo que faltaba para igualar la lámina con la misma luz (iguala.py)
    C=C*(1-(.62*ss(-97,-105,z_)*OMs)[...,None]*np.array([.85,1.,1.]))# la espalda de la oreja, en sombra
    C=C*EX# la luz del juego es más fuerte que la de la lámina
    gra=np.clip(1.05*np.exp(-(ax/11)**2-((y+30)/26)**2)+.60*np.exp(-(ax/34)**4-((y-44)/20)**4)+.55*np.exp(-((ax-40)/16)**2-((y+18)/11)**2)+.40*np.exp(-(ax/14)**2-((y+100)/9)**2),0,1);barba=ss(-38,-58,y+.35*np.maximum(0,ax-30))*(1-labio)*ss(-150,-110,y)
    des=np.clip(b2*6,0,1)*np.clip(np.exp(-((ax-42)/20)**2-((y+22)/16)**2)+np.exp(-(ax/9)**2-((y+12)/18)**2),0,1)# el pellejo levantado, mate
    R=.56-.19*gra+.10*barba+.08*(GR-.5)+.10*poro*viv+.22*des;R=R*(1-labio)+labio*(.42+.10*(R1-.5));R=np.clip(R+.30*PEL_,.28,.92);return C,H,R
def guarda(n,C,H,R,TR,UT):
    Hh=g(H.astype(np.float32),.45);DX=DENX;DY=DENY;dx=(np.roll(Hh,-1,1)-np.roll(Hh,1,1))/2*DX;dy=(np.roll(Hh,-1,0)-np.roll(Hh,1,0))/2*DY;n_=np.stack([-dx,-dy,np.ones_like(dx)],-1);n_/=np.linalg.norm(n_,axis=-1,keepdims=True);n_[...,2]=R*2-1
    hu=g(Hh,3)-Hh;C=C*(1-np.clip(hue_(hu),0,.5)*.5)[...,None]
    a=Image.fromarray((np.clip(sr(C),0,1)*255+.5).astype(np.uint8));b=Image.fromarray(((n_*.5+.5)*255+.5).astype(np.uint8));a.save(n+'_c.png');b.save(n+'_n.png');a.save(n+'_c.webp',quality=88,method=5);b.save(n+'_n.webp',quality=86,method=5);print(n,os.path.getsize(n+'_c.webp'),os.path.getsize(n+'_n.webp'))
hue_=lambda h:h*3
# texeles por milímetro en cada dirección, medidos en la propia hoja
_gx=np.gradient(X,axis=1);_gy=np.gradient(X,axis=0);DENX=np.clip(1/np.maximum(g(np.linalg.norm(_gx,axis=-1),3),.05),.8,8);DENY=np.clip(1/np.maximum(g(np.linalg.norm(_gy,axis=-1),3),.05),.8,8)
if __name__=='__main__':
    c=A_['C']
    for e,n in(('j','cara0'),('c','cara1')):guarda(n,*acaba(e,np.array([.90,.86,.84])),c['TR'],c['UT'])
