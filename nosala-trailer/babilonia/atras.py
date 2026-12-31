# El recuerdo vuelve atrás: junta trozos ya rodados, los pasa al revés cada vez más deprisa y los deforma como agua golpeada.
# python atras.py salida duracion golpes(seg,seg) fichero:ini:fin …   (los trozos van en orden de aparición, ya hacia atrás)
import sys,subprocess as sp,numpy as np
from scipy.ndimage import map_coordinates
o,D,go,*L=sys.argv[1:];D=float(D);go=[float(x) for x in go.split(',')];W,H=1600,680;n=round(D*24)
F=[]
for l in L:
    f,a,b=l.split(':');r=sp.run(['ffmpeg','-v','error','-i',f,'-vf',f'trim={a}:{b},setpts=PTS-STARTPTS,fps=24','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout;x=np.frombuffer(r,np.uint8).reshape(-1,H,W,3)[::-1];F.append(x)
N=[len(x) for x in F];T=np.concatenate([[(k,i) for i in range(m)] for k,m in enumerate(N)])
u=np.linspace(0,1,n);pos=((.35*u+.65*u**2.2)*(len(T)-1))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);cx,cy=W*.5,H*.52;dx,dy=(xx-cx)/H,(yy-cy)/H*1.25;r=np.hypot(dx,dy)+1e-4
p=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','10','-pix_fmt','yuv444p',o],stdin=sp.PIPE)
for i in range(n):
    t=i/24;a=pos[i];v=max(1,(pos[min(n-1,i+1)]-pos[max(0,i-1)])/2);im=np.zeros((H,W,3),np.float32);m=min(6,int(np.ceil(v)))
    for q in range(m):k,j=T[int(np.clip(a+v*(q/m-.5),0,len(T)-1))];im+=F[k][j]
    im/=m;am=np.zeros_like(r)
    for g in go:
        d=t-g
        if d>=0:f=r-1.05*d;am+=np.exp(-d*1.6)*np.cos(f*34)*np.exp(-np.abs(f)*5)
    am*=34;sx=dx/r*am;sy=dy/r*am;c=[(yy+sy*k,xx+sx*k) for k in(1.0,1.06,1.12)]
    ou=np.stack([map_coordinates(im[...,z],c[z],order=1,mode='mirror') for z in range(3)],-1)
    lu=np.clip(am*.0,0,1);fl=sum(max(0,1-(t-g)*5) for g in go if t>=g);ou=ou*(1+.012*am[...,None])*(1+.5*fl);l=ou.mean(-1,keepdims=True);ou=l+(ou-l)*.72;ou=ou*np.array([.92,1.,1.08],np.float32)
    p.stdin.write(np.clip(ou,0,255).astype(np.uint8).tobytes())
p.stdin.close();p.wait();print(o,n)
