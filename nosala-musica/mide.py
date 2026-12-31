#!/usr/bin/env python3
"""Mide las piezas: tope, volumen, chirrido (2–5 kHz frente al total), saltos y costura del bucle. python3 mide.py SALIDA"""
import sys,json,subprocess,numpy as np
d=sys.argv[1];O=json.load(open(d+'/musica.json'));W={}
for n,o in O.items():
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{d}/{n}.mp3','-f','f32le','-ac','2','-ar','44100','-'],capture_output=True).stdout;x=np.frombuffer(r,'<f4').reshape(-1,2);W[n]=x;m=x.mean(1)
    P=abs(np.fft.rfft(m*np.hanning(len(m))))**2;f=np.fft.rfftfreq(len(m),1/44100);T=P.sum();b=lambda a,c:10*np.log10(P[(f>=a)&(f<c)].sum()/T+1e-12)
    e=np.sqrt(np.convolve(m**2,np.ones(17640)/17640,'valid')[::2000]);s=abs(np.diff(m,2)).max()/abs(m).max();j=''
    if 'lazo' in o:
        a,c=[int(round(k*44100)) for k in o['lazo']];q=x[c-3000:c],x[a-3000:a];j=f"costura {np.corrcoef(q[0].mean(1),q[1].mean(1))[0,1]:.3f} vaivén {20*np.log10(e.max()/e.min()):.0f}dB"
    print(f"{n:13s} {o['seg']:5.1f}s pico{20*np.log10(abs(x).max()):6.1f} rms{20*np.log10(np.sqrt((m**2).mean())):6.1f} max.4s{20*np.log10(e.max()):6.1f} | <150 {b(0,150):5.1f} 2-5k {b(2000,5000):6.1f} >5k {b(5000,2e4):6.1f} centro {(f*P).sum()/T:5.0f}Hz salto {s:.3f} {j}")
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as p
F,A=p.subplots(3,3,figsize=(17,11))
for a,n in zip(A.flat,'lira1 siringa2 peligro muerde2 suspiro1 dios-calma dios-ira cueva recuerdo'.split()):a.specgram(W[n].mean(1),4096,44100,noverlap=3000,cmap='magma',vmin=-130,vmax=-50);a.set_ylim(40,2500);a.set_yscale('log');a.set_title(n)
p.tight_layout();p.savefig(d+'/esp.png',dpi=65)
