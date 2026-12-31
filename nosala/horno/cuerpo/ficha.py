"""Una toma, en números, para quien no puede abrirla: dónde están la cadera, el tronco, las manos y los pies cada décima.
  python3 ficha.py 62_07 [desde hasta] > 62_07.txt      ./bvh como siempre. Metros; x a su izquierda, y arriba, z hacia donde mira en el primer cuadro"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from reales import *
f=sys.argv[1];T=entera(f);a,b=(float(x) for x in sys.argv[2:4]) if len(sys.argv)>3 else (0,len(T['D'])/FPS);T=frente(corta(T,int(a*FPS),int(b*FPS)));P=fk(T['D'],T['raiz']);D=T['D'];F=len(P);an=lambda a,b,c:np.degrees(np.arccos(np.clip(np.sum(n1(P[:,b]-P[:,a])*n1(P[:,c]-P[:,b]),1),-1,1)))
t=P[:,4]-P[:,0];l=lat(D);ad=np.stack([-l[:,2],0*l[:,0],l[:,0]],1);inc=np.degrees(np.arctan2(np.sum(t*n1(ad),1),t[:,1]));ru=np.degrees(np.unwrap(rumbo(D)));v=lambda j:np.linalg.norm(np.gradient(gauss(P[:,j],1),axis=0),axis=1)*FPS
print('Toma CMU %s, de %.1f a %.1f s. «seg» es el segundo de la toma. tronco: grados hacia delante. rumbo: grados que ha girado. codo y rodilla: 0 = recto. vel: metros por segundo.'%(f,a,b));print('seg   cadera tronco rumbo | mano izq x,y,z     vel codo | mano der x,y,z     vel codo | rodilla izq der | tobillo izq y,z  der y,z')
cL,cR,kL,kR=an(8,9,10),an(12,13,14),an(15,16,17),an(18,19,20);vl,vr=v(10),v(14)
for k in range(0,F,3):print('%5.1f  %.2f   %4.0f  %4.0f  | %5.2f %5.2f %5.2f %4.1f %4.0f | %5.2f %5.2f %5.2f %4.1f %4.0f | %4.0f %4.0f      | %.2f %5.2f   %.2f %5.2f'%(a+k/FPS,P[k,0,1],inc[k],ru[k]-ru[0],*P[k,10],vl[k],cL[k],*P[k,14],vr[k],cR[k],kL[k],kR[k],P[k,17,1],P[k,17,2],P[k,20,1],P[k,20,2]))
