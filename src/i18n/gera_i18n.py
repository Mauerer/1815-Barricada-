# Gera boneco/i18n_dados.js: o dicionário português → inglês do jogo (interface de ui_en.py, as duas notas compridas das
# abas, lidas do próprio barricada.html, e as falas de falas.json) e o nome do arquivo de voz de cada fala.
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..')
sys.path.insert(0, D)
from ui_en import UI, NOTA_CAMP_EN, NOTA_GAME_EN
os.system('python3 ' + os.path.join(D, 'falas.py'))
F = json.load(open(os.path.join(D, 'falas.json')))
s = open(os.path.join(R, 'barricada.html')).read()
A = "note.textContent=tab==='campanha'?'"; i = s.index(A) + len(A); j = s.index("'\n    :'", i)
nota_camp = s[i:j]; k = j + len("'\n    :'"); nota_game = s[k:s.index("';\n  resize();", k)]
EN = {}; bad = 0
def put(pt, en):
    global bad
    pt = pt.strip(); en = en.strip()
    if pt in EN and EN[pt] != en: print('CONFLITO:', pt, '|', EN[pt], '|', en); bad += 1
    EN[pt] = en
for pt, en in UI: put(pt, en)
put(nota_camp, NOTA_CAMP_EN); put(nota_game, NOTA_GAME_EN)
VOZ = {}
for f in F:
    put(f['pt'], f['en'].replace("'", '’')); VOZ[f['pt']] = f['id']
# v71: as falas que têm voz gravada (sons/vozes/vozes.json, gerado pela ação "Vozes"), e em quê: p português, e inglês,
# d alemão, f francês; g uma voz de homem e outra de mulher
KV = {}
mp = os.path.join(R, 'sons', 'vozes', 'vozes.json')
if os.path.exists(mp):
    for fid, reg in json.load(open(mp)).get('falas', {}).items():
        ok = {k for k, d in reg.items() if os.path.exists(os.path.join(R, 'sons', 'vozes', d['arq']))}
        c = ''
        for lg, l in (('pt', 'p'), ('en', 'e'), ('de', 'd'), ('fr', 'f')):
            if lg in ok or {lg + '_m', lg + '_f'} <= ok: c += l
        if any(k.endswith('_m') for k in ok) and c in ('pe', 'p', 'e', 'f'): c += 'g'
        if c: KV[fid] = c
# v73: os comentários dos soldados, por ocasião: [id, texto, quantas vozes em inglês (escoceses), em alemão (prussianos) e em
# francês] (arquivos en/ID_1.mp3, de/ID_1.mp3…); cada soldado fala a própria língua, e o balão mostra a tradução
KB = {}
KG = {}   # v75: os gritos de dor e de morte, por ocasião: [id, vozes en, de, fr]
reg_all = json.load(open(mp)).get('falas', {}) if os.path.exists(mp) else {}
for f in F:
    if not f.get('cat'): continue
    reg = reg_all.get(f['id'], {})
    n = [sum(1 for k, d in reg.items() if k.startswith(lg + '_') and os.path.exists(os.path.join(R, 'sons', 'vozes', d['arq']))) for lg in ('en', 'de', 'fr')]
    if f['cat'].startswith('gr_'): KG.setdefault(f['cat'], []).append([f['id']] + n)
    else: KB.setdefault(f['cat'], []).append([f['id'], f['pt']] + n)
out = ('// ================= IDIOMA: os textos (gerado por i18n/gera_i18n.py a partir de i18n/ui_en.py e i18n/falas.py; não editar aqui)\n'
       'const I18N_EN=' + json.dumps(EN, ensure_ascii=False) + ',\n  K_VOZ_ID=' + json.dumps(VOZ, ensure_ascii=False) + ',\n  K_VOZ=' + json.dumps(KV) + ',\n  K_BARK=' + json.dumps(KB) + ',\n  K_GRITO=' + json.dumps(KG) + ';\n')
open(os.path.join(R, 'boneco', 'i18n_dados.js'), 'w').write(out)
print('i18n_dados.js:', len(EN), 'textos,', len(VOZ), 'falas,', len(KV), 'com voz gravada,', sum(1 for v in KB.values() for q in v if any(q[2:])), 'comentários com voz,', bad, 'conflitos')
