# 3.º paso: las posturas de la mano. 15 huesos por mano (pulgar a meñique, de la palma a la punta); cada postura es un giro (vector) por hueso, en los ejes de la mano en reposo. Deja dedos.pkl.
from cuerpo import *
from scipy.optimize import minimize
C=pickle.load(open('cuerpo.pkl','rb'));Cn=C['Cn'];P=C['P'];W=C['W'];RAD=np.pi/180
DE=[f'finger{f}-{i}' for f in range(1,6) for i in(1,2,3)]
def rv(v):t=np.linalg.norm(v);return np.eye(3) if t<1e-9 else eje(v,t)
def ejes(s):
    J=np.array([Cn[d+'.'+s] for d in DE]).reshape(5,3,3);T_=np.array([Cn[f'finger{f}-3.{s}>'] for f in range(1,6)]);w=Cn['wrist.'+s];fd=nor(J[2,0]-w);tr=J[1,0]-J[4,0];tr=nor(tr-fd*(tr@fd))
    u=J[2,1]-J[2,0];v=T_[2]-J[2,1];pal=nor(v-u*(v@u)/(u@u));pal=nor(pal-fd*(pal@fd)-tr*(pal@tr)*.999);return J,T_,w,fd,tr,pal
def cadena(R,J):# matrices (M,t) de los 15 huesos a partir de los giros locales
    O=[]
    for f in range(5):
        A=np.eye(3);t=np.zeros(3)
        for i in range(3):
            M=rv(R[f*3+i]);j=J[f,i];t=A@(j-M@j)+t;A=A@M;O.append((A,t))
    return O
def lleva(s,O):# malla de la mano con esos dedos
    hn=C['hn'];X=P.copy();ix=[hn.index(d+'.'+s) for d in DE];w=W[:,ix];r=1-w.sum(1);k=w.sum(1)>1e-4;Y=P[k]*r[k,None]
    for i,(A,t) in enumerate(O):Y=Y+w[k,i,None]*(P[k]@A.T+t)
    X[k]=Y;return X
def postura(s,fl,junta=0,pulgar=None,abre=0):# fl: grados [nudillo, medio, punta] por dedo (índice a meñique)
    J,T_,w,fd,tr,pal=ejes(s);R=np.zeros((15,3));m=nor(J[2,1]-J[2,0])
    for f in range(1,5):
        d=nor(J[f,1]-J[f,0]);ax=np.cross(d,pal);ax=nor(ax);lado=np.arctan2(np.cross(d,m)@pal,d@m)# giro alrededor de la palma para arrimarlo al dedo medio
        a0=rv(ax*fl[f-1][0]*RAD)@rv(pal*(lado*junta+abre*(2-f)*RAD*(1 if np.cross(fd,tr)@pal<0 else -1)))
        from scipy.spatial.transform import Rotation as RR
        R[f*3]=RR.from_matrix(a0).as_rotvec()
        for i in(1,2):
            d_=nor((J[f,i+1] if i<2 else T_[f])-J[f,i]);R[f*3+i]=nor(np.cross(d_,pal))*fl[f-1][i]*RAD
    if pulgar is not None:R[:3]=pulgar
    return R
def pulgar(s,R,obj,pes=.02):# busca el pulgar que deja la yema en obj (función del resultado) con el menor giro
    J,T_,w,fd,tr,pal=ejes(s);d1=nor(J[0,2]-J[0,1]);fx=nor(np.cross(d1,nor(J[2,0]-J[0,1])));fx=nor(fx)
    def arma(x):r=np.zeros((3,3));r[0]=x[:3];r[1]=fx*x[3];r[2]=fx*x[4];return r
    def co(x):
        Q=R.copy();Q[:3]=arma(x);O=cadena(Q,J);A,t=O[2];y=A@(T_[0]*.75+J[0,2]*.25)+t;return ((y-obj(O,J,T_))**2).sum()*4e3+pes*(np.array(x)**2*[1,1,1,.6,.8]).sum()+5*max(0,-x[4])**2+5*max(0,-x[3])**2+5*max(0,x[4]-1.1)**2+5*max(0,x[3]-.9)**2
    b=min((minimize(co,x0,method='Powell',options=dict(maxiter=6000,xtol=1e-4,ftol=1e-7)) for x0 in([0,0,0,.2,.2],[.3,0,0,.3,.3],[0,.3,0,.3,.3],[0,0,.3,.3,.3],[-.3,0,0,.3,.3],[0,-.3,0,.3,.3],[0,0,-.3,.3,.3])),key=lambda r:r.fun);print(s,'pulgar',b.fun.round(4),(b.x*57.3).round(0));return arma(b.x)
PO={};
for s in 'LR':
    J,T_,w,fd,tr,pal=ejes(s)
    pu=postura(s,[[58,80,38],[64,84,42],[68,84,42],[70,80,40]],1);
    def ob(O,J,T_):# encima de la falange media del índice y el medio, por fuera
        a=O[4][0]@((J[1,1]+J[1,2])/2)+O[4][1];b=O[7][0]@((J[2,1]+J[2,2])/2)+O[7][1];e=O[4][0]@pal;return (a*.45+b*.55)-e*.021
    pu[:3]=pulgar(s,pu,ob)
    re=postura(s,[[8,14,8],[14,20,10],[20,24,12],[26,26,14]],.55);re[:3]=pulgar(s,re,lambda O,J,T_:O[3][0]@(J[1,0]*.25+J[1,1]*.75)+O[3][1]+pal*.030+tr*.012,.06)
    ab=postura(s,[[-12,-6,-4],[-10,-6,-4],[-10,-6,-4],[-12,-6,-4]],-.25)
    PO[s]=dict(puno=pu,suelta=re,abierta=ab);H=C['mano'][s]
RC=.0145 # radio de lo que se agarra: mango de espada, antorcha, lanza
def agarra(s):# dedos alrededor de un palo que cruza la palma en la dirección de la hoja; da los giros y el punto del palo
    J,T_,w,fd,tr,pal=ejes(s);k=-1 if s=='R' else 1;H_=HOJA*[k*-1,1,1];pp=nor(pal-H_*(pal@H_));fw=np.cross(pp,H_);fw=fw*np.sign(fw@fd)
    c0=(J[1,0]+J[2,0]+J[3,0]+J[4,0])/4-fw*.012+pp*(RC+.0165);GR=[.0092,.0082,.0072];R=postura(s,[[20,30,20]]*4,.9);R0=R.copy();dist=lambda x:np.linalg.norm((x-c0)-H_*((x-c0)@H_))
    for f in range(1,5):
        d=nor(J[f,1]-J[f,0]);base=R0[f*3];from_=postura(s,[[0,0,0]]*4,.9)[f*3];ax=nor(np.cross(d,pal));e=[ax]+[nor(np.cross(nor((J[f,i+1] if i<2 else T_[f])-J[f,i]),pal)) for i in(1,2)]
        def arma(x):
            q=R.copy()
            from scipy.spatial.transform import Rotation as RR
            q[f*3]=RR.from_matrix(rv(ax*x[0])@rv(from_)).as_rotvec();q[f*3+1]=e[1]*x[1];q[f*3+2]=e[2]*x[2];return q
        def co(x):
            O=cadena(arma(x),J);z=0
            for i in range(3):
                A,t=O[f*3+i];p0=A@J[f,i]+t;p1=A@(J[f,i+1] if i<2 else T_[f])+t
                for u,pe in((.3,.4),(.55,1),(.85,.6)):
                    if i==0 and u<.5:continue
                    z+=pe*((dist(p0*(1-u)+p1*u)-RC-GR[i])*1e3)**2
            return z*.05+.02*((x[1]-x[2]*1.4)**2)+sum(20*max(0,v-m)**2+20*max(0,-v)**2 for v,m in zip(x,(1.45,1.8,1.2)))
        b=min((minimize(co,x0,method='Powell',options=dict(maxiter=4000)) for x0 in([.8,1.2,.6],[1.2,.8,.5])),key=lambda r:r.fun);R=arma(b.x);print(s,'dedo',f,(b.x*57.3).round(0),round(b.fun,3))
    ta=c0+H_*.030# el pulgar cierra por el otro lado, sobre el índice y el medio
    def ob(O,J,T_):return c0+H_*.021+nor(pp*1.0+fw*.15)*(RC+.010)
    R[:3]=pulgar(s,R,ob,.012);return R,c0,H_
AG={}
for s in 'LR':
    R,c0,h=agarra(s);PO[s]['agarra']=R;AG[s]=dict(p=c0,d=h);J,T_,w,fd,tr,pal=ejes(s);print(s,'agarre desde la muñeca: adelante',((c0-w)@fd).round(4),'palma',((c0-w)@pal).round(4))
pickle.dump(dict(PO=PO,J={s:ejes(s)[0] for s in 'LR'},T={s:ejes(s)[1] for s in 'LR'},DE=DE,AG=AG),open('dedos.pkl','wb'))
def cerca(L,ce,an,yaw,pit,S=460):# primer plano: L lista de (P,N,I,C)
    Ry=np.array([[np.cos(yaw),0,np.sin(yaw)],[0,1,0],[-np.sin(yaw),0,np.cos(yaw)]]);Rx=np.array([[1,0,0],[0,np.cos(pit),-np.sin(pit)],[0,np.sin(pit),np.cos(pit)]]);R=Rx@Ry
    M=[]
    for p,n,i,c_ in L:
        k=(np.abs(p[i]-ce).max((1,2))<an);u,j=np.unique(i[k],return_inverse=True);M.append(((p[u]-ce)@R.T+[0,an/2*1.0,0],n[u]@R.T,j.reshape(-1,3),c_[u]))
    return dib(M,S=S,AL=S,gi=0,y0=0,y1=an)
def norma(P,T):
    fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P);[np.add.at(N,T[:,q],fn) for q in range(3)];return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
TT=np.array([t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])]);TT=TT[(C['ws'][TT]>.55).all(1)]
def palo(a,r=RC):
    d=a['d'];e=nor(np.cross(d,[0,1,0]));f=np.cross(d,e);A=np.arange(16)*np.pi/8;ri=np.outer(np.cos(A),e)+np.outer(np.sin(A),f);Pp=np.vstack([a['p']+ri*r-d*.12,a['p']+ri*r+d*.12]);I=np.array([t for i in range(16) for t in([i,(i+1)%16,i+16],[(i+1)%16,(i+1)%16+16,i+16])]);return Pp,np.vstack([ri,ri]),I,np.tile([.35,.25,.15],(32,1))
if __name__=='__main__':
    g=geo('s.cuerpo');q=g['Q'][:,0]>128;Iv=g['I'][q[g['I']].all(1)];A=[]
    for s in 'RL':
        w=Cn['wrist.'+s];ce=w+ (Cn['finger3-1.'+s]-w)*.9;fila=[]
        for po in('agarra','puno','suelta'):
            X=lleva(s,cadena(PO[s][po],PO and ejes(s)[0]));n_=norma(X,TT);L=[(X,n_,TT,np.tile([.86,.6,.45],(len(X),1)))]+([palo(AG[s])] if po=='agarra' else [])
            for y_ in((.5,2.2) if s=='R' else(-.5,-2.2)):fila.append(cerca(L,ce,.24,y_,.3))
        X=lleva(s,cadena(PO[s]['puno'],ejes(s)[0]));n_=norma(X,TT);L=[(g['P'],g['N'],Iv,np.tile([.5,.6,.8],(len(g['P']),1)))]
        A.append(np.hstack(fila));y_=.5 if s=='R' else -.5
        A.append(np.hstack([cerca(L,ce,.24,y_,.3),cerca(L,ce,.24,y_*4.4,.3)]+[cerca(L+[(X,n_,TT,np.tile([.86,.6,.45],(len(X),1)))],ce,.24,a,.3) for a in(y_,y_*4.4)]+[np.full((460,460,3),.86)]*2))
    guarda([np.vstack(A[::2])],'dedos.jpg')
