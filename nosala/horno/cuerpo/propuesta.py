"""Cuece las propuestas de otras IA (nosala/lab/encargos): solo leen datos, no ejecutan nada de nadie.
  python3 propuesta.py salida/ una.json [otra.json …]      capturas en ./bvh → salida/reales.json y .bin, un gesto por propuesta, con el nombre del archivo"""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from reales import *
from scipy.interpolate import PchipInterpolator
def curva(L,n,t,m):
    """[[segundo, valor…], …] → un valor por cuadro, sin rebotes; antes del primero y después del último, quieto"""
    if not L:return np.zeros((len(t),n))
    a=np.array(L,float)
    if a.ndim!=2 or a.shape[1]!=n+1 or not np.isfinite(a).all() or (np.diff(a[:,0])<=.03).any():raise SystemExit('«%s»: cada fila es [segundo%s], en orden'%(m,', número'*n))
    if len(a)==1:return np.repeat(a[:,1:],len(t),0)
    return PchipInterpolator(a[:,0],a[:,1:])(np.clip(t,a[0,0],a[-1,0]))
def haz(p,n):
    f=str(p['toma'])
    if not __import__('re').fullmatch(r'\d{2,3}_\d{2}',f):raise SystemExit('«toma» no es una toma de CMU: '+f[:20])
    d=p.get('de_pie');K=np.array(p['tiempos'],float)
    if K.ndim!=2 or K.shape[1]!=2 or len(K)<2 or K[0,1]!=0 or (np.diff(K[:,1])<=.03).any() or K[-1,1]>20:raise SystemExit('«tiempos»: [[segundo de la toma, segundo del gesto], …], desde 0 y hacia delante')
    T=frente(tiempos(de(f,*d) if d else entera(f),K.tolist()));t=np.arange(len(T['D']))/FPS;cad,tro=curva(p.get('cadera'),3,t,'cadera'),curva(p.get('tronco'),1,t,'tronco')[:,0]
    if abs(cad).max()>.3 or abs(tro).max()>45:raise SystemExit('Demasiado: la cadera, 0.3 m como mucho; el tronco, 45 grados')
    if abs(cad).max()>0:cadera(T,cad,True)
    if abs(tro).max()>0:tronco(T,tro)
    if p.get('palmas'):palmas(T)
    for s,k in(('L','mano_izq'),('R','mano_der')):
        if p.get(k):c=curva(p[k],4,t,k);mano(T,s,c[:,:3],np.clip(c[:,3],0,1))
    return cierra(T,n,golpe=float(p.get('golpe',1)),fin=round(len(T['D'])/FPS-.07,2))
if __name__=='__main__':
    R=[]
    for a in sys.argv[2:]:R.append(haz(json.load(open(a)),os.path.splitext(os.path.basename(a))[0].replace(' ','_')))
    z=R[0];R=[dict({k:z[k][:4] for k in('q','v','om','off','c4','ma')},n='pie0',t='G',g=dict(golpe=0,fin=.1))]+R;os.makedirs(sys.argv[1],exist_ok=True)
    escribe(R,sys.argv[1],'reales',lambda M:dict(g={K['n']:dict(ini=a,n=len(K['q']),**K['g']) for a,K in M},credito='mocap.cs.cmu.edu, NSF EIA-0196217'))
