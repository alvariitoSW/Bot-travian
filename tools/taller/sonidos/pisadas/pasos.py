import json,os,subprocess,re,sys,csv
from concurrent.futures import ThreadPoolExecutor as TP
E={'arena':[321841,321848,335181,238360,74924],'mojada':[378708,378707,48248],'tierra':[278927,278928,278925,278926,429802,422854,213307,403164,266597,321860],'camino':[353799,398778,321847,331703,422743],'hierba':[426315,413036,167157,85603,155920,362249,127955,9907,157037,31153,370931,335176],'hojas':[259697,179339,264470,319206],'roca':[273102,273112,273104,197401,422756,422762,340454,34254,173596],'madera':[273395,273398,403600,51145,369639,369638,273396],'agua':[189229,352347,109083,398341,398345,321594,270423],'barro':[85604,30934]}
D={}
for n in('dev','eval'):
    for k,v in json.load(open(n+'_clips_info_FSD50K.json')).items():D[k]=dict(v,parte=n)
def baja(a):
    c,i=a;i=str(i);f=f'pasos/{i}.wav'
    if i not in D:return i,'NO ESTA'
    if not os.path.exists(f) or os.path.getsize(f)<5000:
        for _ in range(3):
            subprocess.run(['curl','-sL','-m','50','-o',f,f"https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{D[i]['parte']}/{i}.wav"])
            if os.path.exists(f) and os.path.getsize(f)>5000:break
    return i,os.path.getsize(f)//1000 if os.path.exists(f) else 'FALTA'
if __name__=='__main__':
    os.makedirs('pasos',exist_ok=True)
    with TP(8) as p:print(list(p.map(baja,[(c,i) for c in E for i in E[c]])))
    for k,v in D.items():
        t=(v['title']+' '+' '.join(v['tags'])+' '+v['description']).lower()
        if re.search(r'wet sand|shallow water|wading|walking in water|walk.{0,20}(in|through) (the )?(water|stream|river|sea)|splash.{0,15}feet',t) and '-nc' not in v['license'] and 'sampling' not in v['license']:print(k,v['license'][-14:],v['title'][:50],'|',v['description'][:120].replace('\n',' '))
