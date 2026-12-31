# tapa de cada pernera (orejas sobre el plano z,y) y puente de arriba, con puntos propios y el color de un punto de la tela
l=max(L_,key=len);g=[Z[v,0]>=XM for v in l];n_=len(l);cam=[i for i in range(n_) if g[i]!=g[i-1]];print('cambios de lado',len(cam))
if len(cam)>2:# los picos sueltos se quedan con el lado de sus vecinos
    for q in range(12):g=[sum(g[(i+d) % n_] for d in range(-4,5))>4 for i in range(n_)]
    cam=[i for i in range(n_) if g[i]!=g[i-1]];print('alisado',len(cam))
assert len(cam)==2;run=lambda a,b:[l[i%n_] for i in range(a,b if b>a else b+n_)];A_,B__=run(cam[0],cam[1]),run(cam[1],cam[0])
Z[A_,0]=XM+(.0015 if Z[A_,0].mean()>=XM else -.0015);Z[B__,0]=XM+(.0015 if Z[B__,0].mean()>=XM else -.0015);Zs=Z[inv].astype(np.float32);
def orejas(v):
    p=Z[v][:,[2,1]];ar=sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)))/2;s=np.sign(ar);ix_=list(range(len(v)));o=[];cz=lambda a,b,c:s*((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))
    while len(ix_)>3:
        me=None
        for i in range(len(ix_)):
            a,b,c=ix_[i-1],ix_[i],ix_[(i+1)%len(ix_)];x=cz(p[a],p[b],p[c])
            if x<=1e-12:continue
            if any(cz(p[a],p[b],p[q])>1e-12 and cz(p[b],p[c],p[q])>1e-12 and cz(p[c],p[a],p[q])>1e-12 for q in ix_ if q not in(a,b,c)):continue
            la=np.linalg.norm(p[a]-p[c])
            if me is None or la<me[0]:me=(la,i)
        if me is None:me=(0,min(range(len(ix_)),key=lambda i:abs(cz(p[ix_[i-1]],p[ix_[i]],p[ix_[(i+1)%len(ix_)]]))));o.append(None)
        i=me[1];o.append((ix_[i-1],ix_[i],ix_[(i+1)%len(ix_)]));ix_.pop(i)
    o.append(tuple(ix_));print('tapa',len(v),'puntos, atascos',o.count(None));return [t for t in o if t]
nu_p,nu_t=[],[];base=len(Zs);repr_=np.zeros(len(Z),int);repr_[inv]=np.arange(len(inv))
ca=z['col'].mean(1);os_=[v for v in l if .74<Z[v,1]<.8];tela=repr_[min(os_,key=lambda v:ca[repr_[v]])];Nn=[]
# un trozo de tela de la hoja, limpio y lo más ancho posible, para que la tapa tenga su trama
tl=(Zs[:,1]>.76)&(Zs[:,1]<.9)&((z['col'].max(1)-z['col'].min(1))<(.12 if z['col'].max()<=1.01 else 30));ar=cKDTree(uv);ot=cKDTree(uv[~tl]);cn=np.flatnonzero(tl)[::7];dd,_=ot.query(uv[cn]);dd=np.minimum(dd,np.minimum(uv[cn],1-uv[cn]).min(1));_,k9=ar.query(uv[cn],k=200);lejos=np.linalg.norm(uv[k9[:,-1]]-uv[cn],axis=1);dd=np.where(lejos<.05,dd,0);tela=cn[dd.argmax()];uvt=uv[tela];rt=min(dd.max()*.6,.06);print('tela',uvt.round(3),'radio',rt.round(4))
for v in(A_,B__):
    sg=-1. if Z[v,0].mean()>=XM else 1.;b0=base+len(nu_p);nu_p+=v;Nn+=[[sg,-.0,0]]*len(v)
    for t in orejas(v):
        q=np.cross(Z[v[t[1]]]-Z[v[t[0]]],Z[v[t[2]]]-Z[v[t[0]]]);nu_t.append([b0+i for i in(t if q[0]*sg>0 else t[::-1])])
b0=base+len(nu_p);pu=[A_[0],A_[-1],B__[0],B__[-1]];nu_p+=pu;Nn+=[[0,-1.,0]]*4
for t in((0,1,2),(0,2,3)):
    q=np.cross(Z[pu[t[1]]]-Z[pu[t[0]]],Z[pu[t[2]]]-Z[pu[t[0]]]);nu_t.append([b0+i for i in(t if q[1]<0 else t[::-1])])
nu_p=np.array(nu_p);Zs=np.r_[Zs,Z[nu_p].astype(np.float32)];B_=np.r_[B_,B2[nu_p]];uv=np.r_[uv,np.clip(uvt+(Z[nu_p][:,[2,1]]-Z[nu_p][:,[2,1]].mean(0))*rt/.13,0,1)];Nz=np.r_[Nz,np.array(Nn)];T_=T_[~cr];np.array(nu_t).astype(np.uint32).tofile('m_tapa.bin')
Zs.tofile('m_p.bin');T_.astype(np.uint32).tofile('m_t.bin');uv.astype(np.float32).tofile('m_uv.bin');Nz.astype(np.float32).tofile('m_n.bin');np.savez('fin.npz',Z=Zs,B=B_.astype(np.float32),CN=CN,uv=uv,N=Nz)
