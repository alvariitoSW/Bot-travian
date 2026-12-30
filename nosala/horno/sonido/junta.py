"""Mete lo de nuevo/ en datos/son.bin y son.json (quitando los fabricados que sustituye) y hace obra.bin/obra.json para el hilo de fabricar."""
import json,subprocess,glob,sys,wave,io
from concurrent.futures import ThreadPoolExecutor as P
D=sys.argv[1]+'/';U=json.load(open('usado.json'));R=48000;PAD=.06
def cod(f,lazo,kb):
    import soundfile as sf,numpy as np
    x,_=sf.read(f,always_2d=True);
    if lazo:n=int(PAD*R);x=np.concatenate([x[-n:],x,x[:n]])
    b=io.BytesIO();sf.write(b,x,R,format='WAV',subtype='PCM_16')
    return subprocess.run(['ffmpeg','-v','error','-i','-','-c:a','libopus','-b:a',f'{kb}k','-vbr','on','-f','ogg','-'],input=b.getvalue(),capture_output=True,check=True).stdout
def kb(n,o):return (72 if n in('lluvia','temporal') else 40) if o['lazo'] else 44
j=json.load(open(D+'son.json.viejo' if False else D+'son.json'));bn=open(D+'son.bin','rb').read();out=bytearray();S={}
juego={n:o for n,o in U.items() if not n.startswith(('obra_','roce_'))};obra={n.replace('obra_',''):o for n,o in U.items() if n.startswith(('obra_','roce_'))}
for n,s in j['s'].items():
    if n in juego or n=='tension':continue
    m=[]
    for p,l in s['m']:m.append([len(out),l]);out+=bn[p:p+l]
    S[n]={**s,'m':m}
def mete(n,o,out,pre=''):
    fs=[f'nuevo/{pre}{n}@{i}.wav' for i in range(o['k'])]
    with P(4) as e:bs=list(e.map(lambda f:cod(f,o['lazo'],kb(n,o)),fs))
    m=[]
    for b in bs:m.append([len(out),len(b)]);out+=b
    r={'m':m,'db':min(6,o['sube']),'real':1}
    if o['lazo']:r['lazo']=[PAD,round(PAD+o['dur_'],5)]
    return r
import soundfile as sf
for n,o in U.items():o['dur_']=sf.info(f'nuevo/{n}@0.wav').frames/R
for n,o in juego.items():
    S[n]=mete(n,o,out)
    if n in 'lena parte muerde conchas chapuz restalla brazada tela_sacude'.split():S[n]['f']=1   # brillo por encima de 11 kHz: se abre entero (los demás, a 24000)
open(D+'son.bin','wb').write(out);json.dump({'v':2,'s':S},open(D+'son.json','w'),separators=(',',':'))
print('son',len(bn),'->',len(out),len(S))
# fabricar: su propio formato [dónde, cuánto, muestras a 24000, colchón]
ob=json.load(open('obra/obra.json'));bo=open('obra/obra.bin','rb').read();o2=bytearray();T={}
for n,s in ob['s'].items():
    if n in obra:continue
    m=[]
    for q in s['m']:m.append([len(o2),*q[1:]]);o2+=bo[q[0]:q[0]+q[1]]
    T[n]={**s,'m':m}
for n,o in obra.items():
    pre='' if n.startswith('roce') else 'obra_';r=mete(n,o,o2,pre);T[n]={'m':[[p,l,round(sf.info(f'nuevo/{pre}{n}@{i}.wav').frames/2),round(PAD*24000) if o['lazo'] else 0] for i,(p,l) in enumerate(r['m'])]}
import os;os.makedirs('obra2',exist_ok=True)
open('obra2/obra.bin','wb').write(o2);json.dump({**ob,'s':T},open('obra2/obra.json','w'),separators=(',',':'));print('obra',len(bo),'->',len(o2),len(T))
