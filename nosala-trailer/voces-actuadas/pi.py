import sys,wave,os
sys.path.insert(0,'/home/user/t/pp')
from piper import PiperVoice,SynthesisConfig as SC
L=["Una vez, le salvé la vida a un rey.","A mis cinco amigos, los mataron a pedradas.","El rey va a morir. Y solo yo lo sé.","¿Quién hay ahí?"]
R="Hace cinco años cruzamos el mar con diez naves. Nadie quiso decirme la verdad, y yo tampoco pregunté. Aquella noche encendimos el fuego en la playa, y el viento traía voces que conocíamos."
for v,s in(('davefx',None),('sharvard',0),('carlfm',None)):
    p=f'/home/user/t/pip/{v}.onnx'
    if os.path.getsize(p)<1000:print('no',v);continue
    V=PiperVoice.load(p)
    for n,t,ls in [(f'{i}',t,1.15) for i,t in enumerate(L)]+[('ref',R,1.1)]:
        with wave.open(f'/home/user/t/es4/p_{v}_{n}.wav','wb') as w:V.synthesize_wav(t,w,syn_config=SC(speaker_id=s,length_scale=ls))
    print(v,'ok')
