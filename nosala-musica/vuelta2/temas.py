"""Las piezas. La partitura es nuestra; las matemáticas ordenan lo que un oído notaría:
 - enlace de voces: entre acordes, cada voz va a la nota más cercana (se busca la suma mínima; se castigan quintas y octavas paralelas y los cruces);
 - arco: la tensión sube hasta la proporción áurea de la pieza (0,618) y baja; de ahí salen fuerza, densidad e instrumentos;
 - pulso: el tiempo respira al final de cada frase y nadie entra exactamente a la vez."""
import sys,itertools;from orquesta import *
def notas(s):
    t=0;o=[]
    for w in s.split():
        n,d=w.split(':');d=float(d)
        if n!='-':o.append((t,d,midi(n)))
        t+=d
    return o,t
class Pieza:
    def __init__(s,bpm,compases,pc,frase=4,cola=7): s.b=60/bpm;s.pc=pc;s.N=compases*pc;s.frase=frase*pc;k=np.arange(0,s.N+40,.25);v=np.ones(len(k));q=(k%s.frase)/s.frase;v*=1+.05*np.clip((q-.8)/.2,0,1)-.02*np.sin(np.pi*q);v[k>s.N-pc]*=1.10;s.k=k;s.T=np.concatenate([[0],np.cumsum(v*.25*s.b)])[:-1]+.6;s.m=Mesa(s.t(s.N)+cola)
    def t(s,b): return float(np.interp(b,s.k,s.T))
    def arco(s,b): x=b/s.N;return x/.618 if x<.618 else max(0,(1-x)/.382)
    def canta(s,ins,b0,txt,dyn=.55,m=None,oct=0,vib=0,r=.4,mesa=None,ob=0):
        L,_=notas(txt);ant=None;fin=-9;mx=max(n for *_,n in L);mn=min(n for *_,n in L)
        for b,d,n in L:
            n+=oct;liga=abs(b-fin)<.01;a,z=s.t(b0+b),s.t(b0+b+d);h=(n-oct-mn)/max(1,mx-mn);D=np.clip(dyn*(.86+.28*h)*(.97 if (b%s.pc) else 1.03),.05,1);largo=d>=s.pc*.6
            (m or s.m).pon(mesa or ins,a+R.normal(0,.012)-(.03 if liga else .06),sost(ins,n,z-a+(.05 if liga else 0),D,liga,crec=(.86,1.06,.72) if largo else(.95,1,.92),desde=ant,r=r if largo else .22,vib=vib,a=None if not largo or liga else .12));ant=n;fin=b+d
def enlaza(ac_,rangos,ini=None):
    """ac_: lista de juegos de alturas (0-11). Programación dinámica sobre todas las colocaciones."""
    def pos(c): 
        P=[[m for m in range(a,b+1) if m%12 in c] for a,b in rangos];return [p for p in itertools.product(*P) if all(x<y for x,y in zip(p,p[1:])) and len({m%12 for m in p})>=min(len(c),len(p))-(len(c)>len(p)) and all(y-x<=12 for x,y in zip(p,p[1:]))]
    def coste(p,q):
        c=sum(abs(x-y)**1.15 for x,y in zip(p,q))
        for i in range(len(p)):
            for j in range(i):
                if (p[i]-p[j])%12 in(0,7) and (q[i]-q[j])%12==(p[i]-p[j])%12 and p[i]!=q[i]:c+=6
        return c
    S=[pos(c) for c in ac_];ce=lambda p:sum(abs(m-(a+b)/2)*.12 for m,(a,b) in zip(p,rangos));A=[{p:(ce(p),None) for p in S[0]}]
    for k in range(1,len(S)):A.append({q:min(((A[-1][p][0]+coste(p,q)+ce(q),p) for p in S[k-1]),key=lambda z:z[0]) for q in S[k]})
    q=min(A[-1],key=lambda p:A[-1][p][0]);o=[q]
    for k in range(len(S)-1,0,-1):q=A[k][q][1];o.append(q)
    return o[::-1]
def C(s): return {PC[n] for n in s.split('-')}
def lecho(P,AC,quien,desde,hasta,f=1.,r=.8):
    """acordes tenidos. AC = [(tiempo, dura, 'c-e-g', bajo)]; las notas comunes no se vuelven a tocar"""
    V=enlaza([C(a[2]) for a in AC],[q[1] for q in quien])
    for i,(ins,_,mesa,g) in enumerate(quien):
        k=0
        while k<len(AC):
            j=k
            while j+1<len(AC) and V[j+1][i]==V[k][i] and AC[j+1][0]-AC[k][0]<P.pc*2:j+=1
            b,e=AC[k][0],AC[j][0]+AC[j][1]
            if b>=desde and b<hasta:
                D=np.clip((.2+.5*P.arco((b+e)/2))*g*f,.08,.95);a,z=P.t(b),P.t(e);up=P.arco(e)>P.arco(b)
                P.m.pon(mesa,a-.12+R.normal(0,.03),sost(ins,V[k][i],z-a+.25,D,False,a=.55,r=r,crec=(.7,1.,1.) if up else(.9,1.,.65)))
            k=j+1
    return V
def nosala():
    P=Pieza(58,23,4);AA=[('d-f-a','d2'),('g-b-d','b1'),('f-a-c','f2'),('a-c-e','a1'),('d-f-a','d2'),('f-a-c','a1'),('g-b-d','g1'),('d-a-e','d2')]
    B=[('f-a-c','f2'),('c-e-g','e2'),('d-f-a','d2'),('a-c-e','c2'),('g-b-d','b1'),('f-a-c','a1'),('g-b-d','g1'),('d-f-a','d2')];Z=[('d-a-e','d2'),('g-b-d','b1'),('f-a-c','a1'),('d-a-e','d2'),('d-a','d2')]
    seq=[('d-a-e','d2')]*2+AA+B+Z;AC=[(i*4,4,a,b) for i,(a,b) in enumerate(seq)];N=len(AC)*4
    lecho(P,AC,[('vc',(48,60),'vc',.8),('va',(53,66),'va',.85),('vn',(60,72),'v2',.75)],0,N,1.)
    for b,d,_,ba in AC:
        a=P.arco(b+2);t,z=P.t(b),P.t(b+d);P.m.pon('vc',t-.1,sost('vc',midi(ba)+(12 if midi(ba)<36 else 0),z-t+.2,.25+.42*a,a=.4,r=.7))
        if 8<=b<80:P.m.pon('cb',t-.1,sost('cb',midi(ba)-(12 if midi(ba)>=38 else 0),z-t+.2,.2+.45*a,a=.45,r=.7))
    # el arpa: la proporción de notas que calla baja al crecer la tensión
    for i,(b,d,c,ba) in enumerate(AC[:-1]):
        S=sorted(C(c));r0=midi(ba)+12;q=[m for m in range(r0,r0+32) if m%12 in S];pat=[0,2,3,4,5,4,3,2] if i%2==0 else [0,2,4,3,5,3,4,2];a=P.arco(b+2)
        for k,x in enumerate(pat):
            if (k and k%2 and a<.35) or (i<2 and k in(6,7)) or (k in(1,7) and R.random()<.4) or (i>=18 and k>4):continue
            m=q[min(x,len(q)-1)];t=P.t(b+k*.5)+R.normal(0,.011)+(.02 if k%2 else 0);v=(.42 if k==0 else .3 if k%4 else .36)+.16*a+R.normal(0,.02);P.m.pon('lira',t,lira(m,v))
            if k==0:P.m.pon('ar',t+.012,toque('ar',m-12 if m>=48 else m,v-.05))
    A1='d5:2 a5:1.5 b5:0.5 a5:3 g5:1 f5:1.5 e5:0.5 d5:1 c5:1 e5:3 -:1 d5:2 a5:1.5 c6:0.5 d6:2 c6:1 a5:1 b5:1.5 a5:0.5 g5:1 e5:1 d5:3 -:1'
    P.canta('fl',8,A1,.5,oct=-12+0,vib=5)
    P.canta('vc',24,'-:2 f3:1 a3:1 c4:3 a3:1 b3:2 g3:2 a3:4',.42)              # el chelo contesta en la segunda frase
    BV='a4:1 c5:1 f5:2 e5:2 g5:2 a5:3 g5:1 e5:3 c5:1 d5:2 b4:1 d5:1 c5:3 a4:1 b4:1.5 a4:0.5 g4:1 e4:1 d4:4'
    P.canta('vn',40,BV,.74);P.canta('va',40,BV,.55,oct=-12)
    P.canta('tr',40,'c4:4 g3:2 c4:2 d4:3 f4:1 e4:4 d4:4 c4:3 a3:1 b3:4 a3:4',.55)
    P.canta('fl',72,'d5:2 a5:1.5 b5:0.5 a5:4',.42,oct=-12,vib=5);P.canta('ob',80,'f4:1.5 e4:0.5 d4:1 c4:1 d4:6',.34,vib=4)
    for k,n in enumerate(['d3','a3','d4','a4']):P.m.pon('lira',P.t(88)+k*.16,lira(midi(n),.38-.03*k))
    return P
SOLO=os.environ.get('SOLO','solo') # violín solo: el que mejor puntúa en el verso
def seikilos():
    """La melodía del epitafio de Seikilos (la canción completa más antigua que se conserva, s. I–II), un tono más grave, con cuerdas nuestras debajo"""
    P=Pieza(106,20,6,frase=2,cola=7)
    # cada renglón son 12 tiempos cortos: dos compases de seis
    ME=['g4:1 d5:2 d5:3 b4:1 c5:1 d5:1 c5:3','b4:2 c5:1 d5:1 c5:1 b4:1 a4:1 g4:2 a4:1 f4:2','g4:1 b4:2 d5:1 c5:1 b4:0.5 c5:0.5 b4:1 g4:2 a4:1 f4:2','g4:1 b4:2 a4:1 c5:1 d5:1 b4:1 g4:1 g4:1 g4:1 e4:1 d4:1']
    HA=[[('g-b-d','g2'),('g-b-d','g2'),('g-b-d','b2'),('c-e-g','c3')],[('e-g-b','e2'),('a-c-e','a2'),('d-f-a','d3'),('f-a-c','f2')],[('e-g-b','e2'),('c-e-g','c3'),('e-g-b','b2'),('f-a-c','f2')],[('c-e-g','c3'),('f-a-c','f2'),('c-e-g','e2'),('g-b-d','g2')]]
    seq=[('g-d-a','g2')]*4+sum(HA,[])+[('g-d-a','g2'),('f-a-c','f2'),('c-e-g','c3'),('d-a-e','d3')]+sum(HA,[]);AC=[(i*3,3,a,b) for i,(a,b) in enumerate(seq)]
    AC+=[(120-12+0,0,'g-b-d','g2')][:0];ult=len(AC)*3
    lecho(P,AC,[('vc',(48,60),'vc',.7),('va',(55,67),'va',.8),('vn',(60,72),'v2',.75)],0,999)
    for i,(b,d,_,ba) in enumerate(AC):
        a=P.arco(b);t,z=P.t(b),P.t(b+d)
        if i>=4:P.m.pon('vc',t-.1,sost('vc',midi(ba),z-t+.25,.22+.4*a,a=.3,r=.7))
        if i>=20:P.m.pon('cb',t-.1,sost('cb',midi(ba)-12 if midi(ba)>40 else midi(ba),z-t+.25,.2+.45*a,a=.35,r=.7))
        S=C(AC[i][2]);q=[m for m in range(midi(ba)+(12 if midi(ba)<48 else 0),midi(ba)+34) if m%12 in S]
        for k,x in enumerate((0,2,3,4,3,2) if i%2 else(0,3,2,4,3,1)):
            if (i<4 and k%2) or (k in(1,5) and R.random()<.35):continue
            v=(.42 if k==0 else .3)+.12*a+R.normal(0,.02);P.m.pon('lira',P.t(b+k*.5)+R.normal(0,.01),lira(q[min(x,len(q)-1)],v))
    for j,l in enumerate(ME):P.canta(SOLO,12+12*j,l,.5,vib=5)
    for j,l in enumerate(ME):P.canta('vn',72+12*j,l,.68+.03*j);P.canta('fl',72+12*j,l,.42,vib=5)
    P.canta('tr',72,'d4:6 d4:3 c4:3 b3:3 c4:3 a3:6 b3:3 c4:3 b3:3 a3:3 c4:3 a3:3 g3:6',.52)
    t=P.t(ult);
    for m,ins in((43,'vc'),(50,'vc'),(55,'va'),(62,'vn'),(67,'vn')):P.m.pon('v2' if ins=='vn' else ins,t-.1,sost(ins,m,6,.36,a=.4,r=2,crec=(.9,.9,.3)))
    for k,n in enumerate(['g3','d4','g4','b4','d5']):P.m.pon('lira',t+k*.14,lira(midi(n),.4-.03*k))
    return P
def isla():
    """Vuelta de 48 tiempos del Seikilos para el juego: cada músico por separado, todos tocan todo el rato, y gira sin costura"""
    P=Pieza(100,8,6,frase=2,cola=9);HA=[('g-b-d','g2'),('g-b-d','g2'),('g-b-d','b2'),('c-e-g','c3'),('e-g-b','e2'),('a-c-e','a2'),('d-f-a','d3'),('f-a-c','f2'),('e-g-b','e2'),('c-e-g','c3'),('e-g-b','b2'),('f-a-c','f2'),('c-e-g','c3'),('f-a-c','f2'),('c-e-g','e2'),('g-b-d','g2')];P.arco=lambda b:.5
    ME='g4:1 d5:2 d5:3 b4:1 c5:1 d5:1 c5:3 b4:2 c5:1 d5:1 c5:1 b4:1 a4:1 g4:2 a4:1 f4:2 g4:1 b4:2 d5:1 c5:1 b4:0.5 c5:0.5 b4:1 g4:2 a4:1 f4:2 g4:1 b4:2 a4:1 c5:1 d5:1 b4:1 g4:1 g4:1 g4:1 e4:1 d4:1'
    AC=[(i*3,3,a,b) for i,(a,b) in enumerate(HA)];lecho(P,AC,[('vc',(48,60),'vc',.8),('va',(55,67),'va',.85),('vn',(60,72),'v2',.8)],0,99)
    for i,(b,d,c,ba) in enumerate(AC):
        t,z=P.t(b),P.t(b+d);P.m.pon('cb',t-.1,sost('cb',midi(ba)-12 if midi(ba)>40 else midi(ba),z-t+.25,.4,a=.35,r=.7));q=[m for m in range(midi(ba)+(12 if midi(ba)<48 else 0),midi(ba)+34) if m%12 in C(c)]
        for k,x in enumerate((0,2,3,4,3,2) if i%2 else(0,3,2,4,3,1)):P.m.pon('lira',P.t(b+k*.5)+R.normal(0,.01),lira(q[min(x,len(q)-1)],(.46 if k==0 else .36)+R.normal(0,.02)))
    P.canta('fl',0,ME,.55,vib=5);P.canta('tr',0,'d4:6 d4:3 c4:3 b3:3 c4:3 a3:6 b3:3 c4:3 b3:3 a3:3 c4:3 a3:3 g3:6',.6);P.L=int((P.t(48)-P.t(0))*SR);return P
def gira(P,quien,f,lufs):
    y=P.m.mezcla(solo=quien);i=int(P.t(0)*SR);o=np.zeros((P.L,2));np.add.at(o,(np.arange(len(y))-i)%P.L,y);m=int(.15*SR);z=np.concatenate([o[-m:],o,o[:m]]);sf.write('/tmp/g.wav',z/abs(z).max()*.5,SR);r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','/tmp/g.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]);z=z/abs(z).max()*.5*db(lufs-I);print(f,'pico',abs(z).max().round(2));sf.write('/tmp/g.wav',z,SR);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/g.wav','-b:a','112k',f])
if __name__=='__main__':
    os.makedirs('tema',exist_ok=True)
    for n in sys.argv[1:] or['nosala','seikilos','isla']:
        P=globals()[n]();M=P.m
        if n=='isla':
            for f,q,l in(('base',('vc','cb','va','v2'),-25),('lira',('lira',),-25),('flauta',('fl',),-25),('trompa',('tr',),-26)):gira(P,q,f'tema/isla-{f}.mp3',l)
            print('vuelta',P.L/SR);continue
        y=graba(M.mezcla(),f'tema/{n}.mp3');b=M.mezcla(solo=[k for k in M.p if k in('vc','cb','va','v2','lira','ar')]);t=M.mezcla();k=np.sqrt((y**2).sum()/(t**2).sum());b=b*k*fade(len(b),.01,2.5);sf.write(f'tema/{n}-fondo.wav',np.clip(b,-.97,.97),SR);subprocess.run(['ffmpeg','-v','error','-y','-i',f'tema/{n}-fondo.wav','-b:a','128k',f'tema/{n}-fondo.mp3']);print(n,round(len(y)/SR,1),'s')
