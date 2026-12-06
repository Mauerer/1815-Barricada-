# Monta vozpag/vozes.html: a página para ouvir as vozes do jogo (as falas de i18n/falas.json, o manifesto
# sons/vozes/vozes.json, os rostos da caixa de fala e as letras e molduras do próprio jogo). python3 vozpag/monta.py
import json, os, re, base64, sys
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..')
F = json.load(open(os.path.join(R, 'i18n', 'falas.json')))
M = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'sons', 'vozes', 'vozes.json')))
for k in M.get('piper', {}).values():
    k.pop('cartao', None)
for r in M.get('falas', {}).values():
    for d in r.values():
        d.pop('kb', None)
css = open(os.path.join(R, 'hud', 'hud_px.css')).read()
spr = {v: re.search(re.escape(v) + r':(url\([^)]*\))', css).group(1) for v in ('--k-per', '--k-mad', '--k-bt')}
b64 = lambda p: base64.b64encode(open(os.path.join(R, 'hud', p), 'rb').read()).decode()
dados = {'falas': [{k: v for k, v in f.items() if k != 'voz'} for f in F], 'man': M,
         'rostos': json.load(open(os.path.join(D, 'rostos.json')))}
t = open(os.path.join(D, 'modelo.html')).read()
t = (t.replace('__PX__', b64('barricada_px.woff')).replace('__TIT__', b64('barricada_titulo.woff'))
     .replace('__KPER__', spr['--k-per']).replace('__KMAD__', spr['--k-mad']).replace('__KBT__', spr['--k-bt'])
     .replace('__DADOS__', json.dumps(dados, ensure_ascii=False).replace('</', '<\\/')))
open(os.path.join(D, 'vozes.html'), 'w').write(t)
print('vozes.html', len(t) // 1024, 'KB')
