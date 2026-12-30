"""Esprintar → esp.bin/json (tipo e), con el molde de mov.bin.   python3 esprinta.py salida/   (capturas en ./bvh)
Los actores que esprintan cruzan la sala en un segundo: de cada uno se saca una zancada doble que cierra sobre sí misma y se repite; unas van rectas y
otras doblan. Los arranques van enteros. Brazos, tronco y cara, con la misma mano que los demás (estilo.py): iban con la barbilla en alto y los codos en jarras."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cuece import *;import cuece2 as c2
FPS=30;REP=5;CASA=60.;nz=lambda v:v*[1,0,1]
# captura, desde, hasta, ritmo, radio de la curva (m; 0 = recto)
CIC='''
143_01 .03 .75 .80 0
143_01 .03 .75 .80 11
143_01 .03 .75 .86 0
78_12 .03 .8 1.10 0
78_06 .03 .9 1.10 0
78_06 .03 .9 1.12 9
127_08 .1 1.05 1.14 0
127_08 .1 1.05 1.10 7
127_07 .1 1.1 1.18 0
'''
ENT='''
143_03 .9 1.92 .92
143_02 .03 1.75 .90
127_08 .03 1.0 1.12
78_06 .03 .85 1.08
'''
def cicla(T,rep):
    """una zancada doble que se muerde la cola: lo que no casa entre el final y el principio se reparte por toda la vuelta"""
    g=c2.rumbo(T['D']).mean();q=T['raiz'];d=q[-1]-q[0];T=c2.gira(T,-np.arctan2(d[0],d[2]),q[0]);T['raiz']=T['raiz']-nz(T['raiz'][0])
    u=np.arange(0,len(T['D'])-1+1e-6,.25);A=c2.en(T,u);P=fk(A['D'],A['raiz']-nz(A['raiz']));V=np.gradient(P,axis=0);F=len(u);mj=(9e9,0,0)
    for L in range(int(.38*FPS*4),min(F-2,int(.80*FPS*4))):
        for a in range(1,F-L-1):
            c=np.sum((P[a]-P[a+L])**2)+CASA*np.sum((V[a]-V[a+L])**2)
            if c<mj[0]:mj=(c,a,L)
    c,a,L=mj;n=int(round(L/4));X=c2.en(T,(a+np.arange(n+1)*L/n)/4);t=np.arange(n+1)/n-.5;D,R=X['D'],X['raiz'];dz=R[-1,2]-R[0,2]
    for k in range(NJ):v=log((D[0,k]@D[-1,k].T)[None])[0];D[:,k]=exp(v*t[:,None])@D[:,k]
    R=R+(R[0]-R[-1]+[0,0,dz])*t[:,None];R[:,0]-=R[:-1,0].mean();D,R=D[:-1],R[:-1]
    # la costura, lisa
    for k in range(15):q=conti(aq(np.concatenate([D[:,k]]*3)));D[:,k]=am(n1(gauss(q,.8)[n:2*n]))
    D=np.concatenate([D]*rep+[D[:1]]);R=np.concatenate([R+[0,0,dz*i] for i in range(rep)]+[R[:1]+[0,0,dz*rep]]);return dict(D=D,raiz=R),(n/FPS,dz,c**.5)
def planta(T,vs):
    """el pie que pisa a la carrera no patina: la bola se queda donde menos se movía, y lo que le falta se reparte mientras va por el aire. Devuelve cuándo pisa cada bola"""
    D,r=T['D'],T['raiz'];P=fk(D,r);F=len(D);ap=np.zeros((F,2),int);to={}
    for i,s in enumerate('LR'):
        S=suela(D,P,s);b=S[:,1];y=S[...,1].min(1);v=np.linalg.norm(np.gradient(b[:,[0,2]],axis=0),axis=1)*FPS;baja=(y<np.percentile(y,6)+.026)&(v<np.maximum(.45*vs,.3))&(vs>2.5);u=[];e=[];k=0
        while k<F:
            if not baja[k]:k+=1;continue
            a=k
            while k+1<F and baja[k+1]:k+=1
            m=a+int(np.argmin(v[a:k+1]));x,z=max(0,min(a,m-1)),min(F-1,max(k,m+1));z=min(z,x+4);ap[x:z+1,i]=1;q=np.array([b[m,0],SUELA[s][1][1],b[m,2]])
            for n in range(x,z+1):u.append(n);e.append(q-b[n]-[0,min(0,(S[n,:,1]-S[n,1,1]).min()+SUELA[s][1][1]),0])
            k=max(k,z)+1
        o=P[:,IX['foot.'+s]].copy()
        if u:e=np.array(e);o+=np.stack([np.interp(np.arange(F),u,e[:,c]) for c in range(3)],1)
        to[s]=o
    for s in'LR':f=D[:,IX['foot.'+s]].copy();pierna(D,P,s,to[s]);D[:,IX['foot.'+s]]=f
    return ap
def ladea(T,R):
    """en la curva, el cuerpo echado hacia dentro; los pies, donde estaban"""
    D,r=T['D'],T['raiz'];P=fk(D,r);to={s:P[:,IX['foot.'+s]].copy() for s in'LR'};v=(r[-1,2]-r[0,2])/((len(r)-1)/FPS);al=min(np.radians(11),.45*v*v/(9.8*abs(R)))*np.sign(R);pies=[IX['foot.'+s] for s in'LR'];f=D[:,pies].copy();D[:]=eje([0,0,1.],-al)@D;D[:,pies]=f;y=r[:,1].copy();r[:,0]+=np.sin(al)*y;r[:,1]=y*np.cos(al);X=fk(D,r)
    for s in'LR':g=D[:,IX['foot.'+s]].copy();pierna(D,X,s,to[s]);D[:,IX['foot.'+s]]=g
def hecho(l,cic):
    f,a,b,r=l[:4];T=pasa('bvh/%s.bvh'%f,fino=True,recta=RECTA['e']);T=c2.en(T,np.arange(float(a)*FPS,float(b)*FPS+1e-6,float(r)));inf=''
    if cic:T,i=cicla(T,REP);inf='zancada %.2f s, %.2f m, costura %.3f'%i
    D=T['D'];P=fk(D,T['raiz']);m=np.minimum(suela(D,P,'L')[...,1].min(1),suela(D,P,'R')[...,1].min(1));T['raiz']=T['raiz']-[0,np.percentile(m,8),0]
    T['P']=fk(D,T['raiz']);lo,hi,ca=META['e'];d,dc=endereza(D,T['P'],lo,hi if cic else 26,ca);K=cuece(T);vs=np.linalg.norm(K['v'],axis=1);b_=brazos(D,K['ang'],K['v'],'e');cabeza(D,K['ang']);ap=planta(T,vs)
    if cic and float(l[4]):R=float(l[4]);ladea(T,R);T['P']=fk(D,T['raiz']);T=curva(T,R)
    K=c2.avanza(dict(D=T['D'],raiz=T['raiz']),'r');c4=K['c4'];rap=(vs>2.5)[:,None];c4=np.where(rap,np.stack([0*ap[:,0],ap[:,0],0*ap[:,0],ap[:,1]],1),c4);K.update(n='e'+f,t='c',con4=c4);s=np.linalg.norm(K['v'],axis=1)
    print(K['n'],len(s),'v %.2f..%.2f'%(s.min(),s.max()),'tronco %+.1f cabeza %+.1f'%(np.degrees(d),np.degrees(dc)),'vaivén I %.0f×%.2f D %.0f×%.2f'%(*b_['L'],*b_['R']),'apoyos %.2f %.2f'%tuple(c4.reshape(-1,2,2).any(2).mean(0)),inf);return K
if __name__=='__main__':guarda([hecho(l,1) for l in c2.filas(CIC)]+[hecho(l,0) for l in c2.filas(ENT)],sys.argv[1],'esp')
