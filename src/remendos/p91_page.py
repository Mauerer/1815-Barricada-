# v91: a formação de marcha (Salvar / Marcha) refeita para não mexer em ninguém. Roda o p89_page.py (que refaz boneco/camp_page.js
# a partir da v88) e aplica por cima as correções da v91
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
if os.system('python3 rel/p89_page.py'): sys.exit('p91_page: o p89_page falhou')
s=open('boneco/camp_page.js',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p91_page: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
def troca(ini,fim,novo):
    global s
    a=s.find(ini);b=s.find(fim)
    if a<0 or b<0 or b<a or s.count(ini)!=1 or s.count(fim)!=1: sys.exit('p91_page: não achei o trecho '+ini[:60])
    s=s[:a]+novo+s[b:]

# ---- SALVAR: cada um fica onde está. Antes, o estado-maior (capitão, bandeiras, tambor, cirurgião, pioneiros) ficava sem lugar na
# formação de marcha e ia todo para a cabeça da coluna, por cima do 1º pelotão (as vagas pulavam até 27 m); cada pelotão recomeçava
# no centro dos homens e virava para a estrada. Agora a frente de cada pelotão, o rumo dela em relação à estrada e o lugar de cada
# homem do estado-maior viram metros ao longo da estrada e de lado, e é isso que a formação de marcha repõe
troca('function kMarchaSalva(S){','function kMarchaLiga(S,on,quieto){',
r'''function kDifA(a){return ((a%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI}
// x, z (e o rumo f) em [metros adiante da âncora da companhia ao longo da estrada, metros para a direita, rumo menos o da estrada];
// longe da estrada (mais de 25 m), no quadro da companhia
function kMarchaOnde(S,A,longe,x,z,f){if(longe){const G=[Math.sin(S.gf),Math.cos(S.gf)],dx=x-S.ax,dz=z-S.az;return [Math.round((dx*G[0]+dz*G[1])*10)/10,Math.round((dx*G[1]-dz*G[0])*10)/10,kDifA(f-S.gf)]}
  const q=kRotaS(x,z),R=kWP.rotaEm(q[0]);return [Math.round((q[0]-A[0])*10)/10,Math.round(q[1]*10)/10,kDifA(f-Math.atan2(R[2],R[3]))]}
// o lugar de cada homem do estado-maior (pela classe e pela ordem dentro dela: '3.1' é o primeiro pioneiro), tirado da vaga de agora
function kMarchaEst(S,A,longe){const ST=CampSim.ST,est={},nk={};for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1;est[K+'.'+j]=kMarchaOnde(S,A,longe,S.slx[i],S.slz[i],S.slf[i])}return est}
function kMarchaSalva(S){if(!S||!kWP||!kMap.real){kToast('A formação de marcha só vale na estrada da campanha');return}
  const ST=CampSim.ST,A=kRotaS(S.ax,S.az),longe=A[2]>25,sec=[],L=[];
  for(let k=0;k<S.nSec;k++){let n=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==k||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;n++}
    if(!n){sec.push(null);continue}const c=S.secAnc(k),q=kMarchaOnde(S,A,longe,c[0],c[1],S.secFace(k));sec.push([q[0],Math.max(-30,Math.min(30,q[1])),S.secOwn[k]?S.sform[k]:0,S.secOwn[k]?S.sfil[k]:0,q[2]]);L.push([q[0],kSecNome(S,k)])}
  const wag=(kWag||[]).map(function(w,i){const v=kWagHold!==null?Math.min(kWagHold,kProg+12)-i*10:kWagS(w);return Math.round((v-A[0])*10)/10});if(wag.length)L.push([wag.reduce(function(a,b){return a+b},0)/wag.length,trL('carroças','wagons')]);
  kMarcha.F={sec:sec,wag:wag,div:S.div,est:kMarchaEst(S,A,longe),v:91};kMarchaGuarda(S);L.sort(function(a,b){return b[0]-a[0]});
  for(let k=0;k<16;k++)S.secSolto[k]=0;kMarcha.on=true;kMarcha.t=0;kWagHold=null;S.sel=-1;S.man=-1;kWagSel=false;kMarchaStep(0,S);kUi();
  kToast(trL('Formação de marcha salva','March formation saved')+': '+L.map(function(q){return q[1]}).join(' · ')+'. '+trL('Toque na companhia para reorganizar.','Tap the company to regroup.'))}
''')

# ---- MARCHA: a cada passo (antes, a cada quarto de segundo, e a âncora do pelotão andava-parava-andava), com o rumo guardado de
# cada pelotão e o estado-maior no lugar dele
troca('function kMarchaStep(dt,S){','// a vaga de cada carroça no comboio',
r'''function kMarchaStep(dt,S){if(!kMarcha.on||!kMarcha.F||!kWP||!kMap.real)return;
  const F=kMarcha.F,A=kRotaS(S.ax,S.az),longe=A[2]>25,G=[Math.sin(S.gf),Math.cos(S.gf)];let nov=false;kMarcha.sA=A[0];kMarcha.longe=longe;
  // uma formação salva antes da v91 não tem o estado-maior: fica onde ele está agora (atrás da coluna)
  if(!F.est)F.est=kMarchaEst(S,A,longe);
  const em=function(q){if(!longe){const R=kWP.rotaEm(Math.max(0,Math.min(kWP.total,A[0]+q[0])));return [R[0]-kOx+R[3]*q[1],R[1]-kOz-R[2]*q[1],Math.atan2(R[2],R[3])+(q[4]||0)]}
    return [S.ax+G[0]*q[0]+G[1]*q[1],S.az+G[1]*q[0]-G[0]*q[1],S.gf+(q[4]||0)]};
  for(let k=0;k<S.nSec&&k<F.sec.length;k++){const q=F.sec[k];if(!q||S.secSolto[k])continue;const p=em(q);
    const era=S.secOwn[k]===2;S.secPrende(k,p[0],p[1],p[2]);if(!era){S.sform[k]=q[2]||0;S.sfil[k]=q[3]||0;nov=true}}
  {const ST=CampSim.ST,nk={};for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1,q=F.est[K+'.'+j];if(!q)continue;const p=em([q[0],q[1],0,0,q[2]]);S.estVaga(i,p[0],p[1],p[2])}}
  if(nov)S.reslot()}
''')
# ---- v91b: O CARTÃO DO ESTADO-MAIOR. Não havia como escolher só o grupinho do capitão (capitão, bandeiras, tambor, cirurgião e os
# pioneiros que não estão a trabalhar) sem levar os pelotões. Agora há um cartão (v91c: uma flâmula como as dos pelotões, com "EM" e a
# barra de quantos estão de pé; o chapéu solto num quadrado escuro destoava dos outros cartões) logo
# depois do da companhia: toque e o estado-maior é um grupo escolhido, como o do quadro; toque no chão manda só eles; "Voltar à fila"
# ou o cartão da companhia devolvem-nos à formação; tocar de novo no cartão larga a escolha
rep("let kSelM=false,kGrp=[],kBox=null;","let kSelM=false,kGrp=[],kBox=null,kGrpEst=false;")
rep("function kGrpLimpa(){if(!kGrp.length&&!kSelM)return;kGrp.length=0;","function kGrpLimpa(){kGrpEst=false;if(!kGrp.length&&!kSelM)return;kGrp.length=0;")
rep("kGrp.length=0;kGrpS.fill(0);if(x1-x0<14&&y1-y0<14){","kGrpEst=false;kGrp.length=0;kGrpS.fill(0);if(x1-x0<14&&y1-y0<14){")
rep("const t=n+' '+trL(n>1?'homens':'homem',n>1?'men':'man'),e=kEl('kgrp-t');","const t=(kGrpEst?trL('Estado-maior','Staff')+' · ':'')+n+' '+trL(n>1?'homens':'homem',n>1?'men':'man'),e=kEl('kgrp-t');")
rep("kRos.cia=mk('cia','<span class=\"lb\">Cia</span><em class=\"ct\"></em>','Companhia inteira, com o comboio',kSelCia);kRos.ciaCt=kRos.cia.querySelector('.ct');",
    "kRos.cia=mk('cia','<span class=\"lb\">Cia</span><em class=\"ct\"></em>','Companhia inteira, com o comboio',kSelCia);kRos.ciaCt=kRos.cia.querySelector('.ct');\n"
    "  kRos.est=mk('pel est','<span>'+trL('EM','HQ')+'</span><i><b></b></i><em class=\"ct\"></em>',trL('Estado-maior: o capitão, as bandeiras, o tambor, o cirurgião e os pioneiros livres, sem os pelotões','Staff: the captain, the colours, the drummer, the surgeon and the free pioneers, without the platoons'),kSelEst);kRos.estCt=kRos.est.querySelector('.ct');kRos.estBar=kRos.est.querySelector('b');kRos.estN=-1;")
rep("if(kRos.cia)kRos.cia.setAttribute('aria-pressed',cia?'true':'false');",
    "if(kRos.cia)kRos.cia.setAttribute('aria-pressed',cia?'true':'false');if(kRos.est)kRos.est.setAttribute('aria-pressed',kGrpEst&&kGrp.length?'true':'false');")
rep("tot=S.alive;if(kRos.ciaCt&&kRos.ciaN!==tot){kRos.ciaN=tot;kRos.ciaCt.textContent=tot}",
    "tot=S.alive;if(kRos.ciaCt&&kRos.ciaN!==tot){kRos.ciaN=tot;kRos.ciaCt.textContent=tot}if(kRos.estCt){let ne=0,te=0;for(let i=0;i<S.nS;i++)if(S.sec[i]<0&&!S.sdrv[i]&&!S.sbrd[i]){te++;if(S.ss[i]<ST.S_DOWN)ne++}if(kRos.estN!==ne){kRos.estN=ne;kRos.estCt.textContent=ne;kRos.estBar.style.width=Math.round(ne*100/Math.max(1,te))+'%';kRos.est.classList.toggle('fora',ne===0)}}")
rep("function kSelPio(){",
    "// v91b: quem do estado-maior pode ser mandado agora (de pé, fora das casas e das carroças, sem tratar nem arrastar ninguém; o\n"
    "// pioneiro só se não estiver numa obra)\n"
    "function kEstQuem(S){const ST=CampSim.ST,L=[];for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0||S.sin[i])continue;const st=S.ss[i];\n"
    "  if(st===ST.S_HEAL||st===ST.S_DRAG||st===ST.S_BUILD)continue;if(S.kind[i]===CampSim.K.PIO&&S.sbk[i]>=0)continue;L.push(i)}return L}\n"
    "function kSelEst(){const S=kS;if(!S||S.over)return;if(kGrpEst&&kGrp.length){kGrpLimpa();kUi();return}kGrpLimpa();const L=kEstQuem(S);\n"
    "  if(!L.length){kToast(trL('Ninguém do estado-maior pode ir agora','Nobody from the staff can go now'));kUi();return}\n"
    "  L.forEach(function(i){kGrp.push(i);kGrpS[i]=1});kGrpEst=true;S.man=-1;S.sel=-1;kWagSel=false;kArm=null;kFort=null;kMore=false;\n"
    "  kToast(kCap2?trL('Estado-maior escolhido: toque no chão para mandá-lo. \"Voltar à fila\" o traz de volta','Staff selected: tap the ground to send them. \"Back to ranks\" brings them back'):trL('Estado-maior escolhido: toque no chão para mandá-lo. \"Voltar à fila\" ou a bandeira da companhia trazem-no de volta','Staff selected: tap the ground to send them. \"Back to ranks\" or the company flag bring them back'));kGrpUi();kUi()}\n"
    "function kSelPio(){")
# ---- v91d: CONTINUAR A CAMPANHA PELO MENU. "Continuar campanha" (e a retomada sozinha depois de recarregar) punha o ponto salvo
# em kCarga mas não a distância dele na estrada: a companhia salva aparecia no acampamento do começo. E ali a abertura queria a fala
# do capitão, que o ponto salvo já marcava como dita: a fala não vinha, a pausa da abertura nunca se soltava e o jogo ficava parado
# (nem as ordens andavam). Agora kStart tira a distância do ponto salvo que estiver à espera, e a abertura sem fala solta a pausa
rep("function kStart(o){o=o||{};kLoadShow();if(o.s!==undefined)kS0=o.s;if(o.carga){kCarga=o.carga;kS0=o.carga.s}",
    "function kStart(o){o=o||{};kLoadShow();if(o.s!==undefined)kS0=o.s;if(o.carga){kCarga=o.carga;kS0=o.carga.s}else if(kCarga&&kCarga.s!==undefined)kS0=kCarga.s;")
rep("if(kIntroAbre){kDlgW=1.5;kFala('abre',true);if(CFG.tut&&!kAvOff)kTutQueue()}else if(kDlgPause){kDlgPause=false;kPause=false;kUi()}}",
    "if(kIntroAbre){kDlgW=1.5;kFala('abre',true);if(CFG.tut&&!kAvOff)kTutQueue();if(!kDlgC&&!kDlgQ.length&&kDlgPause){kDlgPause=false;kPause=false;kUi()}}else if(kDlgPause){kDlgPause=false;kPause=false;kUi()}}")
open('boneco/camp_page.js','w',encoding='utf-8').write(s);print('page v91 ok',len(s))
