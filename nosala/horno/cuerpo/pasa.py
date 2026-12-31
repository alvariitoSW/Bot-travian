"""Capturas de actores (CMU, BVH) → giros de 21 articulaciones del soldado, a 30 por segundo.
  python3 -I pasa.py lista.json salida.bin salida.json [bvh/]"""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lee import *
from concurrent.futures import ProcessPoolExecutor
IND=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../datos/indice.json')));JU=dict(zip(IND['huesos'],IND['junta']));JU['neck03']=[0,1.527,.03]
ART=['root','spine05','spine03','spine02','neck01','neck03','head']+[b+'.'+s for s in'LR' for b in('clavicle','upperarm01','lowerarm01','wrist')]+[b+'.'+s for s in'LR' for b in('upperleg01','lowerleg01','foot')]
PA=[-1,0,1,2,3,4,5,3,7,8,9,3,11,12,13,0,15,16,0,18,19];NJ=len(ART);IX={a:i for i,a in enumerate(ART)};JU.update({'root':[.018,.95,0],'spine05':[.018,.985,-.03],'spine03':[.018,1.10,-.04],'spine02':[.018,1.20,-.04],'neck01':[.018,1.455,-.02],'neck03':[.018,1.525,-.005],'head':[.018,1.585,.015],
 'clavicle.L':[.045,1.405,.01],'upperarm01.L':[.196,1.378,-.012],'lowerarm01.L':[.353,1.193,.016],'wrist.L':[.478,1.064,.204],'clavicle.R':[-.009,1.405,.01],'upperarm01.R':[-.168,1.378,-.012],'lowerarm01.R':[-.334,1.173,.014],'wrist.R':[-.479,1.064,.204],
 'upperleg01.L':[.118,.90,-.004],'lowerleg01.L':[.166,.495,.004],'foot.L':[.211,.085,-.038],'upperleg01.R':[-.082,.90,-.004],'lowerleg01.R':[-.106,.495,.004],'foot.R':[-.137,.085,-.038]})
# por dónde va el brazo que SE VE (centro de la carne en hombro, codo y muñeca): el pivote del codo está en la flexura y hacía parecer el codo 10° más doblado
VE={'L':([.228,1.36,-.018],[.362,1.190,-.010],[.481,1.064,.210]),'R':([-.200,1.36,-.018],[-.343,1.170,-.012],[-.482,1.064,.210])}
C=np.array([JU[a] for a in ART],float) # juntas medidas en la malla (tools: juntas.mjs), no las del esqueleto de fábrica
SRC100={'Neck1':'Neck'} # 100STYLE tiene un solo hueso de cuello
SRC=['Hips','LowerBack','Spine','Spine1','Neck','Neck1','Head']+[S+b for S in('Left','Right') for b in('Shoulder','Arm','ForeArm','Hand')]+[S+b for S in('Left','Right') for b in('UpLeg','Leg','Foot')]
SIG={'clavicle':('Shoulder','upperarm01','Arm'),'upperarm01':('Arm','lowerarm01','ForeArm'),'lowerarm01':('ForeArm','wrist','Hand'),'upperleg01':('UpLeg','lowerleg01','Leg'),'lowerleg01':('Leg','foot','Foot')}
# la suela de verdad de la malla: talón, bola y punta
SUELA={'L':np.array([[.205,.017,-.10],[.248,.004,.075],[.256,.008,.150]]),'R':np.array([[-.127,.014,-.10],[-.179,.004,.075],[-.193,.006,.145]])}
n1=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
def rmin(a,b):
    a=n1(np.asarray(a,float));b=n1(np.asarray(b,float));v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def ry(a):return np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
def aq(R):
    # matrices → cuaterniones (x,y,z,w)
    m=R;t=np.stack([1+m[...,0,0]-m[...,1,1]-m[...,2,2],1-m[...,0,0]+m[...,1,1]-m[...,2,2],1-m[...,0,0]-m[...,1,1]+m[...,2,2],1+m[...,0,0]+m[...,1,1]+m[...,2,2]],-1);k=t.argmax(-1)
    q=np.stack([np.stack([t[...,0],m[...,1,0]+m[...,0,1],m[...,0,2]+m[...,2,0],m[...,2,1]-m[...,1,2]],-1),np.stack([m[...,1,0]+m[...,0,1],t[...,1],m[...,2,1]+m[...,1,2],m[...,0,2]-m[...,2,0]],-1),np.stack([m[...,0,2]+m[...,2,0],m[...,2,1]+m[...,1,2],t[...,2],m[...,1,0]-m[...,0,1]],-1),np.stack([m[...,2,1]-m[...,1,2],m[...,0,2]-m[...,2,0],m[...,1,0]-m[...,0,1],t[...,3]],-1)],-2)
    return n1(np.take_along_axis(q,k[...,None,None],-2)[...,0,:])
def am(q):
    x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def conti(q):
    s=np.sign(np.sum(q[1:]*q[:-1],-1));s[s==0]=1;q=q.copy();q[1:]*=np.cumprod(s,0)[...,None];return q
def gauss(x,s):
    r=int(3*s+1);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();y=np.concatenate([np.repeat(x[:1],r,0),x,np.repeat(x[-1:],r,0)]);return sum(k[i]*y[i:i+len(x)] for i in range(2*r+1))
def savgol(x,w,p=3):
    h=w//2;A=np.vander(np.arange(-h,h+1),p+1,increasing=True);k=np.linalg.pinv(A)[0];a=x[:1]-(x[1:h+1]-x[:1])[::-1];b=x[-1:]-(x[-h-1:-1]-x[-1:])[::-1];y=np.concatenate([a,x,b]);return sum(k[i]*y[i:i+len(x)] for i in range(w))
def fk(D,raiz):
    P=np.zeros((len(D),NJ,3));P[:,0]=raiz
    for j in range(1,NJ):p=PA[j];P[:,j]=P[:,p]+D[:,p]@(C[j]-C[p])
    return P
def suela(D,P,s):
    j=IX['foot.'+s];return P[:,j,None]+np.einsum('fab,kb->fka',D[:,j],SUELA[s]-C[j])
def pierna(D,P,s,tob):
    """la rodilla dobla hacia donde doblaba en el actor; el tobillo va a su sitio"""
    u,l,f=IX['upperleg01.'+s],IX['lowerleg01.'+s],IX['foot.'+s];L1=np.linalg.norm(C[l]-C[u]);L2=np.linalg.norm(C[f]-C[l]);S=P[:,u];v=tob-S;d=np.linalg.norm(v,axis=1);d2=np.minimum(d,(L1+L2)*.998);v=v/d[:,None]
    r=P[:,l]-S;po=r-v*np.sum(r*v,1)[:,None];ad=np.einsum('fab,b->fa',D[:,0],np.array([0,0,1.]));fl=np.linalg.norm(po,axis=1,keepdims=True);w=np.clip((fl-.01)/.03,0,1);po=n1(n1(po+1e-9)*w+n1(ad-v*np.sum(ad*v,1)[:,None])*(1-w))
    a=(L1*L1-L2*L2+d2*d2)/(2*d2);h=np.sqrt(np.maximum(L1*L1-a*a,1e-9));e=S+v*a[:,None]+po*h[:,None];w_=S+v*d2[:,None]
    def gira(D_,ra,rb):
        a_=n1(ra);b_=n1(rb);V=np.cross(a_,b_);c=np.sum(a_*b_,1);K=np.zeros((len(V),3,3));K[:,0,1]=-V[:,2];K[:,0,2]=V[:,1];K[:,1,0]=V[:,2];K[:,1,2]=-V[:,0];K[:,2,0]=-V[:,1];K[:,2,1]=V[:,0];return(np.eye(3)+K+K@K/(1+c)[:,None,None])@D_
    D[:,u]=gira(D[:,u],D[:,u]@(C[l]-C[u]),e-S);D[:,l]=gira(D[:,l],D[:,l]@(C[f]-C[l]),w_-e)
def pasa(ruta,t0=0,t1=None,suelo=None,pie=None,fps=30,fino=False,recta=None):
    """fino = brazos por donde se ven y suelo medido en cada pie (los actores vienen con una rodilla torcida de calibrado); recta = extensión de la pierna que apoya (0…1, o 'actor' = la suya), subiendo la cadera"""
    b=leer(ruta);sana(b);nf=len(b['M']);paso=int(round(1/fps/b['dt']));J={n:i for i,n in enumerate(b['nom']) if n!='_fin'}
    R,P=mundo(b,np.arange(nf));R0=R[0];P0=P[0];R=R[1:];P=P[1:]
    si=[J[s] if s in J else J[SRC100[s]] for s in SRC];A=np.zeros((NJ,3,3))
    for i,a in enumerate(ART):
        k,_,s=a.partition('.');S={'L':'Left','R':'Right'}.get(s)
        if k in SIG:
            o,h,oh=SIG[k];e=C[IX[h+'.'+s]]-C[i]
            if fino and k in('upperarm01','lowerarm01'):m=0 if k[0]=='u' else 1;e=np.subtract(VE[s][m+1],VE[s][m])
            T=rmin(e,P0[J[S+oh]]-P0[J[S+o]])
        elif k=='wrist':T=rmin(C[i]-C[IX['lowerarm01.'+s]],P0[J[S+'Hand']]-P0[J[S+'ForeArm']])
        elif k=='foot':v=P0[J[S+'ToeBase']]-P0[J[S+'Foot']];m=SUELA[s][2]-SUELA[s][0];T=ry(np.arctan2(v[0],v[2])-np.arctan2(m[0],m[2]))
        else:T=np.eye(3)
        A[i]=R0[si[i]].T@T
    D=R[:,si]@A;esc=(np.linalg.norm(C[IX['lowerleg01.L']]-C[IX['upperleg01.L']])+np.linalg.norm(C[IX['foot.L']]-C[IX['lowerleg01.L']]))/(np.linalg.norm(b['off'][J['LeftLeg']])+np.linalg.norm(b['off'][J['LeftFoot']]))
    Q=gauss(conti(aq(D)),.018/b['dt']);D=am(n1(Q[::paso]));P=gauss(P,.012/b['dt'])[::paso]*esc
    a,z=int(round(t0*fps)),len(D) if t1 is None else int(round(t1*fps))+1
    tob={s:P[:,J[S+'Foot']] for s,S in(('L','Left'),('R','Right'))};cad=(P[:,J['LeftUpLeg']]+P[:,J['RightUpLeg']])/2
    # ancho de caderas del soldado
    lat=np.einsum('fab,b->fa',D[:,0],np.array([1.,0,0]))*[1,0,1];ex=(C[IX['upperleg01.L']][0]-C[IX['upperleg01.R']][0])/2-np.linalg.norm(P[0,J['LeftUpLeg']]-P[0,J['RightUpLeg']])/2
    raiz=cad-np.einsum('fab,b->fa',D[:,0],(C[IX['upperleg01.L']]+C[IX['upperleg01.R']])/2-C[0])
    # pie plano: cuando pisa entero, la suela del soldado queda tumbada
    v={s:np.linalg.norm(np.gradient(tob[s],axis=0),axis=1)*fps for s in'LR'};y0={s:np.percentile(tob[s][:,1],8) for s in'LR'};cal={}
    for s in'LR':
        j=IX['foot.'+s];q=(v[s]<.12)&(tob[s][:,1]<y0[s]+.02)
        if q.sum()>4:u=np.median(np.einsum('fab,a->fb',D[q][:,j],np.array([0,1.,0])),0);u=n1(u);G=rmin([0,1,0],u);ang=np.degrees(np.arccos(u[1]))
        else:G=np.eye(3);ang=-1
        if pie is not None:G=pie[s];
        cal[s]=(G,round(float(ang),1),int(q.sum()));D[:,j]=D[:,j]@G
    # altura: la suela apoyada toca el suelo
    for s,sg in(('L',1),('R',-1)):tob[s]=tob[s]+lat*sg*ex*.6
    baja=[]
    for s in'LR':
        j=IX['foot.'+s];S=tob[s][:,None]+np.einsum('fab,kb->fka',D[:,j],SUELA[s]-C[j]);baja.append(S[...,1].min(1))
    b_=np.minimum(*baja);g=np.percentile(b_,12) if suelo is None else suelo;gs=[g,g]
    if fino:
        # cada pie tiene su suelo: lo más bajo que está cuando no se mueve
        for i,s in enumerate('LR'):
            q=(v[s]<.25)&(baja[i]<np.percentile(baja[i],35)+.02)
            if q.sum()>8:gs[i]=float(np.median(baja[i][q]))
    for i,s in enumerate('LR'):tob[s]=tob[s]-[0,gs[i],0]
    raiz=raiz-[0,np.mean(gs),0]
    # nada se hunde
    for i,s in enumerate('LR'):tob[s][:,1]+=np.maximum(0,-(baja[i]-gs[i]))
    sube=0
    if recta:
        # la cadera sube hasta que la pierna que apoya queda casi recta, como en una persona
        X=fk(D,raiz);LP=np.linalg.norm(C[IX['lowerleg01.L']]-C[IX['upperleg01.L']])+np.linalg.norm(C[IX['foot.L']]-C[IX['lowerleg01.L']]);ap=np.stack([(v[s]<.5)&(tob[s][:,1]<np.percentile(tob[s][:,1],30)+.03) for s in'LR'],1)
        ex=lambda u:np.stack([np.linalg.norm(tob[s]-X[:,IX['upperleg01.'+s]]-[0,u,0],axis=1)/LP for s in'LR'],1)
        if ap.sum()>8:
            lo,hi=-.05,.12;meta=recta[0]
            # 'actor' = lo estiradas que las llevaba él: quien frena y se queda de pie acaba con las piernas rectas, no sentado en el aire
            if meta=='actor':meta=min(.9965,np.percentile(np.stack([np.linalg.norm(P[:,J[S+'Foot']]-P[:,J[S+'UpLeg']],axis=1)/LP for S in('Left','Right')],1)[ap],recta[1]))
            for _ in range(24):
                m=(lo+hi)/2
                if np.percentile(ex(m)[ap],recta[1])<meta:lo=m
                else:hi=m
            sube=lo;raiz=raiz+[0,sube,0]
    if fino:
        # el pie que va por el aire no roza: en arena se levanta algo más que en un suelo de laboratorio
        for i,s in enumerate('LR'):
            j=IX['foot.'+s];S=tob[s][:,None]+np.einsum('fab,kb->fka',D[:,j],SUELA[s]-C[j]);ve=np.linalg.norm(np.gradient(S,axis=0),axis=2)*fps;ap_=((ve<.42)&(S[...,1]<.05)).any(1).astype(int);ap_=np.convolve(np.pad(ap_,1,'edge'),[1,1,1],'valid')>=2;al=np.zeros(len(S));k=0
            while k<len(S):
                if ap_[k]:k+=1;continue
                e=k
                while e<len(S) and not ap_[e]:e+=1
                if e-k>=5 and k>0 and e<len(S):u=(np.arange(k,e)-k+.5)/(e-k);al[k:e]=np.maximum(0,.048*np.sin(np.pi*u)**.8-S[k:e,:2,1].min(1))
                k=e
            tob[s][:,1]+=gauss(al[:,None],1.2)[:,0]
    X=fk(D,raiz)
    for s in'LR':pierna(D,X,s,tob[s])
    X=fk(D,raiz);D,X,raiz=D[a:z],X[a:z],raiz[a:z]
    return dict(D=D,P=X,raiz=raiz,cal=cal,k=esc,g=g,gs=gs,sube=sube)
def cuece(T,fps=30,vap=.32):
    """separa el avance (un punto liso en el suelo) del cuerpo; vap = corriendo, por debajo de qué velocidad (m/s) se da por apoyado un pie que está en el suelo (andando, .32)"""
    D,raiz=T['D'],T['raiz'];F=len(D);w=min(15,F-1-(F%2==0));w-=1-w%2;w2=min(27,F-1);w2-=1-w2%2
    pos=savgol(raiz[:,[0,2]],w);fr=D[:,0,[0,2],2];ang=np.unwrap(np.arctan2(fr[:,0],fr[:,1]));ang=savgol(ang[:,None],w2)[:,0]
    dp=np.gradient(pos,axis=0)*fps;c,s=np.cos(ang),np.sin(ang);v=np.stack([dp[:,0]*c-dp[:,1]*s,dp[:,0]*s+dp[:,1]*c],1);om=np.gradient(ang)*fps
    o=raiz.copy();o[:,[0,2]]-=pos;off=np.stack([o[:,0]*c-o[:,2]*s,o[:,1],o[:,0]*s+o[:,2]*c],1)
    Y=np.array([ry(-a) for a in ang]);G=D.copy();G[:,0]=Y@D[:,0];L=G.copy()
    for j in range(1,NJ):L[:,j]=np.swapaxes(D[:,PA[j]],1,2)@D[:,j]
    q=conti(aq(L));con=[];c4=[];um=(.32+(vap-.32)*np.clip((np.linalg.norm(v,axis=1)-1.5)/1.,0,1))[:,None]
    for s in'LR':
        S=suela(D,T['P'],s);vel=np.linalg.norm(np.gradient(S,axis=0),axis=2)*fps;ok=(vel[:,:2]<um)&(S[:,:2,1]<.05);con.append(ok.any(1));c4+=[ok[:,0],ok[:,1]]
    con=np.array(con).T
    # quita apoyos y huecos de un solo cuadro
    for k in range(2):
        c_=con[:,k].astype(int);m=np.convolve(np.pad(c_,1,'edge'),[1,1,1],'valid');con[:,k]=m>=2
    c4=np.array(c4).T.astype(int)
    for k in range(4):c4[:,k]=np.convolve(np.pad(c4[:,k],1,'edge'),[1,1,1],'valid')>=2
    return dict(con4=c4,q=q,v=v,om=om,off=off,con=con,pos=pos,ang=ang)
