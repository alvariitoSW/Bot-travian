from scipy.signal import resample_poly
import sys,soundfile as sf,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('/root/.cache/huggingface/hub/models--Systran--faster-whisper-small/snapshots/536b0662742c02347bc0e980a01041f333bce120',device='cpu',compute_type='int8',cpu_threads=2)
for f in sys.argv[1:]:
    x,sr=sf.read(f);s,_=m.transcribe(resample_poly(x,2,3).astype('float32'),language='es',word_timestamps=True)
    t=' '.join(f"{w.word.strip()}[{w.start:.1f}-{w.end:.1f}]" for q in s for w in q.words);rms=20*np.log10(np.sqrt((x**2).mean())+1e-9)
    c=np.fft.irfft(np.abs(np.fft.rfft(x[:sr*8]*1.,n=2**19))**2);a=int(sr/320);b=int(sr/60);print(f.split('/')[-1],round(len(x)/sr,1),'s',round(rms),'dB f0~',round(sr/(a+np.argmax(c[a:b]))),t,flush=True)
