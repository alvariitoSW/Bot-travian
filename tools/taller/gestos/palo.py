from PIL import Image,ImageDraw
import numpy as np
def dibuja(L,sal,PA,PIE,BRA,LIM,fk,n=9,e=85):
    W=int(n*2.0*e);H=int(2.1*e);im=Image.new('RGB',(W,H*len(L)),'white');d=ImageDraw.Draw(im)
    for r,(nom,g) in enumerate(L):
        P=fk(g.D,g.r);y0=H*(r+1)-25;d.line([0,y0,W,y0],fill='#999');d.text((5,H*r+3),nom,fill='black')
        for q in range(n):
            i=int(q*(g.F-1)/(n-1));X=lambda p:((p[2]-g.r[i,2]+q*2+1)*e,y0-p[1]*e)
            for j in range(1,len(PA)):d.line([X(P[i,PA[j]]),X(P[i,j])],fill='red' if j in PIE['R'] or j in BRA['R'][:3] else 'blue',width=3)
            for k in LIM:
                a,b=X(g.p[k][i]);z=4 if g.c[k][i]>.5 else 2;d.ellipse([a-z,b-z,a+z,b+z],fill='black' if z==4 else 'orange')
    im.save(sal)
