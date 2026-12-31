"""Los manuales de las IA y los papeles de sus tareas, a la edición privada ya compilada. Los papeles no se guardan en este repositorio."""
import json,re,sys
from pathlib import Path
salida,priv=Path(sys.argv[1]),Path(sys.argv[2]);M={}
for f in sorted((priv/'.agents/skills').glob('nosala-*/SKILL.md')):
    t=re.sub(r'^---.*?---\s*','',f.read_text(encoding='utf8'),flags=re.S);n=re.search(r'^# (.+)$',t,re.M)
    M[f.parent.name]={'nombre':n[1] if n else f.parent.name,'texto':re.sub(r'^# .+\n','',t,count=1,flags=re.M).strip()}
H={}
for c,ia in(('antigravity','antigravity'),('chatgpt','codex')):
    for f in (priv/'relevos'/c).glob('[0-9][0-9][0-9].md'):H[f'{ia}-{f.stem}']=f.read_text(encoding='utf8')[:9000]
(salida/'manuales.json').write_text(json.dumps(M,ensure_ascii=False),encoding='utf8');(salida/'hojas.json').write_text(json.dumps(H,ensure_ascii=False),encoding='utf8');print(len(M),'manuales',len(H),'papeles')
