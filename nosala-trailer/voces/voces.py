import torch,soundfile as sf,sys,os,time
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(3)
m=Qwen3TTSModel.from_pretrained("/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/5ecdb67327fd37bb2e042aab12ff7391903235d3",device_map="cpu",dtype=torch.bfloat16)
EP="Voz de hombre joven, unos veinticinco años, español de España, acento castellano neutro. Voz grave, ronca y cansada, muy cerca del micrófono, casi un susurro. Habla despacio, contenido, con dolor y miedo por dentro, como quien confiesa algo de noche. Tono de narrador de tráiler de cine."
L=[
("ep",EP,"Una vez le salvé la vida a un rey. A mis cinco amigos los mataron a pedradas. De día, esta isla es tranquila. Hay agua. Hay pesca. Casi se me olvida. Pero de noche vienen. Y me llaman por mi nombre. Yo no se lo he dicho a nadie. El rey va a morir. Y solo yo lo sé."),
("nadie","Hombre joven, español de España, exhausto y muerto de frío, responde sin aliento en mitad de una tormenta, con la voz rota.","Nadie."),
("tormenta1","Hombre de treinta años, español de España, voz fuerte y cálida, grita para hacerse oír en una tormenta en el mar, con urgencia.","¿Quién hay ahí? ¿Quién hay ahí?"),
("tormenta2","Hombre de treinta años, español de España, voz fuerte y cálida, grita para hacerse oír en una tormenta en el mar, riéndose a carcajadas al empezar.","¡Ja, ja, ja! ¡Pues agárrate, Nadie!"),
("ep1",EP,"Una vez le salvé la vida a un rey. A mis cinco amigos los mataron a pedradas."),
("ep2",EP,"De día, esta isla es tranquila. Hay agua. Hay pesca. Casi se me olvida."),
("ep3",EP,"Pero de noche vienen. Y me llaman por mi nombre. Yo no se lo he dicho a nadie."),
("ep4",EP,"El rey va a morir. Y solo yo lo sé."),
("oraculo","Voz de mujer mayor, muy grave, solemne y fría, sin emoción humana, como un oráculo antiguo que habla desde el fondo del mar. Muy lenta, con pausas largas. Español de España.","Lo que lo salvó una vez... lo matará."),
("hermolao","Chico de veinte años, español de España, susurra muy cerca del oído, triste y tranquilo, sin aliento, como un muerto que habla con cariño a su mejor amigo.","No vengo a reñirte. Vengo a preguntarte si te dolió."),
("viejo","Anciano de setenta años, voz cascada, cálida y socarrona, cuenta un cuento junto al fuego, disfrutando de cada palabra. Español de España.","¿Quién eres tú?, preguntó el gigante. Y Odiseo, que era muy listo, le dijo: Nadie."),
("nino","Niño de once años, español de España, voz baja, asustado, habla despacio y en serio.","¿Con quién hablabas anoche?"),
("fin","Hombre de treinta años, voz grave con autoridad y miedo, pregunta hacia la oscuridad, muy lento, casi en un susurro. Español de España.","¿Quién hay ahí?"),
("epi","Voz susurrada, aireada, lejana, llama a alguien en la noche alargando las sílabas, triste.","Epímenes... Epímenes..."),
]
qué=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else [l[0] for l in L]
for s in (sys.argv[2].split(',') if len(sys.argv)>2 else ['1']):
    for n,i,t in L:
        if n not in qué:continue
        a=time.time();torch.manual_seed(int(s)*77+len(t))
        w,sr=m.generate_voice_design(text=t,language="Spanish",instruct=i)
        sf.write(f"voz/{n}_{s}.wav",w[0],sr);print(n,s,round(len(w[0])/sr,2),'s en',round(time.time()-a),flush=True)
