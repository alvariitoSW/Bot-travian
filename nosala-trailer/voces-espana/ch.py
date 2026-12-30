# python voz3/ch.py es|el  salida.wav|ref.wav|exag|cfg|temp|semilla|texto   (una por línea en stdin)
import sys,os,time,torch,soundfile as sf
os.environ['T3']={'es':'t3_es_es.safetensors','el':'t3_mtl23ls_v3.safetensors'}[sys.argv[1]]
torch.set_num_threads(int(os.environ.get('H','3')))
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C
m=C.from_local('/home/user/t/cbm','cpu');base=m.conds;print('listo',flush=True)
for l in sys.stdin:
    if not l.strip():continue
    o,r,ex,cf,te,se,tx=l.rstrip('\n').split('|');t=time.time();torch.manual_seed(int(se))
    if r:m.prepare_conditionals(r,exaggeration=float(ex))
    else:m.conds=base
    w=m.generate(tx,language_id=sys.argv[1],exaggeration=float(ex),cfg_weight=float(cf),temperature=float(te))
    sf.write(o,w.squeeze().numpy(),m.sr);print(o,round(w.shape[-1]/m.sr,2),'s en',round(time.time()-t),flush=True)
