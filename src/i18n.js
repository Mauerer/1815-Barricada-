// ================= IDIOMA (v69): português ou inglês =================
// O jogo é escrito em português. Em inglês, cada texto que aparece na tela passa por tr(): primeiro o dicionário exato
// (I18N_EN, gerado de i18n/ui_en.py e das falas de i18n/falas.py), depois as partes separadas por " · ", depois as regras
// abaixo, para os textos montados com números e nomes. Um observador da página traduz o que o jogo escreve nela (textos e
// rótulos), sem mexer no código de cada tela; a fala, que aparece letra a letra, é traduzida na fonte (kDlgStep), e a caixa
// dela fica fora do observador (data-noi18n). Trocar de idioma recarrega a página.
const I18N_ON=CFG.lang===1;
function trL(pt,en){return I18N_ON?en:pt}
window.trL=trL;   // o mapa da campanha roda noutro escopo
const I18N_ORD=function(n){n=+n;const a=n%10,b=n%100;return n+(a===1&&b!==11?'st':a===2&&b!==12?'nd':a===3&&b!==13?'rd':'th')};
const I18N_KM=function(s){return s.replace(/(\d),(\d)/g,'$1.$2')};
const I18N_R=[
  [/^(\d+(?:,\d+)?) (k?m)$/,function(m){return I18N_KM(m[1])+' '+m[2]}],
  [/^(\d+) qps$/,'$1 fps'],
  [/^Homens (\d+\/\d+)$/,'Men $1'],[/^Feridos (\d+)$/,'Wounded $1'],[/^Cartuchos (\d+)$/,'Cartridges $1'],[/^Rações (\d+)$/,'Rations $1'],
  [/^Infectados (\d+)$/,'Infected $1'],
  [/^Vitória: a companhia chegou a Hougoumont\.\s*([\s\S]*)$/,function(m){return 'Victory: the company reached Hougoumont.'+(m[1]?' '+trSeg(m[1]):'')}],
  [/^A companhia caiu\.\s*([\s\S]*)$/,function(m){return 'The company has fallen.'+(m[1]?' '+trSeg(m[1]):'')}],
  [/^Vitória: (.+)$/,'Victory: $1'],
  [/^(\d+) de (\d+) carroças$/,'$1 of $2 wagons'],
  [/^A caminho de (.+)$/,'On the way to $1'],
  [/^CAPÍTULO ([IVXL]+)$/,'CHAPTER $1'],[/^Capítulo ([IVXL]+)$/,'Chapter $1'],[/^(\d+) homens$/,'$1 men'],
  [/^Marchar até (.+)$/,'March to $1'],
  [/^Preparando as tropas… (.*)$/,'Preparing the troops… $1'],
  [/^Fardando a companhia… (.*)$/,'Uniforming the company… $1'],
  [/^Carroça (\d+): ninguém perto para descarregar \((\d+) cartuchos, (\d+) rações\)$/,'Wagon $1: no one near to unload it ($2 cartridges, $3 rations)'],
  [/^Carroça (\d+): \+(\d+) cartuchos \(restam (\d+)\)$/,'Wagon $1: +$2 cartridges ($3 left)'],
  [/^Carroça (\d+): \+(\d+) rações \(restam (\d+)\)$/,'Wagon $1: +$2 rations ($3 left)'],
  [/^Carroça (\d+) vazia$/,'Wagon $1 is empty'],
  [/^Prussianos na companhia: \+(\d+)$/,'Prussians join the company: +$1'],
  [/^Franceses na companhia: \+(\d+)$/,'Frenchmen join the company: +$1'],
  [/^Ocupar a casa: (\d+) (?:homem|homens)( \(dois andares\))?$/,function(m){return 'Occupy the house: '+m[1]+(m[1]==='1'?' man':' men')+(m[2]?' (two floors)':'')}],
  [/^Revistar a casa: (\d+) (?:homem|homens)$/,function(m){return 'Search the house: '+m[1]+(m[1]==='1'?' man':' men')}],
  [/^Casa revistada: \+(\d+) cartuchos$/,'House searched: +$1 cartridges'],
  [/^Casa revistada: \+(\d+) rações$/,'House searched: +$1 rations'],
  [/^Socorrer (.+)$/,'Aid $1'],
  [/^(.+): atacar$/,'$1: attack'],
  [/^vida (\d+\/\d+)$/,'health $1'],
  [/^(\d+) abates$/,'$1 kills'],
  [/^(\d+) anos$/,'$1 years'],
  [/^1 ano de serviço$/,'1 year’s service'],
  [/^(\d+) anos de serviço$/,'$1 years’ service'],
  [/^(\d+)º pelotão$/,function(m){return I18N_ORD(m[1])+' platoon'}],
  [/^([IVX]+) seção$/,'Section $1'],
  [/^Abatidos: (\d+)$/,'Kills: $1'],
  [/^Roupa (\d+\/\d+)$/,'Outfit $1'],
  // os marcos do mapa, que o cenário já passa do francês para o português
  [/^Igreja de (.+)$/,'Church of $1'],[/^Capela de (.+)$/,'Chapel of $1'],[/^Abadia de (.+)$/,'$1 Abbey'],[/^Castelo de (.+)$/,'$1 Castle'],
  [/^Quinta de (.+)$/,function(m){return m[1].charAt(0).toUpperCase()+m[1].slice(1)+' Farm'}],
  // a aba do mapa
  [/^pelos caminhos de hoje$/,'by today’s roads'],[/^cerca de$/,'about'],[/^de marcha a 4 km\/h$/,'of marching at 4 km/h'],
  [/^(.+?) a (.+): (\d+(?:[.,]\d+)? k?m)$/,function(m){return m[1]+' to '+m[2]+': '+I18N_KM(m[3])}],
  [/^\(em linha reta (\d+(?:[.,]\d+)? k?m)\)$/,function(m){return '(as the crow flies '+I18N_KM(m[1])+')'}],
  [/^(.+ m)\. A campanha já corre sobre este mapa, em escala real: .*$/,'$1. The campaign already runs on this map, at real scale: the roads, woods and water are today’s (motorways left out); the 1815 layout comes from the Ferraris map.']];
// o que já foi traduzido (textos com números mudam muito: o guardado é esvaziado quando enche)
const I18N_C=new Map();
function tr(s){if(!I18N_ON||typeof s!=='string'||!s)return s;let r=I18N_C.get(s);if(r!==undefined)return r;
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);r=m[2]?m[1]+trSeg(m[2])+m[3]:s;if(I18N_C.size>4000)I18N_C.clear();I18N_C.set(s,r);return r}
function trSeg(c){const e=I18N_EN[c];if(e!==undefined)return e;
  if(c.indexOf('·')>=0){const P=c.split(/(\s*·\s*)/);if(P.length>1){let ch=false;for(let i=0;i<P.length;i+=2){if(!P[i])continue;const t=trOne(P[i]);if(t!==P[i]){P[i]=t;ch=true}}if(ch)return P.join('')}}
  return trOne(c)}
function trOne(c){const e=I18N_EN[c];if(e!==undefined)return e;for(let i=0;i<I18N_R.length;i++){const q=I18N_R[i],m=q[0].exec(c);if(m)return typeof q[1]==='function'?q[1](m):c.replace(q[0],q[1])}return c}
// o observador: traduz o texto e os rótulos (aria-label, title) de tudo o que entra na página ou muda nela. Nunca toca em
// scripts e estilos (há código que lê o próprio texto dos scripts) nem no que estiver dentro de [data-noi18n]
const I18N_SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1,svg:1,SVG:1},I18N_AT=['aria-label','title','placeholder'],I18N_W=new WeakMap(),
  I18N_F={acceptNode:function(n){return n.nodeType===1&&(I18N_SKIP[n.nodeName]||n.hasAttribute('data-noi18n'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}};
function i18nText(n){const v=n.data;if(!v||I18N_W.get(n)===v||!/[A-Za-zÀ-ú]/.test(v))return;const t=tr(v);if(t!==v){I18N_W.set(n,t);n.data=t}}
function i18nAttrs(e){for(let k=0;k<I18N_AT.length;k++){const v=e.getAttribute(I18N_AT[k]);if(!v)continue;const t=tr(v);if(t!==v)e.setAttribute(I18N_AT[k],t)}}
function i18nFora(e){return !e||I18N_SKIP[e.nodeName]||(e.closest&&e.closest('[data-noi18n]'))}
function i18nTree(r){if(r.nodeType===3){if(!i18nFora(r.parentNode))i18nText(r);return}if(r.nodeType!==1||i18nFora(r))return;i18nAttrs(r);
  const w=document.createTreeWalker(r,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,I18N_F);let c;while((c=w.nextNode())){if(c.nodeType===3)i18nText(c);else i18nAttrs(c)}}
(function(){if(!I18N_ON)return;document.documentElement.lang='en';i18nTree(document.body);
  new MutationObserver(function(L){for(let i=0;i<L.length;i++){const m=L[i];
    if(m.type==='childList'){const A=m.addedNodes;for(let k=0;k<A.length;k++)i18nTree(A[k])}
    else if(m.type==='characterData'){if(!i18nFora(m.target.parentNode))i18nText(m.target)}
    else if(!i18nFora(m.target))i18nAttrs(m.target)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_AT})})();
