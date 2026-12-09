# v97: iguala a sonoridade de todas as vozes (EBU R128, -17 LUFS): um ganho fixo (o que falta da medida até o alvo) e um
# limitador que segura só os picos (-1,5 dB), sem mexer no resto. Os gritos curtíssimos (menos de 0,4 s, sem medida
# integrada) vão pelo pico: -2 dB. Grava MP3 mono 44,1 kHz 128 kbps, como os originais da ElevenLabs.
import json, os, subprocess, sys, re
from concurrent.futures import ThreadPoolExecutor
RAIZ, MED, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
ALVO = -17.0
R = json.load(open(MED))
def pico(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
    return float(re.search(r'max_volume: (-?[\d.]+) dB', r.stderr).group(1))
def faz(a):
    v = R[a]; src = os.path.join(RAIZ, a); dst = os.path.join(OUT, a); os.makedirs(os.path.dirname(dst), exist_ok=True)
    tmp = dst + '.tmp.mp3'
    if v['input_i'] in ('-inf', 'inf') or float(v['input_i']) < -70:
        af = 'volume=%.2fdB' % (-2.0 - pico(src))
    else:
        af = 'volume=%.2fdB,alimiter=limit=0.84:attack=3:release=60:level=false:latency=true' % (ALVO - float(v['input_i']))
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', '-i', src, '-af', af, '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '128k', tmp], capture_output=True, text=True)
    if r.returncode: return a, 'ERRO ' + r.stderr[-200:]
    os.replace(tmp, dst); return a, 'ok'
with ThreadPoolExecutor(8) as ex: S = dict(ex.map(faz, sorted(R)))
e = [a for a, s in S.items() if s != 'ok']
print(len(S), 'feitos;', len(e), 'erros', e[:5])
