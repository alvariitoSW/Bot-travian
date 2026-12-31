"""Subir y bajar de Janto a pelo, como se sube sin estribos: de cara a la grupa, la mano izquierda en la crin, un paso atrás, un paso adelante y la pierna derecha pasa por encima mientras la izquierda empuja.
El cuerpo es el de una persona grabada (CMU 135_07, una patada circular: el mismo gesto, empujar con la izquierda y barrer con la derecha a la altura de la cadera mientras el tronco se echa al otro lado).
Lo nuestro: el salto de la cadera hasta el lomo y sentarse. La caída al bajar es de 01_07 y los brazos de 16_03.
  python3 sube2.py salida.json     ./bvh y posa.json (sentado y de pie, sacados del juego)
Ejes del caballo parado: x a su izquierda, y alto, z hacia la cabeza. Escrito para su izquierda."""
from sube_base import *
gr=np.radians
def paso_(p0,p1,t,a,b,al=.09):
    """un pie que va de p0 a p1 entre a y b, por el aire"""
    u=S(a,b,t)[:,None];v=np.clip((t-a)/(b-a),0,1);q=p0*(1-u)+p1*u;q[:,1]+=al*np.sin(np.pi*v)**1.2;return q
def espalda(D,meta,w):
    """el tronco se vuelca hacia meta (dirección de la espalda), repartido por la columna"""
    P=fk(D,np.zeros((len(D),3)));e=n1(P[:,3]-P[:,0]);m=n1(np.array(meta,float))
    for i in range(len(D)):
        if w[i]<1e-3:continue
        d=n1(e[i]*(1-w[i])+m[i]*w[i]);q=aq(rmin(e[i],d)[None])[0]
        for j in range(1,15):
            k={1:.4,2:.75,3:1.}.get(j,1.);D[i,j]=am(slerp(np.array([0,0,0,1.])[None],q[None],np.array([[k]])))[0]@D[i,j]
def gira_(D,j,q):
    for i in range(len(D)):D[i,j]=q[i]@D[i,j]
PI_=glob(Z['pie'])
KS=[(5.80,0),(5.93,.42),(6.10,.65),(6.20,.77),(6.30,.88),(6.40,1.0),(6.46,1.11),(6.50,1.24),(6.52,1.8)]
YW=[(0,-105),(.30,-120),(.54,-124),(.76,-112),(.87,-98),(1.0,-76),(1.10,-52),(1.21,-24),(1.34,-4),(1.45,0),(1.8,0)]
FL=np.array([.49,0,-.02])     # donde pisa la izquierda para saltar
# más despacio donde carga y donde se vuelca: segundo de la cuenta, segundo del juego
RIT_SUBE=[(0,0),(.42,.36),(.62,.55),(.81,.75),(1.02,1.01),(1.20,1.25),(1.34,1.49),(1.46,1.66),(1.80,2.0)]
def sube(dbg=False):
    A=tiempos(de('135_07',.1,.5),KS);n=len(A['D']);t=np.arange(n)/FPS;yw=gr(curva(YW,t)[:,0]);D=mira({'D':A['D']},yw)
    # de pie, vuelto hacia el caballo, y de ahí a la zancada
    I=mira({'D':np.broadcast_to(PI_,D.shape).copy()},yw);D=mez(I,D,.70*S(.04,.44,t)+.30*S(.44,.76,t))   # la zancada, más corta y más alta que la del karateca
    # la raíz: colgada del pie que empuja hasta que despega; luego, por el aire hasta el lomo
    P=fk(D,np.zeros((n,3)));T0=.81;k=int(round(T0*FPS));fl=FL+[0,.075,0];ra=fl-P[:,17];alto=np.array([p for p in ra[:,1]]);
    st=np.array([.66,Z['pieo'][1] if 0 else -min(P[0,17,1],P[0,20,1])+.075,.05]);w=S(.0,.5,t)[:,None];ra=st*(1-w)+ra*w
    y=ra[k];rb=curva([(T0-.06,*ra[k-2]),(T0,*y),(.86,y[0]-.03,1.17,y[2]-.02),(.92,.45,1.38,-.06),(1.0,.34,1.52,-.09),(1.12,.18,1.585,-.10),(1.22,.06,1.62,-.09),(1.33,.0,1.585,-.08),(1.41,.0,1.550,-.075),(1.54,0,1.600,-.08),(1.7,0,ROOT0[1],-.08),(1.8,0,ROOT0[1],-.08)],t);w=S(T0-.05,T0+.03,t)[:,None];r=ra*(1-w)+rb*w;r[:,1]-=.12*np.exp(-((t-.55)/.105)**2)   # carga: las dos rodillas ceden antes de empujar
    vai=(-.09*np.exp(-((t-.30)/.10)**2)+.10*np.exp(-((t-.60)/.09)**2))[:,None];r=r+vai*np.stack([np.sin(yw),0*t,np.cos(yw)],1)   # y se mece: atrás, y adelante con ganas
    # el pecho se echa sobre el cuello mientras la pierna pasa
    vu=n1(np.array([-.30,0,.95]));ax_=np.cross([0,1.,0],vu);D=rot(np.broadcast_to(ax_,(n,3)),gr(27)*S(.70,.98,t)*(1-S(1.10,1.40,t)))[:,None]@D   # el cuerpo entero se vuelca sobre la cruz
    m=n1(np.stack([0*t-.30,0*t+.50,0*t+.82],1));espalda(D,m,.9*S(.68,1.0,t)*(1-S(1.12,1.46,t)))
    D=mez(D,np.broadcast_to(SE,D.shape),S(1.08,1.40,t))
    # pies en el suelo: la derecha da un paso atrás y la izquierda pisa delante
    P=fk(D,r);kL=int(.52*FPS);dr=P[kL,20];s0=P[0].copy();zu=lambda q:q*[1,0,1]+[0,.075,0]
    f=np.array([np.sin(yw[0]),0,np.cos(yw[0])]);lt=np.array([f[2],0,-f[0]]);pL0=zu(st+lt*.10);pR0=zu(st-lt*.10)
    pL=paso_(pL0,fl,t,.24,.46,.07);pR=paso_(pR0,zu(P[int(.55*FPS),20]),t,.02,.28,.09)
    pierna_(D,r,'L',pL,1-S(T0-.10,T0-.01,t),[-.6,.2,-.6]);pierna_(D,r,'R',pR,1-S(.58,.68,t),[-.6,.2,-.6])
    # la que pasa libra la grupa: por encima de lo que el cuerpo del caballo pide
    P=fk(D,r)[:,20];top=1.475*(1-S(.05,.42,np.abs(P[:,0])))*S(-1.2,-1.0,P[:,2]);
    p=P.copy();b_=S(.93,1.0,t)*(1-S(1.07,1.15,t));p[:,1]=p[:,1]*(1-b_)+np.minimum(p[:,1],1.70)*b_;h_=r;q=h_+(p-h_)*(1-.10*b_)[:,None];p=np.stack([q[:,0],p[:,1],q[:,2]],1)
    al=np.maximum(0,top+.16-p[:,1])*S(.74,.86,t)*(1-S(1.18,1.3,t));al=gauss(al[:,None],1.2)[:,0];p[:,1]+=al
    # y del otro lado baja abierta, sin encoger la rodilla contra el pecho
    i=int(round(1.05*FPS));c=curva([(t[i-1],*p[i-1]),(t[i],*p[i]),(1.15,-.40,1.64,-.60),(1.23,-.53,1.40,-.42),(1.32,-.47,1.12,-.18),(1.41,-.35,.92,-.01),(1.48,-.305,.878,.02),(1.8,-.305,.878,.02)],t);u=S(1.02,1.09,t)[:,None];p=p*(1-u)+c*u
    if dbg:print('sube el pie (cm)',(al*100).round().astype(int).tolist());print('pie D',[(round(x,2),*q.round(2)) for x,q in zip(t,p)][22:45])
    pierna_(D,r,'R',p,S(.76,.86,t)*(1-S(1.42,1.54,t)),[-.5,.75,.5])
    # la que empuja se queda estirada, y luego cuelga por este lado
    P=fk(D,r)[:,17];i=k+3;q=curva([(t[i],*P[i]),(.98,.47,.76,-.30),(1.08,.45,.86,-.32),(1.20,.40,.90,-.12),(1.34,.33,.88,.02),(1.5,.305,.878,.02),(1.8,.305,.878,.02)],t);pierna_(D,r,'L',q,S(t[i]-.03,t[i]+.08,t)*(1-S(1.4,1.52,t)),[.5,.1,1])
    pie_cae(D,'L',S(T0-.1,T0+.05,t)*(1-S(1.15,1.4,t)),[.15,-1,-.25])
    T=tronco(dict(D=D,raiz=r),9*np.exp(-((t-1.45)/.10)**2)-2.5*np.exp(-((t-1.66)/.09)**2));T=tiempos(dict(D=T['D'],raiz=r),RIT_SUBE);return suave(T['D'],.6),T['raiz'],np.arange(len(T['D']))/FPS   # al caer sentado, el tronco también cede
# se escurre por el costado, frenando con los brazos, y cae
RIT_BAJA=[(0,0),(.12,.17),(.30,.44),(.45,.65),(.62,.88),(.78,1.08),(.94,1.22),(1.32,1.62)]
def baja():
    """el mismo camino al revés, más deprisa: se echa sobre el cuello, la pierna vuelve por la grupa y cae de pie con las rodillas de 01_07"""
    D0,r0,_=sube();U=tiempos(dict(D=D0,raiz=r0),[(1.80,0),(1.62,.10),(1.40,.27),(1.06,.43),(.94,.53),(.84,.62),(.77,.70),(.70,1.32)])
    A=tiempos(entera('01_07'),[(38.62,0),(38.66,.62),(38.98,.94),(39.12,1.10),(39.24,1.32)]);n=min(len(A['D']),len(U['D']));t=np.arange(n)/FPS;DA=mira({'D':A['D'][:n]},-.75);D=mez(U["D"][:n],DA,S(.57,.80,t))
    ay=A['raiz'][:n,1];ur=U['raiz'][:n];w=S(.42,.56,t)[:,None];q=curva([(0,.3,1.6,-.08),(.44,*ur[13]),(.54,.44,1.47,-.09),(.66,.55,1.31,-.08),(.78,.60,1.12,-.07),(.92,.62,ay[int(.92*FPS)],-.06),(1.32,.62,ay[-1],-.05)],t);r=ur*(1-w)+q*w;u=S(.80,.94,t);r[:,1]=r[:,1]*(1-u)+ay*u
    # la pierna que vuelve no roza la grupa y baja junto a la otra
    P=fk(D,r)[:,20];top=1.475*(1-S(.05,.42,np.abs(P[:,0])))*S(-1.2,-1.0,P[:,2]);al=gauss((np.maximum(0,top+.17-P[:,1])*S(.12,.24,t)*(1-S(.60,.72,t)))[:,None],1.2)[:,0];p=P.copy();p[:,1]+=al;f_=S(.46,.54,t)*np.clip((1.62-p[:,1])/.2,0,1);p[:,0]=np.maximum(p[:,0],.50)*f_+p[:,0]*(1-f_);pierna_(D,r,'R',p,S(.12,.24,t)*(1-S(.68,.80,t)),[-.2,.75,-.1])
    J=tiempos(entera('16_03'),[(1.9,0),(1.95,.6),(2.27,1.0),(2.75,1.32)])['D'][:n];w=S(.45,.7,t)
    for j in range(7,15):
        l=np.einsum('fab,fbc->fac',D[:,3],np.einsum('fba,fbc->fac',J[:,3],J[:,j]));D[:,j]=am(slerp(aq(D[:,j]),aq(l),w[:,None]))
    P=fk(D,r);s=np.minimum(suela(D,P,'L')[...,1].min(1),suela(D,P,'R')[...,1].min(1));r[:,1]+=np.maximum(0,-s)
    c=np.exp(-((t-1.02)/.10)**2)+.35*S(1.02,1.1,t)*(1-S(1.1,1.33,t));T=cadera(dict(D=D,raiz=r),np.stack([0*t,-.12*c,-.03*c],1),True);T=tronco(T,13*np.exp(-((t-1.06)/.13)**2));D,r=T['D'],T['raiz']
    T=tiempos(dict(D=D,raiz=r),RIT_BAJA);return suave(T['D'],.6),T['raiz'],np.arange(len(T['D']))/FPS
if __name__=='__main__':
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    N=20;fig,ax=plt.subplots(6,N,figsize=(32,17));O={}
    for h,(k_,f) in enumerate((('sube',lambda:sube(False)),('baja',baja))):
        D,r,t=f();O[k_]=sale(D,r,0);print(k_,len(D)/FPS,'dentro L R (cm)',(dentro(D,r)*100).round().astype(int).tolist());P=fk(D,r)
        for i,k in enumerate(np.linspace(0,min(len(D)-1,54),N).astype(int)):
            for v in range(3):
                A=ax[h*3+v,i];X=(-P[k,:,0],P[k,:,2],-P[k,:,0])[v];Y=(P[k,:,1],P[k,:,1],P[k,:,2])[v]
                if v<2:A.fill_between([-.285,.285] if v==0 else [-.95,.45],[.9,.9],[1.47,1.47],color='#ddc')
                else:A.fill_between([-.285,.285],[-.95]*2,[.45]*2,color='#ddc')
                for j in range(1,NJ):A.plot([X[j],X[PA[j]]],[Y[j],Y[PA[j]]],c='r' if ART[j].endswith('.L') else 'b' if ART[j].endswith('.R') else 'k')
                A.plot([X[6]],[Y[6]],'ko',ms=4);A.set_xlim(-1.3,.9);A.set_ylim(*((-.05,2.4) if v<2 else(-1.3,1)));A.set_aspect('equal');A.axis('off');A.axhline(0 if v<2 else -9,c='g',lw=.5);A.set_title('%.2f'%(k/30),fontsize=9)
    json.dump(dict(**O,credito='mocap.cs.cmu.edu, NSF EIA-0196217'),open(sys.argv[1],'w'));open(sys.argv[1][:-2] if sys.argv[1].endswith('json') else 'x','w').write('export default '+json.dumps(dict(**O,credito='mocap.cs.cmu.edu, NSF EIA-0196217'))+';\n')
    fig.subplots_adjust(0,0,1,.98,0,.03);fig.savefig('v/s.png',dpi=62)
