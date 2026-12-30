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
def arena(dur):
    """se sacude la arena de la ropa: tres pasadas con cada mano, mirándose"""
    F=int(dur*30);t=np.arange(F)/30;b=uno(['139_02','1','1.6','q']);q0=b['q'][5];L=am(np.tile(q0,(F,1,1)));D=L.copy()
    for j in range(1,NJ):D[:,j]=D[:,PA[j]]@L[:,j]
    D=ry(-np.arctan2(D[0,0,0,2],D[0,0,2,2]))@D;x=np.array([[1.,0,0]]*F);sua=lambda k,s=3:gauss(np.interp(t,*zip(*k))[:,None],s)[:,0]
    a=np.radians(sua([(0,0),(.55,15),(2.4,17),(3.0,0),(9,0)]));c=np.radians(sua([(0,0),(.5,20),(2.5,22),(3.1,0),(9,0)]))
    for j in range(1,7):D[:,j]=eje(x,a*(.45 if j==1 else .8 if j==2 else 1))@D[:,j]
    for j,k in((4,.3),(5,.65),(6,1.)):D[:,j]=eje(x,c*k)@D[:,j]
    for j in(7,11):D[:,j]=eje(x,a)@D[:,j]
    for s,o in(('L',.26),('R',0.)):
        k=[(0,(1,11,15,20)),(.42+o*.5,(16,9,66,34))]
        for i in range(3):k+=[(.72+o+i*.52,(10,16,24,16)),(.72+o+i*.52+.25,(17,9,64,34))]
        k[-1]=(k[-1][0]+.1,(8,13,30,18));k+=[(3.05,(1,11,15,20)),(9,(1,11,15,20))];p=np.stack([sua([(x,y[i]) for x,y in k],1.8) for i in range(4)],1);U,Fo=brazo(s,*p.T);u,l,m=[IX[n+'.'+s] for n in('upperarm01','lowerarm01','wrist')];D[:,u]=U;D[:,l]=U@Fo;D[:,m]=D[:,l]
    T=dict(D=D,raiz=np.tile(C[0],(F,1)));T['P']=fk(D,T['raiz']);K=cuece(T);K['v']*=0;K['om']*=0;return K
def una(l):
    f,a,z,t,*o=l;op=dict(x.split('=') for x in o)
    if f=='-':K=arena(float(z))
    elif 'vida' in op:
        g,x,y=op['vida'].split(':');T=c2.vida(acecho(f,float(a)),g,float(x),float(y),manos=False,k=.75);c4=T['c4'];T['P']=fk(T['D'],T['raiz']);D=T['D'];K=cuece(T)
        ha=lambda:np.degrees(np.arcsin(np.clip(-D[:,IX['head'],1,2],-1,1))).mean();dc=np.radians(np.clip(2-ha(),-40,40))
        for j,k in((4,.3),(5,.65),(6,1.)):D[:,j]=rot(eje_lat(D),dc*k)@D[:,j]
        brazos(D,K['ang'],K['v'],'k');T['P']=fk(D,T['raiz']);K=cuece(T);K['con4']=c4
    elif t=='Q':
        K=uno([f,a,z,'q','brazos=0','cabeza=.3'])
        if 'con' in op:g,x,y=op['con'].split(':');K=pega(K,uno([g,x,y,'q','brazos=0','cabeza=.3']))
    else:K=uno(l)
    K['n']=op.get('nom',f);K['t']=t;return K
if __name__=='__main__':
    R=[una(l.split()) for l in L3.strip().split('\n')]
    for K in R:s=np.linalg.norm(K['v'],axis=1);print(K['n'],K['t'],len(K['q']),'%.1f s'%(len(K['q'])/30),'v %.2f..%.2f giro %.0f'%(s.min(),s.max(),np.degrees(np.abs(K['om'])).max()),'cadera %.2f'%K['off'][:,1].mean())
    guarda(R,sys.argv[1],'mov2')
