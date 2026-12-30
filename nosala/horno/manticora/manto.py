# El pelaje como cuenta sobre el espacio: lo usan la textura (cada punto del dibujo) y la malla (color de los flecos, para que no desentonen).
import numpy as np
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x, float)-a)/(b-a), 0, 1)); col = lambda *c: np.array(c, float); mez = lambda a, b, k: a*(1-k[..., None])+b*k[..., None]; nor = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def rv(p, s=0):
    p = np.asarray(p, float)+s*13.7; i = np.floor(p).astype(np.int64); t = p-i; t = t*t*(3-2*t); r = 0; n = p.shape[-1]; m = np.array([127.1, 311.7, 74.7])[:n]
    for k in range(2**n): d = np.array([k >> j & 1 for j in range(n)]); h = np.sin((i+d)@m)*43758.5453; r = r+(h-np.floor(h))*np.prod(np.where(d, t, 1-t), -1)
    return r
def fb(p, f, s=0, o=4): return sum(rv(p*f*2**k, s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
CIN, OSC, CLA, NEG, MEL = col(.505, .245, .175), col(.245, .105, .086), col(.66, .45, .32), col(.100, .055, .048), col(.095, .064, .056)
def flujo(P, N):
    pata = sm(.66, .50, P[..., 1]); f = nor(np.stack([0*pata, -.42-1.6*pata, -1+.95*pata], -1)); return nor(f-N*(f*N).sum(-1, keepdims=True))
def pelaje(P, N, sep=None):
    """color y altura del pelo. sep: 0 en lo alto de un músculo, 1 en el surco entre dos"""
    x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; pata = sm(.66, .50, y); fl = flujo(P, N); s = (P*fl).sum(-1); q = P-fl*s[..., None]*.86; q2 = P-fl*s[..., None]
    a, b, c = rv(q*155, 1), rv(q*85, 2), fb(P, 6, 3); hebra = .55*a+.45*b
    # mechones: cada uno nace oscuro bajo el de delante y acaba claro en la punta; montados como tejas, sin orden
    def tejas(anc, lar, k): f = (s/lar+rv(q2/anc, k)*3.1+.5*rv(q2/anc*2.3, k+1)) % 1; return np.where(f < .86, (f/.86)**.8, (1-f)/.14)
    m1, m2 = tejas(.024, .075, 31), tejas(.012, .042, 35); mec = .6*m1+.4*m2
    lomo = sm(.86, 1.12, y+.10*(c-.5))*sm(-.2, .7, N[..., 1]+.3); o = mez(np.broadcast_to(CIN, P.shape), OSC, np.clip(.78*lomo+.30*sm(.42, .75, c), 0, 1)); o = mez(o, col(.60, .33, .215), sm(.50, .72, fb(P, 9, 5))*.42*(1-lomo))
    vi = sm(-.15, -.80, N[..., 1])*sm(.40, .60, y)*(z < .75); o = mez(o, CLA, np.clip(vi*.80, 0, 1))
    # rayas: bandas que bajan por el costado y anillos en las patas; el mechón les rompe el borde
    w = z*5.6+.55*(fb(P*[0, 1, .6], 5, 11)-.5)*2+.35*np.sin(y*7+z*2)+.13*(mec-.5); r1 = np.abs((w % 1)-.5)*2; gr = .20+.24*rv(np.stack([np.floor(w)*3.1, y*5, 0*y], -1), 4); r = sm(gr+.12, gr-.08, r1)*sm(.62, .78, y)*(.35+.65*sm(.30, .6, rv(np.stack([np.floor(w)*7.7, y*4.2, 0*y], -1), 6))); w2 = y*11+.6*(fb(P, 7, 12)-.5)*2+.2*(mec-.5); r2 = np.abs((w2 % 1)-.5)*2; r = np.maximum(r, sm(.34, .16, r2)*sm(.16, .30, y)*sm(.80, .62, y)*.8*(sm(.0, .5, np.abs(N[..., 0]))+.3)); r = r*(1-.6*vi)*(.6+.4*hebra); o = mez(o, col(.15, .055, .048), r*.38)
    es = sm(.034, .008, x+.012*(mec-.5))*sm(1.0, 1.08, y); o = mez(o, NEG, es*.7); pt = sm(.40, .10, y+.09*(c-.5)+.05*(mec-.5)); o = mez(o, NEG, pt*.86); o = mez(o, col(.36, .31, .26), sm(.10, .015, y)*sm(.4, .6, fb(P, 22, 7))*.55)
    # costillas: el hueso empuja la piel
    mc = sm(-.40, -.16, z)*sm(.30, .14, z)*sm(.62, .74, y)*sm(1.04, .92, y); cs = np.cos((z-.35*(y-.9))*2*np.pi/.085)*mc; o = o*(1-.15*(mc-cs))[..., None]
    me = sm(.965, 1.12, y*.58+z*.81+.07*(c-.5)+.05*(mec-.5)); o = mez(o, mez(np.broadcast_to(col(.21, .095, .072), P.shape), MEL*1.2, sm(1.0, 1.2, y)), me*.92)
    ci = sm(.80, .84, fb(P*[1, .35, 1], 17, 21, 3)); o = mez(o, col(.50, .33, .28), ci*.45)
    su = sm(.52, .78, fb(P*[1, .6, 1], 4.3, 41)); o = mez(o, col(.27, .185, .145), su*.34*(.4+.6*mec))   # barro y sangre seca
    k = 0 if sep is None else sep; o = o*(1-.42*np.asarray(k))[..., None]
    o = o*(.40+.44*hebra+.62*mec)[..., None]; return o, hebra*1.8+m1*3.6+m2*1.9+cs*3.4-ci*1.2-np.asarray(k)*4.2
# dónde nace el pelo de la cabeza: metros por detrás de la línea de la frente y la sien (negativo: cara). Lo comparten la malla y el dibujo
ZF = (np.array([1.20, 1.40, 1.49, 1.515, 1.545, 1.575, 1.60, 1.625, 1.66]), np.array([.985, .995, 1.045, 1.105, 1.120, 1.140, 1.176, 1.205, 1.225]))
def naci(p): p = np.asarray(p, float); return np.interp(p[..., 1], *ZF)-p[..., 2]+.010*np.cos(np.clip(np.abs(p[..., 0])/.055, 0, 2)*np.pi)*sm(1.55, 1.60, p[..., 1])
