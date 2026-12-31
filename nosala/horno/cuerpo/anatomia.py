"""Huesos y músculos de verdad, puestos en el cuerpo del soldado → lab/datos/anatomia.bin y .json
De BodyParts3D, © The Database Center for Life Science, CC BY 4.0 (dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html, puesta al día el 27/02/2025, leída el 31/12/2026).
Uso, en la carpeta de trabajo de horno/ropa (cuerpo.pkl, cab.npz):   python3 anatomia.py <datos> <atlas: public/models de ashemag/human-atlas> <carpeta v3: STL de BodyParts3D 3.0 y ref/> <salida sin extensión>
 1 mide las articulaciones del atlas · 2 lleva cada hueso a las del soldado · 3 cada músculo sigue a los huesos que toca · 4 lo mete debajo de la piel · 5 aligera y guarda"""
import sys,json,glob,os,re,struct,numpy as np,trimesh,fast_simplification as fs,pickle
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components
from scipy.interpolate import RBFInterpolator,PchipInterpolator
from scipy.ndimage import gaussian_filter1d
import scipy.sparse as sp
D,AT,V3,SAL=sys.argv[1]+'/',sys.argv[2]+'/',sys.argv[3]+'/',sys.argv[4]
hu=json.load(open(D+'indice.json'))['huesos'];mv=json.load(open(D+'mov.json'));mj=np.array(mv['juntas']);SU=mv['suela'];pi=json.load(open(D+'piel.json'));HU=pi['huesos'];NB=68;h=lambda n:{'toe.L':66,'toe.R':67}.get(n) if n.startswith('toe') else HU.index(n)
nor=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---------- el atlas ----------
A=json.load(open(AT+'atlas.json'));BU=[open(AT+os.path.basename(c['url']),'rb').read() for c in A['chunks']]
def abre(p):
    b=BU[p['chunk']];v=np.frombuffer(b,np.float32,p['vertexCount']*3,p['positions']).reshape(-1,3).astype(float);f=np.frombuffer(b,np.uint32,p['indexCount'],p['indices']).reshape(-1,3);return une(v,f)
def une(v,f):
    m=trimesh.Trimesh(v,f,process=False);m.merge_vertices(merge_tex=True,merge_norm=True,digits_vertex=5);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices();return np.array(m.vertices),np.array(m.faces)
PT={}
for p in A['parts']:PT.setdefault(p['name'].lower().replace(' muscle',''),[]).append(p)
def G(n):
    L=[abre(p) for p in PT[n.lower()]];o=0;V=[];F=[]
    for v,f in L:V.append(v);F.append(f+o);o+=len(v)
    return np.vstack(V),np.vstack(F)
# lo que al atlas le falta (dorsal ancho, recto del abdomen, oblicuo interno, cuadrado lumbar, masetero, temporal) viene de la versión 3, llevado por los huesos que comparten
_a,_b=[],[]
for f in sorted(glob.glob(V3+'../ref/*.stl')):
    k=os.path.basename(f)[:-4]
    if k in PT and k!='right hip bone':
        q=trimesh.load(f).bounds;c=np.array(PT[k][0]['bounds']);a=np.array([[q[0][0],q[0][2],-q[1][1]],[q[1][0],q[1][2],-q[0][1]]])/1000
        for m in([0,0,0],[1,1,1],[0,1,1],[1,0,0]):_a.append([a[m[i]][i] for i in range(3)]);_b.append([c[m[i]][i] for i in range(3)])
RB=RBFInterpolator(np.array(_a),np.array(_b)-np.array(_a),kernel='thin_plate_spline',smoothing=2e-3)
def G3(i):
    m=trimesh.load(V3+f'FMA{i}.stl');v,f=np.array(m.vertices),np.array(m.faces)
    if len(f)>9000:v,f=fs.simplify(v.astype(np.float32),f,target_count=9000)
    v=np.stack([v[:,0],v[:,2],-v[:,1]],1)/1000;return une(v+RB(v),f)
V4=lambda n:G(n)[0]
# ---------- la piel de estudio, para meterlo todo debajo ----------
C_=pickle.load(open('cuerpo.pkl','rb'));SK,SW=C_['P'],C_['WS'];SF=np.array([t for f in C_['F'] for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])]);fn=np.cross(SK[SF[:,1]]-SK[SF[:,0]],SK[SF[:,2]]-SK[SF[:,0]]);SN=np.zeros_like(SK);[np.add.at(SN,SF[:,q],fn) for q in range(3)];SN=nor(SN)
brz=SW[:,[i for i,n in enumerate(hu) if re.match('upperarm|lowerarm|wrist',n)]].sum(1);prn=SW[:,[i for i,n in enumerate(hu) if re.match('upperleg|lowerleg|foot',n)]].sum(1)
# ---------- 1 · articulaciones del atlas, lado izquierdo ----------
def esfera(P):a=np.c_[2*P,np.ones(len(P))];x=np.linalg.lstsq(a,(P**2).sum(1),rcond=None)[0];return x[:3]
fe,hm,ti,ul,ra=[V4('left '+n) for n in('femur','humerus','tibia','ulna','radius')]
q=fe[(fe[:,1]>fe[:,1].max()-.045)&(fe[:,0]<fe[:,0].min()+.036)];HJ=esfera(q);q=fe[fe[:,1]<fe[:,1].min()+.03];KJ=np.array([(q[:,0].min()+q[:,0].max())/2,fe[:,1].min()+.022,(q[:,2].min()+q[:,2].max())/2]);AJ=V4('left talus').mean(0)+[0,.008,0]
q=hm[(hm[:,1]>hm[:,1].max()-.04)&(hm[:,0]<hm[:,0].min()+.03)];SJ=esfera(q);q=hm[hm[:,1]<hm[:,1].min()+.025];EJ=np.array([(q[:,0].min()+q[:,0].max())/2,hm[:,1].min()+.014,q[:,2].mean()]);WJ=V4('left lunate').mean(0)+[0,.004,0]
print('atlas: cadera',HJ.round(3),'rodilla',KJ.round(3),'tobillo',AJ.round(3),'hombro',SJ.round(3),'codo',EJ.round(3),'muñeca',WJ.round(3))
DED=['thumb','index finger','middle finger','ring finger','little finger'];FAL=[]
def cabos(P,cerca):# los dos extremos de un hueso largo: el que está cerca del anterior y el otro
    c=P.mean(0);u=np.linalg.svd(P-c,full_matrices=False)[2][0];t=(P-c)@u;a,b=P[t<np.quantile(t,.06)].mean(0),P[t>np.quantile(t,.94)].mean(0);return(a,b) if np.linalg.norm(a-cerca)<np.linalg.norm(b-cerca) else(b,a)
for d in range(5):
    ce=WJ;L=[]
    for k in(['proximal','distal'] if d==0 else['proximal','middle','distal']):a,b=cabos(V4(f'{k} phalanx of left {DED[d]}'),ce);L.append((a,b));ce=b
    if d==0:a,b=cabos(V4('left first metacarpal bone'),WJ);L=[(a,b)]+L
    FAL.append(L)
MCP=[FAL[d][0][0] for d in range(5)]
CS,CA=cabos(V4('left clavicle'),np.array([0,1.4,0]))
# ---------- 2 · mapas: de cada hueso del atlas al soldado ----------
def base(u,k):u=nor(u);k=nor(k-u*(u@k));return np.stack([u,k,np.cross(u,k)],1)
def tramo(a,b,p,q,ks,kd,g=1.):B0,B1=base(b-a,ks),base(q-p,kd);M=B1@np.diag([np.linalg.norm(q-p)/np.linalg.norm(b-a),g,g])@B0.T;return lambda v:(v-a)@M.T+p
def mapa_eje():# el tronco y la cabeza: alturas por puntos fijos, y a cada altura, el ancho y el fondo de la piel
    e4=np.mean([V4(k).mean(0) for k in PT if re.fullmatch('(left|right) (lens|cornea|eyeball|sclera)',k)] or [[0,1.595,.04]],0);es=np.load('cab.npz');ey=(es['l'][:3]+es['r'][:3])/2;cab=SW[:,hu.index('head')]>.6
    ya=[.60,HJ[1],SJ[1],e4[1],G('skin')[0][:,1].max()];yb=[.60+(mj[15][1]-HJ[1]),mj[15][1],mj[8][1],ey[1],SK[:,1].max()];fy=PchipInterpolator(ya,yb,extrapolate=True);print('alturas',np.round(ya,3),np.round(yb,3))
    H=[]
    for k in PT:
        if re.search('oblique$|rib$|gluteus|iliocostalis|longissimus|hip bone|parietal|occipital|frontal|mandible|temporal b|zygomatic|costal cart|sternocleido|splenius|vertebra$|semispinalis|sternum|nasal b',k):H.append(V4(k))
    for i in(13359,13377,13378,13358):H.append(G3(i)[0])
    H=np.vstack(H);T=SK[(brz<.3)&(prn<.75)];Y=np.linspace(.80,1.66,87);R=[];yh=fy(H[:,1])
    for y in Y:
        a,b=H[abs(yh-y)<.012],T[abs(T[:,1]-y)<.012];lo=lambda v:np.array([np.quantile(v,.01),np.quantile(v,.99)]);ax,az,bx,bz=lo(a[:,0]),lo(a[:,2]),lo(b[:,0]),lo(b[:,2]);m=.007 if y<1.45 else .005
        kx,kz=((bx[1]-bx[0])/2-m)/((ax[1]-ax[0])/2),((bz[1]-bz[0])/2-m)/((az[1]-az[0])/2);R.append([kx,bx.mean()-kx*ax.mean(),kz,bz.mean()-kz*az.mean()])
    R=np.array(R);ok=(Y<1.27)|(Y>1.505);R=np.stack([np.interp(Y,Y[ok],R[ok,c]) for c in range(4)],1);R[:,0]=np.clip(R[:,0],.8,1.25);R[:,2]=np.clip(R[:,2],.75,1.3);R=gaussian_filter1d(R,4,axis=0,mode='nearest');print('ancho y fondo',R[::12].round(2).tolist())
    def f(v):y=fy(v[:,1]);r=np.stack([np.interp(y,Y,R[:,c]) for c in range(4)],1);return np.stack([v[:,0]*r[:,0]+r[:,1],y,v[:,2]*r[:,2]+r[:,3]],1)
    return f
EJE=mapa_eje();MA={'eje':EJE}
for l,s,I in(('L',1,(8,9,10,15,16,17)),('R',-1,(12,13,14,18,19,20))):
    m=np.array([s,1,1]);es=lambda v,m=m:v*m;sj,ej,wj,hj,kj,aj=[mj[i] for i in I];J=np.array(pi['manos'][l]['j']);pu=lambda f,m=m:(lambda v:f(v*m))# los del lado derecho entran en espejo: todo se mide con la izquierda
    E1=lambda v,m=m:EJE(v*m)
    dh=nor(np.cross(ej-sj,wj-ej));hs=np.array([-1,0,0.]);dh=dh if s>0 else -dh;R_=np.diag(m)
    # con el espejo, los ejes de giro cambian de signo: se trabaja en el lado izquierdo y se devuelve
    P=lambda v:v*m;SJd,EJd,WJd,HJd,KJd,AJd,Jd=map(P,(sj,ej,wj,hj,kj,aj,J));dh=nor(np.cross(EJd-SJd,WJd-EJd));vu=lambda f,m=m:(lambda v:f(v)*m)
    MA['hum.'+l]=vu(tramo(SJ,EJ,SJd,EJd,hs,dh,1.04));uln=tramo(EJ,WJ,EJd,WJd,hs,dh,1.04);MA['uln.'+l]=vu(uln)
    ac=nor(MCP[1]-MCP[4]);ad=nor(Jd[3]-Jd[12]);H_=tramo(WJ,MCP[2],WJd,Jd[6],ac,ad,.97);MA['man.'+l]=vu(H_)
    u=nor(WJd-EJd);x0=uln(np.array([EJ+ac*.1]))[0]-EJd;x0=nor(x0-u*(u@x0));x1=nor(ad-u*(u@ad));tw=np.arctan2(np.cross(x0,x1)@u,x0@x1);print(l,'pronación en reposo',np.degrees(tw).round(0))
    cr=uln(np.array([ra[ra[:,1]>ra[:,1].max()-.012].mean(0)]))[0];cu=uln(np.array([ul[ul[:,1]<ul[:,1].min()+.012].mean(0)]))[0];ej_=nor(cu-cr)
    def rad(v,uln=uln,cr=cr,e=ej_,tw=tw):x=uln(v)-cr;c,s_=np.cos(tw),np.sin(tw);return x*c+np.cross(e,x)*s_+np.outer(x@e,e)*(1-c)+cr
    MA['rad.'+l]=vu(rad)
    for d in range(5):
        pal=np.cross(FAL[2][0][1]-FAL[2][0][0],ac);pad=np.cross(Jd[7]-Jd[6],ad)
        for k in range(3):a,b=FAL[d][k];p=Jd[d*3+k];q=Jd[d*3+k+1] if k<2 else p+nor(p-Jd[d*3+1])*np.linalg.norm(b-a);MA[f'f{d}{k}.{l}']=vu(tramo(a,b,p,q,ac if d else nor(np.cross(b-a,pal)),ad if d else nor(np.cross(q-p,pad)),.95))
    ta,bo,pt=[P(np.array(v)) for v in SU[l]];rf=nor((pt-ta)*[1,0,1]);la=np.cross([0,1,0],rf);mu=nor(np.array([1,0,0])*.5+la*.5);X=np.array([1.,0,0]);MA['fem.'+l]=vu(tramo(HJ,KJ,HJd,KJd,X,mu,1.04));MA['tib.'+l]=vu(tramo(KJ,AJ,KJd,AJd,X,la,1.02))
    ca=V4('left calcaneus');tk=V4('distal phalanx of left big toe');zb,zp=ca[:,2].min(),tk[:,2].max();bp=np.array([bo[0]*1,0,0]);piel=SK*m;pz=piel[(piel[:,1]<.03)&(piel[:,0]>0)];t=(pz-ta)@rf;k=(t.max()-t.min()-.012)/(zp-zb);o0=ta+rf*(t.min()+.006);w=(pz-ta)@la;cw=(w.max()+w.min())/2;af=np.vstack([V4('left calcaneus'),V4('left first metatarsal bone'),V4('left fifth metatarsal bone')]);xc=(af[:,0].min()+af[:,0].max())/2;kw=(w.max()-w.min()-.016)/(af[:,0].max()-af[:,0].min());ky=(AJd[1]-.006)/(AJ[1]-ca[:,1].min())
    MA['pie.'+l]=vu(lambda v,o0=o0,rf=rf,la=la,cw=cw,k=k,kw=kw,ky=ky,xc=xc,zb=zb,y0=ca[:,1].min(),ta=ta:np.array([o0[0],.006,o0[2]])+np.outer((v[:,2]-zb)*k,rf)+np.outer((v[:,0]-xc)*kw+cw,la)+np.outer((v[:,1]-y0)*ky,[0,1,0]))
    e_=lambda v,m=m:EJE(v*m)*m;ds=SJd-e_(SJ[None])[0];sc=V4('left scapula');x0_,x1_=sc[:,0].min(),SJ[0];MA['esc.'+l]=vu(lambda v,e_=e_,ds=ds:e_(v)+ds*(.25+.75*ss(x0_,x1_,v[:,0]))[:,None]);print(l,'hombro del tronco al soldado, cm',(ds*100).round(1))
    c0=e_(CS[None])[0];c1=MA['esc.'+l](CA[None])[0]*m;MA['cla.'+l]=vu(tramo(CS,CA,c0,c1,np.array([0,1.,0]),np.array([0,1.,0]),1.))
# el lado derecho recibe piezas izquierdas; el tronco, con su signo
for l in 'LR':MA['rot.'+l]=lambda v,l=l:(MA['fem.'+l](v)+MA['tib.'+l](v))/2
def mapa(b,v,s):return EJE(v*[s,1,1]) if b=='eje' else MA[b](v)
# ---------- las piezas ----------
PZ=[]# nombre, V, F, grupo de hueso o reglas, lado, tipo
NOH={'L':'Left','R':'Right'}
def hueso(n,b,l='',izq=None):PZ.append(['h',n,*(G(izq or n)),b,l])
for k in list(PT):
    if PT[k][0]['system'] in('skeletal',) and not re.search('left|right|cricoid|hyoid|thyroid|gingiva',k):hueso(k,'eje')
for k in list(PT):
    if PT[k][0]['system']!='skeletal' or 'left' not in k or re.search('aryten|cornic|cuneiform cart|fibularis|tibialis|subscap|levator|iliotib|alar|gingiva',k):continue
    b='eje'
    if re.search('scapula',k):b='esc'
    elif 'clavicle' in k:b='cla'
    elif 'humerus' in k:b='hum'
    elif 'ulna' in k:b='uln'
    elif 'radius' in k:b='rad'
    elif 'femur' in k:b='fem'
    elif 'patella' in k:b='rot'
    elif re.search('tibia|fibula',k):b='tib'
    elif 'phalanx' in k and 'toe' in k:b='ded'
    elif 'phalanx' in k:d=[i for i,x in enumerate(DED) if x in k][0];b=f"f{d}{(['x','proximal','distal'] if d==0 else['proximal','middle','distal']).index(k.split()[0])}"
    elif k=='left first metacarpal bone':b='f00'
    elif re.search('metacarpal|capitate|hamate|lunate|pisiform|scaphoid|trapez|triquetral',k):b='man'
    elif re.search('calcaneus|cuboid|cuneiform bone|metatarsal|navicular|sesamoid|talus|foot',k):b='pie'
    for l in 'LR':hueso(k,b,l)
# músculos: qué huesos puede seguir cada uno
MU=[('pectoralis major','eje cla hum'),('pectoralis minor|serratus anterior|rhomboid|levator scap','eje esc'),('trapezius','eje esc cla'),('deltoid','esc cla hum'),('supraspin|infraspin|teres m|subscap|coracobr','esc hum'),('biceps brachii','esc hum rad'),('long head.*triceps','esc hum uln'),('head.*triceps|anconeus|left brachialis','hum uln'),('brachioradialis','hum rad'),
 ('pronator|supinator','hum uln rad'),('extensor carpi|flexor carpi|palmaris longus','hum uln rad man'),('extensor digitorum$|digitorum superf|digitorum prof|extensor indicis|extensor digiti minimi$','hum uln rad man f10 f11 f12 f20 f21 f22 f30 f31 f32 f40 f41 f42'),('pollicis longus|extensor pollicis brevis','uln rad man f00 f01 f02'),('abductor pollicis brevis|flexor pollicis brevis|opponens pollicis|adductor pollicis','man f00 f01'),('minimi.*hand','man f40'),('interossei of left hand|lumbricals of left hand','man f10 f20 f30 f40'),
 ('gluteus|piriformis|quadratus femoris|adductor (br|lo|ma|mi)|pectineus|obturator|gemellus|iliacus|psoas|tensor fasciae','eje fem'),('rectus femoris|sartorius|gracilis|semiten|semimem|long head.*femoris|iliotibial','eje fem tib'),('vastus|short head.*femoris|popliteus','fem tib'),('gastroc|plantaris','fem tib pie'),('soleus|calcaneal tendon|left tibialis|fibularis','tib pie'),('extensor digitorum longus|flexor digitorum longus|hallucis longus','tib pie ded'),('hallucis|digitorum brevis|flexor accessorius|minimi.*foot','pie ded'),
 ('sternocleido|scalenus|subclavius|omohyoid','eje cla'),('external oblique|iliocostalis|longissimus|semispinalis|spinalis thor|splenius|digastric|sternohyoid|sternothyroid|mylohyoid|longus co|longus cap|obliquus capitis|rectus capitis posterior|serratus posterior|stylohyoid','eje')]
for k in list(PT):
    if 'left' not in k or PT[k][0]['system'] not in('muscular','skeletal','connective') or re.search('coccy|papill|artery|vein|set of left lev|interspinalis|^left flexor pollicis brevis$',k):continue
    for e,g in MU:
        if re.search(e,k):
            V,F=G(k)
            for l in 'LR':PZ.append(['m',k,V,F,g.split(),l])
            break
for i,n in((13359,'left latissimus dorsi'),(13378,'left rectus abdominis'),(13893,'left internal oblique'),(22349,'left quadratus lumborum'),(49002,'left masseter'),(49008,'left temporalis')):
    V,F=G3(i)
    for l in 'LR':PZ.append(['m',n,V,F,['eje','hum'] if i==13359 else['eje'],l])
for k in('external intercostal','internal intercostal'):
    if k in PT:PZ.append(['m',k,*G(k),['eje'],''])
PZ.sort(key=lambda p:'oblique' in p[1])
print(len([p for p in PZ if p[0]=='h']),'huesos',len([p for p in PZ if p[0]=='m']),'músculos')
# nubes de puntos de cada grupo de hueso del atlas (izquierda y centro)
NU={}
for t,n,V,F,b,l in PZ:
    if t=='h' and l!='R':NU.setdefault(b,[]).append(V)
NU={k:cKDTree(np.vstack(v)) for k,v in NU.items()}
# pesos de animación del tronco: los de la piel más cercana, sin brazos ni piernas
TI=[i for i,n in enumerate(hu) if re.match('root|spine|neck|head|pelvis',n)];tk=SW[:,TI].sum(1)>.55;tT=cKDTree(SK[tk]);tW=SW[tk][:,TI]/SW[tk][:,TI].sum(1,keepdims=1)
def peso_eje(X):
    W=np.zeros((len(X),NB));Q=X.copy();d,i=tT.query(Q,k=12);w=1/(d+.02)**2;w/=w.sum(1,keepdims=1);W[:,TI]=np.einsum('nk,nkj->nj',w,tW[i]);
    # la pelvis de la malla es la raíz del cuerpo
    for n in('pelvis.L','pelvis.R'):W[:,0]+=W[:,hu.index(n)];W[:,hu.index(n)]=0
    return W
UNO={'cla':'clavicle','esc':'clavicle','hum':'upperarm02','uln':'lowerarm01','fem':'upperleg02','tib':'lowerleg02','rot':'lowerleg02','man':'wrist','pie':'foot','ded':'toe'}
def peso(b,l,X,musc):
    if b=='eje':return peso_eje(X)
    W=np.zeros((len(X),NB));a,q=(8,9) if l=='L' else(12,13);
    if b[0]=='f' and b[1].isdigit():W[:,h(f'finger{int(b[1])+1}-{int(b[2])+1}.{l}')]=1
    elif b=='rot':W[:,h('lowerleg02.'+l)]=.62;W[:,h('upperleg02.'+l)]=.38# la rótula gira menos que la tibia y se mete en el surco del fémur
    elif b=='rad' or b=='uln' and musc:
        p,r=mj[q],mj[q+1];s=np.clip(((X-p)@(r-p))/((r-p)@(r-p)),0,1);x=[0,.22,.72,1.]
        for n,y in(('lowerarm01',[1,1,0,0]),('lowerarm02',[0,0,1,0]),('wrist',[0,0,0,1])):W[:,h(n+'.'+l)]=np.interp(s,x,y)
    else:W[:,h(UNO[b]+'.'+l)]=1
    return W
def lap(F,n):e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);M=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr();M.data[:]=1;return sp.diags(1/np.maximum(np.asarray(M.sum(1)).ravel(),1))@M
tS=cKDTree(SK);SM=trimesh.Trimesh(SK,SF,process=False)
def dentro(X,F,mar):# nada asoma por la piel: lo que sale vuelve a «mar» por debajo, y tira de sus vecinos
    for _ in range(3):
        d,i=tS.query(X,k=4);w=1/(d+1e-4);w/=w.sum(1,keepdims=1);n=nor(np.einsum('nk,nkc->nc',w,SN[i]));p=np.einsum('nk,nkc->nc',w,SK[i]);al=((X-p)*n).sum(1);m=np.maximum(0,al+mar);dx=-n*m[:,None]
        if m.max()<5e-4:break
        L=lap(F,len(X));s=dx.copy()
        for _k in range(4):s=np.where(m[:,None]>0,dx,L@s)
        X=X+s
    return X
PRE={'h':dict(eje=0.09,otro=.16),'m':.12};SA=[];fic=[];tri=[0,0]
CAR=re.compile('cartilage|disk');CARA=re.compile('ethmoid bone|frontal b|maxilla|nasal b|parietal b|temporal b|zygomatic b|mandible|occipital b|sphenoid|vomer|lacrimal|palatine|concha')
def trozos(V,F,mi=.05):# fuera las migas sueltas que deja el aligerado
    e=np.vstack([F[:,:2],F[:,1:]]);n,c=connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(V),)*2),False);q=np.bincount(c,minlength=n);return deja(V,F,(q>=max(q.max()*mi,6))[c[F[:,0]]])
def deja(V,F,k,W=None):
    F=F[k];u,i=np.unique(F,return_inverse=True);return(V[u],i.reshape(-1,3)) if W is None else(V[u],i.reshape(-1,3),W[u])
RECTO={};MX=SK[(abs(SK[:,1]-1.12)<.03)&(brz<.3)][:,0];MX=(MX.min()+MX.max())/2
CAB=re.compile(CARA.pattern+'|tooth|atlas$|hyoid|ethmoid')
_X=np.vstack([mapa('eje',V,1) for t,n,V,F,b,l in PZ if t=='h' and b=='eje' and CAB.search(n)]);CC=np.array([MX,(_X[:,1].min()*.6+_X[:,1].max()*.4),_X[:,2].mean()])
CK=.93;print('cráneo ×',round(CK,2))
for t,n,V,F,b,l in PZ:
    s=-1 if l=='R' else 1;big=np.ptp(V,0).max();nt=len(F);ob=int(np.clip(nt*(.16 if t=='h' else .30),60,(1500 if big>.2 else 700) if t=='h' else(620 if big>.2 else 260)))
    if 'intercostal' in n:ob=3000
    if re.search('tooth',n):ob=260
    if t=='h' and re.search('humerus|ulna$|radius|patella|femur',n):ob=int(nt*.34)
    if t=='h' and CARA.search(n):ob=int(nt*.42)
    if re.search('rectus abdominis|oblique|latiss|trapezius|temporalis|masseter|gluteus max|pectoralis major|deltoid',n):ob=max(ob,1500)
    if nt>ob*1.1:
        v,f=fs.simplify(V.astype(np.float32),F.astype(np.int64),target_count=ob);V,F=une(v.astype(float),f)
    if t=='h':
        g=b if b=='eje' else b+'.'+l;X=mapa(b if b=='eje' else('pie.'+l if b=='ded' else g),V,s);W=peso(b,l,X,False)
        if b=='eje':W[:]=W.mean(0) if not re.search('rib$|cartilage',n) else W.mean(0)
        if re.search('rib$|costal cart|sternum|manub|xiph',n):k=float(ss(1.12,1.32,X[:,1].mean()));W=W*(1-k);W[:,hu.index('spine02')]+=k# las costillas de abajo van con su trozo de espalda
        if b=='eje' and CAB.search(n):X=(X-CC)*CK+CC# el cráneo se encoge entero: si cada hueso se metiera por su cuenta, los dientes saldrían de su sitio
        elif b in('eje','esc','cla'):X=dentro(X,F,.011 if 'hip bone' in n else .0135 if re.search('rib$',n) and X[:,1].mean()<1.3 else .006)
        if b=='fem':X=dentro(X,F,.014)
        ex=dict(t='h',n=n,c=1 if CAR.search(n) else 0)
    else:
        V,F=trozos(V,F);lv=V;DI=np.stack([NU[g].query(lv)[0] for g in b],1);w=1/(DI+.004)**3.2;w/=w.sum(1,keepdims=1);La=lap(F,len(V))
        for _ in range(14 if len(b)>1 else 0):w=.4*w+.6*(La@w)
        X=np.zeros_like(V);
        for j,g in enumerate(b):X+=w[:,[j]]*mapa('eje' if g=='eje' else('pie.' if g=='ded' else g+'.')+l,V,s)
        if re.search('temporalis|masseter',n):X=X+.0035*np.array(trimesh.Trimesh(X,F,process=False).vertex_normals)
        if b[0]=='eje':k=(1. if re.search('digastric|hyoid|temporalis|masseter',n) else ss(1.45,1.53,X[:,[1]]));X=X+k*((X-CC)*CK+CC-X)# lo que se agarra al cráneo se encoge con él
        if 'temporalis' in n or 'masseter' in n:X=X+[s*(.011 if 'temporalis' in n else .003),0,0]
        if 'iliotibial' in n:
            for _ in range(3):X=dentro(X+.004*trimesh.Trimesh(X,F,process=False).vertex_normals*np.sign((np.array(trimesh.Trimesh(X,F,process=False).vertex_normals)@np.array([s,0,0.])))[:,None],F,.0012)
        else:X=dentro(X,F,.0045)
        if 'rectus abdominis' in n:# los dos rectos llegan a la línea alba
            y=np.clip(((X[:,1]-X[:,1].min())/np.ptp(X[:,1])*24).astype(int),0,23);x=(X[:,0]-MX)*s;bi=np.array([np.quantile(x[y==q],.03) if (y==q).any() else np.nan for q in range(24)]);bi=gaussian_filter1d(np.interp(np.arange(24),np.where(~np.isnan(bi))[0],bi[~np.isnan(bi)]),2,mode='nearest');be=np.array([x[y==q].max() if (y==q).any() else .07 for q in range(24)]);be=gaussian_filter1d(be,2,mode='nearest');a=bi[y];e=be[y];X=X.copy();X[:,0]=MX+s*np.where(x<e,e-(e-x)*(e-.0008)/np.maximum(e-a,.01),x);X[:,0]=MX+s*np.maximum((X[:,0]-MX)*s,.0004)
        if 'rectus abdominis' in n:RECTO[l]=(X[:,1].min(),X[:,1].max(),be)
        W=np.zeros((len(V),NB))
        for j,g in enumerate(b):W+=w[:,[j]]*peso(g,l,X,True)
        ex=dict(t='m',n=n,b=b,w=w if len(b)>1 else None)
    if s<0:F=F[:,::-1]
    if t=='m' and re.search('(external|internal) oblique',n) and l in RECTO:# la aponeurosis de los oblicuos se quita de encima del recto, para que se vea el recto
        y0,y1,be=RECTO[l];bo=lambda Y:np.interp((Y-y0)/(y1-y0)*24-.5,np.arange(24),be,left=-9,right=be[-1]);c=X[F].mean(1);k=(c[:,2]<.04)|((c[:,0]-MX)*s>bo(c[:,1])-.016);X,F,W=deja(X,F,k,W);u=np.where(X[:,2]>.04,ss(.004,-.006,(X[:,0]-MX)*s-bo(X[:,1])),0);X=X-.008*u[:,None]*np.array([0,0,1.])
        e=trozos(np.arange(len(X)),F,.1);X,W,F=X[e[0]],W[e[0]],e[1]
    SA.append((X,F,W,ex,l));tri[t=='m']+=len(F)
# ---------- 5 · lo que hace falta para que trabajen ----------
def cuatro(W):
    I=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,I,1);w/=np.maximum(w.sum(1,keepdims=1),1e-9);q=np.floor(w*255).astype(int);q[:,0]+=255-q.sum(1);return I.astype(np.uint8),q.astype(np.uint8)
MED=[];XM=[];IM=[];BM=[];mu=0
def fibras(X,F,W,ex,w0):# s de origen a inserción (0 a 1), cuánto engorda cada punto y el centro del vientre en cinco sitios
    c=X.mean(0);u=np.linalg.svd(X-c,full_matrices=False)[2]
    if w0 is not None:a=(X*w0[:,[0]]).sum(0)/max(w0[:,0].sum(),1e-6);z=(X*w0[:,[-1]]).sum(0)/max(w0[:,-1].sum(),1e-6);d=z-a;d=nor(d) if np.linalg.norm(d)>.02 else u[0]
    else:d=u[0]
    if re.search('oblique',ex['n']):d=nor(np.array([0,1.,0]))
    t=(X-c)@d;s=(t-t.min())/max(np.ptp(t),1e-6);B=np.linspace(0,1,9);ce=np.array([(X*np.exp(-((s-b)/.09)**2)[:,None]).sum(0)/np.exp(-((s-b)/.09)**2).sum() for b in B]);r=np.linalg.norm(X-np.stack([np.interp(s,B,ce[:,i]) for i in range(3)],1),axis=1)
    m=trimesh.Trimesh(X,F,process=False);gr=2*abs(m.volume)/max(m.area,1e-9);en=np.sin(np.pi*np.clip(s,0,1))**1.2*np.minimum(r,1.7*gr);e2=nor(np.cross(d,u[2]));v=(X-c)@e2
    pts=[]
    for b in(.03,.26,.5,.74,.97):k=np.exp(-((s-b)/.05)**2)+1e-12;k/=k.sum();i,q=cuatro((W*k[:,None]).sum(0)[None]);pts.append([[round(float(x),4) for x in k@X],i[0].tolist(),(q[0]/255).round(3).tolist()])
    return s,en,v,gr,pts
OUT={'h':[[],[],[],[],[],0],'m':[[],[],[],[],[],0]};TE=re.compile('tendon|iliotib');corto=[]
for X,F,W,ex,l in SA:
    o=OUT[ex['t']];I,Q=cuatro(W);n=len(X)
    if ex['t']=='h':E_=np.stack([np.full(n,ex['c']),np.full(n,{'':0,'L':1,'R':2}[l]),np.zeros(n),np.zeros(n)],1).astype(np.uint8);idn=0
    else:
        s,en,v,gr,pts=fibras(X,F,W,ex,ex.get('w'));largo=re.search('digitorum|hallucis|pollicis|carpi|palmaris|plantaris|semitend|gracilis|biceps|gastroc|soleus|tibialis|fibularis|minimi$|indicis',ex['n']);te=np.maximum(1-ss(0,.10,s),ss(.62 if largo else .86,.80 if largo else 1.,s));te=np.ones(n) if TE.search(ex['n']) else te
        if TE.search(ex['n']):en[:]=0
        # los músculos planos del tronco no tienen tendón en punta
        if re.search('oblique|serratus|trapez|pectoralis major|latiss|gluteus m|intercost|rectus abd|ilioc|longiss|spinal|deltoid|temporalis|masseter|levator|rhomb|vastus|adductor|scap|spin|teres',ex['n']):te=te*.45
        if 'rectus abdominis' in ex['n']:te=np.maximum(te,1-ss(.002,.007,abs(X[:,0]-MX)));te=np.maximum(te,np.exp(-((X[:,1]-np.array([1.07,1.135,1.195])[np.abs(X[:,1][:,None]-np.array([1.07,1.135,1.195])).argmin(1)])/.0045)**2))
        E_=np.stack([np.clip(en/.04,0,1)*255,te*255,s*255,np.clip(v/.3+.5,0,1)*255],1).round().astype(np.uint8);idn=mu;MED.append([ex['n'].replace('left ',''),l,round(float(gr),4),pts]);XM.append(X);IM.append(np.full(n,mu));BM.append(en);mu+=1
    o[0].append(X);o[1].append(F+o[5]);o[2].append(I);o[3].append(Q);o[4].append(np.c_[E_,np.full(n,idn%256),np.full(n,idn//256)]);o[5]+=n
assert mu<512
# la piel, y qué músculo tiene debajo cada punto
XM,IM,BM=np.vstack(XM),np.concatenate(IM),np.concatenate(BM);d,i=cKDTree(XM).query(SK,k=10);PS=np.zeros((len(SK),mu));np.add.at(PS,(np.repeat(np.arange(len(SK)),10),IM[i].ravel()),(BM[i]*np.exp(-(d/.016)**2)/10*1.6).ravel());L=lap(SF,len(SK))
for _ in range(8):PS=.5*PS+.5*(L@PS)
fi=SW[:,hu.index('head')]+SW[:,hu.index('foot.L')]+SW[:,hu.index('foot.R')];PS*=np.clip(1-fi,0,1)[:,None];o=np.argsort(-PS,1)[:,:2];b=np.take_along_axis(PS,o,1);pk=np.c_[o[:,0]%256,o[:,0]//256,o[:,1]%256,o[:,1]//256].astype(np.uint8);pb=np.clip(b/.04,0,1)*255
J=dict(credito='BodyParts3D, © The Database Center for Life Science, CC BY 4.0',musculos=MED,partes={});bin=b''
def mete(a):
    global bin
    k=len(bin);bin+=a.tobytes();bin+=b'\0'*(-len(bin)%4);return k
for t in 'hm':
    X,F,I,Q,E_=[np.vstack(x) for x in OUT[t][:5]];mi=X.min(0);e=(X.max(0)-mi)/65535;P=np.zeros((len(X),4),np.uint16);P[:,:3]=np.round((X-mi)/e);P[:,3]=E_[:,4]+256*E_[:,5];J['partes'][t]=dict(n=len(X),t=len(F),mi=mi.tolist(),e=e.tolist(),p=mete(P),i=mete(I),w=mete(Q),x=mete(E_[:,:4].astype(np.uint8)),ind=mete(F.astype(np.uint32 if len(X)>65535 else np.uint16)));print(t,len(X),'puntos',len(F),'triángulos')
J['piel']=dict(k=mete(pk),b=mete(pb.round().astype(np.uint8)));json.dump(J,open(SAL+'.json','w'),ensure_ascii=False,separators=(',',':'));open(SAL+'.bin','wb').write(bin);print(len(bin)/1e6,'MB',mu,'músculos')
