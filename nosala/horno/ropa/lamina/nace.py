# nace.py: dónde hay pelo en la lámina. De cada vista saca la mancha del pelo (dentro de una zona marcada a mano) y dice, para cualquier punto de la piel, si le nace pelo. Lo usan melena.py, peina.py y remate.py.
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,binary_closing,binary_opening,label,binary_fill_holes,map_coordinates,distance_transform_edt as edt
_li=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);PXMM=2.06
ZONA={'f':[(20,40),(430,40),(430,300),(396,308),(376,345),(362,350),(352,300),(345,255),(330,215),(322,205),(120,205),(106,235),(102,300),(98,352),(84,350),(62,308),(20,320)],
 't':[(20,40),(430,40),(430,262),(398,232),(385,205),(355,195),(230,195),(205,222),(182,240),(150,262),(138,300),(128,345),(118,350),(112,322),(100,302),(70,303),(56,315),(54,370),(75,415),(112,415),(116,470),(80,480),(20,420)],
 'p':[(0,40),(440,40),(405,215),(330,205),(300,232),(262,262),(238,300),(218,360),(205,366),(196,345),(188,320),(168,300),(140,297),(112,310),(102,335),(106,370),(114,392),(112,425),(100,442),(90,470),(70,480),(0,470)]}
def mancha(f='joven.jpg'):
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255;R={}
    for i,k in enumerate('ftp'):
        v=a[:,448*i:448*i+448];Y=np.array([.2126,.7152,.0722]);l=_li(v)@Y;fo=np.median(v[5:40,5:440].reshape(-1,3),0);im=Image.new('L',(448,756),0);ImageDraw.Draw(im).polygon(ZONA[k],fill=255);z=np.asarray(im)>0
        lf=float(_li(fo)@Y);sat=v[...,0]-v[...,2];al=np.clip((lf*.80-l)/(lf*.45),0,1)*z;al=np.where((sat>.22)&(l>.10),0,al);m=al>.45;m=binary_closing(m,iterations=3)|m;lb,n=label(m);c=np.bincount(lb.ravel());c[0]=0;m=binary_fill_holes((c>400)[lb])
        g=binary_opening(m,iterations=4);bg=(np.abs(v-fo).max(2)<.085)&(v.max(2)-v.min(2)<.10);lb,n=label(binary_opening(bg,iterations=2));c=np.bincount(lb.ravel());c[0]=0;bg=binary_closing((c>3000)[lb]|g,iterations=5)
        d=np.where(bg,edt(bg),-edt(~bg))/PXMM# mm hacia dentro del pelo desde la piel (el borde contra el fondo no cuenta), sin los rizos sueltos
        R[k]=dict(m=m,g=g,d=d.astype(np.float32),l=l.astype(np.float32),v=v)
    return R
def rejilla(mueve):# la corrección de pinta.py, tabulada cada 4 px
    y,x=np.mgrid[0:756:4,0:448:4];p=np.stack([x.ravel(),y.ravel()],1).astype(float);G={k:(mueve(k,p)-p).reshape(*x.shape,2) for k in 'ftp'};return lambda k,q:q+np.stack([map_coordinates(G[k][...,c],[q[:,1]/4,q[:,0]/4],order=1,mode='nearest') for c in(0,1)],1)
def dentro(P,N,CA,R,mv=lambda k,p:p):# mm dentro (+) o fuera (-) del pelo, según la vista que mejor lo mira; el lado que no se ve (x>0) usa tres cuartos y perfil en espejo. Devuelve también cuánto se ve
    s=np.zeros(len(P));w=np.zeros(len(P))+1e-9;t=np.zeros(len(P))+1e-9
    for k,e in(('f',0),('t',0),('p',0),('t',1),('p',1)):
        Q=np.array([-1. if e else 1.,1,1]);c=CA[k];p=c.p(P*Q);D=P*Q-c.ojo();D/=np.linalg.norm(D,axis=1,keepdims=True);co=-((N*Q)*D).sum(1);v=np.clip((co-.22)/.5,0,1)**2*dict(f=2.5,t=1.8,p=.9)[k]
        if e:v=v*(P[:,0]>0)*.6
        if k=='p':v=v*np.clip((2-P[:,2])/22,0,1)*(1+1.8*np.clip((P[:,1]-22)/12,0,1)*np.clip((62-P[:,1])/12,0,1));p=p-np.stack([11*np.clip((P[:,2]+75)/35,0,1),0*v],1)# en el perfil, ceja y ojo de la lámina caen 11 px más atrás que en la cabeza: se mide desde la ceja
        p=mv(k,p);d=map_coordinates(R[k]['d'],[p[:,1]-.5,p[:,0]-.5],order=1,mode='nearest');o=v*1.;s+=o*d;t+=o;w+=v# las tres vistas no cuadran del todo en la sien: término medio, con más peso para las dos que coinciden
    c=lambda a,b,x:np.clip((x-a)/(b-a),0,1);return s/t+1.8*c(30,48,np.abs(P[:,0]))*c(0,10,P[:,1])*c(76,62,P[:,1])*c(-72,-60,P[:,2]),w# de frente la sien sale corta y de perfil larga: el reparto que menos se nota desde la cámara del juego
