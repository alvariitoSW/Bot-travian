# El montaje: toma, por dónde empieza y cuánto dura. V = voces (toma, segundos desde su inicio, fichero, recorte, volumen, sala)
T=[('t1',.4,4.4),('t2',0,4.2),('t3',.15,5.6),('d1',.7,6.6),('l1',.1,5.2),('d2',.6,5.0),('j1',.3,4.2),('j3',.3,2.0),('j2',.3,2.4),('l2',.3,3.8),('j5',.2,4.6),
('vas',0,12.6),('n1',.3,4.2),('n2',.1,3.0),('n3',.1,4.2),('n4',.2,4.1),('n5',.5,3.2),('n6',.05,1.45),('v1',0,3.6),('n7',.2,6.0),
('f1',.1,1.5),('f2',.05,1.2),('f4',.05,1.0),('f3',.1,1.2),('f6',.05,1.05),('f5',.2,1.5),('f7',.05,1.1),('f8',.05,1.5),
('g1',.1,6.3),('h2',0,2.5),('h1',.05,2.9),('fin',0,13.0)]
FPS=24
E={}
t=0
C=[]
for n,a,d in T:
    d=round(d*FPS)/FPS;E[n]=t;C.append((n,round(a*FPS),round(d*FPS)));t+=d
TOT=t
if __name__=='__main__':
    for n,_,d in C:print(f'{n:4}{E[n]:7.2f} {d/FPS:5.2f}')
    print('total',TOT)
