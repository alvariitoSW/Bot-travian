import json,sys,numpy as np
N='Do Do# Re Mib Mi Fa Fa# Sol Lab La Sib Si'.split();nm=lambda p:N[p%12]+str(p//12-1)
def linea(L,lo=60,vmin=.4):
    """la voz de arriba: nota con más peso y altura en cada ataque"""
    L=[n for n in L if n[2]>=lo and n[3]>=vmin and n[1]-n[0]>.12];L.sort();o=[]
    for n in L:
        if any(m is not n and m[0]<=n[0]+.05 and m[1]>n[0]+.1 and m[2]>n[2] and m[3]>=n[3]-.12 for m in L if abs(m[0]-n[0])<6):continue
        if any(m is not n and m[3]>.3 and (n[2]-m[2]) in(12,19,24) and abs(m[0]-n[0])<.06 and m[3]>n[3] for m in L if abs(m[0]-n[0])<.1):continue
        if o and n[0]-o[-1][0]<.07:
            if n[2]>o[-1][2]:o[-1]=n
            continue
        if o and n[2]==o[-1][2] and n[0]-o[-1][1]<.03 and n[3]<o[-1][3]-.1:o[-1]=[o[-1][0],n[1],n[2],o[-1][3]];continue
        o.append(n)
    return o
if __name__=='__main__':
    from collections import Counter
    for f in sys.argv[1:]:
        o=linea(json.load(open(f)));iv=[b[2]-a[2] for a,b in zip(o,o[1:])];print(f,len(o));print(' '.join(f'{a[0]:.1f}:{nm(a[2])}' for a in o[:110]))
        for k in(7,6,5,4):
            c=Counter(tuple(a[2] for a in o[i:i+k]) for i in range(len(o)-k) if len(set(a[2] for a in o[i:i+k]))>=min(4,k-1));print(k,[(' '.join(map(nm,s)),n) for s,n in c.most_common(5) if n>1])
