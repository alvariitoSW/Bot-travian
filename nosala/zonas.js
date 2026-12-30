// Lo que solo existe cerca. Un sitio (la orilla con sus olas, el campamento, una cueva) se monta al acercarte, a raciones de un par de milisegundos, y se tira al alejarte. El mundo, mientras, sigue.
//   zonas.pon({n:'campamento',x,z,entra:220,sale:280,*monta(){…;yield;…;return cosa}})   cosa: {paso?(dt),tira?()}
// Regla de oro: los materiales y las luces se crean al cargar el mundo y se comparten. Un material nuevo a mitad de paseo obliga a la tarjeta a prepararlo, y eso sí es un parón.
const {hypot}=Math;export const zonas=()=>{const Z=[];return{Z,pon(o){Z.push({entra:150,sale:200,...o,cosa:null,g:null});return this},de:n=>Z.find(z=>z.n===n)?.cosa||null,
 paso(x,z,dt=0,ms=2){for(const o of Z){const d=hypot(x-o.x,z-o.z);if(!o.cosa&&!o.g&&d<o.entra)o.g=o.monta();else if(d>o.sale&&(o.cosa||o.g)){o.cosa?.tira?.();o.cosa=o.g=null}
   if(o.g){const f=performance.now()+ms;let s;do s=o.g.next();while(!s.done&&performance.now()<f);if(s.done){o.cosa=s.value||{};o.g=null}}o.cosa?.paso?.(dt)}},
 /** todo ya, sin raciones: al empezar */ya(x,z){for(const o of Z)if(!o.cosa&&hypot(x-o.x,z-o.z)<o.entra){const g=o.g||o.monta();let s;do s=g.next();while(!s.done);o.cosa=s.value||{};o.g=null}}}};
