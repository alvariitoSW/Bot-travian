import wave,numpy as np,glob,sys
from pasos import E,D
R=44100
def lee(f):
    w=wave.open(f);r,c=w.getframerate(),w.getnchannels();x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float).reshape(-1,c).T/32768
    if c>1: # el canal con más señal, sin sumar fases
        x=x[:2]
    return (x if r==R else np.array([np.interp(np.arange(int(x.shape[1]*R/r))*r/R,np.arange(x.shape[1]),y) for y in x]))
def filtra(x,lo,hi=20000):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(x.shape[-1],1/R);return np.fft.irfft(F/np.sqrt(1+(lo/np.maximum(f,.1))**8)/np.sqrt(1+(f/hi)**12),x.shape[-1])
def env(x,ms=10):
    h=int(R*ms/1000);n=x.shape[-1]//h;return np.sqrt((x[...,:n*h].reshape(-1,n,h)**2).mean((0,2)))
def pasos(x,sep=.22,lo=120):
    """[(principio, pico, final, fuerza dB, limpieza dB)]: cada paso entre dos valles de silencio"""
    y=filtra(x,lo);e=env(y);k=np.hanning(9);k/=k.sum();s=np.convolve(e,k,'same');su=np.percentile(s,15)+1e-6;d=int(sep*100);P=[i for i in range(2,len(s)-2) if s[i]==s[max(0,i-d//2):i+d//2+1].max() and s[i]>su*2.2]
    o=[]
    for j,i in enumerate(P):
        a=P[j-1] if j else max(0,i-60);b=P[j+1] if j+1<len(P) else min(len(s)-1,i+70);v0=a+int(np.argmin(s[a:i+1]));v1=i+int(np.argmin(s[i:b+1]));um=max(s[v0],su)*1.35;i0=i
        while i0>v0 and s[i0]>um:i0-=1
        um=max(s[v1],su)*1.25;i1=i
        while i1<v1 and s[i1]>um:i1+=1
        o.append((i0/100,i/100,i1/100,20*np.log10(s[i]+1e-9),20*np.log10(s[i]/max(s[v0],s[v1],su))))
    return o
def tono(x):
    F=np.abs(np.fft.rfft(x.mean(0)))**2;f=np.fft.rfftfreq(x.shape[-1],1/R);c=np.cumsum(F)/F.sum();return [int(f[np.searchsorted(c,q)]) for q in(.25,.5,.9)]
if __name__=='__main__':
    for c in E:
        print('##',c)
        for i in E[c]:
            try:x=lee(f'pasos/{i}.wav')
            except Exception as er:print(i,'ERR',er);continue
            p=pasos(x);m=np.median([q[4] for q in p]) if p else 0;it=np.diff([q[1] for q in p]);yy=filtra(x,60)
            print(i,'CC0' if 'zero' in D[str(i)]['license'] else 'BY',D[str(i)]['title'][:38],'| %.1fs n%d limpio %.0f dB cada %.2f (±%.2f) dur %.2f | hz %s ch%d pico %.2f'%(x.shape[1]/R,len(p),m,np.median(it) if len(it) else 0,it.std() if len(it) else 0,np.median([q[2]-q[0] for q in p]) if p else 0,tono(yy),x.shape[0],abs(x).max()))
