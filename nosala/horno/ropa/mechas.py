# 7.º paso: la hoja de mechones (pelo.webp). Cada mechón se dibuja pelo a pelo, al cuádruple, y se reduce. Rojo: lo claro de cada pelo · verde: lo que tapan los de encima · alfa: el recorte.
import numpy as np;from PIL import Image,ImageDraw
L=1024;Q=3;rng=np.random.default_rng(31)
# caja de cada dibujo: x, y, ancho, alto (px). v=1 arriba (raíz), v=0 abajo (punta)
CAJ={};[CAJ.setdefault('largo',[]).append((i*96,0,96,320)) for i in range(8)];[CAJ.setdefault('barba',[]).append((i%4*112,320+i//4*224,112,224)) for i in range(8)];[CAJ.setdefault('ralo',[]).append((i*112,768,112,160)) for i in range(4)];[CAJ.setdefault('ceja',[]).append((768+i*84,0,84,150)) for i in range(3)];CAJ['pest']=[(768,160,256,160)];CAJ['orilla']=[(448,320+42*i,576,42) for i in range(3)];CAJ['melena']=[(448,448,576,576)]# la melena: el dibujo del pelo de la lámina, de lamina/melena.py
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
def onda(i):# un mechón ondulado: hebras finas y desiguales que nacen juntas, se abren un poco y acaban en dos o tres puntas afiladas
    PE=[];f=rng.uniform(.75,1.35);fa=rng.uniform(0,6.28);A_=rng.uniform(.085,.15);pun=[(rng.uniform(-.8,.8),rng.uniform(.78,.97)) for _ in range(2+i%2)];nh=62;U=np.sort(np.abs(rng.normal(0,.55,nh)))[::-1]*rng.choice([-1,1],nh)
    c=.5+A_*(np.sin(6.283*f*t+fa)-np.sin(fa))*t**.6;c+=.5-(c.max()+c.min())/2
    for k,u in enumerate(U):
        u=np.clip(u,-1.2,1.2);suel=rng.random()<.14;j=int(np.argmin([abs(u-q[0]) for q in pun]));l=pun[j][1]*rng.uniform(.70,1.02);an=.25*np.clip(1-t*.95,0,1)**.7*np.clip(.6+t*2.,0,1);x=c+u*an+(pun[j][0]*.10*t**1.8)+(rng.normal()*.13*t**2 if suel else rng.normal()*.018*t);x=x+.010*np.sin(t*rng.uniform(9,17)+k)*(.3+t)
        cl=.34+.22*np.exp(-((u-.15)/.4)**2)+rng.normal()*.21;PE.append((np.stack([np.clip(x,.015,.985),t*l],1),1.15*(1-.6*t)+.32,float(np.clip(cl,.04,1))))
    return PE
for i,c in enumerate(CAJ['largo']):pinta(c,onda(i))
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
import os;AJ=os.environ.get('LAMINA','lamina');_m=np.asarray(Image.open(AJ+'/melena.png')).astype(np.float32)/255;x,y,w,h=CAJ['melena'][0];A[y:y+h,x:x+w]=_m;_o=np.asarray(Image.open(AJ+'/orilla.png')).astype(np.float32)/255;_o[...,3]*=np.clip((np.arange(126)%42-7)/5,0,1)[:,None];A[320:446,448:1024]=_o# las puntas, con 8 píxeles de aire: si no, de lejos cogen la raíz de la tira de al lado y sale un hilo flotando alrededor del pelo
if __name__=='__main__':
    im=(np.clip(A,0,1)*255+.5).astype(np.uint8);Image.fromarray(im,'RGBA').save('pelo.webp',quality=82,alpha_quality=88,method=5,exact=True);import os;print('pelo.webp',os.path.getsize('pelo.webp'));Image.composite(Image.fromarray(im[...,[0,0,0]]),Image.new('RGB',(L,L),'#557'),Image.fromarray(im[...,3])).save('mechas.jpg')
