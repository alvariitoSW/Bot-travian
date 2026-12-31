"""4.º Pesos de nuestro cuerpo a la escultura y escultura llevada al reposo de nuestro esqueleto"""
from ajusta import *;import sys;from scipy.sparse import coo_matrix,diags
a=np.load('aj3.npz');R,K,G,t,s=a['R'],a['K'].copy(),a['G'].copy(),a['t'],float(a['s'])
V,M,A,X=posa(E,W,R,K,G,t);VN=normales(V,TE);u,ix,inv=np.unique(SP.round(6),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();Tu=inv[ST];Tu=Tu[(Tu[:,0]!=Tu[:,1])&(Tu[:,1]!=Tu[:,2])&(Tu[:,0]!=Tu[:,2])];U=u*s;UN=normales(U,Tu);n=len(U)
# ---- pesos: los de los ocho puntos más parecidos de nuestro cuerpo (cerca y mirando igual) ----
pe=.05;tr=cKDTree(np.c_[V,VN*pe]);d,i=tr.query(np.c_[U,UN*pe],k=8);g=1/(d**2+1e-6);B2=np.einsum('vk,vkb->vb',g/g.sum(1,keepdims=1),B[i])
Ed=np.unique(np.sort(np.r_[Tu[:,[0,1]],Tu[:,[1,2]],Tu[:,[2,0]]],1),axis=0);Ad=coo_matrix((np.ones(len(Ed)*2),(np.r_[Ed[:,0],Ed[:,1]],np.r_[Ed[:,1],Ed[:,0]])),shape=(n,n)).tocsr();Me=diags(1/np.asarray(Ad.sum(1)).ravel())@Ad
fino=B2[:,[HU.index(h) for h in FN]].sum(1)
for q in range(30):
    N=Me@B2;f=np.where(fino>.2,.0 if q>7 else .5,.7)[:,None];B2=B2*(1-f)+N*f
B2/=B2.sum(1,keepdims=1)
# ---- matrices de los huesos de la malla, con el mismo reparto de giro que cuerpo.js ----
K1=K.copy();G1=np.ones(NB)
for i,h in enumerate(NOM):
    if h.startswith(('wrist','finger','head')) or h.startswith('foot'):K1[i]=1
gr=[(J['upperarm01.'+l],J['clavicle.'+l],k,HU.index(h+l)) for l in'LR' for h,k in(('upperarm01.',-.62),('upperarm02.',-.12))]+[(J['lowerarm01.'+l],J['upperarm01.'+l],k,HU.index(h+l)) for l in'LR' for h,k in(('lowerarm01.',-.82),('lowerarm02.',-.38))]+[(J['upperleg01.'+l],0,-.5,HU.index('upperleg01.'+l)) for l in'LR']
def gir(Q,e):
    q=Ro.from_matrix(Q).as_quat();an=2*np.arctan2(q[:3]@e,q[3]);return (an+np.pi)%(2*np.pi)-np.pi
Mw=M.copy()
for l in'LR':# lo que gira la mano sobre el antebrazo lo gira el antebrazo entero
    e_,w_=J['lowerarm01.'+l],J['wrist.'+l];e=EJ[e_];an=gir(M[e_].T@M[w_],e);Mw[e_]=M[e_]@Ro.from_rotvec(e*an).as_matrix();print(l,'giro de la mano sobre el antebrazo',np.degrees(an).round(),'antebrazo sobre brazo',np.degrees(gir(Mw[J['upperarm01.'+l]].T@Mw[e_],e)).round(),'brazo',np.degrees(gir(Mw[J['clavicle.'+l]].T@Mw[J['upperarm01.'+l]],EJ[J['upperarm01.'+l]])).round())
CN=CC.copy()  # los dedos de este hombre: sus nudillos, vistos desde la mano en reposo
for i,h in enumerate(NOM):
    if h.startswith('finger'):w_=J['wrist'+h[-2:]];CN[i]=CC[w_]+M[w_].T@(X[i]-X[w_])
FC=float(sys.argv[1]) if len(sys.argv)>1 else 1.  # el cuello, a su largo: la cabeza queda más alta que en el soldado viejo
n1,n3,hd=J['neck01'],J['neck03'],J['head'];K1[[n1,n3]]=1
CN[n3]=CC[n3]+FC*(CC[n1]+M[n1].T@(X[n3]-X[n1])-CC[n3]);CN[hd]=CC[hd]+FC*(CN[n3]+M[n3].T@(X[hd]-X[n3])-CC[hd]);print('cabeza más alta',(CN[hd]-CC[hd]).round(3))
Ab=np.zeros((len(HU),3,3));bb=np.zeros((len(HU),3))
for i,h in enumerate(HU):
    k=J['wrist'+h[-2:]] if h.startswith('finger') else de(h);Q=Mw[k]
    for a_,ref,kk,hh in gr:
        if hh==i:Q=Q@Ro.from_rotvec(EJ[k]*gir(Mw[ref].T@Mw[k],EJ[k])*kk).as_matrix()
    e=EJ[k];S_=np.eye(3)+(K1[k]-1)*np.outer(e,e);c0=CN[k]
    Ab[i]=Q@S_;bb[i]=X[k]-Ab[i]@c0
# los dedos en reposo quedan como están en la escultura respecto a la mano (postura abierta) y luego se llevan a la nuestra con sus giros
AA=np.einsum('vb,bij->vij',B2,Ab,optimize=True);b_=B2@bb;Z=np.linalg.solve(AA,(U-b_)[:,:,None])[:,:,0]
# ---- entrepierna: cada pernera, de su pierna. Abajo el reparto es seco; hacia la cadera se va mezclando ----
XM,YC=.02,.808;iz=[HU.index(h) for h in('upperleg01.L','upperleg02.L')];de_=[HU.index(h) for h in('upperleg01.R','upperleg02.R')]
for q in range(2):
    y=Z[:,1];k=np.clip((YC+.05-y)/.055,0,1);k=k*k*(3-2*k);an=.0002+.09*(1-k);la=np.clip((Z[:,0]-XM)/an*.5+.5,0,1);la=la*la*(3-2*la)
    for r in range(2):
        l_,d_=B2[:,iz[r]].copy(),B2[:,de_[r]].copy();m_=l_+d_;fr=np.where(m_>1e-6,l_/np.maximum(m_,1e-6),.5);fr=fr*(1-k)+la*k;B2[:,iz[r]]=m_*fr;B2[:,de_[r]]=m_*(1-fr)
    # el fondo del pantalón es de la cadera: ahí se juntan las dos perneras y no se estira entre las piernas
    su=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));pv=(1-su((YC-y)/.05))*(1-su(np.abs(Z[:,0]-XM)/.05))*(1-su((y-YC-.05)/.1))*.8;cd=HU.index('spine05');pi_=iz+de_;m_=B2[:,pi_].sum(1);ya=1-m_;qb=(1-su(np.abs(Z[:,0]-XM)/.07))*su((YC-y)/.075);p_=np.maximum(pv,ya*(1-qb));de2=su((Z[:,2]-.04)/.06)*(1-su(np.abs(Z[:,0]-XM)/.09))*(1-su((y-.84)/.12))*su((y-.70)/.1);p_=np.minimum(p_,1-.5*de2);l2=np.clip((Z[:,0]-XM)/.05*.5+.5,0,1);falta=(m_<.02)&(p_<.98);B2[np.ix_(falta,[iz[0]])]+=(.02*l2[falta])[:,None];B2[np.ix_(falta,[de_[0]])]+=(.02*(1-l2[falta]))[:,None];B2/=B2.sum(1,keepdims=1);m_=B2[:,pi_].sum(1);ya=1-m_;es=np.where(m_>1e-6,(1-p_)/np.maximum(m_,1e-6),1)[:,None];B2[:,pi_]*=es;nl=np.setdiff1d(np.arange(B2.shape[1]),pi_);B2[:,nl]*=np.where(ya>1e-6,np.minimum(p_,ya)/np.maximum(ya,1e-6),1)[:,None];B2[:,cd]+=np.maximum(p_-ya,0)
    AA=np.einsum('vb,bij->vij',B2,Ab,optimize=True);b_=B2@bb;Z=np.linalg.solve(AA,(U-b_)[:,:,None])[:,:,0]
print('reposo',Z.min(0).round(3),Z.max(0).round(3),'nuestro',E.min(0).round(3),E.max(0).round(3));np.savez('rep.npz',Z=Z,B=B2,Tu=Tu,ix=ix,inv=inv,CN=CN,U=U)
z=np.load('esc.npz');col=z['col'][ix];ZN=normales(Z,Tu)
HM=(CC[J['wrist.L']]+CN[NOM.index('finger3-1.L')])/2
junta([foto(Z,ZN,col,az=q,alto=500,caja=[*HM,.14]) for q in(-60,30,120,210)],'v4m.jpg')
junta([foto(U,UN,col,alto=800)]+[foto(Z,ZN,col,az=q,alto=800) for q in(0,90,180)]+[foto(E,EN,az=0,alto=800),foto(E,EN,az=90,alto=800)],'v4.jpg')
# ---- nudillos centrados en su dedo ----
for h_ in FN:
    k=NOM.index(h_);f_,p_=h_[6],int(h_[8]);
    if p_==1:continue
    w3=B2[:,[HU.index(f'finger{f_}-{q}{h_[-2:]}') for q in(1,2,3)]].sum(1);a_=k-1;d=CN[k+1]-CN[k-1] if p_==2 else CN[k]-CN[k-1];d/=np.linalg.norm(d);c=(w3>.6)&(np.abs((Z-CN[k])@d)<.004)&(np.linalg.norm(Z-CN[k],axis=1)<.025)
    if c.sum()>8:
        P_=Z[c]-CN[k];P_=P_-np.outer(P_@d,d);m_=(P_.max(0)+P_.min(0))/2;CN[k]+=m_-d*(m_@d);print(h_,'corrido mm',(np.linalg.norm(m_)*1000).round(1),end=' · ')
print();z=np.load('esc.npz');Zs=Z[inv].astype(np.float32);B_=B2[inv];Nz=normales(Z,Tu)[inv];uv=z['uv'].astype(np.float32);T_=z['T'].astype(int)
# ---- las perneras vienen pegadas: se cortan por el medio hasta la entrepierna y se tapa cada una por dentro ----
from collections import defaultdict
P3=Z[Tu];cr=(P3[:,:,0].min(1)<XM)&(P3[:,:,0].max(1)>=XM)&(P3[:,:,1].mean(1)<YC)&(P3[:,:,1].mean(1)>.66);T3=inv[T_];x3=Z[T3];cr=(x3[:,:,0].min(1)<XM)&(x3[:,:,0].max(1)>=XM)&(x3[:,:,1].mean(1)<YC)&(x3[:,:,1].mean(1)>.66)
def aristas(t):return {(int(a),int(b)) for x in t for a,b in((x[0],x[1]),(x[1],x[2]),(x[2],x[0]))}
def lazos(t):
    e=aristas(t);sig=defaultdict(list)
    for a,b in e:
        if (b,a) not in e:sig[b].append(a)   # el borde, al revés: así la tapa mira hacia fuera
    o=[]
    while sig:
        a=next(iter(sig));l=[a]
        while True:
            q=sig[l[-1]];b=q.pop()
            if not q:del sig[l[-1]]
            if b==a:break
            l.append(b)
            if b not in sig:break
        o.append(l)
    return o
antes={tuple(sorted(l)) for l in lazos(T3[(T3[:,0]!=T3[:,1])&(T3[:,1]!=T3[:,2])&(T3[:,0]!=T3[:,2])])};bu=T3[~cr];bu=bu[(bu[:,0]!=bu[:,1])&(bu[:,1]!=bu[:,2])&(bu[:,0]!=bu[:,2])]
L_=[l for l in lazos(bu) if tuple(sorted(l)) not in antes];print('cortados',cr.sum(),'lazos',[(len(l),Z[l].min(0).round(3).tolist(),Z[l].max(0).round(3).tolist()) for l in L_])
np.savez('corte.npz',L=np.array(L_,dtype=object),T3=T3,cr=cr)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'a4b.py')).read())
