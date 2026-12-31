# python3 empaca.py <foto> <visor/version> : junta cada punto (relieve y seis caras) en un solo archivo <punto>.bin. Cabecera: 7 largos de 32 bits.
import sys,os,io,struct,glob
from multiprocessing import Pool
from PIL import Image
import numpy as np
CA=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]);UP=np.array([[0,1,0],[0,1,0],[0,0,-1],[0,0,1],[0,1,0],[0,1,0]]);RI=np.cross(CA,UP);N=128
def cose(F):
    # el resplandor del sol se calcula foto a foto y deja una raya entre caras: se iguala el tono a los dos lados, repartido hacia dentro
    B=[np.asarray(m.resize((N,N),Image.BOX),float) for m in F];g=np.exp(-.5*(np.arange(-12,13)/5.)**2);g/=g.sum();q=np.linspace(-1,1,N)*(1-1/N);C=[np.zeros((N,N,3)) for _ in F]
    def lee(k,s,t):return B[k][np.clip(((1-t)/2*N).astype(int),0,N-1),np.clip(((s+1)/2*N).astype(int),0,N-1)]
    for k in range(6):
        P=np.zeros((N,N));Q=np.zeros((N,N,3))
        for eje,sg in((0,1),(0,-1),(1,1),(1,-1)):
            s,t=(np.full(N,sg*1.),q) if eje==0 else (q,np.full(N,sg*1.));d=CA[k]+s[:,None]*RI[k]+t[:,None]*UP[k];n=(RI[k] if eje==0 else UP[k])*sg;l=int(np.argmax(CA@n));D=lee(l,d@RI[l],d@UP[l])-lee(k,s,t);D=np.stack([np.convolve(np.pad(D[:,c],12,mode='edge'),g,'valid') for c in range(3)],1)/2
            lej=(1-sg*(np.linspace(-1,1,N) if eje==0 else np.linspace(1,-1,N)))/2;w=np.clip(1-lej/.45,0,1)**2
            if eje==0:W=np.tile(w,(N,1));Z=D[::-1][:,None]
            else:W=np.tile(w[:,None],(1,N));Z=D[None]
            # en las esquinas mandan los dos bordes a partes
            Q+=Z*(W**2)[...,None];P+=W
        C[k]=Q/np.maximum(P,1e-6)[...,None]
    R=[]
    for m,c in zip(F,C):
        a=np.asarray(m,float);h=a.shape[0];c=np.stack([np.asarray(Image.fromarray(c[...,i].astype('f4')).resize((h,h),Image.BICUBIC)) for i in range(3)],-1);R.append(Image.fromarray(np.clip(a+c,0,255).astype('u1')))
    return R
E,S=sys.argv[1:3];os.makedirs(S,exist_ok=True)
def uno(i):
    if os.path.exists(f'{S}/{i}.bin'):return 0
    t=[open(f'{E}/{i}.bin','rb').read()]
    F=cose([Image.open(f'{E}/{i}_{k}.webp').convert('RGB') for k in range(6)])
    for k in range(6):
        m=F[k];l={2:512,3:768}.get(k,1024);b=io.BytesIO();m.resize((l,l),Image.LANCZOS).save(b,'webp',quality=76,method=5);t.append(b.getvalue())
    with open(f'{S}/{i}.tmp','wb') as f:f.write(struct.pack('<7I',*map(len,t)));[f.write(x) for x in t]
    os.rename(f'{S}/{i}.tmp',f'{S}/{i}.bin');return 1
n=[int(os.path.basename(f)[:-4]) for f in glob.glob(E+'/*.bin')]
with Pool(3) as p:print(sum(p.map(uno,n)),'nuevos de',len(n),round(sum(os.path.getsize(f) for f in glob.glob(S+'/*.bin'))/1e6,1),'MB')
