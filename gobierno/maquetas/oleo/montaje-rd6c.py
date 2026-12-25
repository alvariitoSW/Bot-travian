import numpy as np, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0,'/home/user/bot-travian/gobierno/maquetas/oleo'); import pinceles3 as P
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',s)
OUT='/home/user/bot-travian/gobierno/capturas-tarea/'
def L(p): return np.asarray(Image.open(p).convert('RGB'),np.float32)/255
def I(a): return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
def foco(A,R,cx,cy,rx,ry):
    R=P.kuwahara(R,4)*np.array([1.03,1.0,0.95])
    H,W,_=A.shape; yy,xx=np.mgrid[0:H,0:W]; d=np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2)
    m=np.clip(1.6-d*1.2,0,1)[...,None]; return A*(1-m)+R*m
def etiqueta(im,t,y=8):
    d=ImageDraw.Draw(im); f=F(26); w=d.textlength(t,font=f)
    d.rounded_rectangle((10,y,26+w,y+40),8,fill=(30,22,16)); d.text((18,y+6),t,font=f,fill=(240,225,190)); return im
def par(a,b,ta,tb,nombre,alto=None):
    a,b=a.copy(),b.copy()
    if alto: a=a.crop((0,0,a.size[0],alto)); b=b.crop((0,0,b.size[0],alto))
    etiqueta(a,ta); etiqueta(b,tb)
    h=Image.new('RGB',(a.size[0]+b.size[0]+12,max(a.size[1],b.size[1])),(250,246,238)); h.paste(a,(0,0)); h.paste(b,(a.size[0]+12,0))
    h.save(OUT+nombre,quality=82); return h

# 1 · Pinceles: recortes 1:1 de cuatro escenas, cinco columnas
E=[('agora',(250,650)),('portada',(240,700)),('muro',(240,800)),('mapa',(240,700))]
cols=[('Antes',''),('RD6b','R-'),('A óleo grueso','A-'),('B fresco','B-'),('C lienzo suave','C-')]
T=260; hoja=Image.new('RGB',(5*T+4*8,48+len(E)*(T+8)),(250,246,238)); d=ImageDraw.Draw(hoja)
for j,(t,p) in enumerate(cols): d.text((j*(T+8)+6,10),t,font=F(22),fill=(60,40,25))
for i,(e,(x0,y0)) in enumerate(E):
    for j,(t,p) in enumerate(cols):
        im=Image.open(p+e+('.jpg' if p else '.png')).convert('RGB').crop((x0,y0,x0+300,y0+300)).resize((T,T),Image.LANCZOS)
        hoja.paste(im,(j*(T+8),48+i*(T+8)))
hoja.save(OUT+'RD6c-1-pinceles-detalle.jpg',quality=82)

# 2 · Portada: A con foco en el foro + borde de lienzo + título nítido
A=L('A-portada.jpg'); o=L('portada.png')
pf=P.borde(foco(A,o,370,720,300,280),14); im=I(pf); d=ImageDraw.Draw(im)
for (t,s,y) in [('AQVILA',92,90),('Roma · 280 a.C.',34,200)]:
    f=F(s); w=d.textlength(t,font=f); x=(im.size[0]-w)/2
    d.text((x+3,y+3),t,font=f,fill=(30,18,10)); d.text((x,y),t,font=f,fill=(246,232,196))
o2=I(o); d=ImageDraw.Draw(o2)
for (t,s,y) in [('AQVILA',92,90),('Roma · 280 a.C.',34,200)]:
    f=F(s); w=d.textlength(t,font=f); x=(o2.size[0]-w)/2; d.text((x+3,y+3),t,font=f,fill=(30,18,10)); d.text((x,y),t,font=f,fill=(246,232,196))
par(o2,im,'Antes','A con foco','RD6c-2-portada-v.jpg')

# 3 · Politeia: la lámina ya es pintura
a=Image.open('agora.png'); par(a,Image.open('A-agora.jpg'),'Antes (ya pintada)','A óleo grueso','RD6c-3-politeia-agora-v.jpg')

# 4 · Suceso: tarjeta pequeña con escena pintada (B fresco o A) y texto nítido
def tarjeta(src,titulo):
    im=Image.open(src).convert('RGB').crop((0,420,780,860)).resize((700,395),Image.LANCZOS)
    c=Image.new('RGB',(740,700),(236,224,196)); c.paste(im,(20,20)); d=ImageDraw.Draw(c)
    d.rectangle((20,20,720,415),outline=(120,80,40),width=4)
    d.text((30,435),titulo,font=F(34),fill=(110,40,25))
    for k,l in enumerate(['Las picas macedonias chocan con los','escudos de la legión. Nadie cede.','¿Mandas a los triarios?']):
        d.text((30,490+k*42),l,font=F(26),fill=(50,35,25))
    d.rounded_rectangle((30,625,350,685),10,fill=(150,40,30)); d.text((50,638),'Sí, que entren',font=F(28),fill='white')
    d.rounded_rectangle((380,625,710,685),10,fill=(90,70,50)); d.text((400,638),'Aguantar así',font=F(28),fill='white')
    return c
mA=L('A-muro.jpg'); mR=L('R-muro.jpg'); I(foco(mA,L('muro.png'),390,640,300,260)).save('Af-muro.jpg',quality=92)
par(tarjeta('muro.png','Suceso: el choque'),tarjeta('Af-muro.jpg','Suceso: el choque'),'Antes','A con foco','RD6c-4-suceso-v.jpg')
c3=tarjeta('B-muro.jpg','Suceso: el choque'); etiqueta(c3,'B fresco'); c3.save(OUT+'RD6c-4b-suceso-fresco-v.jpg',quality=82)

# 5 · Foto al óleo al acabar la batalla
def foto(src,lab):
    im=Image.open(src).convert('RGB').crop((0,150,780,1150)); im=I(P.borde(np.asarray(im,np.float32)/255,12))
    c=Image.new('RGB',(780,1300),(26,20,16)); c.paste(im.resize((700,897)),(40,120)); d=ImageDraw.Draw(c)
    f=F(64); t='VICTORIA'; w=d.textlength(t,font=f); d.text(((780-w)/2,25),t,font=f,fill=(232,196,110))
    for k,l in enumerate(['Legión contra falange','Romanos: 24 en pie · Falange: 52']):
        f=F(30); w=d.textlength(l,font=f); d.text(((780-w)/2,1050+k*48),l,font=f,fill=(230,220,200))
    d.rounded_rectangle((200,1180,580,1250),12,fill=(150,40,30)); f=F(30); d.text((265,1196),'Guardar foto',font=f,fill='white')
    return c
par(foto('muro.png','x'),foto('Af-muro.jpg','x'),'Antes','Foto al óleo','RD6c-5-foto-final-v.jpg')

# 6 · Ciudad en vivo: C (el único que cabe en vivo), interfaz nítida
o=L('ciudad.png'); c=o.copy(); c[190:1400]=L('C-ciudad.jpg')[190:1400]
par(I(o),I(c),'Antes','C en vivo (simulado)','RD6c-6-ciudad-vivo-v.jpg')

# 7 · Mapa: no aporta
par(Image.open('mapa.png'),Image.open('A-mapa.jpg'),'Antes','A óleo grueso','RD6c-7-mapa-v.jpg',alto=1200)
