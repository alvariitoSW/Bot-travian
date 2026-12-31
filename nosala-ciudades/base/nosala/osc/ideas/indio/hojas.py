# Las hojas del estilo indio. Materiales: Poly Haven (CC0), 1K. Plantas: pintadas aquí por cálculo.
# rg = relieve, b = alto (como roc_n del juego). python3 hojas.py
import numpy as np,math,random
from PIL import Image,ImageDraw,ImageFilter
PH='./ciu/indio/ph/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);srg=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,None)**(1/2.4)-.055)
def mat(n,o,meta,sat=1,con=1,gira=False):
    c=lin(np.asarray(Image.open(PH+n+'_c.jpg').convert('RGB'),float)/255);nn=np.asarray(Image.open(PH+n+'_n.jpg').convert('RGB'),float)/255;h=np.asarray(Image.open(PH+n+'_h.jpg').convert('L'),float)/255
    ao=np.asarray(Image.open(PH+n+'_o.jpg').convert('L'),float)/255
    if o=='rev': # los parches grises (cemento) pasan a barro
        g=c.mean(2,keepdims=True);sa=(c.max(2)-c.min(2))/(c.max(2)+1e-6);k=np.clip((.30-sa)/.14,0,1);k=np.asarray(Image.fromarray((k*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2)),float)[...,None]/255;c=c*(1-k)+g*np.array([1.18,.92,.68])*.86*k
    # quita las manchas muy anchas: así no se nota que se repite
    g=c.mean(2,keepdims=True);b=np.asarray(Image.fromarray((np.clip(srg(g[...,0]),0,1)*255).astype('uint8')).resize((8,8),Image.BOX).resize((1024,1024),Image.BICUBIC),float)/255;b=lin(b)[...,None];c=c*(b.mean()/b)**.7
    g=c.mean(2,keepdims=True);c=g+(c-g)*sat;c=np.clip(c,0,None);m=c.mean((0,1));l=c.mean(2,keepdims=True)/c.mean();c=c*np.array(meta)/m*(l**(con-1));c*=np.array(meta)/c.mean((0,1));c*=.55+.45*ao[...,None]**.8
    lo,hi=np.percentile(h,[1,99]);h=np.clip((h-lo)/(hi-lo),0,1)
    Image.fromarray((np.clip(srg(c),0,1)*255+.5).astype('uint8')).save(f'tex/{o}_c.webp',quality=86,method=6)
    N=np.dstack([nn[...,0],1-nn[...,1],h]) # v crece hacia abajo, como en las hojas del juego
    Image.fromarray((np.clip(N,0,1)*255+.5).astype('uint8')).save(f'tex/{o}_n.webp',quality=90,method=6);print(o,c.mean((0,1)).round(3))
mat('castle_brick_02_red','lad',(.335,.20,.132),.62,1.0)
mat('rough_plaster_broken','rev',(.545,.465,.365),.72,.62)
mat('brown_planks_09','mad',(.36,.31,.26),.6,.80)
mat('mud_cracked_dry_03','bar',(.40,.31,.225),.8,1.1)
# ── plantas ── 2048 y se reduce
S=2048;IM=np.zeros((S,S,4),float)
random.seed(5);R=random.random
def hoja(d,base,ang,l,w,co,forma,cola=.0,nerv=True):
    """una hoja: base, ángulo (grados, 0 arriba), largo, ancho máximo"""
    a=math.radians(ang);ux,uy=math.sin(a),-math.cos(a);vx,vy=math.cos(a),math.sin(a);cu=(R()-.5)*.3*l
    P=lambda t,s:(base[0]+ux*l*t+vx*(s*w+cu*t*t),base[1]+uy*l*t+vy*(s*w+cu*t*t));n=22
    f=forma;iz=[P(t/n,-f(t/n)) for t in range(n+1)];de=[P(t/n,f(t/n)) for t in range(n+1)]
    k=.8+.4*R();c=[int(max(0,min(255,v*k))) for v in co]
    d.polygon(iz+de[::-1],fill=tuple(c)+(255,));d.polygon(iz+[P(t/n,0) for t in range(n,-1,-1)],fill=tuple(int(v*.84) for v in c)+(255,))
    if nerv:
        d.line([P(t/n,0) for t in range(n+1)],fill=tuple(min(255,int(v*1.38+10)) for v in c)+(255,),width=max(2,int(w*.05)))
        for i in range(2,9):
            t=i/12
            for s in(-1,1):d.line([P(t,0),P(min(1,t+.13),s*f(min(1,t+.13))*.86)],fill=tuple(min(255,int(v*1.16+4)) for v in c)+(255,),width=max(1,int(w*.022)))
pipal=lambda t:(max(0,math.sin(math.pi*min(1,(t/.80))**.62))**.85*(1-.12*t) if t<.74 else .30*max(0,(1-t)/.26)**1.5+.012)*.5 if t>0 else 0
def pip(t):
    if t<=0:return .06
    if t<.70:return .5*math.sin(math.pi*(t/.86)**.60)**.9 if (t/.86)<1 else 0
    y=.5*math.sin(math.pi*(.70/.86)**.60)**.9;q=min(1,(t-.70)/.30);return y*(1-q)**2.2+.012*(1-q)
bany=lambda t:.5*max(0,math.sin(math.pi*t**.9))**.62
def celda(x,y,w,h,fn):
    im=Image.new('RGBA',(w,h),(0,0,0,0));fn(ImageDraw.Draw(im),w,h);IM[y:y+h,x:x+w]=np.asarray(im,float)/255
def rama(forma,co,n,l,w,flo=False):
    def f(d,W,H):
        K=[(W*.5,H*.985)];x=W*.5
        for i in range(1,9):x+=(R()-.5)*W*.05;K.append((x,H*(.985-.62*i/8)))
        d.line(K,fill=(92,74,58,255),width=9)
        for i in range(n):
            t=.13+.87*i/(n-1);j=min(7,int(t*8));b=K[j];s=-1 if i%2 else 1;an=s*(100-88*t)*(.75+.4*R());L=l*W*(.8+.35*R());b2=(b[0]+math.sin(math.radians(an))*L*.22,b[1]-math.cos(math.radians(an))*L*.22)
            d.line([b,b2],fill=(150,140,84,255),width=5);hoja(d,b2,an+(R()-.5)*30,L,w*W,random.choice(co),forma)
    return f
def ramita(forma,co,l,w,m=7,q=4):
    # una rama con ramitas a los lados: muchas hojas menudas, ninguna igual
    def f(d,W,H):
        K=[(W*.5,H*.99)];x=W*.5
        for i in range(1,11):x+=(R()-.5)*W*.05;K.append((x,H*(.99-.70*i/10)))
        d.line(K,fill=(84,70,54,255),width=7);T=[]
        for i in range(m):
            t=.10+.80*i/(m-1);b=K[int(t*10)];s=-1 if i%2 else 1;an=math.radians(s*(74-44*t)*(.8+.4*R()));L=W*(.42-.20*t)*(.8+.35*R());c=(R()-.5)*.5
            P=[(b[0]+math.sin(an+c*j/q)*L*j/q,b[1]-math.cos(an+c*j/q)*L*j/q) for j in range(q+1)];d.line(P,fill=(98,84,58,255),width=4)
            for j in range(1,q+1):
                for z in((-1,1) if j<q else (-.9,.1,.9)):T.append((P[j],math.degrees(an)+z*(62+R()*22)))
        for j in range(5):T.append((K[min(10,6+j)],(-1)**j*(50-8*j)))
        random.shuffle(T)
        for b,an in T:
            if R()<.10:continue
            hoja(d,b,an+(R()-.5)*34,l*W*(.72+.5*R()),w*W*(.8+.35*R()),random.choice(co),forma,nerv=False)
    return f
VP=[(82,98,64),(92,108,70),(72,90,60),(104,116,76),(86,98,68),(114,110,72)];VB=[(72,92,62),(82,102,68),(64,82,57),(94,110,72)]
celda(0,0,512,512,ramita(pip,VP,.150,.125));celda(512,0,512,512,ramita(pip,VP,.165,.135,6))
celda(1024,0,512,512,ramita(bany,VB,.165,.085,7));celda(1536,0,512,512,ramita(bany,VB,.180,.092,6))
# abanico de palmira: hojas en círculo plegadas, puntas sueltas
def abanico(co,seca):
    def f(d,W,H):
        o=(W*.5,H*.53);n=40
        for i in range(n):
            a=-112+224*i/(n-1)+(R()-.5)*3;L=W*(.44+.055*R())*(1-.16*abs(a)/112);r=math.radians(a);e=(o[0]+math.sin(r)*L,o[1]-math.cos(r)*L+(abs(a)/150)**2*H*.02);h=math.radians(224/n*.62);m=.56+.14*R();
            if seca and R()<.3:L*=.6;e=(o[0]+math.sin(r)*L,o[1]-math.cos(r)*L)
            p=lambda q,k:(o[0]+math.sin(r+k)*L*q,o[1]-math.cos(r+k)*L*q);c=random.choice(co);k=.85+.3*R();c=[int(v*k) for v in c]
            d.polygon([o,p(m,-h),e,p(m*.98,0)],fill=tuple(int(v*.72) for v in c)+(255,));d.polygon([o,p(m*.98,0),e,p(m,h)],fill=tuple(min(255,int(v*1.12)) for v in c)+(255,));d.line([o,e],fill=tuple(min(255,int(v*1.3)) for v in c)+(255,),width=3)
        d.line([o,(W*.5,H)],fill=(138,122,82,255),width=22);d.ellipse([o[0]-26,o[1]-26,o[0]+26,o[1]+26],fill=(150,134,88,255))
    return f
celda(0,512,1024,1024,abanico([(92,106,70),(104,116,76),(82,98,66),(116,118,76)],0))
# palma datilera: raquis tendido, base a la izquierda
def fronda(co,seca):
    def f(d,W,H):
        n=64
        for i in range(n):
            t=i/(n-1);x=W*(.06+.86*t);L=H*.47*max(0,math.sin(math.pi*(.12+.80*t)))**.7*(.9+.2*R())
            for s in(-1,1):
                if seca and R()<.35:continue
                e=(x+L*.95+(R()-.5)*20,H*.5+s*L*(.95-.35*t)+(R()*L*.35 if seca else 0));c=random.choice(co);w=7;d.polygon([(x-w,H*.5),(x+w,H*.5),((x+e[0])/2+4,(H*.5+e[1])/2),e],fill=tuple(c)+(255,));d.line([(x,H*.5),e],fill=tuple(int(v*.7) for v in c)+(255,),width=2)
        d.line([(0,H*.5),(W*.95,H*.5)],fill=(150,132,90,255),width=11)
    return f
celda(1024,512,1024,512,fronda([(92,108,74),(106,118,80),(80,96,68)],0));celda(1024,1024,1024,512,fronda([(142,120,82),(158,134,92),(120,100,70)],1))
def mata(co,n,ab,al,esp):
    def f(d,W,H):
        for i in range(n):
            x=W*(.5+(R()-.5)*.35);a=(R()-.5)*ab;L=H*(al*(.6+.4*R()));K=[(x+math.sin(a*t*1.3)*L*t,H-L*t*math.cos(a*t*.6)) for t in [j/8 for j in range(9)]];c=random.choice(co)
            for j in range(8):d.line([K[j],K[j+1]],fill=tuple(int(v*(.55+.45*(j/7)**.6)) for v in c)+(255,),width=max(4,int(10*(1-j/9))))
            if esp and R()<.4:
                x,y=K[-1]
                for j in range(9):d.ellipse([x+j*2.5*math.copysign(1,a)-4,y+j*5-4,x+j*2.5*math.copysign(1,a)+4,y+j*5+5],fill=(176,150,98,255))
    return f
def rastro(d,W,H): # tres macollas de rastrojo de arroz: canas segadas, pajas dobladas
    for m in range(3):
        cx=W*(.2+.3*m+(R()-.5)*.06)
        for i in range(34):
            x=cx+(R()-.5)*W*.14;a=(x-cx)/W*7+(R()-.5)*.7;L=H*(.34+.34*R()+(.22 if R()<.15 else 0));c=random.choice([(206,178,120),(184,154,100),(222,196,140),(160,132,84)]);K=[(x+math.sin(a*t*1.2)*L*t,H-L*t*math.cos(a*t*.5)) for t in [j/5 for j in range(6)]]
            for j in range(5):d.line([K[j],K[j+1]],fill=tuple(int(v*(.50+.50*(j/4)**.7)) for v in c)+(255,),width=max(5,int(12*(1-j/9))))
celda(0,1536,512,512,mata([(170,146,98),(150,128,84),(186,164,116)],70,1.7,.95,1));celda(512,1536,512,512,rastro)
def loto(d,W,H):
    c=(W/2,H/2);n=80;P=[]
    for i in range(n):a=(i/n)*2*math.pi;r=W*.47*(1+.025*math.sin(a*9)+.02*math.sin(a*5+1))*(1-.62*max(0,1-abs(((a-math.pi/2+math.pi)%(2*math.pi))-math.pi)/.22));P.append((c[0]+math.cos(a)*r,c[1]+math.sin(a)*r))
    d.polygon(P,fill=(96,116,76,255));
    for i in range(19):a=math.pi/2+.25+i/18*(2*math.pi-.5);d.line([c,(c[0]+math.cos(a)*W*.45,c[1]+math.sin(a)*W*.45)],fill=(134,148,98,255),width=5)
    for i in range(14):a=R()*6.28;r=R()*W*.38;x,y=c[0]+math.cos(a)*r,c[1]+math.sin(a)*r;q=6+R()*18;d.ellipse([x-q,y-q,x+q,y+q],fill=(126,118,72,150))
    d.ellipse([c[0]-16,c[1]-16,c[0]+16,c[1]+16],fill=(156,164,118,255))
celda(1024,1536,512,512,loto)
def flor(d,W,H):
    o=(W/2,H*.62);d.line([o,(W/2,H)],fill=(104,116,74,255),width=16)
    for n,L,ab,c in((9,.50,1.45,(214,200,186)),(7,.52,.95,(228,214,198)),(5,.50,.45,(240,230,214))):
        for i in range(n):
            a=(-ab+2*ab*i/(n-1));hoja(d,o,math.degrees(a),L*W,.17*W,c,lambda t:.5*max(0,math.sin(math.pi*min(1,t)**.8))**.8,nerv=False)
celda(1536,1536,512,512,flor)
# sangra el color hacia fuera para que no haya cerco oscuro
rgb,a=IM[...,:3]*IM[...,3:],IM[...,3:]
im=Image.fromarray((np.dstack([IM[...,:3],IM[...,3]])*255).astype('uint8'),'RGBA')
ac=np.zeros_like(rgb);w=np.zeros_like(a)
for r in(3,9,27,80):
    A=np.asarray(Image.fromarray((a[...,0]*255).astype('uint8')).filter(ImageFilter.BoxBlur(r)),float)[...,None]/255;C=np.dstack([np.asarray(Image.fromarray((np.clip(rgb[...,k],0,1)*255).astype('uint8')).filter(ImageFilter.BoxBlur(r)),float) for k in range(3)])/255
    k=(1-w)*(A>.004);ac+=k*C/np.maximum(A,.004);w+=k
o=np.where(a>.99,IM[...,:3],np.where(w>0,ac,.35));O=Image.fromarray((np.dstack([np.clip(o,0,1),a[...,0]])*255).astype('uint8'),'RGBA').resize((1024,1024),Image.LANCZOS)
O.save('tex/pla_c.webp',quality=88,method=6,exact=True);B=Image.new('RGB',(1024,1024),(150,160,170));B.paste(O,(0,0),O);B.save(PH+'pla.jpg')
