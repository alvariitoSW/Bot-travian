# 7.º paso: la hoja de mechones (pelo.webp). Cada mechón se dibuja pelo a pelo, al cuádruple, y se reduce. Rojo: lo claro de cada pelo · verde: lo que tapan los de encima · alfa: el recorte.
import numpy as np;from PIL import Image,ImageDraw
L=1024;Q=3;rng=np.random.default_rng(31)
# caja de cada dibujo: x, y, ancho, alto (px). v=1 arriba (raíz), v=0 abajo (punta)
CAJ={};[CAJ.setdefault('largo',[]).append((i*128,0,128,448)) for i in range(8)];[CAJ.setdefault('barba',[]).append((i*128,448,128,224)) for i in range(8)];[CAJ.setdefault('ralo',[]).append((i*128,672,128,160)) for i in range(4)];[CAJ.setdefault('ceja',[]).append((512+i*96,672,96,160)) for i in range(3)];CAJ['pest']=[(800,672,224,160)];CAJ['manto']=[(0,832,1024,192)]
A=np.zeros((L,L,4),np.float32)
def pinta(c,PE,fondo=0):# PE: lista de (puntos en 0..1, grosor px, claro)
    x,y,w,h=c;a=np.zeros((h*Q,w*Q),np.float32);r=np.zeros_like(a)+.35;o=np.zeros_like(a)+.45;m=len(PE)
    for i,(p,g,k) in enumerate(PE):
        im=Image.new('L',(w*Q,h*Q),0);d=ImageDraw.Draw(im);p=np.asarray(p)*[w*Q,h*Q];n=len(p);g=np.broadcast_to(g,n)
        for j in range(n-1):
            gr=max(1,int(round(g[j]*Q)));d.line([tuple(p[j]),tuple(p[j+1])],fill=255,width=gr)
        e=np.asarray(im)>127;a[e]=1;r[e]=k;o[e]=.45+.55*(i/m)**.8
        # sombra del pelo sobre los de debajo
        s=np.roll(e,(Q,Q),(0,1))&~e;o[s]*=.80
    if fondo:a[:]=1
    f=lambda v:v.reshape(h,Q,w,Q).mean((1,3));al=f(a);A[y:y+h,x:x+w]=np.stack([f(r*a)/np.maximum(al,1e-3)*(al>0)+.4*(al==0),f(o*a)/np.maximum(al,1e-3)*(al>0)+.5*(al==0),np.linspace(1,0,h)[:,None]*np.ones(w),al],-1)
t=np.linspace(0,1,22)
for i,c in enumerate(CAJ['largo']):
    PE=[];pun=[(rng.uniform(.25,.75),rng.uniform(.80,.97)) for _ in range(2+i%3)];fa=rng.uniform(0,6);on=rng.uniform(.03,.07)*(1+.8*(i%2))
    for k in range(46):
        x0=np.clip(rng.normal(.5,.19),.08,.92);px,py=pun[rng.integers(len(pun))];l=py*rng.uniform(.72,1.02);suel=rng.random()<.14;px=px+rng.normal()*(.13 if suel else .05)
        x=x0+(px-x0)*t**1.35+on*np.sin(t*5.2+fa+rng.normal()*.35)*t+(.05*np.sin(t*9+k)*t if suel else 0);PE.append((np.stack([np.clip(x,.02,.98),t*l],1),1.25*(1-.6*t)+.35,np.clip(rng.normal(.50,.22)+(.12 if suel else 0),.1,1)))
    pinta(c,PE)
for i,c in enumerate(CAJ['barba']):
    PE=[];cu=rng.uniform(-.22,.22)
    for k in range(15+i*2):x0=rng.uniform(.08,.92);l=rng.uniform(.45,.97);px=x0+(.5-x0)*.45+cu+rng.normal()*.12;x=x0+(px-x0)*t**1.4+.055*np.sin(t*7+k)*t;PE.append((np.stack([np.clip(x,.02,.98),t*l],1),1.7*(1-.65*t)+.35,np.clip(rng.normal(.5,.2),.1,1)))
    pinta(c,PE)
for i,c in enumerate(CAJ['ralo']):
    PE=[]
    for k in range(9+i*2):x0=rng.uniform(.08,.92);l=rng.uniform(.4,.97);px=x0+rng.normal()*.16;x=x0+(px-x0)*t**1.5;PE.append((np.stack([np.clip(x,.02,.98),t*l],1),1.5*(1-.6*t)+.3,np.clip(rng.normal(.5,.2),.1,1)))
    pinta(c,PE)
for i,c in enumerate(CAJ['ceja']):
    PE=[]
    for k in range(11+i*2):x0=rng.uniform(.10,.90);l=rng.uniform(.5,.97);px=x0+rng.normal()*.10+.12;x=x0+(px-x0)*t**1.5;PE.append((np.stack([np.clip(x,.02,.98),t*l],1),2.0*(1-.7*t)+.3,np.clip(rng.normal(.45,.15),.1,1)))
    pinta(c,PE)
for c in CAJ['pest']:
    PE=[]
    for k in range(46):x0=(k+rng.uniform(.1,.9))/46;l=rng.uniform(.55,.97);px=x0+(x0-.42)*.10+rng.normal()*.012;x=x0+(px-x0)*t**1.6;PE.append((np.stack([np.clip(x,.005,.995),t*l],1),2.2*(1-.8*t)+.3,.25))
    pinta(c,PE)
for c in CAJ['manto']:
    PE=[]
    for k in range(1500):x0=rng.uniform(-.02,1.02);y0=rng.uniform(-.3,.9);l=rng.uniform(.25,.7);x=x0+.006*np.sin(t*3+x0*25)+rng.normal()*.0025*t;PE.append((np.stack([x,y0+t*l],1),1.4,np.clip(rng.normal(.45,.2),.05,1)))
    pinta(c,PE,1)
if __name__=='__main__':
    im=(np.clip(A,0,1)*255+.5).astype(np.uint8);Image.fromarray(im,'RGBA').save('pelo.webp',quality=82,alpha_quality=88,method=5,exact=True);import os;print('pelo.webp',os.path.getsize('pelo.webp'));Image.composite(Image.fromarray(im[...,[0,0,0]]),Image.new('RGB',(L,L),'#557'),Image.fromarray(im[...,3])).save('mechas.jpg')
