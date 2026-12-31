"""Cuece los gestos de la lid → nosala/datos/lid.json + lid.bin (formato de ges.json / gestos.json).
   CAPTURAS=carpeta python3 cuece_lid.py [salida]      carpeta/bvh = capturas de la CMU · carpeta/m2m = clips de Mesh2Motion abiertos con abre.mjs
   capturas que usa: 140_06 (el temblor), 140_03, 140_01, 139_16, 127_05, 22_01 y 23_01 (uno levanta a otro de la mano: el que tira y el que se levanta), de https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/140/140_06.bvh (libres para cualquier uso; se agradece a mocap.cs.cmu.edu, NSF EIA-0196217)
   clips que usa: death-a, death-b y death-d de https://github.com/Mesh2Motion/mesh2motion-app (CC0 1.0). Las muertes (muere_1, 2 y 3) salen de caida.py: un actor empieza y el peso acaba (hace falta gcc). Lo demás está compuesto a mano en golpes.py y escenas.py con el títere de titere.py.
En lid.json, g[nombre]: ini, n, golpe, fin, sost [a,b] (se repite: el cuadro de b es igual al de a), va [x,z] lo que avanza en total, dg [x,z] lo que lleva avanzado al golpe,
  per/vel (los que andan en bucle: segundos por vuelta y metros por segundo [x,z]), apoyo (base64, un byte por cuadro: 1 mano izq, 2 mano dcha, 4 pie izq, 8 pie dcho), puno (base64, dos bytes por cuadro: izq, dcha; 255 cerrado), y lo propio de cada uno."""
from golpes import *
import escenas,caida
def cuadros(o):
    """v, om, off como los lee mov.js: el avance va en v (mirando siempre a +z), lo demás en la cadera"""
    D,r=o['D'],o['raiz'];F=len(D);w=min(13,F-1-(F%2==0));w-=1-w%2;pos=savgol(r[:,[0,2]],w)
    if o.get('quieto'):pos=np.tile(r[:1,[0,2]],(F,1))
    v=np.gradient(pos,axis=0)*30;pi=np.concatenate([[[0,0]],np.cumsum((v[1:]+v[:-1])/60,0)]);off=r.copy();off[:,[0,2]]-=pi   # lo que sobra respecto a lo que de verdad va a sumar el juego: así ningún pie resbala
    L=D.copy()
    for j in range(1,NJ):L[:,j]=np.swapaxes(D[:,PA[j]],1,2)@D[:,j]
    q=conti(aq(L));return q,v,off,pi
def casa_(o,a,b):
    """el trozo que aguanta da la vuelta sin salto: sus últimos nueve cuadros van a parar al primero"""
    a,b=int(round(a*30)),int(round(b*30));k=ss_((np.arange(b-9,b+1)-b+9)/9.);i=np.arange(b-9,b+1);D=o['D'];r=o['raiz'];d=r[b]-r[a]
    for j in range(NJ):D[i,j]=entre(D[i,j],np.repeat(D[a:a+1,j],len(i),0),k)
    r[i]=r[i]*(1-k)[:,None]+r[a]*k[:,None]
    if b+1<len(D):
        n=min(9,len(D)-b-1);i=np.arange(b+1,b+1+n);k=1-ss_(np.arange(1,n+1)/n)
        for j in range(NJ):D[i,j]=entre(D[i,j],np.repeat(D[a:a+1,j],n,0),k)
        r[i]=r[i]*(1-k)[:,None]+r[a]*k[:,None]
    return o
def junta():
    R=[]
    for n in ORDEN:
        o=haz(n) if n in G else caida.para_lid(n) if n in caida.MU else escenas.haz(n);q=o['k'].get('sost');o=casa_(o,*q) if q else o;R.append((n,o))
    return R
ORDEN=['guardia','ronda_iz','ronda_de','ronda_at','ronda_ad','cubre','entra','tajo','reves','alto','punta','carga','segundo','para_esc','para_hie','encaja_cuerpo','encaja_pierna','encaja_brazo','abierto']+escenas.ORDEN+list(caida.MU)   # cae_a, cae_b y cae_c siguen: los usan el de la maza y los del fondo
b64=lambda a:base64.b64encode(np.asarray(a,'u1').tobytes()).decode()
def escribe_(R,sal):
    ini=0;cl=[];Q=[];A=[];g={}
    for n,o in R:
        q,v,off,pi=cuadros(o);k=o.get('k',{});c4=o['c4']
        if 'corta' in o:
            a,b=o['corta'];q,v,off,pi,c4=[x[a:b+1] for x in(q,v,off,pi,c4)];off=off+[pi[0,0]-0,0,pi[0,1]-0];pi=pi-pi[0]
            # la vuelta casa exacta: el último cuadro es el primero
            for x in(q,v,off):x[-1]=x[0]
            per=(b-a)/30;off=off-[off[:,0].mean(),0,off[:,2].mean()]
        elif k.get('bucle'):
            off=off+np.stack([pi[:,0],0*pi[:,0],pi[:,1]],1);v[:]=0;pi=pi*0
            for x in(q,off):x[-1]=x[0]
        F=len(q);cl.append([n,'G',ini,F,1]);assert abs(off).max()<2.047,(n,off.min(0),off.max(0));Q.append(q.reshape(F,-1));A.append(np.concatenate([v*4000,np.zeros((F,1)),off*16000,c4@np.array([1,2,4,8])[:,None]],1))
        fi=round((F-1)/30,3);go=o.get('golpe',0) or 0;i=int(round(go*30));x=dict(ini=ini,n=F,golpe=round(go,2),fin=fi);x.update({a:b for a,b in k.items() if a not in('bucle','vel')})
        if k.get('bucle'):x['sost']=[0,fi]
        if 'corta' in o:x.update(per=round(per,3),vel=[round(float(c),3) for c in (pi[-1]+(v[0])/30*0)/per])
        x.update(va=[round(float(c),3) for c in pi[-1]],dg=[round(float(c),3) for c in pi[min(i,F-1)]]);ma=o.get('ma',np.zeros((F,2),int));ma=ma[o['corta'][0]:o['corta'][1]+1] if 'corta' in o else ma
        x['apoyo']=b64(ma[:,0]+2*ma[:,1]+4*c4[:,:2].any(1)+8*c4[:,2:].any(1));pu=o.get('puno');pu=np.ones((F,2)) if pu is None else pu;x['puno']=b64(np.round(np.clip(pu,0,1)*255));g[n]=x;ini+=F
    Q=np.round(np.concatenate(Q)*32767).astype('<i2');A=np.round(np.concatenate(A)).clip(-32768,32767).astype('<i2')
    open(sal+'.bin.tmp','wb').write(Q.tobytes()+A.tobytes());json.dump(dict(n=ini,fps=30,clips=cl,juntas=[[round(float(x),4) for x in c] for c in C],suela={s:SUELA[s].tolist() for s in'LR'},g=g),open(sal+'.json.tmp','w'),ensure_ascii=False,separators=(',',':'))
    os.replace(sal+'.bin.tmp',sal+'.bin');os.replace(sal+'.json.tmp',sal+'.json');print(ini,'cuadros',round(ini/30,1),'s',os.path.getsize(sal+'.bin')//1024,'KB +',os.path.getsize(sal+'.json')//1024,'KB')
if __name__=='__main__':escribe_(junta(),sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../datos/lid'))
