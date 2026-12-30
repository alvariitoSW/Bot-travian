# Monta la hoja de muestra y el vídeo con fotos del visor.   python hoja.py pide <trabajo.json> | hoja.py monta <carpeta de fotos> <hoja.jpg> | hoja.py video <trabajo.json>
import sys, json
DUR = dict(quieta=4, anda=1.1, acecha=2, corre=.55, salta=1.3, zarpazo=1.15, aguijon=1.2, dispara=1.6, llama=2.5, herida=.9, cae=2.2)
N, A, L = 'noche', 'tarde', 'luna'   # noche: luna detrás y hoguera; luna: sola y de cara
luz = lambda l: dict(luz='noche', luna=1) if l == 'luna' else dict(luz=l)
# nombre, clip, segundo, luz, cámara, mira, apertura, fuego, ancho y sitio en la hoja (columnas de 6)
V = [('frente', 'quieta', .1, L, [.15, 1.05, 6.6], [0, 1.10, 0], 24, None, 'De frente'), ('perfil', 'quieta', .3, A, [7.4, 1.25, -.15], [0, 1.12, -.35], 27, None, 'De perfil'), ('espalda', 'quieta', .3, N, [-2.6, 1.7, -6.4], [0, 1.10, 0], 26, [2.0, .5, 1.2], 'De espaldas'),
     ('cara', 'quieta', 2.3, L, [.62, 1.22, 3.05], [.02, 1.15, 1.2], 19, None, 'La cara: serena'), ('boca', 'llama', 1.35, L, [.80, 1.30, 3.0], [.02, 1.40, 1.05], 22, None, 'Hasta que llama'), ('cara_t', 'quieta', .3, A, [2.3, 1.45, 2.35], [0, 1.08, .95], 24, None, 'Al atardecer'),
     ('m1', 'acecha', .55, L, [2.7, .75, 4.4], [0, .78, .25], 28, None, 'Acecha'), ('m2', 'corre', .20, A, [5.6, .9, 2.6], [0, .95, .1], 34, None, 'Corre'), ('m3', 'salta', .60, A, [3.6, .75, 8.8], [0, 1.25, 2.5], 30, None, 'Salta'),
     ('m4', 'zarpazo', .36, L, [1.7, 1.05, 5.4], [0, .98, .3], 28, None, 'Zarpazo'), ('m5', 'aguijon', .565, N, [5.6, 1.1, 2.6], [0, .85, .55], 33, [2.6, .5, -.6], 'Aguijón'), ('m6', 'cae', 2.19, N, [3.3, 1.5, 3.0], [-.05, .28, -.15], 32, [1.6, .5, -1.2], 'Cae')]
E = 1.09; es = lambda v: [round(x*E, 3) for x in v]   # la bestia mide 1,09 veces lo modelado
def pide(f): json.dump(dict(w=960, h=720, cal=95, fotos=[dict(sal=v[0]+'.jpg', clip=v[1], t=v[2], **luz(v[3]), ojo=es(v[4]), mira=es(v[5]), fov=v[6], **({'fuego': v[7]} if v[7] else {}), **({'quieta': 1} if v[1] == 'salta' else {})) for v in V]), open(f, 'w'))
def monta(c, sal):
    from PIL import Image, ImageDraw, ImageFont
    w, h, m, cab = 800, 600, 14, 120; W = Image.new('RGB', (3*w+4*m, 4*h+5*m+cab), (17, 15, 16)); d = ImageDraw.Draw(W); F = lambda t, b=0: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif%s.ttf' % ('-Bold' if b else ''), t)
    d.text((m+10, 24), 'La Come-hombres', font=F(46, 1), fill=(226, 92, 58)); d.text((m+12, 84), 'Mantícora, según Ctesias · dibujada con los datos del juego', font=F(22), fill=(196, 186, 172))
    for i, v in enumerate(V): x, y = m+(i % 3)*(w+m), cab+m+(i//3)*(h+m); W.paste(Image.open(f'{c}/{v[0]}.jpg').convert('RGB').resize((w, h), Image.LANCZOS), (x, y)); d.text((x+20, y+h-48), v[8], font=F(26, 1), fill=(246, 238, 224), stroke_width=2, stroke_fill=(0, 0, 0))
    W.save(sal, quality=88)
def video(f, fps=30):
    NOM = dict(quieta='Quieta', acecha='Acecha', anda='Anda', corre='Corre', salta='Salta', zarpazo='Zarpazo', aguijon='Aguijón', dispara='Dispara', llama='Llama', herida='Herida', cae='Cae')
    T = [('quieta', 3.4, L, ([2.3, 1.2, 4.8], [1.2, 1.2, 4.0]), [0, 1.05, .3], 28), ('acecha', 4.0, L, ([3.8, .7, 3.4], [2.4, .8, 4.2]), [0, .85, .1], 31), ('anda', 3.3, A, ([6.2, 1.2, 1.4], [5.2, 1.3, 3.4]), [0, 1.1, -.1], 31), ('corre', 2.75, A, ([6.6, .9, .6], [5.0, .8, 3.8]), [0, 1.05, -.1], 34), ('salta', 2.6, A, ([5.6, 1.0, 7.2], [5.2, 1.0, 7.2]), [0, 1.15, 2.0], 40), ('zarpazo', 2.9, L, ([1.9, 1.1, 5.0], [1.5, 1.1, 4.8]), [0, 1.05, .3], 30), ('aguijon', 3.0, N, ([6.0, 1.2, 2.2], [5.4, 1.2, 3.2]), [0, 1.05, .4], 36), ('dispara', 2.6, A, ([5.8, 1.5, 3.8], [5.4, 1.5, 4.2]), [0, 1.35, .3], 38), ('llama', 2.6, L, ([1.4, 1.2, 4.0], [.7, 1.2, 3.4]), [0, 1.30, .9], 27), ('herida', 1.5, N, ([3.6, 1.3, 4.0], [3.4, 1.3, 4.0]), [0, 1., .1], 32), ('cae', 3.4, N, ([4.0, 1.5, 4.0], [3.4, 1.6, 3.4]), [-.05, .55, .0], 34)]
    LF = []
    for k, s, l, (o0, o1), mi, fo in T:
        n = round(s*fps)
        for i in range(n):
            u = i/n; t = i/fps; u = u*u*(3-2*u); fu = [3.0, .5, .6] if k == 'acecha' else [2.6, .5, -1.0] if k in ('aguijon', 'cae') else [1.9, .5, 2.1]; dq = DUR[k]
            if k not in ('quieta', 'anda', 'acecha', 'corre'): t = max(0, t-(.25 if s > dq+.4 else 0)); t = min(t, dq-.001) if k in ('cae', 'salta', 'llama', 'dispara') else (t % (dq+.35)); t = min(t, dq-.001)
            LF.append(dict(sal=f'{len(LF):04d}.jpg', clip=k, t=round(t, 4), **luz(l), ojo=es([a+(b-a)*u for a, b in zip(o0, o1)]), mira=es(mi), fov=fo, fuego=[fu[0], fu[1]+.05*((i*7) % 5)/5, fu[2]], letra=NOM[k], **({'quieta': 1} if k == 'salta' else {})))
    json.dump(dict(w=1280, h=720, cal=90, fotos=LF), open(f, 'w')); print(len(LF), 'cuadros', len(LF)/fps, 's')
dict(pide=pide, monta=monta, video=video)[sys.argv[1]](*sys.argv[2:])
