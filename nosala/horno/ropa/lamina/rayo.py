# rayo.py: dibuja una malla desde una cámara con rayos (embree), para medir y comparar con la lámina.
import numpy as np
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
from scipy.ndimage import map_coordinates
nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def rot(y,p,r):
    cy,sy,cp,sp,cr,sr=np.cos(y),np.sin(y),np.cos(p),np.sin(p),np.cos(r),np.sin(r)
    return np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]])@np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])
class Cam:# q = guiñada, cabeceo, alabeo, escala px/mm, cx, cy, distancia mm. Puntos en mm desde el centro de los ojos
    def __init__(s,q):s.q=np.asarray(q,float);s.R=rot(*s.q[:3]);s.e,s.cx,s.cy,s.d=s.q[3:]
    def p(s,X):Y=X@s.R.T;k=s.d/(s.d-Y[...,2]);return np.stack([s.cx+s.e*k*Y[...,0],s.cy-s.e*k*Y[...,1]],-1)
    def J(s,X):# jacobiano 2x3 en cada punto
        Y=X@s.R.T;w=s.d-Y[:,2];k=s.d/w;a=np.zeros((len(X),2,3));a[:,0,0]=s.e*k;a[:,1,1]=-s.e*k;a[:,0,2]=s.e*k*Y[:,0]/w;a[:,1,2]=-s.e*k*Y[:,1]/w;return a@s.R
    def rayos(s,U):# píxeles → origen y dirección en mm
        x=(U[:,0]-s.cx)/s.e;y=-(U[:,1]-s.cy)/s.e;T=np.stack([x,y,np.zeros_like(x)],-1);o=np.array([0,0,s.d]);return np.tile(o@s.R,(len(U),1)),nor(T-o)@s.R
    def ojo(s):return np.array([0,0,s.d])@s.R
class Esc:
    def __init__(s,P,T):s.P,s.T=P.astype(np.float32),T;s.s=rtcs.EmbreeScene();s.m=TriangleMesh(s.s,s.P[T])
    def tira(s,O,D):
        r=s.s.run(O.astype(np.float32),D.astype(np.float32),output=1);t=r['primID'].astype(int);u,v=r['u'],r['v'];return t,np.stack([1-u-v,u,v],1),r['tfar']
def quads(F):return np.vstack([F[:,[0,1,2]],F[:,[0,2,3]]])
def normales(P,T):fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P);[np.add.at(N,T[:,q],fn) for q in range(3)];return nor(N)
def mues(im,u,v):# im h×w×3, u v en 0..1 (v hacia arriba)
    h,w=im.shape[:2];return np.stack([map_coordinates(im[...,k],[(1-v)*h-.5,u*w-.5],order=1,mode='nearest') for k in range(im.shape[2])],-1)
def malla(w,h,x0=0,y0=0,e=1.):gx,gy=np.meshgrid(np.arange(w),np.arange(h));return np.stack([x0+(gx.ravel()+.5)/e,y0+(gy.ravel()+.5)/e],1)
sr=lambda c:np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
li=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
