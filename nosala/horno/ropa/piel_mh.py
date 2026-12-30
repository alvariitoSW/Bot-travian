# La piel de MakeHuman («middleage_caucasian_male», CC0) llevada a nuestra hoja: mismos UV de origen. Se oscurece y se tuesta: un macedonio después de diez años de campaña.
import numpy as np;from PIL import Image;from scipy.ndimage import map_coordinates,gaussian_filter
lin=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
def _abre(f):
    a=lin(np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255).astype(np.float32);lo=np.stack([gaussian_filter(a[...,c],9) for c in range(3)],-1);return lo*(a/np.maximum(lo,1e-3))**1.7# el detalle fino, algo más marcado
_A=.65*_abre('mh_piel.jpg')+.35*_abre('mh_vieja.jpg')
def base(TR,t,b,F,UV,X=None):
    c=np.stack([UV[TR[:,0],TR[:,j]] for j in(1,2,3)],1)[t];u=np.einsum('nk,nkc->nc',b,c);H,W=_A.shape[:2];p=[(1-u[:,1])*H-.5,u[:,0]*W-.5];C=np.stack([map_coordinates(_A[...,k],p,order=1,mode='nearest') for k in range(3)],-1)
    return (C*np.array([.375,.368,.400])).astype(np.float32)
