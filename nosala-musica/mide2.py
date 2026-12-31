import numpy as np,glob,subprocess
from scipy import signal as sg
for f in sorted(glob.glob('esc/*.raw')):
    x=np.fromfile(f,'<i2').reshape(-1,2)/32768.;subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ac','2','-ar','44100','-i',f,'-b:a','96k',f[:-3]+'mp3'])
    r=subprocess.run(['ffmpeg','-i',f[:-3]+'mp3','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    S=[float(l.split('S:')[1].split()[0]) for l in r.splitlines() if ' S:' in l and 'Parsed' in l];q=S[29::30]
    m=x.mean(1);d=abs(np.diff(m,3));e=np.convolve(abs(m),np.ones(200)/200,'same')[3:];k=np.where((d>.02)&(d>e*1.5))[0]
    P=abs(np.fft.rfft(m))**2;fr=np.fft.rfftfreq(len(m),1/44100)
    print(f"{f[4:-4]:9s} LUFS cada 3 s:",' '.join(f'{v:.0f}' for v in q),'| 2-5k %.0f dB'%(10*np.log10(P[(fr>2000)&(fr<5000)].sum()/P.sum())),'chasquidos',sorted(set((k/44100).round(1)))[:8])
