"""0.º bis Iguala el tono de la piel: las piernas salieron más tostadas que el tronco, con un corte en el tobillo. Corrige nuevo_c.webp por alturas"""
import numpy as np;from PIL import Image;from scipy.spatial import cKDTree;from scipy.ndimage import gaussian_filter1d
z=np.load('esc.npz');P,uv,c=z['P'],z['uv'],z['col'];y=P[:,1]/P[:,1].max();li=lambda a:(np.clip(a,0,255)/255)**2.2
sk=(c[:,0]-c[:,2]>25)&(c[:,0]>70);tr=np.median(li(c[sk&(y>.56)&(y<.80)&(np.abs(P[:,0])<.2)]),0);cen=np.linspace(0,.42,43);g=np.ones((43,3));cu=[]
for i,a in enumerate(cen):
    k=sk&(np.abs(y-a)<.012)&(np.abs(P[:,0])<.35);cu.append(int(k.sum()))
    if k.sum()>60:g[i]=tr/np.median(li(c[k]),0)
print('tronco',tr.round(3));print('ganancia por altura',g[::4].round(2).tolist())
g=gaussian_filter1d(np.clip(g,.7,2.4)**.8,.7,axis=0);n=1024;yy,xx=np.mgrid[0:n,0:n];q=np.c_[(xx.ravel()+.5)/n,1-(yy.ravel()+.5)/n];_,i=cKDTree(uv).query(q,workers=-1);h=y[i];G=np.stack([np.interp(h,cen,g[:,k],right=1) for k in range(3)],1);fu=np.clip((.40-h)/.04,0,1)*(np.abs(P[i,0])<.35);G=1+(G-1)*fu[:,None]
im=Image.open('nuevo_c.webp').convert('RGB');a=np.asarray(im).astype(float);Gm=np.stack([np.asarray(Image.fromarray(G[:,k].reshape(n,n).astype(np.float32)).resize(im.size,Image.BILINEAR)) for k in range(3)],2);piel=np.clip((a[:,:,0]-a[:,:,2]-10)/25,0,1)[:,:,None];b=li(a)*(1+(Gm-1)*piel);Image.fromarray((np.clip(b,0,1)**(1/2.2)*255+.5).astype(np.uint8)).save('nuevo_c.webp',quality=86)
