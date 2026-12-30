# escena | referencias | direcciones | texto  -> una lista por tandas
D='es4/a_dav_%d.wav';MI,PA,DO='es4/ref_miedo.wav','es4/ref_panico.wav','es4/ref_dolor.wav'
S={
'H1':([D%3,D%1,DO],["a shipwreck survivor speaking to himself at dawn, hoarse, salt-dry throat, slow, numb, then bitter dark irony with half a laugh that breaks","exhausted man, low close voice, holding back tears, pausing to swallow, grim humour at the end","drained, voice almost gone, then a flash of rage at the sea, then resignation"],
 "Yo era uno de ellos. El mar me quitó el barco. Me quitó... a mis amigos. A mí me dejó. Todavía no sé si fue por pena... o por mala puntería."),
'H2':([D%3,D%2,DO],["practical, tired man talking while he works, short of breath, almost proud, then his voice drops and cracks with grief","low, intimate, warm, then suddenly dark and haunted","a man teaching himself to survive, dry and firm, then a trembling whisper"],
 "Aquí se aprende pronto. El agua, antes que el hambre. El fuego, antes que la noche. Y a los muertos... hondo. Hay que enterrarlos hondo."),
'H3':([MI,MI,PA],["whispering, frozen with terror, barely breathing, realizing something horrible","trembling whisper, tears in the eyes, disbelief and dread","shaking breath, choked whisper, horror"],
 "No... No puede ser. A ese... lo enterré ayer. Con estas manos... lo enterré ayer."),
'H4':([PA,PA,MI],["screaming in fury and terror, voice tearing, fighting for his life, sobbing","desperate roar, hysterical, crying with rage","shouting at a monster that stole his dead friend's voice, voice breaking"],
 "¡Cállate! ¡Cállate! ¡No uses su voz! ¡No uses su voz!"),
'H5':([PA,PA,DO],["screaming at the stormy sea, desperate, begging, voice breaking","shouting with all his strength against the wind, furious and innocent, then pleading","crying out, hoarse, begging a god"],
 "¡Yo no fui! ¡Yo no le hice nada! ¡Yo solo quiero volver a mi casa!"),
'H6':([D%1,D%3,DO],["by the fire at night, tender, homesick, very quiet, voice wavering on the last word","a tired soldier confessing a small wish, almost ashamed, soft smile, tears","intimate, fragile, slow"],
 "Yo no quiero ver el fin del mundo. Quiero ver... mi casa."),
'Z':([D%1,MI,D%0],["calling softly from the dark, friendly but wrong, hollow, too slow, empty of feeling","weak voice calling for help from far away, eerie, flat, unnatural pauses","gentle, pleading, uncanny, cold"],
 "Eh... Eh. Soy yo. Ayúdame. Tengo frío."),
'V':(['es4/r_hermano_1.wav']*2+['es4/r_chico_1.wav'],["calling softly from the dark, friendly but wrong, hollow, too slow, freezing, shivering","a wounded young man begging for help in the night, weak, trembling, eerie","uncanny, pleading, cold and empty"],
 "Eh... Eh. Soy yo. Ayúdame. Tengo frío."),
'P':(['']*4,["an ancient sea god, enormous very deep male bass voice, slow, cold fury held back, grieving father, speaking close and quiet","a giant old father, abyssal bass, gravelly, contained rage, terrifying calm, whispering at the end","immense dark voice, slow like the tide, wounded, contemptuous, very low pitch","very deep hoarse old man, menacing, sorrowful, long pauses"],
 "Mi hijo tenía un ojo. Uno. Y vinisteis... a por él. ... Eso me dicen todos. Abajo."),
'K':(['']*4,["a young king of thirty, bright seductive voice, gentle, smiling, dangerously calm, dreamer","charismatic young man, warm clear voice, intimate, fascinated, half smiling","young commander, soft hypnotic voice, visionary, certain","young noble man, velvety low voice, curious like a child"],
 "¿Y si están... en el mismo sitio? Un día más. Dadme... un día más."),
}
AR=['hq/ar%s.wav']
A={
'A1':"Tuve un alumno. Trece años... y ni una sola pregunta pequeña. Un día me preguntó dónde se acaba el mundo. Y yo... que no lo sabía... contesté. Le dije: detrás de aquella montaña.",
'A2':"Creció. Se hizo rey. Y cruzó la montaña. Detrás... había más mundo. Él sonrió... y siguió andando. Y detrás de él, miles de hombres que no habían preguntado nada.",
'A3':"Hay islas que no puse en ningún mapa. Una donde los caballos lloran. Otra donde se te olvida quién te espera en casa. Y otra que guarda un hombre de bronce... que lleva mil años dando vueltas... y ya no sabe qué guarda.",
'A4':"Le enseñé a no tener miedo de nada. Ojalá... le hubiera enseñado... a volver."}
AD={'A1':["an old teacher remembering a beloved pupil, tender smile, then shame as he confesses a lie","old philosopher, slow, thoughtful, ironic, guilt creeping into his voice"],
'A2':["old teacher telling a wonder with growing awe, then dread and remorse at the end","storyteller, rising intensity, amazed, then grave and sorrowful"],
'A3':["old man telling marvels by the fire, mysterious, enchanted, then deep melancholy","hushed wonder, slow, each island sadder than the last"],
'A4':["an old man who has just learned his pupil is dead, voice breaking, holding back tears, long pauses","devastated, very quiet, trembling, a father's regret"]}
