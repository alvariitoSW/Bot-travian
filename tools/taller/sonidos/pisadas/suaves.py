"""Pisadas suaves, de fondo: sin golpe seco, sin agudos ásperos, iguales de flojas. python3 suaves.py → suaves/*.ogg (mismos nombres)"""
from pisadas import *
import glob
def blando(x,n):
    e=np.abs(x);h=int(.004*R);l=int(.060*R);r=np.sqrt(np.convolve(x*x,np.ones(h)/h,'same')+1e-10);m=np.sqrt(np.convolve(x*x,np.ones(l)/l,'same')+1e-10)
    q=20*np.log10(r/m);g=-np.clip((q-1.)*.85,0,9);k=np.hanning(int(.006*R));g=np.convolve(g,k/k.sum(),'same');x=x*10**(g/20) # el golpe seco, hasta 9 dB menos
    from scipy.ndimage import maximum_filter1d,minimum_filter1d
    F=np.fft.rfft(x,2*len(x));f=np.fft.rfftfreq(2*len(x),1/R)+1e-6;c={'roca':2600,'camino':2600,'madera':2300,'agua':3400,'hojarasca':3000}.get(n.replace('-corre',''),2900)
    G=1/np.sqrt(1+(f/c)**3.2);G*=10**(-5*np.exp(-(np.log2(f/3300)/.75)**2)/20);G*=10**(2.0*np.exp(-(np.log2(f/240)/1.1)**2)/20) # agudos que se apagan poco a poco, menos dureza a 2–5 kHz, algo más de cuerpo
    x=np.fft.irfft(F*G)[:len(x)];L=int(.1*R);to=np.sqrt(np.convolve(x*x,np.ones(L)/L,'same').max())*2.0;k=np.hanning(int(.008*R));g=np.minimum(1,to/(maximum_filter1d(np.abs(x),int(.004*R))+1e-9));g=np.convolve(minimum_filter1d(g,len(k)),k/k.sum(),'same');x=x*g # ningún pico pasa de 6 dB sobre el cuerpo del paso
    a=int((.010 if 'corre' in n else .016)*R);x[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2;b=min(int(.16*R),len(x)//2);x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2;return x
if __name__=='__main__':
    os.makedirs('suaves',exist_ok=True);cat=json.load(open('pisadas/catalogo.json'))
    cen=lambda s:(lambda A,f:(A*f).sum()/A.sum())(np.abs(np.fft.rfft(s))**2,np.fft.rfftfreq(len(s),1/R));cre=lambda s:20*np.log10(abs(s).max()/np.sqrt((s**2).mean()))
    for n,c in cat.items():
        A=[];B=[]
        for a in c['archivos']:
            x=lee('pisadas/'+a[:-3]+'wav');x=x.mean(0) if x.ndim>1 else x;y=blando(x,n);y=y*10**((-26-fuerza(y))/20);A.append((cen(x),cre(x)));B.append((cen(y),cre(y),abs(y).max()));o='suaves/'+a[:-4]+'.wav';w=wave.open(o,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes());w.close();subprocess.run(['ffmpeg','-v','error','-y','-i',o,'-c:a','libvorbis','-q:a','3',o[:-3]+'ogg'],check=True);os.remove(o)
        print(f'{n:15} brillo {np.mean([q[0] for q in A]):5.0f} → {np.mean([q[0] for q in B]):5.0f} Hz · golpe {np.mean([q[1] for q in A]):4.1f} → {np.mean([q[1] for q in B]):4.1f} dB')
