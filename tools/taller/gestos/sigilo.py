"""Agacharse, andar agachado, tumbarse, arrastrarse y esprintar para el soldado de Nosala. Base Mesh2Motion (CC0); las entradas y salidas del suelo, hechas aquí.
   HORNO=…/nosala/horno/cuerpo python3 sigilo.py   → sal/sigilo.json + .bin.   Los que avanzan llevan 'avanza' (metros por vuelta): el cuerpo no se mueve en el banco, lo mueve el juego."""
from pule import *
AX=lambda s:np.cross(EJE[s],ANT(s))*(1 if s=='R' else -1) # hacia dónde mira la palma
def apoya(g,s,fwd,w=1.,pal=(0,-1,0)):
    c=BRA[s][2];fwd=n1(np.broadcast_to(np.asarray(fwd,float),(g.F,3)));pal=np.broadcast_to(np.asarray(pal,float),(g.F,3));t=marco(fwd,pal)@marco(ANT(s),AX(s)).T;g.D[:,c]=am(slerp(aq(g.D[:,c]),aq(t),np.broadcast_to(np.asarray(w,float),(g.F,))[:,None]))
Rx=lambda a:rot(X_[None],np.array([np.radians(a)]))[0];Ry=lambda a:rot(Y_[None],np.array([np.radians(a)]))[0]
def viaja(g,v,umbral=.035):
    """bucle que avanza a v m/s: el pie que pisa se queda quieto en el suelo"""
    F=g.F;t=np.arange(F)/30;tr=np.outer(v*t,[0,0,1]);clava.paso=np.array([0,0,v*F/30])
    for k in('pL','pR'):
        p=g.p[k];vz=(np.roll(p[:,2],-1)-np.roll(p[:,2],1))*15;c=(p[:,1]<p[:,1].min()+umbral)&(vz<-.35*v);c=np.convolve(np.tile(c.astype(int),3),np.ones(3),'same')[F:2*F]>=2;p=clava(p+tr,c,True)-tr;y=p[:,1].copy();p[:,1]=np.where(c,.004,np.maximum(y,.004));p[:,1]=np.where(c,.004,gauss(np.tile(p[:,1:2],(3,1)),.8)[F:2*F,0]);g.p[k]=p;g.c[k]=c.astype(float)
    clava.paso=np.zeros(3);g.avanza=round(v*F/30,3);return g
def nivela(g,obj,tope=62):
    """la vista al frente: cabeza a obj grados hacia abajo, sin doblar el cuello más de lo que da"""
    pi=lambda D:np.degrees(np.arcsin(np.clip(-D[:,1,2],-1,1)));an=np.maximum(obj-pi(g.D[:,6]),-tope-(pi(g.D[:,6])-pi(g.D[:,3])));print('   vista',pi(g.D[:,6]).mean().round(),'->',end=' ');mira(g,an,0);print(pi(g.D[:,6]).mean().round());return g
def bucle_(n,modo='suelto'):g=coge_(n,modo);g=g.trozo(0,g.F-1);g.sube=0;return g
def postura(D,r,p,u):return Ge(D[None].copy(),np.array([r],float),{k:np.array([v],float) for k,v in p.items()},{k:np.ones(1)*(1. if k[0]=='p' else 0.) for k in LIM},{'L':np.array([u]),'R':np.array([u])})
# ---- las cuatro posturas de paso
def P_aga():
    p=coge_('crouch-idle','suelto').pose(0);p.mueve([-.02,0,0]);tuerce(p,'ade',-14);nivela(p,6);p.u={'L':np.array([.35]),'R':np.array([.35])};return p
AGA=P_aga()
def P_manos(): # agachado, las dos manos en el suelo delante
    p=AGA.pose(0);p.r+=[0,.02,.14];p.p['mL']+=0;tuerce(p,'ade',42);nivela(p,22);p.p['mR']=np.array([[-.17,.05,.60]]);p.p['mL']=np.array([[.17,.05,.62]])
    for s,x in(('L',-.12),('R',.12)):apoya(p,s,(x,0,1));p.c['m'+s][:]=1;p.u[s][:]=.08
    return p
def tronco(D,A):
    for js,a in A:
        for j in js:D[j]=Rx(a)
    return D
def P_cuatro(): # a gatas: rodillas y punta de los pies
    D=tronco(PIE_.D[0].copy()*0+np.eye(3),[((0,),58),((1,),62),((2,),66),((3,7,11),68),((4,),44),((5,),30),((6,),14),((8,9,12,13),60),((15,18),-5),((16,19),75),((17,20),66)]);h=np.array([0,.50,.05]);p=dict(mL=(.17,.05,.62),mR=(-.17,.05,.60),pL=(.13,.004,-.46),pR=(-.13,.004,-.48));g=postura(D,h,p,.08)
    for s,x in(('L',-.12),('R',.12)):apoya(g,s,(x,0,1));g.c['m'+s][:]=1
    return g
def P_tumba(): # boca abajo, sobre los antebrazos, mirando adelante
    g=coge_('pistol-prone','suelto').pose(0);g.r[:]=[0,.135,.0];tuerce(g,'ade',7);nivela(g,2);tuerce(g,'gira',0)
    g.p.update(mL=np.array([[.13,.052,.70]]),mR=np.array([[-.15,.052,.67]]),pL=np.array([[.21,.045,-1.02]]),pR=np.array([[-.20,.045,-1.05]]));g.u={'L':np.array([.12]),'R':np.array([.12])}
    for s,x in(('L',-.25),('R',.25)):apoya(g,s,(x,0,1));g.c['m'+s][:]=1
    g.polo={'L':np.array([[.55,-.5,-.6]]),'R':np.array([[-.55,-.5,-.6]])};return g
def rodillas(g,bucle=False,suelo=.052):
    """ninguna rodilla se mete en la tierra: se abre hacia fuera lo justo"""
    P=fk(g.D,g.r);F=g.F;th=np.radians(np.arange(0,100,2.))
    for s in'LR':
        a,b,c=PIE[s];H,K,T=P[:,a],P[:,b],P[:,c];e=n1(T-H);h=K-H;q=h-e*np.sum(h*e,1)[:,None];sg=1 if s=='L' else -1;an=np.zeros(F)
        for i in range(F):
            if K[i,1]>=suelo:continue
            y=[];x=[]
            for t in np.concatenate([th,-th]):v=(rot(e[i:i+1],np.array([t]))[0]@q[i]);y.append(H[i,1]+e[i,1]*np.dot(h[i],e[i])+v[1]);x.append(v[0]*sg)
            y,x=np.array(y),np.array(x);al=np.concatenate([th,-th]);ok=(y>=suelo-.002)&(x>=q[i,0]*sg-1e-6);an[i]=al[ok][np.abs(al[ok]).argmin()] if ok.any() else al[np.where(x>=q[i,0]*sg-1e-6,y,-9).argmax()]
        an=gauss(np.tile(an,3)[:,None],1.5)[F:2*F,0] if bucle else gauss(an[:,None],1.5)[:,0];W=g.D[:,c].copy();ik(g.D,H,a,b,c,T,np.einsum('fab,fb->fa',rot(e,an),n1(q)));g.D[:,c]=W
    return g
def firme(p):
    g=pega(*[p.pose(0) for _ in range(4)])
    if hasattr(p,'polo'):g.polo={s:np.repeat(v,4,0) for s,v in p.polo.items()}
    q=resuelve(g).pose(0)
    if hasattr(p,'polo'):q.polo=p.polo
    return q
AGA=firme(AGA);MAN,CUA,TUM=[firme(f()) for f in(P_manos,P_cuatro,P_tumba)]
def con_polo(g,ks):
    """codos: dirección por claves (segundo, x hacia fuera, y, z)"""
    a=claves(g.t,[(k[0],k[1:]) for k in ks]);g.polo={'L':n1(a),'R':n1(a*[-1,1,1])};return g
def fija(p,n):return pega(*[p.pose(0) for _ in range(n)])
def agacha():g=pega(pie(.02),cambio(pie(.02),AGA,17,cad=(.0,.95),hunde=.0,mL=(.1,1,(.03,0,.03)),mR=(.1,1,(-.03,0,.03))),fija(AGA,4));costura(g,[18],2.5);resuelve(g,manos=.4);return g
def levanta():g=pega(fija(AGA,2),cambio(AGA,pie(.02),17,cad=(.05,1.),mL=(0,.9,(.03,0,.03)),mR=(0,.9,(-.03,0,.03))),fija(pie(.02),3));costura(g,[2,19],2.5);resuelve(g,manos=.4);return g
def quieto():
    g=fija(AGA,120);t=g.t;aliento(g,.28,1.3,bucle=True);x=2*np.pi*t/4;cadera(g,np.stack([.010*np.sin(x),-.006+.006*np.cos(x),0*t],1),True);J3=((4,.3),(5,.65),(6,1.));tuerce(g,'gira',14*np.sin(x)+5*np.sin(2*x),J3,True);resuelve(g,True,manos=.3);g.sube=0;return g
def andag():
    g=bucle_('crouch-walk');T=g.F/30;g=tiempo(g,[(0,0),(T/2,.93),(T,1.86)],True);g.mueve([-.02,0,0]);viaja(g,.80);tuerce(g,'ade',-12,bucle=True);nivela(g,8);aliento(g,.5,.8,bucle=True);g.u={s:np.full(g.F,.35) for s in'LR'};resuelve(g,True,manos=.3);g.sube=0;return g
def tumba():
    a=puente(AGA,MAN,11,cad=(0,.9),mR=(.05,.75,(0,.02,.02)),mL=(.25,1.,(0,.03,.02)));b=puente(MAN,CUA,13,cad=(.05,.9),pR=(.0,.4,(0,.03,0)),pL=(.25,1.,(.03,.07,0)));c=puente(CUA,TUM,20,cad=(0,.8),tronco=(0,.85),pL=(.05,.8,(0,.03,0)),pR=(.12,.9,(0,.03,0)),mR=(.62,.84,(0,.03,0)),mL=(.78,1.,(0,.03,0)))
    g=pega(fija(AGA,2),a,MAN.pose(0),b,CUA.pose(0),c,fija(TUM,5));T=g.F/30;con_polo(g,[(0,.7,-.2,-.7),(.45,.7,-.2,-.7),(.85,.5,.1,-.85),(T-.3,.55,-.5,-.6),(T,.55,-.5,-.6)]);costura(g,[13,14,27,28,48],2.6);resuelve(g,manos=.9);g.golpe=(13)/30;return g
def alza_():
    a=puente(TUM,CUA,17,cad=(.12,1.),tronco=(.0,1.),mL=(.0,.22,(0,.03,0)),mR=(.12,.34,(0,.03,0)),pL=(.2,.8,(0,.02,0)),pR=(.3,.9,(0,.02,0)));b=puente(CUA,MAN,13,cad=(.05,1.),pL=(.0,.65,(.05,.09,0)),pR=(.55,1.,(0,.03,0)));c=puente(MAN,AGA,11,cad=(.05,1.),mL=(0,.75,(0,.03,0)),mR=(.2,1.,(0,.03,0)))
    g=pega(fija(TUM,3),a,CUA.pose(0),b,MAN.pose(0),c,fija(AGA,4));T=g.F/30;con_polo(g,[(0,.55,-.5,-.6),(.2,.55,-.5,-.6),(.6,.5,.1,-.85),(1.1,.7,-.2,-.7),(T,.7,-.2,-.7)]);costura(g,[3,20,21,34,35,46],2.6);resuelve(g,manos=.9);return g
def tumbado():
    g=fija(TUM,120);t=g.t;x=2*np.pi*t/4;g.polo={s:np.repeat(v,120,0) for s,v in TUM.polo.items()};aliento(g,.25,1.1,bucle=True);J3=((4,.3),(5,.65),(6,1.));tuerce(g,'gira',12*np.sin(x)+4*np.sin(2*x+.6),J3,True);resuelve(g,True,manos=.5);g.sube=0;return g
def arrastra():
    g=coge_('crawl-rm','suelto');F=g.F-1;d=float(g.r[-1,2]-g.r[0,2]);tr=np.linspace(0,d,F+1);dz=g.r[:,2]-g.r[0,2];s=gauss(np.concatenate([dz[:-1]-d,dz[:-1],dz[:-1]+d])[:,None],2.)[F:2*F+1,0];tr=s-s[0]
    g.mueve([0,0,-g.r[0,2]]);g.r[:,2]-=tr
    for k in LIM:g.p[k][:,2]-=tr
    g=g.trozo(0,F);g.Y=tr[:F];g.sube=d;T=F/30;L=2.2;g=tiempo(g,[(0,0),(T/2,L/2),(T,L)],True);F=g.F;tr=np.outer(g.Y,[0,0,1]);clava.paso=np.array([0,0,d])
    for k in LIM:
        p=g.p[k];w=p+tr;v=no(np.roll(np.tile(w,(3,1))+np.repeat(np.arange(3)*d,F)[:,None]*[0,0,1],-1,0)-(np.tile(w,(3,1))+np.repeat(np.arange(3)*d,F)[:,None]*[0,0,1]))[F:2*F]*30;v=gauss(np.tile(v,3)[:,None],1.)[F:2*F,0];c=(v<.34)&(p[:,1]<.10);w=clava(w,c,True);g.p[k]=w-tr;g.c[k]=c.astype(float);lo=.052 if k[0]=='m' else .045;y=g.p[k][:,1];g.p[k][:,1]=np.where(c,lo,np.maximum(y,lo)) if k[0]=='m' else np.maximum(np.minimum(y,.10),lo);g.p[k][:,1]=gauss(np.tile(g.p[k][:,1:2],(3,1)),1.)[F:2*F,0]
    clava.paso=np.zeros(3);g.r[:,1]=np.maximum(g.r[:,1],.115)+.03;nivela(g,12)
    for s,x in(('L',-.3),('R',.3)):apoya(g,s,(x,0,1),.75);g.u[s]=.15+.25*(1-suelta(g.c['m'+s],2,True))
    resuelve(g,True,manos=.5);g.avanza=round(d,3);g.av=[round(float(v),3) for v in g.Y];g.Y=np.zeros(F);g.sube=0;return g
def esprinta():
    g=bucle_('sprint');T=g.F/30;g=tiempo(g,[(0,0),(T/2,.33),(T,.66+1e-6)],True)
    for k in('pL','pR'):g.p[k][:,2]=g.r[:,2]+(g.p[k][:,2]-g.r[:,2])*.86;g.p[k][:,1]=.004+(g.p[k][:,1]-g.p[k][:,1].min())*.92
    viaja(g,7.0,.05);g.r[:,1]-=.01;tuerce(g,'ade',7,bucle=True);nivela(g,6);g.u={s:np.full(g.F,.6) for s in'LR'};resuelve(g,True,manos=.3);g.sube=0;return g
LISTA=[('agacha',agacha,0),('agachado',quieto,1),('andagachado',andag,1),('levanta',levanta,0),('tumba',tumba,0),('tumbado',tumbado,1),('arrastra',arrastra,1),('alzase',alza_,0),('esprinta',esprinta,1)]
if __name__=='__main__':
    from palo import dibuja
    L=[('pie0',fija(pie(.02),4),{})]
    resuelve(L[0][1])
    for n,f,b in LISTA:L.append((n,f(),{'bucle':1} if b else {}))
    for n,g,b in L:
        if n in('tumba','tumbado','arrastra','alzase'):rodillas(g,bool(b))
        g.Y=np.zeros(g.F);P=fk(g.D,g.r);print(f'{n:12}','rodilla y',[round(float(P[:,PIE[s][1],1].min()),2) for s in'LR'],'codo y',[round(float(P[:,BRA[s][1],1].min()),2) for s in'LR'],'cadera',P[:,0,1].min().round(2),P[:,0,1].max().round(2),'cabeza',P[:,6,1].min().round(2),'giro máx/s',int(np.degrees(np.max(2*np.arccos(np.clip(np.abs(np.sum(aq(g.D)[1:]*aq(g.D)[:-1],-1)),0,1))))*30),'avanza',getattr(g,'avanza',0))
    guarda2(L,'sal/sigilo');j=json.load(open('sal/sigilo.json'))
    for n,g,b in L:
        if hasattr(g,'avanza'):j['g'][n]['avanza']=g.avanza
        if hasattr(g,'av'):j['g'][n]['av']=g.av
    json.dump(j,open('sal/sigilo.json','w'),ensure_ascii=False,separators=(',',':'));dibuja([(n,g) for n,g,b in L[1:]],os.environ['S']+'/sig/m.png',PA,PIE,BRA,LIM,fk)
