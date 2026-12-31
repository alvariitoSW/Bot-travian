// node --test prueba-cielo.mjs · contra Astronomy Engine (valores anotados por hornea-cielo.mjs)
import test from 'node:test';import a from 'node:assert/strict';import {giro,aplica,dirDe,altura,estrellas,astros,figuras}from'./cielo-estrellas.js';
const az=(M,v)=>{const[x,,z]=aplica(M,v);return(Math.atan2(x,-z)*180/Math.PI+360)%360};
test('altura y rumbo de cuatro estrellas, 22 h del día 0',()=>{const M=giro(0,22);for(const[r,d,h,z]of[[75.70,-16.25,21.97,121.49],[57.89,3.69,47.96,114.45],[187.28,32.49,-31.08,12.76],[259.73,38.75,-5.33,317.56]]){const v=dirDe(r,d);a.ok(Math.abs(altura(M,v)-h)<.1,r+' '+altura(M,v));a.ok(Math.abs(az(M,v)-z)<.15,r+' '+az(M,v))}});
test('el sol se pone hacia las 17,3 h',()=>{const s=h=>altura(giro(0,h),astros(0,h).sol.dir);a.ok(s(17)>0&&s(17.6)<0)});
test('cada noche, cuatro minutos antes',()=>{const M=giro(0,22),N=giro(1,22-.0657),v=dirDe(60,10);a.ok(Math.abs(altura(M,v)-altura(N,v))<.05)});
test('la matriz es un giro',()=>{const M=giro(7,23,.7),d=M[0]*(M[4]*M[8]-M[5]*M[7])-M[1]*(M[3]*M[8]-M[5]*M[6])+M[2]*(M[3]*M[7]-M[4]*M[6]);a.ok(Math.abs(d-1)<1e-9)});
test('hay estrellas y cinco figuras',()=>{const e=estrellas(1500);a.equal(e.mag.length,1500);a.ok(e.mag[1499]<5.05,e.mag[1499]);a.equal(figuras.length,5);for(const f of figuras)a.equal(f.g.length,4)});
test('luna llena hacia el día 26',()=>{const f=astros(26,22).luna.fase;a.ok(Math.abs(f-180)<12,f)});
