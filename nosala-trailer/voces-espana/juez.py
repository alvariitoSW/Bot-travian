# escucha: idioma que cree oír (es/el), texto, y la z frente a la s: en España la z suena mucho más floja que la s
import sys,re,soundfile as sf,numpy as np
from scipy.signal import resample_poly
from math import gcd
from faster_whisper import WhisperModel
m=WhisperModel('/root/.cache/huggingface/hub/models--Systran--faster-whisper-small/snapshots/536b0662742c02347bc0e980a01041f333bce120',device='cpu',compute_type='int8',cpu_threads=2)
def fric(x,sr,a,b):
    y=x[int(max(0,a)*sr):int(b*sr)];h=int(.02*sr);best=(-99,0)
    for i in range(0,max(1,len(y)-h),h//2):
        s=np.abs(np.fft.rfft(y[i:i+h]*np.hanning(len(y[i:i+h]))))**2;f=np.fft.rfftfreq(len(y[i:i+h]),1/sr);hi=s[f>3000].sum();lo=s[(f>80)&(f<1500)].sum()
        if hi/(lo+1e-12)>1.0:
            e=10*np.log10(hi+1e-12);c=(s*f)[f>1500].sum()/s[f>1500].sum()
            if e>best[0]:best=(e,c)
    return best
for F in sys.argv[1:]:
    x,sr=sf.read(F);x=x if x.ndim==1 else x.mean(1);y=resample_poly(x,16000//gcd(sr,16000),sr//gcd(sr,16000)).astype('float32')
    _,_,L=m.detect_language(y);L=dict(L);S,_=m.transcribe(y,language='es',word_timestamps=True);W=[w for s in S for w in s.words];Z=[];Q=[]
    for w in W:
        p=re.sub(r'\W','',w.word.lower())
        if p in('vez',):Z.append(fric(x,sr,w.end-.18,w.end+.06))
        elif p.startswith('cinco'):Z.append(fric(x,sr,w.start-.04,w.start+.2))
        elif p.endswith('s'):Q.append(fric(x,sr,w.end-.18,w.end+.06))
    g=lambda A:' '.join(f'{e:.0f}dB/{c/1000:.1f}k' for e,c in A)
    print(F.split('/')[-1],f"{len(x)/sr:.1f}s es {L.get('es',0):.2f} el {L.get('el',0):.2f} | z: {g(Z)} | s: {g(Q)} |",' '.join(w.word.strip() for w in W),flush=True)
