# Medidas de la cara en milímetros desde el centro de los ojos, y por dónde crece cada pelo. Lo usan cara.py (lo pinta) y pelo.py (lo planta): si se toca aquí, cambian los dos.
import numpy as np
z=np.load('cab.npz');ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
OL,OR=z['l'],z['r'];E0=(OL[:3]+OR[:3])/2;ej=nor(OL[:3]-OR[:3]);up=np.array([0,1.,0]);up=nor(up-ej*(up@ej));fr=np.cross(ej,up);loc=lambda V:np.stack([(V-E0)@ej,(V-E0)@up,(V-E0)@fr],-1)*1000;mun=lambda a:a[...,0:1]*ej+a[...,1:2]*up+a[...,2:3]*fr
def globos():# el centro de cada globo, corregido hacia delante o hacia atrás hasta que el párpado de abajo quede a dos décimas; antes uno asomaba entre los párpados y el otro se hundía, y la mirada salía desigual
    R=[]
    for O in(OL,OR):
        L=(z['P']-O[:3])@np.stack([ej,up,fr],1)*1000;r=O[3]*1000*.985;m=(np.abs(L[:,0])<6)&(L[:,1]>-5.6)&(L[:,1]<-3.4)&(L[:,2]>7);m&=L[:,2]>L[m,2].max()-1.3;q=L[m].copy();q[:,1]+=.4;g=np.linspace(-4,4,161);d=np.array([np.percentile(np.linalg.norm(q-[0,0,a],axis=1),25) for a in g])-r;a=g[np.argmin(np.abs(d-.2))];R.append(np.r_[O[:3]+(fr*a-up*.4)/1000,O[3]])
    return R
def az(i,j,k):i,j,k=[v.astype(np.uint32) for v in(i,j,k)];h=i*np.uint32(374761393)+j*np.uint32(668265263)+k*np.uint32(873307306);h=(h^(h>>np.uint32(13)))*np.uint32(1274126177);return ((h^(h>>np.uint32(16)))&np.uint32(65535)).astype(np.float32)/65535
def rui(p,f,s=0):
    q=(p*f+s*17.31+1000).astype(np.float32);i=np.floor(q).astype(np.int32);u=q-i;u=u*u*(3-2*u);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+az(i[:,0]+a,i[:,1]+b,i[:,2]+c)*(u[:,0] if a else 1-u[:,0])*(u[:,1] if b else 1-u[:,1])*(u[:,2] if c else 1-u[:,2])
    return r
fbm=lambda p,f,s=0,o=3:sum(rui(p,f*2.1**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
linea=lambda ax,zf:np.where(zf>-53,np.interp(zf,[-52,-40,-32,-28,-19,-7,2,8,16],[-24,-23,-11,4,18,33,52,66,74])-3*np.exp(-(ax/10)**2)*(zf>16),np.where(zf>-104,14+(-62-zf)*-.2,-96.))
def zonas(X,N):# X en metros, N normal: devuelve cuánto hay de pelo, barba y ceja en cada punto, y las medidas
    q=loc(X);xs,y,zf=q[:,0],q[:,1],q[:,2];ax=np.abs(xs);nl=np.stack([N@ej,N@up,N@fr],1);fre=ss(-.1,.3,nl[:,2]);o=(rui(X,55,6)-.5)*9+(rui(X,190,7)-.5)*7
    ore=np.exp(-((zf+92)/22)**2-((y+22)/38)**2)*(ax>60)
    # nacimiento del pelo, medido en la lámina: frente, entrada de la sien, patilla, por encima de la oreja y nuca
    lin=linea(ax,zf);pel=ss(-5,6,y-lin+o)*(ore<.35)
    lab=np.exp(-(ax/25.5)**6-np.abs((y+71)/9)**4)*fre
    big=ss(-50,-56,y)*ss(34,27,ax)*ss(-67,-62,y)*(1-.75*np.exp(-(ax/3.2)**2))*fre           # bigote, con el surco del centro más ralo
    men=ss(-78,-86,y)*ss(44,32,ax)*fre;mos=np.exp(-(ax/6)**2-((y+82)/4)**2)*fre*.8
    lad=ss(-41,-66,y-np.maximum(0,ax-34)*.80+o*1.1)*ss(21,31,ax)*ss(-108,-62,zf)
    pat=np.exp(-((zf+60)/12)**4)*(ax>52)*ss(26,14,y)*ss(-66,-46,y+20)
    cue_=ss(-134,-112,y+o*.8)*ss(-106,-62,zf)
    bar=np.clip(np.maximum.reduce([big*.95,men,mos,lad,pat*.9]),0,1)*(1-ss(.35,.8,lab))*cue_*(ore<.5)*(ax<90)
    t=np.clip((ax-11)/38,0,1);yc=14.5+4.5*np.sin(t*2.35)-1.2*np.sign(xs);cej=np.exp(-np.abs((ax-30.5)/17.5)**6-((y-yc)/(3.6-1.5*t))**2)*ss(-.1,.2,nl[:,2])
    cs=np.exp(-((xs-31-(y-16)*.35)/1.5)**2)*(xs>0)*fre;cej=cej*(1-.9*cs)                      # la cicatriz que parte la ceja izquierda
    return dict(xs=xs,ax=ax,y=y,zf=zf,nl=nl,fre=fre,ore=ore,lin=lin,pel=pel,lab=lab,bar=bar,cej=cej,cs=cs,t=t)
