import json
R='/home/user/t/'
F="Una vez, hace diez años, cinco amigos cruzaron el mar conmigo. Nadie quiso decirme la verdad."
refs=[dict(id='r_'+k,p=R+p,ex=x,n=7,min=2,t=F,**z) for k,p,x,z in[('tor','voz/tormenta1_1.wav',.8,{}),('ora','voz/oraculo_1.wav',.4,{}),('vie','voz/viejo_2.wav',.6,{}),('her','voz/hermolao_2.wav',.5,dict(sus=1)),('nin','voz/nino_2.wav',.5,dict(fm=600)),('fin','voz/fin_2.wav',.5,{}),('nar','voz2/v1.wav',.5,{}),('ant','voz2/a2c.wav',.5,{}),('sol','voz2/s1.wav',.9,{})]]
json.dump(refs,open('refs2.json','w'),ensure_ascii=False)
E='ep'
T=[('t_quien','tor','¿Quién hay ahí? ¿Quién hay ahí?',.9),('t_agarrate','tor','¡Pues agárrate, Nadie!',1.),('t_nadie',E,'Nadie.',.6),('t_ora','ora','Lo que lo salvó una vez, lo matará.',.4),
('t_ep1',E,'Una vez, le salvé la vida a un rey.',.5),('t_ep2',E,'A mis cinco amigos, los mataron a pedradas.',.5),('t_ep3',E,'De día, esta isla es tranquila.',.5),('t_ep4',E,'Hay agua. Hay pesca.',.5),('t_ep6',E,'Casi se me olvida.',.5),
('t_vie1','vie','¿Quién eres tú?, preguntó el gigante.',.7),('t_vie2','vie','Y Odiseo, que era muy listo, le dijo: Nadie.',.7),
('t_ep7',E,'Pero de noche, vienen.',.5),('t_ep8',E,'Y me llaman por mi nombre.',.5),('t_ep9',E,'Yo no se lo he dicho a nadie.',.5),
('t_her1','her','No vengo a reñirte.',.5),('t_her2','her','Vengo a preguntarte si te dolió.',.5),('t_nin','nin','¿Con quién hablabas anoche?',.5),('t_ep10',E,'El rey va a morir.',.5),('t_ep11',E,'Y solo yo lo sé.',.5),('t_fin','fin','¿Quién hay ahí?',.5)]
B=[('b_e1',E,'Detrás de esa puerta están mis compañeros. Quieren ver al rey por última vez. Yo guardo la puerta.',.5),('b_e2',E,'¿Que cómo he llegado hasta aquí? Mira el agua.',.5),('b_e3',E,'Sí. Se lo dije.',.5),('b_e4',E,'No. No fue así.',.6),('b_e5',E,'No me dejaron hablar.',.5),('b_e6',E,'Tampoco.',.6),('b_e7',E,'No. No se lo dije. Tuve miedo.',.5),('b_e8',E,'Esta vez, voy a contarlo bien.',.5),
('b_v1','nar','Palamedes era el más listo de Troya. Lo acusó un amigo. Y lo mataron a pedradas los suyos.',.5),('b_v2','nar','Su hermano no podía decirlo en voz alta. Así que grabó su nombre en los remos, y los fue echando al mar. De uno en uno.',.5),
('b_a1','ant','¿Te dieron alguna de estas?',.5),('b_a2','ant','Yo no sabía nada, Epímenes. Yo solo me reí en la cena, con vosotros.',.5),('b_a3','ant','¿Se lo dijiste?',.5),('b_a4','ant','Ya lo sabía. Quería oírtelo a ti.',.5),('b_s1','sol','¡Dejadnos verlo! ¡Abrid! ¡Dejadnos verlo!',1.)]
json.dump([dict(id=i,p=p,t=t,ex=x,n=8 if len(t)<24 else 6,min=3,**(dict(sus=1) if p=='her' else {}),**(dict(fm=600) if p=='nin' else {})) for i,p,t,x in T+B],open('frases.json','w'),ensure_ascii=False,indent=0)
