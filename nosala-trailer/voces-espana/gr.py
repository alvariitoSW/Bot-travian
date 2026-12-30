# español de España escrito con letras griegas, para que lo lea una voz griega (θ = c/z, χ = j, β, δ, γ)
import re
AC=dict(zip('áéíóú','aeiou'));TI=dict(zip('aeiou','áéíóú'))
def acento(w):# pone la tilde donde se dice
    if re.search('[áéíóú]',w):return w
    nu=[m for m in re.finditer(r'(?:qu|gu)(?=[ei])|[iu]?[aeo][iuy](?![aeiou])|[iu]?[aeo]|[iu]',w) if m.group() not in('qu','gu')]
    if len(nu)<2:
        m=re.search(r'[aeou](?=[iy]$)|(?<=[iu])[aeo]',w);return w if not m else w[:m.start()]+TI[w[m.start()]]+w[m.end():]
    k=nu[-2] if w[-1] in 'aeiouns' else nu[-1];g=k.group();j=next((i for i,c in enumerate(g) if c in 'aeo'),0);p=k.start()+j
    return w[:p]+TI[w[p]]+w[p+1:]
R=[('qu(?=[eiéí])','k'),('gu(?=[eiéí])','g'),('ch','τσ'),('ll','ʝ'),('y$','i'),('y','ʝ'),('c(?=[eiéí])','θ'),('z','θ'),('g(?=[eiéí])','χ'),('j','χ'),('h',''),('ñ','νι'),('c','κ'),('k','κ'),('nd','ντ'),('nv|nb|mb','μπ'),('[bv]','β'),('d','δ'),('g','γ'),('f','φ'),('l','λ'),('m','μ'),('n','ν'),('p','π'),('rr','ρρ'),('r','ρ'),('s$','ς'),('s','σ'),('t','τ'),('x','ξ')]
V={'a':'α','e':'ε','i':'ι','o':'ο','u':'ου','á':'ά','é':'έ','í':'ί','ó':'ό','ú':'ού'}
def pal(w):
    if w=='y':return 'ι'
    w=acento(w).replace('ñi','ní').replace('ñí','ní')
    for a,b in R:w=re.sub(a,b,w)
    o='';
    for i,c in enumerate(w):
        if c=='ʝ':o+='γι' if i+1<len(w) and w[i+1] in 'aeouáéóú' else 'γ';continue
        if c in V:
            q=V[c]
            if i and w[i-1] in 'aeo' and c=='i' and 1:q='ϊ'
            if i and w[i-1] in 'aeo' and c=='í':q='ΐ'
            o+=q
        else:o+=c
    return o
def griego(t):
    t=t.lower();return re.sub(r'(^|[.!?;]\s+)(\w)',lambda m:m.group(1)+m.group(2).upper(),re.sub(r'[a-záéíóúüñ]+',lambda m:pal(m.group()),t.replace('¿','').replace('¡','')).replace('?',';'))
# fonemas esperados, para comparar con lo que se oye
def fon(t):
    t=re.sub('[^a-záéíóúüñ ]','',t.lower());o=[]
    for w in t.split():
        for a,b in[('qu(?=[eiéí])','k'),('gu(?=[eiéí])','g'),('ch','C'),('ll|y(?=.)','J'),('y$','i'),('c(?=[eiéí])','θ'),('z','θ'),('g(?=[eiéí])|j(?=.)','x'),('h',''),('[cq]','k'),('v','b'),('rr','r'),('ñ','n')]:w=re.sub(a,b,w)
        w=w.replace('J','j');o.append(''.join(AC.get(c,c) for c in w))
    return ''.join(o)
if __name__=='__main__':
    for l in['Una vez le salvé la vida a un rey.','¿Quién hay ahí?','Hay agua. Hay pesca.','Preguntó el gigante. Y Odiseo, que era muy listo, le dijo: Nadie.','No vengo a reñirte.','El rey va a morir. Y solo yo lo sé.','Quieren ver al rey por última vez. Ya lo sabía. ¿Se lo dijiste?','Palamedes era el más listo de Troya. Su hermano lo fue echando al mar. ¡Abrid!']:print(griego(l),'|',fon(l))
