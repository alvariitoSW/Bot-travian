"""Los gestos de pelea, hilo por hilo. python3 golpes.py foto.jpg nombre[:desde-hasta]…  los enseña con el maniquí."""
from mira import *
from titere import *
G={}
def ge(n,dur,golpe=0,**k):
    def d(f):G[n]=(f,dur,golpe,k);return f
    return d
def en(z=0,x=0,**k):
    """la guardia, ya avanzada z metros"""
    o=dict(GUARDIA);o['cad']=o['cad']+[x,0,z];o['pL']=o['pL']+[x,z,0];o['pR']=o['pR']+[x,z,0];o.update({a:np.atleast_1d(np.array(b,float)) for a,b in k.items()});return o
TREMOR=lambda n=0:resto('140_06',8.5+n*1.3,14.5+n*1.3,2.)
# ---------------- quieto y andando ----------------
@ge('guardia',5.0,bucle=1)
def _(d):
    # el peso va del pie de atrás al de delante, no a compás: tres vaivenes distintos en cinco segundos
    w=2*np.pi/d;t=np.arange(int(d*30)+1)/30;H=tira_de(d,[(0,{})]);s=.6*np.sin(w*t)+.55*np.sin(2*w*t+.9)+.30*np.sin(3*w*t+2.2);c=.5*np.sin(w*t+1.3)+.5*np.sin(2*w*t+2.6)
    H['cad'][:,2]+=.040*s;H['cad'][:,0]+=.022*c;H['cad'][:,1]+=-.012*np.abs(s)-.006*np.sin(4*w*t+.4);H['pel'][:,0]+=5*s;H['tor'][:,0]+=6*np.roll(s,3)+2*c;H['tor'][:,1]+=1.6*np.roll(s,2);H['tor'][:,2]+=1.6*c;H['tR'][:,0]+=7*np.maximum(0,s);H['tL'][:,0]+=3*np.maximum(0,-s)
    m=np.roll(s,5)[:,None];H['man']+=m*[.018,.012,.045]+np.roll(c,6)[:,None]*[.01,.030,.0];H['hoj']+=np.roll(s,8)[:,None]*[.10,.02,-.22]+np.roll(c,9)[:,None]*[.08,0,.05];H['esc']+=np.roll(s,4)[:,None]*[.0,.006,.028]+np.roll(c,4)[:,None]*[.018,-.014,0];H['nor']+=np.roll(c,5)[:,None]*[.07,.05,0]
    menea(H,resto('140_06',8.5,8.5+d,2.5,24),.42);return sopla(H,2/d,1.2)
def ronda(paso,per,cual,guinda):
    """pasos de pelea: abre el pie de ese lado y el otro lo alcanza, sin cruzarse. Tres vueltas; se queda la de en medio"""
    x,z=paso;a,b=cual;pp={'L':GUARDIA['pL'],'R':GUARDIA['pR']};S={'L':[],'R':[]};v=np.array([x,z,0.])
    for i in range(4):
        T0=i*per
        for s,u0,u1 in((a,.02,.42),(b,.48,.90)):S[s].append((T0+u0*per,T0+u1*per,pp[s]+v*(i+1),.045 if s==a else .040))
    d=3*per;H=tira_de(d,[(0,{})],S['L'],S['R']);t=H['t'];w=2*np.pi/per;u=t/per;H['cad'][:,[0,2]]+=np.outer(u-.055*np.sin(w*t-.5)-.0,[x,z]);H['cad'][:,1]+=-.018-.014*np.cos(2*w*t-.8);f=np.sin(w*t-.6);h=np.array([x,z])/np.hypot(x,z)
    H['tor'][:,2]+=2.2*f*h[0];H['tor'][:,1]+=1.8*f*h[1]+1;H['pel'][:,0]+=3*np.sin(w*t+.5);H['tor'][:,0]+=3*np.sin(w*t-.1);y=-.010*np.cos(2*w*t-1.4)[:,None];H['man']+=y*[0,1,0]+np.sin(w*t-1.2)[:,None]*[.012,.014,.026];H['esc']+=y*[0,1.3,0]+np.sin(w*t-1.0)[:,None]*[.010,.006,.018];H['hoj']+=np.sin(w*t-1.7)[:,None]*[.06,0,-.13]
    guinda(H,w*t);H['corta']=(int(round(per*30)),int(round(2*per*30)));return H
@ge('ronda_ad',.80,bucle=1,vel=1)
def _(d):return ronda((0,.40),d,'LR',lambda H,p:H['cab'].__iadd__([0,1,0]))
@ge('ronda_at',.80,bucle=1,vel=1)
def _(d):return ronda((0,-.38),d,'RL',lambda H,p:(H['tor'].__iadd__([0,-3,0]),H['esc'].__iadd__([0,.03,.02])))
@ge('ronda_iz',.80,bucle=1,vel=1)
def _(d):return ronda((.40,.02),d,'LR',lambda H,p:H['pel'].__iadd__([4,0,0]))
@ge('ronda_de',.80,bucle=1,vel=1)
def _(d):return ronda((-.40,.02),d,'RL',lambda H,p:H['pel'].__iadd__([-4,0,0]))
@ge('cubre',3.0,bucle=1)
def _(d):
    # agazapado detrás del escudo: solo los ojos por encima del borde
    Q=en(cad=[.0,.76,-.05],tor=[-36,17,0],cab=[-3,3,0],esc=[.12,1.15,.40],nor=[-.08,.12,1],man=[-.37,1.02,.26],hoj=[.2,.85,.45],tR=[20]);w=2*np.pi/d;H=tira_de(d,[(0,Q)],ini=Q,fin=Q);t=H['t'];s=np.sin(w*t)+.4*np.sin(2*w*t+1);H['cad'][:,2]+=.018*s;H['tor'][:,0]+=2.5*np.roll(s,3);H['esc'][:,1]+=.008*np.roll(s,5);H['man'][:,2]+=.02*np.roll(s,5);menea(H,resto('140_06',9.5,9.5+d,2.5,20),.7);return sopla(H,1/d*2,1.2)
@ge('entra',.95,.45)
def _(d):
    z=.72;H=tira_de(d,[
      (.12,dict(cad=[-.01,.79,-.06],pel=[-44,8,0],tor=[-40,14,0],man=[-.42,1.12,.10],hoj=[.1,.92,.2])),
      (.30,dict(tor=[-46,20,0],esc=[.13,1.12,.44],nor=[-.06,.12,1])),
      (.46,dict(cad=[.03,.79,.60],pel=[-46,8,0],tor=[-44,19,2],cab=[-2,6,0],esc=[.12,1.15,.47],man=[-.46,1.22,.02],hoj=[.03,.95,-.15])),
      (.62,dict(cad=[.02,.77,.74],tor=[-40,16,0],esc=[.15,1.10,.42]))],
      pL=[(.06,.40,[.15,.31+z+.05,8],.075)],pR=[(.36,.70,[-.17,-.31+z,-48],.06)],fin=en(z));return menea(H,TREMOR(),.6)
# ---------------- pegar ----------------
@ge('tajo',1.70,.83)
def _(d):
    H=tira_de(d,[
      # carga: el peso se va al pie de atrás, la cadera se cierra y el hierro sube por detrás del hombro
      (.30,dict(cad=[-.03,.805,-.12],pel=[-60,2,-2])),
      (.44,dict(tor=[-66,4,-5],cab=[-6,6,-3],man=[-.45,1.50,-.06],hoj=[.05,.45,-.88],cod=[-.9,-.45,-.2],esc=[.25,.99,.42],nor=[.05,.10,1])),
      (.58,dict(cad=[-.04,.80,-.13],pel=[-62,2,-2],tor=[-70,3,-6],man=[-.45,1.55,-.12],hoj=[.10,.15,-.98],cod=[-.9,-.35,-.2])),
      # nace del pie: cadera, luego pecho, luego puño, y la hoja la última
      (.72,dict(pel=[-8,6,2],tor=[-34,10,-2],man=[-.37,1.52,.22],hoj=[-.12,.80,-.58],cod=[-.95,-.45,.1],esc=[.32,1.04,.33],nor=[.35,.05,1])),
      (.80,dict(cad=[.05,.77,.35],pel=[10,9,4],tor=[14,17,5],cab=[2,12,2],man=[-.10,1.21,.67],hoj=[.12,.56,.82],cod=[-.75,-.8,.1],esc=[.40,1.00,.16],nor=[.75,.05,.8],ant=[-.80,.12,.55])),
      (.88,dict(man=[.12,.98,.57],hoj=[.60,.32,.73],cod=[-.6,-.9,.1])),
      (.98,dict(cad=[.07,.755,.40],pel=[18,11,5],tor=[36,23,8],cab=[4,14,2],man=[.31,.86,.36],hoj=[.80,-.10,.58],cod=[-.5,-.9,.1],esc=[.43,1.00,.05],nor=[.95,.05,.55],ant=[-.65,.1,.75])),
      (1.14,dict(cad=[.07,.76,.395],pel=[17,10,5],tor=[34,21,8],man=[.30,.87,.35],hoj=[.80,-.08,.57]))],
      pL=[(.52,.74,[.17,.84,6],.07)],pR=[(.74,.96,[-.17,-.06,-50],.03),(1.20,1.52,[-.17,.28,-48],.05)],fin=en(.56));return menea(H,TREMOR(1),.6)
@ge('reves',1.55,.77)
def _(d):
    H=tira_de(d,[
      # se recoge sobre el pie de delante: el puño cruza hasta el hombro izquierdo, por encima del borde
      (.26,dict(cad=[.05,.78,.06],pel=[-12,8,4])),
      (.38,dict(tor=[14,12,8],cab=[6,9,4],man=[.10,1.33,.38],hoj=[.55,.72,-.35],cod=[-.75,-.65,.4],esc=[.38,.98,.10],nor=[.80,.05,.65],ant=[-.75,.1,.6])),
      (.50,dict(cad=[.06,.775,.08],pel=[-8,8,5],tor=[20,12,9],man=[.13,1.34,.35],hoj=[.50,.50,-.70],cod=[-.75,-.4,.6])),
      # abre la cadera hacia la derecha y el brazo se suelta detrás
      (.62,dict(pel=[-40,5,0],tor=[-6,11,4],man=[.08,1.35,.52],hoj=[.95,.22,.05],cod=[-.8,-.5,.3],esc=[.31,1.02,.26])),
      (.72,dict(cad=[-.01,.78,.30],pel=[-54,3,-2],tor=[-34,9,0],cab=[-2,9,0],man=[-.18,1.34,.68],hoj=[.46,.16,.87],cod=[-1,-.25,-.1],esc=[.26,1.04,.38],nor=[.12,.05,1],ant=[-.90,.18,.34])),
      (.82,dict(man=[-.52,1.28,.40],hoj=[.22,.10,.97],cod=[-.7,-.3,-.75])),
      (.94,dict(cad=[-.06,.785,.22],pel=[-66,2,-4],tor=[-66,6,-5],cab=[-8,8,-2],man=[-.70,1.18,.08],hoj=[-.08,-.02,1.],cod=[-.2,-.35,-.95],esc=[.24,1.00,.44])),
      (1.08,dict(cad=[-.06,.785,.21],pel=[-65,2,-4],tor=[-65,6,-5],man=[-.69,1.16,.07],hoj=[-.10,-.02,1.]))],
      pL=[(.46,.64,[.13,.64,10],.06)],pR=[(.68,.88,[-.17,-.08,-50],.03),(1.05,1.34,[-.17,.08,-48],.045)],fin=en(.36));return menea(H,TREMOR(2),.6)
@ge('alto',1.75,.82)
def _(d):
    z=.62;H=tira_de(d,[
      # se estira entero: talones arriba y el hierro a la espalda, por encima de la cabeza
      (.30,dict(cad=[0,.85,-.06],pel=[-46,-2,0],tR=[30])),
      (.46,dict(tor=[-46,-8,-2],cab=[-2,2,0],man=[-.25,1.80,-.02],hoj=[.08,.30,-.95],cod=[-.9,-.1,.35],esc=[.26,1.00,.42],nor=[.05,.12,1])),
      (.60,dict(cad=[0,.865,-.04],pel=[-48,-4,0],tor=[-50,-11,-2],man=[-.23,1.83,-.08],hoj=[.12,-.18,-.97],cod=[-.9,.0,.45])),
      # el pie de atrás pasa delante y todo el cuerpo cae detrás del hierro
      (.74,dict(pel=[8,8,0],tor=[-10,8,0],man=[-.19,1.80,.28],hoj=[.02,.70,-.70],cod=[-.9,-.2,.4],esc=[.34,1.03,.26],nor=[.35,.05,1])),
      (.82,dict(cad=[.02,.79,.44],pel=[26,14,0],tor=[22,20,2],cab=[2,14,0],man=[-.05,1.20,.69],hoj=[.03,.58,.81],cod=[-.8,-.6,.2],tL=[24],esc=[.39,1.00,.10],nor=[.8,.05,.7],ant=[-.75,.1,.65])),
      (.92,dict(man=[-.02,.98,.62],hoj=[.05,.28,.95],cod=[-.75,-.75,.1])),
      (1.02,dict(cad=[.02,.735,.50],pel=[32,18,0],tor=[32,34,2],cab=[4,20,0],man=[.02,.80,.48],hoj=[.14,-.02,.98],cod=[-.7,-.8,0],esc=[.41,.96,.02],nor=[.9,.05,.5],tL=[34])),
      (1.18,dict(cad=[.02,.745,.49],pel=[30,16,0],tor=[31,31,2],man=[.02,.82,.47],hoj=[.14,.0,.98]))],
      pR=[(.50,.80,[-.10,.80,-8],.10),(1.24,1.58,[-.17,-.28+z-.27,-48],.05)],fin=dict(en(z-.27),pL=np.array([.15,.31,8.])));return menea(H,TREMOR(3),.6)
@ge('punta',1.45,.70)
def _(d):
    H=tira_de(d,[
      # el codo se va atrás y la punta se queda mirando, a la altura del hombro
      (.26,dict(cad=[-.02,.79,-.13],pel=[-58,4,0],tR=[4])),
      (.38,dict(tor=[-64,7,-3],cab=[-6,7,-3],man=[-.44,1.36,.0],hoj=[.30,.06,.95],cod=[-.75,.05,-.8],esc=[.24,.97,.43],nor=[.03,.14,1])),
      (.52,dict(cad=[-.02,.785,-.14],pel=[-60,4,0],tor=[-69,7,-3],man=[-.45,1.37,-.06],hoj=[.32,.04,.95],cod=[-.7,.1,-.9])),
      (.62,dict(pel=[-14,8,0],tor=[-30,12,0],man=[-.38,1.42,.30],hoj=[.34,-.02,.94],cod=[-.95,.1,-.3])),
      # todo el cuerpo detrás de la punta, por encima del borde
      (.70,dict(cad=[.05,.755,.30],pel=[12,12,2],tor=[28,20,5],cab=[2,12,3],man=[-.24,1.42,.80],hoj=[.42,-.10,.90],cod=[-.95,.0,0],tR=[34],esc=[.38,.98,.20],nor=[.55,.05,.9],ant=[-.85,.15,.5])),
      (.76,dict(man=[-.23,1.41,.84],hoj=[.42,-.10,.90],tor=[31,21,5])),
      # y vuelve por donde fue
      (.94,dict(cad=[.02,.77,.24],pel=[-18,8,0],tor=[-12,14,0],man=[-.38,1.28,.36],hoj=[.34,.20,.92],cod=[-.9,-.4,-.3],esc=[.23,1.05,.37],nor=[.1,.08,1],ant=[-.90,.18,.34])),
      ],pL=[(.48,.68,[.16,.74,4],.06)],pR=[(.96,1.26,[-.17,.05,-48],.05)],fin=en(.33));return menea(H,TREMOR(),.6)
@ge('segundo',1.10,.42)
def _(d):
    # sale de donde acaba el tajo: el hierro abajo a la izquierda, y vuelve hacia arriba
    A=en(.0,cad=[.07,.765,-.14],pel=[18,11,5],tor=[36,23,8],cab=[4,14,2],man=[.31,.86,.36],hoj=[.80,-.10,.58],cod=[-.5,-.9,.1],esc=[.43,1.00,.05],nor=[.95,.05,.55],ant=[-.65,.1,.75],tR=[34],pL=[.17,.31,6],pR=[-.17,-.66,-48])
    H=tira_de(d,[
      (.16,dict(cad=[.09,.745,-.12],pel=[22,11,6],tor=[40,21,10],man=[.29,.88,.33],hoj=[.92,.25,.10],cod=[-.6,-.8,.3])),
      (.32,dict(cad=[.04,.765,.08],pel=[-14,6,2],tor=[12,15,4],man=[.15,1.05,.56],hoj=[.82,.55,.12],cod=[-.75,-.8,.2])),
      (.42,dict(cad=[.0,.775,.20],pel=[-34,4,0],tor=[-16,10,0],cab=[-2,8,0],man=[-.10,1.28,.68],hoj=[.32,.55,.78],cod=[-.8,-.7,0],esc=[.31,1.03,.30],nor=[.3,.05,1],ant=[-.87,.18,.4],tR=[14])),
      (.52,dict(man=[-.40,1.42,.42],hoj=[-.10,.95,.30],cod=[-.8,-.6,-.2])),
      (.62,dict(cad=[-.04,.80,.14],pel=[-56,2,-3],tor=[-52,4,-4],man=[-.55,1.46,.10],hoj=[-.35,.88,-.30],cod=[-.8,-.6,-.2],esc=[.20,1.07,.42],nor=[0,.08,1]))],
      pR=[(.04,.24,[-.18,-.20,-50],.05),(.62,.88,[-.17,-.01,-48],.04)],pL=[(.22,.40,[.16,.56,6],.06)],ini=A,fin=en(.27));return menea(H,TREMOR(1),.5)
@ge('carga',2.15,1.22,escudazo=.80)
def _(d):
    H=tira_de(d,[
      (.14,dict(cad=[0,.78,-.05],pel=[-30,12,0],tor=[-26,20,0],man=[-.42,1.12,.10],hoj=[.10,.93,.1])),
      (.40,dict(cad=[0,.82,.42],pel=[-14,10,0],tor=[-30,22,0],cab=[0,4,0],esc=[.15,1.08,.40],man=[-.44,1.08,.08],hoj=[.05,.98,.15])),
      (.62,dict(cad=[.02,.79,.92],pel=[-44,8,0],tor=[-52,14,0],esc=[.15,1.10,.30],nor=[-.05,.1,1],man=[-.47,1.24,-.06],hoj=[.0,.90,-.35])),
      # el escudo sale con el hombro detrás
      (.80,dict(cad=[.05,.775,1.22],pel=[-58,12,2],tor=[-62,22,4],cab=[-4,6,2],esc=[.14,1.22,.60],nor=[-.05,.22,1],ant=[-.85,.38,.2],man=[-.47,1.40,-.08],hoj=[.05,.62,-.78],cod=[-.9,-.5,-.2])),
      (.92,dict(cad=[.05,.78,1.24],esc=[.18,1.18,.52],man=[-.45,1.52,-.08],hoj=[.08,.25,-.95],tor=[-64,12,0])),
      (1.02,dict(cad=[.04,.79,1.26],pel=[-50,6,0],man=[-.44,1.55,-.06],hoj=[.08,.20,-.97],cod=[-.9,-.4,-.2])),
      (1.14,dict(pel=[4,8,0],tor=[-24,12,0],man=[-.37,1.54,.22],hoj=[-.10,.82,-.55],cod=[-.95,-.4,.2],esc=[.32,1.05,.32],nor=[.4,.05,1],ant=[-.86,.18,.4])),
      (1.22,dict(cad=[.03,.775,1.62],pel=[24,12,3],tor=[20,20,4],cab=[2,12,2],man=[-.10,1.19,.64],hoj=[.12,.70,.70],cod=[-.8,-.75,.1],esc=[.40,1.00,.12],nor=[.8,.05,.7],ant=[-.75,.12,.65],tL=[24])),
      (1.32,dict(man=[.12,.95,.58],hoj=[.60,.28,.75])),
      (1.42,dict(cad=[.04,.75,1.68],pel=[30,14,4],tor=[38,26,8],cab=[4,16,2],man=[.28,.82,.38],hoj=[.90,.08,.38],cod=[-.5,-.9,.1],esc=[.43,.98,.04],nor=[.95,.05,.5],tL=[34])),
      (1.56,dict(cad=[.04,.755,1.67],tor=[37,24,8],man=[.27,.83,.37],hoj=[.90,.10,.35]))],
      pR=[(.02,.30,[-.14,.55,-14],.10),(.96,1.20,[-.10,1.95,-8],.09),(1.64,1.98,[-.17,1.25,-48],.05)],pL=[(.28,.56,[.12,1.15,4],.12),(.62,.80,[.15,1.53,8],.05)],fin=en(1.53,pL=[.15,1.53,8]));return menea(H,TREMOR(2),.6)
# ---------------- parar y encajar ----------------
@ge('para_esc',.85,.10)
def _(d):
    H=tira_de(d,[
      (.09,dict(esc=[.12,1.26,.44],nor=[-.05,.12,1],cad=[0,.81,-.03],cab=[-3,13,0])),
      (.17,dict(cad=[-.02,.775,-.12],pel=[-46,2,-1],tor=[-46,4,-3],cab=[-4,17,-3],esc=[.10,1.24,.29],nor=[-.16,.34,1],man=[-.42,1.10,.06],hoj=[.1,.8,.4],tR=[4])),
      (.30,dict(cad=[-.02,.775,-.11],tor=[-44,8,-2],esc=[.11,1.20,.33],nor=[-.10,.16,1])),
      (.48,dict(cad=[.0,.81,-.02],pel=[-38,5,0],tor=[-32,12,0],cab=[-2,9,0],esc=[.14,1.16,.40],nor=[-.05,.04,1]))]);sacude(H,.10,dict(esc=[.0,.02,.018],nor=[.08,.10,0],tor=[2,3,1.5],cab=[2,3,2]),9,11);return menea(H,TREMOR(),.5)
@ge('para_hie',.95,.24)
def _(d):
    H=tira_de(d,[
      (.10,dict(pel=[-34,4,0])),
      (.24,dict(cad=[.02,.80,.03],pel=[-20,6,0],tor=[-8,10,2],cab=[0,10,2],man=[-.14,1.38,.50],hoj=[.78,.62,.05],cod=[-.8,-.6,.2],esc=[.28,1.08,.30],nor=[.3,0,1])),
      (.33,dict(cad=[0,.785,-.05],pel=[-28,3,-1],tor=[-16,3,-1],cab=[-2,13,-2],man=[-.19,1.33,.38],hoj=[.80,.55,-.20],tR=[6])),
      (.46,dict(man=[-.22,1.33,.44],hoj=[.60,.75,.20],tor=[-14,8,0]))]);sacude(H,.24,dict(man=[.0,.022,.02],hoj=[.05,.10,.12],tor=[1.5,2,1]),10,10);return menea(H,TREMOR(1),.5)
@ge('encaja_cuerpo',1.20,.04)
def _(d):
    H=tira_de(d,[
      (.10,dict(cad=[-.02,.80,-.20],pel=[-34,18,0],tor=[-24,30,4],cab=[-2,-4,0],man=[-.34,1.02,.22],hoj=[-.25,.45,.85],esc=[.22,1.00,.26],nor=[.10,-.35,1])),
      (.26,dict(cad=[-.03,.755,-.30],pel=[-30,24,2],tor=[-14,46,8],cab=[2,36,4],man=[-.16,.92,.26],hoj=[.35,-.05,.93],cod=[-.8,-.5,-.4],esc=[.24,.90,.24],nor=[.25,-.45,1],ant=[-.9,.0,.35])),
      (.50,dict(cad=[-.03,.75,-.31],pel=[-30,22,2],tor=[-16,42,7],cab=[0,26,3],man=[-.17,.93,.24],hoj=[.35,.0,.93])),
      (.80,dict(cad=[-.01,.79,-.28],tor=[-28,22,2],cab=[-2,10,0],esc=[.17,1.06,.32],nor=[.0,-.05,1],man=[-.34,1.08,.12],hoj=[.2,.5,.8]))],
      pR=[(.05,.24,[-.20,-.62,-50],.05)],pL=[(.52,.78,[.15,.03,8],.035)],fin=en(-.28));sacude(H,.05,dict(tor=[0,5,2],cab=[3,8,3]),6,8);return menea(H,TREMOR(2),.7)
@ge('encaja_pierna',1.45,.04)
def _(d):
    H=tira_de(d,[
      (.12,dict(cad=[.06,.72,.0],pel=[-30,12,12],tor=[-26,22,14],cab=[-2,16,6],man=[-.42,1.02,.16],hoj=[-.1,.3,.95],esc=[.26,.92,.34],nor=[.15,-.15,1],tL=[22])),
      (.30,dict(cad=[.08,.585,-.03],pel=[-26,22,14],tor=[-22,42,16],cab=[0,26,6],man=[-.40,.80,.24],hoj=[-.05,-.10,.98],esc=[.30,.68,.36],nor=[.2,-.2,1],tL=[34])),
      (.52,dict(cad=[-.03,.70,-.12],pel=[-34,14,2],tor=[-34,26,-4],cab=[-3,12,0],esc=[.20,.98,.34],tL=[30])),
      (.86,dict(cad=[-.07,.785,-.20],pel=[-42,8,-6],tor=[-40,18,-8],cab=[-4,10,-2],man=[-.42,1.10,.08],hoj=[.05,.6,.75],esc=[.12,1.08,.36],nor=[-.05,.0,1],tL=[26])),
      (1.15,dict(cad=[-.06,.79,-.20],pel=[-42,7,-5],tor=[-38,16,-6],tL=[20]))],
      pR=[(.34,.58,[-.20,-.50,-50],.05)],pL=[(.62,.92,[.10,.08,6],.03)],fin=en(-.19,tL=[12]));return menea(H,TREMOR(3),.8)
@ge('encaja_brazo',1.15,.04)
def _(d):
    H=tira_de(d,[
      (.10,dict(cad=[-.03,.81,-.08],pel=[-54,2,-3],tor=[-62,6,-8],cab=[-10,8,-6],man=[-.52,1.08,-.06],hoj=[-.45,-.15,.85],cod=[-.5,-.6,-.8],esc=[.15,1.16,.40])),
      (.28,dict(cad=[-.03,.785,-.14],pel=[-56,6,-4],tor=[-60,20,-10],cab=[-14,20,-8],man=[-.24,.98,.24],hoj=[.55,-.55,.62],cod=[-.9,-.3,-.3],esc=[.10,1.16,.36],nor=[-.15,.1,1])),
      (.60,dict(cad=[-.02,.79,-.13],tor=[-54,18,-8],cab=[-6,12,-4],man=[-.24,1.00,.25],hoj=[.55,-.45,.70])),
      (.85,dict(man=[-.31,1.02,.25],hoj=[.35,.0,.93],tor=[-42,14,-4]))],
      pR=[(.08,.30,[-.21,-.48,-52],.045)],pL=[(.55,.80,[.14,.18,8],.03)],fin=en(-.14,man=[-.35,1.02,.26],hoj=[.18,.35,.92]));sacude(H,.05,dict(man=[.03,.03,0],hoj=[.1,.2,0]),7,7);return menea(H,TREMOR(),.7)
@ge('abierto',1.90,.05,sost=[1.05,1.85])
def _(d):
    A=dict(cad=[-.02,.80,-.60],pel=[-30,-2,-3],tor=[-30,-6,-6],cab=[-3,12,2],esc=[.58,1.06,.16],nor=[.90,.20,.38],ant=[-.42,.10,.90],man=[-.60,.98,-.10],hoj=[-.35,-.15,.92],cod=[-.3,-.6,-.9],tR=[4])
    H=tira_de(d,[
      (.12,dict(cad=[0,.83,-.14],pel=[-34,-6,0],tor=[-30,-16,-2],cab=[0,14,0],esc=[.40,1.36,.34],nor=[.45,.55,.8],ant=[-.6,.65,.45],man=[-.54,1.40,.10],hoj=[-.6,.75,.1])),
      (.34,dict(cad=[-.05,.80,-.36],pel=[-26,-4,-6],tor=[-20,-20,-12],cab=[4,16,-4],esc=[.62,1.20,.08],nor=[.9,.35,.3],ant=[-.3,.2,.9],man=[-.68,1.52,-.12],hoj=[-.35,.85,-.35],cod=[-.5,-.8,-.4])),
      (.62,dict(cad=[.04,.79,-.54],pel=[-32,0,6],tor=[-36,-2,10],cab=[-6,10,6],esc=[.66,.98,.02],man=[-.70,1.16,-.06],hoj=[-.45,.25,.85],cod=[-.3,-.7,-.7])),
      (.95,A),(1.40,dict(A,cad=[.01,.79,-.61],tor=[-28,-3,-3],esc=[.62,1.00,.12],man=[-.59,.97,-.07])),(1.84,A)],
      pR=[(.06,.26,[-.24,-.62,-55],.05),(.46,.68,[-.26,-.98,-50],.04)],pL=[(.24,.48,[.20,-.22,14],.045)],fin=False);return menea(H,TREMOR(1),1.)
def haz(n):
    f,d,g,k=G[n];H=f(d);H.terco=.8 if n in('guardia','cubre') or n[:5]=='ronda' else .20;H.mu=suelta_(H['t'],g,46. if n=='punta' else 48.,.42 if n=='punta' else .16) if n in('tajo','reves','alto','punta','segundo','carga') else A_[0];o=cuerpo_(H);o['k']=k;o['golpe']=g
    if 'corta' in o['H']:o['corta']=o['H']['corta']
    return o
if __name__=='__main__':
    L=[]
    for n in sys.argv[2:]:
        n,_,q=n.partition(':');o=haz(n);print(ficha_(n,o));F=len(o['D']);a,b=(float(x) for x in q.split('-')) if q else (0,(F-1)/30);cu=np.round(np.linspace(a*30,b*30,16)).astype(int)
        for v in((0,),(np.pi/2,)):L.append(tira(o,None,cu,vistas=v,W=122,H=140,alto=2.35,tit=n))
    hoja(L,sys.argv[1])
