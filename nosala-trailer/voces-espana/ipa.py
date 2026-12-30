# fonemas que se oyen: θ (España) frente a s (latino)
import sys,json,torch,soundfile as sf,numpy as np
from scipy.signal import resample_poly
from math import gcd
from transformers import Wav2Vec2ForCTC
torch.set_num_threads(2)
D='/home/user/t/ipa/';m=Wav2Vec2ForCTC.from_pretrained(D).eval();V={i:c for c,i in json.load(open(D+'vocab.json')).items()}
for F in sys.argv[1:]:
    x,sr=sf.read(F);x=x if x.ndim==1 else x.mean(1);g=gcd(sr,16000);y=resample_poly(x,16000//g,sr//g);y=(y-y.mean())/(y.std()+1e-7)
    with torch.no_grad():P=torch.softmax(m(torch.tensor(y[None],dtype=torch.float32)).logits[0],-1)
    ids=P.argmax(-1).tolist();o=[];l=-1
    for t,i in enumerate(ids):
        if i!=l and i>3:o.append(V[i])
        l=i
    print(F.split('/')[-1],round(len(x)/sr,1),' '.join(o),flush=True)
