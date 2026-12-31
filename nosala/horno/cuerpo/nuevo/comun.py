import numpy as np,json,struct,pickle
from PIL import Image
import os;NOS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../');D=NOS+'datos/'
ART=['root','spine05','spine03','spine02','neck01','neck03','head','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','clavicle.R','upperarm01.R','lowerarm01.R','wrist.R','upperleg01.L','lowerleg01.L','foot.L','upperleg01.R','lowerleg01.R','foot.R'];PA=[-1,0,1,2,3,4,5,3,7,8,9,3,11,12,13,0,15,16,0,18,19]
C=np.array(json.load(open(D+'mov.json'))['juntas']);PI=json.load(open(D+'piel.json'));HU=PI['huesos'];MA=PI['manos']
def estudio():
    b=open(NOS+'lab/datos/estudio.bin','rb').read();n,t=struct.unpack('<II',b[:8]);f=np.array(struct.unpack('<6f',b[8:32]));o=32
    Q=np.frombuffer(b,np.uint16,n*4,o).reshape(n,4);o+=n*8;I=np.frombuffer(b,np.uint8,n*4,o).reshape(n,4);o+=n*4;W=np.frombuffer(b,np.uint8,n*4,o).reshape(n,4)/255.;o+=n*4;T=np.frombuffer(b,np.uint16,t*3,o).reshape(t,3).astype(int)
    B=np.zeros((n,len(HU)))
    for k in range(4):np.add.at(B,(np.arange(n),I[:,k]),W[:,k])
    return Q[:,:3]*f[3:]+f[:3],B,T
def normales(P,T):
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,T[:,k],c)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=1),1e-12)
def foto(P,N,col=None,vista=0,alto=700,caja=None,az=0,el=0):
    """puntos con profundidad y luz; vista por giro az alrededor de Y"""
    a,e=np.radians(az),np.radians(el);R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]);E=np.array([[1,0,0],[0,np.cos(e),-np.sin(e)],[0,np.sin(e),np.cos(e)]]);R=E@R;p=P@R.T;q=N@R.T
    if caja is None:lo,hi=p.min(0)[:2]-.03,p.max(0)[:2]+.03
    else:
        c=R@np.array(caja[:3]);lo,hi=c[:2]-caja[3],c[:2]+caja[3]
    k=alto/(hi[1]-lo[1]);w=int((hi[0]-lo[0])*k)+1;im=np.full((alto+1,w,3),60.);z=np.full((alto+1,w),-9.)
    x=((p[:,0]-lo[0])*k).astype(int);y=((hi[1]-p[:,1])*k).astype(int);ok=(x>=0)&(x<w)&(y>=0)&(y<=alto)&(q[:,2]>-.1);s=.25+.75*np.clip(q@np.array([.3,.5,.81]),0,1);cc=(np.full((len(P),3),200.) if col is None else col)*s[:,None]
    i=np.where(ok)[0];i=i[np.argsort(p[i,2])]
    for dx in(0,1):
        for dy in(0,1):
            X,Y=np.minimum(x[i]+dx,w-1),np.minimum(y[i]+dy,alto);m=p[i,2]>=z[Y,X]-.004;im[Y[m],X[m]]=cc[i][m];z[Y[m],X[m]]=p[i][m,2]
    return Image.fromarray(np.clip(im,0,255).astype(np.uint8))
def junta(ims,f):
    h=max(i.height for i in ims);o=Image.new('RGB',(sum(i.width for i in ims)+6*len(ims),h));x=0
    for i in ims:o.paste(i,(x,0));x+=i.width+6
    o.save(f)
