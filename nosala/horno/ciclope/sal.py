"""La sal de la piel del cíclope parecía nieve: la deja en costra gris, más oscura y con grano. Va lo último, sobre datos/ciclope_c.webp (una sola vez)."""
import sys;import numpy as np;from PIL import Image,ImageFilter
f=sys.argv[1];i=Image.open(f);al=i.getchannel('A') if i.mode=='RGBA' else None
a=np.asarray(i.convert('RGB')).astype(np.float32)/255;H,W=a.shape[:2];v=a.max(2);s=(v-a.min(2))/np.maximum(v,1e-3)
m=np.clip((v-.56)/.10,0,1)*np.clip((.30-s)/.08,0,1);m[int(H*.79):]=0;m[:int(H*.36),:int(W*.38)]=0   # ni pelo ni cuernos ni la cara quemada
suave=np.asarray(Image.fromarray((v*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)/255
r=np.random.default_rng(3).random((H//4+1,W//4+1));g=np.asarray(Image.fromarray((r*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255
k=(.47+.55*(v-suave)+.13*(g-.5))[...,None]*np.array([1.06,1.0,.90],np.float32)
m=(np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)/255*.86)[...,None]
o=Image.fromarray((np.clip(a*(1-m)+k*m,0,1)*255).astype(np.uint8))
if al is not None:o.putalpha(al)
o.save(f,quality=84,method=6)
