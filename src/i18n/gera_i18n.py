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
out = ('// ================= IDIOMA: os textos (gerado por i18n/gera_i18n.py a partir de i18n/ui_en.py e i18n/falas.py; não editar aqui)\n'
       'const I18N_EN=' + json.dumps(EN, ensure_ascii=False) + ',\n  K_VOZ_ID=' + json.dumps(VOZ, ensure_ascii=False) + ';\n')
open(os.path.join(R, 'boneco', 'i18n_dados.js'), 'w').write(out)
print('i18n_dados.js:', len(EN), 'textos,', len(VOZ), 'falas com voz,', bad, 'conflitos')
