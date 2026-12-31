# python3 pon.py golpe:semilla …   mete en lid-rival.js (bloque BRAZO) las posturas que halló busca.cjs
import json,os,sys
S=os.path.dirname(os.path.abspath(__file__))+'/'
f=S+'../../../lid-rival.js';t=open(f).read()
A='/* BRAZO: ';o={}
for a in sys.argv[1:]:
    k,s=a.split(':');o.update(json.load(open(f'{S}brazo_{k}_{s}.json')))
o.pop('rodilla',None)
F=lambda v:'['+','.join((('%.2f'%x).replace('0.','.',1) if abs(x)<1 else '%.2f'%x) for x in v)+']'
l=A+'el puño (m), la hoja (d) y el codo (p) de cada golpe, buscados con horno/lid/brazo: ninguno pide más giro del que da un antebrazo */\nfor(const[k,o]of Object.entries({'+',\n '.join(f"{k}:{{m:{F(v['m'])},d:{F(v['d'])},p:{F(v['p'])}}}" for k,v in o.items())+'}))PO[k]=post(PO[k],o);\n'
if A in t:
    i=t.index(A);j=t.index('PO[k]=post(PO[k],o);\n',i)+len('PO[k]=post(PO[k],o);\n');t=t[:i]+l+t[j:]
else:
    i=t.index('/** el soldado en marcha: junta postura');t=t[:i]+l+t[i:]
open(f,'w').write(t);print(l)
