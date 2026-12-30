import sys,torch,soundfile as sf,numpy as np
from demucs.apply import apply_model
torch.set_num_threads(4);torch.set_flush_denormal(True)
import json,fractions;from safetensors.torch import load_file;from demucs.htdemucs import HTDemucs
D=sys.argv[1];k=json.loads(json.load(open(D+'/955717e8.json'))['kwargs']);k={a:(fractions.Fraction(b['numerator'],b['denominator']) if isinstance(b,dict) else b) for a,b in k.items()};m=HTDemucs(**k);m.load_state_dict({a:b.float() for a,b in load_file(D+'/955717e8.safetensors').items()});m.eval();print(m.sources,m.samplerate)
for f in sys.argv[2:]:
    x,s=sf.read(f,dtype='float32');w=torch.tensor(x.T.copy());r=w.mean(0);z=(w-r.mean())/r.std()
    with torch.no_grad():o=apply_model(m,z[None],shifts=0,overlap=.15,split=True,num_workers=0)[0]*r.std()+r.mean()
    for n,y in zip(m.sources,o):
        sf.write(f[:-4]+f'-{n}.wav',y.numpy().T,s,subtype='FLOAT');print(f,n,round(float(20*torch.log10(y.pow(2).mean().sqrt())),1),flush=True)
