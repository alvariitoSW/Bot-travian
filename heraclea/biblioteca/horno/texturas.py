import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
O=sys.argv[1];rng=np.random.default_rng(4)
def ruido(n,o,p0=4,g=.55):
    s=np.zeros((n,n));a=1;t=0;p=p0
    for _ in range(o):
        q=rng.random((p,p));q=np.pad(q,((0,1),(0,1)),mode='wrap');x=np.arange(n)/n*p;i=x.astype(int);f=x-i;f=f*f*(3-2*f)
        A=q[i][:,i];B=q[i][:,i+1];C=q[i+1][:,i];D=q[i+1][:,i+1];fx=f[None];fy=f[:,None]
        s+=a*((A*(1-fx)+B*fx)*(1-fy)+(C*(1-fx)+D*fx)*fy);t+=a;a*=g;p*=2
        if p>n//2:break
    return s/t
def guarda(n,a,q=88):Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(f'{O}/{n}.webp',quality=q)
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
N=1024
# losas: piedra crema a rompejunta, con cenefa de vez en cuando, como las calles del mapa
a=ruido(N,7);b=ruido(N,6,16);im=np.zeros((N,N,3));f=6
y,x=np.mgrid[0:N,0:N];fl=y*f//N;d=np.where(fl%2==0,0,N//8);co=((x+d)%N)*4//N
c=[hx('e4d2b4'),hx('d9c4a2'),hx('ecdcc0'),hx('d3b894')];r=rng.integers(0,4,(f,4));to=rng.uniform(.92,1.04,(f,4))
im=np.array(c)[r[fl,co]]*to[fl,co][...,None];im*=(.82+.26*a+.12*b)[...,None]
ju=np.minimum(np.minimum((y*f)%N,N-(y*f)%N)/f,np.minimum(((x+d)*4)%N,N-((x+d)*4)%N)/4);k=np.clip((ju-1.5)/4,0,1);im=im*(.55+.45*k)[...,None];guarda('suelo',im)
# paño: estuco cálido
im=hx('f3e4c8')*(.86+.16*ruido(N,6)+.05*ruido(N,6,32))[...,None];guarda('muro',im)
# mármol blanco con vetas
u=ruido(N,6);v=ruido(N,6,3);ve=np.exp(-(np.abs(u-v)*26)**1.1);im=hx('f6f1e8')*(.93+.07*ruido(N,6,8))[...,None];im=im*(1-.22*ve[...,None])+hx('b9a58c')*(.22*ve[...,None]);guarda('marmol',im)
# madera
g=ruido(N,5,6);yy=np.mgrid[0:N,0:N][0]/N;an=.5+.5*np.sin((yy*22+g*5)*6.283);im=(hx('7a4a28')*(1-an[...,None]*.45)+hx('4d2b16')*an[...,None]*.45)*(.8+.3*ruido(N,5,64))[...,None];guarda('madera',im)
# greca: un tramo cuadrado que se repite
G=256;i=Image.new('RGB',(G,G),'#e9c877');w=ImageDraw.Draw(i);c='#1d5754';t=24
w.rectangle([0,0,G,12],fill='#8d3324');w.rectangle([0,G-12,G,G],fill='#8d3324')
P=[(0,216),(40,216),(40,52),(208,52),(208,164),(112,164),(112,112),(150,112)];w.line(P,fill=c,width=t,joint='curve');w.line([(208,216),(256,216)],fill=c,width=t);w.line([(40,216),(256,216)],fill=c,width=t)
i.save(f'{O}/greca.webp',quality=92)
