# fabrica las voces: varias tomas por frase, las escucha, y se queda con la que mejor pronuncia.
# python fabrica.py lista.json   [{id,p(personaje/ref),t(texto),ex,cfg,te,n}]
import sys,os,json,time,re,torch,numpy as np,soundfile as sf,librosa
os.environ['T3']='t3_mtl23ls_v3.safetensors';sys.path.insert(0,'/home/user/t/voz3');torch.set_num_threads(4)
from gr import griego,fon
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C
from transformers import Wav2Vec2ForCTC
D='/home/user/t/ipa/';ip=Wav2Vec2ForCTC.from_pretrained(D).eval();VO={i:c for c,i in json.load(open(D+'vocab.json')).items()}
m=C.from_local('/home/user/t/cbm','cpu');print('listo',flush=True)
M=[('aɪ|ai','ai'),('eɪ','ei'),('ɔɪ|oɪ','oi'),('aʊ','au'),('tʃ|ts','C'),('dʒ|ʝ|ʎ|ɟ','j'),('[βbv]','b'),('[ðd]','d'),('[ɣɡg]','g'),('[ɾrɹʁ]+','r'),('[ŋnɲ]','n'),('[ɛeæ]','e'),('[ɪiy]','i'),('[ʊuw]','u'),('[ɔo]','o'),('[ɐaɑəʌ]','a'),('[xhçχɦ]','x'),('[ʃzʒs]','s'),('ː|ˈ|ˌ|ʲ|\u0303|\u0329','')]
def oye(x,sr):
    y=librosa.resample(x,orig_sr=sr,target_sr=16000);y=(y-y.mean())/(y.std()+1e-7)
    with torch.no_grad():ids=ip(torch.tensor(y[None],dtype=torch.float32)).logits[0].argmax(-1).tolist()
    o='';l=-1
    for i in ids:
        if i!=l and i>3:o+=VO[i]
        l=i
    for a,b in M:o=re.sub(a,b,o)
    return o
def dist(a,b):
    P=[j*.9 for j in range(len(b)+1)]
    for i,c in enumerate(a):
        Q=[P[0]+1]
        for j,d in enumerate(b):
            k=0 if c==d else {('θ','t'):.25,('θ','d'):.4,('θ','f'):.3,('θ','s'):2.2,('i','j'):.2,('i','e'):.4,('u','o'):.4,('x','k'):.5,('b','p'):.4,('d','t'):.4}.get((c,d),1);Q.append(min(P[j]+k,P[j+1]+(.9 if c in 'aeiou' else 1),Q[j]+.9))
        P=Q
    return P[-1]/max(4,len(a))
def recorta(x,sr):
    e=np.array([np.sqrt((x[i:i+240]**2).mean()) for i in range(0,len(x),240)]);k=np.where(e>.012)[0]
    return x if not len(k) else x[max(0,k[0]*240-1200):min(len(x),(k[-1]+1)*240+2900)]
L=json.load(open(sys.argv[1]));R='/home/user/t/voz3/';J={};ul=None
for q in L:
    ref=q['p'] if '/' in q['p'] else R+'ref_'+q['p']+'.wav';ex=q.get('ex',.5);W=fon(q['t']);best=None;g=q.get('g') or griego(q['t'])
    m.prepare_conditionals(ref,exaggeration=ex)
    for k in range(q.get('n',5)):
        t=time.time();torch.manual_seed(100*k+7);w=m.generate(g,language_id='el',exaggeration=ex,cfg_weight=[q.get('cfg',.1),0.,.25,.1,0.,.3,.1,.2][k%8],temperature=q.get('te',.7)+.03*(k%3)).squeeze().numpy();w=recorta(w,m.sr)
        h=oye(w,m.sr);d=dist(W,h);_,v,_=librosa.pyin(librosa.resample(w,orig_sr=m.sr,target_sr=16000),fmin=60,fmax=q.get('fm',380),sr=16000);v=float(np.mean(v));dur=len(w)/m.sr;vel=len(W)/dur;s=d+max(0,.42-v)*(.0 if q.get('sus') else .45)+max(0,6-vel)*.03+max(0,vel-14)*.03+(.25 if np.abs(w).max()<.05 else 0)
        f=f"{R}{q['id']}_{k}.wav";sf.write(f,w,m.sr);print(q['id'],k,f'nota {s:.3f} dif {d:.2f} voz {v:.2f} {dur:.1f}s {vel:.0f}f/s en {time.time()-t:.0f}s | {h}',flush=True)
        if best is None or s<best[0]:best=(s,f,h)
        if k>=q.get('min',2) and best[0]<.10:break
    J[q['id']]=dict(nota=best[0],f=best[1],oye=best[2],t=q['t']);w,_=sf.read(best[1]);sf.write(R+(('ref_'+q['id'][2:]) if q['id'].startswith('r_') else q['id'])+'.wav',w,m.sr);json.dump(J,open(sys.argv[1].replace('.json','_ok.json'),'w'),ensure_ascii=False,indent=1);print('=>',q['id'],best,flush=True)
