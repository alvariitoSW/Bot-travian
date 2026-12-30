"""Andar en curva → se añade a mov2.bin/json.   python3 curvas.py salida/   (capturas CMU en ./bvh; salida/ ya tiene mov2). Se puede volver a cocer: quita las que puso antes.
Son los mismos que andan recto en el banco, con el camino doblado (estilo.curva) y la zancada repetida: así se pasa de recto a curva sin cambiar de persona.
Se probaron las curvas de 100STYLE (Neutral, a 0,7 m/s, y Rushed, a 1,85 puesto a 1,4): el juego no las elegía nunca, porque su paso es otro. lee.py sabe leerlas."""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cuece import *;import cuece2 as c2
# captura, desde, hasta, radio (m)
L5=[('16_47',.1,3.4,2.4),('16_58',.1,2.8,1.6),('16_47',.1,3.4,1.5),('35_01',.1,2.9,2.4),('16_47',.1,3.4,3.8),('16_47',.1,3.4,-2.4),('16_58',.1,2.8,-2.9)]
def enrolla(K,veces=3,w=7):
    """repite las zancadas que mejor casan consigo mismas: una curva larga sin que el juego tenga que buscar otra cada dos segundos"""
    q,F=K['q'],len(K['q']);me=(9,)
    for i in range(0,F//3):
        for j in range(i+44,F-w):
            d=2*np.arccos(np.clip(np.abs(np.sum(q[i:i+w]*q[j:j+w],-1)),0,1));e=float(np.sqrt((d**2).mean()))+.15*np.abs(K['off'][i:i+w]-K['off'][j:j+w]).mean()*10
            if e<me[0]:me=(e,i,j)
    e,i,j=me;c=lambda a,b:{k:K[k][a:b] for k in('q','v','om','off','con4')};A=c(0,j+w)
    for _ in range(veces-1):
        B=c(i,j+w);k=np.arange(1,w+1)/(w+1);k=(k*k*(3-2*k))[:,None];N={m:np.concatenate([A[m][:-w],A[m][-w:]*(1-k[:,0] if m=='om' else 1-k)+B[m][:w]*(k[:,0] if m=='om' else k),B[m][w:]]) for m in('v','om','off')};N['con4']=np.concatenate([A['con4'],B['con4'][w:]]);N['q']=conti(np.concatenate([A['q'][:-w],c2.slerp(A['q'][-w:],B['q'][:w],k[:,None]),B['q'][w:]]));A=N
    print('  enrolla',K['n'],'cuadros %d a %d, se separan %.1f grados'%(i,j,np.degrees(e)));return dict(K,**A)
if __name__=='__main__':
    o=sys.argv[1];J_=json.load(open(o+'/mov2.json'));b=np.fromfile(o+'/mov2.bin','<i2');n=J_['n'];Q=b[:n*NJ*4].reshape(n,-1);A=b[n*NJ*4:].reshape(n,7);cl=[c for c in J_['clips'] if not c[0].startswith(('cRushed','r16','r35'))];i=np.concatenate([np.arange(c[2],c[2]+c[3]) for c in cl]);k=0;nu=[]
    for c in cl:nu.append([c[0],c[1],k,*c[3:]]);k+=c[3]
    R=[]
    for f,a,z,r in L5:R.append(enrolla(uno([f,a,z,'a','R=%s'%r,'nom=r'+f])))
    for K in R:s=np.linalg.norm(K['v'],axis=1);print(K['n'],len(K['q'])/30,'s v %.2f..%.2f'%(s.min(),s.max()),'giro medio %.2f'%K['om'].mean(),'cadera %.3f'%K['off'][:,1].mean(),'apoyo %.2f'%K['con'].any(1).mean(),K['inf'])
    guarda(R,o,'_v');Jc=json.load(open(o+'/_v.json'));b=np.fromfile(o+'/_v.bin','<i2');m=Jc['n'];nu+=[[c[0],c[1],k+c[2],c[3]] for c in Jc['clips']];open(o+'/mov2.bin','wb').write(Q[i].tobytes()+b[:m*NJ*4].tobytes()+A[i].tobytes()+b[m*NJ*4:].tobytes());J_.update(n=k+m,clips=nu);json.dump(J_,open(o+'/mov2.json','w'),separators=(',',':'));os.remove(o+'/_v.json');os.remove(o+'/_v.bin');print('mov2:',k+m,'cuadros')
