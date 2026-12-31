"""Prueba cientos de caídas de una muerte (haz_muerte con otra semilla) y dice cuáles caen mejor: el orden en que llega cada parte, el escudo plano en menos de un segundo, nadie con las manos en alto, todo quieto al final.
   python3 busca.py muere_1 400"""
import sys
from caida import *
# tu brazo mientras la hoja está dentro, en su marco: [t, codo, muñeca, puño, punta], sacado de la partida
import json as _j;TUYO=_j.load(open(os.path.join(AQUI,'brazo.json')));TUYO['3']=TUYO['2']
OJO_={'1':(0,1.42,1.25),'2':(0,1.30,.80),'3':(0,1.30,.80)}
def seg_(A,B,C_,D_):
    """lo cerca que pasan dos palos (A-B y C-D)"""
    k=np.linspace(0,1,12)[:,None];p=A+(B-A)*k;u=D_-C_;t=((p-C_)@u/(u@u)).clip(0,1);return np.linalg.norm(p-C_-t[:,None]*u,axis=1).min()
CUER=[('brazo',12,13,.050),('ante',13,14,.040),('brazo i',8,9,.05),('ante i',9,10,.04),('muslo i',15,16,.085),('pierna i',16,17,.058),('muslo',18,19,.085),('pierna',19,20,.058),('tronco',0,2,.14),('pecho',2,3,.15),('cabeza',5,6,.09)]
def cuenco(p,e):
    """distancia de unos puntos al escudo puesto en e"""
    l=(p-e[:3])@am(e[None,3:])[0];r=np.hypot(l[:,0],l[:,1]);z=np.where(r<.318,.033-.0205*(r/.318)**2,.0125-.0885*(1-np.sqrt((1-((r-.318)/.076).clip(0,1)**2.2).clip(0))));return np.where(r<.394,np.minimum(abs(l[:,2]-z),np.where(r>.3,np.hypot(r-.394,l[:,2]+.074),9)),np.hypot(r-.394,l[:,2]+.074))
def nota2(n,o,P,D):
    q=[];s=lambda k,x:q.append((k,float(max(0,x))));m=9;li=int(o['k_'][0]*30)+2;F=len(D)
    for b in TUYO[n[6]]:
        for L in b:
            i=int(round(L[0]*30))
            if L[0]>.5:break
            c,w,h=map(np.array,L[1:4]);k=np.linspace(0,1,9)[:,None];m=min(m,(cuenco(c+(w-c)*k,o['es'][i])-.045+.012*k[:,0]).min(),(cuenco(w+(h-w)*k,o['es'][i])-.036).min())
    s('tu brazo',(.035-m)*40)
    x=o['xi'];d=am(x[:,3:])[:,:,0];pe=0;pq=''
    for i in range(li,min(F,60)):
        for a,j,k,r in CUER:
            v=r-seg_(x[i,:3]-d[i]*.10,x[i,:3]+d[i]*.60,P[i,j],P[i,k])
            if v>0:pe+=v;pq=a
    s('hierro dentro ('+pq+')',pe*4)
    pu=P[:,14]+np.einsum('fab,b->fa',D[:,14],gpR-C[14]);k=np.linspace(-.08,.55,8)[:,None];se=np.array([np.linalg.norm(x[i,:3]+d[i]*k-pu[i],axis=1).min() for i in range(li+3,li+16)]);s('parece que lo coge',(.13-se.min())*22)
    e_=o['es'];Re=am(e_[:,3:]);can=e_[:,1]+.39*np.sqrt((1-Re[:,1,2]**2).clip(0));s('escudo en pie',(can[42:].max()-.42)*4)
    if n=='muere_2b':mp=P[:,10]+np.einsum('fab,b->fa',D[:,10],np.array([0,-.09,0]));s('mano por el escudo',(max(np.einsum('fba,fb->fa',Re,q_-e_[:,:3])[:,2].max() for q_ in(P[:,10],mp))+.02)*40)
    s('mano',(P[33 if n[6]=='1' else 22:,14,1].max()-(.40 if n[6]=='1' else .52))*9);s('mano tarde',(P[45:,13:15,1].max()-.20)*6)
    e=np.array(OJO_[n[6]],float);ca=D[:,6,:,2];ar=D[:,6,:,1];u=n1(e-P[:,6]);c=np.sum(ca*u,1);h=np.sum(ar*u,1);s('cara',(.40-c[36:].min())*5*(n[6]!='3'));s('casco',(abs(h[45:]).max()-.62)*6)
    fa=P[:,6]+np.einsum('fab,b->fa',D[:,6],np.array([.0265,1.585,.10])-C[6]);s('brazo en la cara',sum(max(0,.11-min(seg_(e,fa[i],P[i,a],P[i,b_]) for a,b_ in((8,9),(9,10)))) for i in range(33,min(F,75)))*2.5)
    R=D[1:,6]@np.swapaxes(D[:-1,6],1,2);w=np.arccos(((np.trace(R,axis1=1,axis2=2)-1)/2).clip(-1,1))*30;t0=next((t for t,g,*_ in o['da'] if g in(1,2) and t>.5),1.2);s('latigazo',(w[int(t0*30)+4:].max()-6)*.5);return q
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
    U=D[-1];fr=U[3]@[0,0,1];ca_=U[6]@[0,0,1];n0=n;n=n[:7]
    if n=='muere_1':s('postura',(.55-fr[2])*4 if n0!='muere_1b' else (.6-fr[1])*4);s('lado',(c[0]<.2)*2);s('mano dcha',(P[-1,14,1]-.22)*8)
    if n=='muere_2':s('postura',(.88-fr[1])*8);s('rodilla',(.34-P[-1,16,1])*10);s('escudo atrás',(c[1]+.10)*4);s('piernas',(P[-1,19,1]-.25)*6);s('brazo',(P[-1,[9,10],1].max()-.28)*6)
    if n=='muere_3':s('postura',(fr[1]+.8)*8);s('escudo izq',(.35-c[0])*4);s('cara',(abs(ca_[1]+.4)-.5)*3)
    q+=nota2(n,o,P,D)
    return sum(b for _,b in q),[(a,round(b,2)) for a,b in q if b>.02]
def nota_h(n,o):
    """solo el hierro: lejos de brazos y tronco desde que se suelta, abajo pronto y sin girar, y tendido donde lo ves"""
    P=fk(o['D'],o['raiz']);D=o['D'];x=o['xi'];d=am(x[:,3:])[:,:,0];li=int(o['k_'][0]*30)+1;q=[];s=lambda k,v:q.append((k,float(max(0,v))));cer=[]
    for i in range(li,75,1):cer.append(min(seg_(x[i,:3]-d[i]*.10,x[i,:3]+d[i]*.60,P[i,a],P[i,b])-r for _,a,b,r in CUER))
    cer=np.array(cer);s('cerca',(.07-cer[4:].min())*30);s('roza',(.005-cer[:4].min())*30)
    pu=P[:,14]+np.einsum('fab,b->fa',D[:,14],gpR-C[14]);k=np.linspace(-.08,.55,8)[:,None];se=np.array([np.linalg.norm(x[i,:3]+d[i]*k-pu[i],axis=1).min() for i in range(li,li+18)]);s('no se aleja',(.24-se[4:].min())*14);s('vuelve',max(0,(np.maximum.accumulate(se)-se)[:14].max()-.03)*14)
    ab=next((i for i in range(li,F_) if max(x[i,1],x[i,1]+d[i,1]*.6)<.16),F_)/30 if (F_:=len(D)) else 0;s('tarda',(ab-o['k_'][0]-.55)*8)
    w=np.arccos(np.sum(d[li+1:]*d[li:-1],1).clip(-1,1))*30;s('gira',(w[:12].max()-7)*.6);z=x[-1,[0,2]];s('lejos',(abs(z[0]+.45)-.45)*5);s('detrás',(-.05-z[1])*5);s('a tus pies',(z[1]-.62)*6);return sum(b for _,b in q),[(a,round(b,2)) for a,b in q if b>.02]
if __name__=='__main__':
    n,N=sys.argv[1],int(sys.argv[2]);i0=int(sys.argv[3]) if len(sys.argv)>3 and sys.argv[3].isdigit() else 0;T=MU[n][0]();L=[]
    from multiprocessing import Pool
    def uno(s):
        try:a,b=nota_h(n,haz_muerte(n,None,T,s)) if 'hierro' in sys.argv else nota(n,haz_muerte(n,s,T));return a,s,b
        except Exception as e:return 99,s,[str(e)]
    with Pool(int(os.environ.get("NP","3"))) as p:L=sorted(p.map(uno,range(i0,i0+N)))
    for x in L[:8]:print('%.2f'%x[0],x[1],x[2])
