# «Más mundo»: montaje. (toma, archivo, desde, cuánto, retoques)
import json,os
T='/home/user/t/';V=T+'mm/v/';MEZ=T+'mezcla6.wav';FPS=24
# la vasija va al paso de la voz (segundos dentro de la toma)
TV=dict(pregunta=6.1,dice=11.6,anda=15.1,entra=17.7,sale=18.9,mas=20.1,sonrie=20.9,rompe=27.3,fin=28.1)
TI=dict(c=3.4,f=7.2,t=11.0)
NO="eq=brightness=-0.045:contrast=1.14:saturation=.92:gamma=.86"
S=[('va',V+'vasA.mp4',0,28.1,dict(lleno=1)),
('t0',V+'tor_0.mp4',.5,2.5,dict(tiembla=16)),('t1',V+'tor_1.mp4',1.3,3.9,{}),('t2',V+'tor_2.mp4',.8,2.3,{}),('t3',V+'tor_3.mp4',.7,3.2,{}),
('neg',V+'tor_3.mp4',6.2,4.3,dict(fade='fade=in:0:4,fade=out:{u}:26',fo=26)),
('o1',V+'ori1.mp4',0,5.0,dict(fade='fade=in:0:22')),('o2',V+'ori2.mp4',0,8.4,dict(carta=.5)),
('d1',V+'tar1.mp4',.4,5.2,{}),('d2',V+'tar2.mp4',.2,4.8,{}),
('n1',V+'noc1.mp4',0,9.0,dict(eq=NO,fade='fade=in:0:14')),
('p1',V+'pelea.mp4',.05,1.6,dict(eq=NO,zoom=(1.12,.75,.6),tiembla=10)),('p2',V+'pelea.mp4',1.95,1.5,dict(eq=NO,zoom=(1.35,.45,.55))),('p3',V+'pelea.mp4',4.7,1.35,dict(eq=NO,zoom=(1.45,.42,.85),tiembla=20)),('p4',V+'pelea.mp4',7.0,1.3,dict(eq=NO,zoom=(1.3,.5,.6))),
('g1',V+'gig.mp4',0,7.4,dict(tiembla=8)),('g2',V+'gig.mp4',8.0,6.6,dict(fade='fade=out:{u}:3',fo=3)),
('al',V+'alba1_0.mp4',.3,5.6,dict(fade='fade=in:0:16')),('vi',V+'vasI.mp4',0,17.0,dict(lleno=1)),
('ho',V+'hog.mp4',.6,8.6,dict(zoom=(1.0,.5,.5),fade='fade=in:0:10')),('ki',V+'ale.mp4',1.6,6.0,{}),
('ma',V+'alba1_1.mp4',.5,9.4,dict(eq='eq=saturation=.72:contrast=1.04:brightness=-.02',fade='fade=in:0:20,fade=out:{u}:16',fo=16)),
('ti',V+'tit.mp4',0,7.0,dict(lleno=1)),('st','negro',0,5.0,{}),('cr',V+'cre.mp4',0,5.0,dict(lleno=1))]
if os.path.exists(T+'mon/ajuste6.py'):exec(open(T+'mon/ajuste6.py').read())
E={};C=[];t=0
for n,f,a,d,ex in S:
    d=round(d*FPS)/FPS;E[n]=t;C.append((n,f,round(a*FPS),round(d*FPS),ex));t+=d
TOT=t;E['rug']=E['g1']+4.5
if __name__=='__main__':
    for n,_,_,d,_ in C:print(f'{n:4}{E[n]:7.2f} {d/FPS:5.2f}')
    print('total',TOT)
