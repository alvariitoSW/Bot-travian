# las improvisaciones: el guion es la base y aquí cada personaje se sale de él. nombre | referencia | actuación | lo que le sale
from lista import D,MI,PA,DO
B='hq/ar0_%d.wav'
I=[
('A1',B%0,"an old teacher thinking aloud, improvising, searching for the words, chuckles, interrupts himself, then quiet shame","Tuve un alumno... Bueno, tuve muchos. Pero ese... Trece años. Se me plantó delante y me dijo: maestro, ¿dónde se acaba el mundo? Y yo... que no lo sabía... le dije: detrás de aquella montaña. Por quitármelo de encima."),
('V',"es4/r_hermano_1.wav","a dead friend calling softly from the dark, too slow, hollow, puzzled, hurt, eerie","Eh... Soy yo. Tengo frío. ¿Por qué... me has tapado la cara?"),
('H3',MI,"whispering to himself in terror, barely breathing, talking himself out of it, then ice cold realization","No. No, no, no. No es él. No es él... Lo enterré ayer. Lo enterré yo."),
('H4',PA,"screaming, sobbing with rage at a monster using his dead friend's voice, voice tearing","¡Que te calles! ¡Que te calles! ¡Esa voz no es tuya! ¡Devuélvesela!"),
('H6',D%3,"by the fire at night, half laughing at himself, very tender, almost ashamed, voice wavering","¿El fin del mundo? Para vosotros. Yo quiero... una tontería. La puerta de mi casa. Que chirría. Eso quiero... oírla."),
('A4',B%0,"an old man who has just learned his pupil is dead, thinking aloud, voice breaking at the end, long pauses","Le enseñé las estrellas... los animales... los versos. A no tener miedo, también. Y a volver... A volver no le enseñé. No se me ocurrió."),
('A2',B%1,"old teacher telling it as if he still cannot believe it, amused awe, then dread and remorse","Y claro... fue a mirar. Con un ejército, fue a mirar. Cruzó la montaña y... más mundo. Otra montaña. Dicen que se rio. Que se rio como un crío... y siguió. Y detrás de él, miles. Miles de hombres que no habían preguntado nada."),
('H1',D%3,"shipwreck survivor alone on a beach talking to himself, hoarse, numb, bitter laugh, voice breaking on the word friends","Yo era uno de esos. El barco... fuera. Mis amigos... mis amigos. Y a mí me escupe aquí. No sé si le di pena... o es que el mar tiene mala puntería."),
('H2',D%3,"man talking to himself while he works, short of breath, scolding himself, dry humour, then dark and haunted","A ver. El agua. Primero el agua, idiota, que de hambre se tarda más. Luego el fuego... antes de que se vaya la luz. Y a los muertos... hondo. Más hondo que eso."),
('P','mm/P_0.wav',"an ancient sea god, abyssal bass, slow, wounded father, contempt, whispering at the end","Mi hijo tenía un ojo. Uno. Y os molestaba. ¿Quién fue? ... Nadie. Siempre es nadie. Abajo."),
('H5',PA,"screaming at the stormy sea, desperate, innocent, voice breaking","¡Que yo no fui! ¡Que fue otro! ¡Otro! ¡Yo solo quiero irme a mi casa!"),
('A3',B%0,"old man reading a sailor's letter by lamp light, delighted, whispering wonders, then melancholy","Me escriben cosas... Un marino me jura que hay una isla donde los caballos lloran. Como personas, dice. Y otra donde comes una flor... y se te olvida tu casa. Y la del hombre de bronce. Mil años dando vueltas... Pobre. Ya no sabrá ni qué guarda."),
('K','mm/K_0.wav',"charismatic young king, smiling, intimate, hypnotic, dangerously calm","¿Y si tu casa está ahí delante? ... Un día más. Venga. Uno."),
('H6b',D%1,"by the fire at night, quiet, matter of fact, then a tiny crack of hope and tears","Mi madre ya habrá quitado mi plato de la mesa. ... No. Qué va. Seguro que lo sigue poniendo."),
('A4b',B%1,"an old man speaking to his dead pupil, very quiet, breaking, tender","Sigue habiendo más mundo, muchacho... Ya puedes volver."),
('H3b',MI,"whispering in terror, trying to stay still, barely any voice","Calla. No es él. Si es él... ¿por qué no parpadea?"),
('H4b',PA,"shouting to give himself courage, terrified, voice breaking, almost crying","¡Ven! ¡Ven aquí! ¡Ven, que te veo! ¡No te tengo miedo! ¡No te tengo miedo!"),
('A1b',B%1,"an old teacher smiling at the memory, playful, then confessing a lie, quiet","Lo preguntaba todo. ¿Quién sujeta el mar? ¿Por qué se mueren las moscas? Trece años tenía. Y una tarde... ¿dónde se acaba el mundo? Mentí. Detrás de esa montaña, le dije. Detrás de esa."),
('Pb','mm/P_0.wav',"an ancient sea god, abyssal bass, very slow, grieving, terrifying tenderness","¿Sabes cómo llora un gigante? Yo sí. Todas las noches lo oigo. Ven... Ven abajo. Que te lo enseño."),
('H1b',D%1,"castaway calling out, then silence, then a broken ironic laugh","Uno de esos miles... era yo. ¡Eh! ¿Hay alguien? ... Nadie. Estupendo. El mar se lo queda todo... y a mí me devuelve."),
('H2b',D%2,"lonely man joking with himself, warm, tired, then suddenly serious and haunted","Hoy he hablado con una cabra. Tenía más razón que yo. Agua, fuego... y a dormir con un ojo abierto. Ah. Y a los muertos... hondo. Hacedme caso. Hondo."),
]
if __name__=='__main__':
    for i,(k,r,d,t) in enumerate(I):print(f'mm/i{k}.wav|{r}|{[2.0,2.2][i%2]}|{12000+i*53}|({d}){t}')
