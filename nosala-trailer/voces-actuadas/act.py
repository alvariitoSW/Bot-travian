# cuánto actúa una toma: variación de tono (semitonos), de fuerza (dB) y ritmo
import sys,soundfile as sf,numpy as np,librosa
from scipy.signal import resample_poly
for f in sys.argv[1:]:
    x,s=sf.read(f);x=x.mean(1) if x.ndim>1 else x
    y=librosa.resample(x.astype('float32'),orig_sr=s,target_sr=16000)
    f0,v,_=librosa.pyin(y,fmin=60,fmax=500,sr=16000,frame_length=1024,hop_length=320);g=f0[v&~np.isnan(f0)]
    r=librosa.feature.rms(y=y,hop_length=320)[0];d=20*np.log10(r+1e-5);d=d[d>d.max()-40]
    st=12*np.log2(g/np.median(g)) if len(g)>5 else np.zeros(2)
    print(f"{f.split('/')[-1]:24} {len(x)/s:4.1f}s tono {np.median(g) if len(g) else 0:4.0f}Hz  varía {st.std():4.1f}st rango {np.percentile(st,95)-np.percentile(st,5):4.1f}  fuerza±{d.std():4.1f}dB  voz {len(g)/max(1,len(f0)):.2f} rms {20*np.log10(np.sqrt((x**2).mean())+1e-9):.0f}",flush=True)
