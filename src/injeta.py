# injeta no barricada.html as versões atuais de lowpoly.js, porta_sim.js, figs.js, bandeira.js e porta_page.js
import os
D=os.path.dirname(os.path.abspath(__file__));H=os.path.join(D,'..','barricada.html')
s=open(H).read()
END="})(typeof window!=='undefined'?window:this);"
lp=open(os.path.join(D,'lowpoly.js')).read()
i=s.index('// Boneco low poly: anéis');j=s.index(END,i)+len(END);k=lp.index('// Boneco low poly: anéis');l=lp.index(END,k)+len(END)
s=s[:i]+lp[k:l]+s[j:]
def block(start,end,txt):
    global s
    i=s.index(start);j=s.index(end,i);s=s[:i]+txt+s[j:]
FIG='// ================= OUTRAS FIGURAS'
if FIG not in s:s=s.replace('// ================= FERIDO E MORTO POR GARRA',FIG+'\n// ================= FERIDO E MORTO POR GARRA',1)
block('// ================= PORTA-BANDEIRA =================',FIG,open(os.path.join(D,'porta_sim.js')).read())
block(FIG,'// ================= FERIDO E MORTO POR GARRA',open(os.path.join(D,'figs.js')).read())
FH='// ================= FIGURAS NOVAS: FERIMENTOS'
if FH not in s:s=s.replace('// ================= ABA MODELOS',FH+'\n// ================= ABA MODELOS',1)
block(FH,'// ================= ABA MODELOS',''.join(open(os.path.join(D,f)).read() for f in ['figs_hurt.js','avental.js','acoes.js','mole.js','zmorte.js','corpo.js','golpes.js']))
block('// ---------- bandeiras do 1º Regimento',FH,open(os.path.join(D,'bandeira.js')).read()+open(os.path.join(D,'porta_page.js')).read())
CEN='// ================= CENÁRIO: terreno'
cen=open(os.path.join(D,'cenario.js')).read()
if CEN not in s:s=s.replace('// ================= ABA GAMEPLAY',cen+'\n// ================= ABA GAMEPLAY',1)
else:
    i=s.index(CEN);j=s.index(END,i)+len(END);s=s[:i]+cen.rstrip('\n')+s[j:]
SIM='// ================= CAMPANHA: a simulação'
sim=open(os.path.join(D,'camp_sim.js')).read()
if SIM not in s:s=s.replace('// ================= ABA GAMEPLAY',sim+'\n// ================= ABA GAMEPLAY',1)
else:
    i=s.index(SIM);j=s.index(END,i)+len(END);s=s[:i]+sim.rstrip('\n')+s[j:]
MN='// ================= MENU, CONFIGURAÇÕES E SOM';CP='// ================= ABA CAMPANHA (protótipo)';AB='// ================= abas, tamanho, controles'
cp=''.join(open(os.path.join(D,f)).read() for f in ['menu_page.js','i18n_dados.js','i18n.js','camp_page.js'])
if MN in s:
    i=s.index(MN);j=s.index(CP,i);s=s[:i]+s[j:]
if CP not in s:s=s.replace(AB,cp+'\n'+AB,1)
else:
    i=s.index(CP);j=s.index(AB,i);s=s[:i]+cp+'\n'+s[j:]
HC='/* ===== v62: o HUD em PIXEL ART';HF='/* ===== fim v62 HUD ===== */'
HP=os.path.join(D,'hud','hud_px.css')
if not os.path.exists(HP):HP=os.path.join(D,'..','hud','hud_px.css')
css=open(HP).read().strip('\n')
if HC in s:
    i=s.index(HC);j=s.index(HF,i)+len(HF);s=s[:i]+css[css.index(HC):]+s[j:]
else:s=s.replace('</style>',css[css.index(HC):]+'\n</style>',1)
open(H,'w').write(s);print('injetado',len(s))
