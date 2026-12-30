"""Hoja de contacto de una captura: de lado arriba, de frente abajo, con el segundo encima. Para elegir antes de cocer.
  python3 mira.py 62_07 124_01      ./bvh → ./v/62_07.png  (hace falta matplotlib)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pasa import *
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
def hoja(f,t0=None,t1=None,n=12):
    T=pasa(f'bvh/{f}.bvh');P=T['P'];F=len(P);a=int((t0 or 0)*30);b=int((t1*30) if t1 else F-1);K=np.linspace(a,min(b,F-1),n).astype(int)
    fig,ax=plt.subplots(2,n,figsize=(n*1.7,3.6))
    for v in(0,1):
        for i,k in enumerate(K):
            l=T['D'][k,0,:,0]*[1,0,1];l=l/np.linalg.norm(l);fr=np.array([-l[2],0,l[0]]);p=P[k]-P[k,0]*[1,0,1];e=fr if v==0 else l
            A=ax[v,i]
            for j in range(1,NJ):A.plot([p[j]@e,p[PA[j]]@e],[p[j,1],p[PA[j],1]],'-',c='r' if ART[j].endswith('.L') else 'b' if ART[j].endswith('.R') else 'k',lw=1.6)
            A.plot([p[6]@e],[p[6,1]+.1],'ko',ms=5);A.set_xlim(-1,1);A.set_ylim(-.15,1.9);A.set_aspect('equal');A.axis('off');A.axhline(0,c='g',lw=.5)
            if v==0:A.set_title(f'{k/30:.1f}',fontsize=8)
    fig.suptitle(f'{f} {F/30:.1f}s',fontsize=9,x=.05);fig.subplots_adjust(0,0,1,.9,0,0);fig.savefig(f'v/{f}.png',dpi=70);plt.close(fig)
if __name__=='__main__':
    os.makedirs('v',exist_ok=True)
    for f in sys.argv[1:]:hoja(f)
