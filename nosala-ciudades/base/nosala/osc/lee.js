/** lee bin/<nombre>.bin → {P,N,A,E (sol 1 y 2),R (u, v, fuerza),I} */
export const lee=async n=>{const b=await(await fetch('/nosala/osc/bin/'+n+'.bin?'+Date.now())).arrayBuffer(),[c,t]=new Uint32Array(b,0,2);let o=8;const F=k=>{const a=new Float32Array(b,o,c*k);o+=c*k*4;return a};const r={P:F(3),N:F(3),A:F(1),E:F(2),R:F(3)};r.I=new Uint32Array(b,o,t);return r};
