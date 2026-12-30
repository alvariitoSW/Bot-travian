// ¿se llega andando a cada cosa? rejilla de 1 m, sin muros que atravesar
import * as N from './nosala-isla.js';N.VISTA.ciudad=true;const {x0,x1,z0,z1}=N.CAJA,W=x1-x0,D=z1-z0,H=new Float32Array(W*D),B=new Uint8Array(W*D),V=new Uint8Array(W*D);
for(let i=0;i<W;i++)for(let j=0;j<D;j++){const x=x0+i,z=z0+j,k=i*D+j;H[k]=N.crudo(x,z);B[k]=N.donde(x,z)&&N.ruina(x,z)>.6?1:0}
const id=(x,z)=>Math.round(x-x0)*D+Math.round(z-z0),Q=[id(97,246)];V[Q[0]]=1;for(let h=0;h<Q.length;h++){const u=Q[h];for(const d of[1,-1,D,-D]){const v=u+d;if(v<0||v>=W*D||V[v]||B[v]||H[v]<-.5||Math.abs(H[v]-H[u])>.9)continue;V[v]=1;Q.push(v)}}
const cerca=(o,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(V[id(o.x+a,o.z+b)])return 1;return 0},f=[];
for(const[t,L,r]of[['sitio',N.SITIOS,8],['hallazgo',N.HALLAZGOS,3],['cueva',N.CUEVAS,6],['estatua',N.ESTATUAS,3],['animal',N.FAUNA,6],['pozo',N.POZOS.map(([x,z])=>({x,z,n:'de barrio'})),3]])for(const o of L)if(!cerca(o,r))f.push(t+' '+(o.n||o.k||'')+' '+Math.round(o.x)+','+Math.round(o.z)+' alto '+N.crudo(o.x,o.z).toFixed(1));
let c=0;for(const q of N.CASAS){let n=0;for(let x=q.x0+3;x<q.x1-2;x++)for(let z=q.z0+3;z<q.z1-2;z++)n+=V[id(x,z)];if(!n){c++;if(c<5)f.push('casa cerrada '+[q.x0,q.z0].map(Math.round))}}
console.log('casas donde no se entra',c,'\nNO SE LLEGA:\n'+f.join('\n'))
