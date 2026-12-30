# luz.py: quita a la lámina la luz pintada. Mide la luz con las normales de la malla ajustada (armónicos esféricos, la misma para las tres vistas, fija a la cámara) y separa el brillo. Escribe sinluz.npz
from resuelve import *
IM={'j':'joven.jpg','c':'curtida.jpg'}
def sh(n):x,y,z=n.T;return np.stack([np.ones_like(x),x,y,z,x*y,x*z,y*z,x*x-y*y,3*z*z-1],1)
def vista(M,CA,k,w=448,h=716):# por píxel: punto, normal y si hay piel
    U=malla(w,h);O,D=CA[k].rayos(U);Es=Esc(M,T[TK]);t,b,_=Es.tira(O,D);N=normales(M,T);ok=t>=0;tt=TK[np.maximum(t,0)];X=np.einsum('nk,nkc->nc',b,M[T[tt]]);n=nor(np.einsum('nk,nkc->nc',b,N[T[tt]]));return X,n,n@CA[k].R.T,ok
def bf(a,m,s):# desenfoque que solo mira donde hay dato
    g=gaussian_filter(m.astype(float),s);return np.stack([gaussian_filter(a[...,c]*m,s) for c in range(a.shape[-1])],-1)/np.maximum(g,1e-4)[...,None]
def zona_piel(X,n,L):# piel limpia: ni pelo, ni cejas, ni ojos, ni labios, ni barba espesa, ni nariz por dentro
    x,y,z=X.T;ax=np.abs(x);fre=(y<62-np.clip(ax-30,0,40)*.35)&(y>-105);oj=(ax>14)&(ax<54)&(y>-13)&(y<31);la=(ax<30)&(y>-86)&(y<-60);na=(ax<20)&(y<-42)&(y>-60);return fre&~oj&~la&~na&(z>-75)
if __name__=='__main__':
    z=np.load('ajuste.npz');M=z['M'];CA={k:Cam(z['c'+k]) for k in 'ftp'};G=[];Yv=[];V={}
    for k in 'ftp':
        X,n,nc,ok=vista(M,CA,k);V[k]=(X,n,nc,ok)
    S={}
    for e,f in IM.items():
        A=li(np.asarray(Image.open(f).convert('RGB')).astype(float)/255);G=[];Y=[];
        for k in 'ftp':
            X,n,nc,ok=V[k];a=A[:716,VX[k]:VX[k]+448].reshape(-1,3);m=ok&zona_piel(X,n,a)&(nc[:,2]>.2)&(a.max(1)>.10);G.append(sh(nc[m]));Y.append(np.log(a[m]))
        G=np.vstack(G);Y=np.vstack(Y);w=np.ones(len(G));C=None
        for _ in range(12):# robusto
            K=(G*w[:,None]).T@G+np.diag([0]+[30.]*8);C=np.linalg.solve(K,(G*w[:,None]).T@Y);r=(Y-G@C)[:,0];s=np.median(np.abs(r))*1.5;w=1/(1+(r/s)**2)
        print(e,'luz R',np.round(C[:,0],3),'resto',s.round(3));S[e]=C
    np.savez('luz.npz',**S);out=[]
    for e,f in IM.items():
        A=li(np.asarray(Image.open(f).convert('RGB')).astype(float)/255);C=S[e]
        for k in 'ftp':
            X,n,nc,ok=V[k];a=A[:716,VX[k]:VX[k]+448].copy();l=np.exp(np.clip((sh(nc)@C[:,:1])-C[0,0]-0.0,-1.6,1.)).reshape(716,448);l=gaussian_filter(np.where(ok.reshape(716,448),l,1.),1.2);d=a/l[...,None];m=(ok&zona_piel(X,n,None)).reshape(716,448)
            out.append(np.hstack([a,d])[60:600])
    im=np.vstack([np.hstack(out[:3]),np.hstack(out[3:])]);Image.fromarray((np.clip(sr(im*.9),0,1)*255).astype(np.uint8)).resize((1800,int(1800*im.shape[0]/im.shape[1]))).save('luz.jpg',quality=88)
