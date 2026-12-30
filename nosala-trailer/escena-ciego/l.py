P='mm/P_0.wav';V='es4/r_viejo_1.wav';MI='es4/ref_miedo.wav';HV='mm/iV.wav'
C=[
('c1',P,"a blind giant, an old shepherd alone at night, huge deep hoarse voice, muttering tenderly to a lost ram, scolding it with love, sniffling","Carnero... Carnero mío. ¿Dónde te has metido, tonto? Que hace frío."),
('c2',P,"a blind giant who has just heard a noise, freezes, low and slow, suspicious, sniffing the air","¿Quién hay ahí? ... No. No me digas que es el viento. El viento no respira."),
('c3',P,"a huge blind giant suddenly full of hope, voice trembling with tenderness, almost crying, coaxing","¿Carnero? ¿Eres tú? ... Ven. Ven aquí, bonito. Que no estoy enfadado."),
('c4',P,"a heartbroken blind giant, slowly realizing he has been fooled, voice sinking from tears into cold menace","No... Tú no eres mi carnero."),
('c5',P,"a blind giant hearing the name of the man who burned his eye, stunned whisper, a sob that turns into terrible quiet joy","¿Nadie? ... Nadie. Toda la vida... llevo toda la vida buscándote."),
('c6',P,"a giant roaring with all his lungs, rage and grief, voice tearing","¡Nadie! ¡Nadie!"),
('s1',MI,"whispering to himself in terror, barely breathing, hiding in the grass","Quieto. Quieto... No respires."),
('s2',MI,"terrified whisper, pleading under his breath","No me mires... Si no ve. Es ciego, idiota. Es ciego... No te muevas."),
('s3',MI,"a frightened man answering out loud in a low trembling voice, one word","Nadie."),
('s4',MI,"whispering, horrified, realizing his mistake","No... No. ¿Por qué he dicho eso?"),
]
i=0
for v,cf in(('a',2.0),('b',2.3)):
    for k,r,d,t in C:i+=1;print(f'ci/{k}{v}.wav|{r}|{cf}|{31000+i*71}|({d}){t}')
for k,d,t in((C[2][0],C[2][2],C[2][3]),(C[0][0],C[0][2],C[0][3])):i+=1;print(f'ci/{k}v.wav|{V}|2.0|{31000+i*71}|({d}){t}')
