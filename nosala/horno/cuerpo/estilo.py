"""El mismo cuerpo aunque cambie el actor: brazos sueltos de alguien sin armas, tronco y cabeza quieta. Trabaja con giros de mundo (D), en el marco del rumbo."""
from pasa import *
R=np.radians
def eje(e,a):
    """giro de ángulo a (vector) alrededor de e (3 o F×3)"""
    a=np.atleast_1d(np.asarray(a,float));e=np.broadcast_to(n1(np.asarray(e,float)),(len(a),3));K=np.zeros((len(a),3,3));K[:,0,1]=-e[:,2];K[:,0,2]=e[:,1];K[:,1,0]=e[:,2];K[:,1,2]=-e[:,0];K[:,2,0]=-e[:,1];K[:,2,1]=e[:,0];return np.eye(3)+np.sin(a)[:,None,None]*K+(1-np.cos(a))[:,None,None]*(K@K)
T_=lambda M:np.swapaxes(M,-1,-2)
def media(M,s):
    """media que corre (cuaterniones con campana de s cuadros)"""
    return am(n1(gauss(conti(aq(M)),s))) if s else am(n1(np.repeat(conti(aq(M)).mean(0)[None],len(M),0)))
def log(M):
    q=aq(M);q=q*np.where(q[:,3:]<0,-1,1);l=np.linalg.norm(q[:,:3],axis=1);k=np.where(l<1e-6,2,2*np.arctan2(l,q[:,3])/np.maximum(l,1e-9));return q[:,:3]*k[:,None]
def exp(v):
    a=np.linalg.norm(v,axis=1);k=np.where(a<1e-6,.5,np.sin(a/2)/np.maximum(a,1e-9));return am(n1(np.concatenate([v*k[:,None],np.cos(a/2)[:,None]],1)))
pot=lambda M,k:exp(log(M)*np.asarray(k)[...,None] if np.ndim(k) else log(M)*k)
mez=lambda A,B,w:pot(B@T_(A),w)@A   # de A hacia B
# brazo en reposo de la malla: hacia dónde va, y su bisagra
def base(s):
    u=n1(np.subtract(VE[s][1],VE[s][0]));f=n1(np.subtract(VE[s][2],VE[s][1]));h=n1(np.cross(u,f));return u,f,h,np.degrees(np.arccos(u@f))
BR={s:base(s) for s in'LR'}
def brazo(s,ade,sep,cod,den,pro=0.):
    """giros de un brazo puesto a mano, en el marco del rumbo. ade = adelante, sep = separado, cod = codo, den = antebrazo hacia dentro, pro = palma (grados; F valores)"""
    ade,sep,cod,den,pro=[np.radians(np.atleast_1d(np.asarray(x,float))) for x in np.broadcast_arrays(ade,sep,cod,den,pro)];sg=1 if s=='L' else -1;u0,f0,h0,c0=BR[s]
    u=np.stack([sg*np.sin(sep),-np.cos(sep)*np.cos(ade),np.cos(sep)*np.sin(ade)],1);h=np.tile([-1.,0,0],(len(u),1));h=n1(h-u*np.sum(h*u,1)[:,None]);h=np.einsum('fab,fb->fa',np.stack([eje(u[i],sg*den[i])[0] for i in range(len(u))]),h)
    A=np.stack([u0,h0,np.cross(u0,h0)],1);B=np.stack([u,h,np.cross(u,h)],2);U=B@A.T
    F=eje(h0,cod-np.radians(c0))@eje(f0,sg*pro);return U,F
# posturas de referencia: parado, andando, corriendo, esprintando, agachado (ade, sep, codo, dentro, palma)
REF=dict(q=(1,7,12,22,0),a=(-5,8,15,15,0),c=(-17,12,82,9,0),e=(-21,11,93,11,0),s=(-15,12,90,26,0),k=(-3,12,52,40,0),d=(3,7,13,22,0))
OTRO=dict(s=(-23,13,76,24,0),k=(-16,13,84,28,0)) # agachado, los dos brazos no van iguales: el derecho
VAI=dict(a=(34,1.),c=(56,1.),e=(62,1.),s=(12,1.),k=(4,1.),d=(15,1.)) # cuánto va y viene el brazo (grados, de atrás adelante)
def brazos(D,ang,v,t,peso=1.,calma=1.):
    """peso = cuánto manda la postura de referencia sobre la del actor; el vaivén lo pone el actor, a la medida"""
    F=len(D);Y=np.array([ry(-a) for a in ang]);vs=gauss(np.linalg.norm(v,axis=1)[:,None],6)[:,0];ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
    wa,wc,we=ss(.2,.9,vs),ss(1.9,2.7,vs),ss(3.4,4.6,vs)*(t=='e');inf={}
    for s in'LR':
        cl,u,l,m=[IX[k+'.'+s] for k in('clavicle','upperarm01','lowerarm01','wrist')];U=Y@D[:,u];L=T_(D[:,u])@D[:,l];W=T_(D[:,l])@D[:,m];sg=1 if s=='L' else -1
        if t in'skd':r=np.tile(REF[t],(F,1)).astype(float)
        else:r=((np.array(REF['q'])*(1-wa)[:,None]+np.array(REF['a'])*wa[:,None])*(1-wc)[:,None]+np.array(REF['c'])*wc[:,None])*(1-we)[:,None]+np.array(REF['e'])*we[:,None]
        if t in OTRO and s=='R':r=np.tile(OTRO[t],(F,1)).astype(float)
        RU,RF=brazo(s,*r.T);sig=np.where(wc>.5,10.,15.)
        MU=media(U,12 if t in'ce' else 16);ML=media(L,12 if t in'ce' else 16);dU=log(U@T_(MU));dL=log(L@T_(ML))
        # vaivén: giro alrededor del eje de lado a lado
        am_=np.sqrt(gauss(dU[:,:1]**2,20))[:,0]*2*np.sqrt(2)*57.3;ob=(VAI['a'][0]*(1-wc)+VAI['c'][0]*wc)*np.clip(vs/np.where(wc>.5,3.2,1.4),.35,1.15)**.6*(1-we)+VAI['e'][0]*we if t not in'skd' else np.full(F,float(VAI[t][0]));k=np.clip(ob/np.maximum(am_,1.),.35,2.1);k=gauss(k[:,None],8)[:,0]
        if t in'qg':k=1+(k-1)*wa
        if t=='k':k=np.minimum(k,1)
        inf[s]=(float(np.median(am_)),float(np.median(k)))
        dU=dU*np.stack([k,.55+0*k,.6+0*k],1);dL=dL*(np.clip(k,.6,1.3)*(1-we)+.9*np.clip(k,.6,1.05)*we)[:,None]
        MU2=mez(MU,RU,peso);ML2=mez(ML,RF,peso);U2=exp(dU)@MU2;L2=exp(dL)@ML2
        # el codo no se pasa de recto
        f0=BR[s][1];u0=BR[s][0];h0=BR[s][2];an=np.degrees(np.arctan2(np.einsum('fab,b,a->f',L2,f0,np.cross(h0,u0)),np.einsum('fab,b,a->f',L2,f0,u0)));fa=np.radians(np.maximum(0,6-an));L2=eje(h0,fa)@L2
        D[:,u]=T_(Y)@U2;D[:,l]=D[:,u]@L2;W2=mez(W,np.tile(np.eye(3),(F,1,1)),.55*peso);D[:,m]=D[:,l]@W2
    return inf
def cabeza(D,ang,k=.65,s=16):
    """la cabeza va quieta: del vaivén rápido se le quita k"""
    Y=np.array([ry(-a) for a in ang]);h=IX['head'];H=Y@D[:,h];M=media(H,s);N=exp(log(H@T_(M))*(1-k))@M;Q=T_(Y)@(N@T_(H))@Y
    for j,w in((4,.3),(5,.65),(6,1.)):D[:,j]=pot(Q,w)@D[:,j]
def curva(T,Rc):
    """dobla el camino recto en un arco de radio Rc (hacia su izquierda): lo que apoya sigue quieto"""
    D,r=T['D'].copy(),T['raiz'].copy();d=r[-1]-r[0];M=ry(-np.arctan2(d[0],d[2]));D=M@D;r=(r-r[0]*[1,0,1])@M.T;P=fk(D,r)
    def w(p):t=p[:,2]/Rc;return np.stack([Rc-(Rc-p[:,0])*np.cos(t),p[:,1],(Rc-p[:,0])*np.sin(t)],1),t
    r2,t0=w(r);D2=np.array([ry(t) for t in t0])[:,None]@D;to={}
    for s in'LR':j=IX['foot.'+s];p,t=w(P[:,j]);to[s]=p;D2[:,j]=np.array([ry(x) for x in t])@D[:,j]
    X=fk(D2,r2)
    for s in'LR':f=D2[:,IX['foot.'+s]].copy();pierna(D2,X,s,to[s]);D2[:,IX['foot.'+s]]=f
    return dict(T,D=D2,raiz=r2)
