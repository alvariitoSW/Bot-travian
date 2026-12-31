"""Busca en una pieza el tramo largo que mejor empalma consigo mismo y lo deja en bucle con fundido de 4 s."""
import sys,json,numpy as np,soundfile as sf
from scipy.signal import stft,resample_poly
from scipy.ndimage import gaussian_filter1d
X=4.0;PRE=.15
def lazo(f,out):
    x,s=sf.read(f);n=len(x)
    # nivel: suaviza a medias las subidas lentas, para que la calma no crezca
    w=s//2;e=np.array([np.sqrt((x[i:i+w]**2).mean())for i in range(0,n-w,w)]);d=20*np.log10(gaussian_filter1d(e,16)+1e-6)
    g=-.6*(d-np.median(d));g=np.clip(g,-5,5);x=x*(10**(np.interp(np.arange(n),np.arange(len(g))*w+w/2,g)/20))[:,None]
    m=resample_poly(x.mean(1),1,4);r=s//4;h=r//10
    F,T,Z=stft(m,r,nperseg=2048,noverlap=2048-h);ok=(F>50)&(F<4000);A=np.log1p(200*np.abs(Z[ok]))
    b=np.unique(np.geomspace(1,ok.sum()-1,90).astype(int));V=np.stack([A[i:j].mean(0)for i,j in zip(b[:-1],b[1:])]);C=A;fr=r/h
    # correlacion espectral fina de los 4 s de antes de cada costura
    k=int(X*fr);U=C-C.mean(0);U/=np.linalg.norm(U,axis=0)+1e-9;S=U.T@U;E=V.mean(0);N=S.shape[0];best=[]
    ci=np.cumsum
    for L in range(int(100*fr),int(N-24*fr)):
        dg=np.array(np.diagonal(S,L));ed=np.abs(E[:N-L]-E[L:]);c=np.convolve(dg,np.ones(k)/k,'valid')-.5*np.convolve(ed,np.ones(k)/k,'valid')/E.mean()
        lo=int(10*fr);hi=len(c)-int(9*fr)
        if hi<=lo:continue
        i=lo+int(np.argmax(c[lo:hi]));best.append((c[i]+.0004*L/fr,c[i],i,L))
    best.sort(reverse=True);_,c,i,L=best[0];a=int((i/fr+X)*s);Ls=int(L/fr*s)
    # ajuste fino en muestras
    q=int(X*s);ref=x[a-q:a].mean(1);R=int(.06*s);z=x[a+Ls-q-R:a+Ls+R].mean(1);from_=np.correlate(z[::4],ref[::4],'valid');Ls+=int(np.argmax(from_))*4-R
    rho=np.corrcoef(ref,x[a+Ls-q:a+Ls].mean(1))[0,1];t=np.linspace(0,np.pi/2,q)[:,None]
    y=x[a:a+Ls].copy();y[-q:]=y[-q:]*np.cos(t)+x[a-q:a]*np.sin(t)
    p=int(PRE*s);y=np.vstack([y[-p:],y,y[:p]]);sf.write(out,y,s,subtype='FLOAT')
    lv=[20*np.log10(np.sqrt((y[j:j+s]**2).mean()))for j in range(len(y)-p-6*s,len(y)-p,s)]+[20*np.log10(np.sqrt((y[p+j*s:p+j*s+s]**2).mean()))for j in range(6)]
    print(f,dict(inicio=round(a/s,2),dura=round(Ls/s,6),parecido=round(float(c),3),fase=round(float(rho),2),nivel=np.round(lv,1).tolist()),flush=True);return Ls/s
lazo(sys.argv[1],sys.argv[2])
