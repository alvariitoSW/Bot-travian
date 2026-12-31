// Las pistas: cuándo sale cada una, cuándo se va y cuándo se da por sabida. Aquí no se dibuja nada: corre igual en Node.
//   const P=pistas({di,visto,vel}): di(texto|'') la pone o la quita · visto() → lo ya sabido (se guarda con la partida) · vel() → a cuánto va el jugador
//   P.pide(clave,texto,vale,hecho), en CADA cuadro en que venga a cuento → true el cuadro en que sale
//     vale():  sigue siendo verdad. Sin vale, lo es mientras se siga pidiendo (o sea: mientras siga a mano)
//     hecho(): ya lo ha hecho. Quien ya lo hace no lo necesita: ni sale, ni vuelve
//   P.sabe(clave) · P.aprende(clave) · P.calla(s) · P.ocupa() · P.fuera(): se ha puesto otra frase encima · P.paso(dt), al empezar el cuadro
const {max,min}=Math;
/** dura: lo que se deja para leerla · ocupa: lo que tarda en poder salir otra · alcance: segundos con la cosa a mano para que salga aunque se vaya deprisa · lento: por debajo (m/s) se está mirando, y sale ya
 *  pierde: parpadeos que se perdonan · leida: a partir de aquí se ha podido leer · vuelve: lo que espera la que se cortó · otra: lo que espera la que se leyó y no se hizo · veces: a la segunda leída, se deja de insistir */
export const PISTA={dura:5.4,ocupa:6.6,alcance:.5,lento:.8,pierde:.06,leida:2.2,vuelve:4,otra:45,veces:2};
export function pistas({di,visto,vel=()=>0}){const Q=new Map,K=PISTA;let n=0,t=0,tp=0,va=null;
 const sabe=k=>!!visto()[k],quita=()=>{va=null;tp=min(tp,1);di('')},
  // leída entera, o casi, y no hecha: la que solo cuenta algo ya está sabida; la que pide hacer algo vuelve una vez, y no más
  cuenta=v=>{const q=v.q;if(v.t>=K.leida){q.le++;if(!v.hecho||q.le>=K.veces)visto()[v.k]=1;q.no=t+K.otra}else q.no=t+K.vuelve},P={sabe,/** lo ha hecho: sabida, y si estaba puesta se va */aprende(k){if(!sabe(k))visto()[k]=1;if(va?.k===k)quita()},
  pide(k,tx,vale=null,hecho=null){if(sabe(k))return false;let q=Q.get(k);if(!q)Q.set(k,q={n:-9,t0:0,no:0,le:0});if(q.n<n-1&&t-q.t>K.pierde||q.n<0)q.t0=t;q.n=n;q.t=t;
   if(hecho?.()){P.aprende(k);return false}if(tp>0||va||t<q.no||vel()>K.lento&&t-q.t0<K.alcance)return false;
   di(tx);va={k,q,vale,hecho,t:0,no:0};tp=K.ocupa;return true},
  calla(s=5){tp=max(tp,s)},ocupa:()=>tp>0,fuera(){if(va)cuenta(va);va=null},get puesta(){return va?.k??null},/** capítulo nuevo: lo de antes no estorba */vacia(){va=null;tp=0},
  paso(dt){n++;t+=dt;tp-=dt;if(!va)return;const v=va,q=v.q;v.t+=dt;if(v.hecho?.()){P.aprende(v.k);return}
   v.no=(v.vale?v.vale():t-q.t<=dt*1.5)?0:v.no+dt;const fin=v.t>=K.dura;if(!fin&&v.no<=(v.vale?0:K.pierde))return;cuenta(v);if(fin){va=null;di('')}else quita()}};return P}
/** lo que se aprende haciéndolo: lo que ha pasado en el cuadro (los sucesos de dia.js y faena.js) → la pista que ya sobra */
const HACE={coge:'o_coge',bebe:'o_bebe',capa:'o_capa',golpe:'o_tala'};
export const aprende=(X,e)=>{for(const q of e||[])if(HACE[q.t])X.aprende?.(HACE[q.t])};
