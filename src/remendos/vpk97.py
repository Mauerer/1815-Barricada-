# v97: OS PACOTES DE VOZES DA VERSÃO DA WEB. Lá cabem no máximo 511 arquivos, e as vozes são mais de mil: os comentários e os
# gritos de cada fala e língua (as variantes ID_1, ID_2… de cada voz) vão para um arquivo só, um depois do outro, com silêncio
# entre eles; sons/vozes/pacotes.json diz, para cada arquivo original, em que pacote está, onde começa e quanto dura (com uma
# folga de silêncio antes e depois, para o atraso do codificador de MP3 não comer o começo nem o fim). As falas de diálogo
# continuam um arquivo cada. O APK não usa isto (lá cada voz é o próprio arquivo).
# Uso: python3 rel/vpk97.py [pasta das vozes] [pasta de saída]  -> <saída>/sons/vozes/pk/<língua>/<ID>.mp3 e pacotes.json
import os, re, sys, json, subprocess
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(D, '..'))
SRC = sys.argv[1] if len(sys.argv) > 1 else 'sons/vozes'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'web97'
SR = 44100; LEAD = .12; GAP = .25; PRE = .04; POS = .06
grupos = {}
soltos = []
for lg in ('en', 'de', 'fr'):
    d = os.path.join(SRC, lg)
    for f in sorted(os.listdir(d)):
        if not f.endswith('.mp3'): continue
        m = re.match(r'^((?:SOL|GR)_.+)_(\d+)\.mp3$', f)
        if m: grupos.setdefault((lg, m.group(1)), []).append((int(m.group(2)), f))
        else: soltos.append(lg + '/' + f)
def pcm(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
    return r.stdout
def faz(item):
    (lg, fid), L = item
    L.sort()
    if len(L) < 2: return [], [(lg + '/' + L[0][1])]
    sil = lambda s: b'\x00\x00' * int(round(s * SR))
    buf = bytearray(sil(LEAD)); idx = []
    for n, f in L:
        a = pcm(os.path.join(SRC, lg, f)); t0 = len(buf) / 2 / SR; dur = len(a) / 2 / SR
        buf += a; buf += sil(GAP)
        idx.append(('sons/vozes/%s/%s' % (lg, f), round(max(0, t0 - PRE), 3), round(dur + PRE + POS, 3)))
    pk = 'sons/vozes/pk/%s/%s.mp3' % (lg, fid); dst = os.path.join(OUT, pk); os.makedirs(os.path.dirname(dst), exist_ok=True)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', dst], input=bytes(buf), capture_output=True)
    if r.returncode: raise SystemExit('vpk97: ffmpeg falhou em ' + pk + ': ' + r.stderr.decode()[-300:])
    return [(p, pk, a, b) for p, a, b in idx], []
with ThreadPoolExecutor(8) as ex: R = list(ex.map(faz, sorted(grupos.items())))
IDX = {}; sozinhos = []
for e, s in R:
    for p, pk, a, b in e: IDX[p] = [pk, a, b]
    sozinhos += s
os.makedirs(os.path.join(OUT, 'sons', 'vozes'), exist_ok=True)
json.dump({'v': 97, 'p': IDX}, open(os.path.join(OUT, 'sons', 'vozes', 'pacotes.json'), 'w'), separators=(',', ':'))
npk = len({v[0] for v in IDX.values()})
open(os.path.join(OUT, 'soltos.txt'), 'w').write('\n'.join('sons/vozes/' + x for x in sorted(soltos + sozinhos)) + '\n')
tam = sum(os.path.getsize(os.path.join(OUT, v)) for v in {v[0] for v in IDX.values()})
print('vpk97: %d vozes em %d pacotes (%.1f MB); %d arquivos soltos (diálogos e vozes sem variante)' % (len(IDX), npk, tam / 1e6, len(soltos) + len(sozinhos)))
