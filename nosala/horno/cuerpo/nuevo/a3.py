"""3.º Junta cuerpo y manos; el brazo derecho es el espejo del izquierdo (la escultura es simétrica). Luego lleva la escultura al reposo de nuestro esqueleto"""
from ajusta import *
a=np.load('aj1.npz');R,K,G,t,s=a['r'].copy(),a['K'].copy(),a['G'].copy(),a['t'],float(a['s']);b=np.load('aj2L.npz');hL=b['hu'];R[hL],K[hL],G[hL]=b['r'],b['k'],b['g']
M,A,X=matrices(R,K,G,t);SP_=np.diag([-1,1,1.]);X[J['root']]
marco=lambda u,h:(lambda u,h:np.stack([u,h,np.cross(u,h)],1))(u/np.linalg.norm(u),(lambda k:k/np.linalg.norm(k))(h-u*(h@u)/(u@u)))
cl,h,e,w=[J[x+'.R'] for x in('clavicle','upperarm01','lowerarm01','wrist')];cL,hl,el,wl=[J[x+'.L'] for x in('clavicle','upperarm01','lowerarm01','wrist')]
Xr={k:SP_@X[q] for k,q in((h,hl),(e,el),(w,wl))};Mr={i:M[i] for i in range(NB)};Xc=X[cl]
Mr[cl]=M[J['spine02']]@Ro.from_rotvec((lambda a_,b_:(lambda c,s_:c/max(s_,1e-9)*np.arctan2(s_,a_@b_/(np.linalg.norm(a_)*np.linalg.norm(b_))*1.))(np.cross(a_/np.linalg.norm(a_),b_/np.linalg.norm(b_)),np.linalg.norm(np.cross(a_/np.linalg.norm(a_),b_/np.linalg.norm(b_)))))(CC[h]-CC[cl],M[J['spine02']].T@(Xr[h]-Xc))).as_matrix()
n0=np.cross(CC[e]-CC[h],CC[w]-CC[e]);n1=np.cross(Xr[e]-Xr[h],Xr[w]-Xr[e]);
# el plano del codo del lado izquierdo, tal como quedó encajado, da el giro del brazo derecho
nL0=np.cross(CC[el]-CC[hl],CC[wl]-CC[el]);
def esp(i,j,u0,v0,uL,vL):
    # giro del hueso derecho: su eje al espejo del eje izquierdo, y su codo al espejo del codo
    F1=SP_@M[j]@SP_;return marco(F1@(SP_@uL),F1@(SP_@vL))@marco(u0,v0).T
Mr[h]=esp(h,hl,CC[e]-CC[h],n0,CC[el]-CC[hl],-(-nL0)*np.array([1,1,1.])*-1);Mr[e]=esp(e,el,CC[w]-CC[e],n0,CC[wl]-CC[el],nL0*1.)
Mr[h]=esp(h,hl,CC[e]-CC[h],n0,CC[el]-CC[hl],-1*nL0*-1*np.array([1,1,1]))
# comprobación del signo: el espejo de un producto vectorial cambia de signo
f=lambda v:-(v)
Mr[h]=marco(SP_@M[hl]@(CC[el]-CC[hl]),-SP_@M[hl]@nL0)@marco(CC[e]-CC[h],n0).T;Mr[e]=marco(SP_@M[el]@(CC[wl]-CC[el]),-SP_@M[el]@nL0)@marco(CC[w]-CC[e],n0).T
Mr[w]=SP_@M[wl]@SP_
for i in hL[1:]:
    k=NOM.index(NOM[i][:-1]+'R');Mr[k]=SP_@M[i]@SP_;K[k],G[k]=K[i],G[i]
K[w],G[w]=K[wl],G[wl];L_=np.linalg.norm;K[cl]=L_(Xr[h]-Xc)/L_(CC[h]-CC[cl]);K[h]=L_(Xr[e]-Xr[h])/L_(CC[e]-CC[h]);K[e]=L_(Xr[w]-Xr[e])/L_(CC[w]-CC[e])
for i in[cl,h,e,w]+[NOM.index(NOM[i][:-1]+'R') for i in hL[1:]]:
    p=PAD[i];R[i]=Ro.from_matrix(Mr[p].T@Mr[i]).as_rotvec()
V,M,A,X=posa(E,W,R,K,G,t);print('muñecas',X[wl].round(3),X[w].round(3));np.savez('aj3.npz',R=R,K=K,G=G,t=t,s=s)
SPs=SP*s;VN=normales(V,TE);tr=cKDTree(SPs);d,_=tr.query(V)
for n in('wrist.L','wrist.R','finger1-3.L','finger1-3.R','finger5-3.R','lowerarm01.R','upperarm01.R','upperarm01.L','head'):q=W[:,NOM.index(n)]>.6;print(n,'mm',(d[q].mean()*1000).round(1))
P2=np.r_[SPs,V];N2=np.r_[SN,VN];c2=np.r_[np.tile([230,120,90.],(len(SP),1)),np.tile([90,160,240.],(len(V),1))]
if __name__=='__main__':junta([foto(P2,N2,c2,az=q,alto=520,caja=[*(X[w]+X[NOM.index('finger3-1.R')])/2,.15]) for q in(0,90,180)]+[foto(P2,N2,c2,az=q,alto=520,caja=[*X[e],.3]) for q in(0,180)],'v3.jpg')
