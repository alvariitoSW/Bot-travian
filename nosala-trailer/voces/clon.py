import torch,soundfile as sf,glob,time
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(3);torch.manual_seed(5)
m=Qwen3TTSModel.from_pretrained(glob.glob('/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-Base/snapshots/*')[0],device_map="cpu",dtype=torch.bfloat16)
x,sr=sf.read('voz/ep_1.wav');sf.write('voz/ref.wav',x[:int(5.6*sr)],sr)
p=m.create_voice_clone_prompt(ref_audio='voz/ref.wav',ref_text="Una vez le salvé la vida a un rey. A mis cinco amigos los mataron a pedradas.",x_vector_only_mode=False)
for i,t in enumerate(["Nadie...","Me llamo... Nadie.","Nadie."]):
    w,sr=m.generate_voice_clone(text=t,language="Spanish",voice_clone_prompt=p);sf.write(f'voz/yo_{i}.wav',w[0],sr);print(i,len(w[0])/sr,flush=True)
