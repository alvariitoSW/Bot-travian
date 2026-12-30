import sys,os,time
sys.path.insert(0,'/home/user/t/vp')
from scipy.signal import resample_poly;import torch,soundfile as sf;torch.set_num_threads(4)
from voxcpm import VoxCPM
import json;from voxcpm.model.voxcpm2 import LoRAConfig as LC
q=json.load(open('/home/user/t/vcp/lora/lora_config.json'));q=q.get('lora_config',q);c=LC(**{k:v for k,v in q.items() if k in LC.model_fields});print(c)
m=VoxCPM('/home/user/t/vcp',enable_denoiser=False,optimize=False,device='cpu',lora_config=c,lora_weights_path='/home/user/t/vcp/lora')
sr=m.tts_model.sample_rate;print('listo',sr,flush=True)
if os.environ.get('SINLORA'):m.set_lora_enabled(False)
for l in open(sys.argv[1]):
    if not l.strip():continue
    o,r,cf,se,tx=l.rstrip('\n').split('|');t=time.time();torch.manual_seed(int(se))
    w=m.generate(tx,reference_wav_path=r or None,cfg_value=float(cf),inference_timesteps=int(os.environ.get("PASOS","16")),max_len=260,retry_badcase=False)
    (sf.write(o,w,sr) if os.environ.get("ALTA") else sf.write(o,resample_poly(w,1,2),24000));print(o,round(len(w)/sr,2),'s en',round(time.time()-t),flush=True)
