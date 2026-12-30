# 3.er paso: la cara. Pone en persona0.npz (la malla tal como sale de MPFB) la cabeza ajustada a la lámina (rostro.npz: puntos en milímetros desde el centro de los ojos) y los ojos en su sitio.
# Escribe persona.npz y parpado.npy (cuánto se mueve cada punto al cerrar los ojos). Uso: rostro.py <targets de MPFB>. rostro.npz sale de lamina/campo.py.
import numpy as np,gzip,sys,os
TD=sys.argv[1];Z=dict(np.load('persona0.npz',allow_pickle=True));P0=Z['P'];P=P0.copy();q=np.load('rostro.npz');CE=(P0[Z['l']].mean(0)+P0[Z['r']].mean(0))/2;P[q['i']]=CE+q['M'].astype(float)/1000
def tg(f):
    D=np.zeros_like(P0)
    for l in gzip.open(os.path.join(TD,f+'.target.gz'),'rt'):
        x=l.split()
        if len(x)==4 and x[0].isdigit() and int(x[0])<len(D):D[int(x[0])]=[float(v) for v in x[1:]]
    return D*.1
c=np.zeros_like(P0)
for k,l in(('l','left'),('r','right')):
    v=P0[Z[k]];c0=(v.max(0)+v.min(0))/2;r0=np.ptp(v,0).max()/2;P[Z[k]]=CE+q['o'+k]/1000+(v-c0)*(float(q['ro'])/1000/r0);d=tg('expression/units/caucasian/eye-%s-closure'%l);m=np.linalg.norm(d,axis=1)>4e-4
    # el hueco del ojo ahora mide otra cosa: el cierre se ajusta a lo que hay que cerrar
    ab=lambda A:np.ptp(A[m&(np.linalg.norm(P0-c0,axis=1)<r0*1.12)][:,1]);f=ab(P)/ab(P0);c+=d*f;print(k,'abertura',round(f,2))
Z['P']=P;np.savez('persona.npz',**Z);np.save('parpado.npy',c);print('cambio mm máx',np.linalg.norm(P-P0,axis=1).max()*1000)
