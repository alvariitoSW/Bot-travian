"""Pisadas sueltas, limpias e igualadas, a partir de tomas libres. python3 pisadas.py → pisadas/*.ogg y catalogo.json"""
from oye import *
import json,os,subprocess
# suelo: (cuántas, [(toma, corte grave del detector, limpieza mínima)], grave que se quita, agudo que se deja, dB del conjunto)
P={
'arena':(12,[(321841,120,8),(321848,120,7),(335181,300,7)],90,11000,-1),
'arena-mojada':(8,[(378707,300,5),(48248,150,10)],70,9000,0),
'tierra':(12,[(278926,120,18),(278928,120,18),(422854,120,15)],70,9000,0),
'camino':(12,[(321847,120,14),(353799,120,18)],80,11000,0),
'cesped':(12,[(157037,150,12),(413036,200,8),(370931,150,14)],90,11000,-1),
'campo':(12,[(85603,300,8),(31153,300,6),(319206,200,7)],120,12000,-1),
'hojarasca':(10,[(259697,300,8),(264470,120,18)],110,13000,0),
'roca':(12,[(273112,120,20),(422756,120,15),(422762,120,15)],80,10000,-1),
'madera':(12,[(273398,100,14),(51145,100,20)],55,9000,1),
'agua':(12,[(398341,200,7),(109083,300,8),(352347,300,9),(270423,200,10)],110,12000,1),
'barro':(6,[(30934,80,20),(85604,80,20)],70,10000,0),
'tierra-corre':(10,[(278927,120,14),(278928,120,22)],70,9500,2),
'roca-corre':(10,[(273104,120,20),(273112,120,24)],80,10000,1),
'madera-corre':(10,[(273398,100,18),(369638,100,18)],55,9000,3),
'cesped-corre':(10,[(157037,150,14),(155920,300,8)],90,11000,1),
}
def limpia(x,fuerza=1.):
    """quita el siseo de fondo: aprende el ruido en los trozos más callados"""
    N,H=1024,256;w=np.hanning(N+1)[:-1];y=np.pad(x,N);n=(len(y)-N)//H;F=np.fft.rfft(np.stack([y[i*H:i*H+N]*w for i in range(n)]),axis=1);A=np.abs(F);e=A[4:-4].sum(1);q=np.where(A.sum(1)<=np.percentile(e[e>e.max()*1e-5],15))[0];r=np.median(A[q],0)*1.6*fuerza+1e-9;g=np.clip(1-(r/np.maximum(A,1e-9))**1.5,.06,1)
    k=np.array([.25,.5,.25]);g=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),0,g);g=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),1,g);z=np.fft.irfft(F*g,axis=1)*w;o=np.zeros(len(y));m=np.zeros(len(y))
    for i in range(n):o[i*H:i*H+N]+=z[i];m[i*H:i*H+N]+=w*w
    return (o/np.maximum(m,.1))[N:N+len(x)]
def pesoA(x):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);A=(12194**2*f**4)/((f*f+20.6**2)*np.sqrt((f*f+107.7**2)*(f*f+737.9**2))*(f*f+12194**2)+1e-9)*1.259;return np.fft.irfft(F*A,len(x))
def fuerza(x):
    a=pesoA(x)**2;h=int(.10*R);c=np.convolve(a,np.ones(h)/h,'same');return 10*np.log10(c.max()+1e-12)
def corta(i,lo,mi,g,a):
    x=lee(f'pasos/{i}.wav');p=pasos(x,.22,lo);y=x.mean(0) if x.shape[0]>1 and np.corrcoef(x)[0,1]>.3 else x[np.argmax((x**2).sum(1))];y=filtra(limpia(y),g,a);o=[]
    for t0,tp,t1,db,li in p:
        if li<mi or not .10<t1-t0<.95:continue
        s=y[max(0,int((t0-.012)*R)):int(min(t1+.03,t0+.62)*R)].copy();n=len(s);b=min(int(.10*R),n//2);s[:int(.004*R)]*=np.linspace(0,1,int(.004*R));s[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2;o.append((i,tp,li,fuerza(s),s))
    m=np.median([q[3] for q in o]) if o else 0;return sorted([q for q in o if abs(q[3]-m)<6],key=lambda q:abs(q[3]-m)-.12*q[2])
if __name__=='__main__':
    os.makedirs('pisadas',exist_ok=True);[os.remove('pisadas/'+f) for f in os.listdir('pisadas')];cat={}
    for n,(k,fu,g,a,db) in P.items():
        L=[corta(i,lo,mi,g,a) for i,lo,mi in fu];
        # todas las tomas de un suelo, al mismo color: que al alternarlas no parezca que cambia el micrófono
        fb=np.geomspace(60,14000,28);esp=lambda s:10*np.log10(np.interp(fb,np.fft.rfftfreq(16384,1/R),np.convolve(np.abs(np.fft.rfft(s/np.sqrt((s**2).sum()+1e-12),16384))**2,np.ones(25)/25,'same'))+1e-9)
        ME=[np.mean([esp(q[4]) for q in l[:k]],0) if l else None for l in L];V=[m for m in ME if m is not None];me=np.mean(V,0)
        for c_,l in enumerate(L):
            if not l:continue
            co=np.clip(.75*(me-ME[c_]),-9,7);co-=co.mean()
            L[c_]=[(i,tp,li,(f2:=fuerza(z:=np.fft.irfft(np.fft.rfft(s)*10**(np.interp(np.fft.rfftfreq(len(s),1/R),fb,co)/20),len(s)))),z) for i,tp,li,f,s in l]
        el=[];j=0
        while len(el)<k and any(len(l)>j for l in L):el+=[l[j] for l in L if len(l)>j];j+=1
        el=el[:k];M=[]
        for q,(i,tp,li,f,s) in enumerate(el):
            s=s*10**((-20+db-f)/20);pk=abs(s).max();lim=.7
            if pk>lim:s=np.where(abs(s)>lim*.6,np.sign(s)*(lim*.6+lim*.4*np.tanh((abs(s)-lim*.6)/(lim*.4))),s)
            nm=f'{n}-{q+1:02d}';w=wave.open(f'pisadas/{nm}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((s*32767).astype('<i2').tobytes());w.close()
            subprocess.run(['ffmpeg','-v','error','-y','-i',f'pisadas/{nm}.wav','-c:a','libvorbis','-q:a','4',f'pisadas/{nm}.ogg'],check=True);M.append((i,round(tp,2),round(len(s)/R,2),round(fuerza(s),1),tono(s[None])))
        cat[n]=dict(archivos=[f'{n}-{q+1:02d}.ogg' for q in range(len(el))],tomas=[dict(id=i,autor=D[str(i)]['uploader'],titulo=D[str(i)]['title'],licencia='CC0 1.0' if 'zero' in D[str(i)]['license'] else 'CC BY 3.0') for i in dict.fromkeys(q[0] for q in el)])
        print(n,len(el),[len(l) for l in L],'dur',[m[2] for m in M],'dB',min(m[3] for m in M),max(m[3] for m in M),'hz',np.median([m[4] for m in M],0).astype(int))
    json.dump(cat,open('pisadas/catalogo.json','w'),ensure_ascii=False,indent=1)
