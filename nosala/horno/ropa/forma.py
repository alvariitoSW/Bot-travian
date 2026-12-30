# 2.º paso: la cara. Coge persona.npz tal como sale de MPFB (se guarda una copia en persona0.npz) y le da edad, hueso y asimetría con los «targets» de MakeHuman (CC0) y unos cuantos bultos a mano.
# Escribe persona.npz y parpado.npy (cuánto se mueve cada punto al cerrar los ojos). <targets> = data/targets de MPFB.
import numpy as np,gzip,sys,os,shutil
TD=sys.argv[1]
if not os.path.exists('persona0.npz'):shutil.copy('persona.npz','persona0.npz')
Z=dict(np.load('persona0.npz',allow_pickle=True));P=Z['P'].copy();n=len(P)
def tg(f):
    D=np.zeros((n,3))
    for l in gzip.open(os.path.join(TD,f+'.target.gz'),'rt'):
        q=l.split()
        if len(q)==4 and q[0].isdigit() and int(q[0])<n:D[int(q[0])]=[float(x) for x in q[1:]]
    return D*.1
FO={'nose/nose-hump-incr':.45,'nose/nose-width1-incr':.30,'nose/nose-point-width-decr':.25,'nose/nose-scale-vert-decr':.15,'nose/nose-point-down':.05,'nose/nose-flaring-incr':.20,'nose/nose-width2-incr':.15,'head/head-age-incr':.35,'forehead/forehead-temple-decr':.25,
 'cheek/*-cheek-inner-decr':.35,'cheek/*-cheek-volume-decr':.25,'cheek/*-cheek-bones-incr':.30,'eyes/*-eye-bag-incr':.55,'eyes/*-eye-bag-out':.30,'eyes/*-eye-eyefold-down':.20,'eyes/*-eye-eyefold-convex':.35,'eyes/*-eye-height2-incr':.10,'eyes/*-eye-corner2-down':.25,
 'mouth/mouth-laugh-lines-in':.55,'mouth/mouth-lowerlip-volume-incr':.40,'mouth/mouth-upperlip-volume-incr':.15,'mouth/mouth-cupidsbow-incr':.35,'mouth/mouth-angles-down':.20,'mouth/mouth-scale-horiz-incr':.10,'eyebrows/eyebrows-angle-down':.20,'chin/chin-cleft-incr':.20,
 # nadie es igual por los dos lados: la nariz rota de joven, un ojo más caído, la boca de medio lado
 'asym/asym-nose-1-l':.55,'asym/asym-nose-3-r':.35,'asym/asym-eye-1-r':.35,'asym/asym-eye-4-l':.30,'asym/asym-mouth-1-l':.40,'asym/asym-jaw-1-r':.45,'asym/asym-brown-1-l':.45,'asym/asym-cheek-1-r':.40,'asym/asym-ear-1-l':.4}
D=np.zeros_like(P)
for k,w in FO.items():
    for r in ([k] if '*' not in k else [k.replace('*','l'),k.replace('*','r')]):D+=tg(r)*w*(1.12 if '/l-' in r else .92 if '/r-' in r else 1)
P+=D
# ---- a mano, en milímetros desde el centro de los ojos ----
L,R=[P[Z[q]].mean(0) for q in 'lr'];E0=(L+R)/2;q=(P-E0)*1000;ax=np.abs(q[:,0]);y,z=q[:,1],q[:,2];car=(z>-40)&(y>-120)&(y<110);nz=z[:13380][car[:13380]].max()
def bul(x,y0,a,b,mm,d=(0,0,1)):
    g=np.exp(-((ax-x)/a)**2-((y-y0)/b)**2)*car*np.clip((z+30)/25,0,1);P[:]+=np.outer(g*mm/1000,d)
bul(16,17,17,6,1.3);bul(0,16,8,7,-.6)          # arcos de las cejas y entrecejo
bul(40,-24,12,9,.9);bul(38,-48,12,14,-1.6)      # pómulo y hueco de la mejilla
bul(9,-1,4,9,-.7);bul(52,14,10,16,-1.2)         # cuenca junto a la nariz y sien
bul(0,-90,9,6,-.8);bul(0,-104,14,9,.8)          # surco bajo el labio y mentón
Z['P']=P;np.savez('persona.npz',**Z)
c=tg('expression/units/caucasian/eye-left-closure')+tg('expression/units/caucasian/eye-right-closure');np.save('parpado.npy',c);m=np.linalg.norm(c,axis=1);print('cambio mm máx',np.linalg.norm(P-Z['P']*0-np.load('persona0.npz',allow_pickle=True)['P'],axis=1).max()*1000,'párpado mm',m.max()*1000,(m>1e-4).sum(),'nariz',nz)
