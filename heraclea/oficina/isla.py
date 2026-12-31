# De la hoja del hilo de la isla a la mesa: python isla.py <carpeta con isla.json y sus fotos>. Escribe obras/i-*.jpg y la mesa «isla» de estado.json; imprime el equipo, que va a la base de datos
import json,sys,os,subprocess
D=sys.argv[1];d=json.load(open(D+'/isla.json'));A=os.path.dirname(os.path.abspath(__file__));hechas=set()
def foto(f):
    n='i-'+os.path.basename(f)
    if n not in hechas:subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+'/'+f,'-vf',"scale='min(1100,iw)':-2",'-q:v','4',A+'/obras/'+n],check=True);hechas.add(n)
    return n
nom=lambda x:(x,'') if isinstance(x,str) else (x.get('foto') or x.get('archivo') or x.get('src'),x.get('pie',''))
M=[];
for s in d['sitios']:
    c={'id':s['id'],'titulo':s['titulo'],'antes':'','ahora':s['ahora'],'medido':'','estado':s['estado'],'tareas':s['tareas']}
    for x in s['fotos']:f,p=nom(x);M.append({'foto':foto(f),'pie':p,'cambio':c})
ap={'si':'Lo aprovecharía','sí':'Lo aprovecharía','lo decides tú':'Lo decides tú','a medias':'Aprovecharía una parte','no':'No lo haría'}
for s in d['propuesta']:
    f=s.get('foto');f=nom(f)[0] if f else '';op=s.get('opina','');e=ap.get(str(s.get('aprovecha','')).lower(),'');k=s.get('cuesta')
    M.append({'foto':foto(f) if f else M[0]['foto'],'pie':'' if f else 'Aún no hay foto de esto','cambio':{'id':'p-'+s['id'],'titulo':s['titulo'],'antes':'','ahora':'Antigravity propone: '+s['ahora'][0].lower()+s['ahora'][1:],'medido':' '.join(x for x in((e+'.') if e else '',op,'Coste, a ojo: '+k[0].lower()+k[1:] if k else '') if x),'estado':'propuesta','tareas':s['tareas']}})
E=json.load(open(A+'/estado.json'));T=max([p.get('hasta') or p.get('desde') or '' for p in d['equipo']])
m=dict(id='isla',clase='sitio',ia='claude',color='#b79ad0',trabajo='La isla',lema='poblados y ciudades',titulo='Tres poblados y tres ciudades viejas',estado='nota',desde=T,hace='Los tres poblados que te gustaron ya tienen su sitio en la isla. Las tres ciudades viejas se están rehaciendo como ruinas.',falta='. '.join(x.rstrip('.') for x in d.get('falta',[]))+'.',necesita='Mira cada sitio, toca la foto donde cambiarías algo y dilo.',medios=M)
m['oficio']=next((x.get('oficio','') for x in E['mesas'] if x.get('id')=='isla'),'')
E['mesas']=[x for x in E['mesas'] if x.get('id')!='isla']+[m];open(A+'/estado.json','w').write(json.dumps(E,ensure_ascii=False,indent=1)+'\n')
q=[{k:v for k,v in p.items() if v!=''} for p in d['equipo']];print(json.dumps(q,ensure_ascii=False,indent=1))
