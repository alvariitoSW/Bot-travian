"""El cuerpo de estudio: el hombre entero de MakeHuman (CC0), en pantalón corto, con las articulaciones y los pesos del soldado → lab/datos/estudio.bin.
Uso, dentro de la carpeta de trabajo de horno/ropa (hace falta cuerpo.pkl y dedos.pkl, sus pasos 2.º y 3.º):   python3 estudio.py <datos del juego> <salida>"""
import sys,json,pickle,struct,numpy as np
D,SAL=sys.argv[1]+'/',sys.argv[2];C=pickle.load(open('cuerpo.pkl','rb'));DE=pickle.load(open('dedos.pkl','rb'))['DE'];hu=json.load(open(D+'indice.json'))['huesos'];mj=np.array(json.load(open(D+'mov.json'))['juntas'])
P,W,hn,pa,F=C['P'],C['W'],list(C['hn']),C['pa'],C['F'];n=len(P);HU=hu+[d+'.L' for d in DE]+[d+'.R' for d in DE];B=np.zeros((n,len(HU)))
for i,h in enumerate(hn):
    k=h
    while k not in HU and pa[hn.index(k)]>=0:k=hn[pa[hn.index(k)]]
    B[:,HU.index(k) if k in HU else 0]+=W[:,i]
# el antebrazo se retuerce poco a poco: el mismo reparto que antebrazo.py
ART={'L':(9,10),'R':(13,14)}
for l,(a,b) in ART.items():
    a,b=mj[a],mj[b];s=((P-a)@(b-a))/((b-a)@(b-a));h=[HU.index(x+'.'+l) for x in('lowerarm01','lowerarm02','wrist')];m=B[:,h].sum(1);x=[0,.22,.72,1.];w=np.stack([np.interp(s,x,[1,1,0,0]),np.interp(s,x,[0,0,1,0]),np.interp(s,x,[0,0,0,1])],1);ok=(m>0)&(s<1.05);w/=w.sum(1,keepdims=1)
    for c in range(3):B[ok,h[c]]=w[ok,c]*m[ok]
br=B[:,[i for i,h in enumerate(HU) if h.startswith(('upperarm','lowerarm','wrist','finger','metacarpal'))]].sum(1);pan=((P[:,1]>.66)&(P[:,1]<.985)&(br<.2)).astype(np.uint8)
I=np.argsort(-B,1)[:,:4];w=np.take_along_axis(B,I,1);w/=np.maximum(w.sum(1,keepdims=1),1e-9);q=np.floor(w*255).astype(int);q[:,0]+=255-q.sum(1)
T=[]
for f in F:
    a,b=P[f[0]]-P[f[2]],P[f[1]]-P[f[3]];T+=[[f[0],f[1],f[2]],[f[0],f[2],f[3]]] if a@a<b@b else [[f[0],f[1],f[3]],[f[1],f[2],f[3]]]
T=np.array(T);mi=P.min(0);e=(P.max(0)-mi)/65535;X=np.zeros((n,4),np.uint16);X[:,:3]=np.round((P-mi)/e);X[:,3]=pan
open(SAL,'wb').write(struct.pack('<II6f',n,len(T),*mi,*e)+X.tobytes()+I.astype(np.uint8).tobytes()+q.astype(np.uint8).tobytes()+T.astype(np.uint16).tobytes());print(n,'puntos',len(T),'triángulos',P.min(0).round(3),P.max(0).round(3))
