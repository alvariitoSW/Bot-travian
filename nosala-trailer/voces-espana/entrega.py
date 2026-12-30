# copia a la carpeta del juego las frases ya hechas: las dos mejores tomas de cada una
import re,glob,shutil,os
D='/mnt/project-files/nosala/etapa3/voces/';os.makedirs(D,exist_ok=True);P={}
for f in('/tmp/fd.log','/tmp/fr.log','/tmp/fe.log','/tmp/fc.log'):
    if os.path.exists(f):
        for l in open(f).read().replace('\r','\n').split('\n'):
            m=re.match(r'(\w+) (\d+) nota ([\d.]+)',l)
            if m:P.setdefault(m[1],{})[int(m[2])]=float(m[3])
            m=re.match(r'=> (\w+)',l)
            if m:P[m[1]]['fin']=1
N={'t_agarrate':'tormenta2','t_ora':'oraculo'}
for k,v in P.items():
    if 'fin' not in v:continue
    n=k[2:] if k.startswith('g_') else N.get(k)
    if k.startswith('x_g_c_quien') or not n or n=='c_quien':continue
    if n=='v3':n='viejo_1'
    o=sorted((s,i) for i,s in v.items() if i!='fin')[:2]
    for j,(s,i) in enumerate(o):
        d=f'{D}{n}_{j+1}.wav' if n!='viejo_1' else f'{D}viejo_{j+1}.wav'
        if not os.path.exists(d):shutil.copyfile(f'/home/user/t/voz3/{k}_{i}.wav',d);print(d,s)
