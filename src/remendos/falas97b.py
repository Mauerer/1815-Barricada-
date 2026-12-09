# v97b: as falas que a transcrição (faster-whisper large-v3) ainda ouviu errado mudam de texto, com o mesmo sentido do balão,
# para palavras que a voz francesa diz com clareza; "baïonnette" vai para a voz escrita como se fala. Uso: python3 rel/falas97b.py ID ID...
import sys, os
D = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(D, '..'))
NOVO = {
 'SOL_CAI_1': ('Un homme à terre !', 'Un homme est tombé !'),
 'SOL_CAI_2': ('Relevez-le, relevez-le !', 'Remettez-le debout, vite !'),
 'SOL_MAT_2': ('Reste à terre !', 'Reste couché !'),
 'SOL_MUN_2': ('Quelqu’un a de la poudre en trop ?', 'Quelqu’un a encore de la poudre ?'),
 'SOL_PER_6': ('Crève, maudit !', 'Crève, saleté !'),
 'SOL_TIR_3': ('Chaque coup compte, les gars !', 'Chaque balle compte, les gars !'),
 'SOL_R_HGC_4': ('Trop longtemps. Surveille le mur.', 'Trop longtemps. Les yeux sur le mur.'),
 'SOL_R_MAR_6': ('D’accord. Et tu feras pareil pour moi.', 'D’accord. Et tu feras la même chose pour moi.'),
 'SOL_REC_2': ('Allez, allez… maudite baguette !', 'Allez, allez… saleté de baguette !'),
 'SOL_TIR_1': ('Feu ! Descendez-les !', 'Feu ! Descendez-les tous !'),
}
p = 'i18n/falas.py'; s = open(p, encoding='utf-8').read()
for fid in sys.argv[1:]:
    if fid == 'PRON_BAIONNETTE':
        a = " 'fr': [],"
        if a not in s: sys.exit('falas97b: não achei o PRON fr vazio')
        s = s.replace(a, " 'fr': [('Baïonnettes', 'Bayonnettes'), ('baïonnette', 'bayonnette')],")
        continue
    v, n = NOVO[fid]
    a = " '%s': '%s'," % (fid, v)
    b = " '%s': '%s'})" % (fid, v)
    if s.count(a) == 1: s = s.replace(a, " '%s': '%s'," % (fid, n))
    elif s.count(b) == 1: s = s.replace(b, " '%s': '%s'})" % (fid, n))
    else: sys.exit('falas97b: não achei ' + fid)
open(p, 'w', encoding='utf-8').write(s)
print('falas97b: ok', ' '.join(sys.argv[1:]))
