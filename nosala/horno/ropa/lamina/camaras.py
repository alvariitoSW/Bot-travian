# camaras.py: las tres cámaras de la lámina, dichas en el sistema del cuerpo del juego (el de reposo), para que el banco fotografíe desde el mismo sitio. Escribe camaras.json
import os,sys,json;AQ=os.path.dirname(os.path.abspath(__file__));H_=os.environ.get('HORNO',AQ+'/../horno');os.chdir(H_);sys.path.insert(0,H_)
import zonas as Zo
os.chdir(AQ);sys.path.insert(0,AQ)
from resuelve import *
z=np.load('ajuste.npz');M=z['M'];CA={k:Cam(z['c'+k]) for k in 'ftp'};X=Zo.z['P'].astype(float);Mh=M[Zo.z['idx']];q=Zo.loc(X);cr=q[:,1]>-60;a=X[cr];b=Mh[cr];ca,cb=a.mean(0),b.mean(0);U,S_,Vt=np.linalg.svd((a-ca).T@(b-cb));D_=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);RG=U@D_@Vt;es=(S_*np.diag(D_)).sum()/((a-ca)**2).sum();deM=lambda P:(P-cb)/es@RG.T+ca
o={}
for k,c in CA.items():o[k]=dict(o=deM(c.ojo()).round(5).tolist(),f=deM(np.zeros(3)).round(5).tolist(),u=((np.array([0,1.,0])@c.R)@RG.T).round(5).tolist(),d=((np.array([0,0,-1.])@c.R)@RG.T).round(5).tolist(),ox=round(float(c.cx-224),2),oy=round(float(c.cy-378),2),fov=round(float(np.degrees(2*np.arctan(378/c.e/c.d))),4))
json.dump(o,open('camaras.json','w'));print(o)
L=np.load('luz.npz')['j'][:,0];print('luz',L.round(3))
