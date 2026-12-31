"""Cuenta en las cuatro piezas las células: contorno en grados de la escala, sin repetidas ni octavas"""
import json,sys
from frase import linea,nm
from collections import Counter,defaultdict
G={2:0,4:1,5:2,7:3,9:4,11:5,10:5,0:6};TOT=defaultdict(Counter);D={}
for f in('tema1-other','tema2','calma1','calma2'):
    o=[(a[0],a[1],a[2]) for a in linea(json.load(open(f+'.json'))) if a[2]%12 in G];q=[]
    for a in o:
        if q and q[-1][2]%12==a[2]%12:q[-1]=(q[-1][0],a[1],q[-1][2]);continue
        q.append(a)
    D[f]=q
    for k in(3,4,5):
        for i in range(len(q)-k+1):
            if q[i+k-1][0]-q[i][0]<14:TOT[k][tuple(G[x[2]%12] for x in q[i:i+k])]+=0;TOT[k][tuple(G[x[2]%12] for x in q[i:i+k])]+=1
L='Re Mi Fa Sol La Si Do'.split()
for k in TOT:print(k,[('-'.join(L[d] for d in s),n) for s,n in TOT[k].most_common(14)])
for c in([0,3,4],[4,3,2,1],[3,2,1],[6,0,2,1,0],[2,1,0]):
    print('-'.join(L[d] for d in c),{f:[round(q[i][0]) for i in range(len(q)-len(c)+1) if [G[x[2]%12] for x in q[i:i+len(c)]]==c] for f,q in D.items()})
