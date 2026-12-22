/* AQVILA · OB-P1 · Las tropas del motor único (js/batalla/). Cada tropa son SEIS números, como en Rome II (ingeniería inversa:
   gobierno/estudios/IR-rome2-motor-lucha.md): ataque, defensa, armadura, daño, perforante y carga. Sin pantalla: corre en Node.
   ataque/defensa: 0–100, se restan para dar la probabilidad de entrar (motor.js acierto()).
   armadura: 0–100, cuánto del daño normal se come (el perforante pasa siempre).
   daño, perforante: por golpe, en centésimas de la vida de un hombre.
   carga: lo que suma al empuje y al primer golpe en los primeros segundos de un choque (se apaga en 10 s).
   Las cifras son licencia de juego; lo que se dice del arma y el escudo, con su fuente. */
export const TROPAS = {
  hastatus: {
    nombre: 'Legionarios', ataque: 43, defensa: 40, armadura: 52, dano: 35, perforante: 14, carga: 18,
    arma: 'gladius', escudo: 'scutum', modelo: 'hastatus', alcance: 1.48, ciclo: 1.02,
    equipo: 'Gladius y escudo largo', golpes: ['estoca_baja','estoca_alta','tajo'],
    habilidad: {id:'muro',nombre:'Muro',dura:10,recarga:13,empuje:1.13,defensa:23,ataque:-5,cubre:true,
      texto:'Cierra los escudos. Absorbe impactos y flechas a costa del ataque.'},
    fuente:'AQVILA · combate.js · gladius y scutum (Polibio 6.23)',
    dictamen:'Equipo del hastatus. Especialización defensiva y cifras de juego.'
  },
  galo: {
    nombre: 'Guerreros galos', ataque: 46, defensa: 33, armadura: 38, dano: 52, perforante: 12, carga: 31,
    arma: 'espada_gala', escudo: 'thureos', modelo: 'galo', alcance: 1.6, ciclo: 1.35,
    equipo: 'Espada larga y escudo oval', golpes: ['tajo','tajo','estoca_alta'],
    habilidad: {id:'furia',nombre:'Furia',dura:7,recarga:14,empuje:1.62,defensa:-10,ataque:18,
      texto:'Lanza una carga brutal. Ganas ataque y empuje, pero abres la guardia.'},
    fuente:'AQVILA · combate.js · espada_gala y thureos (Polibio 2.30)',
    dictamen:'Equipo de inspiración gala. Furia y cifras de juego.'
  },
  triario: {
    nombre: 'Triarios', ataque: 33, defensa: 47, armadura: 60, dano: 30, perforante: 13, carga: 9,
    arma: 'hasta', escudo: 'scutum', modelo: 'triario', alcance: 2.3, ciclo: 1.53,
    equipo: 'Lanza y escudo largo', golpes: ['estoca_baja','estoca_alta'],
    habilidad: {id:'ancla',nombre:'Anclar',dura:9,recarga:11,empuje:1.67,defensa:17,fijo:true,
      texto:'Planta las lanzas. Frenas la carga y resistes mejor, pero dejas de avanzar.'},
    fuente:'AQVILA · combate.js · hasta y scutum (Polibio 6.23)',
    dictamen:'Equipo del triarius. Maniobra y cifras de juego.'
  },
  hoplita: {
    equipo: 'Lanza y escudo redondo', golpes: ['estoca_alta','estoca_baja'],
    habilidad: {id:'falange',nombre:'Falange',dura:14,recarga:9,empuje:1.3,defensa:12,cubre:true,
      texto:'Junta las filas. El bloque avanza más despacio, empuja más y cubre las flechas.'},
    nombre: 'Hoplitas', ataque: 34, defensa: 46, armadura: 55, dano: 34, perforante: 12, carga: 14,
    arma: 'hasta', escudo: 'aspis', modelo: 'hoplita', alcance: 2.4, ciclo: 1.4,
    fuente: 'Tucídides 5.71 (cada hoplita arrima su derecha descubierta al escudo del vecino: la línea deriva a la derecha); Heródoto 9.62 (el empuje, ōthismos, en Platea); Jenofonte, Helénicas 4.3.19 (en Coronea chocan los escudos, empujan, luchan, matan y mueren)',
    dictamen: 'histórico: lanza (dory) y aspis, en filas cerradas que empujan; los seis números: licencia de juego'
  }
};
export const CAMPOS = ['ataque', 'defensa', 'armadura', 'dano', 'perforante', 'carga'];
