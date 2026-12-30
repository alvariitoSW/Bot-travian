import torch,soundfile as sf,glob,time,sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(2);H='/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-'
def di(n,x,sr,a):sf.write(f'voz2/{n}.wav',x,sr);print(n,round(len(x)/sr,2),'s en',round(time.time()-a),flush=True)
if sys.argv[1]=='clon':
    m=Qwen3TTSModel.from_pretrained(glob.glob(H+'Base/snapshots/*')[0],device_map="cpu",dtype=torch.bfloat16)
    pe=m.create_voice_clone_prompt(ref_audio='voz/ref.wav',ref_text="Una vez le salvé la vida a un rey. A mis cinco amigos los mataron a pedradas.",x_vector_only_mode=False)
    pv=m.create_voice_clone_prompt(ref_audio='voz/viejo_2.wav',ref_text="¿Quién eres tú?, preguntó el gigante. Y Odiseo, que era muy listo, le dijo: Nadie.",x_vector_only_mode=False)
    for n,p,t in[("e1",pe,"Detrás de esa puerta están mis compañeros. Quieren ver al rey por última vez. Yo guardo la puerta."),
     ("e2",pe,"¿Que cómo he llegado hasta aquí? Mira el agua."),("e3",pe,"Sí. Se lo dije."),("e4",pe,"No. No fue así."),("e5",pe,"No me dejaron hablar."),("e6",pe,"Tampoco."),("e7",pe,"No. No se lo dije. Tuve miedo."),("e8",pe,"Esta vez voy a contarlo bien."),
     ("v1",pv,"Palamedes era el más listo de Troya. Lo acusó un amigo. Y lo mataron a pedradas los suyos."),("v2",pv,"Su hermano no podía decirlo en voz alta. Así que grabó su nombre en los remos, y los fue echando al mar. De uno en uno.")]:
        torch.manual_seed(7+len(t));a=time.time();w,sr=m.generate_voice_clone(text=t,language="Spanish",voice_clone_prompt=p);di(n,w[0],sr,a)
else:
    m=Qwen3TTSModel.from_pretrained(glob.glob(H+'VoiceDesign/snapshots/*')[0],device_map="cpu",dtype=torch.bfloat16)
    A="Chico de dieciocho años, español de España, voz limpia, baja y triste, sin rabia, muy cerca del micrófono. Habla despacio, como quien lleva dos años esperando una respuesta."
    for n,i,t in[("a1",A,"¿Te dieron alguna de estas?"),("a2",A,"Yo no sabía nada. Yo solo me reí en la cena. ¿Se lo dijiste?"),("a3",A,"¿Se lo dijiste?"),("a4",A,"Ya lo sabía. Quería oírtelo a ti."),("s1","Soldado de cuarenta años, voz rota de tanto gritar, desesperado, grita al otro lado de una puerta. Español de España.","¡Dejadnos verlo! ¡Abrid! ¡Dejadnos verlo!")]:
        torch.manual_seed(31+len(t));a=time.time();w,sr=m.generate_voice_design(text=t,language="Spanish",instruct=i);di(n,w[0],sr,a)
    for n,i,t,k in[("a2b",A,"Yo no sabía nada. Yo solo me reí en la cena.",3),("a2c",A,"Yo no sabía nada, Epímenes. Yo solo me reí en la cena, con vosotros.",9)]:
        torch.manual_seed(k);a=time.time();w,sr=m.generate_voice_design(text=t,language="Spanish",instruct=i);di(n,w[0],sr,a)
