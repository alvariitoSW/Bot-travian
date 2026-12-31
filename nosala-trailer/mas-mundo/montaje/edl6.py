# «Más mundo»: montaje. (toma, archivo, desde, cuánto, retoques)
import json,os
T='/home/user/t/';V=T+'mm/v/';MEZ=T+'mezcla6.wav';FPS=24
# la vasija va al paso de la voz (segundos dentro de la toma)
TV=dict(pregunta=8.6,dice=13.4,anda=17.7,entra=22.4,sale=23.5,mas=24.5,sonrie=25.6,rompe=33.2,fin=34)
TI=dict(c=1.0,f=2.6,t=6.5)
NO="eq=brightness=-0.03:contrast=1.04:saturation=.88:gamma=.74,colorbalance=bs=.05:bm=.03:rh=.04"
GI="eq=gamma=1.22:contrast=1.2:saturation=1.25"
S=[('va',V+'vasA.mp4',0,34,{}),
('t0',V+'tor_0.mp4',.5,2.5,dict(tiembla=16)),('t1',V+'tor_1.mp4',1.3,3.9,{}),('t2',V+'tor_2.mp4',.8,2.3,{}),('t3',V+'tor_3.mp4',.7,3.2,{}),
('neg',V+'tor_3.mp4',6.2,4.3,dict(fade='fade=in:0:4,fade=out:{u}:26',fo=26)),
('o1',V+'ori1.mp4',0,4.2,dict(fade='fade=in:0:22')),('o2',V+'ori2.mp4',0,8.4,dict(carta=.5)),
('d1',V+'tar1.mp4',.1,6.9,{}),('d2',V+'tar2.mp4',0,5.0,dict(fade='fade=out:{u}:14',fo=14)),
('n1',V+'noc1.mp4',0,9.0,dict(eq=NO,fade='fade=in:0:20')),
('p1',V+'pelea.mp4',.05,1.6,dict(eq=NO,zoom=(1.12,.75,.6),tiembla=10)),('p2',V+'pelea.mp4',1.95,1.5,dict(eq=NO,zoom=(1.35,.45,.55))),('p3',V+'pelea.mp4',4.7,1.35,dict(eq=NO,zoom=(1.45,.42,.85),tiembla=20)),('p4',V+'pelea.mp4',7.0,1.0,dict(eq=NO,zoom=(1.3,.5,.6))),
('g1',V+'gig.mp4',0,7.4,dict(eq=GI,tiembla=8)),('g2',V+'gig.mp4',7.45,7.5,dict(eq=GI,fade='fade=out:{u}:3',fo=3)),
('al',V+'alba1_0.mp4',.3,5.6,dict(fade='fade=in:0:16')),('vi',V+'vasI.mp4',0,13.2,{}),
('ho',V+'hog.mp4',.5,10.3,dict(eq="eq=contrast=1.22:brightness=.02:saturation=1.15",fade='fade=in:0:10')),('ki',V+'ale.mp4',1.8,6.0,{}),
('ma',V+'alba2.mp4',0,9.4,dict(eq='eq=saturation=.7:contrast=1.04:brightness=-.02',fade='fade=in:0:20,fade=out:{u}:22',fo=22)),('bl','negro',0,2.0,{}),
('ti',V+'tit.mp4',0,7.0,dict(lleno=1)),('st','negro',0,5.3,{}),('cr',V+'cre.mp4',0,5.0,dict(lleno=1))]
if os.path.exists(T+'mon/ajuste6.py'):exec(open(T+'mon/ajuste6.py').read())
E={};C=[];t=0
for n,f,a,d,ex in S:
    d=round(d*FPS)/FPS;E[n]=t;C.append((n,f,round(a*FPS),round(d*FPS),ex));t+=d
TOT=t;E['rug']=E['g1']+4.5
if __name__=='__main__':
    for n,_,_,d,_ in C:print(f'{n:4}{E[n]:7.2f} {d/FPS:5.2f}')
    print('total',TOT)
