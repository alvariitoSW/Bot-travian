"""El antebrazo se retuerce poco a poco, del codo a la muñeca, y no de golpe a la mitad → retoca los pesos de piel.bin y de lid-piel.bin (la de la lucha).   python3 antebrazo.py <datos>
Antes, medio antebrazo giraba casi entero con la mano y el otro medio no: al volver la palma salía un escalón. Va con los repartos de giro de cuerpo.js (giros) y de lid-brazos.js (huesos). Se puede pasar dos veces."""
import sys,json,numpy as np
D=sys.argv[1]+'/';mj=np.array(json.load(open(D+'mov.json'))['juntas'])
ART=['root','spine05','spine03','spine02','neck01','neck03','head','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','clavicle.R','upperarm01.R','lowerarm01.R','wrist.R']
for A in('piel','lid-piel'):
    I=json.load(open(D+A+'.json'));B=bytearray(open(D+A+'.bin','rb').read());g=I['g']['piel'];n=g['n'];hu=I['huesos']
    P=np.frombuffer(B,np.uint16,n*4,g['p']).reshape(-1,4)[:,:3]*np.array(g['e'])+np.array(g['mi'])
    SI=np.frombuffer(B,np.uint8,n*4,g['si']).reshape(-1,4).copy();SW=np.frombuffer(B,np.uint8,n*4,g['sw']).reshape(-1,4).copy();F=np.zeros((n,256))
    for k in range(4):F[np.arange(n),SI[:,k]]+=SW[:,k]/255
    tocados=np.zeros(n,bool)
    for l in 'LR':
        a,b=mj[ART.index('lowerarm01.'+l)],mj[ART.index('wrist.'+l)];s=((P-a)@(b-a))/((b-a)@(b-a));h=[hu.index(x+'.'+l) for x in('lowerarm01','lowerarm02','wrist')];m=F[:,h].sum(1)
        x=[0,.22,.72,1.];w=np.stack([np.interp(s,x,[1,1,0,0]),np.interp(s,x,[0,0,1,0]),np.interp(s,x,[0,0,0,1])],1);ok=(m>0)&(s<1.05);w/=w.sum(1,keepdims=1)
        for c in range(3):F[ok,h[c]]=w[ok,c]*m[ok]
        tocados|=ok
    o=np.argsort(-F,1)[:,:4];w=np.take_along_axis(F,o,1);w/=w.sum(1,keepdims=1);q=np.floor(w*255).astype(int);q[:,0]+=255-q.sum(1)
    SI[tocados]=o[tocados];SW[tocados]=q[tocados];B[g['si']:g['si']+n*4]=SI.tobytes();B[g['sw']:g['sw']+n*4]=SW.tobytes();open(D+A+'.bin','wb').write(B);print(A,'puntos retocados',tocados.sum())
