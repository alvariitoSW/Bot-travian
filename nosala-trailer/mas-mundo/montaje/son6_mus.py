# tema «más mundo»: una pregunta que sube (re la do' re' mi') y no se contesta hasta «volver»
PRE=[(62,0),(69,.5),(72,1.0),(74,1.5),(76,2.25)]
def lir(ns,t0,bp,g=-5,pan=-.1,d=3.4,v=.9):
    for m,q in ns:mu.pon(lira(m,d,.45,v*(1 if q%1==0 else .75)),t0+q*bp+rg.normal()*.007,g,pan+.3*rg.random())
# ============ 1. la vasija: el alumno ============
a=e['va'];cre=a+TV['anda'];sa=a+TV['sale'];br=e['t0']
amb('brasas1',max(0,a),br-.2,-2,.6,.05);amb('llama1',max(0,a),br-.2,-5,.8,.05)
mu.pon(sub(38,cre-a+1,2.5,1.5,.6),a,-5);mu.pon(cuerda([50,57],cre-a+1.5,3,1.8,700),a,-7)
lir(PRE,a+.5,.62,-6);lir([(62,0),(65,.5),(69,1),(67,1.5),(64,2.25)],a+4.6,.62,-8)
lir(PRE,a+TV['pregunta']-1.0,.62,-6);lir([(58,0),(65,.5),(69,1.),(74,2.)],a+TV['dice'],.62,-7)
# creció: el camino, con marco; cada compás entra algo más
bp=60/92;n=int((br-cre)/bp);tot=n*bp;t0=br-tot
MOT=[(62,0),(62,.75),(69,1),(67,1.5),(69,2),(72,2.5),(69,3),(65,3.5)]
for i in range(n):
    u=i/n;t=t0+i*bp;mu.pon(marco(.35+.55*u,False),t,-7+4*u,.15)
    if i%2:mu.pon(marco(.3+.5*u,True),t+bp/2,-9+4*u,-.2)
    if u>.35:mu.pon(tambor(58 if i%4==0 else 78,1.,.35+.75*u),t,-7+7*u)
    if u>.55 and i%2==0:fx.pon(fil(lee(S+f'corre{i%5+1}.wav'),None,1400),t,-4)
    if i%4==0:
        h=[(50,57,62,65),(46,58,62,65),(48,55,64,67),(50,57,64,69)][(i//4)%4];mu.pon(cuerda(list(h),4*bp+.8,.7,.8,900+2600*u,0 if u<.5 else 92/60*2),t,-7+8*u)
        for m,q in MOT:mu.pon(lira(m+(12 if u>.5 else 0),2.4,.5,.8),t+q*bp,-8+3*u,.1)
mu.pon(aulos([(74,bp*2),(76,bp),(77,bp),(81,bp*3),(79,bp),(76,bp*2),(74,bp*2)],.9),max(sa+.6,t0+tot*.36),-6,.2)
mu.pon(chelo([(38,tot*.25),(34,tot*.25),(36,tot*.22),(33,tot*.22)],1.),t0,-5)
mu.pon(sube(min(5,tot*.45),1.3),br-min(5,tot*.45),-1);mu.pon(cuerda([57,58,64,65,69],3.4,3,.02,3800,10),br-3.4,-3)
# ============ 2. la tormenta ============
c=e['o1'];mu.pon(gong(33,8,1.2,.05),br,1);mu.pon(golpe(1.2,4),br,1);s('escudo4',br,2,tono=.6);s('piedra1',br+.05,6,tono=.7);s('piedra3',br+.12,6,tono=.6);trueno(br,1)
fb=e['neg'];fx.pon(fil(rg.normal(size=(int((fb-br)*SR),2)),600,9000)*.05*(1+.4*np.sin(np.arange(int((fb-br)*SR))/SR*1.3))[:,None],br,-1,0,.02,.1)
amb('rumor1',br,fb,1,.05,.1);amb('viento1',br,fb,4,.05,.1,2);amb('ola1',br,fb,6,.05,.1);amb('ola3',br+1,fb,5,.2,.1)
for t,g in TRU:trueno(t,g)
mu.pon(sub(33,fb-br+.5,.05,.4,1.2),br,0);mu.pon(cuerda([45,46,52],fb-br,1.5,.05,1500,7),br,-1);mu.pon(cuerda([33,45],fb-br,.4,.05,2600,4.4),br+.4,-1)
i=0;t=br+1.2
while t<fb-.3:mu.pon(tambor([50,74,60,74,50,84][i%6],1.1,[1,.45,.8,.45,.9,.6][i%6]),t,1);t+=.34;i+=1
s('lena1',e['t1']+2.7,6,tono=.5);s('lena2',e['t1']+2.95,6,tono=.55);s('chasca3',e['t1']+2.75,7,tono=.5);s('cae1',e['t1']+3.3,5,tono=.6)
s('agua2',e['t2']+.05,4,tono=.6);s('jadeo3',e['t2']+.8,1);s('jadeo5',e['t2']+1.7,1)
mu.pon(gong(28,9,1.,.6),fb-1.4,0);mu.pon(sube(2.4,1.2),fb-2.4,0)
s('agua2',fb,5,tono=.42,hi=700);s('agua4',fb+.15,3,tono=.4,hi=500);fx.pon(fil(rg.normal(size=(int((c-fb+.6)*SR),2)),35,220)*.17,fb,0,0,.02,1.0)
for i in range(4):s('latido1',fb+.8+i*1.05,3-i*3,hi=280)
# ============ 3. la playa ============
d=e['d1'];amb('orilla1',c+.1,e['o2']+1,0,1.2,1.5);amb('ola2',c+.6,d,-4,1.5,1.5);amb('dia',c+1.5,e['n1']-.3,-2,2.5,1.5);amb('orilla2',e['o2'],d+1,-1,1,1.5)
for f,t,p in(('gaviota1',c+1.9,-.5),('gaviota3',e['o2']+1.2,.6),('gaviota2',e['o2']+5.,.3)):s(f,t,-8,p)
s('jadeo2',c+.8,-7);s('jadeo4',c+2.2,-11)
mu.pon(chelo([(50,2.6),(48,1.6),(45,3.2),(46,2.4),(45,3.4)],1.),c+2.0,-4)
lir([(74,0),(69,1),(72,2),(67,3.5),(65,5),(69,6),(64,7.5),(62,9)],c+3.2,.78,-7)
for i in range(11):s(f'paso{i%5+1}',e['o2']+.3+i*.62,-11,.05)
# ============ 4. los días ============
nn=e['n1'];bp=60/100;n=int((nn-d-1.2)/bp)
for i in range(n):
    u=i/n;t=d+i*bp;mu.pon(marco(.55,False),t,-7,.15);i%2 and mu.pon(marco(.4,True),t+bp/2,-9,-.2)
    for k in(0,.5):mu.pon(lira([50,57,62,65,69,65,62,57][int((i+k)*2)%8]+(-2 if (i//4)%2 else 0),1.8,.4,.7),t+k*bp,-10,-.25)
for ms,q in(([50,57,62,69],0),([48,55,64,67],4),([46,58,62,65],8),([45,57,61,64],12)):
    if q<n:mu.pon(cuerda(ms,min(4*bp+1.,nn-d-q*bp),.8,.9,1500),d+q*bp,-5)
mu.pon(aulos([(81,bp*2),(79,bp),(77,bp),(76,bp*3),(74,bp),(77,bp*2),(74,bp*2)],.8),d+bp*2,-9,.25)
for i in range(6):s(f'paso{i%5+1}',d+.2+i*.6,-11,lo=300)
amb('viento1',d,nn-.4,-7,.8,1.2)
# ============ 5. la noche ============
p=e['p1'];amb('noche',nn-.6,p,3,1.2,.05);amb('llama1',nn-.2,p,-3,.6,.05);amb('brasas1',nn,p,-2,.6,.05);amb('tension1',nn+3,p,-2,2,.05)
mu.pon(sub(26,p-nn,2.5,.05,1.2),nn,-1);mu.pon(agudo(83,(p-nn)*.6,.9),nn+(p-nn)*.4,-7);mu.pon(cuerda([45,46],(p-nn)*.55,3,.03,800,3.2),nn+(p-nn)*.45,-3)
for i in range(8):s(f'chasca{i%8+1}',nn+.5+i*1.1+rg.random()*.4,-8,rg.uniform(.1,.6))
for i in range(int((p-nn-3)/.95)):s('latido1',nn+3+i*.95,-4+i*.9,hi=400)
for i in range(9):s(f'patas{i%5+1}',nn+2.2+i*.55,-15+i*.7,-.1)
s('siseo2',p-1.3,-5,-.2);mu.pon(sube(1.6,1.3),p-1.6,-2)
# ============ 6. la pelea ============
g=e['g1'];bt=60/138;mu.pon(gong(38,5,1.1,.03),p,1);mu.pon(golpe(1.1,2.5),p,1)
i=0;t=p
while t<g-.5:
    ac=i%14 in(0,3,6,8,10,12);mu.pon(tambor(50 if ac else 76,1.,1.05 if ac else .5),t,4 if ac else -1,-.2 if i%2 else .2);ac and mu.pon(marco(1,False),t,0);i%2 and mu.pon(marco(.8,True),t,-1);t+=bt/2;i+=1
for q,ms in enumerate(([38,50,57,58],[34,46,53,58],[36,48,55,61],[33,45,57,58])):
    w=(g-.4-p)/4;mu.pon(cuerda(ms,w+.08,.03,.06,2800,138/60*2),p+q*w,1);mu.pon(gong(ms[0],2.6,.6,.03),p+q*w,-1)
amb('noche',p,g-.3,-2,.05,.1);amb('llama1',p,g-.3,2,.05,.1)
for f,k,dt,q,tn in PEL:s(f,e[k]+dt,q,tono=tn)
# ============ 7. el dios ============
h=e['al'];fx.pon(fil(rg.normal(size=(int((h-g)*SR),2)),700,9000)*.045,g,-2,0,.03,1.2);amb('rumor1',g,h,1,.03,1.);amb('viento1',g,h,3,.03,1.);amb('ola4',g,h,2,.05,1.)
for t,q in TRG:trueno(t,q)
for q,(t,m) in enumerate(((g,26),(g+3.0,29),(g+5.4,26),(e['g2'],24))):mu.pon(gong(m,8,1.25,.12),t,2);mu.pon(tambor(38,2.,1.2),t,3)
mu.pon(sub(26,h-g,.3,1.2,1.3),g,1);mu.pon(cuerda([38,45,51],h-g,2,1.5,1100,2.3),g,-1);mu.pon(cuerda([50,51,57],h-e['g2'],2.5,.8,2600,11),e['g2'],-2)
s('muere1',e['rug']+.0,8,tono=.42);s('muere2',e['rug']+.15,6,tono=.38);s('grito_e3',e['rug']+.05,2,tono=.4)
for i in range(4):mu.pon(tambor(34,1.6,1.1),e['g2']+.5+i*1.12,3);s('piedra1',e['g2']+.5+i*1.12,3,tono=.5)
# ============ 8. las islas ============
v=e['vi'];ho=e['ho'];amb('orilla3',h,v+.6,0,1.2,1.);amb('ola2',h,v+.6,-3,1.2,1.);s('gaviota4',h+2,-13,.4)
lir(PRE,h+.6,.66,-6);mu.pon(cuerda([50,57,62,66],v-h+1,2,1.5,1300),h,-6);mu.pon(chelo([(50,2.4),(57,2.8),(55,1.6)],.9),h+.4,-6)
amb('brasas1',v,ho-.3,-3,.6,.8)
bp=.70;MI=[(62,0),(66,.5),(69,1),(73,1.5),(74,2),(73,3),(69,3.5),(66,4),(62,5),(67,5.5),(71,6),(74,6.5),(73,7)]
for r in range(3):lir([(m-(2 if r==2 else 0),q) for m,q in MI],v+.3+r*8*bp,bp,-8+(-1 if r==2 else 0))
mu.pon(aulos([(78,1.4),(76,.7),(74,2.1),(73,.7),(69,2.4)],.8),v+TI['c']+.4,-10,.3)
mu.pon(cuerda([55,62,66,71],TI['f']-TI['c'],1.6,1.6,1000),v+TI['c'],-7);mu.pon(cuerda([52,59,64,67],TI['t']-TI['f']+.6,1.6,1.6,1000),v+TI['f'],-7)
b=v+TI['t'];mu.pon(cuerda([38,50,57,60],ho-b,1.2,1.4,900),b,-4);mu.pon(sub(26,ho-b,1,1,1),b,-3)
for i in range(int((ho-b-.6)/1.5)):mu.pon(gong(38,4,.6,.02),b+.35+i*1.5,-3);mu.pon(tambor(40,1.6,.8),b+.35+i*1.5,-2)
# ============ 9. la hoguera y el rey ============
k=e['ki'];amb('llama1',ho-.2,k,-3,.8,.1);amb('noche',ho-.2,k,-2,1,.1);amb('brasas1',ho,k,-2,.8,.1)
for i in range(6):s(f'chasca{i%8+1}',ho+.4+i*1.2+rg.random()*.4,-9,rg.uniform(-.3,.4))
lir([(62,0),(69,.5),(72,1),(74,1.5)],ho+.8,.8,-7);lir([(76,0),(74,1.5),(69,2.5)],ho+4.6,.8,-9)
mu.pon(cuerda([62,69,74,76],k-ho-2.5,2.5,.8,1800),ho+2.6,-8);mu.pon(agudo(86,k-ho-3,.7),ho+3,-12)
ma=e['ma'];mu.pon(sube(1.8,1.),k-1.8,-4);mu.pon(gong(38,8,.9,.5),k-.1,-1)
mu.pon(cuerda([38,50,57,62,66,69],ma-k+.4,1.1,.25,2600),k,0);mu.pon(chelo([(62,1.6),(64,1.),(66,1.6),(69,3.)],.9),k+.2,-5);mu.pon(sub(26,ma-k,.6,.2,1.),k,-2);amb('viento1',k,ma,-3,.4,.1)
# ============ 10. volver ============
ti=e['ti'];amb('orilla3',ma+.1,e['bl'],-1,1.,.6);amb('viento1',ma,e['bl'],-6,1,.8)
mu.pon(chelo([(50,2.2),(57,1.6),(60,1.6),(62,2.6),(57,1.8),(53,2.0),(50,3.)][:max(3,int((ti-ma)/1.9))],.9),ma+.6,-5)
# ============ 11. título y coletilla ============
z=e['st'];mu.pon(gong(26,8,1.4,.03),ti,3);mu.pon(golpe(1.3,5),ti,2);mu.pon(cuerda([38,50,57,62,64,69],z-ti-.5,.2,2.4,2400),ti,1);mu.pon(cuerda([26,38],z-ti-.5,.2,2.4,900),ti,2)
lir([(62,0),(69,.5),(72,1),(74,1.5),(76,2.25),(74,3.5),(69,4.25),(62,5)],ti+.35,.52,-2,0,4.5,1.1);mu.pon(tambor(40,2.2,1.2),ti,3)
amb('brasas1',z,e['cr'],-9,.8,.05);s('chasca3',z+.7,-14)
mu.pon(golpe(1.3,2.5),e['cr']-.05,0)
# ============ voces ============
for q in V6:voz(q['f']+'.wav',e[q['en']]+q['t'],q.get('g',0),q.get('ini',0),q.get('fin'),{'sala':SALA,'gruta':GRUTA,'nave':NAVE,None:None}[q.get('sala')],q.get('gs',-14),q.get('lo',75),q.get('hi'),q.get('pan',0),q.get('cerca',0))
