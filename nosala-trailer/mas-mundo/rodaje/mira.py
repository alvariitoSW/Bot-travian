# escucha una escena: palabras con tiempos + emoción de cada trozo entre silencios
import sys,re,soundfile as sf,numpy as np,librosa
sys.path.insert(0,'/home/user/t/es4')
from emo import emo
from faster_whisper import WhisperModel
import glob
W=WhisperModel(glob.glob('/root/.cache/huggingface/hub/models--Systran--faster-whisper-small/snapshots/*')[0],device='cpu',compute_type='int8',cpu_threads=4)
for f in sys.argv[1:]:
    x,s=sf.read(f);y=librosa.resample(x.astype('float32'),orig_sr=s,target_sr=16000)
    e=np.convolve(np.abs(x),np.ones(480)/480,'same');z=np.where(e>max(.004,.025*e.max()))[0];j=np.where(np.diff(z)>.30*s)[0];I=np.r_[z[0],z[j+1]];F=np.r_[z[j],z[-1]]
    w=[q for g in W.transcribe(y,language='es',word_timestamps=True,condition_on_previous_text=False)[0] for q in g.words]
    print(f"## {f.split('/')[-1]} {len(x)/s:.1f}s",flush=True)
    for a,b in zip(I,F):
        t=' '.join(q.word.strip() for q in w if a/s-.12<=(q.start+q.end)/2<=b/s+.12);p=x[a:b]
        if (b-a)/s<.25 and not t:print(f'   {a/s:.2f}-{b/s:.2f} chasquido');continue
        sf.write('/tmp/_p.wav',np.pad(p,4000),s);A,D,V=emo('/tmp/_p.wav')
        print(f'   {a/s:5.2f}-{b/s:5.2f} act {A:.2f} val {V:.2f} {20*np.log10(np.sqrt((p**2).mean())+1e-9):4.0f}dB | {t}',flush=True)
