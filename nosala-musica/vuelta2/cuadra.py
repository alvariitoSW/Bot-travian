"""Comprueba la partitura: ninguna nota larga de la melodía roza a medio tono con el acorde; cuánto manda la melodía sobre el fondo; contorno y repetición."""
import re,temas as TE;from orquesta import *
import inspect
def mira(nom,ME,AC,b0):
    L=[];b=b0
    for l in ME:
        N,d=TE.notas(l);L+=[(b+t,q,m) for t,q,m in N];b+=d
    mal=[]
    for t,d,m in L:
        for (a,q,c,_) in AC:
            if a<=t<a+q and d>=1.5 and any((m-x)%12 in(1,11) for x in TE.C(c)):mal.append((t,m,c))
    s=[y[2]-x[2] for x,y in zip(L,L[1:])];print(nom,'notas',len(L),'ámbito',max(m for *_,m in L)-min(m for *_,m in L),'por grados',round(np.mean([abs(k)<=2 for k in s]),2),'salto mayor',max(map(abs,s)),'roces largos',mal)
src=inspect.getsource(TE.nosala);ex={}
for v in('AA','B','Z','A1','BV'):exec('from orquesta import *\n'+re.search(rf"(?<![A-Z]){v}=(\[.*?\]|'.*?')(?=[;\n])",src).group(0),ex)
seq=[('d-a-e','d2')]*2+ex['AA']+ex['B']+ex['Z'];AC=[(i*4,4,a,b) for i,(a,b) in enumerate(seq)];mira('nosala A',[ex['A1']],AC,8);mira('nosala B',[ex['BV']],AC,40)
