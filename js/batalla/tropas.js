/* AQVILA · OB-P1 · Las tropas del motor único (js/batalla/). Cada tropa son SEIS números, como en Rome II (ingeniería inversa:
   gobierno/estudios/IR-rome2-motor-lucha.md): ataque, defensa, armadura, daño, perforante y carga. Sin pantalla: corre en Node.
   ataque/defensa: 0–100, se restan para dar la probabilidad de entrar (motor.js acierto()).
   armadura: 0–100, cuánto del daño normal se come (el perforante pasa siempre).
   daño, perforante: por golpe, en centésimas de la vida de un hombre.
   carga: lo que suma al empuje y al primer golpe en los primeros segundos de un choque (se apaga en 10 s).
   Las cifras son licencia de juego; lo que se dice del arma y el escudo, con su fuente. */
export const TROPAS = {
  hoplita: {
    nombre: 'Hoplitas', ataque: 34, defensa: 46, armadura: 55, dano: 34, perforante: 12, carga: 14,
    arma: 'hasta', escudo: 'aspis', modelo: 'hoplita', alcance: 2.4, ciclo: 1.4,
    fuente: 'Tucídides 5.71 (cada hoplita arrima su derecha descubierta al escudo del vecino: la línea deriva a la derecha); Heródoto 9.62 (el empuje, ōthismos, en Platea); Jenofonte, Helénicas 4.3.19 (en Coronea chocan los escudos, empujan, luchan, matan y mueren)',
    dictamen: 'histórico: lanza (dory) y aspis, en filas cerradas que empujan; los seis números: licencia de juego'
  }
};
export const CAMPOS = ['ataque', 'defensa', 'armadura', 'dano', 'perforante', 'carga'];
