# 3.º paso y medio: las posturas de la mano viva (nosala/dedos.js): floja, trote, prieto, lista y tensa. Se corre detrás de dedos.py, en la misma carpeta, y escribe vivas.json: 15 giros (cuaterniones) por postura, de la mano izquierda; la derecha es su espejo.
import re,json,sys
src=open(sys.argv[1] if len(sys.argv)>1 else 'dedos.py').read();exec(src.split('AG={}')[0])
from scipy.spatial.transform import Rotation as RR
def vivas(s):
    J,T_,w,fd,tr,pal=ejes(s);V={}
    def yema(R,ob,pes=.03):R[:3]=pulgar(s,R,ob,pes);return R
    # floja: cuelga. El índice, el más recto; el meñique, el más recogido; el pulgar cae hacia dentro, cerca del índice
    V['floja']=yema(postura(s,[[9,20,10],[17,29,14],[23,36,17],[29,42,20]],.5,abre=.6),lambda O,J,T_:O[3][0]@(J[1,0]*.35+J[1,1]*.65)+O[3][1]+pal*.027+tr*.006,.05)
    # trote: puño flojo, como quien lleva algo que no quiere romper; la yema del pulgar, encima del índice
    encima=lambda O,J,T_:O[4][0]@(J[1,1]*.72+J[1,2]*.28)+O[4][1]+nor(O[3][0]@tr*.85-O[4][0]@pal*.7)*.0180
    V['trote']=yema(postura(s,[[44,70,34],[53,76,38],[60,78,38],[65,76,36]],.9),encima,.02)
    # prieto: el mismo puño, apretado, para esprintar
    V['prieto']=yema(postura(s,[[56,82,42],[63,86,43],[68,86,43],[72,82,40]],1),encima,.02)
    # lista: abierta y con los dedos algo en garra, para apoyarse o agarrarse a lo que venga
    R=postura(s,[[-10,20,10],[-6,20,12],[-6,22,12],[-10,24,14]],-.15,abre=3.5);V['lista']=yema(R,lambda O,J,T_:J[0,0]+nor(fd*.55+tr*.85+pal*.35)*.088,.05)
    # tensa: los nudillos atrás y las puntas dobladas
    R=postura(s,[[-2,44,24],[2,50,26],[6,52,28],[8,54,28]],.1,abre=2);V['tensa']=yema(R,lambda O,J,T_:O[3][0]@(J[1,0]*.4+J[1,1]*.6)+O[3][1]+pal*.030+tr*.024,.05)
    return {k:RR.from_rotvec(v).as_quat() for k,v in V.items()}
V={s:vivas(s) for s in 'LR'}
for k in V['L']:print(k,'cuánto se apartan los dos lados de ser espejo:',np.abs(V['L'][k]*[1,-1,-1,1]-V['R'][k]).max().round(4))
json.dump({k:np.round(v,4).tolist() for k,v in V['L'].items()},open('vivas.json','w'),separators=(',',':'))
