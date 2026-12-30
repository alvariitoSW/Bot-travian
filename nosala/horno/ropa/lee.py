import numpy as np,json
from PIL import Image
import os;D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../datos/')
ind=json.load(open(D+'indice.json'));b=open(D+'mundo.bin','rb').read();hu=ind['huesos'];H=2048
def geo(k):
    g=ind['g'][k];n,t=g['n'],g['t'];r={'n':n,'t':t}
    r['P']=np.frombuffer(b,np.uint16,n*4,g['p']).reshape(n,4)[:,:3]*np.array(g['e'])+np.array(g['mi'])
    r['N']=np.frombuffer(b,np.int8,n*4,g['nn']).reshape(n,4)[:,:3]/127.
    if 'u' in g:r['U']=np.frombuffer(b,np.uint16,n*2,g['u']).reshape(n,2)*g['us']+g['u0']
    if 'c' in g:r['C']=np.frombuffer(b,np.uint8,n*4,g['c']).reshape(n,4)
    if 'q' in g:r['Q']=np.frombuffer(b,np.uint8,n*4,g['q']).reshape(n,4)
    r['SI']=np.frombuffer(b,np.uint8,n*4,g['si']).reshape(n,4);r['SW']=np.frombuffer(b,np.uint8,n*4,g['sw']).reshape(n,4)/255.
    r['I']=np.frombuffer(b,np.uint16,t*3,g['i']).reshape(t,3).astype(int);r['dom']=r['SI'][np.arange(n),r['SW'].argmax(1)];return r
def es(g,*k):return np.isin(g['dom'],[i for i,h in enumerate(hu) if any(h.startswith(q) for q in k)])
SC=np.asarray(Image.open(D+'sol_c.webp').convert('RGB')).astype(float)/255;SO=np.asarray(Image.open(D+'sol_o.webp').convert('RGB').resize((H,H))).astype(float)/255
def dib(L,S=520,AL=900,gi=.4,y0=0,y1=1.80):
    A=np.full((AL,S,3),.86);Z=np.full((AL,S),-9.);W=(y1-y0)*S/AL;Lz=np.array([.45,.6,.66]);Lz/=np.linalg.norm(Lz)
    R=np.array([[np.cos(gi),0,np.sin(gi)],[0,1,0],[-np.sin(gi),0,np.cos(gi)]])
    for P,N,I,C in L:  # C color por vertice
        Q=P@R.T;M=N@R.T;X=(Q[:,0]/W+.5)*S;Y=(y1-Q[:,1])/(y1-y0)*AL
        for i in I:
            x,y=X[i],Y[i];a0,a1=max(0,int(x.min())),min(S,int(x.max())+2);b0,b1=max(0,int(y.min())),min(AL,int(y.max())+2)
            if a1<=a0 or b1<=b0:continue
            d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
            if abs(d)<1e-9:continue
            gx,gy=np.meshgrid(np.arange(a0,a1)+.5,np.arange(b0,b1)+.5)
            w1=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d;w2=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d;w0=1-w1-w2
            z=w0*Q[i[0],2]+w1*Q[i[1],2]+w2*Q[i[2],2];mk=(w0>=-1e-3)&(w1>=-1e-3)&(w2>=-1e-3)&(z>Z[b0:b1,a0:a1])
            if not mk.any():continue
            w=np.stack([w0[mk],w1[mk],w2[mk]],1);nn=w@M[i];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
            A[b0:b1,a0:a1][mk]=(w@C[i])*(.34+.72*np.abs(nn@Lz))[:,None];Z[b0:b1,a0:a1][mk]=z[mk]
    return A
def guarda(F,f):Image.fromarray((np.clip(np.hstack(F),0,1)**.8*255).astype(np.uint8)).save(f,quality=88)
