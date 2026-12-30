import json
s=open('son4.py').read()
# trozos de escenas: archivo, ini, fin, toma del montaje, segundo, ganancia, sala
K='sala',-24,.4
P=[('quien_6',0,1.35,'t1',1.35,1,'gruta',-10,0),('nadie_2',.05,.95,'t1',2.95,2,'gruta',-10,0),('agarrate_7',0,2.3,'t2',.85,1.5,'gruta',-10,0),
('O_2',.05,4.6,'t3',.85,-1.5,'nave',-7,.5),
('A_1',0,2.3,'d1',4.05,0,*K),('A_1',2.5,6.5,'l1',1.25,.5,*K),
('B_5',0,2.45,'d2',.9,0,*K),('B_5',2.55,4.22,'j1',.9,0,*K),('B_5',4.3,6.5,'j5',1.5,-.5,*K),
('V_1',.05,3.4,'vas',.6,1,'gruta',-15,.3),('V_1',3.65,6.95,'vas',4.25,1,'gruta',-15,.3),('V_1',7.45,8.4,'vas',8.4,1.5,'gruta',-13,.35),
('N1_1',0,2.05,'n1',1.4,-1,'sala',-20,.45),('N1_1',2.65,5.05,'n3',.85,0,'sala',-20,.45),('N2_1',0,2.85,'n4',.95,0,'sala',-20,.35),
('llama_3',0,2.35,'n3',2.9,-10,'nave',1,0),('llama_3',0,2.35,'n4',2.7,-9,'nave',1,0),('llama_3',0,1.1,'n5',.4,-7,'nave',1,0),('llama_3',1.15,2.35,'n5',1.7,-5,'nave',1,0),
('H_2',0,6.05,'n7',.12,0,'nave',-11,.5),
('nin_3',0,2.45,'g1',1.55,-1,'sala',-26,.2),
('F1_0',1.08,3.7,'h2',.15,2,'sala',-20,.2),('F2_2',1.75,3.7,'h1',.4,5,'sala',-20,.4),
('fin_7',0,2.35,'fin',.75,0,'nave',-8,.4)]
V=[dict(f=f+'.wav',ini=a,fin=b,en=e,t=t,g=g,sala=r,gs=gs,cerca=c) for f,a,b,e,t,g,r,gs,c in P]
for q in V:
    if q['f'].startswith('llama'):q.update(lo=280,pan=-.7 if q['en']=='n3' or q['t']<1 else .7)
json.dump(V,open('voces5.json','w'),ensure_ascii=False,indent=0)
i=s.index('def voz(');j=s.index('e=E\n',i)
nueva='''_nv={}
def voz(f,t,g=0,ini=0,fin=None,sala=None,gs=-14,lo=75,hi=None,pan=0,cerca=0):
    # el volumen se iguala por ESCENA, no por frase: así un susurro sigue siendo susurro y la rabia sube
    x,sr=sf.read(VZ+f);assert sr==SR
    if f not in _nv:
        r=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'));_nv[f]=np.sqrt((x[r>r.max()*.12]**2).mean())
    x=x/_nv[f]*.13
    # compresor suave (2:1) para que lo bajo se oiga sobre la música sin perder el contraste
    r=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'))+1e-5;c=np.clip((r/.13)**-.38,.5,1.9);c[r<.006]=1;c=np.convolve(c,np.ones(4800)/4800,'same');x=x*c
    x=x[int(ini*sr):int(fin*sr) if fin else None].copy();x=fil(x,lo,hi);k=int(.02*SR);x[:k]*=np.linspace(0,1,k);k=int(.12*SR);x[-k:]*=np.linspace(1,0,k)**2
    x=x+.22*fil(x,5500,None);x=np.tanh(x*1.4)/1.4
    if cerca:x=x+cerca*fil(x,None,220)
    vo.pon(x,t,g,pan)
    if sala is not None:
        y=np.concatenate([x,np.zeros(int(3*SR))]);vo.pon(rev(y,sala,gs),t,g)
'''
s=s[:i]+nueva+s[j:]
s=s.replace('/voz4/','/hq/').replace('voces4.json','voces5.json').replace('mezcla4.wav','mezcla5.wav').replace('du=(1-.52*k)','du=(1-.62*k)')
s=s.replace("vo.b*db(6)","vo.b*db(4.5)")
open('son5.py','w').write(s)
