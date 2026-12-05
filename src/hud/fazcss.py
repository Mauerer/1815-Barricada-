# escreve o bloco de CSS do HUD em pixel art (v62) com o kit embutido
import json
K=json.load(open('kit.json'));U=K['U'];NM=len(K['mono']);NC=len(K['cor']);font=open('fonte_b64.txt').read();titb=open('titulo_b64.txt').read().strip();titi=open('titulo_it_b64.txt').read().strip()
mono_idx={n:i for i,n in enumerate(K['mono'])};cor_idx={n:i for i,n in enumerate(K['cor'])}
css=r"""
/* ===== v62: o HUD em PIXEL ART FEITO À MÃO. Tudo desenhado pixel a pixel: a fonte (Barricada Px), os ícones, as molduras
   de madeira com filete de latão e rebites, o pergaminho, os selos das ordens, as flâmulas das seções e a bandeira do Rei
   (que substitui o símbolo da companhia). Cada pixel do desenho vale um número inteiro de pixels da tela (--px), para
   ficar nítido em qualquer celular ===== */
@font-face{font-family:"Barricada Px";src:url(data:font/woff;base64,FONT) format("woff");font-display:block}
:root{--dp:1px;--n:2;--ns:2}
@media (min-resolution:1.4dppx){:root{--dp:.666667px;--n:3;--ns:2}}
@media (min-resolution:1.9dppx){:root{--dp:.5px;--n:4;--ns:3}}
@media (min-resolution:2.4dppx){:root{--dp:.4px;--n:5;--ns:4}}
@media (min-resolution:2.6dppx){:root{--dp:.380952px;--n:5;--ns:4}}
@media (min-resolution:2.9dppx){:root{--dp:.333333px;--n:6;--ns:4}}
@media (min-resolution:3.4dppx){:root{--dp:.285714px;--n:7;--ns:5}}
@media (min-resolution:3.9dppx){:root{--dp:.25px;--n:8;--ns:6}}
@media (min-width:1200px) and (min-height:760px) and (max-resolution:1.3dppx){:root{--n:3;--ns:2}}
:root{--px:calc(var(--dp)*var(--n));--ps:calc(var(--dp)*var(--ns));
  --k-mad:url(MADEIRA);--k-per:url(PERGAMINHO);--k-pap:url(PAPEL);--k-bt:url(BT);--k-bton:url(BTON);--k-btla:url(BTLACRE);--k-eti:url(ETIQUETA);--k-fita:url(FITA);
  --k-selo:url(SELO);--k-seloon:url(SELOON);--k-fl:url(FLAM);--k-flon:url(FLAMON);--k-flluta:url(FLAMLUTA);--k-rei:url(REI);--k-reion:url(REION);
  --k-ml:url(MONOL);--k-seta:url(SETAS);--k-md:url(MONOD);--k-mr:url(MONOR);--k-cor:url(COR)}
#khud,#kros,#kbad,#kcard,.kfs,#bar-campanha,body.camp .phase{font-family:"Barricada Px",monospace;-webkit-font-smoothing:none;-moz-osx-font-smoothing:grayscale;font-synthesis:none;letter-spacing:0;text-rendering:optimizeSpeed}
#khud,#khud *,#kros *,#kbad *,#kcard,#kcard *,.kfs *,#bar-campanha *,#kdir,body.camp .phase{font-family:"Barricada Px",monospace!important;font-weight:400!important;font-style:normal!important}
.pi,.pc{display:block;flex:none;image-rendering:pixelated;image-rendering:crisp-edges}
.pi{width:calc(var(--px)*13);height:calc(var(--px)*13);background:var(--k-ml) calc(var(--px)*-13*var(--i)) 0/calc(var(--px)*13*NMONO) calc(var(--px)*13) no-repeat}
.pc{width:calc(var(--px)*12);height:calc(var(--px)*12);background:var(--k-cor) calc(var(--px)*-12*var(--i)) 0/calc(var(--px)*12*NCOR) calc(var(--px)*12) no-repeat}
.pf{--i:IFRAME}
/* ---- molduras ---- */
html #khud .kh-place,html .phase,html #kcard,html .kfs button,html #bar-campanha,html #bar-campanha button,html #khud .chip{image-rendering:pixelated;image-rendering:crisp-edges}
/* a fita do lugar (pergaminho com rabo de andorinha) e o letreiro */
html #khud{padding:calc(var(--px)*3) calc(var(--px)*4);gap:calc(var(--px)*3) calc(var(--px)*4)}
html #khud .kh-place{clip-path:none;filter:none;background:none;border-style:solid;border-width:calc(var(--px)*3) calc(var(--px)*10);border-image:var(--k-fita) 3 10 fill/calc(var(--px)*3) calc(var(--px)*10) round;
  padding:calc(var(--px)*1) calc(var(--px)*1) 0;color:#2a1c10;font-size:calc(var(--px)*10);line-height:calc(var(--px)*11);letter-spacing:0;white-space:nowrap;display:inline-flex;align-items:center;gap:calc(var(--px)*3)}
html #khud .kh-place::before{display:block;content:"";width:calc(var(--px)*12);height:calc(var(--px)*12);margin:calc(var(--px)*-2) 0;background:var(--k-cor) calc(var(--px)*-12*ISIGN) 0/calc(var(--px)*12*NCOR) calc(var(--px)*12) no-repeat;image-rendering:pixelated}
/* os contadores: etiquetas de couro com filete de latão */
html #khud .kh-chips{gap:calc(var(--px)*2)}
html #khud .chip{background:none;border-radius:0;box-shadow:none;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-eti) 4 fill/calc(var(--px)*4) round;padding:0 calc(var(--px)*1) 0 0;margin:0;gap:calc(var(--px)*2);
  color:#efe2c4;font-size:calc(var(--px)*10);line-height:calc(var(--px)*10);text-shadow:var(--px) var(--px) 0 #120b06;align-items:center}
html #khud .chip .pc{margin:calc(var(--px)*-2) 0 calc(var(--px)*-2) calc(var(--px)*-2)}
html #khud .chip b{font-weight:400;font-variant-numeric:normal}
html #khud .chip.bad{color:#ffb9a6}html #khud .chip.foe{color:#d6e6b8}
html #khud .kh-fps{font-size:calc(var(--ps)*10);line-height:1;background:#0009;padding:var(--ps) calc(var(--ps)*2);border-radius:0;color:#e9dcc0b0}
/* a mensagem do momento: uma tira de pergaminho */
html body.camp .phase{background:none;border:0;border-radius:0;box-shadow:none;border-style:solid;border-width:calc(var(--px)*6);border-image:var(--k-per) 6 fill/calc(var(--px)*6) round;padding:0 calc(var(--px)*2);
  color:#2a1c10;font-size:calc(var(--px)*10);line-height:calc(var(--px)*11);letter-spacing:0;white-space:normal;text-align:center;max-width:min(92vw,calc(var(--px)*240));width:max-content;top:calc(var(--px)*30)}
@media (orientation:portrait){html body.camp .phase{top:calc(var(--px)*44)}}
/* ---- as flâmulas da ordem de batalha (as bandeirinhas): o mesmo desenho, agora em pixels ---- */
html #kros{gap:calc(var(--px)*1);top:calc(var(--px)*24);left:calc(var(--px)*4)}
@media (orientation:portrait){html #kros{top:calc(var(--px)*38)}}
html #kros button,html #kbad button:not(.cia){clip-path:none;filter:drop-shadow(0 var(--px) 0 #0008);box-shadow:none;border:0;border-radius:0;width:calc(var(--px)*14);height:calc(var(--px)*20);padding:calc(var(--px)*3) 0 0;
  background:var(--k-fl) 0 0/100% 100% no-repeat;image-rendering:pixelated;color:#f3dfa2;font-size:calc(var(--px)*10);line-height:calc(var(--px)*9);text-shadow:var(--px) 0 0 #0c1430,0 var(--px) 0 #0c1430;display:block;text-align:center}
html #kros button.luta,html #kros button.luta.baixa{background-image:var(--k-flluta);box-shadow:none;padding-top:calc(var(--px)*4)}
html #kros button[aria-pressed="true"],html #kbad button:not(.cia)[aria-pressed="true"]{background-image:var(--k-flon);box-shadow:none;color:#fff3d0;text-shadow:var(--px) 0 0 #3a0806,0 var(--px) 0 #3a0806}
html #kros button i{position:absolute;left:calc(var(--px)*3);right:calc(var(--px)*3);bottom:calc(var(--px)*7);height:calc(var(--px)*2);margin:0;background:#0c1430}
html #kros button i b{background:#e8c860}html #kros button.baixa i b{background:#e0584a}html #kros button[aria-pressed="true"] i{background:#3a0806}html #kros button[aria-pressed="true"] i b{background:#f3dfa2}
html #kros button.fora{opacity:.4}
html #kbad button:not(.cia){margin:calc(var(--px)*-10) 0 0 calc(var(--px)*-7)}
html #kbad button:not(.cia)::after{width:var(--px);height:calc(var(--px)*6);background:#e9dcc0;box-shadow:var(--px) 0 0 #0006}
html #kbad.sm button:not(.cia){width:calc(var(--ps)*14);height:calc(var(--ps)*20);margin:calc(var(--ps)*-10) 0 0 calc(var(--ps)*-7);font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*9);padding-top:calc(var(--ps)*3)}
/* a companhia inteira: a bandeira do Rei no pique (no lugar do antigo símbolo do capitão) */
html #kbad button.cia{width:calc(var(--px)*20);height:calc(var(--px)*22);margin:calc(var(--px)*-21) 0 0 calc(var(--px)*-3);border:0;border-radius:0;box-shadow:none;background:var(--k-rei) 0 0/100% 100% no-repeat;image-rendering:pixelated;filter:drop-shadow(0 var(--px) 0 #0009)}
html #kbad button.cia::before{background:none;inset:calc(var(--px)*-4)}
html #kbad button.cia::after{display:none}
html #kbad button.cia[aria-pressed="true"]{background-image:var(--k-reion)}
html #kbad.sm button.cia{width:calc(var(--ps)*20);height:calc(var(--ps)*22);margin:calc(var(--ps)*-21) 0 0 calc(var(--ps)*-3)}
/* ---- botões de madeira (Mais, Sair) ---- */
html .kfs{gap:calc(var(--px)*2)}
html .kfs button,html body.kfull .kfs button{background:none;border-radius:0;box-shadow:none;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bt) 4 fill/calc(var(--px)*4) round;padding:0 calc(var(--px)*2) 0 0;min-height:0;
  color:#efe2c4;font-size:calc(var(--px)*10);line-height:calc(var(--px)*10);text-shadow:var(--px) var(--px) 0 #120b06;gap:calc(var(--px)*2);align-items:center}
html .kfs button[aria-pressed="true"]{border-image-source:var(--k-btla);color:#fff3d0}
html .kfs button svg{display:none}
html .kfs button:active{transform:translateY(var(--px))}
/* ---- a placa das formações: madeira escura com filete de latão e quatro rebites ---- */
html body.kfull #bar-campanha:not(.more)>#kform,html body.kfull #bar-campanha:not(.more)>#kfil,html body.kfull #bar-campanha:not(.more)>#kpel{background:none;box-shadow:none;border-radius:0;border-style:solid;border-width:calc(var(--px)*6);border-image:var(--k-mad) 6 fill/calc(var(--px)*6) round;padding:0;gap:calc(var(--px)*1)}
html body.kfull #bar-campanha:not(.more)>#kform{bottom:calc(var(--px)*30 + env(safe-area-inset-bottom));left:calc(var(--px)*4 + env(safe-area-inset-left))}
html body.kfull #bar-campanha:not(.more)>#kfil{bottom:calc(var(--px)*4 + env(safe-area-inset-bottom));left:calc(var(--px)*4 + env(safe-area-inset-left));border-top-width:calc(var(--px)*6)}
html body.kfull #bar-campanha:not(.more)>#kform button,html body.kfull #bar-campanha:not(.more)>#kfil button,html body.kfull #bar-campanha:not(.more)>#kpel button{width:calc(var(--px)*21);min-width:0;height:calc(var(--px)*17);min-height:0;padding:0;border-radius:0;box-shadow:none;background:none;
  border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bt) 4 fill/calc(var(--px)*4) round;color:#efe2c4;display:flex;align-items:center;justify-content:center}
html body.kfull #bar-campanha:not(.more)>#kfil button{height:calc(var(--px)*15)}
html body.kfull #bar-campanha:not(.more)>#kform button[aria-pressed="true"],html body.kfull #bar-campanha:not(.more)>#kfil button[aria-pressed="true"],html body.kfull #bar-campanha:not(.more)>#kpel button[aria-pressed="true"]{border-image-source:var(--k-bton);background:none;box-shadow:none}
html #bar-campanha button[aria-pressed="true"] .pi{background-image:var(--k-md)}
html body.kfull #bar-campanha:not(.more)>#kform button:active,html body.kfull #bar-campanha:not(.more)>#kfil button:active,html body.kfull #bar-campanha:not(.more)>#kpel button:active{transform:translateY(var(--px))}
/* ---- os selos das ordens: botão de farda com a borda serrilhada (madeira) ou de lacre (ordem ligada) ---- */
html body.kfull #bar-campanha:not(.more)>#kord{grid-template-columns:repeat(2,calc(var(--px)*30));gap:calc(var(--px)*3);right:calc(var(--px)*4 + env(safe-area-inset-right));bottom:calc(var(--px)*4 + env(safe-area-inset-bottom))}
html body.kfull #bar-campanha:not(.more)>#kord button{width:calc(var(--px)*30);min-width:0;height:calc(var(--px)*30);min-height:0;padding:calc(var(--px)*4) 0 0;border:0;border-radius:50%;box-shadow:none;gap:0;
  background:var(--k-selo) 0 0/100% 100% no-repeat;image-rendering:pixelated;color:#efe2c4;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;filter:drop-shadow(0 var(--px) 0 #000a)}
html body.kfull #bar-campanha:not(.more)>#kord button[aria-pressed="true"]{background:var(--k-seloon) 0 0/100% 100% no-repeat;border:0;box-shadow:none}
html body.kfull #bar-campanha:not(.more)>#kord button[aria-pressed="true"] .pi{background-image:var(--k-mr)}
html body.kfull #bar-campanha:not(.more)>#kord #k-fogo::before{display:none}
html body.kfull #bar-campanha:not(.more)>#kord button .lb{display:block;font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*9);letter-spacing:0;margin-top:calc(var(--px)*1);text-shadow:var(--ps) var(--ps) 0 #120b06;white-space:nowrap}
html body.kfull #bar-campanha:not(.more)>#kord button:active{transform:translateY(var(--px))}
/* ---- a gaveta "Mais" e a barra fora da tela cheia: madeira, rótulos gravados em latão ---- */
html #bar-campanha,html body.kfull #bar-campanha.more{background:none;box-shadow:none;border-radius:0;border-style:solid;border-width:calc(var(--px)*6);border-image:var(--k-mad) 6 fill/calc(var(--px)*6) round;padding:calc(var(--px)*2) calc(var(--px)*3);gap:calc(var(--px)*4) calc(var(--px)*6)}
html #bar-campanha .grp{gap:calc(var(--px)*2)}
html #bar-campanha .grp>span{font-size:calc(var(--ps)*10);line-height:1;letter-spacing:0;color:#d6b25e;text-transform:none;text-shadow:var(--ps) var(--ps) 0 #120b06;margin-right:calc(var(--px)*1)}
html #bar-campanha button{background:none;border-radius:0;box-shadow:none;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bt) 4 fill/calc(var(--px)*4) round;min-width:0;min-height:0;padding:0 calc(var(--px)*2) 0 0;
  color:#efe2c4;font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*10);letter-spacing:0;text-shadow:var(--ps) var(--ps) 0 #120b06;flex-direction:row;gap:calc(var(--px)*1);align-items:center}
html #bar-campanha button[aria-pressed="true"]{border-image-source:var(--k-bton);background:none;color:#2a1c10;text-shadow:none;box-shadow:none}
html #bar-campanha #ksel button[data-s]:not([data-s="-1"]){width:auto;min-width:calc(var(--px)*16);height:auto;min-height:0;border-radius:0;padding:calc(var(--px)*1) calc(var(--px)*1) 0;font-size:calc(var(--px)*10);line-height:calc(var(--px)*10);justify-content:center}
html #bar-campanha button svg{display:none}
html #bar-campanha button:active{transform:translateY(var(--px))}
/* ---- a ficha do homem: uma folha do livro de registro ---- */
html #kcard{background:none;box-shadow:none;border-radius:0;border-style:solid;border-width:calc(var(--px)*6);border-image:var(--k-pap) 6 fill/calc(var(--px)*6) round;padding:0 calc(var(--px)*1) calc(var(--px)*8);font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*11);color:#2a1c10;gap:calc(var(--px)*2) calc(var(--px)*4)}
html #kcard::before{display:none}
html #kcard::after{font:400 calc(var(--ps)*10)/1 "Barricada Px",monospace;letter-spacing:0;bottom:calc(var(--px)*3);color:#7a6030}
html .kc-rank{font-size:calc(var(--ps)*10);letter-spacing:0;text-transform:none;color:#8e1f1a}
html .kc-name{font:400 calc(var(--px)*10)/calc(var(--px)*11) "Barricada Px",monospace;letter-spacing:0}
html .kc-role,html #kc-state{font-style:normal;color:#5a4630}
html #kc-hp{letter-spacing:0;font-size:calc(var(--ps)*10)}
html #kc-x{width:calc(var(--px)*11);height:calc(var(--px)*11);border-radius:0;border:0;background:var(--k-ml) calc(var(--px)*-11*IXSAIR) 0/calc(var(--px)*11*NMONO) calc(var(--px)*11) no-repeat;filter:brightness(.25) sepia(1);image-rendering:pixelated;font-size:0;color:transparent}
html #kc-more{border-radius:0;border:0;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bt) 4 fill/calc(var(--px)*4) round;background:none;padding:0 calc(var(--px)*1);font:400 calc(var(--ps)*10)/calc(var(--ps)*10) "Barricada Px",monospace;color:#efe2c4;letter-spacing:0;text-shadow:var(--ps) var(--ps) 0 #120b06}
html #kc-det dt{font-size:calc(var(--ps)*10);letter-spacing:0;text-transform:none}
html #kcard #kman button{border-radius:0;border:0;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bt) 4 fill/calc(var(--px)*4) round;background:none;min-height:0;padding:0 calc(var(--px)*2) 0 0;font:400 calc(var(--ps)*10)/calc(var(--ps)*10) "Barricada Px",monospace;letter-spacing:0;color:#efe2c4;text-shadow:var(--ps) var(--ps) 0 #120b06;gap:calc(var(--px)*1)}
html #kcard #kman button[aria-pressed="true"]{border-image-source:var(--k-btla);background:none}
html #kcard #kman button svg{display:none}
html #kc-face{border-radius:0;box-shadow:0 0 0 var(--px) #7a6030,0 0 0 calc(var(--px)*2) #f0e3c4,0 0 0 calc(var(--px)*3) #7a6030}
/* ---- correções de arrumação ---- */
html body.kfull #bar-campanha:not(.more)>#kord button[data-o="ve"],html body.kfull #bar-campanha:not(.more)>#kord button[data-o="vd"]{display:none}
html #khud .kh-chips{border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-eti) 4 fill/calc(var(--px)*4) round;gap:calc(var(--px)*5);padding:0 calc(var(--px)*1)}
html #khud .chip{border:0;border-image:none;padding:0;background:none}
html #khud .chip .pc{margin:calc(var(--px)*-1) 0}
html #kros button{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*9);padding-top:calc(var(--px)*3)}
html #kbad button:not(.cia){font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*9)}
html body.kfull .kfs{top:calc(var(--px)*3);right:calc(var(--px)*3)}
html body.kfull #khud{padding-right:calc(var(--px)*56)}
html #kros{top:calc(var(--px)*25)}
html body.camp .phase{top:calc(var(--px)*48)}
@media (orientation:portrait){
  html body.kfull .kfs button .lb{display:none}html body.kfull .kfs button{padding:0}
  html body.kfull #khud{padding-right:calc(var(--px)*36)}
  html #khud .kh-place{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*11)}
  html #kros{top:calc(var(--px)*45)}html body.camp .phase{top:calc(var(--px)*68);font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*11)}
  html body.kfull #kcard{bottom:calc(var(--px)*70 + env(safe-area-inset-bottom));width:calc(100% - var(--px)*8);left:calc(var(--px)*4)}
  html #khud .kh-chips{flex-wrap:nowrap;gap:calc(var(--px)*4)}html #khud .chip{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*10);gap:var(--px)}
  html #khud .chip .pc{width:calc(var(--ps)*12);height:calc(var(--ps)*12);background-size:calc(var(--ps)*12*NCOR) calc(var(--ps)*12);background-position:calc(var(--ps)*-12*var(--i)) 0}}
html body.kfull #kcard{left:calc(var(--px)*4)}
@media (orientation:landscape){html body.kfull #kcard{bottom:calc(var(--px)*60 + env(safe-area-inset-bottom))}}
html #kros button,html #kbad button:not(.cia){display:flex;flex-direction:column;align-items:center;justify-content:flex-start}
/* os selos: o ícone no meio do selo e o nome gravado embaixo, fora dele */
html body.kfull #bar-campanha:not(.more)>#kord{row-gap:calc(var(--px)*9)}
html body.kfull #bar-campanha:not(.more)>#kord button{padding-top:calc(var(--px)*8);position:relative;overflow:visible}
html body.kfull #bar-campanha:not(.more)>#kord button .lb{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:0;font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*10);color:#efe2c4;text-shadow:var(--ps) var(--ps) 0 #000,calc(var(--ps)*-1) 0 0 #000,0 calc(var(--ps)*-1) 0 #000}
html #kcard{box-sizing:border-box}
html body.kfull #bar-campanha:not(.more)>#kord{bottom:calc(var(--px)*10 + env(safe-area-inset-bottom))}
@media (orientation:portrait){html body.kfull #kcard{bottom:calc(var(--px)*90 + env(safe-area-inset-bottom))}}
/* v64: deitado, a ficha fica ao lado dos painéis da esquerda (que agora são três); enquanto o capitão fala ali, ela some */
@media (orientation:landscape){html body.kfull #kcard{bottom:calc(var(--px)*4 + env(safe-area-inset-bottom));left:calc(var(--px)*84 + env(safe-area-inset-left));width:min(calc(var(--px)*170),calc(100% - var(--px)*158))}html body.kfull.kfala #kcard{display:none}}
html #bar-campanha:not(.more) button{min-width:0}
html body.kfull #bar-campanha.more button,html #bar-campanha button{padding-right:calc(var(--px)*3)}
/* fora da tela cheia o palco é pequeno: a ficha fica mais estreita, com o nome em letra menor */
html body:not(.kfull) #kcard{width:min(calc(var(--px)*150),calc(100% - var(--px)*8));left:calc(var(--px)*4);bottom:calc(var(--px)*4)}
html body:not(.kfull) .kc-name{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*11)}
html body:not(.kfull) #kc-face{width:calc(var(--px)*22);height:calc(var(--px)*22)}
html #khud .kh-place{max-width:100%;min-width:0;overflow:hidden}
/* a seta do rumo: desenhada em 8 lados, com o nome do lugar em letra de pixel */
#kdir .kseta{display:block;width:calc(var(--px)*13);height:calc(var(--px)*13);background:var(--k-seta) calc(var(--px)*-13*var(--d,0)) 0/calc(var(--px)*104) calc(var(--px)*13) no-repeat;image-rendering:pixelated;filter:drop-shadow(var(--px) var(--px) 0 #000b)}
#kdir span{font-size:calc(var(--px)*10)!important;line-height:1;color:#efe2c4;text-shadow:var(--px) var(--px) 0 #000,calc(var(--px)*-1) 0 0 #000a!important}
/* ---- v64: o painel dos pelotões (tela cheia) e a ordem de batalha com a companhia e o comboio ---- */
html body.kfull #bar-campanha:not(.more)>#kpel{bottom:calc(var(--px)*57 + env(safe-area-inset-bottom));left:calc(var(--px)*4 + env(safe-area-inset-left))}
html body.kfull #bar-campanha:not(.more)>#kpel button .lb{display:none}
html body.kfull #bar-campanha:not(.more)>#kpel button{height:calc(var(--px)*15)}
html #kros{align-items:flex-start}
html #kros button.cia{width:calc(var(--px)*20);height:calc(var(--px)*22);padding:0;margin-right:calc(var(--px)*2);background:var(--k-rei) 0 0/100% 100% no-repeat;font-size:0;color:transparent;text-shadow:none}
html #kros button.cia[aria-pressed="true"]{background-image:var(--k-reion)}
html #kros button.cia .lb{display:none}
html #kros button.com{margin-left:calc(var(--px)*2);padding:calc(var(--px)*2) 0 0;display:flex;flex-direction:column;align-items:center}
html #kros button.com .pc{margin:0 auto;width:calc(var(--px)*12);height:calc(var(--px)*12)}
html #kros button.com.so{background-image:var(--k-flon)}
html #kros button.com.para::after{content:"";position:absolute;left:calc(var(--px)*3);right:calc(var(--px)*3);bottom:calc(var(--px)*7);height:calc(var(--px)*2);background:#c8402c}
html #bar-campanha #ksel button[data-w]{display:inline-flex;align-items:center;gap:calc(var(--px)*1)}
/* ---- v63: os avisos da marcha, a fala do capitão e a tela de carregamento ---- */
body:not(.camp) #kav,body:not(.camp) #kobj,body:not(.camp) #kdlg,body:not(.camp) #kload{display:none!important}
html body.kload #busy{display:none!important}
#kav,#kobj,#kdlg,#kload{-webkit-font-smoothing:none;-moz-osx-font-smoothing:grayscale;font-synthesis:none;letter-spacing:0;text-rendering:optimizeSpeed;image-rendering:pixelated}
#kav,#kav *,#kobj,#kobj *,#kdlg,#kdlg *,#kload,#kload *{font-family:"Barricada Px",monospace!important;font-weight:400!important;font-style:normal!important;letter-spacing:0!important}
/* o nome do lugar: letras grandes (o dobro do pixel), contorno escuro, e a linha de baixo sobre um filete dourado */
#kav{position:absolute;left:calc(var(--px)*4);right:calc(var(--px)*4);bottom:51%;z-index:7;display:flex;flex-direction:column;align-items:center;text-align:center;pointer-events:none;opacity:0;transition:opacity .9s steps(5,end);color:#f2e4c3;
  text-shadow:var(--px) 0 0 #140c06,calc(var(--px)*-1) 0 0 #140c06,0 var(--px) 0 #140c06,0 calc(var(--px)*-1) 0 #140c06,calc(var(--px)*2) calc(var(--px)*2) 0 #0009}
#kav.on{opacity:1}
#kav small{font-size:calc(var(--px)*10);line-height:calc(var(--px)*12);color:#e3bd5e}
#kav b{font-size:calc(var(--px)*20);line-height:calc(var(--px)*22);max-width:100%;
  text-shadow:calc(var(--px)*2) 0 0 #140c06,calc(var(--px)*-2) 0 0 #140c06,0 calc(var(--px)*2) 0 #140c06,0 calc(var(--px)*-2) 0 #140c06,calc(var(--px)*2) calc(var(--px)*2) 0 #140c06,calc(var(--px)*-2) calc(var(--px)*-2) 0 #140c06,calc(var(--px)*2) calc(var(--px)*-2) 0 #140c06,calc(var(--px)*-2) calc(var(--px)*2) 0 #140c06,calc(var(--px)*3) calc(var(--px)*4) 0 #000a}
#kav span{margin-top:calc(var(--px)*3);padding-top:calc(var(--px)*3);min-width:calc(var(--px)*96);font-size:calc(var(--px)*10);line-height:calc(var(--px)*12);color:#eadbb9;
  background:linear-gradient(90deg,transparent 0,#e3bd5e calc(var(--px)*10),#e3bd5e calc(100% - var(--px)*10),transparent 100%) 0 0/100% var(--px) no-repeat}
#kav small:empty,#kav span:empty{display:none}
/* o novo objetivo: uma fita de pergaminho com rabo de andorinha */
#kobj{position:absolute;left:50%;top:calc(49% + var(--px)*6);transform:translateX(-50%);z-index:7;pointer-events:none;opacity:0;transition:opacity .6s steps(4,end);box-sizing:border-box;width:max-content;max-width:min(94%,calc(var(--px)*250));
  border-style:solid;border-width:calc(var(--px)*3) calc(var(--px)*10);border-image:var(--k-fita) 3 10 fill/calc(var(--px)*3) calc(var(--px)*10) round;padding:calc(var(--px)*2) calc(var(--px)*2) calc(var(--px)*1);
  display:flex;flex-direction:column;align-items:center;text-align:center;color:#2a1c10;filter:drop-shadow(0 var(--px) 0 #0009)}
#kobj.on{opacity:1}
#kobj small{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*11);color:#8e2a18}
#kobj b{font-size:calc(var(--px)*10);line-height:calc(var(--px)*12)}
/* o capitão fala: caixa de madeira com o rosto dele (o boneco do jogo, de perto), o nome e a fala num pergaminho */
#kdlg{position:absolute;z-index:8;left:calc(var(--px)*4);right:calc(var(--px)*4);top:calc(var(--px)*50);margin:0 auto;max-width:calc(var(--px)*250);box-sizing:border-box;display:flex;gap:calc(var(--px)*3);align-items:flex-start;
  border-style:solid;border-width:calc(var(--px)*6);border-image:var(--k-mad) 6 fill/calc(var(--px)*6) round;padding:var(--px);cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;
  opacity:0;transform:translateY(calc(var(--px)*-4));transition:opacity .24s steps(3,end),transform .24s steps(3,end);filter:drop-shadow(0 calc(var(--px)*2) 0 #0009)}
#kdlg.on{opacity:1;transform:none}
#kd-face{flex:none;width:calc(var(--px)*32);height:calc(var(--px)*32);margin:calc(var(--px)*3) calc(var(--px)*1) calc(var(--px)*3) calc(var(--px)*3);background:#28383a;image-rendering:pixelated;
  box-shadow:0 0 0 var(--px) #7a6030,0 0 0 calc(var(--px)*2) #f0e3c4,0 0 0 calc(var(--px)*3) #7a6030}
#kd-face.fala{animation:kdfala .32s steps(1,end) infinite}
@keyframes kdfala{0%{transform:none}50%{transform:translateY(calc(var(--px)*-1))}}
#kdlg .kd-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(var(--px)*1)}
#kd-name{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*11);color:#e3bd5e;text-shadow:var(--ps) var(--ps) 0 #120b06;padding-left:var(--px)}
#kd-txt{margin:0;border-style:solid;border-width:calc(var(--px)*6);border-image:var(--k-per) 6 fill/calc(var(--px)*6) round;padding:0 calc(var(--px)*2);min-height:calc(var(--px)*24);
  color:#2a1c10;font-size:calc(var(--px)*10);line-height:calc(var(--px)*12);text-align:left;overflow-wrap:break-word}
#kd-go{position:absolute;right:calc(var(--px)*9);bottom:calc(var(--px)*5);width:var(--px);height:var(--px);opacity:0;color:#7a2a18;
  box-shadow:0 0 0 currentColor,var(--px) 0 0 currentColor,calc(var(--px)*2) 0 0 currentColor,calc(var(--px)*3) 0 0 currentColor,calc(var(--px)*4) 0 0 currentColor,var(--px) var(--px) 0 currentColor,calc(var(--px)*2) var(--px) 0 currentColor,calc(var(--px)*3) var(--px) 0 currentColor,calc(var(--px)*2) calc(var(--px)*2) 0 currentColor}
#kdlg.fim #kd-go{opacity:1;animation:kdgo 1s steps(1,end) infinite}
@keyframes kdgo{0%{transform:none}50%{transform:translateY(var(--px))}}
#kd-pula{position:absolute;right:calc(var(--px)*2);top:calc(var(--px)*-1);margin:0;min-height:0;border:0;border-radius:0;border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bt) 4 fill/calc(var(--px)*4) round;background:none;
  padding:0 calc(var(--px)*2);font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*10);color:#efe2c4;text-shadow:var(--ps) var(--ps) 0 #120b06;cursor:pointer}
#kd-pula[hidden]{display:none}
@media (orientation:portrait){#kdlg{top:calc(var(--px)*70)}}
/* em pé, o nome do lugar e o objetivo descem para baixo da caixa do capitão (que fica no alto) */
@media (orientation:portrait){#kav{bottom:46%}#kobj{top:calc(54% + var(--px)*6)}}
html body.kload #bar-campanha{visibility:hidden}
@media (orientation:landscape){html body.kfull #kdlg{top:auto;bottom:calc(var(--px)*6 + env(safe-area-inset-bottom));left:calc(var(--px)*84);right:calc(var(--px)*70)}
  html body.kfull #kobj{top:calc(var(--px)*48)}}
/* enquanto o capitão fala no alto, os recados descem para baixo da caixa */
html body.camp.kfala .phase{top:calc(var(--px)*112)}
@media (orientation:portrait){html body.camp.kfala .phase{top:calc(var(--px)*132)}}
@media (orientation:landscape){html body.camp.kfull.kfala .phase{top:calc(var(--px)*48)}}
/* a tela de carregamento: a bandeira do Rei, o nome do jogo, o capítulo, a barra (couro com filete de latão) e as dicas */
#kload{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:#0b0d0d radial-gradient(ellipse at 50% 42%,#1c2220 0,#0b0d0d 70%);color:#e8d9b8;text-align:center;opacity:1;transition:opacity 1.2s ease;touch-action:none;overflow:hidden}
#kload.sai{opacity:0;pointer-events:none}
#kload .kl-in{display:flex;flex-direction:column;align-items:center;gap:calc(var(--px)*5);padding:calc(var(--px)*8);max-width:calc(var(--px)*240);box-sizing:border-box}
#kload .kl-rei{display:block;width:calc(var(--px)*40);height:calc(var(--px)*44);background:var(--k-rei) 0 0/100% 100% no-repeat;image-rendering:pixelated;filter:drop-shadow(calc(var(--px)*2) calc(var(--px)*2) 0 #0008)}
#kload .kl-t{font-size:calc(var(--px)*30);line-height:calc(var(--px)*30);color:#f2e4c3;text-shadow:calc(var(--px)*3) calc(var(--px)*3) 0 #000}
#kload .kl-t b{display:block;margin-top:calc(var(--px)*2);font-size:calc(var(--px)*20);line-height:calc(var(--px)*20);color:#c8402c;text-shadow:calc(var(--px)*2) calc(var(--px)*2) 0 #000}
#kload .kl-s{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*12);color:#9d8f72}
#kload .kl-cap{display:flex;flex-direction:column;align-items:center;margin-top:calc(var(--px)*4)}
#kload .kl-cap small{font-size:calc(var(--px)*10);line-height:calc(var(--px)*12);color:#e3bd5e}
#kload .kl-cap b{font-size:calc(var(--px)*10);line-height:calc(var(--px)*12);color:#f2e4c3}
#kload .kl-cap span{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*12);color:#b9a988}
#kload .kl-cap small:empty,#kload .kl-cap span:empty{display:none}
#kload .kl-bar{width:calc(var(--px)*150);max-width:80%;height:calc(var(--px)*4);border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-eti) 4 fill/calc(var(--px)*4) round;margin-top:calc(var(--px)*4)}
#kload .kl-bar i{display:block;height:100%;width:0;background:#c8402c;box-shadow:inset 0 calc(var(--px)*-1) 0 #8a2a1c,inset 0 var(--px) 0 #e86a4e}
#kload .kl-msg{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*12);color:#c9b991;min-height:calc(var(--ps)*12)}
#kload .kl-tip{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*12);color:#8d8167;min-height:calc(var(--ps)*36);max-width:calc(var(--px)*200)}
/* tela baixa (celular deitado): a bandeira menor e o nome numa linha só */
@media (max-height:520px){#kload .kl-in{gap:calc(var(--px)*3);padding:calc(var(--px)*4)}#kload .kl-rei{width:calc(var(--px)*20);height:calc(var(--px)*22)}
  #kload .kl-t{font-size:calc(var(--px)*20);line-height:calc(var(--px)*22)}#kload .kl-t b{display:inline;margin:0 0 0 calc(var(--px)*6)}#kload .kl-cap{margin-top:0}#kload .kl-bar{margin-top:calc(var(--px)*2)}#kload .kl-tip{min-height:calc(var(--ps)*24)}}
/* enquanto o nome do lugar está na tela, a seta do rumo some (ficaria por cima dele) */
html body.kavon #kdir{visibility:hidden}
/* ===== v66: avisos limpos. Só a chegada a um lugar aparece grande: o nome em letra de título dourada (Barricada Titulo,
   uma Charter rasterizada em pixels, sem serrilha), com contorno escuro de 1 pixel e sem caixa nem fundo. O ouro é em faixas
   (claro em cima, bronze embaixo), como metal em pixel art. O objetivo novo e os recados do momento viram só texto com
   contorno, sem pergaminho nem fita ===== */
@font-face{font-family:"Barricada Titulo";src:url(data:font/woff;base64,TITULOB) format("woff");font-display:block}
@font-face{font-family:"Barricada Titulo It";src:url(data:font/woff;base64,TITULOI) format("woff");font-display:block}
html #kav{color:#f3d27a;text-shadow:none}
html #kav b{font-family:"Barricada Titulo",serif!important;font-size:calc(var(--px)*18);line-height:calc(var(--px)*21);padding:0 calc(var(--px)*3);text-shadow:none;color:transparent;-webkit-text-fill-color:transparent;
  background:linear-gradient(180deg,#fff6cf calc(var(--px)*0),#fff6cf calc(var(--px)*6),#ffdc72 calc(var(--px)*6),#ffdc72 calc(var(--px)*9),#f0b43c calc(var(--px)*9),#f0b43c calc(var(--px)*12),#c98a26 calc(var(--px)*12),#c98a26 calc(var(--px)*14),#9b5f19 calc(var(--px)*14),#9b5f19 calc(var(--px)*16),#7a4612 calc(var(--px)*16),#7a4612 calc(var(--px)*21)) 0 0/100% calc(var(--px)*21) repeat-y;-webkit-background-clip:text;background-clip:text;
  filter:drop-shadow(var(--px) 0 0 #1a0e05) drop-shadow(calc(var(--px)*-1) 0 0 #1a0e05) drop-shadow(0 var(--px) 0 #1a0e05) drop-shadow(0 calc(var(--px)*-1) 0 #1a0e05) drop-shadow(calc(var(--px)*2) calc(var(--px)*3) 0 #0009)}
html #kav small{font-family:"Barricada Titulo",serif!important;font-size:calc(var(--ps)*18);line-height:calc(var(--ps)*20);color:#e3b84e;letter-spacing:calc(var(--ps)*2)!important;text-shadow:calc(var(--ps)*1) calc(var(--ps)*0) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*0) 0 #1a0e05,calc(var(--ps)*0) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*0) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*1) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*1) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*2) calc(var(--ps)*2) 0 #0008}
html #kav span{font-family:"Barricada Titulo It",serif!important;font-size:calc(var(--ps)*18);line-height:calc(var(--ps)*20);color:#f2e2b4;margin-top:calc(var(--px)*2);padding-top:calc(var(--px)*4);min-width:calc(var(--px)*110);text-shadow:calc(var(--ps)*1) calc(var(--ps)*0) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*0) 0 #1a0e05,calc(var(--ps)*0) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*0) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*1) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*1) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*2) calc(var(--ps)*2) 0 #0008;
  background:linear-gradient(90deg,transparent 0,#b9822a calc(var(--px)*14),#f3d27a 50%,#b9822a calc(100% - var(--px)*14),transparent 100%) 50% 0/100% var(--px) no-repeat}
html #kobj{border:0;border-image:none;background:none;padding:0;filter:none;color:#f2e2b4;text-shadow:calc(var(--ps)*1) calc(var(--ps)*0) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*0) 0 #1a0e05,calc(var(--ps)*0) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*0) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*1) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*1) calc(var(--ps)*-1) 0 #1a0e05,calc(var(--ps)*-1) calc(var(--ps)*1) 0 #1a0e05,calc(var(--ps)*2) calc(var(--ps)*2) 0 #0008}
html #kobj small{font-size:calc(var(--ps)*10);line-height:calc(var(--ps)*12);color:#e3b84e}
html #kobj b{font-family:"Barricada Titulo It",serif!important;font-size:calc(var(--ps)*18);line-height:calc(var(--ps)*20)}
html body.camp .phase{--fp:var(--px);border:0;border-image:none;background:none;box-shadow:none;padding:0 var(--px);color:#f1e0b6;text-shadow:calc(var(--fp)*1) calc(var(--fp)*0) 0 #140c06,calc(var(--fp)*-1) calc(var(--fp)*0) 0 #140c06,calc(var(--fp)*0) calc(var(--fp)*1) 0 #140c06,calc(var(--fp)*0) calc(var(--fp)*-1) 0 #140c06,calc(var(--fp)*1) calc(var(--fp)*1) 0 #140c06,calc(var(--fp)*-1) calc(var(--fp)*-1) 0 #140c06,calc(var(--fp)*1) calc(var(--fp)*-1) 0 #140c06,calc(var(--fp)*-1) calc(var(--fp)*1) 0 #140c06,calc(var(--fp)*1) calc(var(--fp)*2) 0 #0007}
@media (orientation:portrait){html body.camp .phase{--fp:var(--ps)}}
/* enquanto o objetivo novo está na tela, a seta do rumo some (o texto dela ficaria por baixo) */
html body.kobjon #kdir{visibility:hidden}
/* v67: a seta dourada na borda do palco aponta para o assunto da fala, quando ele está fora da tela */
#kfoco{position:absolute;left:0;top:0;z-index:6;pointer-events:none;width:calc(var(--px)*15);height:calc(var(--px)*15);filter:drop-shadow(var(--px) 0 0 #1a0e05) drop-shadow(calc(var(--px)*-1) 0 0 #1a0e05) drop-shadow(0 var(--px) 0 #1a0e05) drop-shadow(0 calc(var(--px)*-1) 0 #1a0e05)}
#kfoco i{display:block;width:100%;height:100%;background:linear-gradient(180deg,#fff2b0 0,#f0b43c 55%,#b9822a 100%);clip-path:polygon(0 33%,47% 33%,47% 7%,100% 50%,47% 93%,47% 67%,0 67%);transform-origin:50% 50%}
#kfoco[hidden]{display:none}
/* o nome de quem fala numa linha só (com reticências se não couber), sem passar por baixo do botão Pular */
#kd-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* v66: Ocupar (a casa): em tela cheia fica sozinho em cima dos quatro selos das ordens */
html body.kfull #bar-campanha:not(.more)>#kord #k-ocup{order:-1;grid-column:1/-1;justify-self:center}
/* o vão ao lado do Ocupar não pode tapar o palco: o grupo deixa passar o toque e só os botões o recebem */
html body.kfull #bar-campanha:not(.more)>#kord{pointer-events:none}html body.kfull #bar-campanha:not(.more)>#kord button{pointer-events:auto}
/* ===== v66: o MENU com a cara do HUD do jogo: o título na letra dourada da chegada (cada pixel da letra vale dois pixels
   pequenos), a linha de baixo em itálico, os botões em moldura de madeira com filete de latão e o ícone de pixel de cada um,
   e as configurações num quadro de madeira com botões do HUD (o escolhido leva o lacre) ===== */
html #menu{-webkit-font-smoothing:none;-moz-osx-font-smoothing:grayscale;font-synthesis:none;text-rendering:optimizeSpeed}
html #menu h1{font-family:"Barricada Titulo",serif;font-weight:400;letter-spacing:0;font-size:calc(var(--ps)*36);line-height:calc(var(--ps)*42);margin:0;padding:0 calc(var(--ps)*4);
  color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;background:linear-gradient(180deg,#fff6cf calc(var(--ps)*0),#fff6cf calc(var(--ps)*12),#ffdc72 calc(var(--ps)*12),#ffdc72 calc(var(--ps)*18),#f0b43c calc(var(--ps)*18),#f0b43c calc(var(--ps)*24),#c98a26 calc(var(--ps)*24),#c98a26 calc(var(--ps)*28),#9b5f19 calc(var(--ps)*28),#9b5f19 calc(var(--ps)*32),#7a4612 calc(var(--ps)*32),#7a4612 calc(var(--ps)*42)) 0 0/100% calc(var(--ps)*42) repeat-y;-webkit-background-clip:text;background-clip:text;
  filter:drop-shadow(calc(var(--ps)*2) 0 0 #1a0e05) drop-shadow(calc(var(--ps)*-2) 0 0 #1a0e05) drop-shadow(0 calc(var(--ps)*2) 0 #1a0e05) drop-shadow(0 calc(var(--ps)*-2) 0 #1a0e05) drop-shadow(calc(var(--ps)*3.0) calc(var(--ps)*4) 0 #000a)}
html #menu .mn-rule{color:#d9a83e;shape-rendering:crispEdges;filter:drop-shadow(0 var(--ps) 0 #140c06)}
html #menu .mn-sub{font:400 calc(var(--ps)*18)/calc(var(--ps)*20) "Barricada Titulo It",serif;letter-spacing:0;text-transform:none;color:#f2e2b4;text-shadow:calc(var(--ps)*1) calc(var(--ps)*0) 0 #140c06,calc(var(--ps)*-1) calc(var(--ps)*0) 0 #140c06,calc(var(--ps)*0) calc(var(--ps)*1) 0 #140c06,calc(var(--ps)*0) calc(var(--ps)*-1) 0 #140c06,calc(var(--ps)*1) calc(var(--ps)*1) 0 #140c06,calc(var(--ps)*-1) calc(var(--ps)*-1) 0 #140c06,calc(var(--ps)*1) calc(var(--ps)*-1) 0 #140c06,calc(var(--ps)*-1) calc(var(--ps)*1) 0 #140c06,calc(var(--ps)*2) calc(var(--ps)*2) 0 #0009;margin-top:calc(var(--px)*2)}
html .mn-col{gap:calc(var(--px)*3)}
html .mn-col>button{font:400 calc(var(--ps)*18)/calc(var(--ps)*20) "Barricada Titulo",serif;letter-spacing:0;color:#f1dfb0;text-shadow:calc(var(--ps)*1) calc(var(--ps)*0) 0 #140c06,calc(var(--ps)*-1) calc(var(--ps)*0) 0 #140c06,calc(var(--ps)*0) calc(var(--ps)*1) 0 #140c06,calc(var(--ps)*0) calc(var(--ps)*-1) 0 #140c06,calc(var(--ps)*1) calc(var(--ps)*1) 0 #140c06,calc(var(--ps)*-1) calc(var(--ps)*-1) 0 #140c06,calc(var(--ps)*1) calc(var(--ps)*-1) 0 #140c06,calc(var(--ps)*-1) calc(var(--ps)*1) 0 #140c06,calc(var(--ps)*2) calc(var(--ps)*2) 0 #0009;text-align:left;
  background:none;border:0;border-radius:0;box-shadow:none;border-style:solid;border-width:calc(var(--px)*6);border-image:var(--k-mad) 6 fill/calc(var(--px)*6) round;
  padding:var(--px) calc(var(--px)*8) var(--px) calc(var(--px)*19);min-width:calc(var(--px)*118);image-rendering:pixelated;filter:drop-shadow(0 calc(var(--px)*2) 0 #0009)}
html .mn-col>button::before{content:"";position:absolute;left:calc(var(--px)*2);top:0;bottom:0;margin:auto 0;width:calc(var(--px)*13);height:calc(var(--px)*13);border-radius:0;box-shadow:none;
  background:var(--k-ml) calc(var(--px)*-13*var(--i,0)) 0/calc(var(--px)*13*NMONO) calc(var(--px)*13) no-repeat;image-rendering:pixelated}
html .mn-col>button[data-a="campanha"]{--i:IXCIA}html .mn-col>button[data-a="mapa"]{--i:IXPLACA}html .mn-col>button[data-a="oficina"]{--i:IXK3}html .mn-col>button[data-a="config"]{--i:IXMENU}html #mn-cfg>button[data-a="voltar"]{--i:IXVE}
html .mn-col>button:hover,html .mn-col>button:focus-visible{color:#fff6d6;outline:none;filter:drop-shadow(0 calc(var(--px)*2) 0 #0009) brightness(1.12)}
html .mn-col>button:active{transform:translateY(var(--px))}
html #mn-cfg{background:none;border:0;border-radius:0;box-shadow:none;border-style:solid;border-width:calc(var(--px)*6);border-image:var(--k-mad) 6 fill/calc(var(--px)*6) round;padding:calc(var(--px)*2) calc(var(--px)*3);gap:calc(var(--px)*3);
  filter:drop-shadow(0 calc(var(--px)*2) 0 #0009)}
html #mn-cfg .grp>span{font:400 calc(var(--ps)*10)/calc(var(--ps)*12) "Barricada Px",monospace;letter-spacing:0;text-transform:none;color:#e3b84e;text-shadow:var(--ps) var(--ps) 0 #120b06}
html #mn-cfg .grp button{font:400 calc(var(--ps)*10)/calc(var(--ps)*10) "Barricada Px",monospace;letter-spacing:0;color:#efe2c4;text-shadow:var(--ps) var(--ps) 0 #120b06;background:none;border:0;border-radius:0;box-shadow:none;
  border-style:solid;border-width:calc(var(--px)*4);border-image:var(--k-bt) 4 fill/calc(var(--px)*4) round;padding:0 calc(var(--px)*2);min-height:0}
html #mn-cfg .grp button[aria-pressed="true"]{background:none;border-image-source:var(--k-btla);color:#fff3d0}
html #mn-cfg>button{padding-left:calc(var(--px)*19);min-width:0;align-self:flex-start}html #mn-cfg>button::before{display:block}
/* em pé, o ano desce para a linha de baixo (sem a vírgula); os botões do menu com a mesma largura e o texto numa linha;
   deitado, os quatro em duas colunas */
html #menu h1 .mn-ano{white-space:nowrap}
@media (orientation:portrait){html #menu h1 .mn-c{display:none}html #menu h1 .mn-ano{display:block}}
html #mn-main{align-items:stretch;width:max-content;max-width:100%}html .mn-col>button{white-space:nowrap}
@media (orientation:landscape){html #mn-main{display:grid;grid-template-columns:repeat(2,max-content);gap:calc(var(--px)*3) calc(var(--px)*5);width:auto}html #mn-main>button{text-align:left;min-width:calc(var(--px)*118)}}
html #menu .mn-foot{font:400 calc(var(--ps)*10)/calc(var(--ps)*12) "Barricada Px",monospace;letter-spacing:0;color:#d9cdb0;text-shadow:var(--ps) var(--ps) 0 #000}
html body #kdlg.pula #kd-name{padding-right:calc(var(--px)*46)}
/* ===== fim v62 HUD ===== */
"""
rep={'FONT':font,'TITULOB':titb,'TITULOI':titi,'MADEIRA':U['madeira'],'PERGAMINHO':U['pergaminho'],'PAPEL':U['papel'],'BTON':U['bt_on'],'BTLACRE':U['bt_lacre'],'BT':U['bt'],'ETIQUETA':U['etiqueta'],'FITA':U['fita'],
     'SELOON':U['selo_on'],'SELO':U['selo'],'FLAMON':U['flam_on'],'FLAMLUTA':U['flam_luta'],'FLAM':U['flam'],'REION':U['rei_on'],'REI':U['rei'],'MONOL':U['mono'],'SETAS':U['setas'],'MONOD':U['mono_d'],'MONOR':U['mono_r'],'COR':U['cor'],
     'NMONO':str(NM),'IXCIA':str(mono_idx['cia']),'IXPLACA':str(mono_idx['placa']),'IXK3':str(mono_idx['k3']),'IXMENU':str(mono_idx['menu']),'IXVE':str(mono_idx['ve']),'NCOR':str(NC),'ISIGN':str(cor_idx['sign']),'IXSAIR':str(mono_idx['sair']),'IFRAME':'0'}
import re
css=re.sub(r'\b('+'|'.join(sorted(rep,key=len,reverse=True))+r')\b',lambda m:rep[m.group(1)],css)
open('hud_px.css','w').write(css);json.dump({'mono':mono_idx,'cor':cor_idx},open('idx.json','w'))
print('css',len(css),'bytes; ícones',NM,NC)
