# La cara: cabeza humana de MPFB (datos CC0), serena, agrandada, con la mejilla cortada hasta cerca de la oreja y tres filas de dientes detrás.
import bpy, bmesh, os, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from formas import *
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
TD = LS.get_mpfb_data('targets'); sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x, float)-a)/(b-a), 0, 1))
ESC = 1.86
FORMAS = {'eyes/l-eye-scale-incr': .45, 'eyes/l-eye-height2-incr': .35, 'eyes/l-eye-bag-decr': .5, 'ears/l-ear-scale-incr': 1., 'ears/l-ear-shape-round': .3, 'ears/l-ear-wing-incr': .85, 'cheek/l-cheek-bones-incr': .55, 'cheek/l-cheek-inner-decr': .35,
          'head/head-oval': .5, 'nose/nose-greek-incr': .45, 'nose/nose-width2-decr': .3, 'nose/nose-width3-decr': .35, 'mouth/mouth-scale-horiz-incr': .55, 'mouth/mouth-angles-up': .35, 'mouth/mouth-upperlip-volume-incr': .25, 'chin/chin-width-decr': .2, 'chin/chin-prominent-incr': .2}
def cabeza():
    d = TS.get_default_macro_info_dict(); d.update(gender=.40, age=.50, muscle=.5, weight=.38, height=.5, proportions=1.); d['race'] = dict(asian=.25, caucasian=.55, african=.20)
    o = HS.create_human(macro_detail_dict=d)
    for r, p in FORMAS.items():
        for r_ in ([r] if '/l-' not in r else [r, r.replace('/l-', '/r-')]): TS.load_target(o, os.path.join(TD, r_+'.target.gz'), weight=p)
    TS.bake_targets(o); m = o.data; n = len(m.vertices); P = np.empty(n*3); m.vertices.foreach_get('co', P); P = P.reshape(-1, 3)[:, [0, 2, 1]]*[1, 1, -1]
    nb = {g.index: g.name for g in o.vertex_groups}; G = {}
    for v in m.vertices:
        for x in v.groups:
            if x.weight > .5: G.setdefault(nb[x.group], []).append(v.index)
    rig = HS.add_builtin_rig(o, 'default'); jo = lambda b: (lambda c: np.array([c[0], c[2], -c[1]]))(rig.data.bones[b].head_local)
    C0 = jo('head'); body = np.zeros(n, bool); body[G['body']] = True; oj = [P[G['helper-l-eye']], P[G['helper-r-eye']]]; oj = [(q.mean(0)*[1, 1, 1], np.ptp(q[:, 0])/2) for q in oj]; oj = [((q.min(0)+q.max(0))/2, np.ptp(q[:, 1])/2) for q in (P[G['helper-l-eye']], P[G['helper-r-eye']])]
    # orejas más grandes todavía, desde su raíz
    for s in (1, -1):
        e = np.array([i for i in G['ears'] if P[i, 0]*s > 0]); q = P[e]; ra = np.array([np.abs(q[:, 0]).min()*s, q[:, 1].mean()-.006, q[:, 2].mean()-.002]); w = sm(.0, .012, np.abs(q[:, 0])-abs(ra[0]))[:, None]; P[e] = q+(q-ra)*[.30, .42, .36]*w
    U = np.empty(len(m.loops)*2); m.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2)
    li = P[G['lips']]; cx = li[:, 0].max(); co = li[np.argmax(li[:, 0])]; print('comisura', co, 'oreja z', P[G['ears'], 2].max(), 'ojos', oj)
    y1 = C0[1]-.092; T, TU = [], []
    for f in m.polygons:
        v = list(f.vertices)
        if body[v[0]] and all(P[i, 1] > y1 for i in v) and np.abs(P[v, 0]).max() < .125:
            l = f.loop_indices
            for a in range(1, len(v)-1): T.append((v[0], v[a], v[a+1])); TU.append((l[0], l[a], l[a+1]))
    T = np.array(T); TU = U[np.array(TU)]; TU[..., 1] = 1-TU[..., 1]
    # fuera lo que no se ve nunca desde fuera (boca por dentro, fondo de la nariz)
    b = BVHTree.FromPolygons(P.tolist(), T.tolist()); g = np.random.default_rng(2); D = nor(g.normal(size=(90, 3))); c = P[T].mean(1); fn = nor(np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]])); ve = np.zeros(len(T), int)
    for i in range(len(T)):
        for q in D[D@fn[i] > .05]:
            if b.ray_cast(Vector(c[i]+fn[i]*4e-4), Vector(q))[0] is None: ve[i] += 1
            if ve[i] > 1: break
    vis = (ve > 1)|(np.abs(P[T, 0]).max(1) > .050); print('caras', len(T), 'vistas', vis.sum()); T, TU = T[vis], TU[vis]
    # corte de la mejilla: plano de la boca, de la comisura a casi la oreja
    bi = np.array([.068, co[1]+.016, .008+0*co[2]]); al = np.arctan2(bi[1]-co[1], co[2]-bi[2]); N = np.array([0, np.cos(al), np.sin(al)]); lado = lambda p: (p-co)@N; zf = bi[2]
    me = bpy.data.meshes.new('c'); u, inv = np.unique(T, return_inverse=True); me.from_pydata(P[u].tolist(), [], inv.reshape(-1, 3).tolist()); uv = me.uv_layers.new(); uv.data.foreach_set('uv', TU.ravel()); bm = bmesh.new(); bm.from_mesh(me)
    zona = [f for f in bm.faces if (lambda c: abs(c.x) > .012 and c.z > zf-.004)(f.calc_center_median()) and f.normal.dot(Vector((np.sign(f.calc_center_median().x), 0, .35))) > -.2]
    zs = set(zona); ge = list({*zona, *(e for f in zona for e in f.edges), *(v for f in zona for v in f.verts)}); bmesh.ops.bisect_plane(bm, geom=ge, dist=2e-4, plane_co=Vector(co), plane_no=Vector(N))
    co_e = [e for e in bm.edges if all(abs(lado(np.array(v.co))) < 4e-4 and abs(v.co.x) > .012 and v.co.z > zf for v in e.verts) and len(e.link_faces) == 2]
    bmesh.ops.split_edges(bm, edges=co_e); bmesh.ops.triangulate(bm, faces=bm.faces); print('corte', len(co_e)); L = bm.loops.layers.uv.active; PP, UU, FF, ab = [], [], [], []; idx = {}
    for f in bm.faces:
        c = np.array(f.calc_center_median()); t = []
        for l in f.loops:
            k = (l.vert.index if False else id(l.vert), round(l[L].uv.x, 5), round(l[L].uv.y, 5))
            if k not in idx: idx[k] = len(PP); PP.append(tuple(l.vert.co)); UU.append(tuple(l[L].uv)); ab.append([])
            ab[idx[k]].append(lado(c)); t.append(idx[k])
        FF.append(t)
    P1, U1, F1 = np.array(PP), np.array(UU), np.array(FF); ab = np.array([np.mean(a) for a in ab]); s = lado(P1); borde = np.abs(s) < 5e-4; abajo = np.where(borde, ab < 0, s < 0)
    bis = np.array([0, C0[1]+.004, C0[2]+.030])   # bisagra de la quijada
    wq = abajo*sm(bis[2]-.012, bis[2]+.040, P1[:, 2])*sm(y1+.006, y1+.040, P1[:, 1]+.35*np.maximum(0, P1[:, 2]-.03))
    F1 = F1[~((np.ptp(wq[F1], axis=1) > .45)&(P1[F1, 2].min(1) > .03))]   # ninguna tira de piel de labio a labio
    # boca por dentro: perfil de la piel en el plano del corte
    zc = .035; q = P1[(np.abs(s) < .005)&(np.abs(P1[:, 0]) < .0745)&(P1[:, 2] > -.005)]; th = np.arctan2(q[:, 0], q[:, 2]-zc); r = np.hypot(q[:, 0], q[:, 2]-zc); te = np.arctan2(.068, zf-zc+.010); tt = np.linspace(-te, te, 27); rr = np.array([np.percentile(r[np.abs(th-a) < .14], 60) for a in tt]); rr = (rr+rr[::-1])/2; rr = np.convolve(np.pad(rr, 1, 'edge'), [.25, .5, .25], 'valid')
    piezas = []; aj = lambda t, f, h: (lambda R: np.stack([np.sin(t)*R, co[1]+h+(co[2]-(zc+np.cos(t)*R))*np.tan(al), zc+np.cos(t)*R], -1))(np.interp(t, tt, rr)*f)
    for sg, fr, hs in ((1, [.965, .93, .86, .72, .55, .30, .0], [.000, .001, .004, .010, .024, .034, .037]), (-1, [.965, .93, .86, .72, .55, .30, .0], [.000, .001, .004, .010, .022, .026, .024])):
        W = np.stack([aj(tt, f, sg*h_) for f, h_ in zip(fr, hs)]); nf, nt = W.shape[:2]; F = [(i*nt+j, i*nt+j+1, (i+1)*nt+j+1, (i+1)*nt+j) for i in range(nf-1) for j in range(nt-1)]; F = np.array(F); F = F if sg < 0 else F[:, ::-1]; a, b_ = np.meshgrid(np.linspace(0, 1, nt), np.linspace(0, 1, nf)); piezas.append(dict(nom='boca', P=W.reshape(-1, 3), F=F, uv=np.stack([a.ravel(), b_.ravel()], 1), arr=sg > 0))
        for fi, (f, larg) in enumerate(((.875, .0165), (.75, .0125), (.62, .0105))):
            R = rr*f; Ls = np.r_[0, np.cumsum(np.linalg.norm(np.diff(aj(tt, f, 0), axis=0), axis=1))]; nd = int(Ls[-1]/(.0105, .0115, .0125)[fi]); ts = np.interp((np.arange(nd)+.5+(.25 if sg < 0 else -.25)*(fi != 1))/nd*Ls[-1], Ls, tt)
            for t in ts:
                b0 = aj(np.array([t]), f, sg*.006)[0]; ra = nor(np.array([np.sin(t), 0, np.cos(t)])); ta = np.array([ra[2], 0, -ra[0]]); L_ = larg*(1+.35*g.uniform(-1, 1))*(1.25 if fi == 0 and abs(abs(t)-.42) < .13 else 1)*(.55+.45*sm(te, te-.5, abs(t))); an = .0042*(1+.2*g.uniform(-1, 1)); pu = b0-np.array([0, sg*L_, 0])-ra*L_*.28+ta*L_*g.uniform(-.15, .15)
                q = np.array([b0+ta*an, b0+ra*an*.8, b0-ta*an, b0-ra*an*.8, pu]); f_ = np.array([(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]); f_ = f_ if sg < 0 else f_[:, ::-1]
                piezas.append(dict(nom='diente', P=q, F=f_, uv=np.array([[0, 1], [.33, 1], [.66, 1], [1, 1], [.5, 0]]), arr=sg > 0))
    # lengua
    a, b_ = np.meshgrid(np.linspace(-1, 1, 7), np.linspace(0, 1, 7)); an = .021*np.sqrt(np.clip(1-(b_*1.02)**4, 0, 1))*(.85+.3*b_); x = a*an; z = .012+b_*.078; y = co[1]-.019+.010*np.sin(b_*2.6)-.007*a**2+.005*np.abs(a)+(co[2]-z)*np.tan(al)*.5; F = np.array([(i*7+j, (i+1)*7+j, (i+1)*7+j+1, i*7+j+1) for i in range(6) for j in range(6)]); piezas.append(dict(nom='lengua', P=np.stack([x, y, z], -1).reshape(-1, 3), F=F, uv=np.stack([(a.ravel()+1)/2, b_.ravel()], 1), arr=False))
    a = lambda p: (np.asarray(p)-C0)*ESC+H['cabeza']; ojos = [(a(c), r*ESC) for c, r in oj]
    esq = dict(quijada=a(bis), ojo_L=ojos[0][0], ojo_R=ojos[1][0], parpados=(ojos[0][0]+ojos[1][0])/2)
    for p in piezas: p['P'] = a(p['P'])
    P2 = a(P1); ab_c = sm(y1+.050, y1+.012, P1[:, 1]+.30*np.maximum(0, P1[:, 2]-.045)-.12*np.maximum(0, -P1[:, 2]-.0)); k = ab_c > 0; q = pega(P2[k], 5, -.012); P2[k] = P2[k]*(1-ab_c[k, None])+q*ab_c[k, None]
    # párpado de arriba: gira alrededor del ojo
    wp = np.zeros(len(P1))
    for c, r in oj:
        d = P1-c; e = np.linalg.norm(d, axis=1)/r; an = np.arctan2(d[:, 1], d[:, 2]); wp = np.maximum(wp, sm(1.42, 1.16, e)*(d[:, 2] > 0)*sm(-.02, .10, an)*sm(1.25, .75, an))
    mm = lambda k: np.isin(np.round(P1*1e5).astype(np.int64)@np.array([1, 1 << 20, 1 << 40]), np.round(P[G[k]]*1e5).astype(np.int64)@np.array([1, 1 << 20, 1 << 40]))
    return dict(P=P2, P1=P1, F=F1, uv=U1, wq=wq, wp=wp, fun=ab_c, labios=mm('lips'), orejas=mm('ears'), scalp=mm('scalp'), piezas=piezas, ojos=ojos, esq=esq, lin=(a(co), N), a=a, C0=C0, y1=y1)
