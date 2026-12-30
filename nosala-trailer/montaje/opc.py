src=open('son3.py').read().split('# ============ A. la tormenta')[0]
exec(src)
T=0;L=[]
for n,fs in((1,['t_ep1','t_ep2','t_ep10','t_ep11']),(2,['o_ep2_1','o_ep2_2','o_ep2_3']),(3,['o_ep3_1','o_ep3_2','o_ep3_3'])):
    a=T;T+=1.1
    for f in fs:
        d=sf.info(VZ+f+'.wav').duration;voz(f+'.wav',T,0,sala=SALA,gs=-22,cerca=.3);T+=d+(.15 if f=='t_ep10' else .45)
    T+=.6;L.append((n,a,T))
N2=int(T*SR);b,_=sf.read('/home/user/t/mon/p_fx.wav');m,_=sf.read('/home/user/t/mon/p_mus.wav');i=int(e_*SR) if 0 else int(E['l1']*SR);g=int(24*SR)
fondo=(b+m)[i:i+g]*db(-9);k=int(SR);w=np.ones(g);w[:k]=np.linspace(0,1,k);w[-k:]=np.linspace(1,0,k);o=np.zeros((N2+2*g,2));j=0
while j<N2:o[j:j+g]+=fondo*w[:,None];j+=g-k
o=o[:N2]+vo.b[:N2]*db(6);o*=min(1,.86/np.abs(o).max());o[-k:]*=np.linspace(1,0,k)[:,None];sf.write('/tmp/opc.wav',o,SR);print(L,T)
open('/tmp/opc.txt','w').write('\n'.join(f'{n} {a:.2f} {b_:.2f}' for n,a,b_ in L))
