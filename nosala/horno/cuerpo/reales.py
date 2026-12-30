"""Gestos de personas grabadas (CMU, libre también para vender, con crédito) con el peso que el actor no llevaba encima.
  python3 reales.py salida/      capturas en ./bvh → salida/reales.json y .bin, mismo formato que ges
  python3 reales.py salida/ receta.py    solo los gestos de otra receta: un archivo con «from reales import *» y una función gestos() que devuelve [cierra(…), …]
Orden de trabajo: 1 elegir la captura · 2 cortar y casar trozos del mismo actor · 3 tiempos (dónde cuesta y dónde cae) · 4 peso: cadera y tronco ·
5 clavar pies y poner las manos en la cosa · 6 node nosala/lab/revisa.mjs. Nada se dibuja a mano: lo que se añade son capas suaves encima."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cuece2 import *
S2=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def de(f,a,b):
    """la captura f, con los pies y el suelo medidos cuando está de pie (de a a b segundos). Medidos en la toma entera, si se tumba, salen de puntillas"""
    T=entera(f);T=dict(D=T['D'].copy(),raiz=T['raiz'].copy());w=slice(int(a*FPS),int(b*FPS)+1)
    for s in'LR':
        j=PIE[s][2];u=n1(np.median(np.einsum('fab,a->fb',T['D'][w,j],np.array([0,1.,0])),0));print('  %s pie %s: %.0f grados'%(f,s,np.degrees(np.arccos(u[1]))));T['D'][:,j]=T['D'][:,j]@rmin([0,1,0],u)
    P=fk(T['D'],T['raiz']);T['raiz'][:,1]-=np.median([suela(T['D'][w],P[w],s)[...,1].min(1) for s in'LR']);return T
def tiempos(T,ks):
    """ks = [(segundo de la captura, segundo del gesto), …]: el actor, más despacio donde pesa. Puede ir hacia atrás. Curva sin rebotes"""
    a,b=np.array(ks,float).T;h=np.diff(b);s=np.diff(a)/h;m=np.concatenate([[s[0]],np.where(s[1:]*s[:-1]>0,2*s[1:]*s[:-1]/(s[1:]+s[:-1]+1e-12),0),[s[-1]]]);t=np.arange(int(round(b[-1]*FPS))+1)/FPS;i=np.clip(np.searchsorted(b,t,'right')-1,0,len(h)-1);u=(t-b[i])/h[i]
    return en(T,((2*u**3-3*u*u+1)*a[i]+(u**3-2*u*u+u)*h[i]*m[i]+(-2*u**3+3*u*u)*a[i+1]+(u**3-u*u)*h[i]*m[i+1])*FPS)
def frente(T,k=0):
    """el cuadro k, en el cero y mirando al frente"""
    T=gira(T,-rumbo(T['D'])[k]);P=fk(T['D'][k:k+1],T['raiz'][k:k+1])[0];T['raiz']=T['raiz']-[(P[17]+P[20])[0]/2,0,(P[17]+P[20])[2]/2];return T
def tronco(T,g,js=((1,.3),(2,.65),(3,1.))):
    """echa el tronco adelante (grados, por cuadro). Los brazos van con él; la cabeza, la mitad"""
    D=T['D'];e=lat(D);a=np.radians(np.broadcast_to(g,(len(D),)))
    for j in range(1,15):
        k=dict(js).get(j,1. if j not in(5,6) else .6);D[:,j]=rot(e,a*k)@D[:,j]
    return T
def pies(T,vmax=.22,alto=.05,antes=None):
    """lo que pisa no resbala: cada pie, quieto donde se apoya, y la pierna se rehace desde la cadera"""
    D,r=T['D'],T['raiz'];P=fk(D,r)
    for s in'LR':
        a,b,c=PIE[s];q=P[:,c] if antes is None else antes[s];_,o=fijos(q,q[:,1],vmax,alto);G=D[:,c].copy();ik(D,P[:,a],a,b,c,np.stack([o[:,0],q[:,1],o[:,2]],1),P[:,b]-(P[:,a]+P[:,c])/2+1e-6);D[:,c]=G
    return T
def cadera(T,d,libre=False):
    """mueve la cadera (metros, por cuadro) sin mover los pies"""
    P=fk(T['D'],T['raiz']);t={s:P[:,PIE[s][2]].copy() for s in'LR'};T['raiz']=T['raiz']+d
    if not libre:return pies(T,antes=t)
    D=T['D'];Q=fk(D,T['raiz'])
    for s in'LR':a,b,c=PIE[s];G=D[:,c].copy();ik(D,Q[:,a],a,b,c,t[s],P[:,b]-(P[:,a]+P[:,c])/2+1e-6);D[:,c]=G
    return T
def rodilla(T,s,lo=.065):
    """la rodilla no se mete en el suelo: la pierna entera gira en la cadera, así no se retuerce"""
    D=T['D'];P=fk(D,T['raiz']);a,b,c=PIE[s];d=gauss(np.maximum(0,lo-P[:,b,1])[:,None]*1.25,1.2)[:,0]
    for f in np.where(d>1e-3)[0]:
        v=P[f,b]-P[f,a];n=n1(v+[0,d[f],0]);R=rmin(n1(v),n)
        for j in(a,b,c):D[f,j]=R@D[f,j]
    return T
def abre(T,s,g):
    """la rodilla, hacia fuera (grados, por cuadro), sin mover ni la cadera ni el pie: hace sitio a los brazos"""
    D=T['D'];P=fk(D,T['raiz']);a,b,c=PIE[s];e=n1(P[:,c]-P[:,a]);x=np.radians(np.broadcast_to(g,(len(D),)))*(1 if s=='L' else -1);v=P[:,b]-P[:,a];M=rot(e,-x);G=D[:,c].copy();u=ap_(M,v);ik(D,P[:,a],a,b,c,P[:,c],u);D[:,c]=G
ap_=lambda R,v:np.einsum('fab,fb->fa',R,v)
def mano(T,s,p,w,dedos=None,palma_=None,polo=None):
    """la muñeca s al punto p con fuerza w (0 = donde la llevaba el actor)"""
    D=T['D'];P=fk(D,T['raiz']);a,b,c,_=BRA[s];w=np.asarray(w)[:,None];G=D[:,c].copy();m=P[:,c]*(1-w)+p*w;po=P[:,b]-(P[:,a]+P[:,c])/2
    if polo is not None:po=n1(n1(po+1e-6)*(1-w)+polo*w)
    ik(D,P[:,a],a,b,c,m,po);D[:,c]=G
    if dedos is not None:
        palma(D,s,np.broadcast_to(dedos,(len(D),3)),np.broadcast_to(palma_,(len(D),3)));D[:,c]=am(slerp(aq(G),aq(D[:,c]),w))
def palmas(T,lo=.065,hi=.17,suelta=1.):
    """la mano que llega al suelo se posa abierta y no se hunde"""
    for s in'LR':
        c=BRA[s][2];P=fk(T['D'],T['raiz']);y=P[:,c,1];w=gauss(((1-S2(lo+.02,hi,y))*suelta)[:,None],1.5)[:,0];d=T['D'][:,c]@n1(C[c]-C[BRA[s][1]]);d=n1(gauss(d*[1,0,1],2)+[0,-.12,0]);mano(T,s,np.stack([P[:,c,0],np.maximum(y,lo),P[:,c,2]],1),w,dedos=d,palma_=np.array([0,-1.,0]))
    return T
def cierra(T,ga,pu=.35,**g):
    F=len(T['D']);K=dict(ga=g,D=T['D'],raiz=T['raiz']);L=T['D'].copy()
    for j in range(1,NJ):L[:,j]=np.swapaxes(T['D'][:,PA[j]],1,2)@T['D'][:,j]
    P=fk(T['D'],T['raiz']);c4=[];ap=np.zeros(F,int)
    for i,s in enumerate('LR'):
        S=suela(T['D'],P,s);v=np.linalg.norm(np.gradient(S,axis=0),axis=2)*FPS;ok=(v[:,:2]<.32)&(S[:,:2,1]<.05);c4+=[ok[:,0],ok[:,1]];ap|=ok.any(1).astype(int)*(4<<i)
        w=P[:,BRA[s][2]];ap|=((w[:,1]<.17)&(np.linalg.norm(np.gradient(w,axis=0),axis=1)*FPS<.4)).astype(int)<<i
    pu=np.broadcast_to(pu,(F,2)).astype(float);g['apoyo']=base64.b64encode(ap.astype('u1').tobytes()).decode();g['puno']=base64.b64encode(np.round(pu.clip(0,1)*255).astype('u1').tobytes()).decode()
    return dict(n=ga,t='G',q=conti(aq(L)),v=np.zeros((F,2)),om=np.zeros(F),off=T['raiz'],c4=np.array(c4).T.astype(int),ma=np.zeros((F,2),int),g=dict(golpe=g.pop('golpe',0),**g))
corta=lambda T,a,b:{k:v[a:b].copy() for k,v in T.items() if k in('D','raiz')}
def une_(L,W):
    T=L[0]
    for B,w in zip(L[1:],W):T=une(T,B,w)
    return T
# ---------------- los gestos ----------------
def sentarse():
    """113_08: se agacha, busca el suelo con la mano y se deja caer. Se queda como el actor de 82_05 y se levanta deshaciendo el camino, más deprisa: mano al suelo, el peso sobre los pies y arriba. Las otras tomas de levantarse (111_07, 113_08) doblan la cadera más de lo que da"""
    A=de('113_08',14.2,15.2);baja=tiempos(A,[(.35,0),(1.45,1.15),(2.15,2.0),(2.95,3.3)]);q=toma('82_05',.3,9.0,.9);sube=tiempos(A,[(2.95,0),(2.35,1.05),(1.75,1.6),(1.3,2.05),(.75,2.7),(.25,3.5)])
    a=len(baja['D']);T=frente(une_([baja,q,sube],[24,28]));b=a-24+len(q['D']);T['D']=am(n1(np.stack([gauss(x,.7) for x in np.moveaxis(conti(aq(T['D'])),1,0)],1)));c=b-24
    # en cuclillas del todo la rodilla y la cadera pasaban de lo que dan: un poco más altas, y la rodilla se aparta del brazo
    t=np.arange(len(T['D']))/FPS;z=t-c/FPS;B=lambda x,a,b,m,n:S2(a,b,x)*(1-S2(m,n,x));cadera(T,np.stack([0*t,.045*(B(t,.9,1.3,1.75,2.5)+B(z,.7,1.1,1.5,2.0))+.02*(B(t,1.2,1.4,1.5,1.7)+B(z,1.2,1.35,1.5,1.7)),0*t],1),True);m=1.6*B(t,.6,1.0,1.3,1.9)+B(t,2.3,2.7,2.95,3.4)*.6+B(z,1.1,1.5,1.8,2.3);abre(T,'L',14*m);palmas(T)
    return[cierra(corta(T,0,c),'sienta',golpe=2.4,fin=round((c-1)/30,2),sost=[round((a+8)/30,2),round((c-6)/30,2)]),cierra(corta(T,c,len(T['D'])),'alza',golpe=1.5,fin=round((len(T['D'])-c-2)/30,2))]
def tumbarse():
    """bajar: 77_17 al revés, con freno al final. Subir: 140_02, otro actor, para que no sea lo mismo del derecho y del revés"""
    A,B=entera('77_17'),de('140_02',5.4,7.6);baja=tiempos(A,[(5.45,0),(4.3,.75),(3.2,1.35),(2.2,1.95),(1.55,2.4),(.9,3.0),(.35,3.6)]);q=tiempos(A,[(.35,0),(.05,1.5),(.5,3.4),(.35,4.4)]);sube=tiempos(B,[(.9,0),(2.1,1.15),(3.6,2.2),(5.75,4.1)]);a=len(baja['D'])
    T=frente(une_([baja,q,sube],[6,14]));y=T['raiz'][:,1];T['raiz'][:,1]=y+.03*gauss((1-S2(.12,.38,y))[:,None],2)[:,0];b=a-6+len(q['D'])-7
    t=np.arange(len(T['D']))/FPS;z=t-b/FPS;B=lambda x,a,b,m,n:S2(a,b,x)*(1-S2(m,n,x));rodilla(T,'R');rodilla(T,'L');palmas(T);w=B(t,.3,.58,.7,1.05);P=fk(T['D'],T['raiz']);mano(T,'R',P[:,BRA['R'][2]]+np.array([-.15,.02,.08]),w);tronco(T,-16*S2(2.8,3.8,z))
    # tumbado vigila: pecho arriba sobre los antebrazos y la cara al frente. Las manos no se mueven
    e=S2(2.0,3.1,t)*(1-S2(.15,1.0,z));D=T['D'];P=fk(D,T['raiz'])
    ini=(a+3)/FPS;L=(b-9)/FPS-ini;vu=np.radians(24)*np.sin(2*np.pi*(t-ini)/L)*S2(ini-.1,ini+.5,t)*(1-S2(ini+L-.5,ini+L,t));re=1.3*np.sin(2*np.pi*3*(t-ini)/L)*e;W={s_:P[:,BRA[s_][2]].copy() for s_ in'LR'};ej=lat(D);f=D[:,6,:,2];yw=np.unwrap(np.arctan2(f[:,0],f[:,2]))
    for j in range(1,15):
        k=dict([(1,.3),(2,.65),(3,1.),(4,1.),(5,1.),(6,1.)]).get(j,1.);D[:,j]=rot(ej,-np.radians(24*e+re)*k)@D[:,j]
    f=D[:,6,:,2];yw=np.arctan2(f[:,0],f[:,2]);up=np.arcsin(np.clip(f[:,1],-1,1))
    for j,k in((4,.35),(5,.7),(6,1.)):
        D[:,j]=np.array([ry(-x) for x in gauss((yw*e*.8+vu)[:,None],2)[:,0]*k])@D[:,j];D[:,j]=rot(ej,-gauss((np.clip(.1-up,0,.8)*e)[:,None],2)[:,0]*k)@D[:,j]
    for s_ in'LR':x=1 if s_=='L' else -1;mano(T,s_,W[s_]*[.55,0,1]+np.array([x*.06,.055,.10]),e,dedos=n1(np.array([-x*.45,-.06,1.])),palma_=n1(np.array([0,-1.,-.06])),polo=n1(np.array([x*.8,-.5,-.1])))
    return[cierra(corta(T,0,b),'tumba',golpe=1.6,fin=round((b-1)/30,2),sost=[round((a+3)/30,2),round((b-9)/30,2)]),cierra(corta(T,b,len(T['D'])),'alzase',golpe=1.,fin=round((len(T['D'])-b-2)/30,2))]
def gatear():
    """111_03, a gatas. El actor iba en círculo: se endereza el camino, se busca la vuelta que mejor cierra y mira adelante"""
    T=de('111_03',.1,.9);w=slice(int(3.6*FPS),int(9.6*FPS));T=corta(T,w.start,w.stop);g=savgol(rumbo(T['D'])[:,None],41,2)[:,0];r=T['raiz'];d=np.diff(r,axis=0);v=np.einsum('fab,fb->fa',np.array([ry(-x) for x in g[:-1]]),d);T['D']=np.array([ry(-x) for x in g])[:,None]@T['D'];r=np.concatenate([r[:1]*[0,1,0],r[:1]*[0,1,0]+np.cumsum(v,0)]);r[:,1]=T['raiz'][:,1];T['raiz']=r
    D=T['D'];P=fk(D,r);J=[16,19,10,14];X=(P[:,J]-P[:,:1])[:,:,[1,2]].reshape(len(P),-1);X=X-X.mean(0);V=np.gradient(X,axis=0)*8;Z=np.concatenate([X,V],1);F=len(Z)
    M=[(np.sqrt(((Z[i:i+3]-Z[k:k+3])**2).sum(1)).mean(),i,k) for i in range(4,F-50) for k in range(i+30,min(F-8,i+110))];d,i,k=min(M);print('gatear: vuelta de %.2f s, diferencia %.3f, avanza %.2f m'%((k-i)/30,d,r[k,2]-r[i,2]),'rodilla de',X[:,1].min().round(2),'a',X[:,1].max().round(2))
    n=k-i;q=conti(aq(D));e=min(8,i);A=q[i:k].copy();R=r[i:k].copy();av=r[k]-r[i];x=np.arange(n)/n;R=R-np.outer(x,av*[1,0,1]);R=R-[R[:,0].mean(),0,R[:,2].mean()]
    for h in range(e):
        u=.5*(1-h/e);u=u*u*(3-2*u) if u<.5 else .5
        A[h]=slerp(q[i+h],q[min(k+h,len(q)-1)],u);A[n-1-h]=slerp(q[k-1-h],q[i-1-h],u*(1-1/(2*e)))
    R=np.stack([gauss(np.tile(R[:,c:c+1],(3,1)),1.2)[n:2*n,0] for c in range(3)],1);T=dict(D=am(n1(A)),raiz=R);D=T['D'];ej=lat(D)
    for j,a in((4,.3),(5,.65),(6,1.)):D[:,j]=rot(ej,-np.radians(34)*a)@D[:,j]
    palmas(T);ri=1.35;T=en(dict(D=np.concatenate([D,D[:1]]),raiz=np.concatenate([R,R[:1]])),np.linspace(0,n,int(round(n/ri))+1)[:-1]);n=len(T['D'])
    return[cierra(T,'gatas',fin=round((n-1)/30,2),sost=[0,round(n/30,3)],avanza=round(float(av[2]),3),sube=0)]
def pesado():
    """115_08 dobla las rodillas y levanta una caja vacía. Aquí pesa: tira y no sube, sube despacio con las piernas, y se echa atrás para aguantar"""
    A=de('115_08',0,.35);T=tiempos(A,[(.30,0),(.75,.75),(1.10,1.45),(1.16,2.15),(1.21,2.6),(1.42,3.35),(1.72,4.2),(1.76,6.2),(1.45,7.3),(1.14,8.35),(1.08,8.75),(.70,9.5),(.30,10.3)]);T=frente(T);F=len(T['D']);t=np.arange(F)/FPS;g,s,p=1.62,2.2,8.45
    carga=S2(g,s,t)*(1-S2(p-.2,p+.25,t));dep=S2(2.7,4.3,t)*(1-S2(6.2,7.5,t))
    # peso: antes de subir la cadera empuja, de pie se echa atrás; al soltarlo se queda un momento ligero
    tiron=np.exp(-((t-1.98)/.15)**2);prueba=np.exp(-((t-1.72)/.12)**2);acomoda=np.exp(-((t-5.25)/.15)**2)-.6*np.exp(-((t-4.95)/.2)**2);hondo=S2(.7,1.45,t)*(1-S2(2.3,3.1,t))+S2(7.6,8.35,t)*(1-S2(8.8,9.5,t));cadera(T,np.stack([.02*np.sin(t*2*np.pi/3.1)*dep,-.11*hondo-.03*tiron+.035*prueba+.03*acomoda-.045*carga*dep+.010*np.sin(t*2*np.pi/2.6)*dep,-.05*dep-.10*hondo+.022*np.sin(t*2*np.pi/1.9)*dep],1));tronco(T,27*hondo-15*dep+4*tiron-7*prueba-5*acomoda+2.6*np.sin(t*2*np.pi/2.6)*dep)
    abre(T,'L',22*(S2(.9,1.6,t)*(1-S2(3.0,3.8,t))+S2(6.9,7.7,t)*(1-S2(8.9,9.7,t))))
    P=fk(T['D'],T['raiz']);pe=(P[:,8]+P[:,12])/2;sue=np.array([0,.115,.45]);k=S2(s-.05,4.0,t)*(1-S2(6.25,p,t));alto=np.stack([0*t,gauss((P[:,0,1]+.10)[:,None],3)[:,0],gauss((P[:,0,2]+.285)[:,None],3)[:,0]],1);c=sue*(1-k)[:,None]+alto*k[:,None];c[:,2]+=.05*np.sin(np.pi*k);c[:,1]+=.03*prueba+.035*acomoda;sue=sue+np.stack([0*t,.03*prueba,0*t],1)
    w=S2(1.0,g,t)*(1-S2(p,p+.65,t))
    for q in'LR':
        x=1 if q=='L' else -1;mano(T,q,c+np.stack([-.05*(1-k*k)+x*(.145+.075*k),-.06-.03*k,-.115+.05*k],1),w,dedos=n1(np.stack([0*t-x*.3,-.35+.6*k,0*t+1.],1)),palma_=n1(np.array([-x*.35,1.,.1])),polo=n1(np.array([x*.8,-.6,-.35])))
    # el tronco va donde llegan de verdad las manos, y no al revés
    P=fk(T['D'],T['raiz']);v=(P[:,10]+P[:,14])/2-np.stack([0*t,-.06-.03*k,-.115+.05*k],1);u=(S2(2.15,2.45,t)*(1-S2(p-.35,p-.05,t)))[:,None];c=gauss(sue*(1-u)+(v*[0,1,1])*u,1.);c[:,1]=np.maximum(c[:,1],.115)
    return[cierra(T,'cogepeso',pu=np.repeat((.35+.08*w)[:,None],2,1),golpe=g,fin=round((F-2)/30,2),lleva=[2.15,p],troncos=[[round(float(v),3) for v in z] for z in c])]
if __name__=='__main__':
    o=sys.argv[1];os.makedirs(o,exist_ok=True)
    if len(sys.argv)>2:
        import importlib.util as iu;m=iu.module_from_spec(e:=iu.spec_from_file_location('receta',sys.argv[2]));sys.modules['reales']=sys.modules['__main__'];e.loader.exec_module(m);R=m.gestos();z=R[0];R=[dict({k:z[k][:4] for k in('q','v','om','off','c4','ma')},n='pie0',t='G',g=dict(golpe=0,fin=.1))]+R
    else:p0=corta(frente(de('113_08',14.2,15.2),440),440,444);R=[cierra(p0,'pie0',fin=.1)]+sentarse()+tumbarse()+gatear()+pesado()
    escribe(R,o,'reales',lambda M:dict(g={K['n']:dict(ini=a,n=len(K['q']),**K['g']) for a,K in M},credito='mocap.cs.cmu.edu, NSF EIA-0196217'))
