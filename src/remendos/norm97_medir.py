# v97: mede a sonoridade (EBU R128) de cada voz do jogo: I (LUFS integrado), TP (pico verdadeiro), LRA e o limiar
import json, os, subprocess, sys, re
from concurrent.futures import ThreadPoolExecutor
RAIZ = sys.argv[1]; OUT = sys.argv[2]
arqs = []
for lg in ('en', 'de', 'fr', 'pt'):
    d = os.path.join(RAIZ, lg)
    if os.path.isdir(d): arqs += [os.path.join(lg, f) for f in sorted(os.listdir(d)) if f.endswith('.mp3')]
def mede(a):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', os.path.join(RAIZ, a), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S)
    return a, json.loads(m.group(0)) if m else None
with ThreadPoolExecutor(8) as ex: R = dict(ex.map(mede, arqs))
json.dump(R, open(OUT, 'w'), indent=0)
ruins = [a for a, v in R.items() if not v]
print(len(R), 'medidos;', len(ruins), 'sem medida', ruins[:5])
