"""Subir y bajar de Janto, con trozos de personas grabadas (CMU): el salto es de 16_03 (salto alto, dos pies), echarse de vientre es de 01_06 (se vuelca sobre una barra a 1,45 m) y la caída es de 01_07 (salta de la barra al suelo).
Nadie se sube a un caballo en CMU: la pierna que pasa por encima de la grupa la ponemos nosotros, entre esas dos posturas.
  python3 sube.py salida.json     ./bvh y posa.json (sentado y de pie, sacados del juego)
Ejes del caballo parado: x a su izquierda, y alto, z hacia la cabeza. Escrito para su izquierda."""
import sys,os,json,base64;sys.path.insert(0,os.environ.get('CUERPO','../nuevo/nosala/horno/cuerpo'))
from reales import *
from scipy.interpolate import PchipInterpolator as Pc
Z=json.load(open('posa.json'));CAD=1.603;ZL=-.08
def glob(L):
    L=am(np.array(L).reshape(NJ,4));D=L.copy()
    for j in range(1,NJ):D[j]=D[PA[j]]@L[j]
    return D
SE=glob(Z['sent']);ROOT0=np.array([0,CAD,ZL])
S=lambda a,b,t:S2(a,b,t)
def mira(T,yaw):
    g=rumbo(T['D']);R=np.array([ry(x) for x in (np.broadcast_to(yaw,g.shape)-g)]);return R[:,None]@T['D']
def mez(A,B,w):return am(slerp(aq(A),aq(B),np.broadcast_to(w,(len(A),))[:,None,None]))
def curva(ks,t):
    a=np.array([k[0] for k in ks]);return Pc(a,np.array([k[1:] for k in ks],float),axis=0,extrapolate=False)(np.clip(t,a[0],a[-1]))
def pierna_(D,r,s,meta,w,polo):
    a,b,c=PIE[s];P=fk(D,r);G=D[:,c].copy();m=P[:,c]*(1-w)[:,None]+meta*w[:,None];po=n1(P[:,b]-(P[:,a]+P[:,c])/2+1e-6);po=n1(po*(1-w)[:,None]+n1(np.array(polo,float))*w[:,None]);ik(D,P[:,a],a,b,c,m,po);D[:,c]=G
def larga(D,r,s,p,lo=.75):
    """la pierna que pasa va casi estirada: el pie, por lo menos a lo metros de la cadera"""
    P=fk(D,r)[:,PIE[s][0]];v=p-P;d=np.linalg.norm(v,axis=1);return P+v*(np.maximum(d,lo)/d)[:,None]
def dentro(D,r):
    """cuánto se mete cada pierna en el costillar (metros), por cuadro"""
    P=fk(D,r);o=[]
    for s in'LR':
        a,b,c=PIE[s];X=np.concatenate([P[:,i,None]*(1-u)+P[:,j,None]*u for i,j in((a,b),(b,c)) for u in(np.linspace(.35,1,6) if i==a else np.linspace(0,1,8),) for u in[u[None,:,None]]],1);e=np.sqrt((X[...,0]/.285)**2+((X[...,1]-1.16)/.315)**2);k=(X[...,2]>-.95)&(X[...,2]<.45);o.append((np.where(k,np.maximum(0,1-e)*.285,0)+0).max(1))
    return np.array(o).T
def pie_cae(D,s,w,u):
    """la punta del pie, estirada y hacia u"""
    c=PIE[s][2];b=PIE[s][1];e=n1(np.array(u,float));f=n1(D[:,c]@np.array([0,0,1.]));R=np.array([rmin(x,n1(x*(1-k)+e*k)) for x,k in zip(f,w)]);D[:,c]=R@D[:,c]
def suave(D,s=.8):q=conti(aq(D));return am(n1(np.stack([gauss(x,s) for x in np.moveaxis(q,1,0)],1)))
def sale(D,r,n):
    L=D.copy()
    for j in range(1,NJ):L[:,j]=np.swapaxes(D[:,PA[j]],1,2)@D[:,j]
    return dict(n=len(D),fps=FPS,q=base64.b64encode(np.round(conti(aq(L))*32767).astype('<i2').tobytes()).decode(),r=np.round(r-ROOT0,4).ravel().tolist())
YA=-.75
def sube():
    A=de('16_03',.0,.6);A=tiempos(A,[(.95,0),(1.23,.36),(1.47,.60),(1.76,.86),(1.74,1.6)]);t=np.arange(len(A['D']))/FPS
    B=tiempos(entera('01_06'),[(16.95,0),(17.0,.55),(17.85,1.02),(18.0,1.6)]);n=min(len(A['D']),len(B['D']));t=t[:n]
    DA=mira({'D':A['D'][:n]},YA);DB=mira({'D':B['D'][:n]},YA-.25)
    # la raíz del saltador, puesta al lado del caballo, hasta que despega; luego, por encima del lomo
    g=rumbo(A['D'])[0];ra=(A['raiz'][:n]-A['raiz'][0]*[1,0,1])@ry(YA-g).T;ra=ra*[1,1,1]+np.array([.60,0,-.10])
    k=int(.60*FPS);y=ra[k];v=(ra[k]-ra[k-1])*FPS
    rb=curva([(.55,*ra[int(.55*FPS)]),(.60,*y),(.76,.42,1.36,-.13),(.92,.30,1.55,-.15),(1.08,.16,1.70,-.13),(1.24,.04,1.72,-.10),(1.38,.0,1.635,-.08),(1.48,0,1.585,-.08),(1.58,0,1.603,-.08)],t)
    w=S(.54,.66,t)[:,None];r=ra*(1-w)+rb*w
    D=mez(DA,DB,S(.56,.86,t));c=S(1.0,1.44,t);D=mez(D,np.broadcast_to(SE,D.shape),c)
    # la pierna que pasa: estirada, por encima de la grupa; la otra cuelga por este lado
    P=fk(D,r);i0=int(.80*FPS);f0=P[i0,20];p=curva([(.74,*fk(D,r)[int(.74*FPS),20]),(.86,.66,.98,-.62),(.98,.58,1.46,-.96),(1.10,.26,1.80,-.98),(1.22,-.10,1.86,-.82),(1.34,-.44,1.52,-.50),(1.46,-.47,1.08,-.12),(1.58,-.305,.878,.02)],t);p=larga(D,r,'R',p)*(1-S(1.36,1.5,t))[:,None]+p*S(1.36,1.5,t)[:,None];w=S(.74,.84,t)*(1-S(1.52,1.62,t));pierna_(D,r,'R',p,w,[-.35,.55,.7]);pie_cae(D,'R',S(.62,.8,t)*(1-S(1.3,1.5,t)),[.1,-.75,-.65])
    P=fk(D,r);f0=P[i0,17];p=curva([(.80,*f0),(1.0,.44,.86,-.22),(1.2,.37,.90,-.10),(1.4,.32,.885,.0),(1.56,.305,.878,.02)],t);w=S(.80,.95,t)*(1-S(1.50,1.60,t));pierna_(D,r,'L',p,w,[.5,.1,1]);pie_cae(D,'L',S(.62,.8,t)*(1-S(1.2,1.45,t)),[.1,-1,-.25])
    return suave(D),r,t
def baja():
    """al revés que subir hasta quedar de vientre, y desde ahí la caída de 01_07 con sus rodillas"""
    C=de('01_07',.0,.4) if 0 else entera('01_07');A=tiempos(C,[(38.62,0),(38.66,.62),(38.98,.94),(39.12,1.10),(39.24,1.32)]);n=len(A['D']);t=np.arange(n)/FPS
    B=tiempos(entera('01_06'),[(17.85,0),(17.35,.7),(17.3,1.32)]);DB=mira({'D':B['D'][:n]},YA-.1);DA=mira({'D':A['D']},-.45)
    D=np.broadcast_to(SE,DA.shape).copy();D=mez(D,DB,S(-.08,.44,t));D=mez(D,DA,S(.55,.86,t))
    ry_=A['raiz'][:,1];yl=curva([(0,CAD),(.12,1.59),(.30,1.70),(.46,1.64),(.60,1.46),(.74,1.24),(.92,ry_[int(.92*FPS)]),(1.32,ry_[-1])],t)[:,0];w=S(.80,.94,t);yy=yl*(1-w)+ry_*w
    xz=curva([(0,0,ZL),(.12,0,-.08),(.30,.10,-.12),(.46,.30,-.14),(.62,.46,-.12),(.80,.56,-.10),(.94,.60,-.09),(1.32,.60,-.06)],t);r=np.stack([xz[:,0],yy,xz[:,1]],1)
    p=curva([(0,-.305,.878,.02),(.09,-.32,.90,.0),(.20,-.46,1.16,-.24),(.30,-.34,1.62,-.62),(.40,.02,1.80,-.90),(.49,.40,1.62,-1.00),(.58,.62,1.18,-.84),(.68,.64,.78,-.46)],t);k_=S(.18,.3,t)[:,None];p=p*(1-k_)+larga(D,r,'R',p)*k_;pierna_(D,r,'R',p,1-S(.60,.74,t),[-.35,.55,.7]);pie_cae(D,'R',S(.08,.2,t)*(1-S(.6,.85,t)),[.1,-.75,-.65])
    p=curva([(0,.305,.878,.02),(.3,.37,.88,-.06),(.5,.44,.78,-.14),(.66,.54,.60,-.14)],t);pierna_(D,r,'L',p,1-S(.48,.68,t),[.5,.1,1]);pie_cae(D,'L',S(.2,.4,t)*(1-S(.6,.85,t)),[.1,-1,-.25])
    # quien caía de la barra venía colgado, con los brazos arriba: los brazos son los de 16_03 al caer de su salto
    J=tiempos(entera('16_03'),[(1.9,0),(1.95,.6),(2.27,1.0),(2.75,1.32)])['D'][:n];w=S(.45,.7,t)
    for j in(7,8,9,10,11,12,13,14):
        l=np.einsum('fab,fbc->fac',D[:,3],np.einsum('fba,fbc->fac',J[:,3],J[:,j]));D[:,j]=am(slerp(aq(D[:,j]),aq(l),w[:,None]))
    # ya en el suelo, los pies no resbalan ni se hunden
    P=fk(D,r)
    s=np.minimum(suela(D,P,'L')[...,1].min(1),suela(D,P,'R')[...,1].min(1));r[:,1]+=np.maximum(0,.0-s);P=fk(D,r)
    # cae con peso: las rodillas ceden, el tronco también, y luego se rehace
    c=np.exp(-((t-1.02)/.10)**2)+.35*S(1.02,1.1,t)*(1-S(1.1,1.33,t));T=cadera(dict(D=D,raiz=r),np.stack([0*t,-.12*c,-.03*c],1),True);T=tronco(T,13*np.exp(-((t-1.06)/.13)**2));D,r=T['D'],T['raiz']
    return suave(D),r,t
if __name__=='__main__':
    D,r,t=sube();E,q,u=baja();json.dump(dict(sube=sale(D,r,0),baja=sale(E,q,0),credito='mocap.cs.cmu.edu, NSF EIA-0196217'),open(sys.argv[1],'w'));print(len(D)/FPS,len(E)/FPS);print('sube, dentro L R (cm)',(dentro(D,r)*100).round(0).astype(int).tolist());print('baja',(dentro(E,q)*100).round(0).astype(int).tolist())
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    fig,ax=plt.subplots(4,14,figsize=(24,14))
    for h,(D,r) in enumerate(((D,r),(E,q))):
        P=fk(D,r)
        for i,k in enumerate(np.linspace(0,len(D)-1,14).astype(int)):
            for v in(0,1):
                A=ax[2*h+v,i];X=(P[k,:,0]*-1 if v==0 else P[k,:,2])
                A.fill_between([-.285,.285] if v==0 else [-.9,.6],[.9,.9],[1.47,1.47],color='#ddc')
                for j in range(1,NJ):A.plot([X[j],X[PA[j]]],[P[k,j,1],P[k,PA[j],1]],c='r' if ART[j].endswith('.L') else 'b' if ART[j].endswith('.R') else 'k')
                A.plot([X[6]],[P[k,6,1]+.1],'ko');A.set_xlim(-1.1,.9);A.set_ylim(-.05,2.6);A.set_aspect('equal');A.axis('off');A.axhline(0,c='g',lw=.5);A.set_title('%.2f'%(k/30),fontsize=9)
    fig.subplots_adjust(0,0,1,.97,0,.05);fig.savefig('v/s.png',dpi=70)
