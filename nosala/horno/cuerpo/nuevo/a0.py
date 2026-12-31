"""0.º Abre la escultura (protagonista.glb): puntos, caras, color por punto y las dos hojas (color y relieve) a 2048"""
import sys,numpy as np,trimesh;from PIL import Image
m=trimesh.load(sys.argv[1],force='mesh',process=False);uv=np.array(m.visual.uv);t=m.visual.material;c=t.baseColorTexture.convert('RGB');a=np.asarray(c);h,w=a.shape[:2]
col=a[np.clip(((1-uv[:,1])*h).astype(int),0,h-1),np.clip((uv[:,0]*w).astype(int),0,w-1)].astype(float)
np.savez('esc.npz',P=np.array(m.vertices)-[0,m.vertices[:,1].min(),0],T=np.array(m.faces),uv=uv,col=col)
c.resize((2048,2048),Image.LANCZOS).save('nuevo_c.webp',quality=86);t.normalTexture.convert('RGB').resize((2048,2048),Image.LANCZOS).save('nuevo_n.webp',quality=92)
