# De la hoja del hilo de la isla a su sala: python isla.py <carpeta con isla.json, sus fotos y 3d/>. Escribe obras/i-*.jpg, isla3d/sitios.json, y la mesa «isla» de estado.json con su gente; imprime el equipo, que va a la base de datos
import json,sys,os,subprocess
D=sys.argv[1];d=json.load(open(D+'/isla.json'));A=os.path.dirname(os.path.abspath(__file__));hechas=set()
def foto(f):
    n='i-'+os.path.basename(f)
    if n not in hechas:subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+'/'+f,'-vf',"scale='min(1100,iw)':-2",'-q:v','4',A+'/obras/'+n],check=True);hechas.add(n)
    return n
nom=lambda x:(x,'') if isinstance(x,str) else (x.get('foto') or x.get('archivo') or x.get('src'),x.get('pie',''))
M=[]
# la muestra de las tres ciudades, lo primero: es lo que se está puliendo (fotos en obras/m-*.jpg)
for s in json.load(open(A+'/muestra.json')):
    c={'id':s['id'],'titulo':s['titulo'],'antes':'','ahora':s['ahora'],'medido':'','estado':'a medias','tareas':[{'texto':t} for t in s['tareas']]}
    for f,p in s['fotos']:M.append({'foto':'m-'+f+'.jpg','pie':p,'cambio':c})
for s in d['sitios']:
    c={'id':s['id'],'titulo':s['titulo'],'antes':'','ahora':s['ahora'],'medido':'','estado':s['estado'],'tareas':s['tareas']}
    for x in s['fotos']:f,p=nom(x);M.append({'foto':foto(f),'pie':p,'cambio':c})
ap={'si':'Lo aprovecharía','sí':'Lo aprovecharía','lo decides tú':'Lo decides tú','a medias':'Aprovecharía una parte','no':'No lo haría'}
for s in d['propuesta']:
    f=s.get('foto');f=nom(f)[0] if f else '';op=s.get('opina','');e=ap.get(str(s.get('aprovecha','')).lower(),'');k=s.get('cuesta')
    M.append({'foto':foto(f) if f else M[0]['foto'],'pie':'' if f else 'Aún no hay foto de esto','cambio':{'id':'p-'+s['id'],'titulo':s['titulo'],'antes':'','ahora':'Antigravity propone: '+s['ahora'][0].lower()+s['ahora'][1:],'medido':' '.join(x for x in((e+'.') if e else '',op,'Coste, a ojo: '+k[0].lower()+k[1:] if k else '') if x),'estado':'propuesta','tareas':s['tareas']}})
E=json.load(open(A+'/estado.json'));T=max([p.get('hasta') or p.get('desde') or '' for p in d['equipo']])
m=dict(id='isla',clase='sitio',ia='claude',color='#b79ad0',trabajo='La isla',lema='poblados y ciudades',titulo='Tres poblados y tres ciudades viejas',estado='nota',desde=T,hace='Los tres poblados que te gustaron ya tienen su sitio en la isla. Las tres ciudades viejas ya tienen muestra, y ahora toca pulirlas.',falta='. '.join(x.rstrip('.') for x in d.get('falta',[]))+'.',necesita='Toca la foto donde cambiarías algo, di qué y elige quién lo hace: Antigravity o ChatGPT.',medios=M)
m['oficio']=next((x.get('oficio','') for x in E['mesas'] if x.get('id')=='isla'),'')
# la gente de la sala: siete del equipo, con nombre griego (el del indio, indio), y tu mesa. oficio en isla.json -> (id, nombre, oficio corto, foto, pie)
GE={'Quien junta el gigante':('ictino','Ictino','Junta el gigante','gigantes-1.jpg','El primer gigante, desde la arena'),
 'Escultor de monumentos':('fidias','Fidias','Monumentos','monte-1.jpg','La ciudad donde va uno de los suyos, en el boceto'),
 'Cantero griego':('calicrates','Calícrates','Ruinas griegas','monte-2.jpg','Su ciudad, en el boceto que ya viste'),
 'Cantero indio':('vasu','Vasu','Ruinas de la India','hoja-2.jpg','Su ciudad, en el boceto que ya viste'),
 'Examinador de las ciudades':('zoilo','Zoilo','Examen de arte','familias-1.jpg','Una de las ciudades que miró, en el boceto'),
 'Quien hace los planos':('hipodamo','Hipódamo','Planos','ojo-1.jpg','El Ojo, uno de los sitios que ya tienen lugar'),
 'Historiador':('eforo','Éforo','Historia','hoja-1.jpg','La ciudad de la India, en el boceto')}
v={g['id']:g for x in E['mesas'] if x.get('id')=='isla' for g in x.get('gente',[])};G=[]
for p in d['equipo']:
    if p['quien'] not in GE:continue
    i,n,o,f,pie=GE[p['quien']];es=p['estado'];H=[{'cuando':p[k],'texto':t} for k,t in(('desde','Empieza.'),('hasta','Entrega.')) if p.get(k)];di=p.get('dice','').strip()
    x=p.get('foto') or {};x={'archivo':x} if isinstance(x,str) else x
    G.append(dict(id=i,quien=n,oficio=o,ia=p['ia'],skill=p.get('skill',''),estado=es,desde=p.get('hasta') or p.get('desde') or '',hace=di if es=='hecho' and di else p['hace']+'.',encargo=p['hace'][0].upper()+p['hace'][1:]+'.',hecho=H,probado=[di] if di else [],llamo=[],falta=('Espera '+p['espera']+'.') if p.get('espera') else '',gasto='',prueba={'foto':foto(x.get('archivo') or f),'pie':x.get('pie') or pie}))
G.append(dict(id='tu-isla',quien='Tu mesa',oficio='Lo que has pedido en esta sala',ia='claude',mia=True,mesa='isla',skill='',estado='parado',desde='',hace='Aquí se junta todo lo que pides en esta sala, con quién lo tiene y desde cuándo.',encargo='',hecho=[],probado=[],llamo=[],falta='',gasto=''))
m['gente']=G
os.makedirs(A+'/isla3d',exist_ok=True);json.dump([{'id':s['id'],'titulo':s['titulo'],'archivo':os.path.basename(s['tres_d']['archivo']),'vista':s['tres_d'].get('vista'),'puntos':s['tres_d']['puntos']} for s in d['sitios']],open(A+'/isla3d/sitios.json','w'),ensure_ascii=False,indent=1)
E['mesas']=[x for x in E['mesas'] if x.get('id')!='isla']+[m];open(A+'/estado.json','w').write(json.dumps(E,ensure_ascii=False,indent=1)+'\n')
q=[{k:v for k,v in p.items() if v!=''} for p in d['equipo']];print(json.dumps(q,ensure_ascii=False,indent=1))
