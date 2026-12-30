import soundfile as sf,numpy as np,json
from edl import E,T,TOT
from scipy.signal import butter,sosfiltfilt
P={n:sf.read(f'p_{n}.wav')[0].mean(1) for n in('mus','fx','voz')};SR=48000
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-6)
so=butter(2,[300,4000],'bp',fs=SR,output='sos');Q={k:sosfiltfilt(so,v) for k,v in P.items()}
for n,_,d in T:
    a=int(E[n]*SR);b=int((E[n]+d)*SR);print(f'{n:4} {E[n]:6.1f}',*[f'{k}{r(P[k][a:b]):6.1f}' for k in P])
print('--- con voz, banda 300-4000')
import soundfile
for q in json.load(open('voces.json')):
    t=E[q['en']]+q['t'];L=sf.info('/home/user/t/voz/'+q['f']).duration;L=(q.get('fin') or L)-q.get('ini',0);a=int(max(0,t)*SR);b=int((t+L)*SR);v,m,f=(r(Q[k][a:b]) for k in('voz','mus','fx'));print(f"{q['f']:16}{t:6.1f}-{t+L:6.1f} voz{v:6.1f} mus{m:6.1f} fx{f:6.1f} margen{v-10*np.log10(10**(m/10)+10**(f/10)):6.1f}")
