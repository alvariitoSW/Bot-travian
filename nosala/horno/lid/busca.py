"""Prueba cientos de caídas de una muerte (haz_muerte con otra semilla) y dice cuáles caen mejor: el orden en que llega cada parte, el escudo plano en menos de un segundo, nadie con las manos en alto, todo quieto al final.
   python3 busca.py muere_1 400"""
import sys
from caida import *
def nota(n,o):
    d=o['da'];P=fk(o['D'],o['raiz']);D=o['D'];F=len(D);v=np.linalg.norm(np.diff(P,axis=0),axis=2)*30;q=[];s=lambda k,x:q.append((k,float(max(0,x))))
    pr=lambda g:next((x[0] for x in d if x[1] in g and x[4]>.4 and x[0]>.25),9.);tr=pr((0,1,2));ca=pr((3,))
    s('tarde',(ca-1.75)*4);s('pronto',(1.10-ca)*6);s('cabeza',(tr+.04-ca)*8);s('golpe',(max([x[4] for x in d if x[1]==3] or [0])-4.2)*.5)
    e=o['es'];R=am(e[:,3:]);ny=abs(R[-1,1,2]);ve=np.linalg.norm(np.diff(e[:,:3],axis=0),axis=1)*30;mu=np.where(ve>.35)[0];pe=pr((14,));qu=(mu[-1]+1)/30 if len(mu) else 0
    pl=.985 if n!='muere_2' else .80;s('escudo de canto',(pl-ny)*12);s('escudo tarda',(qu-pe-.85)*3);s('escudo sube',(e[int(pe*30)+4:,1].max()-.45)*4 if pe<3 else 3)
    c=e[-1,[0,2]]-P[-1,1,[0,2]];s('escudo lejos',(np.hypot(*c)-(1.2 if n=='muere_1' else .95))*3)
    m=P[:,[9,10,13,14],1];s('manos arriba',(m[int(1.9*30):].max()-.34)*8);s('brazo loco',(v[8:,[10,14]].max()-6.5)*.6);s('pie loco',(v[8:,[17,20]].max()-5.5)*.6);s('pie alto',(P[int(tr*30) if tr<3 else 0:,[17,20],1].max()-.36)*5)
    s('no para',(v[int(2.3*30):].max()-.10)*3);x=o['xi'];s('hierro lejos',(np.hypot(*(x[-1,[0,2]]-P[-1,1,[0,2]]))-1.1)*2);s('hierro alto',(x[-1,1]-.05)*10)
    # el tronco es más ancho que las bolas con que choca: que el escudo no le entre por el costado
    H=[];w=e[-1,:3];Rf=R[-1]
    for j in (0,1,2,3):
        for x_ in (-.15,-.08,0,.08,.15):
            l=Rf.T@(P[-1,j]+D[-1,j]@np.array([x_,-.02,0])-w);rr=np.hypot(l[0],l[1]);zs=.02-.09*max(0,(rr-.318)/.076)**2 if rr<.394 else -.07
            H.append(abs(l[2]-zs) if rr<=.394 else np.hypot(rr-.394,l[2]+.07))
    s('atraviesa',(.085-min(H))*30)
    U=D[-1];fr=U[3]@[0,0,1];ca_=U[6]@[0,0,1]
    if n=='muere_1':s('postura',(.55-fr[2])*4);s('cara',(-.1-ca_[1])*4);s('cara2',(.45-ca_[2])*4);s('lado',(c[0]<.2)*2);s('mano dcha',(P[-1,14,1]-.22)*8)
    if n=='muere_2':s('postura',(.88-fr[1])*8);s('rodilla',(.34-P[-1,16,1])*10);s('escudo izq',(.25-c[0])*4);s('cara',(.55-ca_[1])*3);s('piernas',(P[-1,19,1]-.25)*6);s('brazo',(P[-1,[9,10],1].max()-.28)*6);s('saluda',(P[int((tr+.45)*30):,13:15,1].max()-.42)*6)
    if n=='muere_3':s('postura',(fr[1]+.8)*8);s('escudo izq',(.35-c[0])*4);s('cara',(abs(ca_[1]+.4)-.5)*3)
    return sum(b for _,b in q),[(a,round(b,2)) for a,b in q if b>.02]
if __name__=='__main__':
    n,N=sys.argv[1],int(sys.argv[2]);i0=int(sys.argv[3]) if len(sys.argv)>3 else 0;T=MU[n][0]();L=[]
    from multiprocessing import Pool
    def uno(s):
        try:a,b=nota(n,haz_muerte(n,s,T));return a,s,b
        except Exception as e:return 99,s,[str(e)]
    with Pool() as p:L=sorted(p.map(uno,range(i0,i0+N)))
    for x in L[:8]:print('%.2f'%x[0],x[1],x[2])
