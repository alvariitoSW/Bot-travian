# ajusta.py: lleva la cabeza de MakeHuman a la persona de la lámina. 1) cámaras y pesos de las formas; 2) desplazamiento suave por puntos y siluetas. Escribe ajuste.npz (M: malla en mm, cam: cámaras).
from base import *;from prueba1 import dib,im as PIELMH;from PIL import Image;import subprocess,sys,os
from scipy.optimize import least_squares,lsq_linear
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
import scipy.sparse as sp;from scipy.sparse.linalg import splu
LJ=np.asarray(Image.open('joven.jpg').convert('RGB')).astype(float);VX={'f':0,'t':448,'p':896};mj=np.load('mj.npz');MK={k:mj[k][:,:2]-[VX[k],0] for k in 'ftp'}
FO=[l for d in('head','forehead','eyebrows','eyes','nose','mouth','chin','cheek','neck','asym') for l in sorted(os.path.basename(x)[:-10] for x in glob.glob(TD+d+'/*.target.gz')) if 'asymm' not in l]
DI={os.path.basename(x)[:-10]:os.path.basename(os.path.dirname(x)) for x in glob.glob(TD+'*/*.target.gz')}
if not os.path.exists('formas.npy'):np.save('formas.npy',np.stack([tg(DI[f]+'/'+f)[:N0] for f in FO]).astype(np.float32))
B=np.load('formas.npy').astype(float);print('formas',len(FO))
ed=[np.stack([tg('macrodetails/caucasian-male-'+a)[:N0] for a in('young','old')])]
# ---- siluetas de la lámina ----
def contorno(m,s=1.2):# máscara → puntos y normales (hacia fuera) del borde
    g=gaussian_filter(m.astype(float),s);gy,gx=np.gradient(g);n2=gx*gx+gy*gy;ok=(np.abs(g-.5)<.22)&(n2>1e-4);y,x=np.where(ok);gg=np.stack([gx[ok],gy[ok]],1);p=np.stack([x+.5,y+.5],1)-(g[ok]-.5)[:,None]*gg/n2[ok][:,None];return p,-gg/np.sqrt(n2[ok])[:,None]
def masc(k):
    a=LJ[:,VX[k]:VX[k]+448];sat=a.max(2)-a.min(2);f=np.median(a[5:40,5:440].reshape(-1,3),0);return (np.abs(a-gaussian_filter(np.where(np.ones_like(a)>0,a,a),0)*0-f).max(2)>16)|(sat>22)
SI={}
for k,reg in dict(f=lambda x,y:((y>420)&(y<548)&((x<150)|(x>320))),t=lambda x,y:((x>250)&(y>238)&(y<552))|((x<130)&(y>478)&(y<545)),p=lambda x,y:((x>255)&(y>222)&(y<585)&~((y>268)&(y<292)))|((x<100)&(y>490)&(y<568))).items():
    p,n=contorno(masc(k));m=reg(p[:,0],p[:,1]);SI[k]=(p[m],n[m]);print(k,'silueta',m.sum())
# el cráneo va por dentro del pelo: su silueta, metida hacia dentro lo que abulta el pelo
CR={}
for k,(cx,reg) in dict(f=(224,lambda x,y:y<285),t=(224,lambda x,y:(y<285)&(x<255)),p=(190,lambda x,y:(y<440)&(x<235))).items():
    m=gaussian_filter(masc(k).astype(float),7)>.5;p,n=contorno(m,4.);ok=reg(p[:,0],p[:,1])&(p[:,0]>4)&(p[:,1]>4);p,n=p[ok],n[ok];up=np.clip(-n[:,1],0,1);g={'f':17+11*up,'t':18+10*up,'p':22+7*up}[k];CR[k]=(p-n*np.asarray(g)[:,None],n)
W0_,H0_=448,600
def rend(M,cam,k,e=1.5):
    Es=Esc(M,T[TK]);N=normales(M,T);MM=np.vstack([M,M0[N0:]+OJ_(M)]);im=dib(cam.q,W0_,H0_,e,MM,Es,N);return im,Es
def OJ_(M):return np.zeros(3)
def detecta(ims):
    for k,i in ims.items():Image.fromarray(i).save(f'_r{k}.png')
    r=subprocess.run(['../py/mp/bin/python','-c',"import numpy as np;from marcas import marca;from PIL import Image\nR={}\nfor k in 'ft':\n    im=Image.open(f'_r{k}.png').convert('RGB');L=marca(im,(0,45,im.width,im.height),1)\n    if L is not None:R[k]=L\nnp.savez('_mr.npz',**R)"],capture_output=True,text=True)
    if r.returncode:print(r.stderr[-600:])
    z=np.load('_mr.npz');return {k:z[k][:,:2]/1.5 for k in z.files}
VI={'f':1.,'t':1.,'p':.0}
def puntos(M,CA,L):# puntos de la malla que hay debajo de cada marca
    R={}
    for k in L:
        Es=Esc(M,T[TK]);O,D=CA[k].rayos(L[k]);t,b,_=Es.tira(O,D);N=normales(M,T);ok=t>=0;tt=TK[np.maximum(t,0)];n=nor(np.einsum('nk,nkc->nc',b,N[T[tt]]));co=-(n*D).sum(1);R[k]=(tt,b,ok&(co>.25))
    return R
sil_reg={}
def silu(M,CA,k,e=1.5):# borde de la malla en la vista: punto 2D, normal, triángulo y baricéntricas
    w_,h_=int(W0_*e),int(H0_*e);U=malla(w_,h_,0,0,e);O,D=CA[k].rayos(U);Es=Esc(M,T[TK]);t,b,_=Es.tira(O,D);m=(t>=0).reshape(h_,w_);p,n=contorno(m,1.5);q=p-n*1.6;ix=np.clip(q[:,1].astype(int),0,h_-1)*w_+np.clip(q[:,0].astype(int),0,w_-1);ok=t[ix]>=0;return p[ok]/e,n[ok],TK[t[ix][ok]],b[ix][ok]
