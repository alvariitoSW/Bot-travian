"""Movimientos de Mesh2Motion (CC0) → esqueleto del soldado, en el formato de nosala/datos/ges.json + ges.bin.
   python3 pasa_m2m.py abiertos/ salida nombre=clip[:modo[:desde:hasta]] …        (HORNO=…/nosala/horno/cuerpo)
modo:  pared   trepa en bucle: manos y pies quietos en la roca; dice cuánto sube cada vuelta
       borde   se alza a un borde: y=0 es el borde, y=−1,2 la cadera colgando
       fijas   las dos manos llevan una misma cosa (lanza, cuerda, remo): van donde las lleva el actor
       suelto  nada las ata (nadar, gestos): se respeta la postura y no el sitio exacto
Cada giro se pasa por ternas (hueso, bisagra): el codo y la rodilla doblan por donde doblaban. El giro de la muñeca se reparte en el antebrazo."""
import sys,os;sys.dont_write_bytecode=True;sys.path.insert(0,os.environ.get("HORNO",os.path.join(os.path.dirname(os.path.abspath(__file__)),"../cuerpo")))
from cuece2 import *
import base64
HU={'root':'pelvis','spine05':'spine_01','spine03':'spine_02','spine02':'spine_03','neck01':'neck_01','head':'head'}
PUNO={'L':np.array([.492,1.003,.277]),'R':np.array([-.491,1.003,.277])}  # centro del puño, medido en la malla
AR=[0,1,2,3,4,5,6];LADO={'L':'l','R':'r'};ANT=lambda s:n1(C[BRA[s][2]]-C[BRA[s][1]]);BIS=lambda s:n1(np.cross(C[BRA[s][1]]-C[BRA[s][0]],C[BRA[s][2]]-C[BRA[s][1]]))
def crudo(d,n):
    j=json.load(open(f'{d}/{n}.json'));L=np.fromfile(f'{d}/{n}.f32','<f4').reshape(j['F'],-1,7).astype(float);return j,np.concatenate([np.array(j['reposo'],float)[None],L])
def global_(j,L):
    N=len(j['huesos']);R=np.zeros((len(L),N,3,3));P=np.zeros((len(L),N,3));ok=set()
    def h(i):
        if i in ok:return
        p=j['padre'][i];l=am(n1(L[:,i,3:]));t=L[:,i,:3]
        if p<0:R[:,i],P[:,i]=l,t
        else:h(p);R[:,i]=R[:,p]@l;P[:,i]=P[:,p]+np.einsum('fab,fb->fa',R[:,p],t)
        ok.add(i)
    for i in range(N):h(i)
    return R,P
ap=lambda D,v:np.einsum('fab,b->fa',D,v);ss_=lambda x:(lambda x:x*x*(3-2*x))(np.clip(x,0,1));no=lambda v:np.linalg.norm(v,axis=-1)
def tramos(c):
    r=[];i=0
    while i<len(c):
        if c[i]:
            j=i
            while j+1<len(c) and c[j+1]:j+=1
            r.append((i,j));i=j+1
        else:i+=1
    return r
def clava(p,c,bucle=False):
    """el punto p se queda quieto mientras c; entre apoyo y apoyo la corrección se reparte"""
    F=len(p);o=p.copy();t=[];e=[];n=3 if bucle else 1;c3=np.tile(c,n)
    for i,j in tramos(c3):
        if j-i<2:continue
        k=np.arange(i,j+1);m=(p[k%F]+(k//F)[:,None]*clava.paso).mean(0)
        for q in k:t.append(q);e.append(m-(p[q%F]+(q//F)*clava.paso))
    if t:
        u=np.arange(F)+(F if bucle else 0);e=np.array(e);o=p+np.stack([np.interp(u,t,e[:,k]) for k in range(3)],1)
    return o
clava.paso=np.zeros(3)
def pasa_(d,n,modo='suelto',t0=0,t1=None,gira_=0):
    j,L=crudo(d,n);I={x:i for i,x in enumerate(j['huesos'])};R,P=global_(j,L)
    if gira_:G=ry(gira_);R=np.concatenate([R[:1],G@R[1:]]);P=np.concatenate([P[:1],P[1:]@G.T])
    R0,P0,R,P=R[0],P[0],R[1:],P[1:];a,z=int(round(t0*30)),len(R) if t1 is None else int(round(t1*30))+1;R,P=R[a:z],P[a:z];F=len(R);D=np.zeros((F,NJ,3,3))
    mi=lambda A,B:n1(P0[I[B]]-P0[I[A]])
    for k,b in HU.items():D[:,IX[k]]=R[:,I[b]]@R0[I[b]].T
    q=aq(D[:,[4,6]]);D[:,5]=am(slerp(q[:,0],q[:,1],.5))
    esc=sum(no(C[PIE['L'][i+1]]-C[PIE['L'][i]]) for i in(0,1))/(no(P0[I['calf_l']]-P0[I['thigh_l']])+no(P0[I['foot_l']]-P0[I['calf_l']]));bz=sum(no(C[BRA['L'][i+1]]-C[BRA['L'][i]]) for i in(0,1))/(no(P0[I['lowerarm_l']]-P0[I['upperarm_l']])+no(P0[I['hand_l']]-P0[I['lowerarm_l']]))
    dy=np.array([0,.004-P0[I['ball_l']][1]*esc,0]);X=P*esc+dy;pal={};bola={};tw={};bis={};fle={}
    for s,l in LADO.items():
        cl,h,c,m=IX['clavicle.'+s],*BRA[s][:3];D[:,cl]=R[:,I['clavicle_'+l]]@R0[I['clavicle_'+l]].T@rmin(C[h]-C[cl],mi('clavicle_'+l,'upperarm_'+l))
        # la bisagra del codo: la que se ve si está doblado; si está recto, la que lleva el hueso
        A=n1(P[:,I['lowerarm_'+l]]-P[:,I['upperarm_'+l]]);B=n1(P[:,I['hand_'+l]]-P[:,I['lowerarm_'+l]]);v=np.cross(A,B);k=no(v);q=k.argmax();h0=R[q,I['upperarm_'+l]].T@n1(v[q]);hw=np.einsum('fab,b->fa',R[:,I['upperarm_'+l]],h0);w=ss_((k-.12)/.25)[:,None];bis[s]=n1(n1(v+1e-9)*w+hw*(1-w));fle[s]=np.degrees(np.arctan2(k,np.sum(A*B,1)))
        D[:,h]=marco(A,bis[s])@marco(n1(C[c]-C[h]),BIS(s)).T;D[:,c]=marco(B,bis[s])@marco(ANT(s),BIS(s)).T
        f=mi('hand_'+l,'middle_01_'+l);t=mi('pinky_01_'+l,'index_01_'+l);D[:,m]=R[:,I['hand_'+l]]@R0[I['hand_'+l]].T@marco(f,t)@marco(ANT(s),BRA[s][3]).T
        # centro de lo que agarra: entre la palma y los dedos, hacia donde mira la palma
        g0=P0[I['hand_'+l]]+f*.072+n1(np.cross(t,f))*(1 if s=='R' else -1)*.028;pal[s]=X[:,I['hand_'+l]]+ap(R[:,I['hand_'+l]]@R0[I['hand_'+l]].T,g0-P0[I['hand_'+l]])*esc
        for x,y,u,v_ in((PIE[s][0],PIE[s][1],'thigh_','calf_'),(PIE[s][1],PIE[s][2],'calf_','foot_')):D[:,x]=R[:,I[u+l]]@R0[I[u+l]].T@marco(mi(u+l,v_+l),X_)@marco(n1(C[y]-C[x]),X_).T
        v=P0[I['ball_leaf_'+l]]-P0[I['foot_'+l]];mm=SUELA[s][2]-SUELA[s][0];D[:,PIE[s][2]]=R[:,I['foot_'+l]]@R0[I['foot_'+l]].T@ry(np.arctan2(v[0],v[2])-np.arctan2(mm[0],mm[2]));bola[s]=X[:,I['ball_'+l]].copy()
    me=(C[PIE['L'][0]]+C[PIE['R'][0]])/2-C[0];raiz=(X[:,I['thigh_l']]+X[:,I['thigh_r']])/2-ap(D[:,0],me);K=dict(esc=esc,F=F);c={}
    dv=lambda p:np.gradient(p,axis=0)*30;sube=0;Y=np.zeros((F,3))
    if modo=='pared':
        # en el aire vuelve; en la roca baja. El cuerpo sube lo que bajan los que aguantan
        F-=1;D,raiz,X=D[:F],raiz[:F],X[:F];pal={s:v[:F] for s,v in pal.items()};bola={s:v[:F] for s,v in bola.items()};bis={s:v[:F] for s,v in bis.items()};fle={s:v[:F] for s,v in fle.items()};T4={'mL':pal['L'],'mR':pal['R'],'pL':bola['L'],'pR':bola['R']};zp={k:np.percentile(v[:,2],85) for k,v in T4.items()};g3=lambda v:gauss(np.tile(v,(3,1)),1.2)[F:2*F]
        for k,v in T4.items():vy=(np.roll(v[:,1],-1)-np.roll(v[:,1],1))*15;x=(v[:,2]>zp[k]-.03)&(vy<.12);x=np.convolve(np.tile(x.astype(int),3),np.ones(5),'same')[F:2*F]>=3;c[k]=x
        num_=sum((-(np.roll(v[:,1],-1)-np.roll(v[:,1],1))*15)*c[k] for k,v in T4.items());den=sum(c[k].astype(float) for k in T4);ve=np.interp(np.arange(3*F),np.where(np.tile(den,3)>0)[0],np.tile(num_,3)[np.tile(den,3)>0]/np.tile(den,3)[np.tile(den,3)>0])[F:2*F];ve=g3(np.maximum(ve,0)[:,None])[:,0];ve=gauss(np.tile(ve,3)[:,None],2)[F:2*F,0];Y=np.zeros((F,3));Y[:,1]=np.concatenate([[0],np.cumsum((ve[1:]+ve[:-1])/60)]);sube=Y[-1,1]+(ve[-1]+ve[0])/60;clava.paso=np.array([0,sube,0])
        for k,v in T4.items():
            w=clava(v+Y,c[k],True);
            if k[0]=='m':pal[k[1]]=w-Y
            else:bola[k[1]]=w-Y
        clava.paso=np.zeros(3);K.update(sube=float(sube),roca=float(np.mean([zp['mL'],zp['mR']])),F=F)
    elif modo in('borde','fijas','suelto'):
        for s in'LR':
            for k,v in(('m'+s,pal),('p'+s,bola)):
                x=no(dv(gauss(v[s],1)))<(.22 if modo=='borde' else .16)
                if k[0]=='p' or modo!='borde':x&=v[s][:,1]<np.percentile(v[s][:,1],5)+.05 if modo!='borde' else True
                x=np.convolve(np.pad(x.astype(int),2,'edge'),np.ones(5),'valid')>=3
                if k[0]=='m' and modo!='borde':x[:]=False
                c[k]=x;v[s]=clava(v[s],x)
        if modo=='borde':
            alto=np.median(np.minimum(bola['L'],bola['R'])[-15:,1])-.004
            for v in(*pal.values(),*bola.values(),raiz):v-=[0,alto,0]
            K['borde']=float(np.median(pal['L'][c['mL']][:,2]) if c['mL'].any() else pal['L'][:,2].max())
    if modo=='suelto':
        # brazos más cortos que los del actor: se encoge el gesto desde el hombro, no se estira el codo
        S0=fk(D,raiz)
        for s,l in LADO.items():pal[s]=S0[:,BRA[s][0]]+(pal[s]-(X[:,I['upperarm_'+l]][:len(D)]))*bz/esc
    if modo=='fijas':
        # el asta pasa por los dos puños: la muñeca se tuerce lo que falte para que la agarre de verdad
        d=n1(pal['L']-pal['R']);d=n1(gauss(d,1));tor={}
        for s in'LR':
            c_=BRA[s][2];e_=ap(D[:,c_],BRA[s][3]);o=d*np.sign(np.sum(e_*d,1).mean());v=np.cross(e_,o);k=no(v);tor[s]=np.degrees(np.arctan2(k,np.sum(e_*o,1)));D[:,c_]=rot(n1(v+1e-12),np.radians(tor[s]))@D[:,c_]
        K['asta']={s:float(v.max()) for s,v in tor.items()}
    # el tronco se acerca lo justo para que llegue quien aguanta
    mu={s:pal[s]-ap(D[:,BRA[s][2]],PUNO[s]-C[BRA[s][2]]) for s in'LR'};tob={s:bola[s]-ap(D[:,PIE[s][2]],SUELA[s][1]-C[PIE[s][2]]) for s in'LR'};de=np.zeros((F,3));peso={'m':1. if modo in('pared','borde','fijas') else 0,'p':1.}
    G=lambda x,s_:gauss(np.tile(x,(3,1)),s_)[F:2*F] if modo=='pared' else gauss(x,s_)
    for it in range(60):
        P_=fk(D,raiz+de);em=np.zeros((F,3))
        for s in'LR':
            for M_,(a_,b_,c_),k in((mu,BRA[s][:3],'m'),(tob,PIE[s],'p')):
                v=M_[s]-P_[:,a_];r=no(v);L_=(no(C[b_]-C[a_])+no(C[c_]-C[b_]))*.985;w=1. if modo=='fijas' or k=='p' and modo=='suelto' else np.where(c[k+s],1.,.25);em+=n1(v)*(np.maximum(0,r-L_)*w*peso[k])[:,None]
        de+=em*.6;de=G(de,1.)
    raiz=raiz+de;P_=fk(D,raiz);W={s:D[:,BRA[s][2]].copy() for s in'LR'};Pf={s:D[:,PIE[s][2]].copy() for s in'LR'}
    for s in'LR':
        a_,b_,c_=BRA[s][:3];v=mu[s]-P_[:,a_];ik(D,P_[:,a_],a_,b_,c_,mu[s],np.cross(v,bis[s]))
        # el giro de la mano se lo lleva el antebrazo, como en un brazo de verdad
        q=aq(np.swapaxes(D[:,b_],1,2)@W[s]);f=ANT(s);t=2*np.arctan2(np.sum(q[:,:3]*f,1),q[:,3]);t=np.unwrap((t+np.pi)%(2*np.pi)-np.pi);t-=2*np.pi*round(np.median(t)/2/np.pi);tw[s]=np.degrees(t);D[:,b_]=D[:,b_]@rot(np.tile(f,(F,1)),t);D[:,c_]=W[s]
        a_,b_,c_=PIE[s];v=tob[s]-P_[:,a_];lat_=D[:,a_][:,:,0].copy();ik(D,P_[:,a_],a_,b_,c_,tob[s],np.cross(v,lat_));D[:,c_]=Pf[s]
    # nada bajo el suelo si anda por él
    T=dict(D=D,raiz=raiz);P_=fk(D,raiz);q={}
    for s in'LR':q['m'+s]=no(P_[:,BRA[s][2]]+ap(D[:,BRA[s][2]],PUNO[s]-C[BRA[s][2]])-pal[s])*100;q['p'+s]=no(P_[:,PIE[s][2]]+ap(D[:,PIE[s][2]],SUELA[s][1]-C[PIE[s][2]])-bola[s])*100
    K.update(err=q,apoyo=c,acerca=no(de)*100,giro=tw,modo=modo,pal=pal,bola=bola,P=P_,fle=fle,Y=Y)
    # cuánto resbala lo que debía estar quieto, y rodillas y codos
    re={}
    for s in'LR':
        for k,p in(('m'+s,P_[:,BRA[s][2]]+ap(D[:,BRA[s][2]],PUNO[s]-C[BRA[s][2]])),('p'+s,P_[:,PIE[s][2]]+ap(D[:,PIE[s][2]],SUELA[s][1]-C[PIE[s][2]]))):re[k]=max([no((p+Y)[i:j_+1]-(p+Y)[i:j_+1].mean(0)).max()*100 for i,j_ in tramos(c[k]) if j_-i>2] or [0])
        for k,(a_,b_,c_),e in(('rodilla'+s,PIE[s],None),('codo'+s,BRA[s][:3],s)):
            A=P_[:,b_]-P_[:,a_];B=P_[:,c_]-P_[:,b_];h=n1(np.cross(A,B)+1e-12);ref=n1(D[:,0][:,:,0]) if e is None else bis[s];f_=np.degrees(np.arctan2(no(np.cross(A,B)),np.sum(A*B,1)));K[k]=dict(max=float(f_.max()),min=float(f_.min()),reves=float(np.degrees(np.arccos(np.clip(np.sum(h*ref,1),-1,1)))[f_>12].max(initial=0)))
    K['resbala']=re;return T,K
def guarda(L,sal):
    ini=0;cl=[];Q=[];A=[];g={}
    for nom,T,K in L:
        F=len(T['D']);M=dict(T);c=K['apoyo'];M['c4']=np.zeros((F,4),int) if K['modo'] in('pared','borde') or K.get('agua') else np.stack([c['pL']*0,c['pL'],c['pR']*0,c['pR']],1).astype(int);M['ma']=np.zeros((F,2),int);w=K['modo']=='pared'
        if w:
            q=conti(aq(np.stack([M['D'][:,j] if PA[j]<0 else np.swapaxes(M['D'][:,PA[j]],1,2)@M['D'][:,j] for j in range(NJ)],1)));B=dict(q=q,v=np.zeros((F,2)),om=np.zeros(F),off=M['raiz'],c4=M['c4'])
        else:B=avanza(M,'G',0.)
        cl.append([nom,'G',ini,F]);Q.append(B['q'].reshape(F,-1));o=B['off'];assert abs(o).max()<2.047,(nom,o.min(0),o.max(0));A.append(np.concatenate([B['v']*4000,B['om'][:,None]*3000,o*16000,B['c4']@np.array([1,2,4,8])[:,None]],1))
        x=dict(ini=ini,n=F,golpe=K.get('golpe',0),fin=round((F-1)/30,2));ap4=(c['mL']*1+c['mR']*2+c['pL']*4+c['pR']*8).astype('u1')
        if K.get('bucle'):x['sost']=[0,round((F-1)/30,3)]
        if w:x.update(sube=round(K['sube'],3),roca=round(K['roca'],3),y=[round(float(v),3) for v in K['Y'][:,1]])
        if 'borde' in K:x['borde']=round(K['borde'],3)
        if K['modo'] in('pared','borde'):x['apoyo']=base64.b64encode(ap4.tobytes()).decode()
        g[nom]=x;ini+=F
    Q=np.round(np.concatenate(Q)*32767).astype('<i2');A=np.round(np.concatenate(A)).clip(-32768,32767).astype('<i2');open(sal+'.bin','wb').write(Q.tobytes()+A.tobytes());json.dump(dict(n=ini,fps=30,clips=cl,juntas=[[round(float(x),4) for x in c] for c in C],suela={s:SUELA[s].tolist() for s in'LR'},g=g),open(sal+'.json','w'),ensure_ascii=False,separators=(',',':'));return os.path.getsize(sal+'.bin')
def ficha(nom,K):
    e=K['err'];c=K['apoyo'];m=lambda x:f'{x.mean():.1f}/{x.max():.1f}';r=K['resbala'];return f"{nom:18}{K['F']/30:5.2f}s {K['modo']:7} manos {m(np.concatenate([e['mL'],e['mR']])):9} pies {m(np.concatenate([e['pL'],e['pR']])):9} cm · resbala m {max(r['mL'],r['mR']):.1f} p {max(r['pL'],r['pR']):.1f} · se acerca {K['acerca'].max():4.1f} · muñeca {min(v.min() for v in K['giro'].values()):4.0f}…{max(v.max() for v in K['giro'].values()):.0f}° · codo {max(K['codoL']['max'],K['codoR']['max']):.0f}° revés {max(K['codoL']['reves'],K['codoR']['reves']):.0f}° · rodilla {max(K['rodillaL']['max'],K['rodillaR']['max']):.0f}° revés {max(K['rodillaL']['reves'],K['rodillaR']['reves']):.0f}°"+(f" · sube {K['sube']:.2f} m" if 'sube' in K else '')
if __name__=='__main__':
    d,sal,*ls=sys.argv[1:];L=[]
    for l in ls:
        nom,_,x=l.partition('=');x=x.split(':');o=set(x[1:]);md=next((m for m in('pared','borde','fijas','suelto') if m in o),'suelto');tt=[float(v) for v in x[1:] if v.replace('.','',1).isdigit()];T,K=pasa_(d,x[0],md,*tt);K['bucle']='bucle' in o or md=='pared';K['agua']='agua' in o;L.append((nom,T,K));print(ficha(nom,K))
    print(guarda(L,sal),'bytes,',sum(len(T['D']) for _,T,_ in L),'cuadros')
