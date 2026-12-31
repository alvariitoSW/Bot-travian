"""Tiras de posturas con un maniquí de palos gordos, escudo y espada, para elegir y corregir sin abrir el navegador."""
import sys,os;sys.dont_write_bytecode=True;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pasa_m2m import *
from PIL import Image,ImageDraw
SEG=[(0,1,.12),(1,2,.13),(2,3,.14),(3,4,.12),(4,6,.055),(8,9,.05),(9,10,.04),(12,13,.05),(13,14,.04),(8,12,.10),(15,16,.075),(16,17,.05),(18,19,.075),(19,20,.05),(15,18,.11)]
COL={5:(90,140,210),6:(90,140,210),7:(210,120,70),8:(210,120,70),10:(90,140,210),11:(90,140,210),12:(210,120,70),13:(210,120,70)}
CEN={'R':n1(C[14]-C[13])}
def arma(D,P):
    """puño y dirección de la hoja; centro, eje al puño y cara de fuera del escudo"""
    pr=P[14]+D[14]@(PUNO['R']-C[14]);dr=D[14]@EJ['R'];f=D[9]@ANT('L');k=D[9]@KE;c=P[9]+f*.04+k*.052;return pr,dr,c,f,k
EJ={'L':n1(np.array([-.503,.583,.637])),'R':n1(np.array([.503,.583,.637]))}
KE=n1(np.cross(EJ['L'],ANT('L')))   # dorso de la mano izquierda con el antebrazo: la cara de fuera del escudo (se comprueba el signo abajo)
def pinta(D,P,cam,W=150,H=190,alto=2.25,cen=(0,0),y0=-.12,esc=True,esp=True,c4=None,maza=False):
    """cam = rumbo desde donde se mira (0 = de frente, la cámara en +z)"""
    s=H/alto;co,si=np.cos(cam),np.sin(cam);dx=np.array([co,0,-si]);dz=np.array([si,0,co]);O=np.array([cen[0],0,cen[1]])
    pr=lambda p:np.array([W/2-0+((p-O)@dx)*s*1.0,H-(p[1]-y0)*s,(p-O)@dz*s])
    Z=np.full((H,W),-1e9);I=np.zeros((H,W,3));I[:]=(236,232,222);yy,xx=np.mgrid[0:H,0:W].astype(float)
    ys=int(H+y0*s);I[ys:]=(205,196,178)
    L=n1(np.array([.45,.75,.5]))
    def cap(a,b,r,col):
        a,b=pr(a),pr(b);r=max(1.1,r*s);x0,x1=int(max(0,min(a[0],b[0])-r)),int(min(W,max(a[0],b[0])+r+2));y0_,y1=int(max(0,min(a[1],b[1])-r)),int(min(H,max(a[1],b[1])+r+2))
        if x1<=x0 or y1<=y0_:return
        X,Y=xx[y0_:y1,x0:x1],yy[y0_:y1,x0:x1];d=b-a;l2=d[0]**2+d[1]**2+1e-6;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/l2,0,1);ex=X-a[0]-t*d[0];ey=Y-a[1]-t*d[1];q=r*r-ex*ex-ey*ey;m=q>0;h=np.sqrt(np.maximum(q,0));z=a[2]+t*d[2]+h;zz=Z[y0_:y1,x0:x1];m&=z>zz;zz[m]=z[m];n=np.stack([ex/r,-ey/r,h/r],-1);k=.35+.65*np.clip(n@L,0,1);I[y0_:y1,x0:x1][m]=(np.array(col)*k[...,None])[m]
    def disco(c,n,r,col,col2):
        c2=pr(c);nn=np.array([n@dx,n[1],n@dz]);x0,x1=int(max(0,c2[0]-r*s)),int(min(W,c2[0]+r*s+2));y0_,y1=int(max(0,c2[1]-r*s)),int(min(H,c2[1]+r*s+2))
        if x1<=x0 or y1<=y0_:return
        X,Y=xx[y0_:y1,x0:x1]-c2[0],-(yy[y0_:y1,x0:x1]-c2[1]);nz_=nn[2] if abs(nn[2])>.03 else .03;z=-(nn[0]*X+nn[1]*Y)/nz_;m=(X*X+Y*Y+z*z<(r*s)**2);zz=Z[y0_:y1,x0:x1];z=z+c2[2];m&=z>zz;zz[m]=z[m];R=np.sqrt(X*X+Y*Y+(z-c2[2])**2)/(r*s);cc=np.where((R>.88)[...,None],np.array((120,90,50)),np.array(col if nn[2]>0 else col2));I[y0_:y1,x0:x1][m]=(cc*(.55+.45*abs(nn[2])))[m]
    for i,(a,b,r) in enumerate(SEG):cap(P[a],P[b],r,COL.get(i,(168,158,146)))
    ca=P[6]+D[6]@np.array([0,.09,.03]);cap(ca,ca,.105,(190,160,90));na=ca+D[6]@np.array([0,-.01,.11]);cap(na,na,.022,(120,40,30))
    for q,sd in enumerate('LR'):
        S=P[PIE[sd][2]]+(D[PIE[sd][2]]@(SUELA[sd]-C[PIE[sd][2]]).T).T;ap_=c4 is not None and c4[q*2:q*2+2].any();cap(S[0]+[0,.03,0],S[2]+[0,.02,0],.035,(200,50,40) if ap_ else (70,64,58))
    p,d,c,f,k=arma(D,P)
    for w,j in(('L',10),('R',14)):h=P[j]+D[j]@(PUNO[w]-C[j]);cap(h,h,.048,(70,110,180) if w=='L' else (180,90,50))
    if esp:
        if maza:cap(p-d*.12,p+d*.5,.016,(90,60,35));cap(p+d*.5,p+d*.6,.06,(60,60,66))
        else:cap(p-d*.07,p+d*.05,.016,(90,60,35));cap(p+d*.05,p+d*.605,.02,(60,66,84))
    if esc:disco(c,k,.40,(170,60,45),(140,110,70))
    return I.clip(0,255).astype('u1')
def tira(T,fich,cu=None,n=10,vistas=(0,np.pi/2),W=150,H=190,alto=2.25,sigue=True,tit='',**k):
    D,r=T['D'],T['raiz'];P=fk(D,r);F=len(D);cu=np.round(np.linspace(0,F-1,n)).astype(int) if cu is None else np.array(cu,int);fil=[]
    for v in vistas:fil.append(np.concatenate([pinta(D[i],P[i],v,W,H,alto,cen=(r[i,0],r[i,2]) if sigue else (r[:,0].mean(),r[:,2].mean()),c4=T['c4'][i] if 'c4' in T else None,**k) for i in cu],1))
    im=Image.fromarray(np.concatenate(fil));d=ImageDraw.Draw(im)
    for q,i in enumerate(cu):d.text((q*W+3,2),f'{i/30:.2f}',fill=(20,20,20))
    d.text((3,H-14),tit,fill=(150,0,0))
    if fich:im.save(fich)
    return im
def hoja(L,fich):
    w=max(i.width for i in L);h=sum(i.height for i in L);o=Image.new('RGB',(w,h));y=0
    for i in L:o.paste(i,(0,y));y+=i.height
    o.save(fich,quality=88)
