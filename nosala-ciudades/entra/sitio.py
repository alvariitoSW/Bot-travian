import json,struct,os
from PIL import Image
C='../relevo/rama/nosala-ciudades/base/nosala/osc/'
def lee(C,caja=None):
    b=open(C+'bin/i_grk.bin','rb').read();n=struct.unpack('<I',b[:4])[0];I=json.loads(b[4:4+n])['IDX'];L=json.load(open(C+'ideas/griego/puestas.json'))['L']
    return [[o[0],round(o[1],1),round(o[2],1),round(o[3],1),round(I[o[0]]['r']*o[5]*.8,1),i] for i,o in enumerate(L) if x0-30<o[1]<x0+l+30 and z0-30<o[3]<z0+l+30 and not o[0].startswith('vid_')]
D=json.load(open('nodos.json'));P=D['n']
x0,x1=min(p[0] for p in P)-9,max(p[0] for p in P)+9;z0,z1=min(p[2] for p in P)-9,max(p[2] for p in P)+9;l=max(x1-x0,z1-z0);x0=max(440,min((x0+x1-l)/2,570-l));z0=max(-25,min((z0+z1-l)/2,105-l))
k=1000/130;Image.open('planta.jpg').crop([int((x0-440)*k),int((z0+25)*k),int((x0+l-440)*k),int((z0+l+25)*k)]).resize((720,720)).save('visor/plano.jpg',quality=84)
pz=lee(C)
N=dict(lagar='el lagar',torre_labranza='la torre de labranza',era='la era',colmenas='las colmenas',casa_tejada='una casa con tejas',casa_rasa_a='una casa en los cimientos',casa_rasa_b='una casa en los cimientos',casa_rasa_c='una casa en los cimientos',casa_media_a='una casa a medio caer',casa_media_b='una casa a medio caer',casa_media_c='una casa a medio caer',casa_media_d='una casa a medio caer',casa_portal='una casa con portal',casa_columnas='una casa con columnas',casa_entera='una casa entera',torre_casa='la torre',patio_medio='un patio a medio caer',patio_en_pie='un patio en pie',escombro='un montón de escombro',escombro_chico='un montón de escombro',roca='una roca',losas='las losas del suelo',losas_nuevas='el empedrado nuevo',murete='un murete',murete_roto='un murete roto',terraza='un muro de terraza',terraza_rota='un muro de terraza',bancal='un muro de bancal',bancal_alto='un muro de bancal',tajo_cornisa='la cornisa del corte del monte',tajo_cuarto='un cuarto abierto del monte',tajo_portico='un pórtico del corte del monte',tajo_fachada='una fachada del corte del monte',tajo_quemado='la capa quemada del monte',tajo_lleno='el muro del corte del monte',tajo_doble='una fachada doble del monte',tabique_roto='un tabique roto',esquina_rota='una esquina rota',sillares_caidos='unos sillares caídos',sillar_alto='un sillar',tambor_suelto='un tambor de columna',anillo='un anillo del pozo',anillo_roto='un anillo roto del pozo',estela='una estela',estela_rota='una estela rota',banco='un banco',tinaja='una tinaja',tinaja_rota='una tinaja rota',pozo='el pozo',pedestal='un pedestal',templo='el templo',estoa_en_pie='el pórtico de la plaza',estoa_caida='el pórtico caído',altar='el altar',columna_caida='una columna caída',gran_columna_caida='la gran columna caída',columna_corta='una columna rota',fuente='la fuente',puerta='la puerta',ojo='el ojo del monte',tubo_a='el pozo partido',tubo_b='el pozo partido',tubo_c='el pozo partido')
Z=[['en la calle',463,15],['en la calle',474,25],['en la calle',483,36],['junto a la fuente',478,36],['en la plaza',500,50],['en la plaza',513,64],['en la plaza',494,72],['junto al pórtico',485,76],['al pie del monte',531,75],['al pie del monte',527,55],['a la entrada del barrio azul',512,27],['en el barrio azul',528,8],['en el barrio azul',540,15]]
V=json.loads(os.environ.get('VER','[{"id":"base","titulo":"la de ahora"}]'))
# «ciudad»: la carpeta nosala-ciudades de esa versión; sus piezas llevan otro número
for v in V:
    if 'ciudad' in v:v['piezas']=lee(v.pop('ciudad')+'/base/nosala/osc/')
    # «empedrado»: puntos seguidos cuyo suelo es una sola obra y no piezas sueltas; un redondel por metro para que «Señalar» lo nombre
    if 'empedrado' in v:
        e=v.pop('empedrado')
        for a,b in zip(e,e[1:]):
            p,q=P[a],P[b];n=max(1,round(((p[0]-q[0])**2+(p[2]-q[2])**2)**.5))
            v['piezas']+=[['losas_nuevas',round(p[0]+(q[0]-p[0])*i/n,1),round(p[1]+(q[1]-p[1])*i/n,1),round(p[2]+(q[2]-p[2])*i/n,1),2.6,a] for i in range(n)]
json.dump(dict(id='monte-partido',titulo='El Monte Partido',lado=96,nodos=[[p[0],round(p[1]+1.62,2),p[2]] for p in P],caminos=D['e'],piezas=pz,nombres=N,zonas=Z,versiones=V,plano=dict(x=round(x0,2),z=round(z0,2),l=round(l,2)),empieza=json.loads(os.environ.get('EMPIEZA','{"nodo":0,"yaw":2.37}'))),open('visor/sitio.json','w'),ensure_ascii=False,separators=(',',':'));print(len(pz),x0,z0,l,{o[0] for o in pz}-set(N))
