# emoción medida: activación, dominio y valencia (0-1), con el modelo de audeering (solo para medir, no va en el juego)
import sys,torch,torch.nn as nn,librosa,soundfile as sf
from transformers import Wav2Vec2Config
from transformers.models.wav2vec2.modeling_wav2vec2 import Wav2Vec2Model,Wav2Vec2PreTrainedModel
torch.set_num_threads(4)
class Cab(nn.Module):
    def __init__(s,c):super().__init__();s.dense=nn.Linear(c.hidden_size,c.hidden_size);s.out_proj=nn.Linear(c.hidden_size,c.num_labels)
    def forward(s,x):return s.out_proj(torch.tanh(s.dense(x)))
from safetensors.torch import load_file
D='/home/user/t/ser';c=Wav2Vec2Config.from_pretrained(D);c.num_labels=3
class M(nn.Module):
    def __init__(s):super().__init__();s.wav2vec2=Wav2Vec2Model(c);s.classifier=Cab(c)
m=M();w=load_file(D+'/model.safetensors')
if any('weight_g' in k for k in w) and not any('weight_g' in k for k in m.state_dict()):w={k.replace('weight_g','parametrizations.weight.original0').replace('weight_v','parametrizations.weight.original1'):v for k,v in w.items()}
r=m.load_state_dict(w,strict=False);assert not [k for k in r.missing_keys if 'masked' not in k],r.missing_keys
m.eval()
def emo(f):
    x,s=sf.read(f);x=x.mean(1) if x.ndim>1 else x;x=librosa.resample(x.astype('float32'),orig_sr=s,target_sr=16000);x=(x-x.mean())/(x.std()+1e-7)
    with torch.no_grad():return m.classifier(m.wav2vec2(torch.tensor(x)[None]).last_hidden_state.mean(1))[0].tolist()
if __name__=='__main__':
    for f in sys.argv[1:]:a,d,v=emo(f);print(f"{f.split('/')[-1]:20} activ {a:.2f} domin {d:.2f} valen {v:.2f}",flush=True)
