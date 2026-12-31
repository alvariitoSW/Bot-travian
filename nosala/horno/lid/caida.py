"""Las muertes: un actor dice cómo se empieza a caer y el peso hace lo demás.
   Se monta el camino (guardia, golpe, y un actor de verdad que se arrodilla o se vence) y se le da a peso.c, que lleva el cuerpo con una fuerza que se apaga: rodillas, cadera, hombro, cabeza y escudo llegan al barro cuando les toca, y botan lo que botan.
   El escudo y el hierro caen en la misma cuenta que el cuerpo: por eso no lo atraviesan. Sus sitios van en lid.json (g[n].es, g[n].xi) y los golpes contra el suelo, en g[n].da.
   actores: death-a de Mesh2Motion (CC0) en la 1 y la 3; la 2 empieza con el títere y acaba en una postura de tendido hecha a mano (tendido()). Hace falta gcc."""
from escenas import *
import ctypes,subprocess,tempfile,base64
AQUI=os.path.dirname(os.path.abspath(__file__))
_so=os.path.join(tempfile.gettempdir(),'nosala-peso-%d.so'%os.getuid())
subprocess.run(['gcc','-O2','-shared','-fPIC','-o',_so,os.path.join(AQUI,'peso.c'),'-lm'],check=True);PESO=ctypes.CDLL(_so)
MA=json.load(open(os.path.join(AQUI,'../../datos/lid-piel.json')))['manos']
sin1=lambda v,e:n1(v-e*(v@e))
def base_(x,y):return np.stack([x,y,np.cross(x,y)],1)
# el escudo y el hierro en el cuerpo en reposo, como los pone lid-rival.js en las manos
_g=lambda s:(np.array(MA[s]['agarre'][:3]),n1(np.array(MA[s]['agarre'][3:6])))
gpL,gdL=_g('L');gpR,gdR=_g('R');_f=ANT('L');_x=-_f;_y=sin1(gdL,_x);RS=base_(_x,_y);CS=gpL-RS@np.array([-.304,0,-.061])
_dn=n1(np.array(MA['R']['j'][6])-C[14]);RH=base_(gdR,sin1(_dn,gdR));CH=gpR+gdR*.18
# ---- los trozos: [junta que lo mueve, centro, kilos, lo que cuesta girarlo]
TR=[(0,(.018,.94,-.01),13,.12),(2,(.018,1.09,-.01),12,.11),(3,(.018,1.30,.0),22,.26),(6,(.022,1.60,.02),7,.045),
 (8,(C[8]+C[9])/2,2.4,.022),(9,(C[9]*.6+C[10]*.4),2.0,.020),(12,(C[12]+C[13])/2,2.4,.022),(13,(C[13]*.6+C[14]*.4),2.0,.020),
 (15,(C[15]*.55+C[16]*.45),8.5,.15),(16,(C[16]*.55+C[17]*.45),4.2,.062),(17,(.232,.045,.03),1.3,.010),(18,(C[18]*.55+C[19]*.45),8.5,.15),(19,(C[19]*.55+C[20]*.45),4.2,.062),(20,(-.165,.045,.03),1.3,.010),
 (9,CS,6.5,None),(13,CH,.9,None)]
JU=[(0,1,1),(1,2,3),(2,3,5),(2,4,8),(4,5,9),(2,6,12),(6,7,13),(0,8,15),(8,9,16),(9,10,17),(0,11,18),(11,12,19),(12,13,20)]
# ---- las bolas que tocan: [trozo, grupo, sitio en reposo, radio]. grupos: 0 cadera 1 tronco 2 hombro 3 cabeza 4 brazo i 5 mano i 6 brazo d 7 mano d 8 rodilla i 9 (muslo) 10 pie i 11 rodilla d 13 pie d 14 escudo 15 hierro
def bolas(casco):
    L=[(0,0,(.10,.93,-.055),.095),(0,0,(-.065,.93,-.055),.095),(0,0,(.10,.95,.03),.10),(0,0,(-.065,.95,.03),.10),(1,1,(.075,1.10,.02),.12),(1,1,(-.04,1.10,.02),.12),(1,1,(.018,1.10,-.04),.11),
     (2,1,(.095,1.27,.035),.125),(2,1,(-.06,1.27,.035),.125),(2,1,(.095,1.27,-.03),.125),(2,1,(-.06,1.27,-.03),.125),(2,2,(.165,1.375,-.012),.075),(2,2,(-.135,1.375,-.012),.075),
     (4,4,C[8]*.4+C[9]*.6,.045),(4,4,C[9],.043),(5,5,C[9]*.45+C[10]*.55,.040),(5,5,C[10],.032),(5,5,(.500,.995,.268),.036),(6,6,C[12]*.4+C[13]*.6,.045),(6,6,C[13],.043),(7,7,C[13]*.45+C[14]*.55,.040),(7,7,C[14],.032),(7,7,(-.500,.995,.268),.036),
     (8,9,C[15]*.62+C[16]*.38,.082),(8,9,C[15]*.28+C[16]*.72,.070),(8,8,C[16]+[0,-.01,.012],.060),(9,8,C[16]*.62+C[17]*.38+[0,0,-.012],.058),(9,10,C[16]*.25+C[17]*.75,.048),
     (11,9,C[18]*.62+C[19]*.38,.082),(11,9,C[18]*.28+C[19]*.72,.070),(11,11,C[19]+[0,-.01,.012],.060),(12,11,C[19]*.62+C[20]*.38+[0,0,-.012],.058),(12,13,C[19]*.25+C[20]*.75,.048)]
    for q,(b,g) in enumerate(((10,10),(13,13))):
        s='LR'[q];S=SUELA[s];L+=[(b,g,S[0]+[0,.022,0],.022),(b,g,S[1]+[.02,.02,0],.02),(b,g,S[1]+[-.025,.02,0],.02),(b,g,S[2]+[0,.018,-.01],.018),(b,g,C[PIE[s][2]]+[0,-.01,-.01],.04)]
    # la cabeza y lo que lleva puesto: el casco también da en el suelo
    L+=[(3,3,(.0265,1.60,.028),.088),(3,3,(.0265,1.525,.055),.052)]
    ala=.128 if casco=='beocio' else .088;y=1.592 if casco=='beocio' else 1.612
    L+=[(3,3,(.0268+np.sin(a)*(ala+.012),y,np.cos(a)*(ala+.030)),.012) for a in np.arange(8)*np.pi/4]+[(3,3,(.0268,1.700,0),.06)]
    if casco!='beocio':L+=[(3,3,(.0268,1.775,0),.014)]
    # el canto del escudo, su cara de fuera, y tres puntos del hierro
    L+=[(14,14,CS+RS@np.array([np.cos(a)*.385,np.sin(a)*.385,-.066]),.012) for a in np.arange(16)*np.pi/8]+[(14,14,CS+RS@np.array([np.cos(a)*.20,np.sin(a)*.20,.013]),.012) for a in np.arange(6)*np.pi/3]+[(14,14,CS+RS@np.array([0,0,.021]),.012)]
    L+=[(15,15,gpR+gdR*x,.018) for x in(-.07,.06,.33,.58)]
    return np.array([[b,g,*p,r] for b,g,p,r in L],float)
def pesa(T,fu,casco='pilos',suelta=9.,libra=.2,ini=.10,empuja=(0,0,0),hierro=(-.7,.2,.5,2,0,3),escudo=(0,)*6,SUB=60):
    """T, el camino (D, raiz a 30 cuadros). fu(t) → {trozo o nombre: (mundo, vecino)}. Devuelve el gesto con el peso puesto"""
    F=len(T['D']);nb=16;ref=np.zeros((F,nb,4))
    for i,(k,*_) in enumerate(TR):ref[:,i]=aq(T['D'][:,k])
    fz=np.zeros((F,nb*2+1))
    for f in range(F):
        w=fu(f/30)
        for i in range(14):
            a,b=w.get(i,w['todo']);fz[f,i],fz[f,nb+i]=a,b
        fz[f,-1]=w.get('sitio',0)
    ine=[];ej=[]
    for i,(k,c,m,I) in enumerate(TR):
        if i==14:ine.append([.27,.27,.50]);ej.append(aq(RS[None])[0])
        elif i==15:ine.append([.004,.030,.030]);ej.append(aq(RH[None])[0])
        else:ine.append([I]*3);ej.append([0,0,0,1])
    es=bolas(casco);jun=np.concatenate([np.array([[a,b,*C[c]] for a,b,c in JU],float).ravel(),C[0],CS+RS@np.array([0,0,-.045]),gpR,C[10],C[14]]);sal=np.zeros((F,nb,7));suc=np.zeros((400,5));p=lambda a:np.ascontiguousarray(a,float).ctypes.data_as(ctypes.POINTER(ctypes.c_double));d=ctypes.c_double
    A=[np.ascontiguousarray(np.array(x,float)) for x in(es,[c for _,c,_,_ in TR],[m for _,_,m,_ in TR],ine,ej,jun,ref,T['raiz'][:F],fz,[*empuja,*hierro,*escudo])];so=np.ascontiguousarray(sal);su_=np.ascontiguousarray(suc)
    n=PESO.cae(F,len(es),*[p(x) for x in A[:9]],d(ini),d(suelta),d(libra),p(A[9]),SUB,so.ctypes.data_as(ctypes.POINTER(d)),su_.ctypes.data_as(ctypes.POINTER(d)),400);sal=so;suc=su_[:n]
    D=np.zeros((F,NJ,3,3));G=[am(sal[:,i,3:]) for i in range(nb)];cen=np.array([c for _,c,_,_ in TR]);r=sal[:,0,:3]+np.einsum('fab,b->fa',G[0],C[0]-cen[0])
    for i,js in enumerate(((0,),(1,2),(3,7,11),(6,),(8,),(9,),(12,),(13,),(15,),(16,),(17,),(18,),(19,),(20,))):
        for j_ in js:D[:,j_]=G[i]
    D[:,4]=entre(D[:,3],D[:,6],.30);D[:,5]=entre(D[:,3],D[:,6],.65)
    for h,a in((10,9),(14,13)):D[:,h]=D[:,a]@np.swapaxes(T['D'][:,a],1,2)@T['D'][:,h]   # la mano va con su antebrazo
    o=dict(D=D,raiz=r,quieto=1,k_=(libra,suelta));o['es']=np.concatenate([sal[:,14,:3],aq(G[14]@RS)],1);o['xi']=np.concatenate([sal[:,15,:3]-np.einsum('fab,b->fa',G[15],gdR*.18),aq(G[15]@RH)],1);o['da']=suc;o['c4']=np.zeros((F,4),int);return o
def vuelca(T,claves,pivote,eje=(0,0,1)):
    """tumba el camino entero alrededor de un punto del suelo: claves [(t, grados)…] sobre un eje"""
    F=len(T['D']);a=curva([(t,[g]) for t,g in claves],np.arange(F)/30)[:,0];M=rot(np.tile(n1(np.array(eje,float)),(F,1)),GR(a));p=np.array(pivote,float);return dict(D=M[:,None]@T['D'],raiz=np.einsum('fab,fb->fa',M,T['raiz']-p)+p)
def alarga(T,s):
    """el camino sigue s segundos en su último cuadro"""
    n=int(round(s*30))-len(T['D'])+1
    if n<=0:return dict(D=T['D'][:n-1 or None],raiz=T['raiz'][:n-1 or None])
    return dict(D=np.concatenate([T['D'],np.tile(T['D'][-1:],(n,1,1,1))]),raiz=np.concatenate([T['raiz'],np.tile(T['raiz'][-1:],(n,1))]))
def desfasa(T,js,d):
    """esas juntas van d segundos adelantadas: una rodilla cede antes que la otra"""
    F=len(T['D']);u=np.clip(np.arange(F)+d*30,0,F-1);U=muestra(T,u);T=dict(D=T['D'].copy(),raiz=T['raiz']);T['D'][:,js]=U['D'][:,js];return T
def mira_(T,a,b,g):
    """de a a b segundos la cabeza pasa a quedar respecto al pecho como dice g: grados de barbilla al pecho, de giro y de lado"""
    F=len(T['D']);w=ss_(((np.arange(F)/30-a)/(b-a)).clip(0,1));H=ry(GR(g[1]))@rz(GR(g[2]))@rx(GR(g[0]));T['D'][:,6]=entre(T['D'][:,6],T['D'][:,3]@H,w);return T
def escalon(ks):
    """fuerza que cambia con el tiempo: [(t, valor)…], de uno a otro en línea recta"""
    a=np.array(ks,float);return lambda t:float(np.interp(t,a[:,0],a[:,1]))
CUE=escalon([(0,3),(.8,6),(1.1,26),(1.8,26),(2.4,12),(3.4,8)])   # el cuello no se suelta del todo: la cabeza rueda despacio hasta apoyarse, no da un latigazo
PIR,PIL,BRD,BRI=(11,12,13),(8,9,10),(6,7),(4,5)
MU={}
def muerte(n,**k):
    def d(f):MU[n]=(f,k);return f
    return d
# la guardia de verdad del juego (PO.guardia de lid-rival.js): de ahí salen
GJ=dict(cad=[0,.89,-.02],pel=[-24,3,0],tor=[-35,7,0],cab=[-4,6,0],pL=[.13,.25,6],pR=[-.17,-.20,-48],tR=[12],man=[-.33,1.16,.12],hoj=[.2,.87,.42],esc=[.50,1.02,.16],nor=[1,.04,-.10],ant=[-.08,.06,1])   # el escudo, abierto y de canto a ti: así le pilla el golpe (PO.abre), y así tu brazo entra sin tocarlo
def llora(d,ks,**k):
    """el títere, desde esa guardia"""
    H=tira_de(d,ks,ini=en(0,**GJ),fin=False,**k);H.terco=.3;return cuerpo_(H)
def uno_(eje,cue):
    # uno: la hoja le entra por debajo de la coraza. Se dobla encima, cede la rodilla derecha, luego la otra, y se vence sobre su costado derecho
    A=llora(1.0,[(.10,dict(cad=[-.01,.86,-.10],pel=[-28,14,0],tor=[-28,30,-4],cab=[-6,40,0],man=[-.38,1.08,.16],esc=[.52,.95,.10],nor=[1,.08,-.10],ant=[.0,-.25,1])),(.30,dict(cad=[-.05,.76,-.14],pel=[-22,22,-6],tor=[-14,40,-10],cab=[0,46,-6],man=[-.16,.92,.24],hoj=[.6,.5,.5],esc=[.58,.70,.06],nor=[1,.15,-.05],ant=[.05,-.60,.8])),(.42,dict(cad=[-.05,.62,-.14],man=[-.13,.78,.18],esc=[.60,.50,.06],nor=[1,.25,0])),(.60,dict(man=[-.13,.68,.14])),(1.0,dict(cad=[-.12,.52,-.10],tor=[-6,50,-22],man=[-.20,.62,.12]))])
    B=m2m('death-a',1.80,2.65,1.35);B=desfasa(B,[18,19,20],.14);T=pega(A,B,.12,.30,(.95,.4));T=alarga(T,3.4)
    return mira_(vuelca(T,[(0,0),(.40,0),(.80,16),(1.25,72),(1.5,84),(3.4,84)],(-.16,0,-.10),eje),.85,1.3,cue)
@muerte('muere_1',semilla=260,hierro_sem=105,casco='pilos',libra=.14,hierro=(-1.1,-1.0,.4,0,0,2.5),suelta=.47,escudo=(-.5,-1.2,.0,0,0,.9),dura=3.4)
def _():return uno_((-.30,0,1),(24,8,22))
@muerte('muere_1b',semilla=293,hierro_sem=114,casco='pilos',libra=.14,hierro=(-1.1,-1.0,.4,0,0,2.5),suelta=.47,escudo=(-.5,-1.2,.0,0,0,.9),dura=3.4)
def _():return uno_((-1.05,0,.85),(20,-30,8))   # la otra: se vence más hacia atrás y queda boca arriba, con la cara hacia ti
def fu1(t):
    k=escalon([(0,1),(.25,1),(.62,.55),(.95,.22),(1.3,.05),(1.7,.012),(3.4,.008)])(t);p=escalon([(0,1),(.3,.6),(.6,.25),(1.0,.08),(1.5,.02),(3.4,.01)])(t)
    w={'todo':(300*k,90*k+3),'sitio':1500*k}
    for i in PIR:w[i]=(260*p,60*p+2)
    for i in PIL:w[i]=(320*k,60*k+2)
    s=escalon([(0,1),(.40,.9),(.55,.3),(.75,.22),(1.2,.14),(1.5,.02),(3.4,0)])(t)
    for i in BRI:w[i]=(160*s,40*s+1.)
    for i in BRD:w[i]=(90*k,60*k+1.5)
    w[3]=(20*k,40*k+CUE(t));v=escalon([(0,0),(1.1,0),(1.5,1),(3.4,1)])(t)
    for i in(0,1,2):w[i]=(max(w['todo'][0],45*v),w['todo'][1])
    return w
rx=lambda a:rot(X_[None],np.array([a]))[0]
rz=lambda a:rot(Z_[None],np.array([a]))[0]
def tendido(sitio,giro_=(0,-90,0),**k):
    """postura quieta de quien yace: giros en grados sobre x (y sobre z) de cada junta, contados en el cuerpo de pie"""
    L=ry(GR(giro_[0]))@rx(GR(giro_[1]))@rz(GR(giro_[2]));D=np.tile(np.eye(3),(1,NJ,1,1))
    for j,(x,y,z) in {int(a[1:]):v for a,v in k.items()}.items():D[0,j]=ry(GR(y))@rz(GR(z))@rx(GR(x))
    return dict(D=L[None,None]@D,raiz=np.array([sitio],float))
@muerte('muere_2',semilla=321,hierro_sem=229,casco='beocio',libra=.20,suelta=.88,escudo=(.7,-.6,-.3,0,0,-1.5),hierro=(-1.2,-1.0,.35,0,0,2.5),dura=3.4)
def _():
    # dos: la hoja le entra en el vientre. Se encoge, el escudo se le va hacia fuera y tira de él, la pierna de atrás no lo aguanta, busca el barro con la mano y cae de espaldas, cruzado delante de ti; una rodilla se queda doblada
    A=llora(1.3,[(.10,dict(cad=[0,.87,-.10],pel=[-20,18,0],tor=[-26,34,0],cab=[-2,34,0],man=[-.36,1.10,.20],esc=[.54,.94,.10],nor=[1,.10,-.10],ant=[.0,-.25,1])),
      (.34,dict(cad=[.02,.77,-.22],pel=[-4,10,0],tor=[2,27,2],cab=[0,30,0],man=[-.40,.90,.14],hoj=[-.5,-.2,.6],esc=[.60,.76,.0],nor=[1,.15,-.05],ant=[.05,-.60,.8])),
      (.58,dict(cad=[.02,.56,-.32],pel=[16,2,0],tor=[20,18,-4],cab=[8,26,0],man=[-.42,.52,-.20],esc=[.62,.55,-.05])),
      (.84,dict(cad=[.0,.33,-.40],pel=[32,-22,0],tor=[36,-10,-6],cab=[30,6,0],man=[-.52,.12,-.26],esc=[.62,.40,-.15])),
      (1.3,dict(cad=[.0,.20,-.46],pel=[42,-50,0],tor=[44,-44,0],man=[-.55,.06,-.30]))],pR=[(.08,.34,[-.20,-.44,-30],.07),(.44,.70,[-.22,-.36,10],.03)],pL=[(.40,.72,[.15,.22,28],.02)])
    y=dict(j8=(0,0,26),j9=(-10,0,34),j10=(-10,0,34),j12=(0,0,-34),j13=(-14,0,-52),j14=(-14,0,-52),j15=(-62,0,-8),j16=(48,0,-4),j17=(40,0,0),j18=(-36,0,-46),j19=(38,0,22),j20=(60,0,16))
    B=tendido([.02,.11,-.50],(46,-86,4),**y);B=alarga(B,1.);T=alarga(pega(A,B,.80,.40,(.70,.5),sitio=False),3.4);A=alarga(A,3.4)
    # los brazos siguen buscando el suelo mientras cae, y solo se rinden cuando ya está en él: si no, saludaban
    F=len(T['D']);w=ss_(((np.arange(F)/30-1.12)/.30).clip(0,1))
    for j in(8,9,10,12,13,14):T['D'][:,j]=entre(A['D'][:F,j],np.repeat(T['D'][-1:,j],F,0),w)
    return mira_(T,1.0,1.5,(16,-34,-8))
def fu2(t):
    k=escalon([(0,1),(.40,1),(.75,.5),(1.05,.15),(1.4,.04),(1.7,.012),(3.4,.008)])(t);p=escalon([(0,1),(.45,.9),(.8,.4),(1.2,.15),(1.6,.10),(3.4,.10)])(t);s=escalon([(0,1),(.4,.7),(.8,.4),(1.12,.2),(1.26,.02),(3.4,0)])(t)
    d=escalon([(0,1),(1.0,.8),(1.15,.3),(1.26,.03),(1.7,.004),(3.4,.004)])(t)
    w={'todo':(300*k,90*k+3),'sitio':1500*k}
    for i in PIR+PIL:w[i]=(280*p,60*p+2)
    for i in BRI:w[i]=(160*s,40*s+1.)
    for i in BRD:w[i]=(90*d,60*d+.8)   # la mano va por delante a buscar el barro y, al llegar, cede
    w[3]=(20*k,40*k+CUE(t));return w
@muerte('muere_3',semilla=98,casco='beocio',libra=.24,hierro=(-1.2,-1.0,.2,0,0,2.5),suelta=.56,escudo=(.25,-1.0,.05,.4,0,-1.4),dura=3.4)
def _():
    # tres: cae de rodillas, se queda un momento mirando al suelo y se va de bruces, sin poner las manos
    A=llora(1.4,[(.10,dict(cad=[0,.86,-.08],pel=[-22,16,0],tor=[-28,30,0],cab=[-4,36,0],man=[-.38,1.08,.18],esc=[.54,.94,.10],nor=[1,.10,-.10],ant=[.0,-.25,1])),(.34,dict(cad=[.02,.72,-.10],pel=[-12,12,0],tor=[-10,20,4],cab=[0,26,4],man=[-.38,.84,.14],hoj=[-.5,-.2,.6],esc=[.60,.66,.02],nor=[1,.15,-.05],ant=[.05,-.60,.8])),(.60,dict(cad=[.02,.52,-.06],tor=[-6,10,4],cab=[0,10,4],man=[-.36,.54,.06],esc=[.62,.42,.02])),(1.4,dict(man=[-.36,.44,.0]))])
    B=m2m('death-a',1.80,3.75,1.3);B=desfasa(B,[15,16,17],.12);T=pega(A,B,.14,.30,(.80,.4));return alarga(T,3.4)
def fu3(t):
    k=escalon([(0,1),(.70,.9),(1.0,.45),(1.3,.12),(1.6,.03),(3.4,.01)])(t);p=escalon([(0,1),(.4,.8),(.9,.4),(1.3,.08),(1.6,.02),(3.4,.01)])(t);s=escalon([(0,1),(.40,.9),(.55,.25),(.75,.12),(1.1,.03),(3.4,0)])(t)
    w={'todo':(300*k,90*k+3),'sitio':1500*k}
    for i in PIR+PIL:w[i]=(280*p,60*p+2)
    for i in BRI:w[i]=(160*s,40*s+1.)
    for i in BRD:w[i]=(60*k,40*k+1.5)
    w[3]=(20*k,30*k+CUE(t));return w
FU={'muere_1':fu1,'muere_1b':fu1,'muere_2':fu2,'muere_3':fu3}
# la otra de cada uno, para que no caigan siempre igual: el mismo principio y otro final. Al segundo no se le suelta el escudo y se le queda encima
MU['muere_2b']=(MU['muere_2'][0],dict(MU['muere_2'][1],semilla=187,hierro_sem=53,suelta=9.));FU['muere_2b']=fu2
def haz_muerte(n,s=None,T=None,hs=None):
    """s: semilla. Mueve un poco los empujones y las fuerzas; de cientos de caídas nos quedamos con la que cae mejor (busca.py las puntúa)"""
    f,k=MU[n];k=dict(k);k.pop('dura');s0=k.pop('semilla',0);h0=k.pop('hierro_sem',None);hs=h0 if hs is None else hs;s=s0 if s is None else s;fu=FU[n]
    if s:
        g=np.random.RandomState(s);e=np.exp(g.randn(16)*.28);r=g.randn(16);k['empuja']=(.11,r[0]*.35,-.25+r[1]*.35)
        k['hierro']=tuple(np.array(k.get('hierro',(-.7,.2,.5,2,0,3)))+r[2:8]*[.4,.3,.4,1.5,1.5,1.5])
        if hs is not None:h=np.random.RandomState(9000+hs).randn(6);k['hierro']=tuple(np.array([-1.9,-1.2,.5,0,0,0])+h*[.6,.6,.8,2.,2.,2.5])   # el hierro, ya suelto, no empuja al cuerpo: se le busca su caída aparte (busca.py muere_2 300 hierro)
        if 'escudo' in k:k['escudo']=tuple(np.array(k['escudo'])+r[8:14]*[.2,.2,.2,.5,.4,.5]);k['suelta']+=r[14]*.03
        def fu(t,f0=FU[n]):
            w=f0(t);return {i:(v*e[0] if i=='sitio' else (v[0]*e[1+(i if i!='todo' else 14)%15],v[1]*e[(i if i!='todo' else 14)%15])) for i,v in w.items()}
    return pesa(T or f(),fu,**k)
b16=lambda a:base64.b64encode(np.asarray(np.round(a),'<i2').tobytes()).decode()
def para_lid(n):
    """el gesto listo para cuece_lid.py. es y xi: 7 enteros por cuadro (sitio × 8000, giro × 32767). da: [t, grupo, x, z, prisa] de cada parte que llega al suelo"""
    o=haz_muerte(n);da=[];ul={}
    for t,g,x,z,v in o['da']:
        g=int(g)
        if v>.7 and t-ul.get(g,-9)>.22 and t>.2:da.append([round(t,2),g,round(x,2),round(z,2),round(min(v,6),1)]);ul[g]=t
    o['k']=dict(es=b16(np.concatenate([o['es'][:,:3]*8000,conti(o['es'][:,3:])*32767],1)),xi=b16(np.concatenate([o['xi'][:,:3]*8000,conti(o['xi'][:,3:])*32767],1)),da=da,suelta=[round(float(MU[n][1].get('suelta',9)),2),round(float(MU[n][1]['libra']),2)]);o['golpe']=round(next((t for t,g,*_ in da if g<3),1.2),2);return o
