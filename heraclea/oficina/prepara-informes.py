"""Añade informes seleccionados a una salida privada ya compilada, fuera de Git."""
import argparse
import json
import re
import shutil
from pathlib import Path
from datetime import datetime

def exige(condicion, aviso):
    if not condicion:
        raise ValueError(aviso)

def leer(carpeta):
    f = carpeta / 'informe.json'
    exige(not f.is_symlink() and f.stat().st_size <= 100000, 'Ficha inválida')
    r = json.loads(f.read_text(encoding='utf8'))
    exige(r['id'] == carpeta.name and re.fullmatch(r'(codex|antigravity|claude)-[0-9]{3}', r['id']), 'Identificador inválido')
    exige(datetime.fromisoformat(r['fecha'].replace('Z','+00:00')).tzinfo, 'Fecha sin zona')
    for k in ('titulo','resumen','estado','detalle'):
        exige(isinstance(r[k], str) and r[k].strip(), 'Falta '+k)
    exige(not re.search(r'https?://', json.dumps(r), re.I), 'El texto debe poder leerse sin enlaces externos')
    archivos = set()
    for par in r.get('pares', []):
        for k in ('antes','despues'):
            exige(re.fullmatch(r'[a-z0-9_-]+\.(jpg|webp|png)', par[k]), 'Imagen inválida')
            archivos.add(par[k])
    if 'video' in r:
        exige(re.fullmatch(r'[a-z0-9_-]+\.(mp4|webm)', r['video']), 'Vídeo inválido')
        archivos.add(r['video'])
    for n in archivos:
        p = carpeta / n
        exige(not p.is_symlink() and p.is_file() and 0 < p.stat().st_size <= 25_000_000, 'Revisar '+n)
    return r, archivos

def prepara(salida, carpetas):
    salida = salida.resolve()
    exige((salida/'junto/oficina.js').is_file(), 'Primero compila la oficina')
    exige(not any((d/'.git').is_file() or (d/'.git/HEAD').is_file() for d in [salida,*salida.parents]), 'El destino privado no puede estar en Git')
    obras = salida / 'obras'
    exige(not obras.is_symlink() and not (obras/'informes').is_symlink(), 'Destino inesperado')
    indice = obras / 'informes.json'
    exige(not indice.is_symlink(), 'Índice inesperado')
    anteriores = json.loads(indice.read_text(encoding='utf8')) if indice.exists() else []
    datos = {r['id']:r for r in anteriores}
    nuevos = [(p,*leer(p)) for p in carpetas]
    for carpeta,r,archivos in nuevos:
        destino = obras / 'informes' / r['id']
        exige(not destino.is_symlink(), 'Carpeta inesperada')
        destino.mkdir(parents=True, exist_ok=True)
        for n in archivos:
            exige(not (destino/n).is_symlink(), 'Archivo inesperado')
            shutil.copyfile(carpeta / n, destino / n)
        datos[r['id']] = r
    indice.write_text(json.dumps(list(datos.values()), ensure_ascii=False),encoding='utf8')

if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('salida',type=Path)
    cli.add_argument('carpetas',nargs='+',type=Path)
    args = cli.parse_args()
    prepara(args.salida, args.carpetas)
