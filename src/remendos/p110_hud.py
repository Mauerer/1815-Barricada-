# v110 (no hud/hud_px.css, entre duas marcas; rodar de novo troca o bloco): O HUD MENOR E COM MENOS COISA NA TELA, no celular deitado.
# O HUD cobria de 42% a 63% de uma tela de 859x386. Agora:
#  - no alto, à direita: o mapa encolhe (de 62 para 46 px de HUD) e Pausa, velocidade, Escolher, Mais e Ajuda ficam numa fila só ao
#    lado dele (ícone com o nome embaixo), em vez de quatro faixas largas empilhadas;
#  - no alto, à esquerda: saem os abates (vão para o quadro da pausa) e as carroças (já estão no cartão do comboio);
#  - embaixo, à direita: as ordens numa fila só. O primeiro botão mostra a formação atual e abre o leque da formação (linha, coluna,
#    quadrado, marcha, salvar e as fileiras) por cima da fila; o leque fecha ao escolher ou ao tocar no jogo;
#  - embaixo, à esquerda: os cartões dos pelotões menores, e o pelotão sem ninguém de pé some;
#  - a ficha do homem escolhido mais baixa (fôlego, mira, nervo e regimento só no "Ver mais") e os botões dela menores;
#  - o aviso do meio da tela com a letra do resto do HUD (era quase o dobro).
# A letra pequena (--pm) é a do HUD com um ponto de tela a menos por ponto da letra: continua nítida.
import os,sys,re
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
A='hud/hud_px.css';s=open(A,encoding='utf-8').read()
INI='/* ===== v110-ini: HUD menor ===== */';FIM='/* ===== v110-fim ===== */';END='/* ===== fim v62 HUD ===== */'
if INI in s: s=s[:s.index(INI)]+s[s.index(FIM)+len(FIM)+1:]
if s.count(END)!=1: sys.exit('p110_hud: não achei o fim do HUD')
P='html body.kfull.kfull.kfull.kfull'
SAT='var(--sa-top,env(safe-area-inset-top,0px))';SAR='var(--sa-right,env(safe-area-inset-right,0px))';SAL='var(--sa-left,env(safe-area-inset-left,0px))';SAB='var(--sa-bottom,env(safe-area-inset-bottom,0px))'
B=P+' #bar-campanha:not(.more)'
css=f'''{INI}
:root{{--pm:calc(var(--dp)*max(1,var(--ns) - 1))}}
#k-form{{display:none}}
@media (orientation:landscape){{
{P}{{--mm:min(calc(var(--px)*46),26vh);--bw:calc(var(--px)*26);--bt:calc(var(--px)*26)}}
/* o alto, à direita: uma fila de botões ao lado do mapa */
{P} #kfs{{top:calc(var(--px)*2 + {SAT});right:calc(var(--mm) + var(--px)*6 + {SAR});flex-direction:row;align-items:flex-start;gap:calc(var(--px)*2)}}
{P} #kfs button,{B}>#kord #k-velc,{B}>#kord #k-velc[aria-pressed="true"]{{width:var(--bt);min-width:0;height:calc(var(--px)*20);min-height:0;margin:0;padding:calc(var(--px)*1) 0 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:0;
  border:0;border-image:none;border-radius:0;background:#0c0906b0;box-shadow:inset 0 0 0 var(--px) #c9a45c88;color:var(--gd);overflow:hidden}}
{P} #kfs button[hidden]{{display:none}}
{P} #kfs button .lb,{B}>#kord #k-velc .lb,{B}>#kord #k-velc[aria-pressed="true"] .lb{{display:block;position:static;transform:none;margin:0;font-size:calc(var(--pm)*10);line-height:calc(var(--pm)*10);white-space:nowrap;color:var(--gd);
  text-shadow:var(--pm) 0 0 var(--gk),calc(var(--pm)*-1) 0 0 var(--gk),0 var(--pm) 0 var(--gk),0 calc(var(--pm)*-1) 0 var(--gk)}}
{P} #kfs button[aria-pressed="true"],{B}>#kord #k-velc[aria-pressed="true"]{{background:#3a2a10e8;box-shadow:inset 0 0 0 var(--px) var(--gl)}}
/* a velocidade sai da fila das ordens e vai para o lado da Pausa */
{B}>#kord #k-velc{{position:fixed;top:calc(var(--px)*2 + {SAT});right:calc(var(--mm) + var(--px)*6 + (var(--bt) + var(--px)*2)*3 + {SAR});left:auto;bottom:auto;order:0}}
{P}.kmais #kfs{{flex-wrap:wrap;justify-content:flex-end;max-width:calc((var(--bt) + var(--px)*2)*5)}}
{P} #kfs #k-pz{{order:-2}}{P}:not(.kmais) #kfs #k-pz{{margin-right:calc(var(--bt) + var(--px)*2)}}
/* o alto, à esquerda: o lugar e os números que importam */
{P} #khud{{width:auto;max-width:calc(100vw - var(--mm) - (var(--bt) + var(--px)*2)*5 - var(--px)*12 - {SAL} - {SAR});padding-right:calc(var(--px)*10)}}
{P} #kh-c-z,{P} #kh-c-wag{{display:none}}
/* as ordens: uma fila; a formação abre num leque por cima */
{B}{{grid-template-columns:repeat(6,var(--bw));grid-template-areas:none;grid-auto-rows:calc(var(--px)*21);gap:calc(var(--px)*2);padding:calc(var(--px)*2)}}
{B}>#kform,{B}>#kfil{{display:none}}
{P}.kleq #bar-campanha:not(.more)>#kform,{P}.kleq #bar-campanha:not(.more)>#kfil{{display:flex;position:absolute;bottom:calc(100% + var(--px)*1);right:0;left:auto;top:auto;gap:calc(var(--px)*2);padding:calc(var(--px)*2);margin:0;
  background:#0c0906e0;box-shadow:inset 0 var(--px) 0 #c9a45ca8;grid-area:auto}}
{P}.kleq #bar-campanha:not(.more)>#kfil{{right:calc((var(--bw) + var(--px)*2)*5 + var(--px)*4)}}
{P}.kleq #bar-campanha:not(.more)>#kform.pel~#kfil{{right:calc((var(--bw) + var(--px)*2)*3 + var(--px)*4)}}
{P}.kleq #bar-campanha:not(.more)>#kfil>span,{P}.kleq #bar-campanha:not(.more)>#kform>span{{display:none}}
{P}.kleq #bar-campanha:not(.more)>#kform button[data-f="marcha"],{P}.kleq #bar-campanha:not(.more)>#kform button[data-f="salvar"]{{display:flex}}
{P}.kleq #bar-campanha:not(.more)>#kform.pel button[data-f="marcha"],{P}.kleq #bar-campanha:not(.more)>#kform.pel button[data-f="salvar"]{{display:none}}
{B}>#kord #k-filc,{B}>#kord button[data-o="ve"],{B}>#kord button[data-o="vd"]{{display:none}}
{B}>#kord #k-form{{display:flex;grid-area:1/1}}{B}>#kord #k-fogo{{grid-area:1/2}}{B}>#kord #k-correr{{grid-area:1/3}}{B}>#kord button[data-o="parar"]{{grid-area:1/4}}{B}>#kord button[data-o="reunir"]{{grid-area:1/5}}{B}>#kord #k-ocup{{grid-area:1/6}}
{B}>#kord button,{B}>#kord button[aria-pressed="true"],{B}>#kform button,{B}>#kfil button{{width:var(--bw);height:calc(var(--px)*21);min-width:0;min-height:0;margin:0;padding:calc(var(--px)*1) 0 0;flex-direction:column;align-items:center;justify-content:flex-start;gap:0;position:relative;overflow:hidden}}
{B}>#kord button .lb,{B}>#kord button[aria-pressed="true"] .lb,{B}>#kform button .lb,{B}>#kfil button .lb{{display:block;position:static;transform:none;margin-top:var(--px);font-size:calc(var(--pm)*10);line-height:calc(var(--pm)*10);white-space:nowrap;letter-spacing:0}}
{B}>#kord button[aria-pressed="true"] .lb{{color:var(--gk);text-shadow:none}}
/* o botão da formação: a formação atual, com a marca de que abre */
{B}>#kord #k-form::after{{content:"";position:absolute;right:calc(var(--px)*2);top:calc(var(--px)*2);width:0;height:0;border-left:calc(var(--px)*2) solid transparent;border-right:calc(var(--px)*2) solid transparent;border-bottom:calc(var(--px)*2) solid var(--gd)}}
{P}.kleq #bar-campanha:not(.more)>#kord #k-form{{background:#3a2a10e8;box-shadow:inset 0 0 0 var(--px) var(--gl)}}
{P}.kleq #bar-campanha:not(.more)>#kord #k-form::after{{border-bottom:0;border-top:calc(var(--px)*2) solid var(--gl)}}
/* os cartões dos pelotões: menores; o pelotão sem ninguém de pé some */
{P} #kros{{gap:calc(var(--px)*1);max-width:46vw}}
{P} #kros button,{P} #kros button.cia,{P} #kros button.com{{width:calc(var(--px)*19);height:calc(var(--px)*27)}}
{P} #kros button::before{{top:calc(var(--px)*1)}}
{P} #kros button.cia::before{{width:calc(var(--px)*15);height:calc(var(--px)*13);margin-left:calc(var(--px)*-7.5);top:calc(var(--px)*2)}}
{P} #kros button>span:first-child{{top:calc(var(--px)*3)}}
{P} #kros button.com>.pc{{top:calc(var(--px)*3)}}
{P} #kros button .ct{{bottom:calc(var(--px)*2)}}
{P} #kros button.pel.fora{{display:none}}
{P} #kgrp.kfs{{bottom:calc(var(--px)*32 + {SAB})}}
/* a ficha do homem escolhido */
{P} #kcard{{bottom:calc(var(--px)*31 + {SAB});width:min(calc(var(--px)*138),44vw);border-width:calc(var(--px)*5);padding:0 0 calc(var(--px)*2);gap:calc(var(--px)*1) calc(var(--px)*3)}}
{P} #kcard:not(.mais) .kc-ia,{P} #kcard:not(.mais)::after{{display:none}}
{P} #kcard #kc-face{{width:calc(var(--px)*18);height:calc(var(--px)*18)}}
{P} #kcard .kc-name{{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*11)}}
{P} #kcard .kc-rank,{P} #kcard .kc-role,{P} #kcard .kc-line{{font-size:calc(var(--pm)*10);line-height:calc(var(--pm)*11)}}
{P} #kcard #kc-more,{P} #kcard #kman button{{font-size:calc(var(--pm)*10);line-height:calc(var(--pm)*10);border-width:calc(var(--px)*3);padding:0 calc(var(--px)*1)}}
{P} #kcard #kman{{gap:calc(var(--px)*1)}}
/* o aviso do meio da tela: a letra do resto do HUD */
{P}.camp .phase{{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*12);--fp:var(--ps);top:calc(var(--px)*52 + {SAT});max-width:44vw;white-space:normal;text-align:center}}
{P}.camp.kfala .phase{{top:calc(var(--px)*72)}}
{P}.camp:has(#kcard:not([hidden])) .phase{{left:50%;top:calc(var(--px)*52 + {SAT});max-width:44vw}}
/* os botões soltos (chamar a horda, tocar o sino, voltar à fila): a letra do resto do HUD */
{P} #kprep.kfs button,{P} #kgrp.kfs button,{P} #ksino.kfs button{{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*11);min-height:calc(var(--px)*15);padding:0 calc(var(--px)*4) 0 calc(var(--px)*2)}}
/* a seta do caminho (o próximo lugar e a distância): a letra do resto do HUD */
{P} #kdir span{{font-size:calc(var(--ps)*10)!important;text-shadow:var(--ps) var(--ps) 0 #000,calc(var(--ps)*-1) 0 0 #000a!important}}
/* a preparação de Hougoumont: o relógio e o botão na mesma linha */
{P} #kprep.kfs{{flex-direction:row;flex-wrap:wrap;align-items:center;gap:calc(var(--px)*2) calc(var(--px)*4);top:calc(var(--px)*27 + {SAT});max-width:46vw}}
{P} #kprep.kfs #kprep-go{{margin-top:0}}
{P} #ksino.kfs{{top:calc(var(--px)*27 + {SAT})}}
}}
/* telas estreitas: os botões do alto ficam só com o ícone */
@media (orientation:landscape) and (max-width:700px){{{P}{{--bt:calc(var(--px)*19)}}{P} #kfs button .lb{{display:none}}{P} #kfs button{{padding-top:calc(var(--px)*3)}}}}
/* as piscadas do tutorial acompanham os botões novos */
body[data-tut="forma"]:not(.kleq) #k-form,body[data-tut="mapa"] #k-velc{{animation:ktut 1s steps(1,end) infinite}}
{FIM}
'''
s=s.replace(END,css+END);open(A,'w',encoding='utf-8').write(s);print('p110_hud: ok',len(css))
