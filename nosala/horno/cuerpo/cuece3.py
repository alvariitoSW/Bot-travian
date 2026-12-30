"""Cuece lista3 → mov2.bin/json: parado, agachado, derrengado y gestos en reposo.   python3 cuece3.py salida/"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cuece import *;import cuece2 as c2;from lista3 import L3
def acecho(f,a):
    """en cuclillas y a punto de salir: un pie delante, plano; el otro detrás, de puntillas"""
    T=pasa('bvh/%s.bvh'%f,a,a,fino=True);D,r=T['D'].copy(),T['raiz'].copy();P=fk(D,r);fr=n1(D[:,0,:,2]*[1,0,1]);to={s:P[:,IX['foot.'+s]].copy() for s in'LR'}
    for s,sg in(('L',1),('R',-1)):
        d=np.sum((to[s]-r)*fr,1)[:,None];to[s]+=fr*(np.sign(d)*.18-d);j=IX['foot.'+s];S=to[s][:,None]+np.einsum('fab,kb->fka',D[:,j],SUELA[s]-C[j]);to[s][:,1]-=S[...,1].min(1)
    r[:,1]-=.03;X=fk(D,r)
    for s in'LR':f=D[:,IX['foot.'+s]].copy();pierna(D,X,s,to[s]);D[:,IX['foot.'+s]]=f
    return dict(D=D,raiz=r)
def pega(A,B,w=7):
    """B detrás de A con w cuadros de fundido (solo se usan los giros)"""
    k=np.arange(1,w+1)/(w+1);k=(k*k*(3-2*k))[:,None,None];q=c2.slerp(A['q'][-w:],B['q'][:w],k);K=dict(A);K['q']=conti(np.concatenate([A['q'][:-w],q,B['q'][w:]]))
    for c in('v','om','off','con4'):K[c]=np.concatenate([A[c],B[c][w:]])
    return K
NUDO={'L':(.542,1.016,.288),'R':(-.543,1.016,.288)}   # el nudillo del medio en la malla (piel.json): la palma está a medio camino desde la muñeca
def palma(s,S,to,pro,codo=(.75,-.1,-.65)):
    """ángulos del brazo que dejan la palma en `to` (F×3), con el hombro en S y el codo hacia fuera y atrás"""
    u,l,m=[IX[n+'.'+s] for n in('upperarm01','lowerarm01','wrist')];sg=1 if s=='L' else -1;L1=np.linalg.norm(np.subtract(VE[s][1],VE[s][0]));L2=np.linalg.norm(np.subtract(VE[s][2],VE[s][1]))+.08;t=to.copy();g=np.degrees;pal=(np.array(NUDO[s])-C[m])/2
    for _ in range(8):
        v=t-S;d=np.minimum(np.linalg.norm(v,axis=1),(L1+L2)*.985);v=n1(v);h=np.tile(n1(np.array([sg*codo[0],codo[1],codo[2]])),(len(t),1));h=n1(h-v*np.sum(h*v,1)[:,None]);a=(L1*L1-L2*L2+d*d)/(2*d);E=v*a[:,None]+h*np.sqrt(np.maximum(L1*L1-a*a,1e-6))[:,None];x=n1(E);f=n1(v*d[:,None]-E)
        h0=np.tile([-1.,0,0],(len(t),1));h0=n1(h0-x*np.sum(h0*x,1)[:,None]);b=np.cross(x,n1(f-x*np.sum(f*x,1)[:,None]));an=np.stack([g(np.arctan2(x[:,2],-x[:,1])),g(np.arcsin(sg*x[:,0])),g(np.arccos(np.clip(np.sum(x*f,1),-1,1))),sg*g(np.arctan2(np.sum(np.cross(h0,b)*x,1),np.sum(h0*b,1)))],1)
        U,Fo=brazo(s,*an.T,pro);W=U@Fo;t=t+to-(S+U@(C[l]-C[u])+W@(C[m]-C[l])+W@pal)
    return an
def arena(dur):
    """se sacude la arena de la ropa: tres pasadas cortas con cada mano, de la tripa al muslo, mirándose. La palma va por la tela y se despega para volver a subir"""
    F=int(dur*30);t=np.arange(F)/30;b=uno(['139_02','1','1.6','q']);q0=b['q'][5];L=am(np.tile(q0,(F,1,1)));D=L.copy()
    for j in range(1,NJ):D[:,j]=D[:,PA[j]]@L[:,j]
    D=ry(-np.arctan2(D[0,0,0,2],D[0,0,2,2]))@D;x=np.array([[1.,0,0]]*F);sua=lambda k,s=3:gauss(np.interp(t,*zip(*k))[:,None],s)[:,0]
    a=np.radians(sua([(0,0),(.55,15),(2.2,17),(2.9,0),(9,0)]));c=np.radians(sua([(0,0),(.5,20),(2.3,22),(3.0,0),(9,0)]))
    for j in range(1,7):D[:,j]=eje(x,a*(.45 if j==1 else .8 if j==2 else 1))@D[:,j]
    for j,k in((4,.3),(5,.65),(6,1.)):D[:,j]=eje(x,c*k)@D[:,j]
    for j in(7,11):D[:,j]=eje(x,a)@D[:,j]
    P=fk(D,np.tile(C[0],(F,1)));tela=lambda y:np.interp(y,[.70,.80,.90,1.0,1.1,1.25],[.20,.185,.16,.145,.145,.15])   # hasta dónde llega la túnica por delante, inclinado (medido en la malla: delante.mjs)
    for s,o in(('L',0.),('R',.26)):
        sg=1 if s=='L' else -1;cl=IX['clavicle.'+s];u,l,m=[IX[n+'.'+s] for n in('upperarm01','lowerarm01','wrist')];S=P[:,cl]+D[:,3]@(C[u]-C[cl]);k=[]
        for i,(x0,y0,x1,y1) in enumerate([(.05,1.08,.14,.88),(.07,1.0,.17,.80),(.09,.95,.18,.77)]):T=.55+o+i*.52;k+=[(T-.12,x0,y0,.07),(T,x0,y0,0),(T+.24,x1,y1,0),(T+.31,x1+.03,y1,.045)]
        X,Y_,al=[sua([(q[0],q[i]) for q in k],1.1) for i in(1,2,3)];an=palma(s,S,np.stack([sg*X,Y_,tela(Y_)+.03+al],1),sua([(q[0],8 if i%4<2 else 40) for i,q in enumerate(k)],1.5))
        w=np.interp(t,[k[0][0]-.32,k[0][0]+.04,k[-1][0],k[-1][0]+.5],[0,1,1,0]);w=(w*w*(3-2*w))[:,None];an=np.array([1,11,15,20])*(1-w)+an*w;U,Fo=brazo(s,*an.T,w[:,0]*24);D[:,u]=U;D[:,l]=U@Fo;D[:,m]=D[:,l]
    T=dict(D=D,raiz=np.tile(C[0],(F,1)));T['P']=fk(D,T['raiz']);K=cuece(T);K['v']*=0;K['om']*=0;return K
def llega(K,peso):
    """el juego les baja los hombros a los actores (mov.js, HOMBROS) y el brazo entero baja con ellos: la mano que iba a la frente tiene que seguir llegando a la frente"""
    F=len(K['q']);L=am(K['q']);D=L.copy();v3=lambda M,v:np.einsum('fab,b->fa',M,v)
    for j in range(1,NJ):D[:,j]=D[:,PA[j]]@L[:,j]
    P=fk(D,np.zeros((F,3)));cara=P[:,IX['head']]+v3(D[:,IX['head']],np.array([0,.06,.06]))
    for s in'LR':
        c_,u,l,m=[IX[k+'.'+s] for k in('clavicle','upperarm01','lowerarm01','wrist')];me,co,Dm=P[:,m].copy(),P[:,l].copy(),D[:,m].copy();w=np.clip((.36-np.linalg.norm(me-cara,axis=1))/.14,0,1);w=peso*gauss((w*w*(3-2*w))[:,None],2)
        D[:,c_]=D[:,PA[c_]];S=P[:,c_]+v3(D[:,c_],C[u]-C[c_]);b1,b2=C[l]-C[u],C[m]-C[l];L1,L2=np.linalg.norm(b1),np.linalg.norm(b2);t=(S+v3(D[:,u],b1)+v3(D[:,l],b2))*(1-w)+me*w-S;d=np.linalg.norm(t,axis=1);k=np.minimum(d,(L1+L2)*.995);t/=d[:,None]
        o=co-S;o=n1(o-t*np.sum(o*t,1)[:,None]);x=(L1*L1-L2*L2+k*k)/(2*k);e=t*x[:,None]+o*np.sqrt(np.maximum(L1*L1-x*x,1e-9))[:,None];W0=T_(D[:,l])@D[:,m]
        for j,b,q in((u,b1,e),(l,b2,t*k[:,None]-e)):
            f=n1(v3(D[:,j],b));q=n1(q);ej=np.cross(f,q);si=np.linalg.norm(ej,axis=1);D[:,j]=exp(ej*(np.arctan2(si,np.sum(f*q,1))/np.maximum(si,1e-9))[:,None])@D[:,j]
        D[:,m]=mez(D[:,l]@W0,Dm,w[:,0])
        for j in(c_,u,l,m):L[:,j]=T_(D[:,PA[j]])@D[:,j]
    K['q']=conti(aq(L));return K
# escondido: cadera y tronco (m, grados), rodillas abiertas (grados), y dónde va cada palma respecto a la cadera (lado, alto sobre el suelo, delante), hacia dónde gira y cuánto la mueve el paso
ESC=dict(s=dict(cad=.602,tr=50,ca=7,ab=17,pie=.02,L=(.20,.60,.50),R=(.33,.55,.10),vai=.32,codo=(.38,-.35,-.85)),k=dict(cad=.60,tr=48,ca=5,ab=15,pie=.03,L=None,R=(.13,.44,.44),vai=0.,codo=(.55,-.35,-.75)))
def rodillas(D,P,s,tob,ab):
    """como pierna(), con la rodilla abierta ab radianes hacia fuera"""
    u,l,f=[IX[n+'.'+s] for n in('upperleg01','lowerleg01','foot')];pierna(D,P,s,tob);S=P[:,u];v=n1(tob-S);sg=1 if s=='L' else -1;K=eje(v,np.full(len(v),-sg*ab));D[:,u]=K@D[:,u];D[:,l]=K@D[:,l]
def talon(D,r,s,to,ab,mx=28):
    """el tobillo no dobla más de mx grados hacia arriba: si hace falta, levanta el talón girando sobre la bola del pie"""
    f,l,u=[IX[n+'.'+s] for n in('foot','lowerleg01','upperleg01')];B0=SUELA[s][1]-C[f];F0,L0,U0=D[:,f].copy(),D[:,l].copy(),D[:,u].copy();bola=to+np.einsum('fab,b->fa',F0,B0);e=eje_lat(D);a=np.zeros(len(D))
    def pon(to):D[:,u],D[:,l],D[:,f]=U0,L0,F0;P=fk(D,r);rodillas(D,P,s,to,ab)
    for _ in range(7):
        F1=np.stack([rot(e[i:i+1],np.radians(a[i]))[0] for i in range(len(a))])@F0;to=bola-np.einsum('fab,b->fa',F1,B0);pon(to);L=T_(D[:,l])@F1;q=np.degrees(np.arctan2(L[:,1,2],L[:,2,2]));a=gauss(np.clip(a+(q-mx)*.8,0,62)[:,None],1.2)[:,0]
    D[:,f]=F1;return a
def esconde(T,ang,t):
    """se esconde: baja la cadera sin mover los pies, el tronco encima de los muslos, la cara al frente, las rodillas abiertas, una mano adelantada y baja y la otra junto a la rodilla"""
    o=ESC[t];D,r=T['D'],T['raiz'].copy();P=fk(D,r);F=len(D);Y=np.array([ry(-a) for a in ang]);fr=np.stack([np.sin(ang),0*ang,np.cos(ang)],1);la=np.stack([np.cos(ang),0*ang,-np.sin(ang)],1);to={s:P[:,IX['foot.'+s]]+la*(o['pie']*(1 if s=='L' else -1)) for s in'LR'};fD={s:D[:,IX['foot.'+s]].copy() for s in'LR'}
    y=r[:,1];r[:,1]=o['cad']+(y-gauss(y[:,None],25)[:,0])*.55;e=eje_lat(D);ade=np.sum((P[:,[IX['foot.L'],IX['foot.R']]].mean(1)-r)*fr,1);r+=fr*np.clip(ade.mean()-.015,-.12,.12)
    D[:,0]=rot(e,np.radians(9))@D[:,0]
    for j in range(1,7):D[:,j]=rot(e,np.radians(9))@D[:,j]
    for j in(7,11):D[:,j]=rot(e,np.radians(9))@D[:,j]
    P=fk(D,r);endereza(D,P,o['tr'],o['tr'],o['ca']);P=fk(D,r)
    for s in'LR':D[:,IX['foot.'+s]]=fD[s];T['tal'+s]=talon(D,r,s,to[s],np.radians(o['ab']))
    P=fk(D,r);g=lambda v:np.einsum('fab,fb->fa',Y,v);pz={s:np.sum((to[s]-r)*fr,1) for s in'LR'}
    for s,ot in(('L','R'),('R','L')):
        sg=1 if s=='L' else -1;cl,u,l,m=[IX[n+'.'+s] for n in('clavicle','upperarm01','lowerarm01','wrist')];D[:,cl]=D[:,PA[cl]];P=fk(D,r);x,y_,z=o[s] or(0,0,0);z=z+o['vai']*gauss((pz[ot]-pz[ot].mean())[:,None],2)[:,0]*(.7 if s=='L' else 1);c=g(P[:,u]-r);meta=np.stack([np.full(F,sg*x),y_-r[:,1]+(.02*np.sin(np.arange(F)/30*1.3) if t=='s' else 0),z],1)
        # la mano no se mete en la pierna: se aparta lo que haga falta
        if o[s]:
            for _ in range(4):
                for a_,b_,ra in(('upperleg01','lowerleg01',.14),('lowerleg01','foot',.115)):
                    A,B=[g(P[:,IX[n+'.'+s]]-r) for n in(a_,b_)];k=np.clip(np.sum((meta-A)*(B-A),1)/np.sum((B-A)**2,1),0,1)[:,None];v=meta-(A+(B-A)*k);v[:,0]+=sg*.03;d=np.linalg.norm(v,axis=1)[:,None];meta+=v/d*np.maximum(0,ra-d)
                meta=gauss(meta,1.5)
        else:   # apoyada en la rodilla: encima del muslo, un poco antes de donde dobla
            A,B=[g(P[:,IX[n+'.'+s]]-r) for n in('upperleg01','lowerleg01')];di=n1(B-A);n_=n1(np.array([sg*.25,1,.15])-di*(di@np.array([sg*.25,1,.15]))[:,None]);meta=gauss(B-di*.03+n_*.108,2)
        pro=20. if s=='L' else 10.;an=palma(s,c,meta,pro,o['codo']);U,Fo=brazo(s,*an.T,pro);D[:,u]=T_(Y)@U;D[:,l]=D[:,u]@Fo;D[:,m]=D[:,l]
    T['raiz']=r;T['P']=fk(D,r);return T
def una(l):
    f,a,z,t,*o=l;op=dict(x.split('=') for x in o)
    if f=='-':K=arena(float(z))
    elif 'vida' in op:
        g,x,y=op['vida'].split(':');T=c2.vida(acecho(f,float(a)),g,float(x),float(y),manos=False,k=.75);c4=T['c4'];T['P']=fk(T['D'],T['raiz']);D=T['D'];K=cuece(T)
        ha=lambda:np.degrees(np.arcsin(np.clip(-D[:,IX['head'],1,2],-1,1))).mean();dc=np.radians(np.clip(2-ha(),-40,40))
        for j,k in((4,.3),(5,.65),(6,1.)):D[:,j]=rot(eje_lat(D),dc*k)@D[:,j]
        esconde(T,K['ang'],'k');K=cuece(T);K['con4']=c4
    elif t=='s':
        T=pasa('bvh/%s.bvh'%f,float(a),float(z),fino=True);endereza(T['D'],T['P'],*META['s']);K=cuece(T);cabeza(T['D'],K['ang'],.65);esconde(T,K['ang'],'s')
        if 'R' in op:T=curva(T,float(op['R']));T['P']=fk(T['D'],T['raiz'])
        K=cuece(T,vap=.9)
    elif t=='Q':
        K=uno([f,a,z,'q','brazos=0','cabeza=.3'])
        if 'con' in op:g,x,y=op['con'].split(':');K=pega(K,uno([g,x,y,'q','brazos=0','cabeza=.3']))
    else:K=uno(l)
    if 'cara' in op:K=llega(K,float(op['cara']))
    K['n']=op.get('nom',f);K['t']=t;return K
if __name__=='__main__':
    R=[una(l.split()) for l in L3.strip().split('\n')]
    for K in R:s=np.linalg.norm(K['v'],axis=1);print(K['n'],K['t'],len(K['q']),'%.1f s'%(len(K['q'])/30),'v %.2f..%.2f giro %.0f'%(s.min(),s.max(),np.degrees(np.abs(K['om'])).max()),'cadera %.2f'%K['off'][:,1].mean())
    guarda(R,sys.argv[1],'mov2')
