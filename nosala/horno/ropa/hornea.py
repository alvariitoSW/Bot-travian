# Junta la ropa en datos/ropa.json + ropa.bin (mismo formato que lee datos.js) y apunta de qué pieza es cada triángulo del soldado
import pickle,sys;from ropa import *
Z=pickle.load(open('ropa2.pkl','rb'));bajo=np.load('bajo.npy');nuca=np.load('nuca.npy');SAL=sys.argv[1]
lin=lambda c:np.where(np.asarray(c)<.04045,np.asarray(c)/12.92,((np.asarray(c)+.055)/1.055)**2.4)
pi=lin(np.median(cm[(cla==0)&(y>.45)&(y<.66)],0));print('piel lineal',pi);COL=dict(piel=pi*.80,lana=np.array([.118,.023,.017]),cinto=np.array([.060,.030,.016]));TI=dict(lana=0,cinto=128,piel=255)
Pz=[];Nz=[];Cz=[];Qz=[];Sz=[];Vz=[];Iz=[];gr=[];o=0;k=0
CAB=pickle.load(open('cabeza.pkl','rb'))
for n,X,NN,W_,t,c,co,ti in [(*z,None) for z in Z]+CAB:
    u,i=np.unique(t,return_inverse=True);t=i.reshape(-1,3);X,NN,W_,c=X[u],NN[u],np.maximum(W_[u],0),np.asarray(c)[u]
    b=np.argsort(-W_,1)[:,:4];v=np.take_along_axis(W_,b,1);v/=v.sum(1,keepdims=True);q=np.floor(v*255).astype(int);q[:,0]+=255-q.sum(1)
    Pz.append(X);Nz.append(NN);Cz.append(np.outer(c,COL[co]) if ti is None else c);Qz.append(np.tile([TI[co],0,0,0],(len(X),1)) if ti is None else np.asarray(ti)[u] if np.ndim(ti) else np.tile([ti,0,0,0],(len(X),1)));Sz.append(b);Vz.append(q);Iz.append(t+o);gr.append([n,k,len(t)*3]);o+=len(X);k+=len(t)*3
Pz,Nz,Cz,Qz,Sz,Vz,Iz=map(np.vstack,(Pz,Nz,Cz,Qz,Sz,Vz,Iz));n=len(Pz);mi=Pz.min(0);e=(Pz.max(0)-mi)/65535;cmx=float(Cz.max());b=b''
def pon(a):
    global b
    while len(b)%4:b+=b'\0'
    p=len(b);b+=a.tobytes();return p
g=dict(n=n,t=len(Iz),mi=mi.tolist(),e=e.tolist(),cm=cmx)
g['p']=pon(np.c_[np.round((Pz-mi)/e),np.zeros(n)].astype(np.uint16));g['nn']=pon(np.c_[np.round(Nz*127),np.zeros(n)].astype(np.int8));g['c']=pon(np.c_[np.round(np.sqrt(np.clip(Cz/cmx,0,1))*255),np.full(n,255)].astype(np.uint8));g['q']=pon(Qz.astype(np.uint8));g['si']=pon(Sz.astype(np.uint8));g['sw']=pon(Vz.astype(np.uint8));g['i']=pon(Iz.astype(np.uint16))
z=np.zeros(len(I),np.uint8);z[casco]=1;z[tela]=2;z[greba]=3;z[bajo&(cla==0)]=4;z[nuca]=5;z[np.load('homb.npy')&(z!=4)]=5
z[(cla==0)&(cabe>.5)&(z==0)]=6
json.dump(dict(huesos=hu,a={},g={'ropa':g},grupos=gr,piezas=[pon(z),len(z)]),open(SAL+'/ropa.json','w'),separators=(',',':'));open(SAL+'/ropa.bin','wb').write(b);print(n,len(Iz),len(b),gr)
