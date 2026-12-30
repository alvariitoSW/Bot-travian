# de luz.npy (lineal) a luz.webp: 0 a 4 veces, guardado como sRGB y sin el grano del cocido
import numpy as np,sys,cv2;from PIL import Image
a=np.load(sys.argv[1]).astype(np.float64);h=a.sum(2,keepdims=True)>0;a=np.where(h,a*1.1+np.array([.17,.15,.125]),a);x=np.clip(a/4,0,1);s=np.where(x<=.0031308,x*12.92,1.055*x**(1/2.4)-.055);u=(s*255+.5).astype('uint8')
u=cv2.fastNlMeansDenoisingColored(u,None,float(sys.argv[3]) if len(sys.argv)>3 else 6,8,5,13)
print('media',a[a.sum(2)>0].mean(),'p99',np.percentile(a,99));Image.fromarray(u).save(sys.argv[2],quality=88,method=5)
