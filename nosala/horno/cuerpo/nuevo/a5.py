"""5.º Al archivo de la sala: nuevo.bin (dos detalles con los mismos puntos), nuevo.json (manos) y las dos hojas"""
from ajusta import *;import shutil
z=np.load('fin.npz');Z,B,CN,uv,N=z['Z'].astype(float),z['B'].astype(float),z['CN'],z['uv'],z['N'];Ts=[np.fromfile(f'd_{k}.bin',np.uint32).reshape(-1,3).astype(int) for k in(44000,18000)];tp=np.fromfile('m_tapa.bin',np.uint32).reshape(-1,3).astype(int);Ts=[np.r_[t,tp] for t in Ts]
uv=np.c_[uv[:,0],1-uv[:,1]];us=np.unique(np.concatenate([t.ravel() for t in Ts]));nu=np.zeros(len(Z),int);nu[us]=np.arange(len(us));Z,B,uv,N=Z[us],B[us],uv[us],N[us];Ts=[nu[t] for t in Ts];n=len(Z);print(n,'puntos',[len(t) for t in Ts])
I=np.argsort(-B,1)[:,:4];w=np.take_along_axis(B,I,1);w[w<.004]=0;w/=w.sum(1,keepdims=1);q=np.floor(w*255).astype(int);q[:,0]+=255-q.sum(1)
mi=Z.min(0);e=(Z.max(0)-mi)/65535;X=np.zeros((n,4),np.uint16);X[:,:3]=np.round((Z-mi)/e);nn=np.zeros((n,4),np.int8);nn[:,:3]=np.round(N*127);U=np.round(np.clip(uv,0,1)*65535).astype(np.uint16);assert uv.min()>-1e-3 and uv.max()<1.001,(uv.min(),uv.max())
SAL=NOS+'lab/datos/'
open(SAL+'nuevo.bin','wb').write(struct.pack('<4I6f',n,len(Ts[0]),len(Ts[1]),0,*mi,*e)+X.tobytes()+nn.tobytes()+U.tobytes()+I.astype(np.uint8).tobytes()+q.astype(np.uint8).tobytes()+b''.join(t.astype(np.uint16 if n<65536 else np.uint32).tobytes() for t in Ts));assert n<65536
j=lambda l:[[round(float(x),5) for x in CN[NOM.index(f'finger{f}-{k}.{l}')]] for f in range(1,6) for k in(1,2,3)]
# de los dedos de la escultura (abiertos) a los del soldado en reposo: para que valgan las posturas ya hechas
def rel(l):
    o=[]
    for f in range(1,6):
        a=[NOM.index(f'finger{f}-{k}.{l}') for k in(1,2,3)]
        for k in range(3):
            v=lambda C_:(C_[a[k+1]]-C_[a[k]]) if k<2 else (C_[a[2]]-C_[a[1]])
            x,y=v(CN),v(CC);x,y=x/np.linalg.norm(x),y/np.linalg.norm(y);c=np.cross(x,y);o.append(Ro.from_quat([*c,1+x@y]))
    return o
M2={}
for l in'LR':
    Q0=rel(l);P={}
    for nom,p in MA[l]['p'].items():
        r=[]
        for f in range(5):
            D0=Ro.identity();D1=Ro.identity()
            for k in range(3):D0=D0*Ro.from_quat(p[f*3+k]);n1=D0*Q0[f*3+k];r.append([round(float(x),5) for x in (D1.inv()*n1).as_quat()]);D1=n1
        P[nom]=r
    M2[l]={**MA[l],'j':j(l),'p':P}
json.dump({'huesos':HU,'manos':M2,'muñeca':PI['muñeca']},open(SAL+'nuevo.json','w'),ensure_ascii=False)
for k in'cn':shutil.copy(f'nuevo_{k}.webp',SAL)
