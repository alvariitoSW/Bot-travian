# ============ mezcla ============
def cur(p):
    p=sorted(p);return 10**(np.interp(np.arange(N)/SR,[a for a,b in p],[b for a,b in p])/20)[:,None]
mu.b*=cur(AUM);fx.b*=cur(AFX)
mub=mu.b+rev(mu.b,SALA,-11);fxb=fx.b+rev(fx.b,GRUTA,-20)
# la voz abre hueco en lo demás
env=np.abs(vo.b).max(1);h=int(.05*SR);en=np.maximum.reduceat(env,np.arange(0,N,h));k=np.zeros(len(en));x=0
for i,a in enumerate(en):
    a=min(1,a/.10);x=a if a>x else x+(a-x)*.07;k[i]=x
k=np.interp(np.arange(N),np.arange(len(k))*h-.06*SR,k);du=(1-.62*k)[:,None];du2=(1-.40*k)[:,None]
B={'mus':mub*du*db(-3),'fx':fxb*du2*db(-3),'voz':vo.b*db(4.5)}
if len(sys.argv)>1:
    for n_,x in B.items():sf.write(f'q_{n_}.wav',x,SR)
m=sum(B.values());m=fil(m,28)
# limitador suave
def lim(m,te):
    p=np.abs(m).max(1);h=240;bl=np.maximum.reduceat(p,np.arange(0,N,h));bl=np.maximum(bl,np.r_[bl[1:],0]);bl=np.maximum(bl,np.r_[0,bl[:-1]]);g=np.minimum(1,te/(bl+1e-9));x=1
    for i in range(len(g)):x=g[i] if g[i]<x else x+(g[i]-x)*.03;g[i]=x
    return np.clip(m*np.interp(np.arange(N),np.arange(len(g))*h,g)[:,None],-te,te)
m=lim(m*db(-.5),.86);sf.write(MEZ,m[:int(TOT*SR)],SR)
for k_ in e:
    pass
print('pico',np.abs(m).max(),'rms',20*np.log10(np.sqrt((m**2).mean())))
