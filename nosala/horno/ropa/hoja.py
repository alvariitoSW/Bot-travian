# 6.º paso: vello, mapa de relieve y relleno de bordes. Lee atlas.pkl, piel-cuerpo.npz (y cara.npz si está); escribe piel_c.webp y piel_n.webp en la carpeta de trabajo.
from lee import *;import pickle,os
from PIL import ImageDraw
from scipy.ndimage import distance_transform_edt,gaussian_filter
A_=pickle.load(open('atlas.pkl','rb'));Z=np.load('persona.npz',allow_pickle=True);fi,ba,TR,UN,REG,NR,DEN=A_['fi'],A_['ba'],A_['TR'],A_['UN'],A_['REG'],A_['NR'],A_['DEN'];P0=Z['P'];F=Z['F'];hn=list(Z['hu']);Ca=Z['Ca'];W=Z['W'];LAD=2048;J=lambda h:Ca[hn.index(h)]
z=np.load('piel-cuerpo.npz');H=z['H'].copy();C=z['C'].copy();MA=fi>=0;rg=REG[TR[fi[MA],0]];rng=np.random.default_rng(5)
to=np.load('tono.npy');br=rg==NR.index('brazo');C=C*(to*np.array([1.,.97,.95])/np.median(C[br],0));print('tono',to.round(3))
Rg=np.full(len(H),.60,np.float32);Rg[z['UNA']>.5]=.34
if os.path.exists('cara.npz'):
    q=np.load('cara.npz');m=np.isin(rg,[NR.index(k) for k in('orejas','nucai','nucad','pecho')]);C[m]=q['C'];H[m]=q['H'];Rg[m]=q['R']
# ---- vello: trazos finos que siguen el brazo y la pierna, dibujados al doble y reducidos ----
nor=lambda v:v/np.linalg.norm(v);V3=np.stack([F[TR[:,0],TR[:,j]] for j in(1,2,3)],1);X3=P0[V3];U3=A_['UT'];ar=.5*np.linalg.norm(np.cross(X3[:,1]-X3[:,0],X3[:,2]-X3[:,0]),axis=1);ce=X3.mean(1);fn=np.cross(X3[:,1]-X3[:,0],X3[:,2]-X3[:,0]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
EL,WR,KN,AN=J('lowerarm01.L'),J('wrist.L'),J('lowerleg01.L'),J('foot.L');fd=nor(J('finger3-1.L')-WR);tr=J('finger2-1.L')-J('finger5-1.L');tr=nor(tr-fd*(tr@fd));pal=np.cross(fd,tr);pal*=np.sign((J('finger3-3.L')-J('finger3-1.L'))@pal);RT=REG[TR[:,0]];r_=lambda k:RT==NR.index(k);dor=-(fn@pal)
tA=(ce-EL)@nor(WR-EL)/np.linalg.norm(WR-EL);dens=np.zeros(len(TR));dens[r_('brazo')]=(np.where(tA>0,1.9,.4)*(np.clip(dor*.9+.45,.06,1)))[r_('brazo')];mh=r_('mano')&((ce-WR)@fd<.085);dens[mh]=.6*np.clip(dor[mh],0,1);y=ce[:,1];dens[r_('pierna')]=np.where(y<KN[1]-.02,2.5*np.clip(.75+.35*fn[:,2],.3,1),1.7*np.clip(.65+.45*fn[:,2],.2,1)*np.clip((KN[1]+.33-y)/.2,.25,1))[r_('pierna')];dens*=np.where((np.abs(y-KN[1])<.035)&r_('pierna'),.25,1)
num=rng.poisson(dens*ar*1e4);print('pelos',num.sum());Q=2;im=Image.new('L',(LAD*Q,LAD*Q),0);dr=ImageDraw.Draw(im)
for t in np.where(num>0)[0]:
    E=np.stack([X3[t,1]-X3[t,0],X3[t,2]-X3[t,0]],1);Eu=np.stack([U3[t,1]-U3[t,0],U3[t,2]-U3[t,0]],1);inv=np.linalg.pinv(E);br=RT[t]!=NR.index('pierna')
    base=(nor(WR-EL)*.8-tr*.45) if br else np.array([0,-1.,0])+np.array([.25,0,0])*np.sign(ce[t,0]-KN[0])
    for _ in range(num[t]):
        a,b=rng.random(2);a,b=(a,b) if a+b<1 else (1-a,1-b);p=U3[t,0]+Eu@[a,b];d=nor(base+rng.normal(size=3)*.30);la=rng.uniform(.006,.0125)*(1 if RT[t]!=NR.index('mano') else .7);cu=rng.normal()*.5;L=[p]
        for k in range(4):v=Eu@(inv@(d*la/4));an=cu*.35;v=np.array([v[0]*np.cos(an)-v[1]*np.sin(an),v[0]*np.sin(an)+v[1]*np.cos(an)]);p=p+v;d=d+0;L.append(p);cu*=1.25
        L=[(x*Q,y_*Q) for x,y_ in L];op=rng.uniform(.45,1);dr.line(L[:3],fill=int(170*op));dr.line(L[2:],fill=int(90*op))
ve=np.asarray(im.resize((LAD,LAD),Image.BOX)).astype(np.float32)/255;v=np.clip(ve[MA]*1.5,0,.85);PEL=np.array([.040,.022,.013]);C=C*(1-v[:,None])+PEL*v[:,None];H=H+v*.05
# ---- la luz que no entra: tiñe de rojo oscuro los rincones ----
ao=np.asarray(Image.fromarray(np.load('sombra.npz')['ao']).resize((LAD,LAD),Image.BILINEAR))[MA];ao=np.clip(ao/.93,0,1);C=C*(np.array([.42,.31,.29])+(1-np.array([.42,.31,.29]))*ao[:,None]**np.array([1.1,1.35,1.4]));Rg=np.clip(Rg+(1-ao)*.25,.2,.95)
# ---- a imágenes ----
Hh=np.zeros((LAD,LAD),np.float32);Hh[MA]=H;Cc=np.zeros((LAD,LAD,3),np.float32);Cc[MA]=C;i=distance_transform_edt(~MA,return_distances=False,return_indices=True);Hh=Hh[i[0],i[1]];Cc=Cc[i[0],i[1]];Rr=np.full((LAD,LAD),.6,np.float32);Rr[MA]=Rg;Rr=Rr[i[0],i[1]];D_=np.zeros((LAD,LAD),np.float32);D_[MA]=np.array([DEN[k] for k in NR],np.float32)[rg];D_=D_[i[0],i[1]]
# oscurecido de los hoyos
hue=gaussian_filter(Hh,3)-Hh;Cc*=(1-np.clip(hue,0,.6)*.55)[...,None]
dx=(np.roll(Hh,-1,1)-np.roll(Hh,1,1))/2*D_/1000;dy=(np.roll(Hh,-1,0)-np.roll(Hh,1,0))/2*D_/1000;fu=1.0
Nn=np.stack([-dx*fu,-dy*fu,np.ones_like(dx)],-1);Nn/=np.linalg.norm(Nn,axis=-1,keepdims=True)
sr=lambda c:np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
im=Image.fromarray((np.clip(sr(Cc),0,1)*255+.5).astype(np.uint8));im.save('piel_c.png')
# v hacia arriba en la malla: la fila 0 de la hoja es v=0 y la textura se carga sin volteo
# el azul de la hoja de relieve no lleva la normal (se saca de las otras dos), sino el brillo
Nn[...,2]=Rr*2-1;Image.fromarray(((Nn*.5+.5)*255+.5).astype(np.uint8)).save('piel_n.png');im.save('piel_c.webp',quality=84,method=5);Image.open('piel_n.png').save('piel_n.webp',quality=86,method=5);print(os.path.getsize('piel_c.webp'),os.path.getsize('piel_n.webp'))
