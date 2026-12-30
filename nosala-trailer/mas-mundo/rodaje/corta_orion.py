import soundfile as sf,numpy as np,subprocess as sp,os
from scipy.signal import butter,sosfilt
C={'o1_0':[(0,4.7),(4.75,8.0),(8.0,11.68),(11.68,14.56)],'o2_0':[(0,4.52),(4.52,7.63),(7.63,10.64),(10.64,13.44)],'o3_0':[(0,1.66),(1.66,3.0),(3.0,7.15),(7.15,12.75),(12.75,16)]}
D='/mnt/project-files/nosala/cielo/voz/';os.makedirs(D,exist_ok=True);n=0
for f,L in C.items():
    x,s=sf.read(f'ori/{f}.wav');r=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'));x=x/np.sqrt((x[r>r.max()*.12]**2).mean())*.11
    x=sosfilt(butter(2,70,'hp',fs=s,output='sos'),x);x=x+.18*sosfilt(butter(2,5500,'hp',fs=s,output='sos'),x);x=np.tanh(x*1.3)/1.3
    for a,b in L:
        n+=1;y=x[int(a*s):int(b*s)];e=np.convolve(np.abs(y),np.ones(960)/960,'same');z=np.where(e>.02*e.max())[0];i=max(0,z[0]-int(.03*s));j=min(len(y),z[-1]+int(.07*s));y=y[i:j].copy();k=int(.02*s);y[:k]*=np.linspace(0,1,k);k=int(.06*s);y[-k:]*=np.linspace(1,0,k);y=np.pad(y,(int(.2*s),int(.2*s)));sf.write('/tmp/o.wav',y,s)
        sp.run(['ffmpeg','-v','error','-y','-i','/tmp/o.wav','-b:a','96k','-ac','1',f'{D}{n:02d}.mp3'],check=True);print(f'{n:02d}',round(len(y)/s,2),'hueco ini',round(i/s,2),'fin',round(b-a-j/s,2),'pico',round(np.abs(y).max(),2))
