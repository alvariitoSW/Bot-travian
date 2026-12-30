# La mantícora: esqueleto de reposo (de pie). Metros; x = izquierda del cuerpo, y arriba, z adelante. Cruz a 1,25 m.
import numpy as np
V = lambda *a: np.array(a, float)
H = {}; PA = {}; ORDEN = []
def h(n, pa, *c): H[n] = V(*c); PA[n] = pa; ORDEN.append(n)
h('raiz', None, 0, 0, 0); h('pelvis', 'raiz', 0, 1.02, -.82)
h('lumbar1', 'pelvis', 0, 1.05, -.56); h('lumbar2', 'lumbar1', 0, 1.05, -.29); h('torax1', 'lumbar2', 0, 1.03, -.02); h('torax2', 'torax1', 0, 1.02, .28)
h('cuello1', 'torax2', 0, 1.03, .56); h('cuello2', 'cuello1', 0, 1.20, .80); h('cabeza', 'cuello2', 0, 1.375, 1.05)
h('quijada', 'cabeza', 0, 0, 0); h('ojo_L', 'cabeza', 0, 0, 0); h('ojo_R', 'cabeza', 0, 0, 0); h('parpados', 'cabeza', 0, 0, 0)   # se colocan al montar la cabeza
# melena: dos raíces a los lados del cuello y una en la garganta, cada una con su punta, que llega más tarde; otra en la nuca
for s, k in (('L', 1), ('R', -1)): h('melena_'+s, 'cuello2', .14*k, 1.27, .90); h('melena2_'+s, 'melena_'+s, .15*k, 1.08, .83)
h('melena_C', 'cuello2', 0, 1.36, .80); h('melena_P', 'cuello2', 0, 1.13, .97); h('melena2_P', 'melena_P', 0, .96, .87)
for s, k in (('L', 1), ('R', -1)):
    h('escapula_'+s, 'torax2', .09*k, 1.19, .27); h('humero_'+s, 'escapula_'+s, .172*k, .82, .52); h('radio_'+s, 'humero_'+s, .160*k, .575, .29)
    h('mano_'+s, 'radio_'+s, .152*k, .215, .335); h('dedos_'+s, 'mano_'+s, .152*k, .055, .395)
for s, k in (('L', 1), ('R', -1)):
    h('femur_'+s, 'pelvis', .125*k, .95, -.86); h('tibia_'+s, 'femur_'+s, .180*k, .63, -.655); h('pie_'+s, 'tibia_'+s, .148*k, .305, -.955); h('garra_'+s, 'pie_'+s, .148*k, .055, -.845)
NC = 11; LAR = np.linspace(.165, .225, NC); zc = -1.17-np.r_[0, np.cumsum(LAR)]
for i in range(NC): h(f'cola{i+1}', 'pelvis' if i == 0 else f'cola{i}', 0, 1.04, zc[i])
h('aguijon', f'cola{NC}', 0, 1.04, zc[NC]); h('puas', 'aguijon', 0, 1.04, zc[NC])
IX = {n: i for i, n in enumerate(ORDEN)}
