"""Oído automático: audiobox-aesthetics (Meta, CC BY 4.0). PQ calidad de producción, CE cuánto gusta oírlo, PC complejidad, CU utilidad; de 1 a 10. Solo sirve para comparar."""
import sys,json
from audiobox_aesthetics.infer import initialize_predictor
import torch,soundfile as sf,numpy as np
p=initialize_predictor()
for f in sys.argv[1:]:
    x,s=sf.read(f,always_2d=True,dtype='float32');n=10*s;r=[]
    for i in range(0,max(1,len(x)-n//2),n*2 if len(x)>90*s else n):
        w=torch.tensor(x[i:i+n].T.copy())
        if w.abs().max()<1e-3:continue
        r.append(p.forward([{'path':w,'sample_rate':s}])[0])
    m={k:round(float(np.mean([a[k] for a in r])),2) for k in('PQ','CE','CU','PC')};print(f.split('/')[-1],m,'CE por tramos',[round(a['CE'],1) for a in r],flush=True)
