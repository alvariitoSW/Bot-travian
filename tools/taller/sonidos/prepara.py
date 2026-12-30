# De las tomas originales (FSD50K, CC0) a sonidos listos para el juego: golpes sueltos en variantes, lechos que giran sin costura y tomas limpias.
import wave,numpy as np,json,os,subprocess,sys,glob
R=44100;SAL='listos'
# nombre: (tipo, [tomas], segundos o margen, corte grave Hz, nivel dB)
P={
'paso-arena':('g',['paso/arena/335181'],.3,110,-10,8),'paso-grava':('g',['paso/grava/398778','paso/grava/422747','paso/grava/422758'],.42,60,-9,8),'paso-camino':('g',['paso/grava/353799'],.42,60,-9,5),
'paso-hierba-seca':('g',['paso/hierba/319206','paso/hierba/422745'],.38,80,-10,7),'paso-hojarasca':('g',['paso/hierba/259697'],.36,80,-10,6),'paso-tierra':('g',['paso/tierra/319224','paso/tierra/319225'],.36,60,-9,10),
'paso-tabla':('g',['paso/madera/273398','paso/madera/405114'],.36,45,-9,8),'paso-piedra':('g',['paso/piedra/422756','paso/piedra/422762'],.4,60,-9,4),'paso-charco':('g',['paso/agua/189229'],.45,80,-9,5),'paso-barro':('g',['paso/agua/30934'],.5,60,-9,5),
'hacha':('g',['madera/hacha/386222','madera/hacha/386223','madera/hacha/386224'],1.3,45,-3,6),'hacha-lena':('g',['madera/hacha/320733'],.6,60,-5,6),'mazo':('g',['madera/golpe/154465','madera/golpe/386226'],.6,45,-3,8),'clavar':('g',['madera/golpe/394891'],.24,60,-6,8),
'yunque':('g',['metal/yunque/386116','metal/yunque/386117','metal/yunque/386124'],2.6,60,-4,3),'martillo-piedra':('g',['piedra/389692'],.4,90,-8,7),'guijarros':('g',['piedra/245674'],.5,80,-8,5),'cae-cuerpo':('g',['cuerpo/caida/346692','cuerpo/caida/346694','cuerpo/caida/346695','cuerpo/caida/187136'],1.1,40,-3,4),
'arbol-raja':('t',['madera/rompe/354104'],0,60,-3),'madera-parte':('t',['madera/rompe/183453'],0,60,-3),'rama-arranca':('t',['madera/rompe/354097'],0,60,-4),'ramas-pisa':('t',['madera/rompe/354095'],0,80,-6),
'cruje-puerta':('t',['madera/cruje/216881'],0,80,-6),'cruje-grave':('t',['madera/cruje/273466'],0,60,-6),'corta-aire':('t',['metal/hoja/389690'],0,80,-9),'tela-sacude':('t',['tela/280205'],0,60,-9),'tela-rasga':('t',['tela/378297'],0,80,-6),'cuerda-tensa':('t',['soga/127555'],0,80,-9),'cuerda-corta':('t',['soga/349847'],0,80,-8),
'trueno-cerca':('t',['tormenta/424136'],0,28,-2),'trueno':('t',['tormenta/394071'],0,28,-3),'trueno-lejos':('t',['tormenta/434352'],0,28,-6),'trueno-rueda':('t',['tormenta/399326'],0,28,-6),
'esfuerzo':('t',['cuerpo/esfuerzo/427972'],0,80,-6),'jadeo':('t',['cuerpo/esfuerzo/202271'],0,80,-8),'cabra':('t',['animal/cabra/188182'],0,80,-6),'cabrito':('t',['animal/cabra/200333'],0,80,-6),'cabras':('t',['animal/cabra/191812'],0,60,-6),
'gaviotas':('t',['animal/ave/331685'],0,150,-9),'alas':('t',['animal/ave/263483'],0,120,-9),'bestia-grune':('t',['criatura/410343'],0,35,-3),'bestia-ruge':('t',['criatura/429124'],0,35,-3),'bestia-reptil':('t',['criatura/253945'],0,35,-3),'bestia-respira':('t',['criatura/426229'],0,40,-8),'perro-fiero':('t',['criatura/395921'],0,60,-3),
'orilla':('l',['mar/orilla/164911'],0,35,-26),'orilla-calma':('l',['mar/orilla/77468'],0,35,-28),'orilla-guijarros':('l',['mar/orilla/333923'],0,35,-27),'rompiente':('l',['mar/rocas/376799'],0,30,-24),'mar-furioso':('l',['mar/rocas/222468'],0,30,-20),'resaca-piedras':('l',['mar/rocas/391974'],0,30,-24),'mar-cueva':('l',['mar/cueva/279047'],0,30,-26),
'barco-puerto':('l',['mar/barco/254130'],0,40,-28),'viento-canas':('l',['viento/411846'],0,60,-28),'viento-hojas':('l',['viento/336652'],0,60,-26),'lluvia-truenos':('l',['tormenta/401719'],0,30,-20),'hoguera':('l',['fuego/363092'],0,60,-27),'hoguera-llamas':('l',['fuego/234548'],0,50,-25),
'rio':('l',['rio/411843'],0,45,-26),'arroyo':('l',['rio/411844'],0,60,-28),'rio-rocas':('l',['rio/381197'],0,45,-26),'arroyo-chico':('l',['rio/405138'],0,80,-30),'gotas-cueva':('l',['cueva/392668'],0,60,-34),'autillo-noche':('l',['animal/noche/429185'],0,120,-26),'grillo':('t',['animal/noche/341855'],0,200,-12),'campo-dia':('l',['animal/noche/429181'],0,120,-28)}
def lee(f):
    w=wave.open(f'orig/{f}.wav');r,c=w.getframerate(),w.getnchannels();b=w.getsampwidth();assert b==2
    x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float).reshape(-1,c).T/32768
    if r!=R:
        t=np.arange(int(x.shape[1]*R/r))*r/R;x=np.array([np.interp(t,np.arange(x.shape[1]),y) for y in x])
    return x[:2]
def grave(x,hz):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(x.shape[1],1/R);return np.fft.irfft(F/np.sqrt(1+(hz/np.maximum(f,.1))**8),x.shape[1])
def env(x,h=R//200):m=abs(x).max(0);n=len(m)//h;return m[:n*h].reshape(n,h).max(1)
def golpes(x,um=.22,sep=.24):
    e=env(x);m=np.sort(e)[-max(3,len(e)//200)];o=[];l=-9
    for i in range(len(e)):
        a=e[max(0,i-6):i].mean() if i else 0
        if e[i]>um*m and e[i]>1.7*a and i/200-l>sep:o.append(i/200);l=i/200
    return o
def funde(x,a,b):
    a,b=int(a*R),min(int(b*R),x.shape[1]//2);x=x.copy();x[:,:a]*=np.linspace(0,1,a);x[:,-b:]*=np.linspace(1,0,b)**2;return x
def guarda(x,n):
    y=(np.clip(x,-1,1)*32767).astype('<i2').T.tobytes();w=wave.open(f'{SAL}/{n}.wav','wb');w.setnchannels(x.shape[0]);w.setsampwidth(2);w.setframerate(R);w.writeframes(y);w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{SAL}/{n}.wav','-c:a','libvorbis','-q:a','5',f'{SAL}/{n}.ogg'],check=True);os.remove(f'{SAL}/{n}.wav')
os.makedirs(SAL,exist_ok=True)
for f in glob.glob(SAL+'/*'):os.remove(f)
info={x['id']:x for x in json.load(open('medido.json'))};cat=[]
for n,(t,fs,d,hz,db,*mx) in P.items():
    out=[]
    if t=='g':
        c=[]
        for f in fs:
            x=grave(lee(f),hz).mean(0,keepdims=True);g=golpes(x)
            for i,a in enumerate(g):
                fin=min(a+d,(g[i+1]-.03) if i+1<len(g) else 1e9);i0=max(0,int((a-.012)*R));y=x[:,i0:int(fin*R)]
                if y.shape[1]>R*.09:c.append((f,y))
        # reparte entre tomas; los más parecidos en fuerza al del medio
        k=mx[0];por={};[por.setdefault(f,[]).append(y) for f,y in c]
        for f in por:
            m=np.median([abs(y).max() for y in por[f]]);por[f].sort(key=lambda y:abs(np.log(abs(y).max()/m)))
        el=[];j=0
        while len(el)<k and any(len(v)>j for v in por.values()):el+=[(f,v[j]) for f,v in por.items() if len(v)>j];j+=1
        for i,(f,y) in enumerate(el[:k]):y=funde(y,.002,.07);y*=10**(db/20)/abs(y).max();guarda(y,f'{n}-{i+1}');out.append(round(y.shape[1]/R,2))
    else:
        x=grave(lee(fs[0]),hz)
        if t=='t':
            e=env(x);u=max(e.max()*10**(-45/20),0);k=np.where(e>u)[0];x=x[:,max(0,(k[0]-2)*(R//200)):(k[-1]+12)*(R//200)];x=funde(x,.004,.12);x*=10**(db/20)/abs(x).max()
        else:
            c=int(1.5*R);a=int(.15*R);x=x[:,a:-a];y=x[:,:-c].copy();w=np.linspace(0,1,c);y[:,:c]=y[:,:c]*np.sqrt(w)+x[:,-c:]*np.sqrt(1-w)
            x=y*10**(db/20)/np.sqrt((y**2).mean());p=abs(x).max();x=np.tanh(x/.9)*.9 if p>.9 else x
        guarda(x,n);out=[round(x.shape[1]/R,2)]
    cat.append({'nombre':n,'tipo':{'g':'golpe','t':'toma','l':'lecho'}[t],'variantes':len(out),'s':out,'de':[{'id':f.split('/')[-1],'autor':info[f.split('/')[-1]]['autor'],'titulo':info[f.split('/')[-1]]['titulo']} for f in fs]})
json.dump({'v':1,'licencia':'CC0 1.0','origen':'Freesound, por la colección FSD50K (CC BY 4.0: Fonseca y otros)','sonidos':cat},open(SAL+'/catalogo.json','w'),ensure_ascii=False,indent=1)
print(len(cat),sum(c['variantes'] for c in cat));[print(c['nombre'],c['s']) for c in cat]
