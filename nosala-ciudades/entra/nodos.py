import json,heapq,numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
d=json.load(open('planta.json'));N=d['N'];L=d['L'];a=np.array(d['h']).reshape(N,N,2);h=a[...,0];g=a[...,1];p=L/N
gy,gx=np.gradient(g,p);cu=np.hypot(gx,gy);mal=nd.binary_opening(h>.42,iterations=1)|(h>1.2)|(cu>1.25);D=nd.distance_transform_edt(~mal)*p
q=lambda P:(int(P[1]*N/1000),int(P[0]*N/1000))
def camino(A,B):
    A,B=q(A),q(B);T={A:0};pa={};H=[(0,A)]
    while H:
        c,n=heapq.heappop(H)
        if n==B:break
        if c>T[n]+1e-9:continue
        for i in(-1,0,1):
            for j in(-1,0,1):
                m=(n[0]+i,n[1]+j)
                if m==n or not(0<=m[0]<N and 0<=m[1]<N) or (D[m]<.28):continue
                k=c+np.hypot(i,j)*p*(1+3*max(0,1.6-D[m])**2)
                if k<T.get(m,1e9):T[m]=k;pa[m]=n;heapq.heappush(H,(k,m))
    if B not in pa:print('sin paso',A,B);return[]
    R=[B]
    while R[-1]!=A:R.append(pa[R[-1]])
    return R[::-1]
RU=[[(178,308),(300,412),(372,575),(470,600),(545,612)],[(545,612),(560,690),(500,745),(412,752),(382,772),(330,785)],[(560,690),(640,740),(705,790)],[(640,740),(640,640)],[(545,612),(620,560)],[(470,600),(475,500),(470,420),(560,400),(605,400)],[(605,400),(590,345),(660,250),(688,231),(735,240),(765,300),(800,350)]]
P=[]
for w in RU:
    c=[]
    for A,B in zip(w,w[1:]):c+=camino(A,B)
    s=0;u=None
    for k,n in enumerate(c):
        if u is not None:s+=np.hypot(n[0]-u[0],n[1]-u[1])*p
        u=n
        if k==0 or s>=4.6 or k==len(c)-1:
            if all(np.hypot(n[0]-m[0],n[1]-m[1])*p>(3.3) for m in P):P.append(n)
            s=0
def libre(A,B):
    n=int(np.hypot(A[0]-B[0],A[1]-B[1])*2)+1
    return all(D[int(round(A[0]+(B[0]-A[0])*t/n)),int(round(A[1]+(B[1]-A[1])*t/n))]>.22 for t in range(n+1))
E=[(i,j) for i in range(len(P)) for j in range(i) if np.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])*p<7.6 and libre(P[i],P[j])]
im=Image.open('planta.jpg').convert('RGB');dr=ImageDraw.Draw(im);s=1000/N
for i,j in E:dr.line([P[i][1]*s,P[i][0]*s,P[j][1]*s,P[j][0]*s],fill=(0,255,255),width=2)
for i,n in enumerate(P):dr.ellipse([n[1]*s-7,n[0]*s-7,n[1]*s+7,n[0]*s+7],fill=(255,40,40));dr.text((n[1]*s+8,n[0]*s-6),str(i),fill=(255,255,255))
im.crop((120,180,820,880)).resize((1050,1050)).save('nodos.jpg')
lab=list(range(len(P)))
def f(x):
    while lab[x]!=x:x=lab[x]
    return x
for i,j in E:lab[f(i)]=f(j)
print(len(P),len(E),'grupos',len({f(i) for i in range(len(P))}))
json.dump(dict(n=[[round(d['X0']+(n[1]+.5)*p,2),round(float(g[n]),2),round(d['Z0']+(n[0]+.5)*p,2)] for n in P],e=E),open('nodos.json','w'))
