# de fuera.npy (solo luz, lineal) a fuera.webp: de 0 a 3, como sRGB y sin el grano del cocido. python fuera.py <fuera.npy> <fuera.webp>
import numpy as np,sys,cv2;from PIL import Image
a=np.load(sys.argv[1]).astype(np.float64);x=np.clip(a/3,0,1);s=np.where(x<=.0031308,x*12.92,1.055*x**(1/2.4)-.055);u=(s*255+.5).astype('uint8')
u=cv2.fastNlMeansDenoisingColored(u,None,4,6,5,11);print('media',a[a.sum(2)>0].mean(),'p99',np.percentile(a,99));Image.fromarray(u).save(sys.argv[2],quality=84,method=5)
