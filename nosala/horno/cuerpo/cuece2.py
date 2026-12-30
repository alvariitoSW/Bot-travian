"""Cuece lista2 → ges.bin/json (gestos sueltos, los usa el juego) y acechan.bin/json (los que acechan: ya no van en el juego; mov2.* lo hace ahora cuece3.py).   python3 cuece2.py salida/   (capturas en ./bvh)
Lo que cambia respecto a cuece.py: nadie se endereza; el rumbo sale del eje de lado a lado de la cadera (vale también a cuatro patas o en el suelo);
de una captura gateando con las rodillas se saca un andar a manos y pies: el pie pisa donde pisaba la rodilla, y nada resbala."""
import sys,os,json,base64;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pasa import *;from lista2 import L2,G;from functools import lru_cache
FPS=30;X_,Y_,Z_=np.eye(3);nz=lambda v:v*[1,0,1]
@lru_cache(8)
def entera(f):return pasa('bvh/%s.bvh'%f)
def slerp(a,b,u):
    d=np.sum(a*b,-1,keepdims=True);return n1(a*(1-u)+b*np.where(d<0,-1,1)*u)
def en(T,u):
    """la captura en los cuadros u (con decimales)"""
    F=len(T['D']);u=np.clip(u,0,F-1);i=np.minimum(u.astype(int),max(0,F-2));k=(u-i)[:,None];q=conti(aq(T['D']));j=np.minimum(i+1,F-1);r=T['raiz'];g=lambda n:r[np.clip(n,0,F-1)]
    a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);R=.5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k**2+(3*b-3*c+d-a)*k**3);o=dict(D=am(slerp(q[i],q[j],k[:,None])),raiz=R)
    for n in('c4','ma'):
        if n in T:o[n]=T[n][np.round(u).astype(int)]
    return o
def espejo(T):
    E=[0,1,2,3,4,5,6,11,12,13,14,7,8,9,10,18,19,20,15,16,17];q=aq(T['D'])[:,E]*[1,-1,-1,1];return dict(D=am(q),raiz=T['raiz']*[-1,1,1])
def toma(f,a,b,r=1,m=0):
    T=entera(f);T=en(T,np.arange(a*FPS,b*FPS+1e-6,r));return espejo(T) if m else T
def rumbo(D):l=nz(D[:,0,:,0]);return np.unwrap(np.arctan2(-l[:,2],l[:,0]))
def gira(T,a,o=0):
    """gira todo a (rad) alrededor del punto o del suelo"""
    M=ry(a);return dict(T,D=M@T['D'],raiz=(T['raiz']-o)@M.T+o)
def rot(e,a):
    e=np.asarray(e);a=np.broadcast_to(a,e.shape[:1]);K=np.zeros((len(e),3,3));K[:,0,1]=-e[:,2];K[:,0,2]=e[:,1];K[:,1,0]=e[:,2];K[:,1,2]=-e[:,0];K[:,2,0]=-e[:,1];K[:,2,1]=e[:,0];s=a[:,None,None];return np.eye(3)+np.sin(s)*K+(1-np.cos(s))*(K@K)
def lat(D):return n1(nz(D[:,0,:,0]))
def une(A,B,w=5):
    """B detrás de A: mismo rumbo y sitio en la costura, y w cuadros de fundido"""
    B=gira(B,rumbo(A['D'])[-1]-rumbo(B['D'][:w])[w-1]);B['raiz']=B['raiz']+nz(A['raiz'][-1]-B['raiz'][w-1]);k=np.arange(1,w+1)/(w+1);k=(k*k*(3-2*k))[:,None]
    q=slerp(aq(A['D'][-w:]),aq(B['D'][:w]),k[:,None]);r=A['raiz'][-w:]*(1-k)+B['raiz'][:w]*k;return dict(D=np.concatenate([A['D'][:-w],am(q),B['D'][w:]]),raiz=np.concatenate([A['raiz'][:-w],r,B['raiz'][w:]]))
def marco(d,h):h=n1(h-d*np.sum(h*d,-1,keepdims=True));return np.stack([d,h,np.cross(d,h)],-1)
def ik(D,S,a,b,c,meta,polo):
    """dos huesos de S a meta, con el codo o la rodilla hacia polo"""
    L1,L2=np.linalg.norm(C[b]-C[a]),np.linalg.norm(C[c]-C[b]);v=meta-S;d=np.linalg.norm(v,axis=1);e=np.clip(d,abs(L1-L2)+.02,(L1+L2)*.995);v=v/d[:,None];p=n1(polo-v*np.sum(polo*v,1)[:,None]);k=(L1*L1-L2*L2+e*e)/(2*e);m=S+v*k[:,None]+p*np.sqrt(np.maximum(L1*L1-k*k,1e-9))[:,None];f=S+v*e[:,None]
    h=np.cross(m-S,f-m);h0=np.cross(C[b]-C[a],C[c]-C[b]) if a in(8,12) else X_;h=n1(h);h0=n1(h0)
    for j,p0,p1,q0,q1 in((a,C[a],C[b],S,m),(b,C[b],C[c],m,f)):D[:,j]=marco(n1(q1-q0),h)@marco(n1(p1-p0),h0).T
    return f
BRA={'L':(8,9,10,n1(np.array([-.363,.421,.460]))),'R':(12,13,14,n1(np.array([.363,.421,.460])))};PIE={'L':(15,16,17),'R':(18,19,20)}
def palma(D,s,dedos,abajo):
    """la mano, con los dedos hacia «dedos» y la palma hacia «abajo»"""
    a,b,c,t=BRA[s];f=n1(C[c]-C[b]);t=n1(t-f*(t@f));n=np.cross(t,f)*(1 if s=='R' else -1);D[:,c]=marco(n1(dedos),abajo)@marco(f,n).T
def fijos(p,y,vmax=.30,alto=.045):
    """cuándo apoya un punto y dónde: quieto del todo mientras apoya"""
    v=np.linalg.norm(np.gradient(gauss(p,1.2),axis=0),axis=1)*FPS;c=(v<vmax)&(y<np.percentile(y,10)+alto);c=np.convolve(np.pad(c.astype(int),2,'edge'),np.ones(5),'valid')>=3;o=p.copy();F=len(p);ka=[];i=0
    while i<F:
        if c[i]:
            j=i
            while j+1<F and c[j+1]:j+=1
            ka.append((i,j,p[i:j+1].mean(0)));i=j+1
        else:i+=1
    t=[];e=[]
    for i,j,m in ka:
        for q in(i,j):t.append(q);e.append(m-p[q])
    if t:
        e=np.array(e);u=np.arange(F);o=p+np.stack([np.interp(u,t,e[:,k]) for k in range(3)],1)
        for i,j,m in ka:o[i:j+1]=m
    return c,o
def fiera(T,zan=1,R=0,cad=.57,hom=.47,**_):
    """gatear → manos y pies. Todo se mide sobre el camino y luego se dobla el camino: lo que apoya sigue quieto"""
    q=T['raiz'];d=q[-1]-q[0];T=gira(T,-np.arctan2(d[0],d[2]),q[0]);T['raiz']=T['raiz']-nz(T['raiz'][0]);x=np.polyval(np.polyfit(np.arange(len(q)),T['raiz'][:,0],1),np.arange(len(q)));T['raiz'][:,0]-=x
    D,r=T['D'].copy(),T['raiz'].copy();F=len(D);P=fk(D,r);e=lat(D)
    # la cadera sube, los hombros bajan y la cara mira al frente
    h=(P[:,8]+P[:,12])/2;u=h-P[:,0];an=np.arctan2(u[:,1],np.linalg.norm(nz(u),axis=1)).mean();me=np.arcsin(np.clip((hom-cad)/np.linalg.norm(u,axis=1).mean(),-1,1));M=rot(e,an-me)
    for j in range(15):D[:,j]=M@D[:,j]
    r[:,1]+=cad-r[:,1].mean();c=np.arcsin(np.clip(-D[:,6,1,2],-1,1)).mean();dc=np.clip(np.radians(14)-c,-1.1,1.1)
    for j,k in((4,.3),(5,.65),(6,1.)):D[:,j]=rot(e,dc*k)@D[:,j]
    c4=np.zeros((F,4),int);ma=np.zeros((F,2),int);H=[];B=[]
    for i,s in enumerate('LR'):
        sg=1-2*i;k=P[:,PIE[s][1]];c,o=fijos(k*[1,0,1],k[:,1]);y=np.maximum(0,gauss((k[:,1]-np.percentile(k[:,1],8))[:,None],1)[:,0]);y=np.where(c,0,np.maximum(y,.02))*1.5;o=o+[sg*.05,0,-.03];o[:,1]=gauss(y[:,None],1)[:,0]*(1-c);c4[:,i*2+1]=c;B.append(o)
        w=P[:,BRA[s][2]];c,o=fijos(w*[1,0,1],w[:,1]);y=np.maximum(0,w[:,1]-np.percentile(w[:,1],10));o=o+[sg*.02,0,.05];o[:,1]=.06+gauss((np.minimum(y,.12)*(1-c))[:,None],1)[:,0];ma[:,i]=c;H.append(o)
    r[:,2]*=zan;th=0*r[:,2]
    for o in B+H:o[:,2]*=zan
    if R:
        def dobla(p):t=p[:,2]/R;return np.stack([R-(R-p[:,0])*np.cos(t),p[:,1],(R-p[:,0])*np.sin(t)],1)
        th=r[:,2]/R;r=dobla(r);B=[dobla(o) for o in B];H=[dobla(o) for o in H];M=np.array([ry(t) for t in th]);D=M[:,None]@D
    T=dict(D=D,raiz=r,c4=c4,ma=ma);apoya(T,B,H,gauss(th[:,None],3)[:,0] if R else th);return T
def apoya(T,B,H,th,sub=.55):
    """piernas y brazos a su apoyo: B = bola de cada pie, H = muñecas"""
    D,r=T['D'],T['raiz'];P=fk(D,r);ade=np.stack([np.sin(th),0*th,np.cos(th)],1);izq=np.stack([np.cos(th),0*th,-np.sin(th)],1)
    for i,s in enumerate('LR'):
        sg=1-2*i;a,b,c=PIE[s];o=B[i];al=np.clip(o[:,1]/.12,0,1);f=ade*np.cos(.22)+izq*sg*np.sin(.22);m0=SUELA[s][2]-SUELA[s][0];y0=np.arctan2(m0[0],m0[2]);pit=sub+.5*al;Rf=np.array([ry(np.arctan2(v[0],v[2])-y0) for v in f]);Rf=rot(np.cross([0,1.,0],f),pit)@Rf;D[:,c]=Rf
        S=SUELA[s]-C[c];bajo=np.minimum(0,np.einsum('fab,kb->fka',Rf,S-S[1])[...,1].min(1));tob=o-np.einsum('fab,b->fa',Rf,S[1]);tob[:,1]-=bajo;D_=D[:,c].copy();ik(D,P[:,a],a,b,c,tob,ade*.8+izq*sg*1.05+[0,.1,0]);D[:,c]=D_
        if H is not None:a,b,c,_=BRA[s];ik(D,P[:,a],a,b,c,H[i],izq*sg*.8-ade*.6+[0,.25,0]);k=np.clip((H[i][:,1]-.06)/.08,0,1)[:,None];palma(D,s,ade*(1-.4*k)-izq*sg*.25+Y_*(-.2-k),-Y_-ade*.6*k)
    return T
def vida(T0,f,a,b,manos=True,k=1.):
    """una postura fija que respira, se balancea y mira como el actor de otra captura; pies (y manos) no se mueven"""
    V=toma(f,a,b);F=len(V['D']);D0,r0=T0['D'][0],T0['raiz'][0];dg=rumbo(T0['D'][:1])[0];V=gira(V,dg-rumbo(V['D']).mean());lo=lambda D:np.stack([D[...,j,:,:] if PA[j]<0 else np.swapaxes(D[...,PA[j],:,:],-1,-2)@D[...,j,:,:] for j in range(NJ)],-3)
    q=conti(aq(lo(V['D'])));q=n1(np.stack([gauss(q[:,j],2) for j in range(NJ)],1));m=n1(q.mean(0));l0=lo(D0);L=np.zeros((F,NJ,3,3))
    for j in range(NJ):
        d=np.swapaxes(am(m[j][None]),1,2)@am(q[:,j]);w=aq(d);w=w*np.where(w[:,3:]<0,-1,1);g=.6*k if j in(0,1,2,3) else 1.1*k if j in(4,5,6) else .8*k;w[:,:3]*=g;L[:,j]=(l0[j]@am(n1(w))) if j else am(aq(d@np.eye(3)))
    # la cadera: el giro va en el mundo
    d=V['D'][:,0]@am(m[0][None])[0].T;w=aq(d);w=w*np.where(w[:,3:]<0,-1,1);w[:,:3]*=.5*k;D=np.zeros_like(L);D[:,0]=am(n1(w))@D0[0]
    for j in range(1,NJ):D[:,j]=D[:,PA[j]]@L[:,j]
    r=gauss(V['raiz'],2);r=r0+(r-r.mean(0))*[.55,.5,.55]*k;P0=fk(D0[None],r0[None])[0];P=fk(D,r)
    for s in'LR':
        a,b,c=PIE[s];D[:,c]=D0[c];ik(D,P[:,a],a,b,c,np.tile(P0[c],(F,1)),np.tile(P0[b]-(P0[a]+P0[c])/2,(F,1)))
        if manos:a,b,c,_=BRA[s];D[:,c]=D0[c];ik(D,P[:,a],a,b,c,np.tile(P0[c],(F,1)),np.tile(P0[b]-(P0[a]+P0[c])/2,(F,1)))
    S=[suela(D0[None],P0[None],s)[0][:,1] for s in'LR'];c4=np.tile([int(S[i][k]<.05) for i in(0,1) for k in(0,1)],(F,1));return dict(D=D,raiz=r,c4=c4,ma=np.full((F,2),int(manos)))
def inclina(T,lo):
    """corre echado adelante: el tronco, como poco lo grados; la cara, al frente"""
    D=T['D'];P=fk(D,T['raiz']);fr=np.cross(lat(D),[0,1.,0]);v=P[:,4]-P[:,0];d=np.radians(max(0,lo-np.degrees(np.arctan2(np.sum(v*fr,1),v[:,1])).mean()));e=lat(D)
    for j in range(1,15):D[:,j]=rot(e,d*(.5 if j==1 else 1))@D[:,j]
    for j,k in((4,.35),(5,.7),(6,1.)):D[:,j]=rot(e,-d*k)@D[:,j]
    return T
def avanza(T,t,frente=None):
    """como cuece(), con el rumbo de lado a lado y los apoyos de cada caso"""
    D,raiz=T['D'],T['raiz'];F=len(D);P=fk(D,raiz);w=min(15,F-1-(F%2==0));w-=1-w%2;w2=min(27,F-1);w2-=1-w2%2;pos=savgol(raiz[:,[0,2]],w);ang=savgol(rumbo(D)[:,None],w2)[:,0];dp=np.gradient(pos,axis=0)*FPS
    if t=='m':a=np.arctan2(dp[:,0],dp[:,1])-ang;p=np.linalg.norm(dp,axis=1);ang=ang+np.arctan2((np.sin(a)*p).sum(),(np.cos(a)*p).sum())
    if frente is not None:ang=np.full(F,frente) # un gesto mira siempre a donde da: el giro se queda en el cuerpo
    c,s=np.cos(ang),np.sin(ang);v=np.stack([dp[:,0]*c-dp[:,1]*s,dp[:,0]*s+dp[:,1]*c],1);om=np.gradient(ang)*FPS;o=raiz.copy();o[:,[0,2]]-=pos;off=np.stack([o[:,0]*c-o[:,2]*s,o[:,1],o[:,0]*s+o[:,2]*c],1);L=D.copy();L[:,0]=np.array([ry(-a) for a in ang])@D[:,0]
    for j in range(1,NJ):L[:,j]=np.swapaxes(D[:,PA[j]],1,2)@D[:,j]
    if 'c4' in T:c4=T['c4']
    else:
        c4=[];ve_=np.linalg.norm(dp,axis=1)[:,None];lim=np.maximum(.42,.16*ve_) if t in'rg' else .32 # corriendo, el pie que pisa aún rueda un poco
        for q in'LR':
            S=suela(D,P,q);vel=np.linalg.norm(np.gradient(S,axis=0),axis=2)*FPS;ok=(vel[:,:2]<lim)&(S[:,:2,1]<(.065 if t in'rkg' else .05));c4+=[ok[:,0],ok[:,1]]
        c4=np.array(c4).T.astype(int)
        for k in range(4):c4[:,k]=np.convolve(np.pad(c4[:,k],1,'edge'),[1,1,1],'valid')>=2
    if 'ma' in T:ma=T['ma']
    else:
        ma=[]
        for i in(10,14):p=P[:,i];ve=np.linalg.norm(np.gradient(gauss(p,1),axis=0),axis=1)*FPS;ma.append((p[:,1]<.17)&(ve<.5))
        ma=np.array(ma).T.astype(int)
    return dict(c4=c4,ma=ma,q=conti(aq(L)),v=v,om=om,off=off,D=D,P=P)
def opc(l):return{a:b for a,_,b in(x.partition('=') for x in l)}
def num(s):return float(s) if s else 1.
def uno(l):
    f,a,b,t,*o=l;o=opc(o);a,b=float(a),float(b)
    if 'vida' in o:
        if 'fiera' in o:T=fiera(toma(f,3.55,8.2));i=int(round((a-3.55)*30));T={k:v[i:i+1] for k,v in T.items()}
        else:T=toma(f,a,a)
        g,x,y=o['vida'].split(':')
        if t=='n':T=planta(T)
        T=vida(T,g,float(x),float(y),manos=t=='n')
    elif 'fiera' in o:
        T=fiera(toma(f,a,b),zan=num(o.get('zan')),R=float(o.get('R',0)));F=len(T['D']);r=num(o.get('r'));va=int(o.get('va',0))
        if va:
            # arranca de quieto (o se para): el reloj acelera (o frena) durante 1,2 s, desde un cuadro con las manos apoyadas
            ok=np.where((T['ma'].sum(1)==2)&(T['c4'].sum(1)==2))[0];i0=int(ok[ok<F//2][-1] if va>0 and (ok<F//2).any() else ok[-1]);n=int(((F-1-i0) if va>0 else i0)/r+18);w=np.minimum(1,np.arange(n+10)/36.);w=w*w*(3-2*w);u=np.cumsum(w)*r;u=(i0+u) if va>0 else (i0-u)[::-1];u=u[(u>=0)&(u<=F-1)]
            u=np.concatenate([np.full(6,u[0]),u]) if va>0 else np.concatenate([u,np.full(6,u[-1])])
        else:u=np.arange(0,F-1+1e-6,r)
        T=en(T,u)
    else:
        T=toma(f,a,b,num(o.get('r')))
        if 'inc' in o:inclina(T,float(o['inc']))
    K=avanza(T,t);K.update(n=f,t=t);return K
def planta(T):
    """a cuatro patas y quieto: cada pie y cada mano, apoyados donde están"""
    P=fk(T['D'],T['raiz']);D=T['D'].copy();T=dict(D=D,raiz=T['raiz'].copy());th=rumbo(D);e=lat(D);c=np.arcsin(np.clip(-D[:,6,1,2],-1,1)).mean();dc=np.clip(np.radians(8)-c,-1.1,1.1)
    for j,k in((4,.3),(5,.65),(6,1.)):D[:,j]=rot(e,dc*k)@D[:,j]
    B=[suela(D,P,s)[:,1]*[1,0,1] for s in'LR'];H=[P[:,BRA[s][2]]*[1,0,1]+[0,.06,0] for s in'LR'];return apoya(T,B,H,th)
# ---- gestos sueltos ----
def gesto(l):
    n,tr,*o=l;o=opc(o);T=None;ini=None
    for p in tr.split(','):
        q=p.split(':')
        if q[0]=='vida':
            U={k:v[-1:] for k,v in T.items()};V=vida(U,q[1],float(q[2]),float(q[3]),manos=False,k=.7);V={'D':V['D'],'raiz':V['raiz']};i0=len(T['D']);w=6;T=une(T,V,w);sost=[(i0+2)/FPS,(len(T['D'])-6)/FPS];continue
        a,b=float(q[1]),float(q[2]);r=num(q[3] if len(q)>3 else '');U=toma(q[0],a,b,r,len(q)>4 and int(q[4]))
        if ini is None:ini=(a,r)
        T=U if T is None else une(T,U,7 if n in('cae2','retrocede') else 6)
    F=len(T['D']);se=lambda s:round(float(s[1:]) if s[0]=='+' else (float(s)-ini[0])/ini[1],2);g={k:se(o[k]) for k in('golpe','fin') if k in o}
    if 'sost' in o:g['sost']=[se(x) for x in o['sost'].split(':')]
    if n=='arriba':g=dict(golpe=round(sost[0]-.15,2),fin=round((F-4)/FPS,2),sost=[round(x,2) for x in sost])
    if 'vuela' in o:
        # más largo por el aire: solo avanza de más mientras no toca el suelo
        a,b,m=o['vuela'].split(':');a,b=(se(a)*FPS,se(b)*FPS);k=np.clip((np.arange(F)-a)/(b-a),0,1);k=k*k*(3-2*k);t=rumbo(T['D'])[int(a)];T['raiz']+=np.outer(k*float(m),[np.sin(t),0,np.cos(t)])
    if 'suelo' in o:
        # el suelo de esa captura no es fiable: los pies, al suelo antes de saltar y al caer
        a,b=[int(float(x)*FPS) for x in o['suelo'].split(':')];P=fk(T['D'],T['raiz']);y=np.minimum(*[suela(T['D'],P,s)[...,1].min(1) for s in'LR']);T['raiz'][:,1]-=np.interp(np.arange(F),[0,a,b,F-1],[y[:a+1].min(),y[:a+1].min(),y[b:].min(),y[b:].min()])
    if 'baja' in o:
        # las piernas fallan: sin salto, la cadera solo baja
        y=T['raiz'][:,1];i=int(.38*FPS);y0=y[:i].min();j=np.arange(F);m=np.minimum(y,np.interp(j,[i-3,i+9],[y[i-3],.10]));T['raiz'][:,1]=np.where(j<i-3,y,np.maximum(m,.10));T['raiz'][:,1]=gauss(T['raiz'][:,1:2],1.2)[:,0]
    if 'lanza' in o:lanza(T,g)
    if 'piedras' in o:piedras(T,g)
    P=fk(T['D'],T['raiz']);i=min(F-1,int(round(g['golpe']*FPS)));a=rumbo(T['D']);m=o.get('mira','mano');w=T['raiz'][-1]-T['raiz'][0];d={'mano':P[i,14]-P[i,0],'asta':P[i,10]-P[i,14],'va':w,'viene':-w}.get(m)
    K=avanza(T,'g',np.arctan2(d[0],d[2]) if d is not None else {'ini':a[0],'fin':a[-1],'med':a.mean()}[m]);K.update(n=n,t='g',g=g,de=tr);return K
def lanza(T,g):
    """dos manos en un asta: la derecha empuja desde la cadera, la izquierda guía"""
    D,r=T['D'],T['raiz'];P=fk(D,r);F=len(D);t=np.arange(F)/FPS;go=g['golpe'];k=np.interp(t,[0,go-.22,go,go+.10,go+.40],[.25,0,1,1,.25]);k=gauss(k[:,None],1.3)[:,0];l=n1(nz(P[:,8]-P[:,12])*.4+lat(D)*.6);f=np.cross(l,[0,1.,0]);f=n1(f);pe=(P[:,8]+P[:,12])/2;e=n1(f+[0,-.10,0])
    R=pe-l*.20+f*(-.10+.42*k)[:,None]+[0,-.30,0]+Y_*(.10*k)[:,None];I=R+e*.50+l*.10
    for s,m in(('R',R),('L',I)):
        a,b,c,_=BRA[s];sg=1 if s=='L' else -1;ik(D,P[:,a],a,b,c,m,l*sg*.7+[0,-.8,0]-f*.3);palma(D,s,e*.5+l*(-sg)*.6+Y_*(.35 if s=='L' else -.1),-l*sg*.2+Y_*(1 if s=='L' else -1.))
def piedras(T,g):
    """tac… tac-tac: las dos manos traen una piedra y chocan delante del pecho; «golpes» dice cuándo suena"""
    D,r=T['D'],T['raiz'];P=fk(D,r);F=len(D);t=np.arange(F)/FPS;G_=[1.2,1.62,2.55,2.95,3.35];g['golpes']=G_;s0=np.interp(t,[0,.75,4.2,F/FPS],[0,1,1,.0]);s0=s0*s0*(3-2*s0);d=np.full(F,.24)
    for x in G_:d=np.minimum(d,.085+np.abs(t-x)/np.where(t<x,.13,.26)*.155)
    l=lat(D);f=np.cross(l,[0,1.,0]);m=gauss((P[:,8]+P[:,12])/2,3)+f*.30+[0,-.17,0]
    for s in'LR':
        a,b,c,_=BRA[s];sg=1 if s=='L' else -1;q=m+l*sg*np.where(sg>0,.07,d-.02)[:,None]+Y_*(np.zeros(F) if sg>0 else (d-.085)*.5)[:,None];W=P[:,c]*(1-s0[:,None])+q*s0[:,None];ik(D,P[:,a],a,b,c,W,l*sg*.7+[0,-.7,0]-f*.35);palma(D,s,f*.75-l*sg*.45,-l*sg)
def escribe(R,sal,nom,extra):
    ini=0;cl=[];Q=[];A=[];M=[]
    for K in R:
        F=len(K['q']);cl.append([K['n'],K['t'],ini,F]);Q.append(K['q'].reshape(F,-1));A.append(np.concatenate([K['v']*4000,K['om'][:,None]*3000,K['off']*16000,K['c4']@np.array([1,2,4,8])[:,None]],1));M.append((ini,K));ini+=F
        s=np.linalg.norm(K['v'],axis=1);print('%-9s %s %4d %5.1fs  v %.2f..%.2f (media ade %.2f lado %.2f) giro %4.0f  cadera %.2f-%.2f  apoyos %.2f manos %.2f'%(K['n'],K['t'],F,F/FPS,s.min(),s.max(),K['v'][:,1].mean(),K['v'][:,0].mean(),np.degrees(np.abs(K['om'])).max(),K['off'][:,1].min(),K['off'][:,1].max(),K['c4'].any(1).mean(),K['ma'].any(1).mean()))
    Q=np.round(np.concatenate(Q)*32767).astype('<i2');A=np.round(np.concatenate(A)).clip(-32768,32767).astype('<i2');open(sal+'/%s.bin'%nom,'wb').write(Q.tobytes()+A.tobytes());J=dict(n=ini,fps=FPS,clips=cl,juntas=[[round(float(x),4) for x in c] for c in C],suela={s:SUELA[s].tolist() for s in'LR'});J.update(extra(M));json.dump(J,open(sal+'/%s.json'%nom,'w'),separators=(',',':'),ensure_ascii=False);print(nom,ini,'cuadros %.0f s'%(ini/FPS),os.path.getsize(sal+'/%s.bin'%nom)//1024,'KB +',os.path.getsize(sal+'/%s.json'%nom)//1024,'KB')
def filas(t):return[l.split() for l in t.split('\n') if l.strip()]
# un byte por cuadro, solo de los clips a cuatro patas: bit 0 izquierda apoyada, bit 1 derecha
def manos(M):return dict(manos={str(i):base64.b64encode((K['ma']@np.array([1,2])).astype('u1').tobytes()).decode() for i,(a,K) in enumerate(M) if K['t'] in'mn'})
if __name__=='__main__':
    o=sys.argv[1];os.makedirs(o,exist_ok=True)
    with ProcessPoolExecutor(3) as e:R=list(e.map(uno,filas(L2)));S=list(e.map(gesto,filas(G)))
    tot={}
    for K in R:tot[K['t']]=tot.get(K['t'],0)+len(K['q'])/FPS
    escribe(R,o,'acechan',manos);print({k:round(v,1) for k,v in tot.items()});escribe(S,o,'ges',lambda M:dict(g={K['n']:dict(ini=a,n=len(K['q']),**K['g']) for a,K in M}))
    if len(sys.argv)>2:import pickle;pickle.dump([dict(n=K['n'],t=K['t'],D=K['D'],P=K['P'],c4=K['c4'],ma=K['ma'],g=K.get('g')) for K in R+S],open(sys.argv[2],'wb'))
