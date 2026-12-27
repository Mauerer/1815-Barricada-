// ================= ABA CAMPANHA (protótipo): a companhia num mapa grande, em tempo real =================
// Para caber no celular, as figuras não são desenhadas em 3D uma a uma. Ao abrir a aba, cada tipo (as sete classes da companhia
// e sete infectados) é posto em cada pose e fotografado de oito lados para uma folha de figuras (4096 x 2048); no jogo, cada
// homem, infectado ou corpo é um retângulo virado para a câmera com a figura certa. Todos os vivos saem numa chamada de desenho
// só, todos os corpos noutra; por isso os corpos podem ficar no chão para sempre. O chão é uma textura pintada (Cenario.pinta).
const kScene=new THREE.Scene();kScene.background=new THREE.Color(0x101415);kScene.fog=new THREE.Fog(0x101415,80,240);
const kSun=lights(kScene,new THREE.Vector3(0,0,0),40);kSun.castShadow=false;
const camK=new THREE.OrthographicCamera(-1,1,1,-1,1,1500),K_EL=.7,K_COLS=41,K_NSET=52,K_NPRE=17,K_HALF=1.3,K_CY=.8,K_ZT=[null,'frances','prussiano','lavrador','camponesa','dama','ferreiro'],K_ZD=[0,1,2,5,7,9,10],K_NSEC=8,
  K_KIND=[null,'capitao','sargento','pioneiro','tambor','cirurgiao','porta'],K_BIG=.65;let K_CW=CFG.figs;
const K_VS='attribute vec3 aPos;attribute vec3 aCell;attribute vec4 aVar;varying vec4 vVar;uniform vec3 uToCam;uniform float uCy;uniform float uBias;uniform float uCols;uniform vec2 uRes;uniform float uCell;varying vec2 vUv;varying float vTint;varying float vFog;varying float vRed;'+
  'void main(){float bb=floor(aCell.z/100.0);float r1=aCell.z-100.0*bb;float ro=floor(r1/10.0);float r2=r1-10.0*ro;float rd=floor(r2/5.0);float bz=uBias+bb*0.9;vec4 mv=viewMatrix*vec4(aPos.x,uCy+aPos.y,aPos.z,1.0);vec4 c=projectionMatrix*mv;vec2 px=floor(c.xy/c.w*uRes*0.5+0.5)+vec2(0.0,floor(uCell+0.5)*ro);gl_Position=vec4((px+position.xy*uCell*0.5)/(uRes*0.5),0.0,1.0);'+
  'vec4 ac=projectionMatrix*(viewMatrix*vec4(aPos.x+uToCam.x*bz,aPos.y,aPos.z+uToCam.z*bz,1.0));gl_Position.z=ac.z/ac.w;'+
  'vUv=(aCell.xy+uv)/uCols;vTint=r2-5.0*rd;vRed=rd;vFog=-mv.z;vVar=aVar;}';
const K_FS='uniform sampler2D uMap;uniform vec3 uSkin;varying vec4 vVar;uniform vec3 uFogColor;uniform float uFogNear;uniform float uFogFar;varying vec2 vUv;varying float vTint;varying float vFog;varying float vRed;'+
  'void main(){vec4 t=texture2D(uMap,vUv);if(t.a<0.4)discard;t.rgb/=t.a;'+
  // v69: o cabelo foi fotografado em duas cores-chave (verde: o cabelo curto, que todos têm; azul: o que só o cabelo comprido
  // cobre); aqui ganha a cor de cada homem, e o azul vira pele em quem tem o cabelo curto
  'if(vVar.a>0.5){if(t.g>0.02&&t.r+t.b<t.g*0.18)t.rgb=vVar.rgb*t.g;else if(t.b>0.02&&t.r+t.g<t.b*0.12)t.rgb=(vVar.a>1.5?vVar.rgb:uSkin)*t.b;}'+
  'vec3 c=t.rgb*vTint;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l*1.32,l*.72,l*.66),vRed*.6);float f=clamp((vFog-uFogNear)/(uFogFar-uFogNear),0.0,1.0);gl_FragColor=vec4(mix(c,uFogColor,f),1.0);}';
let kWag=null,kS=null,kMap=null,kReady=false,kAz=0,kAzT=0,kHalf=15,kHalfT=15,kTx=0,kTz=0,kSlow=false,kPause=false,kRT=null,kLive=null,kDead=null,kSh=null,kRing=null,kHurt=null,kFx=null,kMark=null,kGoal=null,kDeadN=0,kDeadAz=99,kDrag=null,kBakeQ=null,kWorld=null,kWorks=null,kFps=0,kFpsT=0,kFpsN=0,kMarkT=9,kArm=null,kGroundU=null,kCrows=null,kCrowSh=null,kSmokeT=0,kBlood=null,kBloodN=0,kAim=null,kBad=[],kThT=40,kCrT=6,kFear=0,kPoseErr=[],kRes=CFG.res,kRoofs=[],kDoors=[],kToastT=0;
const kBScene=new THREE.Scene(),kBCam=new THREE.OrthographicCamera(-K_HALF,K_HALF,K_HALF,-K_HALF,.1,40);
(function(){const s=lights(kBScene,new THREE.Vector3(0,1,0),4);s.castShadow=false;kBCam.position.set(0,K_CY+12*Math.sin(K_EL),12*Math.cos(K_EL));kBCam.lookAt(0,K_CY,0)})();
window.campZoom=function(v){if(v===undefined)return kHalfT;kHalfT=Math.max(2.4,Math.min(55,v))};
// ---------- as figuras (v55). Antes havia duas folhas fixas com poucos quadros de cada animação, vistos de oito lados.
// Agora há um ATLAS preenchido por encomenda: cada combinação (tipo, quadro, lado) é fotografada do modelo de verdade na
// primeira vez que alguém precisa dela e fica guardada; as que ninguém usa há algum tempo cedem o lugar. Assim cabem as
// animações inteiras (a recarga tem 32 quadros em vez de 8) e 24 lados (15° de passo) em vez de 8, sem gastar mais memória.
// As tabelas dizem, para cada tipo, as animações e quantos quadros têm: F = fuzileiro, E = as outras classes, Z = infectados
// v67: 512 quadros por tipo (com as mortes mais longas, a tabela dos infectados passou de 400, e o corpo de um tipo
// virava o quadro de outro: um infectado de pé, arranhando, onde devia estar o corpo)
const K_ND=24,K_FMAX=512,K_ZND=12;
function kTab(L){const T={n:0};L.forEach(function(q){T[q[0]]=[T.n,q[1]];T.n+=q[1]});return T}
const K_TF=kTab([['walk',16],['stand',1],['aim',6],['fire',8],['load',64],['melee',16],['guard',1],['grab',6],['kick',6],['drag',8],['rise',8],['down',3],['fall',10],['corpse',1],['run',12],['sit',2],['pin',8],['pinup',6],['f1',10],['f2',10],['f3',10],['a1',20],['a2',20],['a3',20],['c1',1],['c2',1],['c3',1],['ae1',1],['ae2',1],['ae3',1],['care',12],['pc',1],['g1',20],['g2',20],['kload',64]]),
  K_TE=kTab([['walk',16],['stand',1],['melee',14],['guard',1],['grab',4],['rise',8],['down',2],['fall',10],['corpse',1],['run',12],['pin',8],['pinup',6],['f1',10],['f2',10],['f3',10],['a1',20],['a2',20],['a3',20],['c1',1],['c2',1],['c3',1],['ae1',1],['ae2',1],['ae3',1],['care',12],['pc',1],['kn',6],['heal',12],['g1',20],['g2',20],['g3',20],['g4',20],['dig1',8],['dig2',8],['build',8],['drum',16],['drumw',16],['aim',4],['fire',8],['load',32]]),
  K_TB=kTab([['walk',12],['stand',8],['melee',8],['guard',1],['grab',4]]),K_TZ=kTab([['walk',12],['idle',6],['claw',12],['swipe',10],['hit',6],['eat',8],['fall',10],['corpse',1],['fall2',8],['corpse2',1],['run',12],['leap',6],['mount',8],['climb',8],['pile',4]].concat(ZDEATH.map(function(d,k){return ['d'+k,Math.max(12,Math.min(26,Math.round(d.T*7)))]}),ZDEATH.map(function(d,k){return ['zc'+k,1]}))),K_ALT={aim:'guard',fire:'guard',load:'stand',kload:'load',kick:'melee',drag:'walk',run:'walk',sit:'stand',pin:'down',pinup:'rise',leap:'walk',mount:'eat',climb:'walk',pile:'eat'},K_DEATH={rise:1,down:1,fall:1,corpse:1,fall2:1,corpse2:1,pin:1,pinup:1,f1:1,f2:1,f3:1,a1:1,a2:1,a3:1,c1:1,c2:1,c3:1,ae1:1,ae2:1,ae3:1,care:1,pc:1},
  K_CP={corpse:1,corpse2:1,c1:1,c2:1,c3:1,ae1:1,ae2:1,ae3:1,pc:1},K_MOV={};
  [K_TF,K_TE,K_TB,K_TZ].forEach(function(T){if(T.n>K_FMAX)console.error('K_FMAX: tabela com '+T.n+' quadros')});
// v67: os corpos dos infectados (um por jeito de morrer) também ficam presos no atlas, de oito lados: antes a célula deles podia
// ser reaproveitada por outra figura, e o corpo aparecia como alguém de pé. K_DZ: as animações de morte e os corpos, que, se a
// célula ainda não está pronta, mostram o tipo caído (nunca a figura de pé)
ZDEATH.forEach(function(d,k){K_CP['zc'+k]=1});const K_DZ=Object.assign({},K_DEATH);ZDEATH.forEach(function(d,k){K_DZ['d'+k]=1;K_DZ['zc'+k]=1});
ZDEATH.forEach(function(d,k){K_DEATH['d'+k]=1;K_DEATH['zc'+k]=1;K_CP['zc'+k]=1;K_MOV['d'+k]=1;K_MOV['zc'+k]=1});['f1','f2','f3','a1','a2','a3','c1','c2','c3','ae1','ae2','ae3','care','pc','g1','g2','g3','g4'].forEach(function(n){K_MOV[n]=1});
function kBan(set){return set===6||(set>=14&&set<=16)}
// o papel de cada homem na ficha: o da classe, menos o corneteiro e o tenente do 95º (que na simulação são tambor e sargento)
function kPapel(i){const st=kS.sset[i];return st===42?'Corneteiro':st===43?'Oficial':CampSim.NAMES[kS.kind[i]]}
// v81: figuras de uniforme das variantes que lutam como oficial (sabre na bainha, golpes de sabre): 1 = o corneteiro do 95º (o
// sabre-baioneta, sem pistola), 2 = o tenente do 95º (sabre de cavalaria ligeira e pistola). Usam a tabela de quadros das figuras
const K_OFI={42:1,43:2};
// v65: a gente viva da estrada (sets 17 a 21): a roupa das variantes dos infectados num corpo vivo, com as poses e o mosquete
// do fuzileiro: [roupa, cor]. 17 e 18 camponeses, 19 o soldado francês (desertor ou ferido), 20 o ferreiro, 21 o cavalheiro
// v67: 17-21 a milícia (mosquete de caça, sem baioneta; o desertor francês, 19, tem a dele); 32-36 os civis, sem arma nenhuma
const K_PV=[['lavrador',0,{semBaioneta:1}],['carroceiro',1,{semBaioneta:1}],['frances',1],['ferreiro',1,{semBaioneta:1}],['cavalheiro',2,{semBaioneta:1}],
  // v66: os soldados das pranchas, que a companhia encontra e que se juntam a ela. 22-26 a linha francesa de 1815 (habit-veste com
  // a águia, com o losango, capote, caporal de capote, sargento); 27-31 o batalhão Lützow (de mochila, de capote a tiracolo, de
  // boné, o Unteroffizier) e o prussiano de casaca azul
  ['frances',0],['frances',2],['frances',5],['frances',6],['frances_sgt',0],['lutzow',0],['lutzow',1],['lutzow',2],['lutzow_uffz',0],['prussiano',0],
  ['lavrador',1,{musket:false}],['camponesa',0,{musket:false}],['carroceiro',0,{musket:false}],['criada',1,{musket:false}],['ferreiro',2,{musket:false}],
  // v79: a guarnição de Hougoumont. 37-43 o 95º (fuzileiro de calça verde, de calça cinza, cabo, fuzileiro, sargento, corneteiro, tenente),
  // de rifle Baker (sem baioneta, mais curto); 44-50 a Royal Regiment of Artillery (artilheiro, de barretina coberta, cabo, cabo coberto, os dois
  // sargentos, o capitão)
  ['rifle95',0,{semBaioneta:1,rifle:1}],['rifle95',1,{semBaioneta:1,rifle:1}],['rifle95',2,{semBaioneta:1,rifle:1}],['rifle95',4,{semBaioneta:1,rifle:1}],['rifle95_sgt',0,{semBaioneta:1,rifle:1}],['rifle95',5,{officer:true,arma:{sabre:'buildCoutelas',bainha:'buildScabCoutelas',len:.665,pistola:false}}],['rifle95_ten',0,{officer:true,arma:{sabre:'buildSabre:prata',bainha:'buildScabSabre:aco'}}],
  ['artilharia',0,{musket:false}],['artilharia',1,{musket:false}],['artilharia',2,{musket:false}],['artilharia',3,{musket:false}],['artilharia_sgt',0,{musket:false}],['artilharia_sgt',1,{musket:false}],['artilharia_cap',0,{musket:false}],
  ['fuzileiro',0,{build:{calcaLonga:true}}]];
const K_FUZ2=51;
const K_CIVS=[32,33,34,35,36];
// v71: os nomes dos civis, de homem e de mulher (a figura decide)
const K_NOMES_M=['Jan','Pieter','Joseph','Henri','Corneille','Jean','Pierre','Lambert'],K_NOMES_F=['Marie','Anne','Catherine','Thérèse','Jeanne','Josine','Barbe','Gertrude'];
// os tipos novos (17 em diante) não são preparados na carga: o boneco e as figuras paradas fazem-se na primeira vez que aparecem
const kPrepd=new Uint8Array(64);
function kPrep(set){if(set<K_NPRE||kPrepd[set]||!kRT||!kDef)return;kPrepd[set]=1;const T=kTabOf(set),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);
  try{kUnit(set,false);for(let d8=0;d8<8;d8++){const st=(T.stand||T.idle)[0];let sl=kFree();if(sl<0)break;kBakeCell(kKey(set,st,d8*3),sl,true);kDef[set*8+d8]=sl;sl=kFree();if(sl<0)break;kBakeCell(kKey(set,T.walk[0],d8*3),sl,true);kDeadDef(set,d8)}}catch(e){kPoseErr.push('prep '+set+': '+e.message)}
  renderer.setRenderTarget(null);renderer.setClearColor(oc,oa)}
function kTop(set){return set===6?15:16}   // a célula de cima (a bandeira) do tipo 6 é o tipo 15; a do 14 é o 16
function kTabOf(set){return K_OFI[set]?K_TE:set===0||set>=17?K_TF:kBan(set)?K_TB:set<7?K_TE:K_TZ}
function kStrike(u,name,t){const W=cqWeapon(u),SC=cqScene(name,W.wk||W.cls);if(!SC)throw new Error('sem cena '+name);const cls=cqKey(SC,W),tt=Math.min(SC.T,t);runCQ(u,SC.sold[cls],tt,0,{SC:SC,cls:cls,t:tt})}
// quem arrasta um companheiro: de joelhos dobrados, tronco para a frente, as duas mãos embaixo, à frente (o ferido está diante dele)
// sentado no banco da carroça, as rédeas nas duas mãos, o corpo um pouco para a frente (k: a mão que dá o toque nas rédeas)
function kSitPose(u,k){poseMarch(u,0,false);const b=gaitBody(0,false);b.ry=.52;b.tx=.16+k*.04;b.lhx=-1.5;b.lkx=1.45;b.rhx=-1.42;b.rkx=1.52;b.hx=-.08;b.hy=0;b.hz=0;setBody(u,b);
  if(u.shako)u.shako.matrix.identity();fBegin(u);H1.set(-.14,-.3,.36+k*.05);ikN(u.RA,H1,-1,null,0);H2.set(.14,-.3,.36);ikN(u.LA,H2,1,null,0);if(u.musket)u.musket.visible=false}
function kDragPose(u,ph){poseMarch(u,ph*MARCH_T,false);const b=gaitBody(ph,false);b.tx=(b.tx||0)+.85;b.ry=(b.ry||0)-.2;b.lkx=(b.lkx||0)+.75;b.rkx=(b.rkx||0)+.55;b.lhx=(b.lhx||0)-.75;b.rhx=(b.rhx||0)-.35;b.hx=-.5;b.hy=0;b.hz=0;setBody(u,b);
  if(u.shako)u.shako.matrix.identity();fBegin(u);H1.set(-.17,-.38,.4);ikN(u.RA,H1,-1,null,0);H2.set(.17,-.38,.4);ikN(u.LA,H2,1,null,0)}
// ---------- v63: AS AÇÕES DAS CLASSES no jogo. O tamborista toca de verdade: marchando, uma batida em cada passo (direita,
// esquerda) com toques fracos no meio; parado em combate, a frase do toque inteira (DR_HITS) — e o som é a caixa gravada,
// no mesmo tempo. O sargento e o capitão atiram de pistola (mirar, tiro, recarga). O pioneiro cava com a picareta e a pá o
// parapeito e crava as estacas da barricada com o maço.
function kLiftW(ph,h0,g){const d=((ph-h0)%1+1)%1;return g*Math.pow(Math.sin(Math.PI*d),.9)}
function kDrumWalk(u,ph){const B=fgBody(u,ph*MARCH_T,'march');fgPassive(u,null);setHeld(u.items.espada,hpRes(S_SHEATH));scabSet(u,S_SHEATH,LowPoly.SCAB.espada,u.items.espada);
  fgHold(u,'tambor',[.105,-.27,.3],[-.45,1,.25],[.15,-.2,1],'r');const hR=Math.max(kLiftW(ph,0,.85),kLiftW(ph*2,.5,.25)*(((ph*2)%2)<1?0:1)),hL=Math.max(kLiftW(ph,.5,.85),kLiftW(ph*2,.5,.25)*(((ph*2)%2)<1?1:0));
  drumBeat(u,.02+hR,.02+hL);u.head.rotation.set(B.hd[0]*.5+.06,B.hd[1]*.4,0)}
// ---------- v63: QUEDA E AGONIA. O ferido cai com uma das três mortes (1 desaba de costas, 2 de joelhos e de bruços, 3 gira
// e cai de lado) e agoniza do jeito que caiu (a agonia do fuzileiro; as outras classes usam a mesma, adaptada); o capitão
// não agoniza. Os braços e a cabeça largam durante a queda (mole.js) e a força volta na agonia.
const K_FT=[0,0,0,0];['morte1','morte2','morte3'].forEach(function(w,i){K_FT[i+1]=HURT_S[w][1]});
function kDieAg(u,which,x){const fk=u.fk,cap=!!u.officer;
  if(cap){soldDeathDemo(u,which,Math.min(x,HURT_C[which][1]+.03));return}
  const L=fk?fgHurt(fk,which):HURT_S[which][0],T=fk?L.T:HURT_S[which][1],AG=fk?null:AGONY[which];
  const pose=function(y){if(fk)poseFigHurt(u,which,y,y);else if(y>T)runTL(u,AG.L,Math.min(y-T,AG_T));else runTL(u,L,y)};
  if(x>T+.8){u._lr=null;pose(x);return}   // na agonia os braços já têm força: a pose direta é a mesma (e não refaz a física)
  limpRun(u,'da'+which,x,pose,function(y){const w=limpSoldW(which,y,T);return [w,w,w*.9]})}
// o ferido de costas sendo tratado (a pose de cuidado do socorro)
// (o oficial não tem a cena de ser tratado, que é a do fuzileiro com o mosquete: fica deitado como na agonia)
function kCarePose(u,t){if(u.officer){kDieAg(u,'morte1',HURT_C.morte1[1]+.03);return}const kind=u.fk||'soldado';patRun(u,patL(kind,'care'),t,t)}
// ---------- v63: FINALIZAÇÕES. Quando não há aperto em volta, o golpe que mata é a cena inteira da arma (golpes.js): o
// infectado é posto na distância do golpe e cai com a morte que a cena pede (estocada, perna furada e finalizado na nuca,
// degola, braço ou perna decepados, machado no peito…). Por tiro, uma das nove mortes de tiro.
function kFinScene(u,n){const W=cqWeapon(u);return cqScene('golpe'+n,W.wk||W.cls)}
function kFinTE(SC){const W=Object.keys(SC.sold)[0],L=SC.sold[W],B=L.body||[];let te=0;for(let i=0;i<B.length;i++)if(B[i].t<SC.T-.01&&B[i].t>te)te=B[i].t;return Math.min(SC.T,(te||SC.T)+.25)}
function kFinPose(u,n,k){const SC=kFinScene(u,n);if(!SC)throw new Error('sem golpe '+n);kStrike(u,'golpe'+n,kFinTE(SC)*(k+.5)/20)}
// a morte k do infectado no tempo d, com o pedaço decepado (se houver) no mesmo boneco da foto
function kZDeath(u,k,d){zDeathShow(u,k,d);const C=ZDEATH[k].cut;if(C&&d>=C.t){const p=zPropGet(u);if(p){zPropPose(p,k,d);p.fig.visible=true}}}
// a tabela das finalizações de cada classe (para a simulação): [golpe, duração, instante do golpe, morte, distância, lado]
function kFinTable(){const T={};[[0,0],[1,1],[2,2],[3,3],[4,4],[5,5]].forEach(function(q){const K=q[0],set=q[1],u=kUnit(set,false).u,L=[],nmax=set===0?2:4;
    for(let n=1;n<=nmax;n++){let SC=null;try{SC=kFinScene(u,n)}catch(e){}if(!SC||SC.dk===undefined||!SC.z||!SC.z[0]||!SC.z[0].die)continue;const Z=SC.z[0],HT=Z.die.t,P=cqZPlace(Z,HT);L.push([n,kFinTE(SC),HT,SC.dk,P[1],P[0]])}
    T[K]=L});return T}
// onde a raiz do boneco foi parar em cada quadro das animações que andam (quedas, agonias, mortes, golpes): o desenho
// soma esse deslocamento, para o corpo cair onde cai de fato (o arremessado voa para trás, o que rasteja avança)
const kROff=new Float32Array(K_NSET*K_FMAX*2),kROk=new Uint8Array(K_NSET*K_FMAX);
function kROffCalc(set,nm){const T=kTabOf(set),q=T[nm];if(!q)return;let dead=!!K_DEATH[nm];const U=kUnit(set,dead),u=U.u;
  for(let k=0;k<q[1];k++){const fr=q[0]+k,j=set*K_FMAX+fr;if(kROk[j])continue;const F=U.P.fn[fr];if(!F)continue;
    if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const o of u._v0)o[0].visible=o[1];
    try{F[0](u)}catch(e){}kROff[j*2]=u.root.position.x;kROff[j*2+1]=u.root.position.z;kROk[j]=1}}
// ---------- v62: o infectado VIRAL e o homem derrubado por ele. O viral corre curvado, de braços soltos (zRun); dá o bote
// (zLeap: agacha, salta quase deitado no ar com as garras à frente e cai em cima); montado no peito do homem caído de costas,
// rasga com uma mão e depois com a outra (zMount). O homem imobilizado luta deitado (kPinPose): empurra a criatura, vira a
// cara, chuta; se o salvam, apoia-se nos cotovelos, senta, firma um joelho e levanta (kPinUp).
function zRun(u,ph){const s=Math.sin(ph),c=Math.cos(ph);
  setZ(u,{ry:RY-.1-Math.abs(c)*.06,rz:0,rx:.14,rrz:s*.06,tx:.55,hx:-.72+Math.sin(ph*2)*.05,hz:c*.08,
    lsx:-1.0+s*.95,lsz:-.22,lex:-1.05-Math.max(0,-s)*.35,rsx:-1.0-s*.95,rsz:.22,rex:-1.05-Math.max(0,s)*.35,
    lhx:-s*.9-.2,lkx:.3+Math.max(0,c)*1.45,rhx:s*.9-.2,rkx:.3+Math.max(0,-c)*1.45})}
const ZLEAP=[
  {ry:.53,rz:0,rx:.42,rrz:0,tx:.6,hx:-.85,hz:0,lsx:.55,lsz:-.15,lex:-.35,rsx:.6,rsz:.15,rex:-.35,lhx:-1.25,lkx:1.85,rhx:-.95,rkx:1.6},
  {ry:.68,rz:0,rx:.85,rrz:0,tx:.3,hx:-1.0,hz:0,lsx:-1.6,lsz:-.2,lex:-.5,rsx:-1.9,rsz:.2,rex:-.45,lhx:-.45,lkx:.25,rhx:-.15,rkx:.35},
  {ry:.66,rz:0,rx:1.2,rrz:.04,tx:.18,hx:-1.15,hz:0,lsx:-2.75,lsz:-.35,lex:-.35,rsx:-2.85,rsz:.35,rex:-.3,lhx:-.25,lkx:.9,rhx:.05,rkx:.55},
  {ry:.6,rz:0,rx:1.3,rrz:-.04,tx:.2,hx:-1.15,hz:0,lsx:-2.6,lsz:-.45,lex:-.5,rsx:-2.5,rsz:.45,rex:-.55,lhx:-.9,lkx:1.5,rhx:-.7,rkx:1.3},
  {ry:.47,rz:0,rx:1.05,rrz:0,tx:.4,hx:-.8,hz:0,lsx:-2.0,lsz:-.3,lex:-.6,rsx:-2.1,rsz:.3,rex:-.5,lhx:-1.2,lkx:1.6,rhx:-1.0,rkx:1.5},
  {ry:.46,rz:0,rx:.5,rrz:0,tx:.65,hx:-.45,hz:0,lsx:-1.5,lsz:-.2,lex:-.7,rsx:-1.7,rsz:.2,rex:-.6,lhx:-.75,lkx:1.75,rhx:-.7,rkx:1.75}];
function zLeap(u,k){setZ(u,ZLEAP[Math.max(0,Math.min(5,k|0))])}
// v105: A ESCALADA (de frente para o muro): 0 estica os braços para o alto; 1 agarra o alto e firma o pé na parede; 2 puxa o peito
// por cima, os braços empurrando para baixo; 3 o joelho em cima, agachado no alto do muro; 4 tomba para o outro lado; 5 cai de
// braços erguidos; 6 aterrissa agachado; 7 levanta-se. E O MONTE: 0 e 1, o de cima arranhando o alto do muro (um braço e o outro);
// 2 e 3, o de baixo curvado, apoiado no muro, servindo de degrau
const ZCLIMB=[
  {ry:.95,rz:0,rx:-.05,rrz:0,tx:.05,hx:-.55,hz:0,lsx:-2.95,lsz:-.12,lex:-.15,rsx:-2.85,rsz:.12,rex:-.25,lhx:-.05,lkx:.15,rhx:.1,rkx:.1},
  {ry:.92,rz:0,rx:.08,rrz:.05,tx:.2,hx:-.5,hz:0,lsx:-2.75,lsz:-.1,lex:-.85,rsx:-2.6,rsz:.1,rex:-1.0,lhx:-1.55,lkx:1.95,rhx:.25,rkx:.35},
  {ry:.85,rz:0,rx:.35,rrz:-.04,tx:1.0,hx:-.9,hz:0,lsx:-.75,lsz:-.25,lex:-1.25,rsx:-.7,rsz:.25,rex:-1.3,lhx:-.6,lkx:1.2,rhx:.3,rkx:.6},
  {ry:.52,rz:0,rx:.25,rrz:0,tx:.75,hx:-.65,hz:0,lsx:-1.05,lsz:-.2,lex:-.35,rsx:-.95,rsz:.2,rex:-.4,lhx:-1.45,lkx:2.0,rhx:-.15,rkx:1.95},
  {ry:.6,rz:0,rx:.95,rrz:.03,tx:.45,hx:-1.05,hz:0,lsx:-1.9,lsz:-.25,lex:-.35,rsx:-2.0,rsz:.25,rex:-.3,lhx:-.85,lkx:1.4,rhx:-.55,rkx:1.2},
  {ry:.93,rz:0,rx:.2,rrz:0,tx:.25,hx:-.4,hz:0,lsx:-2.6,lsz:-.3,lex:-.3,rsx:-2.45,rsz:.3,rex:-.35,lhx:-.35,lkx:.55,rhx:-.1,rkx:.35},
  {ry:.5,rz:0,rx:.4,rrz:0,tx:.65,hx:-.85,hz:0,lsx:-.9,lsz:-.25,lex:-.65,rsx:-1.0,rsz:.25,rex:-.6,lhx:-1.3,lkx:1.9,rhx:-1.05,rkx:1.75},
  {ry:.78,rz:0,rx:.15,rrz:0,tx:.45,hx:-.45,hz:0,lsx:-.6,lsz:-.15,lex:-.55,rsx:-.5,rsz:.15,rex:-.5,lhx:-.55,lkx:.85,rhx:-.4,rkx:.7}],
  ZPILE=[
  {ry:.93,rz:0,rx:-.04,rrz:.03,tx:.12,hx:-.6,hz:0,lsx:-2.9,lsz:-.15,lex:-.25,rsx:-2.4,rsz:.15,rex:-.95,lhx:-.15,lkx:.35,rhx:.15,rkx:.15},
  {ry:.91,rz:0,rx:-.04,rrz:-.03,tx:.15,hx:-.55,hz:0,lsx:-2.35,lsz:-.15,lex:-1.0,rsx:-2.95,rsz:.15,rex:-.2,lhx:.15,lkx:.15,rhx:-.2,rkx:.4},
  {ry:.6,rz:0,rx:.5,rrz:.04,tx:.85,hx:-.95,hz:0,lsx:-1.75,lsz:-.25,lex:-.55,rsx:-1.6,rsz:.25,rex:-.7,lhx:-.95,lkx:1.55,rhx:-.7,rkx:1.35},
  {ry:.57,rz:0,rx:.55,rrz:-.04,tx:.92,hx:-1.0,hz:0,lsx:-1.6,lsz:-.25,lex:-.75,rsx:-1.8,rsz:.25,rex:-.5,lhx:-.75,lkx:1.4,rhx:-.95,rkx:1.55}];
// montado: ajoelhado por cima do homem, o tronco dobrado sobre ele; um braço arma e rasga, o outro o prende no chão
const ZM_A=[[-2.9,-.85],[-1.2,-.15],[-.55,-.3],[-1.65,-.7]],ZM_B=[[-1.05,-.35],[-.95,-.3],[-1.0,-.35],[-1.1,-.4]];
function zMount(u,k){k=(k|0)%8;const sd=k<4?1:-1,j=k%4,hit=j===1?1:j===2?.55:0,A=ZM_A[j],B=ZM_B[j];
  const o={ry:.46,rz:0,rx:.1,rrz:sd*(.05+hit*.05),tx:.95+hit*.22,hx:-.12+hit*.12,hz:-sd*.12,lhx:-.3,lkx:1.7,rhx:-.36,rkx:1.75};
  if(sd>0){o.rsx=A[0];o.rex=A[1];o.rsz=.28;o.lsx=B[0];o.lex=B[1];o.lsz=-.12}else{o.lsx=A[0];o.lex=A[1];o.lsz=-.28;o.rsx=B[0];o.rex=B[1];o.rsz=.12}setZ(u,o)}
// o que a mão segura (mosquete, espada, espontão, machado, bandeira) some enquanto ele está no chão; kBakeCell devolve
function kHideHeld(u){const L=u._hid||(u._hid=[]),h=function(o){if(o&&o.visible){o.visible=false;L.push(o)}};h(u.musket);h(u.sword);h(u.colour);h(u.pistol);h(u.sabre);
  if(u.items)for(const n in u.items){const o=u.items[n];if(o.parent===u.RA.el||o.parent===u.LA.el)h(o)}}
// o homem derrubado, de costas, lutando: empurra o peito da criatura, vira a cara de um lado e do outro, chuta
function kPinPose(u,k){const a=k/8*2*Math.PI,s=Math.sin(a),c=Math.cos(a),s2=Math.max(0,Math.sin(a*2));
  setBody(u,{ry:.12,rz:0,yaw:0,rp:-1.42+.05*s2,rr:s*.1,tx:.24+.08*s2,ty:-s*.16,tz:0,hx:.3,hy:c*.55,hz:0,
    lhx:-.75-.55*Math.max(0,s),lkx:1.2+.65*Math.max(0,s),rhx:-.75-.55*Math.max(0,-s),rkx:1.2+.65*Math.max(0,-s)});
  if(u.shako)u.shako.matrix.identity();kHideHeld(u);fBegin(u);
  H1.set(-.15-.04*c,.36+.09*s,.44+.05*c);ikN(u.RA,H1,-1,null,0);H2.set(.15-.04*c,.36-.09*s,.44-.05*c);ikN(u.LA,H2,1,null,0)}
// salvo: cotovelos, sentado, um joelho no chão, de pé
const KPU=[{ry:.13,rp:-1.2,tx:.45,hx:.35,lhx:-.6,lkx:1.3,rhx:-.4,rkx:.9,H:[-.24,-.05,-.22,.24,-.05,-.22]},
  {ry:.14,rp:-.8,tx:.5,hx:.15,lhx:-.85,lkx:1.45,rhx:-.55,rkx:1.0,H:[-.26,-.08,-.25,.22,0,.18]},
  {ry:.15,rp:-.3,tx:.35,hx:0,lhx:-1.1,lkx:1.9,rhx:-1.25,rkx:1.6,H:[-.3,-.12,-.05,.16,-.15,.3]},
  {ry:.5,rp:.08,tx:.35,hx:-.1,yaw:.25,lhx:-.12,lkx:1.6,rhx:-1.5,rkx:1.55,H:[-.2,-.35,.12,.18,-.22,.35]},
  {ry:.69,rp:.05,tx:.4,hx:-.1,yaw:.12,lhx:-.5,lkx:1.0,rhx:-.9,rkx:1.15,H:[-.22,-.4,.1,.2,-.38,.15]},
  {ry:.86,rp:0,tx:.14,hx:0,yaw:0,lhx:-.12,lkx:.3,rhx:-.18,rkx:.32,H:[-.22,-.48,.04,.22,-.46,.04]}];
function kPinUp(u,k){const q=KPU[Math.max(0,Math.min(5,k|0))];setBody(u,{ry:q.ry,rz:0,yaw:q.yaw||0,rp:q.rp,rr:0,tx:q.tx,ty:0,tz:0,hx:q.hx,hy:0,hz:0,lhx:q.lhx,lkx:q.lkx,rhx:q.rhx,rkx:q.rkx});
  if(u.shako)u.shako.matrix.identity();kHideHeld(u);fBegin(u);H1.set(q.H[0],q.H[1],q.H[2]);ikN(u.RA,H1,-1,null,0);H2.set(q.H[3],q.H[4],q.H[5]);ikN(u.LA,H2,1,null,0)}
// as poses de cada tipo: fn[quadro] = [pose, pose de reserva]. As quedas usam um segundo boneco (mexem nas armas e nas roupas)
// v67: o civil sem arma: anda e corre balançando os braços; parado, braços caídos
function kCivPose(u,t,mode){const B=fgBody(u,t,mode);if(mode==='idle'){fgHang(u,1,B.SP);fgHang(u,-1,B.SP)}else{swingArm(u.LA,1,-B.sR,B.run);swingArm(u.RA,-1,B.sR,B.run)}u.head.rotation.set(B.hd[0],B.hd[1]*(mode==='idle'?.8:1),B.hd[2])}
// v103.1: RECARREGAR DE JOELHO (o fogo por fileiras). A mesma recarga (TL: as mãos, o cartucho e a cabeça nos mesmos tempos), com o
// corpo de joelho (o direito no chão, o pé esquerdo à frente) e o mosquete PERTO do corpo: para carregar e socar, o coice fica no
// chão logo à frente dos joelhos (12 cm para a direita, 55 cm à frente) e a arma quase em pé, inclinada 17° para trás e 5° para a
// direita, com a boca ao lado da barretina; a mão esquerda segura o cano na altura do peito. De joelho, a boca de um mosquete em pé
// fica acima da cabeça: a mão direita sobe até ela com o braço erguido, e a vareta sai e entra em puxadas curtas (cinco em vez de
// três), para a mão nunca passar de 10 cm acima da boca do cano. Conferido quadro a quadro (rel/_kcheck.js): a mão alcança sempre
// (o braço tem 62 cm) e o cano não passa perto dos braços, do tronco, da cabeça nem das pernas. (A primeira versão plantava o coice
// a 78 cm, no meio, e deitava a arma para o ombro direito: o cano atravessava o braço e o braço torcia para alcançar a boca.)
const K_TLK=(function(){const KN={ry:.52,lhx:-1.4,lkx:1.5,rhx:.05,rkx:1.62},B_KP=BP(Object.assign({yaw:-.3,ty:-.12,tx:.06,tz:-.02},KN)),B_KC=BP(Object.assign({yaw:-.1,ty:.04,tx:.02},KN));
  const mk=function(dx,dz,ex,el){const t=.29+ex,l=.08+el;return MP([-.12+dx,.004,.55+dz],[-Math.sin(l),Math.cos(t)*Math.cos(l),-Math.sin(t)],[0,Math.sin(t),Math.cos(t)],'f')};
  const KL=mk(0,-.02,-.02,0),KM=mk(-.01,0,0,0),KM2=mk(-.01,.01,.02,.04);
  const body=[{t:0,b:B_AIM,f:0},{t:.2,b:B_AIM,f:0},{t:.62,b:BP({ry:RY-.15,yaw:-.36,ty:-.2,tx:.16,lhx:-.66,lkx:.62,rhx:.24,rkx:.66})},{t:1.0,b:BP({ry:.63,yaw:-.33,ty:-.15,tx:.12,lhx:-1.25,lkx:1.32,rhx:.12,rkx:1.38})},{t:1.3,b:B_KP,f:0},
    {t:1.65,b:BP({ty:-.24,tz:.03,tx:.07},B_KP)},{t:2.05,b:BP({ty:-.22,tz:.02,tx:.07},B_KP)},{t:2.45,b:BP({tx:.13,ty:-.1},B_KP)},{t:2.7,b:BP({tx:.16,ty:-.08},B_KP)},{t:3.05,b:B_KP},{t:3.6,b:B_KP,f:0},
    {t:4.35,b:BP({tx:.1},B_KC),f:.3},{t:5.0,b:BP({tx:.08},B_KC)},{t:5.3,b:B_KC},{t:6.6,b:BP({tz:-.03},B_KC)},{t:7.2,b:B_KC},{t:7.6,b:BP({tx:.08},B_KC)},{t:8.0,b:BP({tx:.08},B_KC)},{t:9.4,b:BP({tz:-.03},B_KC)},{t:9.95,b:B_KC,f:0},
    {t:10.35,b:BP({ry:.64,yaw:-.2,ty:-.12,tx:.22,lhx:-1.22,lkx:1.25,rhx:.12,rkx:1.32})},{t:10.68,b:BP({ry:RY-.12,yaw:-.28,ty:-.18,tx:.12,lhx:-.6,lkx:.55,rhx:.24,rkx:.5})},{t:10.95,b:B_READY},{t:11.4,b:B_AIM,f:0},{t:RT,b:B_AIM,f:0}];
  const mus=[{t:0,m:AIM_M,f:0},{t:.45,m:AIM_M,f:0},{t:1.0,m:PRIME_M,f:0},{t:1.6,m:PRIME_M2,f:.5},{t:2.2,m:PRIME_M2,f:.5},{t:3.0,m:PRIME_M,f:0},{t:3.6,m:PRIME_M,f:0},
    {t:4.35,m:KL,f:0},{t:5.0,m:KL,f:0},{t:5.3,m:KM,f:0},{t:6.3,m:KM2,f:.4},{t:6.95,m:KM,f:.4},{t:8.4,m:KM,f:.4},{t:9.2,m:KM2,f:.4},{t:9.85,m:KM,f:0},{t:10.05,m:KM,f:0},
    {t:10.65,m:READY_M,f:0},{t:10.85,m:READY_M,f:0},{t:11.4,m:AIM_M,f:0},{t:RT,m:AIM_M,f:0}];
  // a vareta em puxadas curtas: a mão vai de 1,435 a 1,63 ao longo da arma (a boca do cano está em 1,53)
  const H=1.63,rod=[RK(0,.985,CH,PI,-.45),RK(5.3,.985,CH,PI,-.45)];
  let cy=.985,gg=-.45,t=5.3;const n=Math.ceil((1.95-.985)/(H-1.435)),st=(1.95-.985)/n,dt=(6.6-5.3)/n;
  for(let k=0;k<n;k++){cy+=st;rod.push(RK(t+dt*.62,cy,CH,PI,gg));if(k<n-1){gg+=st;rod.push(RK(t+dt,cy,CH,PI,gg))}t+=dt}
  rod.push(RK(6.95,1.975,BO,2*PI,cy-gg-1.975),RK(7.2,1.255,BO,2*PI,.305),RK(7.35,H-.44,BO,2*PI,.44),RK(7.58,1.13,BO,2*PI,.44),RK(7.72,H-.45,BO,2*PI,.44),RK(7.95,1.13,BO,2*PI,.44));
  let c2=1.13,g2=.44;const m=Math.ceil((2.0-1.13)/(H-1.46)),s2=(2.0-1.13)/m,d2=(9.36-7.95)/m;t=7.95;
  for(let k=0;k<m;k++){c2+=s2;rod.push(RK(t+d2*.6,c2,BO,2*PI,g2));if(k<m-1){g2-=s2;rod.push(RK(t+d2,c2,BO,2*PI,g2))}t+=d2}
  rod.push(RK(9.62,1.925,CH,PI,1.925-(c2+g2)),RK(9.85,1.1,CH,PI,-.4),RK(10.0,.985,CH,PI,-.45),RK(RT,.985,CH,PI,-.45));
  // a mão esquerda segura o cano na altura do peito; a cabeça olha a boca do cano (acima dela); o cotovelo direito abre para o lado
  const lh=TL.lh.map(function(k){return (k.t>=4.35&&k.t<=10.05)?{t:k.t,a:['m',.03,.92,0],f:k.f}:k}),
    head=TL.head.map(function(k){return (k.t>=5.8&&k.t<=10.1)?{t:k.t,look:['m',0,1.45,.03],dx:k.t>=7.2&&k.t<=8.0?.06:0}:k}),
    er=TL.er.map(function(k){return (k.t>=5.3&&k.t<=9.75)?{t:k.t,v:[-.45,.42,-.02,.85],f:k.f}:k});
  return {mus:mus,body:body,rh:TL.rh,lh:lh,er:er,el:TL.el,head:head,rod:rod,rodOut:TL.rodOut,cart:TL.cart,gc:[]}})();
function poseKReload(u,t){runTL(u,K_TLK,Math.max(.0001,t),t,t>RT-.3?t:undefined)}
function kPoses(set){const T2=2*Math.PI,T=kTabOf(set),FN=[],add=function(nm,fn,fb){const q=T[nm];if(!q)return;for(let k=0;k<q[1];k++)(function(k){FN[q[0]+k]=[function(u){fn(u,k,q[1])},fb]})(k)};let T1=0,Tm=0;
  const mortes=function(){add('rise',function(u,k){if(!Tm)Tm=soldDeathDemo(u,'morte2',0);soldDeathDemo(u,'morte2',Tm*(.8-k*.075))});add('down',function(u,k){if(!Tm)Tm=soldDeathDemo(u,'morte2',0);soldDeathDemo(u,'morte2',k?Tm*(1-.035*k):Tm+.03)});
    add('fall',function(u,k){if(!T1)T1=soldDeathDemo(u,'morte1',0);soldDeathDemo(u,'morte1',T1*(k+1)/11)});add('corpse',function(u){if(!T1)T1=soldDeathDemo(u,'morte1',0);soldDeathDemo(u,'morte1',T1+.03)});
    [1,2,3].forEach(function(w){const m='morte'+w,TT=function(u){return u.officer?HURT_C[m][1]:u.fk?fgHurt(u.fk,m).T:HURT_S[m][1]};
      add('f'+w,function(u,k){kDieAg(u,m,TT(u)*(k+1)/11)});add('c'+w,function(u){kDieAg(u,m,TT(u)+.03)});
      add('a'+w,function(u,k){kDieAg(u,m,TT(u)+(u.officer?.03:AG_T*(k+.5)/20))});add('ae'+w,function(u){kDieAg(u,m,TT(u)+(u.officer?.03:AG_T))})});
    add('care',function(u,k){kCarePose(u,SU_T*(k+.5)/12)});add('pc',function(u){kPinPose(u,0)})};
  if((set===0||set>=17)&&!K_OFI[set]){const st=function(u){poseStand(u,0)},by=function(u){poseBayonet(u,.95)};add('walk',function(u,k,n){poseMarch(u,k/n*MARCH_T,false)});add('run',function(u,k,n){poseMarch(u,k/n*RUN_T,true)});add('stand',st);
    add('aim',function(u,k,n){if(k<n-1)poseRaise(u,(k+1)/n*.95);else poseAim(u,0,9)},function(u){poseAim(u,0,9)});add('fire',function(u,k,n){poseAim(u,0,.01+.23*Math.pow(k/(n-1),1.3))});add('load',function(u,k,n){poseReload(u,RT*(k+.5)/n)},st);add('kload',function(u,k,n){poseKReload(u,RT*(k+.5)/n)},st);
    add('melee',function(u,k,n){poseBayonet(u,.3+k*1.53/(n-1))});add('guard',function(u){kStrike(u,'bloqueio',.5)},function(u){poseBayonet(u,.5)});add('grab',function(u,k){runTL(u,HURT_S.dano1[0],HURT_S.dano1[1]*(.12+k*.15))});
    add('kick',function(u,k){kStrike(u,'chute1',GP_H*(.35+k*.13))},by);add('drag',function(u,k,n){kDragPose(u,k/n)},st);[1,2].forEach(function(n){add('g'+n,function(u,k){kFinPose(u,n,k)},st)});add('sit',function(u,k){kSitPose(u,k)},st);add('pin',function(u,k){kPinPose(u,k)},st);add('pinup',function(u,k){kPinUp(u,k)},st);if((set>=32&&set<=36)||(set>=44&&set<=50)){add('walk',function(u,k,n){kCivPose(u,k/n*MARCH_T,'march')});add('run',function(u,k,n){kCivPose(u,k/n*RUN_T,'run')});add('stand',function(u){kCivPose(u,0,'idle')})}
    mortes();return {mk:function(p){if(set>=17){const v=K_PV[set-17];if(v[0]==='fuzileiro')return unit(false,p,GH,v[2]);return unit(false,p,GH,Object.assign({kind:'infectado',vivo:true,zvar:v[0],zcor:v[1]},v[2]||{}))}return unit(false,p,GH,{})},fn:FN}}
  if(set<7||set===14||K_OFI[set]){const OF=K_OFI[set]|0,K=K_KIND[set],cap=set===1||OF>0,ban=kBan(set),st=cap?function(u){poseOfficer(u,0)}:ban?function(u){poseEnsign(u,0)}:function(u){poseFig(u,0,'idle')};
    add('walk',function(u,k,n){const t=k/n*MARCH_T;if(cap)poseMarchOff(u,t,false);else if(ban)poseMarchEn(u,t,false);else poseFig(u,t,'march')});add('stand',st);
    if(!ban)add('run',function(u,k,n){const t=k/n*RUN_T;if(cap)poseMarchOff(u,t,true);else poseFig(u,t,'run')});
    [1,2,3,4].forEach(function(n){add('g'+n,function(u,k){kFinPose(u,n,k)},st)});
    if(set===3){add('dig1',function(u,k){runAct(u,PIO_PICK1,PIO_PICK1.T*(k+.5)/8,0,{out:'cav'})},st);add('dig2',function(u,k){runAct(u,PIO_SHOVEL,PIO_SHOVEL.T*(k+.5)/8,0,{out:'cavP'})},st);add('build',function(u,k){runAct(u,PIO_HAMMER,PIO_HAMMER.T*(k+.5)/8,0,{out:'con'})},st)}
    if(set===4){add('drum',function(u,k){drumPlayRun(u,null,DR_T*(k+.5)/16,0)},st);add('drumw',function(u,k){kDrumWalk(u,k/16)},st)}
    if(set===2){add('aim',function(u,k){sgPistRun(u,SG_PISTOL,.75+k*.27,0,{out:'pist'})},st);add('fire',function(u,k,n){sgPistRun(u,SG_PISTOL,PIST_FIRE+k*.24/(n-1),0,{out:'pist'})},st);add('load',function(u,k,n){sgPistRun(u,SG_PISTOL,2.3+(PIST_T-2.6)*(k+.5)/n,0,{out:'pist'})},st)}
    if(OF===1){add('drum',st);add('drumw',function(u,k){poseMarchOff(u,k/16*MARCH_T,false)},st)}   // o corneteiro é da classe do tambor: os quadros de tocar são os de estar e de marchar
    if(set===1||OF===2){add('aim',function(u,k){runOff(u,OF_PISTOL,.75+k*.27,0)},st);add('fire',function(u,k,n){runOff(u,OF_PISTOL,PIST_FIRE+k*.24/(n-1),0)},st);add('load',function(u,k,n){runOff(u,OF_PISTOL,2.3+(PIST_T-2.6)*(k+.5)/n,0)},st)}
    if(set===5){add('kn',function(u,k){runAct(u,SU_KNEEL,SU_KNEEL.T*(k+1)/6,0,{out:null})},st);add('heal',function(u,k){runAct(u,SU_CARE,SU_T*(k+.5)/12,0,{out:'joelho'})},st)}
    add('melee',function(u,k,n){kStrike(u,'golpe1',GP_H*(.25+k*.98/(n-1)))},st);add('guard',function(u){kStrike(u,'bloqueio',.5)},st);add('grab',function(u,k){kStrike(u,'agarrao1',.5+k*.35)},st);if(!ban){add('pin',function(u,k){kPinPose(u,k)},st);add('pinup',function(u,k){kPinUp(u,k)},st);mortes()}
    return {mk:function(p){if(OF){const v=K_PV[set-17];return unit(false,p,GH,Object.assign({kind:'infectado',vivo:true,zvar:v[0],zcor:v[1]},v[2]||{}))}return unit(false,p,GH,cap?{kind:'capitao',officer:true,hair:'repartido',hairColor:'castanho'}:ban?{kind:'porta',flag:set===14?'rei':'regimental'}:{kind:K})},fn:FN}}
  const zi=set-7,kd=K_ZD[zi],k2=K_ZD[(zi+3)%7],KN={ry:.5,rz:0,tx:1.05,hx:-.55,hz:0,lsx:-1.3,lsz:0,lex:-.5,rsx:-1.3,rsz:0,rex:-.5,lhx:-.25,lkx:1.75,rhx:-.4,rkx:1.8,rrz:0},R=function(u){zArmReset(u)},
    EA=[{tx:1.05,hx:-.55,lex:-.5,rex:-.5},{tx:1.2,hx:-.3,lex:-.9,rex:-.2},{tx:1.05,hx:-.55,lex:-.5,rex:-.5},{tx:.95,hx:-.75,lex:-.2,rex:-.9}];
  ZDEATH.forEach(function(D,dk){add('d'+dk,function(u,k,n){R(u);kZDeath(u,dk,(D.T+1.2)*(k+1)/n)});add('zc'+dk,function(u){R(u);kZDeath(u,dk,D.T+1.5)})});
  add('walk',function(u,k,n){R(u);zWalk(u,k/n*T2)});add('run',function(u,k,n){R(u);zRun(u,k/n*T2)});add('leap',function(u,k){R(u);zLeap(u,k)});add('climb',function(u,k){R(u);setZ(u,ZCLIMB[Math.max(0,Math.min(7,k|0))])});add('pile',function(u,k){R(u);setZ(u,ZPILE[(k|0)&3])});add('mount',function(u,k){R(u);zMount(u,k)});add('idle',function(u,k){R(u);zIdle(u,k*.5)});add('claw',function(u,k,n){R(u);zClaw(u,k*.525/(n-1))});add('swipe',function(u,k,n){R(u);zSwipe(u,.06+k*.35/(n-1))},function(u){R(u);zClaw(u,.3)});
  add('hit',function(u,k,n){R(u);zdPoseZ(u,ZHIT[1],.08+k*.33/(n-1))});add('eat',function(u,k){R(u);const a=EA[k>>1],b=EA[((k>>1)+1)%4],t=(k&1)*.5,o={};for(const q in a)o[q]=a[q]+(b[q]-a[q])*t;setZ(u,ZP(Object.assign({},KN,o)))});
  add('fall2',function(u,k){R(u);zDeath(u,k2,ZDEATH[k2].T*(.12+k*.1))});add('corpse2',function(u){zDeath(u,k2,ZDEATH[k2].T+1.5)});add('fall',function(u,k){R(u);zDeath(u,kd,ZDEATH[kd].T*(.1+k*.085))});add('corpse',function(u){zDeath(u,kd,ZDEATH[kd].T+1.5)});
  return {mk:function(p){const u=unit(true,p,GH,K_ZT[zi]?{zvar:K_ZT[zi],zcor:zi%3}:{zShako:true});u.ph=0;return u},fn:FN}}
// ---- o atlas: kSlotOf[chave] = lugar (ou -1); chave = (tipo, quadro, lado)
let kDefDead=null,kDeadRT=0,kDeadOn=null,kCols=51,kCap=0,kSlotOf=null,kKeyOf=null,kUse=null,kOk=null,kPin=null,kWantS=null,kWant=[],kWantP=[],kPend=[],kFrame=1,kClock=0,kMipT=0,kUnits=[],kDef=null,kDeadMiss=false,kBakeMs=2,kBakes=0;
function kKey(set,fr,d){return (set*K_FMAX+fr)*K_ND+d}
function kUnit(set,dead){if(set===15||set===16)set=set===15?6:14;const id=set*2+(dead?1:0);let U=kUnits[id];if(!U){const P=kPoses(set),piv=grp(kBScene);U=kUnits[id]={P:P,piv:piv,u:P.mk(piv)};if(K_KEYED[set])kKeyHair(U.u);{const u=U.u,V=[];if(u.items)for(const n in u.items)V.push([u.items[n],u.items[n].visible]);if(u.straps)V.push([u.straps,u.straps.visible]);u._v0=V}piv.visible=false}return U}
// v69: a aparência de cada homem. Os tipos de soldado (menos o capitão, que é sempre o mesmo) são fotografados com o cabelo
// em cores-chave, e cada homem ganha a sua cor e o seu corte na hora de desenhar (sem gastar mais lugar no atlas)
const K_KEYED=new Uint8Array(64);[0,2,3,4,5,6,14,51].forEach(function(k){K_KEYED[k]=1});
const K_HK1=new THREE.MeshLambertMaterial({vertexColors:true,color:0x00ff00}),K_HK2=new THREE.MeshLambertMaterial({vertexColors:true,color:0x0000ff,depthWrite:false});
function kKeyHair(u){if(!u.hair)return;u.hair.st='curto';u.hair.m.material=K_HK1;u.hair.m.renderOrder=2;syncHair(u);const m2=new THREE.Mesh(geoHair('comprido',u.hair.hat),K_HK2);m2.frustumCulled=false;m2.renderOrder=1;u.head.add(m2);u.hair2=m2}
// cores de cabelo de uma companhia escocesa de 1815 (com o peso de cada uma) e o grisalho dos mais velhos
const K_HAIRC=[[0x1f1a17,8],[0x3b2619,17],[0x5a3826,17],[0x7d5636,15],[0x763220,10],[0xb05a2c,12],[0x9a7746,12],[0xcfae72,9]],K_GREY=[0x6d6259,0x8f8a84,0xa9a49c];
function kAppMake(seed,idade){let h=(seed*2654435761)>>>0;const rn=function(){h=(h^(h>>>15))>>>0;h=Math.imul(h,0x2c1b3c6d)>>>0;h=(h^(h>>>12))>>>0;h=Math.imul(h,0x297a2d39)>>>0;return ((h^(h>>>15))>>>0)/4294967296};
  let tot=0;K_HAIRC.forEach(function(c){tot+=c[1]});let r=rn()*tot,col=K_HAIRC[0][0];for(const c of K_HAIRC){if(r<c[1]){col=c[0];break}r-=c[1]}
  if(idade>=38&&rn()<(idade-34)/14)col=K_GREY[Math.floor(rn()*K_GREY.length)];const c=new THREE.Color(col);return new Float32Array([c.r,c.g,c.b,rn()<.45?2:1])}
const K_PELE=[.886,.722,.588],kApps=[];function kAppOf(i){const S=kS;if(!kApps[i])kApps[i]=kAppG[i]||kAppMake(i*7919+(S.snm?S.snm[i]*131+S.ssn[i]*17:0)+1,S.sage?S.sage[i]:25);return kApps[i]}
function kAppCorpo(c){const S=kS,src=S.csrc?S.csrc[c]:0;return src?kAppOf(src-1):kAppMake(c*104729+7,25)}
function kNeed(key,pin){if(kWantS[key]===kFrame)return;kWantS[key]=kFrame;if(pin)kWantP.push(-key-1);else kWant.push(key)}
// v67: na frente da fila, sem prender (o primeiro quadro de uma animação, que serve de reserva para os outros)
function kNeedFirst(key){if(kWantS[key]===kFrame)return;kWantS[key]=kFrame;kWantP.push(key)}
// o lugar de uma célula; se ainda não existe, encomenda-a e devolve a mais parecida que houver (outro lado do mesmo quadro,
// um quadro anterior da mesma animação, ou a figura parada)
function kSlot(set,fr,d,a0,pin,dz,na,loco){const key=kKey(set,fr,d);let sl=kSlotOf[key];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}
  if(sl<0){if(pin===2)kNeedFirst(key);else kNeed(key,pin)}kMiss=true;const base=(set*K_FMAX+fr)*K_ND;
  for(let e=1;e<=5;e++){sl=kSlotOf[base+(d+e)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}sl=kSlotOf[base+(d-e+K_ND)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}}
  for(let f=fr-1;f>=a0&&f>fr-6;f--){const b2=(set*K_FMAX+f)*K_ND;for(let e=0;e<=2;e++){sl=kSlotOf[b2+(d+e)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}sl=kSlotOf[b2+(d-e+K_ND)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}}}
  // v67: fora de uma morte, o primeiro quadro da mesma animação, do lado mais perto dos oito (encomendado na frente da fila):
  // quem está no meio de uma ação que ainda não foi fotografada mostra o começo dela, e não a figura parada
  if(!dz&&(fr!==a0||d%3)){const ka=kKey(set,a0,((Math.round(d/3)%8)+8)%8*3),sa=kSlotOf[ka];if(sa>=0&&kOk[sa]){kUse[sa]=kFrame;return sa}if(sa<0)kNeedFirst(ka)}
  // v67: numa morte, os quadros seguintes (mais perto do chão) e, por fim, o corpo caído padrão do tipo
  if(dz){for(let f=fr+1;f<a0+(na||1)&&f<fr+8;f++){const b2=(set*K_FMAX+f)*K_ND;for(let e=0;e<=2;e++){sl=kSlotOf[b2+(d+e)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}sl=kSlotOf[b2+(d-e+K_ND)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}}}
    const dd=kDefDead[set*8+((Math.round(d/3)%8)+8)%8];if(dd>=0&&kOk[dd])return dd}
  // v67: andando ou correndo, o primeiro passo (sempre no atlas, de oito lados) em vez da figura parada
  if(loco){const T=kTabOf(set);if(T.walk){const k2=kSlotOf[kKey(set,T.walk[0],((Math.round(d/3)%8)+8)%8*3)];if(k2>=0&&kOk[k2])return k2}}
  return kDef[set*8+((Math.round(d/3)%8)+8)%8]}
// o corpo padrão de um tipo, de um dos oito lados (para a falta de célula numa morte)
function kDeadDef(set,d8){const T=kTabOf(set);if(!T.corpse||kBan(set))return;const key=kKey(set,T.corpse[0],d8*3);let sl=kSlotOf[key];if(sl<0){sl=kFree();if(sl<0)return;kBakeCell(key,sl,true)}kDefDead[set*8+d8]=sl}
let kMiss=false,kPixW=2,kPixH=2,kPix1=false,kPpm=30;
// v68: o que a câmera vê (para não fotografar nem desenhar quem está fora da tela) e o deslocamento dela em pixels
const kCamPix=[0,0],kVw={px:0,py:0,pz:0,rx:1,rz:0,ux:0,uy:1,uz:0,hw:60,hh:60};
function kInView(x,y,z){const V=kVw,dx=x-V.px,dy=y-V.py,dz=z-V.pz,sx=dx*V.rx+dz*V.rz,sy=dx*V.ux+dy*V.uy+dz*V.uz;return sx>-V.hw-2.5&&sx<V.hw+2.5&&sy>-V.hh-5&&sy<V.hh+1.5}
function kFree(){for(let c=0;c<kCap;c++){kClock=(kClock+1)%kCap;const p=kClock;if(kPin[p])continue;if(kKeyOf[p]<0)return p;if(kUse[p]<kFrame-50){kSlotOf[kKeyOf[p]]=-1;kKeyOf[p]=-1;return p}}return -1}
function kBakeCell(key,sl,pin,semPose){if(sl<0)return;const d=key%K_ND,q=(key-d)/K_ND,fr=q%K_FMAX,set=(q-fr)/K_FMAX,T=kTabOf(set);let dead=false;for(const nm in K_DEATH){const a=T[nm];if(a&&fr>=a[0]&&fr<a[0]+a[1])dead=true}
  const U=kUnit(set,dead),u=U.u,F=U.P.fn[fr]||U.P.fn[(T.stand||T.idle)[0]],up=set===15||set===16?2*K_HALF:0;
  if(u._hid){for(const o of u._hid)o.visible=true;u._hid=null}if(u._v0)for(const q of u._v0)q[0].visible=q[1];if(u.musket&&!u.musket.visible&&!u.semArma)u.musket.visible=true;if(!semPose)try{F[0](u)}catch(e){if(kPoseErr.length<40)kPoseErr.push(set+'/'+fr+': '+e.message);try{(F[1]||function(){})(u)}catch(e2){}}
  if(u.hair)syncHair(u);if(u.hair2)u.hair2.geometry=geoHair('comprido',u.hair.hat);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);if(u.prop&&u.prop.fig.visible)u.prop.fig.position.copy(u.fig.position);U.piv.rotation.y=d*2*Math.PI/K_ND;
  kBCam.left=-K_HALF;kBCam.right=K_HALF;kBCam.top=K_HALF+up;kBCam.bottom=-K_HALF+up;kBCam.updateProjectionMatrix();kBCam.position.set(0,K_CY+12*Math.sin(K_EL),12*Math.cos(K_EL));kBCam.lookAt(0,K_CY,0);
  const rt=kRT[0],x=(sl%kCols)*K_CW,y=Math.floor(sl/kCols)*K_CW;rt.viewport.set(x,y,K_CW,K_CW);rt.scissor.set(x,y,K_CW,K_CW);rt.scissorTest=true;U.piv.visible=true;renderer.setRenderTarget(rt);renderer.render(kBScene,kBCam);U.piv.visible=false;
  kKeyOf[sl]=key;kSlotOf[key]=sl;kOk[sl]=kPix1?1:0;kUse[sl]=kFrame;if(pin)kPin[sl]=1;kPend.push(sl);kBakes++}
// fotografa o que foi encomendado neste quadro, até gastar o tempo dado; de tempos a tempos refaz os níveis reduzidos do
// atlas (só então as células novas passam a valer, para não aparecer lixo quando a figura está pequena na tela)
function kBakeSome(ms,max){const L=kWantP.length?kWantP.concat(kWant):kWant;if(L.length){const t0=performance.now(),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);let n=0;
    for(let w=0;w<L.length&&n<max&&(n<2||performance.now()-t0<ms);w++){let key=L[w],pin=false;if(key<0){key=-key-1;pin=true}if(kSlotOf[key]>=0)continue;const sl=kFree();if(sl<0)break;kBakeCell(key,sl,pin);n++}
    renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);if(n)kBakeMs+=((performance.now()-t0)/n-kBakeMs)*.1}
  kWant.length=0;kWantP.length=0;if(kPend.length&&performance.now()-kMipT>200)kMip()}
function kMip(){try{const gl=renderer.getContext(),tx=renderer.properties.get(kRT[0].texture).__webglTexture;if(tx){renderer.state.bindTexture(gl.TEXTURE_2D,tx);gl.generateMipmap(gl.TEXTURE_2D)}}catch(e){}
  for(let i=0;i<kPend.length;i++)kOk[kPend[i]]=1;kPend.length=0;kMipT=performance.now()}
// v67: quando o celular toma a placa de vídeo do jogo (troca de aplicativo, falta de memória), o WebGL perde tudo o que
// estava desenhado nela, e o atlas das figuras volta vazio (homens invisíveis, ou lixo no lugar deles). O three.js recria o
// resto sozinho; o atlas é refeito aqui, como na carga, e o jogo fica parado enquanto a placa não volta
let kCtxLost=false;
renderer.domElement.addEventListener('webglcontextlost',function(e){e.preventDefault();kCtxLost=true;try{busyEl.hidden=false;busyEl.textContent='Restaurando os gráficos…'}catch(e2){}},false);
renderer.domElement.addEventListener('webglcontextrestored',function(){kCtxLost=false;try{busyEl.hidden=true}catch(e2){}if(kRT){kBakeStart();kDeadAz=99}},false);
function kBakeStart(){if(kRT)kRT.forEach(function(r){r.dispose()});K_CW=CFG.figs;const big=(navigator.deviceMemory||4)>=4,size=Math.min(big?4096:3072,renderer.capabilities.maxTextureSize||2048);
  // v68: o atlas tem de caber as figuras presas (umas 1500 numa campanha longa) e uma folga para as que se fazem durante a luta;
  // se a figura pedida é grande demais para o atlas deste aparelho, desce até caber (senão o atlas vive cheio e tudo pisca)
  while(K_CW>40&&Math.floor(size/K_CW)*Math.floor(size/K_CW)<2300)K_CW-=8;
  kCols=Math.floor(size/K_CW);kCap=kCols*kCols;
  const r=new THREE.WebGLRenderTarget(kCols*K_CW,kCols*K_CW,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});r.texture.generateMipmaps=false;kRT=[r];
  const oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);renderer.setRenderTarget(r);renderer.clear();renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);
  kPrepd.fill(0);const NK=K_NSET*K_FMAX*K_ND;kSlotOf=new Int32Array(NK).fill(-1);kWantS=new Uint32Array(NK);kKeyOf=new Int32Array(kCap).fill(-1);kUse=new Uint32Array(kCap);kOk=new Uint8Array(kCap);kPin=new Uint8Array(kCap);kDef=new Int32Array(K_NSET*8);kDefDead=new Int32Array(K_NSET*8).fill(-1);kWant.length=0;kWantP.length=0;kPend.length=0;kClock=0;kFrame=60;kBakes=0;
  kBakeQ={i:0};kPoseErr.length=0;if(kLive)[kLive,kDead].forEach(function(o){o.U.uMap.value=r.texture;o.U.uCols.value=kCols})}
// carga: cria os bonecos de cada tipo e fotografa o mínimo que nunca sai do atlas (parado e primeiro passo, de oito lados)
function kBakeStep(){const q=kBakeQ;if(!q)return true;const set=q.i,T=kTabOf(set),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);kUnit(set,false);if(!kBan(set))kUnit(set,true);
  for(let d8=0;d8<8;d8++){const st=(T.stand||T.idle)[0];let sl=kFree();if(sl>=0){kBakeCell(kKey(set,st,d8*3),sl,true);kDef[set*8+d8]=sl}sl=kFree();kBakeCell(kKey(set,T.walk[0],d8*3),sl,true);kDeadDef(set,d8)}
  // as bandeiras: o pano é simulado de verdade, por isso os quadros de parado e de marcha são fotografados em sequência, com
  // o pano a correr entre um e outro, e ficam guardados para sempre. v67: 8 de parado e 12 de marcha, de oito lados (eram 12 e 16
  // de doze lados): as duas bandeiras ocupavam mais da metade do atlas e faltava lugar para as outras figuras numa luta
  if(set===6||set===14){const u=kUnit(set,false).u;let t=500;for(let k=0;k<70;k++)poseEnsign(u,t+=1/30);for(let k=0;k<T.stand[1];k++){poseEnsign(u,t+=.15);for(let d=0;d<K_ND;d+=3)for(const q of [set,kTop(set)]){const key=kKey(q,T.stand[0]+k,d);if(kSlotOf[key]<0)kBakeCell(key,kFree(),true,true)}}
    for(let k=0;k<12;k++)poseMarchEn(u,t+=MARCH_T/16,false);const t0=Math.ceil(t/MARCH_T)*MARCH_T;for(let k=0;k<T.walk[1];k++){poseMarchEn(u,t0+k/T.walk[1]*MARCH_T,false);for(let d=0;d<K_ND;d+=3)for(const q of [set,kTop(set)]){const key=kKey(q,T.walk[0]+k,d);if(kSlotOf[key]<0)kBakeCell(key,kFree(),true,true)}}}
  renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);q.i++;busyEl.hidden=false;busyEl.textContent='Preparando as tropas… '+q.i+'/'+K_NPRE;
  if(q.i>=K_NPRE){kMip();kBakeQ=null;busyEl.hidden=true;busyEl.textContent='Esculpindo os modelos…';return true}return false}
// ---------- as malhas de figuras: um retângulo por unidade (aPos = lugar; aCell = coluna, linha e brilho)
function kSprites(max,bias){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
  const P=new Float32Array(max*3),C=new Float32Array(max*3),V=new Float32Array(max*4),aP=new THREE.InstancedBufferAttribute(P,3),aC=new THREE.InstancedBufferAttribute(C,3),aV=new THREE.InstancedBufferAttribute(V,4);aP.setUsage(THREE.DynamicDrawUsage);aC.setUsage(THREE.DynamicDrawUsage);aV.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aPos',aP);g.setAttribute('aCell',aC);g.setAttribute('aVar',aV);g.instanceCount=0;
  const U={uMap:{value:kRT[0].texture},uCols:{value:kCols},uToCam:{value:new THREE.Vector3(0,0,1)},uRes:{value:new THREE.Vector2(2,2)},uCell:{value:K_CW},uCy:{value:K_CY},uBias:{value:bias},
    uFogColor:{value:new THREE.Color(0x9aa1a3)},uFogNear:{value:80},uFogFar:{value:240},uSkin:{value:new THREE.Color(0xe2b896)}},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:K_VS,fragmentShader:K_FS}));m.frustumCulled=false;kScene.add(m);
  return {m:m,g:g,P:P,C:C,V:V,aP:aP,aC:aC,aV:aV,U:U,n:0}}
function kFlat(geo,max,color,op){const A=new Float32Array(max*16),m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:op,depthWrite:false}),max);m.instanceMatrix=new THREE.InstancedBufferAttribute(A,16);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<max;i++){A[i*16]=A[i*16+5]=A[i*16+10]=A[i*16+15]=1}m.count=0;m.frustumCulled=false;kScene.add(m);return {m:m,A:A}}
function kCell(o,i,x,z,set,nm,k,face,tint,y,bb,red,ap){y=y||0;if(set>=K_NPRE&&!kPrepd[set])kPrep(set);let big=kBan(set);if(big&&K_DEATH[nm]){set=0;big=false}const T=kTabOf(set);let q=T[nm];if(!q)q=T[K_ALT[nm]]||T.stand||T.idle;
  const kk=Math.min(q[1]-1,Math.max(0,k|0)),fr=q[0]+kk,cp=K_CP[nm]===1,nd=cp?8:big?8:set<7||set>=17?K_ND:K_ZND,stp=K_ND/nd,d=(((Math.round((face-kAz)/(2*Math.PI/nd))%nd)+nd)%nd)*stp,sl=kSlot(set,fr,d,q[0],cp?2:false,K_DZ[nm]===1,q[1],nm==='walk'||nm==='run');
  // encomenda já os dois quadros seguintes da mesma animação, para estarem prontos quando chegar a vez deles
  if(q[1]>1&&!cp&&!big){const k1=kKey(set,q[0]+(kk+1)%q[1],d);if(kSlotOf[k1]<0)kNeed(k1,false);const k2=kKey(set,q[0]+(kk+2)%q[1],d);if(kSlotOf[k2]<0)kNeed(k2,false)}
  if(K_MOV[nm]&&!big){const j=set*K_FMAX+fr;if(!kROk[j])kROffCalc(set,nm);const ox=kROff[j*2],oz=kROff[j*2+1],c=Math.cos(face),s=Math.sin(face);x+=ox*c+oz*s;z+=-ox*s+oz*c}
  o.P[i*3]=x;o.P[i*3+1]=y;o.P[i*3+2]=z;o.C[i*3]=sl%kCols;o.C[i*3+1]=Math.floor(sl/kCols);o.C[i*3+2]=tint+(red?5:0)+(bb?100:0);{const V=o.V,q=i*4;if(ap&&K_KEYED[set]){V[q]=ap[0];V[q+1]=ap[1];V[q+2]=ap[2];V[q+3]=ap[3]}else if(K_KEYED[set]){V[q]=.35;V[q+1]=.22;V[q+2]=.15;V[q+3]=1}else V[q+3]=0}if(!big)return 1;
  // a bandeira: a segunda célula, uma célula acima
  const s2=kSlot(kTop(set),fr,d,q[0],false),j=i+1;o.P[j*3]=x;o.P[j*3+1]=y;o.P[j*3+2]=z;o.C[j*3]=s2%kCols;o.C[j*3+1]=Math.floor(s2/kCols);o.C[j*3+2]=tint+10;o.V[j*4+3]=0;return 2}
// ---------- o chão: a textura pintada num quadrado, com um grão fino por cima (para não ficar borrado de perto), e um
// plano liso em volta até a névoa
function kGround(){const N=kMap.N||2048,E=kMap.text,D=kMap.D||kMap.pinta(N),tex=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);tex.needsUpdate=true;
  kHR=kMap.relevo||null;
  if(kGnd){const old=kGnd.material.map;kGnd.material.map=tex;if(old)old.dispose();kGnd.geometry.dispose();kGnd.geometry=kGndGeo(E);kGnd.scale.set(kHR?1:E,1,kHR?1:E);if(kGroundU)kGroundU.uDetRep.value=2*E/2.2;kBgY();return}
  // ladrilho de detalhe (256 pontos sobre 2,2 m): R = folhas de capim, G = grão de terra e pedrinhas, B = manchas largas
  const dn=256,dd=new Uint8Array(dn*dn*4),fr=new Float32Array(dn*dn).fill(.5),fs=new Float32Array(dn*dn);let sd=12345;const rn=function(){sd=(sd*1103515245+12345)>>>0;return (sd>>>8)/16777216};
  for(let k=0;k<3400;k++){let x=rn()*dn,y=rn()*dn;const a=(rn()-.5)*1.5+(rn()<.5?0:Math.PI),len=5+rn()*11,v=(rn()<.5?-1:1)*(.16+rn()*.3),cx=Math.sin(a),cy=Math.cos(a);for(let q=0;q<len;q++){const i=((x|0)%dn+dn)%dn,j=((y|0)%dn+dn)%dn;fr[j*dn+i]=Math.max(0,Math.min(1,fr[j*dn+i]+v*(1-q/len*.6)));x+=cx;y+=cy}}
  for(let i=0;i<dn*dn;i++)fs[i]=.38+rn()*.24;for(let k=0;k<120;k++){const cx=rn()*dn,cy=rn()*dn,r=1.5+rn()*3.5,v=.25+rn()*.3;for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const d=Math.hypot(x,y*1.2);if(d>r+1)continue;const i=(((cx+x)|0)%dn+dn)%dn,j=(((cy+y)|0)%dn+dn)%dn;fs[j*dn+i]=d>r?.22:.5+v*(1-d/r*.5)-(y>0?.12:0)}}
  for(let j=0;j<dn;j++)for(let i=0;i<dn;i++){const P=8,L=dn/P,a=i/L,b=j/L,i0=Math.floor(a),j0=Math.floor(b),fx=a-i0,fz=b-j0,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz),h=function(p,q){let t=(((p%P+P)%P)*374761393+((q%P+P)%P)*668265263)>>>0;t=((t^(t>>>13))*1274126177)>>>0;return ((t^(t>>>16))>>>0)/4294967296},o=(j*dn+i)*4;
      dd[o]=fr[j*dn+i]*255;dd[o+1]=fs[j*dn+i]*255;dd[o+2]=(h(i0,j0)*(1-u)*(1-v)+h(i0+1,j0)*u*(1-v)+h(i0,j0+1)*(1-u)*v+h(i0+1,j0+1)*u*v)*255;dd[o+3]=255}
  const det=new THREE.DataTexture(dd,dn,dn,THREE.RGBAFormat);det.wrapS=det.wrapT=THREE.RepeatWrapping;det.magFilter=THREE.LinearFilter;det.minFilter=THREE.LinearMipmapLinearFilter;det.generateMipmaps=true;det.anisotropy=tex.anisotropy;det.needsUpdate=true;
  // v68: o chão não conta mais os tons por conta própria (20 tons com pontilhado preso à tela): com a sombra das nuvens
  // andando por cima, a borda dela faiscava a cada quadro; a contagem de tons fica só no acabamento, presa ao chão
  const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.95,metalness:0});mat.onBeforeCompile=function(sh){kGroundU=sh.uniforms;sh.uniforms.uCl={value:new THREE.Vector2()};sh.uniforms.uClS={value:K_LUZ.nuvem};sh.uniforms.uDet={value:det};sh.uniforms.uDetRep={value:2*E/2.2};
    // v83: dentro de uma casa em corte o terreno não se desenha (onde o chão sobe acima do piso, tapava-o)
    sh.uniforms.uCutA={value:kCutA};sh.uniforms.uCutB={value:kCutB};sh.vertexShader='varying vec3 vCutP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvCutP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader='varying vec3 vCutP;uniform vec4 uCutA['+K_CUT_N+'];uniform vec4 uCutB['+K_CUT_N+'];uniform sampler2D uDet;uniform float uDetRep;uniform vec2 uCl;uniform float uClS;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfor(int k=0;k<'+K_CUT_N+';k++){vec4 A=uCutA[k],B=uCutB[k];if(B.x>0.){vec2 d=vCutP.xz-A.xy;if(abs(d.x*A.z-d.y*A.w)<B.x-B.w&&abs(d.x*A.w+d.y*A.z)<B.y-B.w)discard;}}').replace('#include <map_fragment>','#include <map_fragment>\n float cl=texture2D(uDet,vUv*0.55+uCl).b;diffuseColor.rgb*=mix(1.0,1.0-uClS,smoothstep(0.46,0.72,cl));vec4 dt=texture2D(uDet,vUv*uDetRep);float dl=texture2D(uDet,vUv*uDetRep*0.19).b;diffuseColor.rgb*=mix(0.66+0.68*dt.g,0.62+0.76*dt.r,texelColor.a)*(0.9+0.2*dl);diffuseColor.a=1.0;')};
  const m=new THREE.Mesh(kGndGeo(E),mat);m.frustumCulled=false;m.scale.set(kHR?1:E,1,kHR?1:E);kGnd=m;kScene.add(m);
  if(kMap.roadX){const cn=128,cd=new Uint8Array(cn*cn*4),CB=[[125,122,114],[142,138,128],[109,106,99],[153,148,138]],hh=function(a,b){let h=(a*374761393+b*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296};
    for(let j=0;j<cn;j++)for(let i=0;i<cn;i++){const r=Math.floor(j/32),xo=(i+(r&1)*16)%cn,c=Math.floor(xo/32),fx=xo%32-16,fy=j%32-16,k=hh(c+3,r+7),col=CB[Math.floor(k*4)],e=Math.max(Math.abs(fx)-10+hh(c,r)*3,Math.abs(fy)-10+hh(r,c)*3),
        v=(e>4.2?.5:e>2.8?.74:1)*(.8+.22*hh(r*5+1,c*3))*(.95+.1*hh(i,j))*.86,o=(j*cn+i)*4;cd[o]=col[0]*v;cd[o+1]=col[1]*v;cd[o+2]=col[2]*v;cd[o+3]=255}
    const ct=new THREE.DataTexture(cd,cn,cn,THREE.RGBAFormat);ct.wrapS=ct.wrapT=THREE.RepeatWrapping;ct.magFilter=THREE.LinearFilter;ct.minFilter=THREE.LinearMipmapLinearFilter;ct.generateMipmaps=true;ct.anisotropy=tex.anisotropy;ct.needsUpdate=true;
    const P=[],U=[],Nn=[],I=[],rx=kMap.roadX,hw=1.42;let nv=0;for(let z=-E;z<=E;z+=2){const x=rx(z),sl=rx(z+.5)-rx(z-.5),cs=1/Math.sqrt(1+sl*sl),ox=hw*cs,oz=-hw*sl*cs;P.push(x-ox,.012,z-oz,x+ox,.012,z+oz);U.push(0,z/1.7,2*hw/1.7,z/1.7);Nn.push(0,1,0,0,1,0);
      if(nv){I.push(nv-2,nv,nv+1,nv-2,nv+1,nv-1)}nv+=2}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));rg.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));rg.setIndex(I);
    const rm=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:ct,roughness:.95,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));rm.frustumCulled=false;kScene.add(rm)}
  const f=kMap.fundo,g2=new THREE.PlaneGeometry(2400,2400);g2.rotateX(-Math.PI/2);const m2=new THREE.Mesh(g2,new THREE.MeshBasicMaterial({color:K_MIST}));m2.position.y=-.03;kBg=m2;kScene.add(m2);kBgY()}
// v65: o chão com relevo é uma malha de 4 m (as alturas da grade da janela, as normais pelo declive), com a textura pintada
// por cima como antes; sem relevo, o quadrado liso de sempre (escala E). As alturas são as de verdade; só a luz das encostas
// é carregada (K_RELN vezes o declive), senão de cima quase não se veem as colinas suaves do Brabante
const K_RELN=5;
function kGndGeo(E){const g=new THREE.BufferGeometry();
  if(!kHR){g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,3,2,0,2,1]);return g}
  const n=Math.round(2*E/4),s=2*E/n,V=n+1,P=new Float32Array(V*V*3),Nn=new Float32Array(V*V*3),U=new Float32Array(V*V*2),I=[],gr=[0,0];
  for(let j=0;j<V;j++)for(let i=0;i<V;i++){const x=-E+i*s,z=-E+j*s,k=j*V+i;kGrad(x,z,gr);const gx=gr[0]*K_RELN,gz=gr[1]*K_RELN,l=1/Math.hypot(gx,1,gz);P[k*3]=x;P[k*3+1]=kHgt(x,z);P[k*3+2]=z;Nn[k*3]=-gx*l;Nn[k*3+1]=l;Nn[k*3+2]=-gz*l;U[k*2]=i/n;U[k*2+1]=j/n}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*V+i;I.push(a,a+V,a+V+1,a,a+V+1,a+1)}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);return g}
// a névoa de fora fica abaixo do ponto mais baixo da janela
function kBgY(){if(!kBg)return;let m=0;if(kHR){m=1e9;const h=kHR.h;for(let i=0;i<h.length;i++)if(h[i]<m)m=h[i]}kBg.position.y=m-(kHR?2:.03)}
// ---------- começar (ou recomeçar) a campanha
// ---------- v59: névoa de guerra e acabamento. Cada homem de pé vê até K_VIS metros (o capitão um pouco mais); o que
// ninguém vê agora fica sob a bruma: o que já foi visto aparece escuro e sem cor, de memória, e o que nunca foi visto é
// bruma fechada que se mexe devagar. Os infectados fora da vista não são desenhados, e as peças de lugares nunca vistos
// também não (é isso que deixa o mundo grande sem pesar). A posição de cada pixel no mundo vem da profundidade da cena,
// num só passe que também dá o acabamento sombrio: menos cor (o vermelho das casacas e o sangue resistem), sombras frias,
// pretos fundos, vinheta, grão e os tons contados com pontilhado.
const K_VIS=62,K_VISC=78,K_VISF=11,K_MIST=new THREE.Color(0x101415);
let kFog=null,kPRT=null,kPMat=null,kChunks=[],kVisZ=0;const kCimaV=new Uint8Array(4096);
const kPScene=new THREE.Scene(),kPCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),kPInv=new THREE.Matrix4();
function kNoiseTex(){const n=128,d=new Uint8Array(n*n*4),h=function(a,b,P){a=((a%P)+P)%P;b=((b%P)+P)%P;let t=(a*374761393+b*668265263+P*1442695)>>>0;t=((t^(t>>>13))*1274126177)>>>0;return ((t^(t>>>16))>>>0)/4294967296};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let v=0,amp=.5,tot=0;for(const P of [4,8,16,32]){const L=n/P,a=i/L,b=j/L,i0=Math.floor(a),j0=Math.floor(b),fx=a-i0,fz=b-j0,u=fx*fx*(3-2*fx),w=fz*fz*(3-2*fz);
      v+=amp*(h(i0,j0,P)*(1-u)*(1-w)+h(i0+1,j0,P)*u*(1-w)+h(i0,j0+1,P)*(1-u)*w+h(i0+1,j0+1,P)*u*w);tot+=amp;amp*=.5}const o=(j*n+i)*4;d[o]=d[o+1]=d[o+2]=Math.round(v/tot*255);d[o+3]=255}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
// v69: a luz do acabamento. A sombra das nuvens no chão saiu (parada, virava manchas escuras sem motivo, somadas às sombras
// das árvores); a vinheta ficou mais leve (escurecia as bordas da tela, onde fica o HUD); o que ficou para trás na névoa
// aparece um pouco mais (0,4 era quase preto)
const K_LUZ={nuvem:0,vinheta:.3,memoria:.5};
function kPostMat(){return new THREE.ShaderMaterial({uniforms:{tD:{value:null},tZ:{value:null},tF:{value:null},tN:{value:kNoiseTex()},uInv:{value:kPInv},uFR:{value:new THREE.Vector4()},uRes:{value:new THREE.Vector2(1,1)},uT:{value:0},uQ:{value:0},uFx:{value:1},uOff:{value:new THREE.Vector2()},uC:{value:new THREE.Vector4()},uC2:{value:new THREE.Vector2()},uVig:{value:K_LUZ.vinheta},uMem:{value:K_LUZ.memoria},uRain:{value:0},uNub:{value:0},uRT:{value:0},uFlash:{value:0},uHr:{value:new THREE.Vector4(1,1,1,1)},uNt:{value:0},uLz:{value:[0,1,2,3,4,5,6,7].map(function(){return new THREE.Vector4(0,0,1,0)})}},depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
  fragmentShader:'uniform sampler2D tD;uniform sampler2D tZ;uniform sampler2D tF;uniform sampler2D tN;uniform mat4 uInv;uniform vec4 uFR;uniform vec2 uRes;uniform float uT;uniform float uQ;uniform float uFx;uniform vec2 uOff;uniform vec4 uC;uniform vec2 uC2;uniform float uVig;uniform float uMem;uniform float uRain;uniform float uNub;uniform float uRT;uniform float uFlash;uniform vec4 uHr;uniform float uNt;uniform vec4 uLz[8];varying vec2 vUv;'+
    'float pB2(vec2 a){a=floor(a);return fract(a.x/2.0+a.y*a.y*0.75);}float pB4(vec2 a){return pB2(0.5*a)*0.25+pB2(a);}float hh(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}'+
    'void main(){vec2 ip=floor(vUv*uRes),uv=(ip+0.5)/uRes,px=1.0/uRes;vec3 c=texture2D(tD,uv).rgb;'+
    // brilho em volta do que é muito claro (fogo, clarões, janelas acesas)
    'vec3 g=vec3(0.0);for(int i=0;i<6;i++){float a=float(i)*1.0472+0.4;vec2 o=vec2(cos(a),sin(a));vec3 s=texture2D(tD,uv+o*px*3.5).rgb+texture2D(tD,uv+o*px*8.0).rgb*0.6;g+=max(s-vec3(0.8),0.0);}c=clamp(c+min(g*0.04*uFx,vec3(0.5)),0.0,1.0);'+
    // o lugar deste pixel no mundo e a névoa de guerra
    'float z=texture2D(tZ,uv).r;vec4 w=uInv*vec4(uv*2.0-1.0,z*2.0-1.0,1.0);w.xyz/=w.w;vec2 f=texture2D(tF,(w.xz-uFR.xy)*uFR.zw).rg;'+
    'float n=texture2D(tN,w.xz*0.012+uC.xy).r*0.6+texture2D(tN,w.xz*0.037+uC.zw).r*0.4,n2=texture2D(tN,w.xz*0.085+uC2).r;'+
    'float lu=dot(c,vec3(0.299,0.587,0.114));vec3 mem=mix(vec3(lu),c,0.3)*uMem+vec3(0.014,0.02,0.026);'+
    'vec3 mist=mix(vec3(0.066,0.078,0.083),vec3(0.2,0.218,0.222),smoothstep(0.3,0.86,n+(n2-0.5)*0.2));'+
    // a parede de bruma no limite da vista: mais clara e espessa
    'float ed=smoothstep(0.02,0.3,f.r)*(1.0-smoothstep(0.32,0.82,f.r));'+
    'vec3 hid=mix(mist,mix(mem,mist,0.3*smoothstep(0.45,0.85,n)),f.g)+vec3(0.06,0.065,0.066)*ed*(0.45+n);c=mix(hid,c,smoothstep(0.06,0.94,f.r));'+
    // v70: a tempestade. O céu fechado escurece e esfria; o relâmpago clareia tudo por um instante; a chuva cai em riscos de
    // um pixel, inclinados pelo vento, em duas camadas (a de perto mais rápida, longa e clara), e respinga no chão
    'if(uNub>0.0){c=mix(c,vec3(dot(c,vec3(0.299,0.587,0.114))),uNub*0.25);c=mix(c,c*vec3(0.6,0.68,0.8),uNub*0.72);}if(uFlash>0.0){c+=uFlash*(vec3(0.16,0.18,0.24)+c*0.7);}'+
    'if(uRain>0.0){float rn=0.0;float s1=ip.x+ip.y*0.3,h1=hh(vec2(floor(s1/3.0),7.0)),y1=ip.y+uRT*430.0+h1*500.0,L1=41.0+h1*23.0;'+
    'rn=max(rn,step(mod(s1,3.0),1.0)*step(mod(y1,L1),7.0+h1*5.0)*step(fract(h1*13.7),uRain*0.6)*0.6);'+
    'float s2=ip.x+ip.y*0.22,h2=hh(vec2(floor(s2/2.0),3.0)),y2=ip.y+uRT*270.0+h2*400.0,L2=31.0+h2*17.0;'+
    'rn=max(rn,step(mod(s2,2.0),1.0)*step(mod(y2,L2),3.0+h2*2.0)*step(fract(h2*7.3),uRain*0.5)*0.32);'+
    'rn=max(rn,step(hh(ip+vec2(floor(uRT*11.0)*17.0,floor(uRT*11.0)*5.0)),uRain*0.003)*0.45);c=mix(c,vec3(0.66,0.72,0.78),rn);}'+
    // o acabamento sombrio
    'if(uNt>0.001||uHr.a<0.995||uHr.r>1.01){float Lf=0.0;for(int i=0;i<8;i++){vec4 q=uLz[i];Lf=max(Lf,q.w*(1.0-smoothstep(q.z*0.12,q.z,distance(w.xz,q.xy))));}Lf*=uNt;float l0=dot(c,vec3(0.299,0.587,0.114)),kp=smoothstep(0.82,1.0,c.r)*smoothstep(0.18,0.42,c.r-c.b);'+
    'vec3 gd=mix(vec3(l0),c,1.0-0.42*uNt)*uHr.rgb*uHr.a;c=mix(mix(gd,c*vec3(1.08,0.86,0.6),Lf),c,kp*uNt);}'+
    'lu=dot(c,vec3(0.299,0.587,0.114));float red=clamp((c.r-max(c.g,c.b))*4.0,0.0,1.0);vec3 cg=mix(vec3(lu),c,mix(0.6,1.0,red*0.75))*0.86;'+
    'cg+=vec3(-0.018,-0.004,0.024)*(1.0-smoothstep(0.0,0.42,lu))+vec3(0.022,0.01,-0.016)*smoothstep(0.55,1.0,lu);cg=clamp((cg-0.022)*1.08,0.0,1.0);cg=mix(cg,cg*cg*(3.0-2.0*cg),0.22);'+
    'vec2 q=vUv-0.5;cg*=1.0-uVig*smoothstep(0.16,0.9,dot(q,q)*2.0);cg+=(hh(ip+uOff)-0.5)*0.02;c=mix(c,cg,uFx);'+
    'if(uQ>1.0)c=floor(c*uQ+pB4(ip+uOff))/uQ;gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}'})}
// a grade da névoa (células de 2 m sobre a janela): R = vê agora, G = já viu
function kFogInit(){const FE=kMap.text,FC=2,N=Math.ceil(2*FE/FC);if(!kFog||kFog.N!==N){const D=new Uint8Array(N*N*4),tex=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);tex.magFilter=tex.minFilter=THREE.LinearFilter;tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
    const hh=function(a,b){let h=(a*374761393+b*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296},ns=new Float32Array(64*64);for(let j=0;j<64;j++)for(let i=0;i<64;i++){let v=0;for(let q=0;q<9;q++){const a=i+(q%3)-1,b=j+Math.floor(q/3)-1;v+=hh((a+64)&63,(b+64)&63)}ns[j*64+i]=v/9}
    kFog={N:N,FC:FC,FE:FE,D:D,tex:tex,tgt:new Float32Array(N*N),vis:new Float32Array(N*N),exp:new Uint8Array(N*N),t:0,ns:ns}}
  kFog.FE=FE;kFog.tgt.fill(0);kFog.vis.fill(0);kFog.exp.fill(0);kFog.t=0}
// a janela andou: a névoa anda junto (o que já foi visto continua visto)
function kFogShift(dx,dz){const F=kFog;if(!F)return;const N=F.N,si=Math.round(dx/F.FC),sj=Math.round(dz/F.FC),mv=function(A,B){const T=new A.constructor(N*N);for(let j=0;j<N;j++){const j2=j+sj;if(j2<0||j2>=N)continue;for(let i=0;i<N;i++){const i2=i+si;if(i2>=0&&i2<N)T[j*N+i]=A[j2*N+i2]}}A.set(T)};mv(F.exp);mv(F.vis);mv(F.tgt);F.t=0}
// v68: para o desenho: a visão já suavizada (a mesma que a tela usa para escurecer), interpolada entre as células. Antes o
// desenho usava a visão crua, refeita a cada 0,16 s, com corte seco em 0,3: quem andava na borda da vista piscava, e quem
// saía dela sumia de repente com o lugar ainda claro
function kFogVis(x,z){const F=kFog;if(!F)return 1;const N=F.N,fx=(x+F.FE)/F.FC-.5,fz=(z+F.FE)/F.FC-.5,i=Math.floor(fx),j=Math.floor(fz);if(i<0||j<0||i>=N-1||j>=N-1)return 0;const u=fx-i,v=fz-j,V=F.vis,o=j*N+i;return (V[o]*(1-u)+V[o+1]*u)*(1-v)+(V[o+N]*(1-u)+V[o+N+1]*u)*v}
function kFogAt(x,z){const F=kFog;if(!F)return 1;const i=Math.floor((x+F.FE)/F.FC),j=Math.floor((z+F.FE)/F.FC);return i<0||j<0||i>=F.N||j>=F.N?0:F.tgt[j*F.N+i]}
// cada peça (pedaço de 50 m) guarda as células da névoa que cobre, para sumir enquanto ninguém viu aquele lugar
function kChunkReg(m){if(!m)return;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,F=kFog,FE=kMap.text,FC=2,N=Math.ceil(2*FE/FC),c=function(v){return Math.max(0,Math.min(N-1,Math.floor((v+FE)/FC)))};m.userData.bb=[c(b.min.x),c(b.max.x),c(b.min.z),c(b.max.z)];kChunks.push(m)}
function kFogStep(dt,S){const F=kFog;if(!F)return;const N=F.N,FC=F.FC,FE=F.FE,inv=1/FC,T=F.tgt,V=F.vis,X=F.exp,D=F.D,ox=Math.round(kOx*inv),oz=Math.round(kOz*inv),ST=CampSim.ST;F.t-=dt;
  if(F.t<=0){F.t=.16;T.fill(0);const done=new Set();
    const stamp=function(x,z,R0){const R1=R0+K_VISF,cx=(x+FE)*inv,cz=(z+FE)*inv,rc=Math.ceil(R1*inv)+3,i0=Math.max(1,Math.floor(cx-rc)),i1=Math.min(N-2,Math.ceil(cx+rc)),j0=Math.max(1,Math.floor(cz-rc)),j1=Math.min(N-2,Math.ceil(cz+rc));
      for(let j=j0;j<=j1;j++){const dz=(j+.5-cz)*FC;for(let i=i0;i<=i1;i++){const dx=(i+.5-cx)*FC,d=Math.sqrt(dx*dx+dz*dz)+(F.ns[((i+ox)&63)+(((j+oz)&63)<<6)]-.5)*9;if(d>=R1)continue;const v=d<=R0?1:1-(d-R0)/K_VISF,k=j*N+i;if(v>T[k])T[k]=v}}};
    for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN)continue;const key=Math.round(S.sx[i]/5)*10007+Math.round(S.sz[i]/5);if(done.has(key))continue;done.add(key);stamp(S.sx[i],S.sz[i],(S.kind[i]===1?K_VISC:K_VIS)*(1-.3*kChuva)*(1-.2*kHoraV[4]))}
    if(kWag)kWag.forEach(function(w){if(w.alive)stamp(w.x,w.z,K_VIS*.75*(1-.3*kChuva))});
    // v78: a fogueira do acampamento dos franceses (depois do pedido de ajuda) e a casa sitiada aparecem através da névoa
    kEvs.forEach(function(e){if(e.fim||!e.on)return;if(e.t==='resgate'&&e.pediu)stamp(e.cx,e.cz,13);else if(e.t==='paiol'&&e.fase===1)stamp(e.cx,e.cz,11);else if(e.t==='casa'&&e.fase>=1&&e.h!==undefined&&S.H[e.h]){const d=S.H[e.h].d[e.di];stamp(d.x+d.nx*3,d.z+d.nz*3,9)}});
    for(let k=0;k<N*N;k++){const v=T[k]*255;if(v>X[k])X[k]=v}
    for(let q=0;q<kChunks.length;q++){const c=kChunks[q],b=c.userData.bb;let on=false;for(let j=b[2];j<=b[3]&&!on;j+=2){const r=j*N;for(let i=b[0];i<=b[1];i+=2)if(X[r+i]>0){on=true;break}}c.userData.on=on}}
  const k=Math.min(1,dt*6);for(let q=0;q<N*N;q++){V[q]+=(T[q]-V[q])*k;D[q*4]=V[q]*255;D[q*4+1]=X[q]}F.tex.needsUpdate=true}
const kCullF=new THREE.Frustum(),kCullM=new THREE.Matrix4(),kCullI=new THREE.Matrix4(),kCullB=new THREE.Box3();
function kChunkCull(){if(!kChunks.length)return;camK.updateMatrixWorld();kCullM.multiplyMatrices(camK.projectionMatrix,kCullI.copy(camK.matrixWorld).invert());kCullF.setFromProjectionMatrix(kCullM);
  for(let q=0;q<kChunks.length;q++){const c=kChunks[q];if(c.userData.on===false){c.visible=false;continue}const bb=c.geometry.boundingBox;if(!bb){c.visible=true;continue}c.frustumCulled=false;kCullB.copy(bb);const p=c.parent&&c.parent.position;if(p&&(p.x||p.y||p.z))kCullB.translate(p);c.visible=kCullF.intersectsBox(kCullB)}}
function kRender(){kChunkCull();const W=kPixW,H=kPixH;if(!kFog||!(renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture'))){renderPost(kScene,camK,.46,.22,.3,.3,1,.8,.9,W,H);return}
  if(!kPMat){kPMat=kPostMat();kPScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),kPMat))}
  if(!kPRT||kPRT.width!==W||kPRT.height!==H){if(kPRT){kPRT.depthTexture.dispose();kPRT.dispose()}const dt=new THREE.DepthTexture(W,H);dt.type=THREE.UnsignedIntType;dt.minFilter=dt.magFilter=THREE.NearestFilter;
    kPRT=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});kPRT.depthTexture=dt}
  renderer.setRenderTarget(kPRT);renderer.render(kScene,camK);renderer.setRenderTarget(null);kPInv.multiplyMatrices(camK.projectionMatrix,camK.matrixWorldInverse).invert();
  const U=kPMat.uniforms,F=kFog;U.tD.value=kPRT.texture;U.tZ.value=kPRT.depthTexture;U.tF.value=F.tex;U.uFR.value.set(-F.FE,-F.FE,1/(2*F.FE),1/(2*F.FE));U.uRes.value.set(W,H);U.uT.value=(performance.now()*.001)%1000;{const t=performance.now()*.001,fr=function(v){return v-Math.floor(v)};U.uC.value.set(fr(t*.0042),fr(t*.0016),fr(-t*.0085),fr(t*.0047));U.uC2.value.set(fr(t*.019),fr(-t*.011));U.uOff.value.set(((kCamPix[0]%4096)+4096)%4096,((kCamPix[1]%4096)+4096)%4096)}U.uQ.value=CFG.pix?30:0;U.uFx.value=CFG.pos?1:0;U.uRain.value=kChuva;U.uNub.value=kNuvem;U.uRT.value=kChuvaT;U.uFlash.value=kRaio;U.uHr.value.set(kHoraV[0],kHoraV[1],kHoraV[2],kHoraV[3]);U.uNt.value=kHoraV[4];kLuzes(U.uLz.value);
  renderer.render(kPScene,kPCam)}
// ---------- v61: o comboio. Três carroças de suprimentos, cada uma com o seu cavalo e um fuzileiro nas rédeas, saem do parque
// do acampamento e seguem pelo caminho da marcha atrás da companhia; param quando ela para e não passam umas às outras. O
// cavalo anda a passo (quatro tempos) ou a trote (em diagonal, quando a companhia corre), as rodas giram, a frente vira com o
// cavalo e o corpo vem atrás como reboque. Os infectados atacam cavalos e condutores: sem cavalo a carroça fica; sem condutor,
// o fuzileiro livre mais perto vai assumir as rédeas. Tocar numa carroça tira dela 100 cartuchos (ou rações) para a companhia;
// chegar a Hougoumont com as carroças que restarem faz parte da vitória.
const K_WAG_N=3,K_WAG_PELO=[1,0,2];let kWagT=0,kWagSnd=0,kWagRear=12,kWagRT=0;
function kWagOrder(L){if(!L)return L;return L.map(function(q){return [q,kWP.rotaPerto(q[0]+kOx,q[1]+kOz)[0]]}).sort(function(a,b){return b[1]-a[1]}).map(function(q){return q[0]})}
function kWagClear(){if(kWag)kWag.forEach(function(w){kDispose(w.root)});kWag=null}
function kWagInit(st){kWagClear();if(!kMap.real||!kWP)return;kWag=[];const C=kWP.camp,start=kS0>0?null:kWagOrder(kMap.wagons);
  for(let i=0;i<K_WAG_N;i++){const P=Cenario.carroPecas({seed:11+i}),H=Cenario.cavaloPecas({seed:3+i,pelo:K_WAG_PELO[i]}),root=grp(kScene),body=grp(root),front=grp(root),rT=[],rD=[],legs=[];
    kMesh(body,P.corpo.P,P.corpo.C);for(const s of [-1,1]){const pv=grp(body);pv.position.set(s*.9,P.rb,0);kMesh(pv,P.rodaT.P,P.rodaT.C);rT.push(pv)}
    kMesh(front,P.frente.P,P.frente.C);for(const s of [-1,1]){const pv=grp(front);pv.position.set(s*.86,P.rf,0);kMesh(pv,P.rodaD.P,P.rodaD.C);rD.push(pv)}
    const hz=grp(front);hz.position.set(0,0,P.cav);const hb=grp(hz);kMesh(hb,H.corpo.P,H.corpo.C);const nk=grp(hb);nk.position.set(H.pPescoco[0],H.pPescoco[1],H.pPescoco[2]);kMesh(nk,H.pescoco.P,H.pescoco.C);
    const hd=grp(nk);hd.position.set(H.pCabeca[0],H.pCabeca[1],H.pCabeca[2]);kMesh(hd,H.cabeca.P,H.cabeca.C);
    for(const q of [[-1,1,.25],[1,1,.75],[-1,0,0],[1,0,.5]]){const fr=q[1],pv=fr?H.pDf:H.pTr,up=grp(hb);up.position.set(q[0]*pv[0],pv[1],pv[2]);const mu=fr?H.dU:H.tU,ml=fr?H.dL:H.tL,pj=fr?H.pJd:H.pJt;kMesh(up,mu.P,mu.C);const kn=grp(up);kn.position.set(pj[0],pj[1],pj[2]);kMesh(kn,ml.P,ml.C);legs.push({up:up,kn:kn,fr:fr,off:q[2],tr:q[0]*q[1]>0?0:.5})}
    const tl=grp(hb);tl.position.set(H.pCauda[0],H.pCauda[1],H.pCauda[2]);kMesh(tl,H.cauda.P,H.cauda.C);
    const w={i:i,root:root,body:body,front:front,rT:rT,rD:rD,hz:hz,hb:hb,nk:nk,hd:hd,legs:legs,tl:tl,P:P,p:0,v:0,ph:i*.37,wr:0,alive:true,hp:8,dead:0,ammo:Math.round(600*kDif().mun),food:Math.round(15*kDif().mun),drv:-1,brd:-1,pas:[],pasL:2,spL:0,se:0,bz:null,P0:null,d0:null,sx:0,sz:0,sf:0,x:0,z:0,f:0,bx:0,bz2:0,bf:0,ent:false,ok:false,idl:Math.random()*9};
    if(start&&start[i]){// do parque do acampamento até o caminho: uma curva (Bézier) da frente da carroça até um ponto da rota
      const s0=start[i],P0=[s0[0]+kOx,s0[1]+kOz],d0=[Math.sin(s0[2]),Math.cos(s0[2])],near=kWP.rotaPerto(P0[0],P0[1])[0],se=near+12+i*2,Q=kWP.rotaEm(se),L=Math.hypot(Q[0]-P0[0],Q[1]-P0[1]),
        B1=[P0[0]+d0[0]*L*.5,P0[1]+d0[1]*L*.5],B2=[Q[0]-Q[2]*L*.45,Q[1]-Q[3]*L*.45],bz=[];let acc=0,lx=P0[0],lz=P0[1];
      for(let k=0;k<=24;k++){const t=k/24,a=(1-t)*(1-t)*(1-t),b=3*(1-t)*(1-t)*t,c=3*(1-t)*t*t,d=t*t*t,x=a*P0[0]+b*B1[0]+c*B2[0]+d*Q[0],z=a*P0[1]+b*B1[1]+c*B2[1]+d*Q[1];acc+=Math.hypot(x-lx,z-lz);lx=x;lz=z;bz.push([x,z,acc])}
      w.P0=P0;w.d0=d0;w.bz=bz;w.spL=acc;w.se=se;w.p=0}
    else{w.spL=0;w.se=0;w.p=Math.max(5,(kS0||C.s)-26-i*10)}
    kWag.push(w)}
  kWagPlace(0)}
// ponto do caminho de uma carroça na coordenada p (a frente: p; o cavalo: p + 2,05; o eixo de trás: p - 2,4), em coordenadas da janela
function kWagAt(w,p){if(p>=w.spL){const q=kWP.rotaEm(w.se+p-w.spL);return [q[0]-kOx,q[1]-kOz,q[2],q[3]]}
  if(p<0||!w.bz)return [w.P0[0]+w.d0[0]*p-kOx,w.P0[1]+w.d0[1]*p-kOz,w.d0[0],w.d0[1]];
  const T=w.bz;let k=1;while(k<T.length-1&&T[k][2]<p)k++;const a=T[k-1],b=T[k],t=(p-a[2])/((b[2]-a[2])||1),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return [a[0]+dx*t-kOx,a[1]+dz*t-kOz,dx/L,dz/L]}
function kWagS(w){return w.se+w.p-w.spL}
// v80: onde a meta (fora do portão norte de Hougoumont) cai na rota; guardado até a próxima marcha
let kWagGS=null;function kWagMetaS(){if(kWagGS===null&&kS&&kS.goal)kWagGS=kWP.rotaPerto(kS.goal[0]+kOx,kS.goal[1]+kOz)[0];return kWagGS===null?kWP.total:kWagGS}   // onde está na rota (negativo enquanto ainda sai do acampamento)
// v64: S.W guarda o mesmo objeto de cada cavalo de um quadro para o outro (antes era refeito a cada quadro e as mordidas da
// simulação se perdiam: o cavalo nunca morria no jogo); só a posição é atualizada aqui, a vida fica com a simulação
function kWagPlace(dt){if(!kWag)return;const S=kS;S.mov.length=0;
  kWag.forEach(function(w,ix){const pk=w.park&&kCap2?kHg(kCap2.V,w.park[0],w.park[1]):null,pf=HG_LESTE,F=pk||kWagAt(w,w.p),Hh=pk?[pk[0]+Math.sin(pf)*w.P.cav,pk[1]+Math.cos(pf)*w.P.cav]:kWagAt(w,w.p+w.P.cav),B=pk?[pk[0]-Math.sin(pf)*w.P.zf,pk[1]-Math.cos(pf)*w.P.zf]:kWagAt(w,w.p-w.P.zf),hf=Math.atan2(Hh[0]-F[0],Hh[1]-F[1]),bf=Math.atan2(F[0]-B[0],F[1]-B[1]);
    // v65: no relevo, a frente (com o cavalo) e a caixa sobem cada uma para o chão debaixo do seu eixo e inclinam com a encosta
    const hF=kHgt(F[0],F[1]),hB=kHgt(B[0],B[1]),hH=kHgt(Hh[0],Hh[1]);w.front.position.set(F[0],hF,F[1]);w.front.rotation.set(-Math.atan2(hH-hF,w.P.cav),hf,0,'YXZ');w.body.position.set(B[0],hB-(w.broken?.12:0),B[1]);w.body.rotation.set(-Math.atan2(hF-hB,w.P.zf),bf,w.broken?(w.bsd?-.16:.16):0,'YXZ');
    const hx=F[0]+Math.sin(hf)*w.P.cav,hz=F[1]+Math.cos(hf)*w.P.cav;w.x=hx;w.z=hz;w.f=hf;w.bx=B[0]+Math.sin(bf)*1.0;w.bz2=B[1]+Math.cos(bf)*1.0;w.bf=bf;
    w.sx=B[0]+Math.sin(bf)*2.72;w.sz=B[1]+Math.cos(bf)*2.72;w.sf=bf;
    let q=S.W[ix];if(!q||q.w!==w){q=S.W[ix]={alive:w.alive,hp:w.hp,w:w}}q.x=hx;q.z=hz;q.f=hf;q.sx=w.sx;q.sz=w.sz;q.sf=w.sf;q.drv=w.drv;q.bx=w.bx;q.bz2=w.bz2;q.bf=w.bf;if(q.pasL===undefined||q.pasL>w.pasL)q.pasL=w.pasL;
    const box=function(x,z,f,hx2,hz2){S.mov.push({x:x,z:z,hx:hx2,hz:hz2,c:Math.cos(f),s:Math.sin(f),R:Math.hypot(hx2,hz2)+1.2})};box(w.bx,w.bz2,bf,.95,2.15);if(w.alive||w.dead<1.5)box(hx,hz,hf,.42,1.15)})}
// as pernas, o pescoço, a cauda: passo, trote, parado e a queda
function kHorsePose(w,mode,t){const T2=Math.PI*2,L=w.legs;
  if(!w.alive){const d=Math.min(1,w.dead/1.3),e=d*d*(3-2*d),sd=w.i%2?1:-1;w.hb.rotation.set(0,0,sd*e*1.45);w.hb.position.set(-sd*e*.32,e*.36,0);w.nk.rotation.x=.25+e*.55;w.hd.rotation.x=-.2*e;
    L.forEach(function(l,k){l.up.rotation.x=(l.fr?-.35:.3)*e+(k%2?.1:-.1)*e;l.kn.rotation.x=.25*e});w.tl.rotation.set(.1,0,0);return}
  const ph=w.ph,trot=mode==='trot',walk=mode==='walk';let bob=0,nod=0;
  L.forEach(function(l){if(mode==='idle'){l.up.rotation.x=0;l.kn.rotation.x=0;return}const f=(ph+(trot?l.tr:l.off))%1,a=T2*f,A=(trot?.42:.3)*(l.fr?1:.9),sw=Math.sin(a),lift=Math.max(0,-Math.cos(a));
    l.up.rotation.x=-A*sw*(l.fr?1:.85)+(l.fr?0:.05);l.kn.rotation.x=(trot?1.15:.75)*Math.pow(lift,1.5)*(l.fr?1:.85)});
  if(walk){bob=.022*Math.sin(T2*ph*2+.6);nod=.07*Math.sin(T2*ph*2)}else if(trot){bob=.05*Math.abs(Math.sin(T2*ph*2));nod=.05*Math.sin(T2*ph*2+1)}
  else{const q=t*.7+w.idl;nod=.05*Math.sin(q*.6)+(Math.sin(q*.23)>.92?.25:0)}
  w.hb.position.set(0,bob,0);w.hb.rotation.set(walk?.015*Math.sin(T2*ph):0,0,0);w.nk.rotation.set(-.08+nod,mode==='idle'?.12*Math.sin(t*.31+w.idl):0,0);w.hd.rotation.x=.12-nod*.6;w.tl.rotation.set(.18+(trot?.25:0),0,.18*Math.sin(t*1.4+w.idl));
  // v64: mordido, o cavalo sacode a cabeça para o alto, o corpo treme e dá coice com as patas de trás (sem poder fugir: está atrelado)
  if(w.hit>0){const k=Math.min(1,w.hit/.55),u=1-k,kick=Math.sin(Math.min(1,u*1.6)*Math.PI);w.nk.rotation.x-=.55*Math.sin(u*Math.PI)*1.1;w.nk.rotation.y+=.25*Math.sin(t*23)*k;w.hd.rotation.x+=.3*k;
    w.hb.rotation.z=.05*Math.sin(t*37)*k;w.hb.rotation.x-=.08*kick;w.hb.position.y+=.05*kick;w.tl.rotation.x+=.5*k;L.forEach(function(l){if(!l.fr){l.up.rotation.x=-.95*kick;l.kn.rotation.x=.35*kick}})}}
// v76/v77: a FORMAÇÃO DE MARCHA. "Salvar" guarda onde cada pelotão (e a forma dele) e cada carroça está em relação à companhia,
// medido ao longo da estrada; daí em diante a companhia marcha assim (botão "Marcha"). Um pelotão mandado sozinho sai da
// formação só ele; tocar na companhia (ou dar uma ordem à companhia) faz todos voltarem às suas vagas. Linha, coluna ou
// quadrado para a companhia inteira desfazem a formação de marcha; "Marcha" a refaz. Fica guardada por número de pelotões.
let kMarcha={on:false,F:null,t:0,sA:null,longe:false};
const K_MARCHA_KEY='fsq-marcha',K_SECN=['I','II','III','IV'];
function kMarchaChave(S){return String(S.div)}
function kMarchaGuarda(S){try{const a=JSON.parse(localStorage.getItem(K_MARCHA_KEY)||'{}');a[kMarchaChave(S)]=kMarcha.F;localStorage.setItem(K_MARCHA_KEY,JSON.stringify(a))}catch(e){}}
function kMarchaLe(S){try{const a=JSON.parse(localStorage.getItem(K_MARCHA_KEY)||'{}');return a[kMarchaChave(S)]||null}catch(e){return null}}
function kRotaS(x,z){const p=kWP.rotaPerto(x+kOx,z+kOz),R=kWP.rotaEm(p[0]);return [p[0],(x+kOx-R[0])*R[3]-(z+kOz-R[1])*R[2],p[1]]}
function kSecNome(S,k){return k===S.mixSec?trL('misto','mixed'):k===S.rifSec?'95':k===S.fraSec?'FR':k===S.pruSec?'PR':(K_SECN[k]||String(k+1))}
function kDifA(a){return ((a%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI}
// x, z (e o rumo f) em [metros adiante da âncora da companhia ao longo da estrada, metros para a direita, rumo menos o da estrada];
// longe da estrada (mais de 25 m), no quadro da companhia
function kMarchaOnde(S,A,longe,x,z,f){if(longe){const G=[Math.sin(S.gf),Math.cos(S.gf)],dx=x-S.ax,dz=z-S.az;return [Math.round((dx*G[0]+dz*G[1])*10)/10,Math.round((dx*G[1]-dz*G[0])*10)/10,kDifA(f-S.gf)]}
  const q=kRotaS(x,z),R=kWP.rotaEm(q[0]);return [Math.round((q[0]-A[0])*10)/10,Math.round(q[1]*10)/10,kDifA(f-Math.atan2(R[2],R[3]))]}
// o lugar de cada homem do estado-maior (pela classe e pela ordem dentro dela: '3.1' é o primeiro pioneiro), tirado da vaga de agora;
// v98: quem foi mandado para algum lugar (botão do estado-maior, quadro) conta com o lugar para onde foi mandado
// kMarchaEstConta: entra na contagem da classe (de pé, fora das carroças); kMarchaEstLivre: está só no lugar dele (não numa obra,
// tratando ou arrastando alguém, recolhendo cartuchos, atacando ou dentro de casa)
function kMarchaEstConta(S,i){const ST=CampSim.ST;return S.sec[i]<0&&S.ss[i]<ST.S_PIN&&!S.sdrv[i]&&!S.sbrd[i]}
function kMarchaEstLivre(S,i){const ST=CampSim.ST,st=S.ss[i];return S.shs[i]<0&&!S.sin[i]&&S.satk[i]<0&&!S.ssaq[i]&&S.sbk[i]<0&&st!==ST.S_HEAL&&st!==ST.S_DRAG&&st!==ST.S_BUILD}
function kMarchaEst(S,A,longe){const est={},nk={};for(let i=0;i<S.nS;i++){if(!kMarchaEstConta(S,i))continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1;if(!kMarchaEstLivre(S,i))continue;est[K+'.'+j]=kMarchaOnde(S,A,longe,S.slx[i],S.slz[i],S.slf[i])}return est}
// traz de volta à formação quem do estado-maior está com ordem própria (e não ocupado); devolve quantos
function kMarchaEstVolta(S){let n=0;for(let i=0;i<S.nS;i++){if(!S.sown[i]||!kMarchaEstConta(S,i))continue;const ST=CampSim.ST,st=S.ss[i];if(S.shs[i]>=0||S.sin[i]||S.ssaq[i]||S.sbk[i]>=0||st===ST.S_HEAL||st===ST.S_DRAG||st===ST.S_BUILD)continue;S.sown[i]=0;S.satk[i]=-1;n++}if(n)S.reslot();return n}
function kMarchaSalva(S){if(!S||!kWP||!kMap.real){kToast('A formação de marcha só vale na estrada da campanha');return}
  const ST=CampSim.ST,A=kRotaS(S.ax,S.az),longe=A[2]>25,sec=[],L=[];
  for(let k=0;k<S.nSec;k++){let n=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==k||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;n++}
    if(!n){sec.push(null);continue}const c=S.secAnc(k),q=kMarchaOnde(S,A,longe,c[0],c[1],S.secFace(k));sec.push([q[0],Math.max(-30,Math.min(30,q[1])),S.secOwn[k]?S.sform[k]:0,S.secOwn[k]?S.sfil[k]:0,q[2]]);L.push([q[0],kSecNome(S,k)])}
  const wag=(kWag||[]).map(function(w,i){const v=kWagHold!==null?Math.min(kWagHold,kProg+12)-i*10:kWagS(w);return Math.round((v-A[0])*10)/10});if(wag.length)L.push([wag.reduce(function(a,b){return a+b},0)/wag.length,trL('carroças','wagons')]);
  const est=kMarchaEst(S,A,longe),eq=Object.keys(est).map(function(k){return est[k][0]});if(eq.length)L.push([eq.reduce(function(a,b){return a+b},0)/eq.length,trL('estado-maior','staff')]);
  kMarcha.F={sec:sec,wag:wag,div:S.div,est:est,v:98};kMarchaGuarda(S);L.sort(function(a,b){return b[0]-a[0]});kMarchaEstVolta(S);if(kGrpEst)kGrpLimpa();
  for(let k=0;k<16;k++)S.secSolto[k]=0;kMarcha.on=true;kMarcha.t=0;kWagHold=null;S.sel=-1;S.man=-1;kWagSel=false;kMarchaStep(0,S);kUi();
  kToast(trL('Formação de marcha salva','March formation saved')+': '+L.map(function(q){return q[1]}).join(' · ')+'. '+trL('Toque na companhia para reorganizar.','Tap the company to regroup.'))}
function kMarchaLiga(S,on,quieto){if(!S)return;if(on){if(!kMarcha.F||kMarcha.F.div!==S.div)kMarcha.F=kMarchaLe(S);if(!kMarcha.F){kToast(trL('Para criar a formação de marcha: posicione os pelotões, o estado-maior e as carroças e toque em Salvar','To create the march formation: place the platoons, the staff and the wagons, then tap Save'));kMarcha.on=false;kUi();return}}
  const era=kMarcha.on;kMarcha.on=!!on;kMarcha.t=0;
  if(on){S.sel=-1;S.man=-1;kWagSel=false;for(let k=0;k<16;k++)S.secSolto[k]=0;kWagHold=null;kMarchaEstVolta(S);if(!quieto)kToast(trL('Formação de marcha','March formation'))}
  else if(era)S.secSolta();kUi()}
// tocar na companhia (ou mandá-la andar) com a formação de marcha ligada: quem saiu volta à sua vaga, e as carroças também
function kMarchaJunta(S){if(!kMarcha.on||!S)return;let n=0;for(let k=0;k<S.nSec;k++)if(S.secSolto[k]){S.secSolto[k]=0;n++}if(kWagHold!==null){kWagHold=null;n++}n+=kMarchaEstVolta(S);kMarcha.t=0;return n}
function kOrdem(S,x,z,f){if(S.sel<0&&S.man<0&&!kWagSel)kMarchaJunta(S);S.order(x,z,f)}
function kMarchaStep(dt,S){if(!kMarcha.on||!kMarcha.F||!kWP||!kMap.real)return;
  const F=kMarcha.F,A=kRotaS(S.ax,S.az),longe=A[2]>25,G=[Math.sin(S.gf),Math.cos(S.gf)];let nov=false;kMarcha.sA=A[0];kMarcha.longe=longe;
  // uma formação salva antes da v91 não tem o estado-maior: fica onde ele está agora (atrás da coluna)
  if(!F.est)F.est=kMarchaEst(S,A,longe);
  const em=function(q){if(!longe){const R=kWP.rotaEm(Math.max(0,Math.min(kWP.total,A[0]+q[0])));return [R[0]-kOx+R[3]*q[1],R[1]-kOz-R[2]*q[1],Math.atan2(R[2],R[3])+(q[4]||0)]}
    return [S.ax+G[0]*q[0]+G[1]*q[1],S.az+G[1]*q[0]-G[0]*q[1],S.gf+(q[4]||0)]};
  for(let k=0;k<S.nSec&&k<F.sec.length;k++){const q=F.sec[k];if(!q||S.secSolto[k])continue;const p=em(q);
    const era=S.secOwn[k]===2;S.secPrende(k,p[0],p[1],p[2]);if(!era){S.sform[k]=q[2]||0;S.sfil[k]=q[3]||0;nov=true}}
  {const nk={};for(let i=0;i<S.nS;i++){if(!kMarchaEstConta(S,i))continue;const K=S.kind[i],j=nk[K]=(nk[K]||0)+1,q=F.est[K+'.'+j];if(S.sown[i]||S.shs[i]>=0)continue;if(!q){S.eon[i]=0;continue}const p=em([q[0],q[1],0,0,q[2]]);S.estVaga(i,p[0],p[1],p[2])}}
  if(nov)S.reslot()}
// a vaga de cada carroça no comboio (ou null: a de sempre, atrás da companhia)
function kMarchaWag(i){const F=kMarcha.F;return kMarcha.on&&F&&F.wag&&F.wag[i]!==undefined&&kMarcha.sA!==null&&!kMarcha.longe?kMarcha.sA+F.wag[i]:null}
function kWagStep(dt,S){if(!kWag)return;const run=S.run,t=performance.now()*.001,ST=CampSim.ST;let ok=true;
  for(let i=0;i<kWag.length;i++){const q=S.W[i],w=kWag[i];if(q&&q.w===w){w.hp=q.hp;if(!q.alive&&w.alive){w.alive=false;w.dead=0}}}
  if((kWagRT-=dt)<=0){kWagRT=.5;const F=[Math.sin(S.gf),Math.cos(S.gf)];let r=6;for(let j=0;j<S.nS;j++){if(S.sdrv[j]||S.sbrd[j]||S.ss[j]>=ST.S_PIN||S.sown[j])continue;const b=-((S.sx[j]-S.ax)*F[0]+(S.sz[j]-S.az)*F[1]);if(b>r&&b<70)r=b}kWagRear+=(r-kWagRear)*.5}
  for(let i=0;i<kWag.length;i++){const w=kWag[i];
    // o condutor: o soldado que está no banco desta carroça; se faltar, o fuzileiro livre mais perto vai assumir
    if(w.drv>=0&&S.sdrv[w.drv]!==i+1)w.drv=-1;if(w.drv<0){for(let j=0;j<S.nS;j++)if(S.sdrv[j]===i+1){w.drv=j;break}}
    if(w.drv<0&&w.alive){if(w.brd>=0&&(S.sbrd[w.brd]!==i+1||S.ss[w.brd]>=ST.S_PIN))w.brd=-1;
      if(w.brd<0&&(kWagT+=dt)>2.5){kWagT=0;let b=-1,bd=45*45;for(let j=0;j<S.nS;j++){if(S.kind[j]!==0||S.ss[j]!==ST.S_FORM||S.sdrv[j]||S.sbrd[j]||S.sown[j])continue;const dx=S.sx[j]-w.sx,dz=S.sz[j]-w.sz,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=j}}
        if(b>=0&&S.board(b,i)){w.brd=b;0}}}
    // até onde andar: atrás da companhia, em fila, sem passar a da frente
    const cp=kProg,mw=kMarchaWag(i),tgt=kWagHold!==null?Math.min(kWagHold,cp+12)-i*10:mw!==null?mw:cp-kWagRear-9-i*10,lim=i?kWagS(kWag[i-1])-9.5:1e9,sT=Math.min(tgt,lim),pt=Math.max(0,w.spL+sT-w.se);let want=0;
    if(w.alive&&w.drv>=0&&!w.broken&&!w.park&&!(w.p<w.spL&&sT<w.se-2)){const d=pt-w.p;want=Math.abs(d)<.35?0:Math.max(-.8,Math.min((run?2.9:1.75)*(1-.18*kChuva),d*.9))}
    const acc=want>w.v?1.4:2.6;w.v+=Math.max(-acc*dt,Math.min(acc*dt,want-w.v));if(!w.alive)w.v*=Math.exp(-6*dt);w.p+=w.v*dt;
    const sp=Math.abs(w.v),mode=!w.alive?'dead':sp>2.2?'trot':sp>.12?'walk':'idle';if(mode==='walk'||mode==='trot')w.ph=(w.ph+sp*dt/(mode==='trot'?2.6:1.75))%1;
    if(w.hit>0)w.hit=Math.max(0,w.hit-dt);if(!w.alive)w.dead+=dt;w.wr+=w.v*dt;w.rT.forEach(function(r){r.rotation.x=w.wr/w.P.rb});w.rD.forEach(function(r){r.rotation.x=w.wr/w.P.rf});kHorsePose(w,mode,t);
    if(w.alive){const dx=w.x-(S.goal?S.goal[0]:0),dz=w.z-(S.goal?S.goal[1]:0);w.ok=dx*dx+dz*dz<48*48||(kMap.real&&kWP&&kWagS(w)>=kWagMetaS()-80);if(!w.ok)ok=false}}   // v79/v80: vale chegar à altura da meta na rota (o comboio vem atrás da companhia)
  S.wagOk=ok;kWagPlace(dt);
  kWagSnd-=dt;if(kWagSnd<=0){kWagSnd=1.6+Math.random()*1.4;const w=kWag[Math.floor(Math.random()*kWag.length)];if(w.alive&&Math.abs(w.v)>.2)SND.play('rangido',kVol(w.x,w.z)*.45,.7+Math.random()*.2,4);else if(w.alive&&Math.random()<.3)SND.play('passos',kVol(w.x,w.z)*.25,.6,3)}}
// tocar numa carroça: a companhia tira dela 100 cartuchos (ou 10 rações, se os cartuchos acabaram)
function kWagTap(p,man){if(!kWag)return false;for(let i=0;i<kWag.length;i++){const w=kWag[i],dx=p[0]-w.bx,dz=p[1]-w.bz2,lx=dx*Math.cos(w.bf)-dz*Math.sin(w.bf),lz=dx*Math.sin(w.bf)+dz*Math.cos(w.bf);
    if(Math.abs(lx)>1.4||Math.abs(lz)>2.8)continue;const S=kS;let near=false;
    if(man>=0&&w.drv<0&&w.alive&&S.kind[man]===0){if(S.board(man,i)){w.brd=man;0;kMarkAt(w.sx,w.sz)}return true}for(let j=0;j<S.nS&&!near;j++)if(!S.sdrv[j]&&S.ss[j]<CampSim.ST.S_DOWN&&Math.hypot(S.sx[j]-w.bx,S.sz[j]-w.bz2)<16)near=true;
    if(!near){kToast('Carroça '+(i+1)+': ninguém perto para descarregar ('+w.ammo+' cartuchos, '+w.food+' suprimentos)');return true}
    if(w.ammo>0){const q=Math.min(100,w.ammo);w.ammo-=q;S.ammo+=q;kToast('Carroça '+(i+1)+': +'+q+' cartuchos (restam '+w.ammo+')')}else if(w.food>0){const q=Math.min(10,w.food);w.food-=q;S.food+=q;kToast('Carroça '+(i+1)+': +'+q+' suprimentos (restam '+w.food+')')}else kToast('Carroça '+(i+1)+' vazia');
    SND.loot();kMarkAt(w.bx,w.bz2);return true}return false}

// ---------- v58: o mundo real. A companhia marcha pelo mapa verdadeiro (mapa/mundo.json) numa janela de 300 m que anda com
// ela: quando a âncora da formação se afasta 40 m do centro, a janela seguinte é gerada em segundo plano (Web Worker), as
// peças entram aos poucos e, na troca, tudo o que tem posição recua o mesmo tanto (a simulação e o desenho ficam sempre
// perto da origem, para os pixels não tremerem). kOx, kOz = onde a origem da janela está no mundo.
let kReal=null,kW=null,kWP=null,kWk=null,kWkCb={},kWkPend={},kGenId=0,kGenBusy=false,kTok=0,kSeen=null,kGnd=null,kBg=null,kGoalG=null,kRung=null,kS0=0,kOx=0,kOz=0,kBuildQ=null,kFxG=null,kDirEl=null,kDirT=0,kProg=0,kNext='',kLoading=false,kPtS=null,kWins=0,kGenMs=0,kSwapMs=0,kSliceMs=0,kGenT=0;
const K_RH=100,K_RH_HG=140,K_RN=2048,kSnap=function(v){return Math.round(v/50)*50};
function kWait(on){busyN+=on?1:-1;busyEl.hidden=busyN<=0}
function kLoadWorld(cb){const x=new XMLHttpRequest();x.open('GET','mapa/mundo.json');x.onload=function(){try{kW=JSON.parse(x.responseText);kWP=Cenario.mundoPrep(kW);kPtS=kWP.PT.map(function(p){return kWP.rotaPerto(p.x,p.z)[0]});kPtS[0]=0;kPtS[kPtS.length-1]=kWP.total}catch(e){kW=null;kWP=null}cb(!!kWP)};x.onerror=function(){cb(false)};x.send()}
// gera uma janela e empacota o que a página precisa (corre igual no Worker e, se ele faltar, aqui mesmo)
function kGenPack(C,WP,d){const M=C.mapaCampanha({real:{wp:WP,cx:d.cx,cz:d.cz},half:d.half}),D=M.pinta(d.N),tr=[D.buffer],u8=function(a){const b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=Math.max(0,Math.min(255,a[i]*255+.5));tr.push(b.buffer);return b};
  if(M.relevo)tr.push(M.relevo.h.buffer);if(M.cov)tr.push(M.cov.buffer);
  const out={id:d.id,real:M.real,relevo:M.relevo,cov:M.cov,covN:M.covN,text:M.text,half:M.half,D:D,N:d.N,fundo:M.fundo,obst:M.obst,hordes:M.hordes,feasts:M.feasts,lugares:M.lugares,sinos:M.sinos,wagons:M.wagons,start:M.start,goal:M.goal,erros:M.erros,
    chunks:M.chunks.map(function(c){tr.push(c.P.buffer);if(c.F&&c.F.length){tr.push(c.F.buffer);tr.push(c.FU.buffer);return {P:c.P,C:u8(c.C),F:c.F,FU:c.FU,FC:u8(c.FC)}}return {P:c.P,C:u8(c.C)}}),
    casas:M.casas.map(function(c){tr.push(c.roof.P.buffer);if(c.piso)tr.push(c.piso.P.buffer);return {key:c.key,wid:c.wid,x:c.x,z:c.z,ry:c.ry,L:c.L,D:c.D,E:c.E,h:c.h,h0:c.h0||0,nome:c.nome,ruina:c.ruina,ob:c.ob,zumbis:c.zumbis,loot:c.loot,portas:c.portas,roof:{P:c.roof.P,C:u8(c.roof.C)},janelas:c.janelas,andar:c.andar,esc:c.esc,corr:c.corr||0,piso:c.piso?{P:c.piso.P,C:u8(c.piso.C)}:null}})};return [out,tr]}
// v80: em Hougoumont sozinho a janela é maior (260 m) e não anda: cabe a fazenda inteira, do bosque à vereda do norte
function kGen(cx,cz,cb){const d={id:++kGenId,cx:cx,cz:cz,half:kHgFixo()?K_RH_HG:K_RH,N:K_RN},local=function(q,f){setTimeout(function(){f(kGenPack(Cenario,kWP,q)[0])},0)};
  if(kWk===null){try{const sc=document.scripts,A='// ================= CENÁRIO: terreno',E="})(typeof window!=='undefined'?window:this);";let src='';for(let i=0;i<sc.length&&!src;i++){const t=sc[i].textContent,a=t.indexOf(A);if(a>=0)src=t.slice(a,t.indexOf(E,a)+E.length)}
      if(!src||typeof Worker==='undefined')throw 0;kWk=new Worker(URL.createObjectURL(new Blob([src+'\n'+kGenPack.toString()+'\nlet WP=null;self.onmessage=function(e){const d=e.data;if(d.W){WP=Cenario.mundoPrep(d.W);return}const r=kGenPack(Cenario,WP,d);self.postMessage(r[0],r[1])};'],{type:'text/javascript'})));
      kWk.onmessage=function(e){const f=kWkCb[e.data.id];delete kWkCb[e.data.id];delete kWkPend[e.data.id];if(f)f(e.data)};
      kWk.onerror=function(){const P=kWkPend,F=kWkCb;kWk=0;kWkPend={};kWkCb={};Object.keys(P).forEach(function(k){local(P[k],F[k])})};kWk.postMessage({W:kW})}catch(e){kWk=0}}
  if(kWk){kWkCb[d.id]=cb;kWkPend[d.id]=d;kWk.postMessage(d)}else local(d,cb)}
// malha de cenário das janelas reais: sem normais (o material é de faces chapadas) e com a cor em bytes
// v109: o atlas dos galhos com folhas (rel/folhas_png.py): 8 quadros de 64x64 em 256x128
const K_FOLHA_PNG='data:image/png;base64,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';
// v109: as copas. O material é o do cenário (mesma luz, corte das casas, pontilhado) com a textura dos galhos e recorte pelo alfa
let K_FOL_MAT=null;
function kFolMat(){if(!K_FOL_MAT){const t=new THREE.TextureLoader().load(K_FOLHA_PNG);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
    K_FOL_MAT=CEN_MAT.clone();K_FOL_MAT.map=t;K_FOL_MAT.alphaTest=.5;K_FOL_MAT.onBeforeCompile=CEN_MAT.onBeforeCompile}return K_FOL_MAT}
function kMeshF(parent,c){if(!c.F||!c.F.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(c.F,3));g.setAttribute('uv',new THREE.BufferAttribute(c.FU,2));
  g.setAttribute('color',c.FC instanceof Uint8Array?new THREE.BufferAttribute(c.FC,3,true):new THREE.BufferAttribute(c.FC,3));const m=new THREE.Mesh(g,kFolMat());m.userData.fol=1;parent.add(m);return m}
function kMesh(parent,P,C){if(!P||!P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',C instanceof Uint8Array?new THREE.BufferAttribute(C,3,true):new THREE.BufferAttribute(C,3));if(!(C instanceof Uint8Array))g.computeVertexNormals();
  const m=new THREE.Mesh(g,CEN_MAT);parent.add(m);return m}
const K_ANDAR=2.42;
function kHouseMeshes(G,map,k,roofs,doors){const c=map.casas[k];roofs.push(kMesh(G,c.roof.P,c.roof.C));if(c.piso){const m=kMesh(G,c.piso.P,c.piso.C);m.visible=false;roofs[roofs.length-1].userData.piso=m}c.portas.forEach(function(q,di){if(q.sem)return;const g=Cenario.Geo();Cenario.folhaPorta(g,q.w,q.h,q.cor);const o=g.out(),m=kMesh(G,o.P,o.C),a0=Math.atan2(-q.tz,q.tx);let a1=a0+1.9;if(Math.cos(a1)*q.nx-Math.sin(a1)*q.nz<0)a1=a0-1.9;
    m.position.set(q.hx,c.h0||0,q.hz);m.rotation.y=a0;doors.push({m:m,h:k,d:di,a0:a0,a1:a1,a:a0,at:a0})})}
function kDispose(G){if(!G)return;kScene.remove(G);G.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.userData&&o.userData.mt)o.userData.mt.dispose()})}
// monta o mundo de uma vez (no começo); as trocas de janela usam kBuildStep, aos poucos
function kWorldBuild(map){kWagClear();kDispose(kWorld);kMap=map;kWorld=grp(kScene);kRoofs=[];kDoors=[];kChunks=[];kOx=map.real?map.real.cx:0;kOz=map.real?map.real.cz:0;kGround();kFogInit();map.chunks.forEach(function(c){kChunkReg(kMesh(kWorld,c.P,c.C));kChunkReg(kMeshF(kWorld,c))});for(let k=0;k<map.casas.length;k++)kHouseMeshes(kWorld,map,k,kRoofs,kDoors)}
// v83: CORTE das casas com gente dentro: com o telhado tirado, as paredes viradas para a câmera são cortadas a 1,3 m do chão (ou
// do soalho de cima, quando há gente lá) para se ver o interior, que ganha uma luz de enchimento. Até 3 casas de cada vez
const K_CUT_N=4,K_CUT_H=1.3,kCutL=[],kCutA=[],kCutB=[],kCutW=[];for(let k=0;k<K_CUT_N;k++){kCutA.push(new THREE.Vector4());kCutB.push(new THREE.Vector4());kCutW.push(new THREE.Vector4())}
// v85: DE PERTO, as construções em volta do centro da tela perdem o que passa de 2,2 m (telhados, empenas, o alto das paredes):
// vê-se o que está embaixo delas e onde ficam as passagens. Até 8 construções (as mais perto do centro); o corte desce do alto
// (kVisL de 22 m a 0) quando a câmera chega perto e sobe de volta quando se afasta
const K_VIS_N=12,K_VIS_H=2.2,kVisA=[],kVisB=[],kVisL={value:22};for(let k=0;k<K_VIS_N;k++){kVisA.push(new THREE.Vector4());kVisB.push(new THREE.Vector4())}let kVisOn=false,kVisK=1,kVisT=0,K_PISO_MAT=null;
function kVisStep(dt,S){const on=kHalf<(kVisOn?13.5:12)&&!!S;kVisOn=on;const alvo=on?0:1;kVisK+=(alvo-kVisK)*Math.min(1,dt*4);if(Math.abs(kVisK-alvo)<.01)kVisK=alvo;kVisL.value=kVisK*22;if(kVisK>=1)return;kVisT-=dt;if(kVisT>0)return;kVisT=.25;
  const O=S.obst,L=[],lim=kHalf*2.6+8;for(let k=0;k<O.length;k++){const o=O[k];if(o.r!==undefined||o.c===undefined)continue;const fino=Math.min(o.hx,o.hz)<1;if(fino&&!((o.h||0)>=3.2&&Math.max(o.hx,o.hz)>=2))continue;const d=Math.hypot(o.x-kTx,o.z-kTz)-Math.max(o.hx,o.hz);if(d<lim)L.push([d,o,fino?2.6:.9])}L.sort(function(a,b){return a[0]-b[0]});
  for(let n=0;n<K_VIS_N;n++){if(n<L.length){const o=L[n][1];kVisA[n].set(o.x,o.z,o.c,o.s);kVisB[n].set(o.hx+L[n][2],o.hz+L[n][2],kHgt(o.x,o.z)+K_VIS_H,1)}else kVisB[n].set(0,0,0,0)}}
CEN_MAT.onBeforeCompile=function(sh){sh.uniforms.uCutA={value:kCutA};sh.uniforms.uCutB={value:kCutB};sh.uniforms.uCutW={value:kCutW};sh.uniforms.uVisA={value:kVisA};sh.uniforms.uVisB={value:kVisB};sh.uniforms.uVisL=kVisL;
  sh.vertexShader='varying vec3 vCutP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nvCutP=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\n#else\nvCutP=(modelMatrix*vec4(transformed,1.0)).xyz;\n#endif');
  sh.fragmentShader='varying vec3 vCutP;uniform vec4 uCutA['+K_CUT_N+'];uniform vec4 uCutB['+K_CUT_N+'];uniform vec4 uCutW['+K_CUT_N+'];uniform vec4 uVisA['+K_VIS_N+'];uniform vec4 uVisB['+K_VIS_N+'];uniform float uVisL;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uVisL<21.5){for(int k=0;k<'+K_VIS_N+';k++){vec4 A=uVisA[k],B=uVisB[k];if(B.x>0.&&vCutP.y>B.z+uVisL){vec2 d=vCutP.xz-A.xy;if(abs(d.x*A.z-d.y*A.w)<B.x&&abs(d.x*A.w+d.y*A.z)<B.y){vec2 fc=floor(gl_FragCoord.xy);if(mod(fc.x+fc.y,2.)<.5||(vCutP.y>B.z+uVisL+2.6&&mod(fc.x,2.)<.5))discard;}}}}\nfloat cutIn=0.;for(int k=0;k<'+K_CUT_N+';k++){vec4 A=uCutA[k],B=uCutB[k];if(B.x>0.){vec2 d=vCutP.xz-A.xy;float lx=d.x*A.z-d.y*A.w,lz=d.x*A.w+d.y*A.z,ax=abs(lx),az=abs(lz);if(ax<B.x+.35&&az<B.y+.35){if(ax<B.x&&az<B.y)cutIn=1.;if(vCutP.y>B.z){vec4 Wf=uCutW[k];float e=B.w+.14;if((Wf.x>.5&&lz>B.y-e)||(Wf.y>.5&&lz<e-B.y)||(Wf.z>.5&&lx>B.x-e)||(Wf.w>.5&&lx<e-B.x))discard;}}}}')
    .replace('#include <tonemapping_fragment>','gl_FragColor.rgb+=diffuseColor.rgb*vec3(.30,.27,.22)*cutIn;\n#include <tonemapping_fragment>')};
// v83: o SINO: com um homem junto de uma igreja ou capela aparece o botão Sino; tocado, durante meio minuto chama para lá os
// infectados de 170 m em volta (S.sino). Dois minutos e meio até poder tocar de novo
let kSino=null,kSinoCd=0,kSinoB=null,kSinoT=0,kSinoDica=0;
function kSinoPerto(S){const L=kMap&&kMap.sinos;if(!L||!L.length||!kMap.real)return null;const ST=CampSim.ST;for(let q=0;q<L.length;q++){const b=L[q],c=Math.cos(b[3]||0),s=Math.sin(b[3]||0),hx=b[4]||5,hz=b[5]||13;if(Math.hypot(S.ax-b[0],S.az-b[1])>160)continue;
    for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sin[i]||S.sdrv[i])continue;const dx=S.sx[i]-b[0],dz=S.sz[i]-b[1];if(Math.abs(dx)>hz+6||Math.abs(dz)>hz+6)continue;const lx=Math.abs(dx*c-dz*s)-hx,lz=Math.abs(dx*s+dz*c)-hz;if(Math.hypot(Math.max(lx,0),Math.max(lz,0))<4)return b}}return null}
function kSinoStep(dt,S){const el=kEl('ksino');if(!el)return;if(kSinoCd>0)kSinoCd-=dt;
  if(kSino){kSino.t-=dt;kSino.n-=dt;if(kSino.n<=0){kSino.n=3.2;kSino.veio+=S.sino(kSino.x,kSino.z,170);SND.play('sino',Math.max(.25,kVol(kSino.x,kSino.z)),1)}if(kSino.t<=0){kSino=null}}
  kSinoT-=dt;if(kSinoT>0)return;kSinoT=.5;kSinoB=kSino||kSinoCd>0||S.over||kCap2?null:kSinoPerto(S);const h=!kSinoB||!kEl('kprep').hidden;if(el.hidden!==h)el.hidden=h}
function kSinoToca(){const S=kS;if(!S||!kSinoB||kSino)return;kSino={x:kSinoB[0],z:kSinoB[1],t:30,n:0,veio:0};kSinoCd=150;kSinoB=null;kEl('ksino').hidden=true;kToast(trL('O sino toca: os infectados em volta vão para a igreja. Afastem-se!','The bell is ringing: the infected around head for the church. Get clear!'))}
// v83: as janelas do térreo reforçadas com tábuas ou quebradas (uma malha só, refeita quando alguma muda ou o mundo anda)
let kJanG=null;
function kJanSync(){const S=kS;if(kJanG){kDispose(kJanG);kJanG=null}if(!S||!kMap)return;let tem=false;const g=Cenario.Geo();
  for(let k=0;k<S.H.length;k++){const h=S.H[k],c=kMap.casas[k];if(!h.jw)continue;for(let q=0;q<h.jw.length;q++){const w=h.jw[q];if(!w.tab&&!w.open)continue;tem=true;Cenario.janelaTabuas(g,[w.x,(c&&c.h0)||0,w.z],Math.atan2(w.nx,w.nz),w.open?1:0,(h.E||.28)/2,k*31+q+1)}}
  if(!tem)return;const o=g.out();kJanG=grp(kScene);kMesh(kJanG,o.P,o.C)}
// v84: o que a IA de um soldado decidiu, dito na tela com o nome dele: recuou para os colegas, luta até o fim; e a companhia sem fôlego
let kIaT=-1e9,kIaF=-1e9,kIaN=0,kIaN0=0;
function kIaEv(S,e){const i=e[3],now=S.time;if(e[4]===3){if(now-kIaN0>12){kIaN0=now;kIaN=0}kIaN++;if(kIaN>=Math.max(6,S.alive*.2)&&now-kIaF>50){kIaF=now;kToast(trL('A companhia perde o fôlego: os mais cansados ficam para trás','The company is out of breath: the most tired fall behind'))}return}
  if(i<0||i>=S.nS||now-kIaT<7)return;kIaT=now;if(e[4]===1)kToast(kNome(i)+trL(' recua para junto dos colegas',' falls back to his comrades'));else if(e[4]===2){kToast(kNome(i)+trL(' está cercado e luta até o fim',' is surrounded and fights to the end'));try{kBark(S,'per',S.sx[i],S.sz[i],i)}catch(er){}}}
function kTraco(v,a,b){return v<a?'◆◇◇':v<b?'◆◆◇':'◆◆◆'}
function kDoorSync(){kDoors.forEach(function(q){const h=kS.H[q.h],d=h&&h.d[q.d];q.a=q.at=d&&d.open?q.a1:q.a0;q.m.rotation.y=q.a;q.m.visible=true})}
function kSpawn(){const S=kS,c0=S.nC;kMap.hordes.forEach(function(h){if(h[5]!==undefined){if(kSeen.has('h'+h[5]))return;kSeen.add('h'+h[5])}CampSim.horde(S,h[0],h[1],h[2],h[3],K_ZT.length,h[4],h[6]||0)});
  kMap.feasts.forEach(function(f){if(f[5]!==undefined){if(kSeen.has('f'+f[5]))return;kSeen.add('f'+f[5]);if(kCrows){kCrows.x=f[0];kCrows.z=f[1]}}CampSim.feast(S,f[0],f[1],f[2],f[3],K_ZT.length,[0])});
  for(let i=c0;i<S.nC;i++)for(let q=0;q<3;q++)kSplat(S.cx[i]+(Math.random()-.5)*1.2,S.cz[i]+(Math.random()-.5)*1.2,.25+Math.random()*.55)}
// troca de janela, aos poucos: as peças novas entram (no lugar certo, por cima das antigas) uns milissegundos por quadro;
// quando estão todas, o mundo antigo sai e a simulação e os efeitos recuam o que o centro andou
function kBuildStep(){const Q=kBuildQ,m=Q.m,t0=performance.now(),fat=function(){kSliceMs=Math.max(kSliceMs,performance.now()-t0)};if(!Q.g){Q.g=grp(kScene);Q.g.position.set(m.real.cx-kOx,0,m.real.cz-kOz);Q.roofs=[];Q.doors=[];Q.ch=[];Q.j=0}
  while(Q.i<m.chunks.length&&performance.now()-t0<5){const c=m.chunks[Q.i++];Q.ch.push(kMesh(Q.g,c.P,c.C));Q.ch.push(kMeshF(Q.g,c))}if(Q.i<m.chunks.length){fat();return}
  while(Q.j<m.casas.length&&performance.now()-t0<5)kHouseMeshes(Q.g,m,Q.j++,Q.roofs,Q.doors);if(Q.j<m.casas.length){fat();return}
  const dx=m.real.cx-kOx,dz=m.real.cz-kOz,S=kS;kDispose(kWorld);kWorld=Q.g;kWorld.position.set(0,0,0);kRoofs=Q.roofs;kDoors=Q.doors;kMap=m;kOx=m.real.cx;kOz=m.real.cz;kJanT=.1;kGround();if(kFog&&kFog.N!==Math.ceil(kMap.text)){kFog.tex.dispose();kFog=null;kFogInit()}else kFogShift(dx,dz);kChunks=[];Q.ch.forEach(kChunkReg);if(kWag)kWag.forEach(function(w){w.x-=dx;w.z-=dz});
  const nv=S.janela(dx,dz,m.obst,m.casas,m.half);CampSim.indoors(S,m.casas,K_ZT.length,nv);kEvShift(S,dx,dz);if(kSino){kSino.x-=dx;kSino.z-=dz}kSinoB=null;kTabJ=null;
  kTx-=dx;kTz-=dz;{const A=kBlood.A;for(let k=0;k<K_BLOODMAX;k++){A[k*16+12]-=dx;A[k*16+14]-=dz}kBlood.m.instanceMatrix.needsUpdate=true}kGoreShift(dx,dz);
  [kWorks,kFxG].forEach(function(G){if(G)G.children.forEach(function(o){o.position.x-=dx;o.position.z-=dz})});kWorkM.forEach(function(w){w.x-=dx;w.z-=dz});kPortDes(S);kObras.forEach(function(o){o.x-=dx;o.z-=dz});if(kSm){const P=kSm.P;for(let k=0;k<K_SMAX;k++){P[k*3]-=dx;P[k*3+2]-=dz}kSm.aP.needsUpdate=true}
  kMark.position.x-=dx;kMark.position.z-=dz;if(kCrows){kCrows.x-=dx;kCrows.z-=dz}kDeadAz=99;kDrag=null;kAim.visible=false;kSpawn();kDoorSync();kBuildQ=null;kGenBusy=false;kWins++;kSwapMs=Math.max(kSwapMs,performance.now()-t0)}
// ---------- v65: os acontecimentos da marcha. Na partida sorteiam-se pontos da rota (a cada 650 a 1150 m, depois de sair
// do acampamento) e o que acontece em cada um, sem repetir de seguida: a roda que quebra (e o bando que vem atrás, atraído
// pelo cavalo), civis armados a fugir de um bando, franceses mortos com um ferido que ainda fala, e a tocaia da milícia
// (camponeses e desertores que culpam os ingleses por Quatre-Bras). Cada um nasce uns 70 m adiante da companhia.
let kEvs=[],kEvG=0,kEvLog=[];
function kEvPlan(){kEvs=[];kEvG=0;kEvLog=[];kSobN=0;kSobP.clear();kCivEmb=false;if(!kMap||!kMap.real||!kWP||window.FSQ_HG)return;const T=['civis','roda','franceses','milicia','prussianos','resgate','casa','casa','paiol'];let s=Math.max(kS0,kWP.camp.s)+420+Math.random()*260,last='',bag=[];
  // v72: os prussianos da casa e os franceses cercados acontecem uma vez só (são os homens do pelotão misto)
  const UMA={prussianos:1,resgate:1},usado={};
  while(s<kWP.total-450){if(!bag.length)bag=T.filter(function(t){return !usado[t]}).sort(function(){return Math.random()-.5});let t=bag.shift();if(t===last&&bag.length){bag.push(t);t=bag.shift()}if(UMA[t])usado[t]=1;kEvs.push({s:s,t:t,on:false});last=t;s+=650+Math.random()*500}
  // v83: o ferido que conta da munição guardada aparece cedo (entre os três primeiros acontecimentos)
  {const k=kEvs.findIndex(function(e){return e.t==='paiol'});if(k>2){const j=1+Math.floor(Math.random()*2),a=kEvs[j].t;kEvs[j].t='paiol';kEvs[k].t=a}}}
// mato e água (a cobertura da pintura, grade de 2 m): 1 bosque, 2 lago
function kMato(x,z){const c=kMap&&kMap.cov;if(!c)return 0;const N=kMap.covN,T=kMap.text,i=Math.round((x+T)/2),j=Math.round((z+T)/2);return i<0||j<0||i>=N||j>=N?0:c[j*N+i]}
// um lugar livre para gente perto de (x, z): fora das casas, do bosque (debaixo das copas ninguém os veria) e da água, dentro da janela
function kEvLugar(S,x,z,r0,mato){const H=S.HALF-4;for(let r=0;r<(r0||14);r+=2)for(let k=0;k<(r?6:1);k++){const a=k*1.047+r,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(Math.abs(px)<H&&Math.abs(pz)<H&&S.houseAt(px,pz)<0&&(mato&&kMato(px,pz)!==2||!kMato(px,pz)&&!kMato(px+2.5,pz)&&!kMato(px-2.5,pz)&&!kMato(px,pz+2.5)&&!kMato(px,pz-2.5)))return [px,pz]}return null}
function kEvStep(S){if(!kEvs.length||S.over||!kMap.real)return;let e=null;for(let k=0;k<kEvs.length;k++)if(!kEvs[k].on){e=kEvs[k];break}if(!e||kProg+75<e.s)return;
  if(e.t==='roda'){e.on=true;if(kEvRoda(S))return;e.t='civis';e.on=false}
  const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+70)),x=q[0]-kOx,z=q[1]-kOz,sd=Math.random()<.5?-1:1,nx=-q[3]*sd,nz=q[2]*sd,H=S.HALF-30;
  if(Math.abs(x)>H||Math.abs(z)>H)return;e.on=true;e.x=x;e.z=z;kEvLog.push(e.t+'@'+Math.round(e.s));
  if(e.t==='casa'&&!kEvCasa(S,e)){e.t='civis'}if(e.t==='casa'){}else if(e.t==='civis')kEvCivis(S,x,z,nx,nz);else if(e.t==='franceses')kEvFran(S,x,z,q[2],q[3],nx,nz,e);else if(e.t==='prussianos'){if(!kEvPrus(S,x,z,e)){if((e.adia=(e.adia||0)+1)<5){e.on=false;e.s+=120;kEvLog.pop();return}e.t='resgate';kEvResg(S,x,z,nx,nz,e)}}else if(e.t==='resgate')kEvResg(S,x,z,nx,nz,e);else if(e.t==='paiol'){if(!kEvPaiol(S,x,z,nx,nz,e)){if((e.adia=(e.adia||0)+1)<6){e.on=false;e.s+=110;kEvLog.pop();return}e.fim=true}}else kEvMilicia(S,x,z,q[2],q[3],nx,nz,e)}
// civis: descem a estrada a correr na direção da companhia, com o bando logo atrás (os rápidos apanham alguns)
// v83: OBJETIVO SECUNDÁRIO — a munição guardada: um francês ferido à beira da estrada conta que esconderam caixotes de cartuchos
// numa casa ali perto (fechada, fora do caminho); um bando pequeno ronda a casa. Revistá-la rende muito mais que o normal
const K_RUMO=[['norte','north'],['nordeste','north-east'],['leste','east'],['sudeste','south-east'],['sul','south'],['sudoeste','south-west'],['oeste','west'],['noroeste','north-west']];
function kEvPaiol(S,x,z,nx,nz,e){const ST=CampSim.ST,c=kEvLugar(S,x+nx*5,z+nz*5,8);if(!c)return false;let best=-1,bs=1e9;
  for(let k=0;k<S.H.length;k++){const h=S.H[k],cc=kMap.casas[k];if(!h.d.length||h.looted||h.open||(cc&&(cc.ruina||cc.zumbis>2)))continue;const d=Math.hypot(h.x-c[0],h.z-c[1]);if(d<30||d>110||Math.abs(h.x)>S.HALF-8||Math.abs(h.z)>S.HALF-8)continue;if(kEvs.some(function(o){return o!==e&&o.h===k}))continue;const sc=Math.abs(d-60)+Math.random()*10;if(sc<bs){bs=sc;best=k}}
  if(best<0)return false;const h=S.H[best],p=S.addPerson(c[0],c[1],Math.random()*6.283,ST.P_FRA,19);if(p<0)return false;
  e.fer=p;e.h=best;e.cx=h.x;e.cz=h.z;e.mx=c[0];e.mz=c[1];e.fase=0;e.Z=[];h.loot=['cartuchos',220+10*Math.floor(Math.random()*9)];for(let q=0;q<2;q++)kSplat(c[0]+(Math.random()-.5)*1.2,c[1]+(Math.random()-.5)*1.2,.3+Math.random()*.3);
  // os caixotes junto da porta e o bando: 9 a 13 (pela dificuldade), parados em volta da casa
  const d0=h.d[0];kEvProp(d0.x+d0.nx*1.1+d0.nz*1.3,d0.z+d0.nz*1.1-d0.nx*1.3,Math.atan2(d0.nx,d0.nz),function(g){Cenario.caixotes(g,5)});
  const nb=Math.max(6,Math.round((9+Math.random()*4.99)*kDif().z));for(let k=0,t=0;k<nb&&t<nb*10;t++){const a=Math.random()*6.283,r=Math.max(h.hx,h.hz)+2+Math.random()*7,zx=h.x+Math.cos(a)*r,zz=h.z+Math.sin(a)*r;if(S.houseAt(zx,zz)>=0||Math.abs(zx)>S.HALF-3||Math.abs(zz)>S.HALF-3)continue;k++;const zi=S.addZombie(zx,zz,Math.floor(Math.random()*K_ZT.length),ST.Z_IDLE,.25,0);if(zi>=0){S.zit[zi]=99;S.zf[zi]=Math.random()*6.283;e.Z.push(zi)}}
  return true}
function kEvPaiolFala(S,e,p){const who={n:kNomeP(S,p,true),s:S.pset[p]||19},dx=e.cx-S.ax,dz=e.cz-S.az,r=K_RUMO[((Math.round(Math.atan2(dx,-dz)/(Math.PI/4))%8)+8)%8],m=Math.round(Math.hypot(dx,dz)/10)*10;
  kConversa([[who,'Inglês… espere. Antes de fugir, escondemos caixotes de cartuchos numa casa aqui perto.'],[who,'Os canibais ficaram em volta dela. São poucos. Vocês dão conta.'],[null,'Marquem a casa. Vamos buscar essa munição.']],true,[S.px[p],S.pz[p]]);
  e.fase=1;e.avT=6;e.av=trL('Objetivo secundário: munição guardada numa casa a '+m+' m, a '+r[0]+'. Revistem-na','Secondary objective: ammunition hidden in a house '+m+' m to the '+r[1]+'. Search it')}
function kEvCivis(S,x,z,nx,nz){let c=null;for(let a=85;a<=115&&!c;a+=10){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+a));c=kEvLugar(S,q[0]-kOx,q[1]-kOz,6)}if(!c){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+85));c=kEvLugar(S,q[0]-kOx,q[1]-kOz,6,true)}if(!c)return;const n=3+Math.floor(Math.random()*3),SETS=K_CIVS,ST=CampSim.ST,
    b=kWP.rotaEm(Math.max(0,kProg-25)),tx=b[0]-kOx,tz=b[1]-kOz,dx=tx-c[0],dz=tz-c[1],L=Math.hypot(dx,dz)||1;
  const P=[];for(let k=0;k<n;k++){const p=S.addPerson(c[0]+(Math.random()-.5)*4,c[1]+(Math.random()-.5)*4,Math.atan2(dx,dz),ST.P_CIV,SETS[k%5],{tx:tx,tz:tz});if(p>=0)P.push(p)}if(!P.length)return;
  // o bando já vem atrás de cada um deles (longe da companhia, infectado parado nem procura)
  const nb=8+Math.floor(Math.random()*7),bx=c[0]-dx/L*9,bz=c[1]-dz/L*9;for(let k=0;k<nb;k++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*4,zi=S.addZombie(bx+Math.cos(a)*r,bz+Math.sin(a)*r,Math.floor(Math.random()*K_ZT.length),ST.Z_CHASE,.6,0);if(zi>=0){S.ztg[zi]=-100-P[k%P.length];S.zth[zi]=.8+Math.random()*.6}}
  kDiz(K_FALAS.civis,false,null,[c[0],c[1]],true);0}
// franceses: mortos à beira do caminho (de madrugada), um ainda vivo no meio deles; mais para dentro do campo, dois infectados
// comem um dos corpos (longe o bastante para não darem com o ferido antes da companhia)
function kEvFran(S,x,z,tx,tz,nx,nz,e){const c=kEvLugar(S,x+nx*7,z+nz*7,8);if(!c)return;const ST=CampSim.ST,n=5+Math.floor(Math.random()*4);
  for(let k=0;k<n;k++){const a=Math.random()*6.283,r=1.4+Math.random()*4.5,px=c[0]+Math.cos(a)*r+tx*(Math.random()-.5)*7,pz=c[1]+Math.sin(a)*r+tz*(Math.random()-.5)*7;S.addCorpse(px,pz,Math.random()*6.283,19,1,30,(Math.random()<.5?20:30)+1+Math.floor(Math.random()*3));for(let q=0;q<2;q++)kSplat(px+(Math.random()-.5)*1.4,pz+(Math.random()-.5)*1.4,.3+Math.random()*.45)}
  const p=S.addPerson(c[0],c[1],Math.random()*6.283,ST.P_FRA,19);e.p=p;
  const fx=c[0]+nx*19,fz=c[1]+nz*19,ci=S.addCorpse(fx,fz,Math.random()*6.283,19,1,120,22);for(let q=0;q<3;q++)kSplat(fx+(Math.random()-.5)*1.6,fz+(Math.random()-.5)*1.6,.35+Math.random()*.4);
  for(let k=0;k<2;k++){const a=k*3.1+Math.random(),zi=S.addZombie(fx+Math.cos(a)*.9,fz+Math.sin(a)*.9,Math.floor(Math.random()*K_ZT.length),ST.Z_EAT,0,0);if(zi>=0){S.zc[zi]=ci;S.zf[zi]=a+Math.PI}}
  kEvFranOn=true}
let kEvFranOn=false;
// v66: prussianos do batalhão Lützow presos numa casa à beira do caminho, cercados por um bando. Atiram das janelas (cada um
// guarda a sua, por dentro da parede); quando a companhia chega, o bando aperta e, a cada tanto, alguém lá dentro cai. Quando
// o bando deles quase todo caiu e a companhia está a menos de 30 m, saem pela porta e juntam-se a ela
const K_PRUS=[27,28,29,27,31,28],K_FRS=[22,23,24,25,22];
// v72: dezenove prussianos defendem uma casa grande: oito nas janelas lá dentro (de frente para fora) e onze em meia-lua
// diante da porta, em duas fileiras, de frente para o bando. O bando espera em volta até a companhia chegar perto; aí ataca, e
// chegam mais três ondas pelo lado de lá. Quem está dentro só cai se muitos infectados encostarem na casa; os de fora, na luta
function kEvPrus(S,x,z,e){let best=-1,bs=1e9;for(let k=0;k<S.H.length;k++){const h=S.H[k],c=kMap.casas[k];if(!h.d.length||h.hx*h.hz<6||(c&&c.zumbis))continue;const d=Math.hypot(h.x-x,h.z-z);if(d<10||d>60||Math.abs(h.x)>S.HALF-22||Math.abs(h.z)>S.HALF-22)continue;const sc=Math.abs(d-26)-h.hx*h.hz*.3;if(sc<bs){bs=sc;best=k}}
  if(best<0)return false;const h=S.H[best],ST=CampSim.ST,P=[],dr=h.d[0];
  const W=function(lx,lz){return [h.x+lx*h.c+lz*h.s,h.z-lx*h.s+lz*h.c]};
  // os postos de dentro: ao longo das quatro paredes, meio metro para dentro, e oito deles bem espalhados
  const slots=[];for(let w=0;w<4;w++){const ax=w<2,sg=w%2?-1:1,len=Math.max(.2,(ax?h.hz:h.hx)-h.E-.7),n=Math.max(1,Math.floor(2*len/1.3)+1);
    for(let i=0;i<n;i++){const u=n>1?-len+2*len*i/(n-1):0,lx=ax?sg*(h.hx-h.E-.55):u,lz=ax?u:sg*(h.hz-h.E-.55),q=W(lx,lz),nx=ax?sg*h.c:sg*h.s,nz=ax?-sg*h.s:sg*h.c;slots.push([q[0],q[1],Math.atan2(nx,nz)])}}
  const NI=Math.min(8,slots.length),dentro=[];for(let i=0;i<NI;i++)dentro.push(slots[Math.floor(i*slots.length/NI)]);
  // os de fora: meia-lua diante da porta (6 na fileira de dentro, 5 na de fora), cada um num lugar livre
  const fora=[],fa=Math.atan2(dr.nx,dr.nz);for(const [r,n] of [[3.1,6],[4.4,5]])for(let i=0;i<n;i++){const a=fa+(-1.15+2.3*(i+.5)/n),px=dr.x+Math.sin(a)*r,pz=dr.z+Math.cos(a)*r;
    if(S.houseAt(px,pz)<0&&Math.abs(px)<S.HALF-6&&Math.abs(pz)<S.HALF-6)fora.push([px,pz,a])}
  const posts=dentro.map(function(q){return q.concat([1])}).concat(fora.map(function(q){return q.concat([0])}));while(posts.length<19&&fora.length)posts.push([fora[posts.length%fora.length][0]+(Math.random()-.5)*1.4,fora[posts.length%fora.length][1]+(Math.random()-.5)*1.4,fora[0][2],0]);
  const N=Math.min(19,posts.length);for(let j=0;j<N;j++){const q=posts[j],uf=j===N-1,set=uf?30:K_PRUS[j%K_PRUS.length],o={nac:2,rk:uf?2:0};if(q[3]){o.dentro=1;o.win=q[2]}
    const p=S.addPerson(q[0],q[1],q[2],ST.P_ALI,set,o);if(p>=0){S.pinfo[p]=1;P.push(p);if(uf)e.uf=p}}
  if(!P.length)return false;e.P=P;e.h=best;if(e.uf===undefined)e.uf=P[P.length-1];e.Z=[];e.cx=h.x;e.cz=h.z;e.onda=0;e.ot=0;
  // o bando: parado do lado de lá da casa (do ponto da estrada mais perto dela para fora, longe de onde passam a companhia e as carroças), de frente para ela,
  // até a companhia chegar. Em volta toda, metade dele caía em cima da estrada e acabava com as carroças antes da luta.
  const nb=Math.round(34*kDif().z);let fa0=Math.atan2(h.x-x,h.z-z);
  if(kMap.real&&typeof kWP!=='undefined'&&kWP){const q=kWP.rotaPerto(h.x+kOx,h.z+kOz),R=kWP.rotaEm(q[0]);fa0=Math.atan2(h.x-(R[0]-kOx),h.z-(R[1]-kOz))}
  for(let k=0,t=0;k<nb&&t<nb*4;t++){const a=fa0+(Math.random()-.5)*2.6,r=Math.max(h.hx,h.hz)+9+Math.random()*16,zx=h.x+Math.sin(a)*r,zz=h.z+Math.cos(a)*r;
    if(S.houseAt(zx,zz)>=0||Math.abs(zx)>S.HALF-3||Math.abs(zz)>S.HALF-3)continue;k++;
    const zi=S.addZombie(zx,zz,Math.floor(Math.random()*K_ZT.length),ST.Z_IDLE,.25,0);if(zi>=0){S.zit[zi]=99;S.zf[zi]=Math.atan2(h.x-zx,h.z-zz);e.Z.push(zi)}}
  return true}
// v72: mais uma onda contra a casa dos prussianos, do lado contrário ao da companhia
function kEvPrusOnda(S,e){const ST=CampSim.ST,vivos=e.P.filter(function(p){return S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING});if(!vivos.length)return;
  const ca=Math.atan2(S.ax-e.cx,S.az-e.cz)+Math.PI,n=Math.round((9+Math.floor(Math.random()*4))*kDif().z);
  for(let k=0;k<n;k++){const a=ca+(Math.random()-.5)*1.6,r=34+Math.random()*10,zx=e.cx+Math.sin(a)*r,zz=e.cz+Math.cos(a)*r;if(Math.abs(zx)>S.HALF-3||Math.abs(zz)>S.HALF-3||S.houseAt(zx,zz)>=0)continue;
    const zi=S.addZombie(zx,zz,Math.floor(Math.random()*K_ZT.length),ST.Z_CHASE,.25,0);if(zi>=0){S.ztg[zi]=-100-vivos[k%vivos.length];S.zth[zi]=2+Math.random()*3;e.Z.push(zi)}}}
// v66: o resto de uma companhia francesa, cinco homens em círculo num campo, com um bando parado em volta, à espera. Quando a
// companhia se aproxima, o bando ataca; se ela chega a tempo, os que sobram juntam-se a ela
function kEvResg(S,x,z,nx,nz,e){const c=kEvLugar(S,x+nx*24,z+nz*24,10);if(!c)return;const ST=CampSim.ST,P=[];
  // v78: um ACAMPAMENTO CERCADO: um anel de barricadas (aberto do lado da estrada), a fogueira, caixotes, uma barraca; quatro
  // franceses de pé, de costas para o fogo, e o ferido sentado, encostado numa pedra, no fundo do cercado
  const ea=Math.atan2(-nx,-nz),R0=5.7,NB=11;for(let k=0;k<NB;k++){const a=ea+k/NB*6.283;if(Math.abs(Math.atan2(Math.sin(a-ea),Math.cos(a-ea)))<.45)continue;const bx=c[0]+Math.sin(a)*R0,bz=c[1]+Math.cos(a)*R0;S.addWork(bx,bz,a,0)}
  const ba=ea+Math.PI,fx=c[0]+Math.sin(ba)*2.7,fz=c[1]+Math.cos(ba)*2.7;
  kEvProp(c[0]+Math.sin(ea+.5)*.4,c[1]+Math.cos(ea+.5)*.4,0,function(g){Cenario.fogueira(g,7)});kEvProp(fx,fz,ba,function(g){Cenario.pedra(g,[0,.25,0],.55,3)});
  kEvProp(c[0]+Math.sin(ba+1.2)*2.9,c[1]+Math.cos(ba+1.2)*2.9,ba+.4,function(g){Cenario.caixotes(g,5)});kEvProp(c[0]+Math.sin(ba-1.4)*3.1,c[1]+Math.cos(ba-1.4)*3.1,ba-1.4+Math.PI,function(g){Cenario.barraca(g,4)});
  // v80: oito ou nove franceses: o sargento, seis ou sete fuzileiros de pé em volta da fogueira e o ferido
  const NF=8+(Math.random()<.5?1:0);for(let j=0;j<NF;j++){const fer=j===NF-1,a=ea+j/(NF-1)*6.283+.4,rr=j%2?2.9:2.2,px=fer?c[0]+Math.sin(ba)*1.9:c[0]+Math.sin(a)*rr,pz=fer?c[1]+Math.cos(ba)*1.9:c[1]+Math.cos(a)*rr,set=j===3?26:K_FRS[j%4],q=S.addPerson(px,pz,fer?ea:a,ST.P_ALI,set,{nac:1,rk:j===3?2:0});
    if(q>=0){S.pinfo[q]=1;S.pld[q]=1;P.push(q);if(j===3)e.uf=q;if(fer){S.ps[q]=ST.P_DOWN;S.pt[q]=0;S.pdk[q]=4;e.fer=q}}}
  if(!P.length)return;e.P=P;e.cx=c[0];e.cz=c[1];if(e.uf===undefined)e.uf=P[0];e.Z=[];
  // o bando: 15 a 20 no Veterano, longe (44 a 54 m) e surdo aos tiros até partir
  const nb=Math.max(8,Math.round((15+Math.random()*5.99)*kDif().z));for(let k=0,t=0;k<nb&&t<nb*10;t++){const a=t<nb*2?k/nb*6.283+Math.random()*.3:Math.random()*6.283,r=t<nb*4?44+Math.random()*10:32+Math.random()*30,x=c[0]+Math.cos(a)*r,z=c[1]+Math.sin(a)*r;if(S.houseAt(x,z)>=0||Math.abs(x)>S.HALF-3||Math.abs(z)>S.HALF-3)continue;k++;const zi=S.addZombie(x,z,Math.floor(Math.random()*K_ZT.length),ST.Z_IDLE,.25,0);if(zi>=0){S.zit[zi]=99;S.zsur[zi]=1;S.zf[zi]=a+Math.PI;e.Z.push(zi)}}}
// ================= v79: CAPÍTULO II — HOUGOUMONT (The Last Line) =================
// Chegar ao portão norte com as carroças não acaba mais a campanha: salva o ponto (o checkpoint do capítulo II) e começa a defesa
// da fazenda. Lá estão um pelotão do 95º de Fuzileiros (que entra na companhia, de rifle: mais longe e mais certeiro, sem
// baioneta), o tenente e o corneteiro, e duas peças da Royal Regiment of Artillery com as guarnições, o capitão, dois sargentos e alguns
// homens de mosquete. Quatro ondas saem do bosque ao sul (as últimas também pelo pomar e pelo lado de oeste); passada a última,
// com o campo limpo, Hougoumont resistiu: é a vitória da campanha
let kCap2=null,kCap2Res=null,kHgEsp=null;
// v80: hordas grandes. Na campanha, quatro ondas; em Hougoumont sozinho (o APK da batalha), seis, maiores
const K_ONDAS=[70,110,160,230],K_ONDAS_HG=[90,140,190,230,260,290],K_ONDA_T=[0,45,48,50,52,55],K_ONDA_T_HG=[0,85,90,95,100,105],HG_RY=28*Math.PI/180,HG_C=Math.cos(HG_RY),HG_S=Math.sin(HG_RY),HG_SUL=HG_RY,HG_LESTE=HG_RY+Math.PI/2;
function kOndas(){return K_ONDAS_HG}
// o centro da fazenda (a casa do jardineiro) a partir da meta (fora do portão norte), e um ponto (u, v) no eixo da fazenda
function kCap2V(S){return [S.goal[0]-(4.6*HG_C-78*HG_S),S.goal[1]+4.6*HG_S+78*HG_C]}
const K_HG_U=[[44,54,3.4],[72,106,1.676],[118,1e9,1.8]];
function kHgU(u){let m=u;for(let k=0;k<K_HG_U.length;k++){const z=K_HG_U[k];if(u>z[0])m+=(Math.min(u,z[1])-z[0])*(z[2]-1)}return m}
const K_HG_E=kHgU(110),K_HG_G=kHgU(60);   // o muro de leste do jardim e a brecha da sebe
function kHgM(V,u,v){return [V[0]+u*HG_C-v*HG_S,V[1]-u*HG_S-v*HG_C]}
function kHg(V,u,v){return kHgM(V,kHgU(u),v)}
// v82: Hougoumont em três tempos. (1) A CONVERSA, com o jogo parado e sem um infectado por perto; (2) A PREPARAÇÃO: alguns minutos
// para pôr os pelotões nos postos e erguer barricadas e parapeitos (o botão Começar dispensa o resto do tempo); (3) AS ONDAS.
// A fazenda só tem duas entradas, o portão norte e a brecha da sebe do jardim: cada uma com uma peça e, no jogo de Hougoumont
// sozinho, um pelotão. Os muros seguram os infectados, que dão a volta e entram por elas
const K_PREP_HG=240,K_PREP=200,K_BAR_HP=320,K_F_ART='Temos duas peças e metralha para poucas descargas. Uma guarda o portão norte; a outra, a brecha na sebe do jardim.',
  K_F_TEN3='Os muros aguentam. Eles dão a volta na fazenda e entram por esses dois lugares.',K_F_BAR='A barricada cedeu! Baionetas ali, já!';
function kCap2Posto(S,k,u,v,f,rk){if(k<0||k>=S.nSec)return;const o=S.sel,om=S.man,q=kHg(kCap2.V,u,v);S.sel=k;S.man=-1;S.order(q[0],q[1],f);S.setSecForm(k,'linha');S.setSecRanks(k,rk||2);S.sax[k]=q[0];S.saz[k]=q[1];S.sel=o;S.man=om}
// antes das ondas a fazenda fica vazia: em Hougoumont sozinho saem todos os infectados; na campanha, os que não estão em cima de
// alguém (os que perseguem a companhia ficam: é preciso matá-los antes da conversa)
function kCap2Limpa(S){const ST=CampSim.ST,HG=!!window.FSQ_HG;return S.zLimpa(function(i){if(HG)return true;const z=S.zs[i];return S.zin[i]>0||z===ST.Z_IDLE||z===ST.Z_WALK||z===ST.Z_EAT||z===ST.Z_EATW})}
function kCap2Start(S,res){if(kCap2)return;const ST=CampSim.ST,V=kCap2V(S),onda0=res&&res.onda?Math.max(0,res.onda-1):0,P=function(u,v){return kHg(V,u,v)},HG=!!window.FSQ_HG,NORTE=HG_SUL+Math.PI;
  kCap2={fase:res?2:0,te:0,tl:0,t:res?(onda0?30:150):K_PREP_HG,onda:onda0,lim:0,P:[],G:[],fim:false,V:V,ten:-1,casa:[]};if(res&&kCasaG)kCap2.casa=kCasaG.slice();kCasaG=null;S.barHp=K_BAR_HP;S.fogoLos=1;S.zvolta=1;S.pgr=[.03,.05,.07][CFG.dif]||.05;S.ngrMax=6;kCap2Limpa(S);if(HG||res){kHoraAlvo();kHora=kHoraT}
  {let nv=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DYING&&S.sec8[i]!==10&&!S.sdrv[i])nv++;kCap2.fk=HG?1:res&&res.fk?res.fk:Math.max(.55,Math.min(1,nv/150))}
  // na campanha, a guarnição reparte os cartuchos que tem: cada carroça fica pelo menos com o que teria na batalha sozinha
  if(!HG&&!res&&kWag){let deu=false;const m=Math.round(330*kDif().mun);kWag.forEach(function(w){if(w.alive&&w.ammo<m){w.ammo=m;deu=true}});if(deu)setTimeout(function(){kToast(trL('A guarnição reparte os cartuchos com as carroças','The garrison shares its cartridges with the wagons'))},5000)}
  if(res||HG){kChuva=0;kNuvem=Math.min(kNuvem,.3);S.chuva=0}
  if(HG||res)kCap2Carro();if(HG&&kWag)kWag.forEach(function(w){w.ammo=Math.round(330*kDif().mun)});if(HG)S.food=Math.max(S.food,12);   // em Hougoumont sozinho as carroças trazem pouco: 230 cartuchos cada (v105; eram 150)
  if(!res&&!HG){kSalva(S,'Hougoumont');kToast(trL('Capítulo II · The Last Line — ponto salvo','Chapter II · The Last Line — checkpoint saved'))}
  const tem=function(s8){for(let i=0;i<S.nS;i++)if(S.sec8[i]===s8&&S.ss[i]<ST.S_DYING)return true;return false};
  // o 95º: os fuzileiros, o sargento e o corneteiro numa fileira atrás do muro do sul do jardim (o das seteiras), virados para o
  // bosque; o tenente recebe o capitão e depois volta para os seus homens
  if(!tem(10)){const R95=[37,38,37,38,39,40,37,38,37,38,39,40,37,38,37,38,37,38];R95.forEach(function(set,k){const cs=k>=12,q=cs?P(11.5+(k-12)*1.1,8.6):P(57+k*.75,2.4),i=S.recruit(q[0],q[1],HG_SUL,set,0,set===39?1:0,{sec8:10,rif:1});if(cs&&i>=0){S.sown[i]=1;S.slx[i]=q[0];S.slz[i]=q[1];S.slf[i]=HG_SUL;kCap2.casa.push(i)}});
    let q=P(70.5,1.6);S.recruit(q[0],q[1],HG_SUL,41,0,2,{sec8:10,rif:1});q=P(71.3,1.6);S.recruit(q[0],q[1],HG_SUL,42,0,8,{sec8:10,kind:CampSim.K.TAM,fc:1});q=P(64,4);S.recruit(q[0],q[1],HG_SUL,43,0,7,{sec8:10,kind:CampSim.K.SGT,fc:1})}
  // em Hougoumont sozinho: um pelotão francês e um prussiano (os que se juntaram pelo caminho), cada um com o seu cartão
  if(HG){if(!tem(8)){const F=[22,23,24,25,22,23,24,25,26];F.forEach(function(set,k){const q=P(19+(k%2)*1,42.5+k*.4);S.recruit(q[0],q[1],HG_LESTE,set,1,set===26?2:0)})}
    if(!tem(9)){const Pr=[27,28,29,27,28,29,27,31];Pr.forEach(function(set,k){const q=P(23+(k%2)*1,18.5+k*.4);S.recruit(q[0],q[1],HG_LESTE,set,2,set===31?2:0)})}}
  // v85: são soldados caídos (desde a v109, todos do 95º), não figurantes: o cirurgião trata-os (sozinho, ou mandado) e eles
  // voltam à fileira do seu pelotão. Não sangram até lá (st muito negativo) e ninguém precisa arrastá-los (já estão a salvo)
  if(!res){const ev0=S.events.length;[[37,0],[38,0],[37,0],[38,0],[37,0],[38,0],[37,0],[38,0]].forEach(function(d,k){const q=P(-2.7+(k%2)*2.3,39.5+(k>>1)*2.3),i=S.recruit(q[0],q[1],HG_LESTE,d[0],d[1],0,d[1]?undefined:{sec8:10,rif:1});if(i<0)return;S.wound(i);if(S.ss[i]===ST.S_DOWN){S.st[i]=-3000;S.sdk[i]=1;S.ssafe[i]=1;S.sf[i]=HG_LESTE}});S.events.length=ev0}
  for(let i=0;i<S.nS;i++)if(S.sec8[i]===10&&S.kind[i]===CampSim.K.FUZ)S.srif[i]=1;S.sepNac=HG?1:0;if(HG&&kDiv<2)kDiv=2;S.setDiv(kDiv);S.farR=260;
  // os postos. Em Hougoumont sozinho a companhia já começa formada: o primeiro pelotão no pátio da quinta, de frente para o portão
  // norte; o segundo no jardim, de frente para a brecha da sebe (um terceiro fica de reserva no pátio); os franceses no portão
  // entre os estábulos e os prussianos na porta do jardim; o capitão, as bandeiras, o tambor, o cirurgião e os pioneiros no meio do pátio
  if(HG){S.setForm('linha');const q=P(10.5,50);S.ax=S.gx=q[0];S.az=S.gz=q[1];S.gf=NORTE;
    kCap2Posto(S,0,6.5,54.5,NORTE,2);kCap2Posto(S,1,56,52.5,NORTE,2);if(kDiv>2)kCap2Posto(S,2,10.5,41.5,NORTE,2);kCap2Posto(S,S.fraSec,19.5,44.25,HG_LESTE,2);kCap2Posto(S,S.pruSec,23.5,20,HG_LESTE,2)}
  kCap2Posto(S,S.rifSec,64,2.4,HG_SUL,1);kCap2.casa.forEach(function(i){S.sown[i]=1});S.reslot();
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.shs[i]>=0||S.sown[i]||(!HG&&S.sec8[i]!==10))continue;S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}
  if(S.rifSec>=0&&S.seteiraOcupa){const q=P(64,-1),o=S.sel,om=S.man;S.sel=S.rifSec;S.man=-1;const n=S.seteiraOcupa(q[0],q[1],function(i){return kCap2.casa.indexOf(i)<0});S.sel=o;S.man=om;
    if(n)for(let i=0;i<S.nS;i++)if(S.sspt[i]>=0&&S.sown[i]&&S.sec[i]===S.rifSec){S.sx[i]=S.slx[i];S.sz[i]=S.slz[i];S.sf[i]=S.slf[i]}}
  // o tenente do 95º vai ao encontro do capitão (no pátio; na campanha, no portão norte, por onde a companhia chega)
  if(!res)for(let i=0;i<S.nS;i++)if(S.sec8[i]===10&&S.sset[i]===43&&S.ss[i]<ST.S_DOWN){const q=HG?P(8.2,47.4):P(3,67.4),c=S.cap>=0?[S.sx[S.cap],S.sz[S.cap]]:P(10.5,46.5),f=Math.atan2(c[0]-q[0],c[1]-q[1]);
    S.sown[i]=1;S.sx[i]=S.slx[i]=q[0];S.sz[i]=S.slz[i]=q[1];S.sf[i]=S.slf[i]=f;kCap2.ten=i;break}
  // a Royal Regiment of Artillery: uma peça no pátio da quinta, apontada para o portão norte; a outra no jardim, apontada para a
  // brecha da sebe; cada uma atrás de um parapeito. Guarnições de quatro, um sargento e dois artilheiros de mosquete por peça
  // v104: de flanco, a uns 20 m da entrada, apontadas para o lado de dentro dela (u, v da peça; u, v do ponto de mira; meio leque)
  const GP=[[18.5,55.5,0,.5,4.6,65.5],[74.4,55,0,.5,60,66]].map(function(g){const a=P(g[0],g[1]),b=P(g[4],g[5]);g[2]=Math.atan2(b[0]-a[0],b[1]-a[1]);return g});
  GP.forEach(function(g0,gi){const q=P(g0[0],g0[1]);kEvProp(q[0],q[1],g0[2],function(g){Cenario.canhao(g,{})});{const wx=q[0]+Math.sin(g0[2])*2.3,wz=q[1]+Math.cos(g0[2])*2.3;if(!S.works.some(function(w){return Math.abs(w[0]-wx)<.5&&Math.abs(w[1]-wz)<.5}))S.addWork(wx,wz,g0[2],1)}
    const crew=[];for(let k=0;k<4;k++){const sd=k%2?1:-1,bk=k<2?1.4:2.8,x=q[0]+Math.cos(g0[2])*sd*1.3-Math.sin(g0[2])*bk,z=q[1]-Math.sin(g0[2])*sd*1.3-Math.cos(g0[2])*bk;const p=S.addPerson(x,z,g0[2],ST.P_ALI,[44,45,46,47][k],{nac:0,rk:k===2?1:0});if(p>=0){S.pinfo[p]=0;S.pld[p]=1;crew.push(p);kCap2.P.push(p)}}
    const gi2=S.addGun(q[0],q[1],g0[2],crew);S.guns[gi2].arc=g0[3];S.guns[gi2].mun=10;kCap2.G.push(gi2)});
  {const cq=S.cap>=0?[S.sx[S.cap],S.sz[S.cap]]:P(10.5,46.5),ga=HG?P(12.9,47.6):P(7.8,64);
    [[50,ga,2,Math.atan2(cq[0]-ga[0],cq[1]-ga[1])],[48,P(-.6,61.6),2,NORTE],[49,P(63.3,56.2),2,NORTE]].forEach(function(r){const q=r[1],p=S.addPerson(q[0],q[1],r[3],ST.P_ALI,r[0],{nac:0,rk:r[2]});if(p>=0){S.pinfo[p]=1;kCap2.P.push(p)}})}
  [[1.5,61.2],[8.3,61.6],[56.6,55.4],[63.7,54.2]].forEach(function(r,k){const q=P(r[0],r[1]),p=S.addPerson(q[0],q[1],NORTE,ST.P_ALI,k%2?45:44,{nac:0});if(p>=0){S.pinfo[p]=0;S.pld[p]=1;kCap2.P.push(p)}});
  // os feridos que ficaram em Hougoumont: deitados na palha, encostados no celeiro grande (a razão de ninguém ir embora)
  if(HG){const q=P(10.5,47);kTx=q[0];kTz=q[1]}
  if(res)kCap2Prep(S);kUi()}
// a conversa da chegada: para o jogo, e a câmera vai a quem fala e ao que ele mostra (o portão norte, a brecha da sebe)
function kCap2Carro(){if(kWag)kWag.forEach(function(w,i){if(w.alive&&!w.park){w.park=i<1?[1.5,33.4]:[24.5,37+(i-1)*2.5];w.v=0}})}   // em fila, ao longo da parede norte do castelo
function kCap2Fala(S){kCap2Carro();const C=kCap2,HG=!!window.FSQ_HG,n0=kDlgQ.length,em=function(u,v){return function(){return kCap2?kHg(kCap2.V,u,v):null}},
    cap=function(){return S.cap>=0?[S.sx[S.cap],S.sz[S.cap]]:kHg(kCap2.V,10.5,46.5)},pt=function(){return kCap2&&kCap2.ten>=0?[S.sx[kCap2.ten],S.sz[kCap2.ten]]:cap()},
    ten={n:trL('Tenente Edward Hale, 95º Rifles','Lieutenant Edward Hale, 95th Rifles'),s:43},art={n:trL('Capitão Robert Gray, Royal Regiment of Artillery','Captain Robert Gray, Royal Regiment of Artillery'),s:50};
  kConversa(HG?[[null,'Tenente! Onde estão todos os outros?',cap],[ten,'O duque levou o exército para Bruxelas. Ficamos de retaguarda, para cobrir a estrada.',pt],[ten,'Quando veio a ordem de recuar, o celeiro estava cheio de feridos. Ninguém aqui quis deixá-los.',em(-2.8,43)],
      [art,K_F_ART,em(4.75,64)],[ten,K_F_TEN3,em(60,62)],[null,'Então ficamos também. Pioneiros: barricadas no portão e na brecha, enquanto há tempo.',cap]]
    :[[null,'Tenente! Onde estão todos os outros?',cap],[ten,'O duque levou o exército para Bruxelas. Ficamos de retaguarda, para cobrir a estrada.',pt],[ten,'Seguramos esta fazenda desde ontem. À noite eles vêm do bosque, ao sul.',pt],
      [art,K_F_ART,em(4.75,64)],[ten,K_F_TEN3,em(60,62)],[null,'Carroças no pátio do castelo. Pioneiros: barricadas no portão e na brecha, enquanto há tempo.',cap]],true);
  for(let k=n0;k<kDlgQ.length;k++)kDlgQ[k].c2=1}
// a preparação: seis fuzileiros do 95º sobem às janelas da casa do jardineiro (por cima do portão sul), o tenente volta para os
// seus homens, e o painel das obras aparece
// os seis fuzileiros ao pé da casa do jardineiro sobem às janelas dela (na campanha a casa só existe depois de a janela do mundo
// se centrar na fazenda, e a troca de janela desfaz a guarnição: nos primeiros vinte segundos da preparação, repõe quem saiu)
function kCap2Casa(S){const C=kCap2,ST=CampSim.ST,q=kHg(C.V,13,3.15),hi=S.houseAt(q[0],q[1]),om=S.man;if(hi<0||!S.H[hi].posts.length)return;C.casa.forEach(function(i){if(S.ss[i]<ST.S_DOWN&&S.shs[i]<0&&!S.sdrv[i]){S.man=i;S.garrison(hi)}});S.man=om}
function kCap2Prep(S){const C=kCap2,ST=CampSim.ST;
  C.casaP=20;kCap2Casa(S);
  if(C.ten>=0&&S.ss[C.ten]<ST.S_DOWN&&S.sown[C.ten]&&S.shs[C.ten]<0)S.release(C.ten);
  kObjetivo(trL('Preparem a defesa: barricadas no portão norte e na brecha da sebe; o portão sul está fechado e escorado','Prepare the defence: barricade the north gate and the gap in the hedge; the south gate is shut and propped'));kUi()}
// uma onda: do bosque ao sul (sempre), pelo pomar grande a leste e pela vereda de oeste (a partir da terceira), e, nas últimas, pelo
// norte também (o caminho fundo): os infectados que contornam a fazenda chegam ao portão norte, como os franceses em 1815
// v105: OS PONTOS DE ASSALTO, por lado: [de, até, linha, normal para fora (u, v), fundo do ponto de dentro, distância da reunião],
// em coordenadas cruas da fazenda: o muro do pátio do sul e a sebe do jardim (o ponto de dentro passa também o muro de trás), o muro
// de leste do jardim, o muro entre as estrebarias e o celeiro, o muro do pátio norte e a sebe norte do jardim. A reunião fica fora do
// alcance dos fuzis (34 m), menos a da sebe norte (entre ela e a sebe do caminho fundo). Em
// cada onda, dois pontos no sul (o pátio e a sebe), um a leste, um a oeste e um ao norte (o muro ou a sebe)
const K_HG_PA={s:[[10,31,-11.6,0,-1,2.2,40],[40,148,-3.5,0,-1,4.7,40]],l:[[3,63,157,1,0,2.2,36]],o:[[29.5,35.5,-17,-1,0,2.2,34]],n:[[-4,1,69.6,0,1,2.2,30],[34,150,68,0,1,2.2,6.5]]};
function kHgAssaltos(S,k){const V=kCap2.V,R={},Q={s:[0,1],l:[0],o:[0],n:[Math.random()<.5?0:1]},H=S.HALF-6;kCap2.pa=kCap2.pa||[];
  for(const lado in Q){R[lado]=[];const usados=[];Q[lado].forEach(function(t){const T=K_HG_PA[lado][t];for(let tent=0;tent<8;tent++){const a=T[0]+Math.random()*(T[1]-T[0]);if(usados.some(function(b){return b[0]===t&&Math.abs(b[1]-a)<12}))continue;
      const nu=T[3],nv=T[4],fu=nu?T[2]+nu*2:a,fv=nu?a:T[2]+nv*2,du=nu?T[2]-nu*T[5]:a,dv=nu?a:T[2]-nv*T[5],f=kHgM(V,fu,fv),d=kHgM(V,du,dv),q=S.assalto?S.assalto(f[0],f[1],d[0],d[1]):null;
      if(!q)continue;usados.push([t,a]);const ex=q[0]-q[2],ez=q[1]-q[3],e=Math.hypot(ex,ez)||1;let r=null;
      for(let dd=T[6];dd>=4&&!r;dd*=.75){const rx=q[0]+ex/e*dd,rz=q[1]+ez/e*dd;if(Math.abs(rx)<H&&Math.abs(rz)<H&&S.houseAt(rx,rz)<0)r=[rx,rz]}
      const g={q:q,r:r||[q[0],q[1]],m:[],t0:S.time,sol:0};R[lado].push(g);kCap2.pa.push(g);break}})}
  return R}
// a cada meio segundo: o grupo que se reuniu (metade dos vivos a 10 m da reunião, depois de 10 s) ou que esperou 45 s avança de uma vez
function kHgAssaltoStep(S){const C=kCap2,ST=CampSim.ST;if(!C.pa||!C.pa.length)return;
  C.pa=C.pa.filter(function(g){g.m=g.m.filter(function(i){return S.zs[i]<ST.Z_DYING&&S.zass[i]===2&&Math.hypot(S.zix[i]-g.r[0],S.ziz[i]-g.r[1])<10});const vivos=g.m.length;if(!vivos)return false;let perto=0;
    for(const i of g.m){const dx=S.zx[i]-g.r[0],dz=S.zz[i]-g.r[1];if(dx*dx+dz*dz<100)perto++}const t=S.time-g.t0;if(!((t>10&&perto>=Math.max(4,vivos*.5))||t>45))return true;
    for(const i of g.m){S.zix[i]=g.q[0]+(Math.random()-.5)*2.4;S.ziz[i]=g.q[1]+(Math.random()-.5)*2.4;S.zit[i]=90;S.zsp[i]=Math.max(S.zsp[i],1.7)}return false})}
// v107: para onde vai quem não é escalador: o homem de pé mais perto em linha reta (o caminho até ele, a simulação acha)
function kHgAlvo(S,x,z){const ST=CampSim.ST;let b=-1,bd=1e12;for(let j=0;j<S.nS;j++){if(S.ss[j]>=ST.S_DOWN||S.ss[j]===ST.S_PIN)continue;const ex=S.sx[j]-x,ez=S.sz[j]-z,e2=(ex*ex+ez*ez)*(.6+Math.random()*.8);if(e2<bd){bd=e2;b=j}}return b<0?null:[S.sx[b],S.sz[b]]}
function kCap2Onda(S,k){const ST=CampSim.ST,V=kCap2.V,O=kOndas(),n=Math.round(O[k]*kDif().z*(kCap2.fk||1)),H=S.HALF-4,E=K_HG_E,PA=kHgAssaltos(S,k);let feitos=0;
  for(let q=0;q<n*3&&feitos<n;q++){const r=Math.random();let u,v;const lado=k<2?'s':r<.55?'s':r<.75?'l':r<.92||k<O.length-2?'o':'n';
    if(lado==='s'){u=-50+Math.random()*(E+60);v=-30-Math.random()*38}else if(lado==='l'){u=E+11+Math.random()*28;v=-6+Math.random()*74}else if(lado==='o'){u=-40-Math.random()*28;v=-30+Math.random()*80}else{u=-34+Math.random()*50;v=86+Math.random()*24}
    let w=kHgM(V,u,v);w=[Math.max(-H,Math.min(H,w[0])),Math.max(-H,Math.min(H,w[1]))];if(S.houseAt(w[0],w[1])>=0)continue;const zi=S.addZombie(w[0],w[1],Math.floor(Math.random()*K_ZT.length),ST.Z_WALK,.25+k*.06,Math.random()<Math.min(.5,(.06+.06*k)*kDif().v));if(zi<0)continue;
    // v80: a onda não fica parada no bosque: anda até a fazenda (cada um para um ponto do lado de onde veio: a frente do muro do
    // jardim e dos prédios do sul, o muro de leste, a vereda de oeste, o portão norte); lá, quem vê um homem a menos de 24 m ataca
    const cl=function(a,lo,hi){return Math.max(lo,Math.min(hi,a))},j=(Math.random()-.5)*30,A=lado==='s'?(function(a){return [a,a>4&&a<36?-14.5-Math.random()*3:-6-Math.random()*4]})(cl(u+j,-16,E-2)):lado==='l'?[E+4+Math.random()*4,cl(v+j,0,66)]:lado==='o'?[-24-Math.random()*4,cl(v+j,4,66)]:[1+Math.random()*8,74+Math.random()*5],at=kHgM(V,A[0],A[1]);
    let at2=at;if(S.zass){S.zsp[zi]=Math.max(S.zsp[zi],1.15+Math.random()*.4);S.zass[zi]=Math.random()<Math.min(.5,.3+.04*k)?1:0;const L=S.zass[zi]&&Math.random()<.8?PA[lado]:null;if(L&&L.length){const g=L[(Math.random()*L.length)|0];S.zass[zi]=2;S.zax[zi]=g.q[2];S.zaz[zi]=g.q[3];S.zsp[zi]=Math.max(S.zsp[zi],1.3);g.m.push(zi);at2=[g.r[0]+(Math.random()-.5)*8,g.r[1]+(Math.random()-.5)*8]}}if(S.zass&&!S.zass[zi]){const hq=kHgAlvo(S,w[0],w[1]);if(hq)at2=hq}S.zix[zi]=at2[0];S.ziz[zi]=at2[1];S.zit[zi]=80+Math.random()*40;S.ztg[zi]=-1;S.zth[zi]=1+Math.random()*2;S.zsur[zi]=1;S.zf[zi]=Math.atan2(at[0]-w[0],at[1]-w[1]);feitos++}
  const L=['Lá vêm eles, do bosque. Esperem que cheguem perto!','Mais do bosque! Estão dando a volta. Olho no portão norte e na brecha!','Pelo pomar e por oeste também! Fuzileiros, cubram o jardim!','Esta é a última. Aguentem, rapazes. Aguentem!'];
  kDiz([k===O.length-1?L[3]:L[Math.min(2,k)]]);kObjetivo(trL('Defender Hougoumont — onda ','Hold Hougoumont — wave ')+(k+1)+trL(' de ',' of ')+O.length);try{SND.seq([[0,'caixa1',.9],[.25,'caixa1',.7],[.5,'caixa2',1]])}catch(er){}}
// v82: A HORDA DÁ A VOLTA. Os muros não deixam entrar: quem chega ao muro fica um tempo ali (os de dentro atiram pelas seteiras) e
// depois contorna a fazenda por um anel de pontos até a entrada mais perto, o portão norte ou a brecha da sebe do jardim; passa
// por ela (ou empurra a barricada que a fecha) e, lá dentro, vai atrás de quem vê. Quem persegue um homem do outro lado de um muro
// desiste aos poucos e volta ao anel. De dois em dois segundos
const K_ANEL=[[2,-15.5],[20,-15.5],[38,-13],[50,-9],[80,-9],[110,-9],[140,-9],[K_HG_E+4,-5],[K_HG_E+4.5,34],[K_HG_E+3.5,72.5],[142,72.5],[112,72.5],[K_HG_G,72],[60,72.5],[33,73.6],[14,74.5],[4.6,75],[-21,75],[-22,35],[-21,-7]],K_ANEL_NX=[19,0,1,2,3,6,7,8,9,10,11,12,-1,12,13,16,-2,16,17,18],K_ANEL_IN=[[K_HG_G,65.4],[4.6,66]];
// dentro dos muros: o jardim, o pátio da quinta, o pátio do castelo e a passagem a oeste dele (os recantos de fora, encostados nos
// celeiros e no muro, contam como fora)
function kHgFora(u,v){return !((u>28&&u<K_HG_E+.3&&v>-1.3&&v<68.5)||(u>-16.6&&u<=28.9&&v>.5&&v<69.2&&!(u>.6&&u<7.5&&v<2.9))||(u>7.4&&u<34.2&&v>-11.8&&v<=0))}
function kCap2Avanca(S){const ST=CampSim.ST,V=kCap2.V;for(let i=0;i<S.nZ;i++){const z=S.zs[i];if((z!==ST.Z_IDLE&&z!==ST.Z_WALK&&z!==ST.Z_CHASE)||S.zin[i])continue;
    const dx=S.zx[i]-V[0],dz=S.zz[i]-V[1],u=dx*HG_C-dz*HG_S,v=-dx*HG_S-dz*HG_C,fora=kHgFora(u,v);
    if(z===ST.Z_CHASE){const j=S.ztg[i];if(!fora||j===-1||S.navOn||Math.random()>.25)continue;const W=j<=-100?null:j<=-10?S.W[-10-j]:null,tx=j>=0?S.sx[j]:W?W.x:S.px[-100-j],tz=j>=0?S.sz[j]:W?W.z:S.pz[-100-j];if(!S.muroEntre(S.zx[i],S.zz[i],tx,tz))continue}
    else if(!fora){// lá dentro: parado, de vez em quando sente os homens e vai para o lado deles (a até 90 m)
      if(z===ST.Z_IDLE){S.zsur[i]=0;if(Math.random()<.35){let b=-1,bd=8100;for(let j=0;j<S.nS;j++){if(S.ss[j]>=ST.S_DYING||S.sup[j]>=1)continue;const ex=S.sx[j]-S.zx[i],ez=S.sz[j]-S.zz[i],e2=ex*ex+ez*ez;if(e2<bd){bd=e2;b=j}}
        if(b>=0){S.zs[i]=ST.Z_WALK;S.zix[i]=S.sx[b]+(Math.random()-.5)*6;S.ziz[i]=S.sz[b]+(Math.random()-.5)*6;S.zit[i]=12;S.zc[i]=-1;if(S.navOn)S.zsur[i]=1}}}continue}
    else if(z===ST.Z_WALK){if(S.zsur[i]&&S.zit[i]>2)continue}
    else if(Math.random()>.5)continue;
    if(S.zvolta){if(S.zass[i]===2)continue;const hq=kHgAlvo(S,S.zx[i],S.zz[i]);if(hq){S.zs[i]=ST.Z_WALK;S.zix[i]=hq[0];S.ziz[i]=hq[1];S.zit[i]=60;S.zsur[i]=1;S.zc[i]=-1;S.ztg[i]=-1;S.zth[i]=1+Math.random()*2}continue}
    // o ponto do anel mais perto; longe dele, vai até ele; junto dele, segue para o próximo (ou entra)
    let k=0,bd=1e9;for(let q=0;q<K_ANEL.length;q++){const e=(K_ANEL[q][0]-u)*(K_ANEL[q][0]-u)+(K_ANEL[q][1]-v)*(K_ANEL[q][1]-v);if(e<bd){bd=e;k=q}}
    let A=K_ANEL[k],j=3;if(bd<64){const nx=K_ANEL_NX[k];if(nx<0){A=K_ANEL_IN[-nx-1];j=1.2}else{A=K_ANEL[nx];j=K_ANEL_NX[nx]<0?1.6:3}}else if(K_ANEL_NX[k]<0)j=1.6;
    const q=kHgM(V,A[0]+(Math.random()-.5)*2*j,A[1]+(Math.random()-.5)*2*j);S.zs[i]=ST.Z_WALK;S.zix[i]=q[0];S.ziz[i]=q[1];S.zit[i]=90;S.zsur[i]=1;S.zc[i]=-1;S.ztg[i]=-1;S.zth[i]=6+Math.random()*4}}
function kCap2Step(dt,S){if(!kCap2||kCap2.fim||S.over)return;const C=kCap2,ST=CampSim.ST,O=kOndas();C.V=kCap2V(S);
  if(C.fase<3){C.tl-=dt;if(C.tl<=0){C.tl=1;kCap2Limpa(S);if(C.casaP>0&&C.fase===2){C.casaP--;kCap2Casa(S)}}}
  if(C.fase===0){C.te+=dt;let n=0;if(!window.FSQ_HG)for(let i=0;i<S.nZ;i++){const z=S.zs[i];if(z>=ST.Z_CHASE&&z<ST.Z_DYING)n++}if((n&&C.te<30)||(window.FSQ_HG&&C.te<5.5))return;kCap2Fala(S);C.fase=1;return}
  if(C.fase===1){if((kDlgC&&kDlgC.c2)||kDlgQ.some(function(q){return q.c2}))return;C.fase=2;kCap2Prep(S);return}
  if(C.fase===2){C.t-=dt;if(C.t>0)return;C.fase=3;C.t=0;kFort=null;kUi()}else C.t-=dt;
  C.ta=(C.ta||0)-dt;if(C.ta<=0){C.ta=2;kCap2Avanca(S)}C.tq=(C.tq||0)-dt;if(C.tq<=0){C.tq=.5;kHgAssaltoStep(S)}
  if(C.onda<O.length){if(C.t<=0){kCap2Onda(S,C.onda);C.onda++;C.t=C.onda<O.length?K_ONDA_T_HG[C.onda]:25}}
  else if(C.t<=0){let n=0,den=0;C.tf=(C.tf||0)+2;for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st>=ST.Z_DYING||S.zin[i])continue;const dx=S.zx[i]-C.V[0],dz=S.zz[i]-C.V[1];if(!kHgFora(dx*HG_C-dz*HG_S,-dx*HG_S-dz*HG_C))den++;if(st===ST.Z_IDLE||st===ST.Z_EAT||st===ST.Z_EATW)continue;if(dx*dx+dz*dz<170*170)n++}
    // v82: passada a última onda, vence quem aguenta: o campo limpo, ou quase, ou quatro minutos de pé; e a fazenda sem infectados
    // dentro dos muros (os que ficaram a devorar os mortos têm de ser tirados de lá)
    if(den>2&&C.tf>40&&!C.limpa){C.limpa=1;kObjetivo(trL('Limpem a fazenda: ainda há infectados dentro dos muros','Clear the farm: there are still infected inside the walls'))}
    if((den<=2&&(n<=3||(C.tf>90&&n<=14)||C.tf>240))||C.tf>480){C.fim=true;const ten={n:trL('Tenente Edward Hale, 95º Rifles','Lieutenant Edward Hale, 95th Rifles'),s:43};kConversa([[ten,'O bosque está quieto.'],[null,'Hougoumont ainda é nossa.']],false);setTimeout(function(){if(kS===S&&!S.over){S.won=true;S.over=true}},6000)}else C.t=2}}
// v78: uma peça de cenário posta por um acontecimento (fica no grupo das obras: anda junto quando a janela do mundo anda)
function kEvProp(x,z,f,fn){try{const g=Cenario.Geo();g.at(x,kHgt(x,z),z,f,function(){fn(g)});const o=g.out();cenMesh(kWorks,o.P,o.C,CEN_MAT,false)}catch(er){kPoseErr.push('peça: '+er.message)}}
// v78: a CASA SITIADA. Uma casa perto do caminho com gente trancada dentro e infectados batendo na porta. Com a companhia a 60 m,
// a porta começa a ceder; tirados os infectados da porta (e com a companhia perto), a porta abre e os civis saem um a um
function kEvCasa(S,e){const ST=CampSim.ST;let best=-1,bs=1e9;for(let a=60;a<=170;a+=10){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+a)),qx=q[0]-kOx,qz=q[1]-kOz;
    for(let k=0;k<S.H.length;k++){const h=S.H[k];if(!h.d.length||h.looted||h.open)continue;const d=Math.hypot(h.x-qx,h.z-qz);if(d<8||d>55)continue;if(kEvs.some(function(o){return o!==e&&o.h===k}))continue;const sc=Math.abs(d-22)+Math.random()*6;if(sc<bs){bs=sc;best=k}}}
  if(best<0)return false;const h=S.H[best];let di=0,dd=1e9;const R=kWP.rotaPerto(h.x+kOx,h.z+kOz),RP=kWP.rotaEm(R[0]);for(let k=0;k<h.d.length;k++){const q=h.d[k],v=Math.hypot(q.x-(RP[0]-kOx),q.z-(RP[1]-kOz));if(v<dd){dd=v;di=k}}
  const d=h.d[di];e.h=best;e.di=di;e.cx=h.x;e.cz=h.z;e.n=2+Math.floor(Math.random()*3);e.Z=[];e.fase=0;d.hp=999;
  const nz=Math.round((4+Math.floor(Math.random()*4))*kDif().z);for(let k=0;k<nz;k++){const u=(k-(nz-1)/2)*.75,px=d.x+d.nx*(.9+(k%2)*.7)+d.nz*u,pz=d.z+d.nz*(.9+(k%2)*.7)-d.nx*u;const zi=S.addZombie(px,pz,Math.floor(Math.random()*K_ZT.length),ST.Z_ATK,.3,0);
    if(zi>=0){S.ztg[zi]=-1000;S.zdr[zi]=best*32+di+1;S.zt[zi]=Math.random();S.zf[zi]=Math.atan2(d.x-px,d.z-pz);e.Z.push(zi)}}
  return true}
function kEvCasaVer(S,e){const ST=CampSim.ST,h=S.H[e.h];if(!h){e.fim=true;return}const d=h.d[e.di];const cd=Math.hypot(S.ax-d.x,S.az-d.z);
  let porta=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING||S.zin[i])continue;if(Math.hypot(S.zx[i]-d.x,S.zz[i]-d.z)<6.5)porta++}
  if(e.fase===0&&cd<95){e.fase=1;kDiz(['Au secours! Ils sont à la porte! (Socorro! Estão na porta!)'],false,{n:trL('Uma voz dentro da casa','A voice inside the house'),s:K_CIVS[0]},[d.x,d.z],true);kDiz(['Tem gente presa naquela casa. Tirem os infectados da porta antes que ela ceda!'],false,null,[d.x,d.z])}
  if(e.fase===1&&cd<48){e.fase=2;d.hp=Math.min(d.hp,Math.round(190/Math.max(.6,kDif().z)))}
  // a porta cedeu com infectados na frente: entram, e lá dentro ninguém se salva
  if(e.fase<3&&d.open&&porta>0){e.fase=9;e.fim=true;kDiz(['Chegamos tarde.']);try{SND.play('grito',.7)}catch(er){}return}
  if(e.fase>=1&&e.fase<3&&porta===0&&cd<38){e.lt=(e.lt||0)+.3;if(e.lt>1.2){e.fase=3;e.k=0;e.tk=0;kPortaAbre(S,e.h,e.di)}}else if(e.fase<3)e.lt=0;
  if(e.fase===3){e.tk-=.3;if(e.tk<=0&&e.k<e.n){const p=kCasaSai(S,e,e.k);e.k++;e.tk=.9;if(p>=0&&e.k===1){const L=K_SOBREV[(e.h+kSobN)%K_SOBREV.length],NM=K_SET_F.has(S.pset[p])?K_NOMES_F:K_NOMES_M,SN=['Peeters','Janssens','Maes','Jacobs','Mertens','Willems','Claes','Goossens'],
        who={n:NM[(p+e.h)%NM.length]+' '+SN[(p*3+e.h)%SN.length]+trL(', de ',', of ')+(kNext||'Braine-l’Alleud'),s:S.pset[p]};kConversa([[who,L[0][0]],[null,L[1][0]]],false,function(){return [S.px[p],S.pz[p]]})}}if(e.k>=e.n)e.fim=true}}
// v78: abre a porta di da casa hi (na simulação e na página), sem precisar de um soldado
function kPortaAbre(S,hi,di){const h=S.H[hi];if(!h)return;const d=h.d[di];if(!d||d.open)return;d.open=1;h.open=1;kDoors.forEach(function(q){if(q.h===hi&&q.d===di)q.at=q.a1});try{SND.door(0)}catch(er){}}
// os civis saem pela porta, um de cada vez (nascem na soleira e a simulação os empurra para fora)
function kCasaSai(S,e,k){const h=S.H[e.h];if(!h)return -1;const d=h.d[e.di],ST=CampSim.ST,set=K_CIVS[(k*3+e.h)%K_CIVS.length];const p=S.addPerson(d.x-d.nx*.25,d.z-d.nz*.25,Math.atan2(d.nx,d.nz),ST.P_CIV,set,{tx:S.ax,tz:S.az});if(p>=0){kSobP.add(p);e.civ=e.civ||[];e.civ.push(p)}return p}
// a janela do mundo andou: os acontecimentos recuam junto (os pontos guardados e a casa dos prussianos, achada de novo pelo centro)
function kEvShift(S,dx,dz){kEvs.forEach(function(e){['x','mx','cx'].forEach(function(k){if(e[k]!==undefined)e[k]-=dx});['z','mz','cz'].forEach(function(k){if(e[k]!==undefined)e[k]-=dz});
  if(e.h!==undefined&&e.h>=0){let b=-1;for(let k=0;k<S.H.length;k++)if(Math.hypot(S.H[k].x-e.cx,S.H[k].z-e.cz)<1.5){b=k;break}e.h=b}})}
// quantos do bando do acontecimento ainda estão de pé a menos de r metros dele (os outros infectados do mapa, atraídos pelos
// tiros, não contam: chegam sem parar e o acontecimento nunca acabaria)
function kEvBando(S,e,r){const ST=CampSim.ST;let n=0;(e.Z||[]).forEach(function(zi){if(S.zs[zi]<ST.Z_DYING&&Math.hypot(S.zx[zi]-e.cx,S.zz[zi]-e.cz)<r)n++});return n}
// quem é quem: o nome de um aliado (para a caixa de fala) e o do francês ferido
function kNomeP(S,p,curto){const n=S.pnac[p]||1,r=S.prk[p],NM=n===2?CampSim.NOMES_PR:CampSim.NOMES_FR,SN=n===2?CampSim.SOBRENOMES_PR:CampSim.SOBRENOMES_FR,a=(p*7+S.pset[p]*13+(kEvG|0)*3)%NM.length,b=(p*11+S.pset[p]*5+(kEvG|0)*7+3)%SN.length,pt=n===2?(r?'Unteroffizier':trL('Mosqueteiro','Musketeer')):(r?'Sergent':trL('Fuzileiro','Fusilier'));
  return curto?pt+' '+SN[b]:pt+' '+NM[a]+' '+SN[b]+(n===2?trL(', 25º de Infantaria',', 25th Infantry'):trL(', 45º de Linha',', 45th of the Line'))}
// os aliados vivos de um acontecimento entram na companhia; quem fala por eles é o graduado (ou o primeiro que sobrar)
// v78: o francês ferido entra na companhia (deitado, estável: só morre se o devorarem) e, com um homem escolhido, é ele quem o arrasta
function kEvFerido(S,e,man){const ST=CampSim.ST,p=e.fer;if(p===undefined||S.pk[p]!==ST.P_ALI||S.ps[p]!==ST.P_DOWN)return -1;const i=S.recruitP(p);if(i<0)return -1;S.wound(i);S.st[i]=-200;e.ferI=i;e.fer=undefined;
  if(man>=0)S.rescue(man,i);kToast(trL('O francês ferido vai para trás da linha','The wounded Frenchman goes behind the line'));return i}
// v78: tocar no francês ferido (com um homem escolhido, ou não): ele entra na companhia e alguém o arrasta para trás
function kTapFerido(S,x,z){const ST=CampSim.ST;for(const e of kEvs){if(e.t!=='resgate'||e.fer===undefined||e.fim)continue;const p=e.fer;if(S.pk[p]!==ST.P_ALI||S.ps[p]!==ST.P_DOWN)continue;if(Math.hypot(S.px[p]-x,S.pz[p]-z)<1.6){kEvFerido(S,e,S.man);return true}}return false}
function kEvJunta(S,e){(e.Z||[]).forEach(function(zi){S.zsur[zi]=0});const ST=CampSim.ST,vivos=e.P.filter(function(p){return S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING});if(!vivos.length)return 0;
  const fala=vivos.indexOf(e.uf)>=0?e.uf:vivos[0],who={n:kNomeP(S,fala,true),s:S.pset[fala]},nac=S.pnac[fala];let n=0;
  vivos.forEach(function(p){const i=S.recruitP(p);if(i>=0){n++;if(p===e.fer){S.wound(i);S.st[i]=-200}}});e.fim=true;kRecrN+=n+(e.ferI!==undefined?1:0);
  kConversa(nac===2?[[who,'Danke, Engländer. Mais uma hora e entravam pelo telhado.'],[who,'Somos do batalhão de Lützow. O resto ficou em Ligny, ou no que Ligny virou.'],[who,'Se vão a Hougoumont, vamos junto. Sozinhos não chegamos.'],[null,'Entrem na coluna. Atirem quando eu mandar.']]
    :[[who,'45º de Linha. O que sobrou dele.'],[who,'Em Quatre-Bras ficamos ao lado de vocês. Até o flanco de vocês correr.'],[who,'Mesmo assim, temos pólvora e pernas. Levem-nos a Hougoumont.'],[null,'Não vim pedir perdão pelos que correram. Vim buscar quem ainda atira. Para a coluna.']],true,function(){return [S.px[fala],S.pz[fala]]});
  kToast((nac===2?'Prussianos':'Franceses')+' na companhia: +'+n);return n}
// a tocaia: seis a nove homens atrás de uma sebe (ou muro, ou cerca) a 10-24 m do caminho, do lado de lá dela, de frente
// para o caminho; sem sebe por perto, deitados no campo, em linha, a 12-18 m. v67: levantam-se juntos e dão a primeira salva;
// depois agacham para recarregar e só se levantam para apontar; a companhia faz alto e responde ao fogo
function kEvMilicia(S,x,z,tx,tz,nx,nz,e){const ST=CampSim.ST,g=++kEvG,n=6+Math.floor(Math.random()*4),SETS=[17,18,19,20,21,17,18,20,19],av=!!e.avisado;let m=0,best=null,bs=1e9;
  (kMap.obst||[]).forEach(function(o){if(o.r!==undefined)return;const L=Math.max(o.hx,o.hz),W=Math.min(o.hx,o.hz);if(L<3||W>.9)return;const d=Math.hypot(o.x-x,o.z-z);if(d<10||d>24||S.houseAt(o.x,o.z)>=0)return;const sc=Math.abs(d-15)+(kMato(o.x,o.z)?20:0);if(sc<bs){bs=sc;best=o}});
  if(best){const o=best,c=Math.cos(o.ry||0),sn=Math.sin(o.ry||0),ax=o.hx>=o.hz?[c,-sn]:[sn,c],L=Math.max(o.hx,o.hz),W=Math.min(o.hx,o.hz);let qx=o.hx>=o.hz?sn:c,qz=o.hx>=o.hz?c:-sn;if((o.x-x)*qx+(o.z-z)*qz<0){qx=-qx;qz=-qz}
    const k0=Math.min(n,Math.max(3,Math.floor(L*2/1.7)));for(let k=0;k<k0;k++){const u=(k-(k0-1)/2)*Math.min(1.7,(2*L-.8)/Math.max(1,k0-1)),px=o.x+ax[0]*u+qx*(W+.75),pz=o.z+ax[1]*u+qz*(W+.75);if(Math.abs(px)>S.HALF-4||Math.abs(pz)>S.HALF-4)continue;if(S.addPerson(px,pz,Math.atan2(-qx,-qz),ST.P_MIL,SETS[k],{g:g,avisado:av,cob:1})>=0)m++}
    e.sebe=true;e.mx=o.x+qx*(W+.75);e.mz=o.z+qz*(W+.75)}
  if(!m){const d=12+Math.random()*6;for(let k=0;k<n;k++){const u=(k-(n-1)/2)*(2.6+Math.random()*.8),c=kEvLugar(S,x+nx*d+tx*u,z+nz*d+tz*u);if(!c)continue;if(S.addPerson(c[0],c[1],Math.atan2(-nx,-nz),ST.P_MIL,SETS[k],{g:g,avisado:av,cob:1})>=0)m++}e.sebe=false;e.mx=x+nx*d;e.mz=z+nz*d}
  e.g=g;e.n=m;if(av&&m){kMarkAt(e.mx,e.mz);0}}
// a roda: uma carroça viva (com condutor) perde a roda de trás; a companhia faz alto; o pioneiro mais perto vai consertar
// (sem pioneiro, um fuzileiro); um bando sai do mato atrás do cavalo
function kEvRoda(S){if(!kWag)return false;const ST=CampSim.ST,L=kWag.filter(function(w){return w.alive&&w.drv>=0&&!w.broken&&w.p>w.spL});if(!L.length)return false;const w=L[Math.floor(Math.random()*L.length)],wi=kWag.indexOf(w),sd=Math.random()<.5?0:1,s=sd?1:-1;
  w.broken=1;w.bsd=sd;w.rT[sd].visible=false;
  // a roda solta, deitada no chão ao lado do eixo de trás (o eixo fica em B; para o lado: (cos, -sen) do rumo)
  {const cb=Math.cos(w.bf),sb=Math.sin(w.bf),Bx=w.bx-sb,Bz=w.bz2-cb,x=Bx+cb*s*1.9-sb*.5,z=Bz-sb*s*1.9-cb*.5,m=kMesh(kWorks,w.P.rodaT.P,w.P.rodaT.C);m.position.set(x,kHgt(x,z)+.09,z);m.rotation.set(0,w.bf,Math.PI/2);w.loose=m}
  w.rep=-1;kEvRep(S,w,wi);
  {const o=S.sel;S.sel=-1;S.halt();S.sel=o}
  // o bando: 28 a 36 m da carroça, do lado da roda quebrada, já atrás do cavalo
  const cb=Math.cos(w.bf),sb=Math.sin(w.bf),nb=6+Math.floor(Math.random()*6),a0=28+Math.random()*8;for(let k=0;k<nb;k++){const zi=S.addZombie(w.x+cb*s*a0+(Math.random()-.5)*8,w.z-sb*s*a0+(Math.random()-.5)*8,Math.floor(Math.random()*K_ZT.length),ST.Z_CHASE,.35,0);if(zi>=0)S.ztg[zi]=-10-wi}
  kEvLog.push('roda@'+Math.round(kProg));kDiz(K_FALAS.roda,false,null,[w.bx,w.bz2]);0;SND.play('queda',kVol(w.bx,w.bz2),.6,.3);return true}
// manda consertar: o pioneiro de pé mais perto (sem ele, um fuzileiro ou um sargento), ao lado do cubo da roda, de frente para ela
function kEvRep(S,w,wi){const ST=CampSim.ST,s=w.bsd?1:-1,cb=Math.cos(w.bf),sb=Math.sin(w.bf),hx=w.bx-sb+cb*s*.95,hz=w.bz2-cb-sb*s*.95;let b=-1,bd=1e9;
  for(const want of [3,0,2]){for(let j=0;j<S.nS;j++){const sj=S.ss[j];if(S.kind[j]!==want||(sj!==ST.S_FORM&&sj!==ST.S_LOAD&&sj!==ST.S_GUARD)||S.sdrv[j]||S.sbrd[j]||S.shs[j]>=0||S.sbk[j]>=0)continue;const dx=S.sx[j]-hx,dz=S.sz[j]-hz,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=j}}if(b>=0)break}
  if(b>=0&&S.build(b,hx,hz,Math.atan2(-cb*s,sb*s),2+wi)){w.rep=b;return true}w.rep=-1;return false}
// a roda consertada: a carroça volta a andar
function kEvRodaOk(wi){const w=kWag&&kWag[wi];if(!w||!w.broken)return;w.broken=0;w.rT[w.bsd].visible=true;if(w.loose){kWorks.remove(w.loose);w.loose.geometry.dispose();w.loose=null}kDiz(K_FALAS.rodaok);0}
// o que o francês ferido diz: a tocaia adiante (se houver uma das próximas), ou o bando grande no lugar seguinte
// v66: o francês ferido conta o que houve (na caixa de fala dele, com o rosto), e avisa o que vem adiante: a tocaia seguinte,
// se houver uma das próximas, ou o bando grande no lugar seguinte. O jogo para enquanto ele fala
function kEvInfo(S,p){{const pe=kEvs.find(function(q){return q.t==='paiol'&&q.fer===p&&!q.fim});if(pe){kEvPaiolFala(S,pe,p);return}}let mil=null;for(let k=0;k<kEvs.length;k++){const q=kEvs[k];if(!q.on&&q.t==='milicia'&&q.s<kProg+2600){mil=q;break}}
  const lug=kNext||'Braine-l’Alleud',who={n:kNomeP(S,p,true),s:S.pset[p]||22};if(mil)mil.avisado=true;
  kConversa([[who,'Inglês… não atire. Sou do 45º de Linha. Desde 1813 não há guerra entre nós.'],[who,'Ney nos pôs ao lado de vocês em Quatre-Bras. Eles vieram antes de clarear… o flanco de vocês correu, e ficamos sozinhos com eles.'],
    [who,'Os camponeses viram as casacas vermelhas fugindo. É por isso que atiram em vocês agora.'],
    mil?[who,'Tem camponeses armados de tocaia mais adiante, perto da estrada. Cuidado quando passarem.']:[who,'Em '+lug+' há centenas de canibais. Não entrem pelas ruas.'],
    [null,'Não fomos os únicos a fugir. Descanse, soldado.']],true,[S.px[p],S.pz[p]])}
// a gente da estrada: o que a página faz com os acontecimentos dela
function kEvEvents(S,e){const k=e[0],ST=CampSim.ST;
  if(k===24){kShot(e[1],e[2],e[3],false);SND.shot(false,Math.hypot(e[1]-kTx,e[2]-kTz))}
  else if(k===25){kEvInfo(S,e[3])}
  else if(k===26){kEvRodaOk(e[3])}
  else if(k===27){for(let q=0;q<2;q++)kSplat(e[1]+(Math.random()-.5)*1.2,e[2]+(Math.random()-.5)*1.2,.25+Math.random()*.4);if(e[4]===ST.P_CIV){SND.play('dor',kVol(e[1],e[2])*.8,1,4)}}
  else if(k===46){kHgEsp={res:null,t:0};kToast(trL('Hougoumont. A companhia chega ao portão norte','Hougoumont. The company reaches the north gate'))}
  else if(k===58){kToast(e[3]===2?trL('A revista ficou para depois: a companhia se afastou','The search was called off: the company moved away'):e[3]===1?trL('A revista ficou para depois: ainda há infectados lá dentro','The search was called off: there are still infected inside'):trL('A revista ficou para depois: ninguém conseguiu entrar','The search was called off: nobody could get in'))}else if(k===45){kCanhaoFx(e[1],e[2],e[3])}
  else if(k===44){kToast(trL('Cirurgião: sem cobertura para chegar ao ferido. Protejam-no ou tragam o ferido para trás','Surgeon: no cover to reach the wounded. Protect him or bring the wounded back'))}
  else if(k===28){if(!kEvSalvo&&!kSobP.has(e[3])){kEvSalvo=true;const p=e[3],V=CampSim.NOMES_FR,SN=CampSim.SOBRENOMES_FR,sp=S.pset[p]||17,who={n:(K_SET_F.has(sp)?K_NOMES_F:K_NOMES_M)[p%5]+' '+['Peeters','Janssens','Maes','Jacobs','Mertens','Willems'][(p*3)%6]+trL(', de ',', of ')+(kNext||'Ophain'),s:sp};
      kConversa([[who,'Deus lhe pague, capitão. Os canibais entraram de noite, pela igreja. Ninguém tocou o sino.'],[who,'Leve isto. Para os seus homens.'],[null,'Subam nas carroças e segurem-se.']],false,function(){return [S.px[p],S.pz[p]]})}
    kCivN++;kToast('Civis na companhia: +2 suprimentos')}
  else if(k===29){let sb=false,mx=e[1],mz=e[2];for(let q=0;q<kEvs.length;q++)if(kEvs[q].g===e[3]){kEvs[q].spoke=true;sb=!!kEvs[q].sebe;if(kEvs[q].mx!==undefined){mx=kEvs[q].mx;mz=kEvs[q].mz}}
    // v67: a companhia faz alto para responder ao fogo (o jogador manda marchar de novo quando quiser)
    {const o=S.sel;S.sel=-1;S.halt();S.sel=o}kDiz(sb?K_FALAS.milicia:K_FALAS.milicia2,false,null,[mx,mz],true)}}
let kDicaArr=false,kEvSalvo=false,kBateT={},kSobN=0,kSobP=new Set();
// v67: o assunto da fala: um anel dourado no chão, em cima de quem fala ou do que se fala (e, fora da tela, uma seta dourada na
// borda); nas conversas que param o jogo, e nas emboscadas, a câmera desliza até lá (kPan); arrastar o dedo cancela
let kFoco=null,kFocoAt=null,kFocoEl=null,kFocoT=0,kPan=null;
function kFocoPos(){const a=kFocoAt;if(!a)return null;const q=typeof a==='function'?a():a;return q&&isFinite(q[0])?q:null}
function kFocoStep(dt){kFocoT+=dt;if(kPan){const k=Math.min(1,dt*3.2);kTx+=(kPan[0]-kTx)*k;kTz+=(kPan[1]-kTz)*k;if(Math.abs(kPan[0]-kTx)+Math.abs(kPan[1]-kTz)<.3)kPan=null}
  if(!kFocoEl){kFocoEl=document.createElement('div');kFocoEl.id='kfoco';kFocoEl.hidden=true;kFocoEl.innerHTML='<i></i>';stage.appendChild(kFocoEl)}
  const q=kDlgC?kFocoPos():null;if(!q||!kFoco){if(kFoco)kFoco.visible=false;kFocoEl.hidden=true;return}
  const y=kHgt(q[0],q[1]);kFoco.position.set(q[0],y+.08,q[1]);const s=1+.18*Math.sin(kFocoT*6);kFoco.scale.set(s,1,s);kFoco.visible=true;
  kBV.set(q[0],y+1,q[1]).project(camK);const nx=kBV.x,ny=kBV.y;if(Math.abs(nx)<.9&&Math.abs(ny)<.9){kFocoEl.hidden=true;return}
  const r=stage.getBoundingClientRect(),m=Math.max(Math.abs(nx),Math.abs(ny))||1,ex=nx/m*.86,ey=ny/m*.86,px=(ex*.5+.5)*r.width,py=(.5-ey*.5)*r.height,ang=Math.atan2(-ny,nx);
  kFocoEl.hidden=false;kFocoEl.style.transform='translate('+Math.round(px)+'px,'+Math.round(py)+'px) translate(-50%,-50%)';kFocoEl.firstChild.style.transform='rotate('+ang+'rad)'}
// v66: às vezes a revista acha alguém escondido (no sótão, na adega): sai pela porta, conta o que viu e corre para a companhia
// (chegando, deixa as rações que tinha, como os civis da estrada). No máximo quatro na campanha, nunca dois seguidos
const K_SOBREV=[
  [['Fiquei dois dias no sótão. Eles arranhavam a porta de noite e de dia iam embora.'],['Fique atrás da coluna. Não pare.']],
  [['Os meus foram para a igreja quando o sino tocou. O sino parou primeiro.'],['Venha conosco. Ninguém fica aqui.']],
  [['Vi soldados ingleses passarem a correr, sem armas. Achei que vocês também corriam.'],['Nós não. Para trás da coluna.']],
  [['A adega tem pão e um pouco de vinho. Levem. Eu vou com vocês.'],['Rações para os homens. Fique perto das carroças.']],
  [['Ouvi tiros para os lados de Hougoumont. Ainda há gente lá.'],['É para lá que vamos.']]];
// v75: os civis salvos sobem nas carroças: até dois em cada, sentados na traseira, de pernas para fora, virados para trás
let kCivEmb=false;
function kSenta(w,set){if(!w||!w.pas||w.pas.length>=2)return;const v=K_PV[(set|0)-17];if(!v)return;const k=w.pas.length;let u=null;
  try{u=unit(false,w.body,GH,Object.assign({kind:'infectado',vivo:true,zvar:v[0],zcor:v[1]},v[2]||{}));u.fig.position.set(k?-.3:.3,.5,-.7);u.fig.rotation.y=Math.PI+(k?.2:-.2);kSitPose(u,k);if(u.hair)syncHair(u)}catch(e){kPoseErr.push('civil na carroça: '+e.message)}
  w.pas.push({set:set,u:u});w.pasL=2-w.pas.length}
function kSobrev(S,x,z){if(kAvOff||!kIntroDone||kSobN>=4||!kMap.real||Math.random()>.36)return;const hi=S.houseAt(x,z);if(hi<0)return;const h=S.H[hi],d=h.d.find(function(q){return q.open})||h.d[0];if(!d)return;
  const ST=CampSim.ST,set=K_CIVS[Math.floor(Math.random()*K_CIVS.length)],px=d.x-d.nx*.25,pz=d.z-d.nz*.25;kPortaAbre(S,hi,h.d.indexOf(d));const p=S.addPerson(px,pz,Math.atan2(d.nx,d.nz),ST.P_CIV,set,{tx:S.ax,tz:S.az});if(p<0)return;kSobN++;kSobP.add(p);
  const L=K_SOBREV[(kSobN*3+Math.floor(Math.random()*5))%K_SOBREV.length],NM=K_SET_F.has(set)?K_NOMES_F:K_NOMES_M,SN=['Peeters','Janssens','Maes','Jacobs','Mertens','Willems','Claes','Goossens'],
    who={n:NM[(p+kSobN)%NM.length]+' '+SN[(p*3+kSobN)%SN.length]+trL(', de ',', of ')+(kNext||'Braine-l’Alleud'),s:set};kConversa([[who,L[0][0]],[null,L[1][0]]],false,function(){return [S.px[p],S.pz[p]]})}
// a tocaia acabou (mortos ou fugidos) e o francês à vista: falas do capitão
function kEvVer(S){const ST=CampSim.ST;for(let k=0;k<kEvs.length;k++){const e=kEvs[k];if(!e.on||e.fim)continue;
    if(e.t==='milicia'&&e.g){let vivos=0,vistos=0;for(let p=0;p<S.nP;p++)if(S.pk[p]===ST.P_MIL&&S.pgrp[p]===e.g&&S.ps[p]<ST.P_DYING){vivos++;if(S.ps[p]!==ST.P_HIDE)vistos++}if(!vivos){e.fim=true;if(e.spoke)kDiz(K_FALAS.milfim)}}
    else if(e.t==='paiol'){const h=e.h>=0?S.H[e.h]:null;if(!h){e.fim=true;continue}if(e.fase===1){if(e.av&&!kDlgC&&!kDlgQ.length&&(e.avT-=.3)<=0){kToast(e.av);e.av=null;kMarkAt(h.x,h.z)}if(h.looted){e.fim=true;kToast(trL('Objetivo secundário cumprido: a munição guardada é nossa','Secondary objective done: the hidden ammunition is ours'))}}
      else if(e.fer!==undefined&&(S.pk[e.fer]!==ST.P_FRA||S.ps[e.fer]>=ST.P_DYING)&&!S.pinfo[e.fer])e.fim=true}
    else if(e.t==='franceses'&&(e.p===undefined||e.p<0||S.pk[e.p]!==ST.P_FRA||S.ps[e.p]>=ST.P_DYING)){e.fim=true}
    else if(e.t==='franceses'&&S.cap>=0){const dx=S.px[e.p]-S.sx[S.cap],dz=S.pz[e.p]-S.sz[S.cap];if(dx*dx+dz*dz<32*32&&kFogAt(S.px[e.p],S.pz[e.p])>.3){e.fim=true;kDiz(K_FALAS.franceses,false,null,[S.px[e.p],S.pz[e.p]],true)}}
    else if(e.t==='prussianos'&&e.P){const vivos=e.P.filter(function(p){return S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING});if(!vivos.length){e.fim=true;if(e.ativo)kDiz(['Chegamos tarde.']);continue}
      // v72: a casa é a guardada no acontecimento (metade dos prussianos está do lado de fora)
      const k=e.h,h=k>=0?S.H[k]:null;if(!h){e.fim=true;continue}const R=Math.max(h.hx,h.hz);let perto=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING||(S.zin[i]&&!S.H[S.zin[i]-1].open))continue;if(Math.hypot(S.zx[i]-h.x,S.zz[i]-h.z)<R+2.4)perto++}
      const cd=Math.hypot(S.ax-h.x,S.az-h.z);
      if(!e.ativo&&cd<90){e.ativo=true;vivos.forEach(function(p){S.pinfo[p]=0});(e.Z||[]).forEach(function(zi,j){if(S.zs[zi]<ST.Z_DYING){S.zs[zi]=ST.Z_CHASE;S.ztg[zi]=-100-vivos[j%vivos.length];S.zth[zi]=2+Math.random()*3;S.zit[zi]=0}});
        kDiz(['Prussianos cercados naquela casa! Matem os canibais em volta e eles saem para se juntar a nós.'],false,null,[h.x,h.z],true)}
      // v72: o bando conta como vencido com até 3 por perto, ou com uns poucos que não mudam há 20 s (presos atrás de um muro
      // ou de uma cerca, sem caminho até a casa) e nenhum junto da porta; o mesmo para os franceses, com até 1 ou até 5.
      // v72: o cerco não se dispersa: quem do bando ficou parado (os lentos das ondas perdiam os prussianos de vista a 35 m
      // da casa e ficavam ali para sempre, e os prussianos nunca saíam) volta a andar para a casa; os mortos saem da lista
      if(e.ativo){e.Z=e.Z.filter(function(zi){return S.zs[zi]<ST.Z_DYING});e.Z.forEach(function(zi,j){if(S.zs[zi]===ST.Z_IDLE){S.zs[zi]=ST.Z_CHASE;S.ztg[zi]=-100-vivos[j%vivos.length];S.zth[zi]=6+Math.random()*3;S.zit[zi]=0}});
        if(e.onda<3){e.ot+=.3;if(e.ot>16){e.ot=0;e.onda++;kEvPrusOnda(S,e)}}
        // os de dentro: com muitos infectados encostados na casa, um deles cai de vez em quando (os de fora caem na luta)
        const den=vivos.filter(function(p){return S.pdin[p]});if(perto>=6&&den.length){e.pt=(e.pt||0)+.3;if(e.pt>6){e.pt=0;const p=den[Math.floor(Math.random()*den.length)];if(p!==e.uf||vivos.length===1){S.killP(p);kGrito(S,'gr_mord',-1,h.x,h.z,1)}}}else e.pt=Math.max(0,(e.pt||0)-.3);
        const nb=kEvBando(S,e,40);if(e.bv!==nb){e.bv=nb;e.bt=0}else e.bt+=.3;let porta=0;{const d=h.d[0];for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING||(S.zin[i]&&!S.H[S.zin[i]-1].open))continue;if(Math.hypot(S.zx[i]-d.x,S.zz[i]-d.z)<10)porta++}}
        if(e.onda>=3&&(nb<=3||nb<=8&&e.bt>20&&!porta)&&cd<35){e.lt=(e.lt||0)+.3;if(e.lt>1.5){const d=h.d[0];let m=0;vivos.forEach(function(p){if(!S.pdin[p])return;const j=m++;S.px[p]=d.x+d.nx*1.3+d.nz*(j-3.5)*.8;S.pz[p]=d.z+d.nz*1.3-d.nx*(j-3.5)*.8;S.pdin[p]=0;S.pf[p]=Math.atan2(d.nx,d.nz)});
          d.open=1;h.open=1;kDoors.forEach(function(q){if(q.h===k&&q.d===0)q.at=q.a1});kEvJunta(S,e)}}else e.lt=0}}
    else if(e.t==='resgate'&&e.P){const vivos=e.P.filter(function(p){return S.pk[p]===ST.P_ALI&&S.ps[p]<ST.P_DYING});if(!vivos.length){e.fim=true;(e.Z||[]).forEach(function(zi){S.zsur[zi]=0});if(e.ativo)kDiz(['Chegamos tarde.']);continue}
      let cx=0,cz=0;vivos.forEach(function(p){cx+=S.px[p];cz+=S.pz[p]});cx/=vivos.length;cz/=vivos.length;const cd=Math.hypot(S.ax-cx,S.az-cz);
      // v78: pedem ajuda assim que veem a companhia (a 85 m), antes de o bando partir; o bando só parte com ela a 50 m deles, ou
      // 22 s depois do pedido; o cercado de barricadas segura o bando o bastante para a companhia chegar
      if(!e.pediu&&cd<85){e.pediu=true;e.tp=0;const fala=vivos.indexOf(e.uf)>=0?e.uf:vivos[0];kDiz(['À moi! Par ici, les Anglais! (Socorro! Aqui, ingleses!)'],false,{n:kNomeP(S,fala,true),s:S.pset[fala]},[cx,cz],true);kDiz(['Franceses cercados no campo! Matem o bando antes que chegue neles e eles vêm conosco.'],false,null,[cx,cz])}
      if(e.pediu&&!e.ativo)e.tp+=.3;
      if(!e.ativo&&e.pediu&&(cd<50||e.tp>22)){e.ativo=true;vivos.forEach(function(p){S.pinfo[p]=0});(e.Z||[]).forEach(function(zi,j){if(S.zs[zi]<ST.Z_DYING){e.zq=e.zq||[];e.zq.push([zi,j*1.6+Math.random()])}})}
      // o ferido: com um homem da companhia a 9 m, entra nela já ferido (e estável: a ferida é de horas), para ser arrastado e tratado
      if(e.fer!==undefined&&S.pk[e.fer]===ST.P_ALI&&S.ps[e.fer]===ST.P_DOWN){let pert=false;for(let i=0;i<S.nS&&!pert;i++){if(S.ss[i]>=ST.S_PIN||S.sin[i])continue;if(Math.hypot(S.sx[i]-S.px[e.fer],S.sz[i]-S.pz[e.fer])<9)pert=true}if(pert)kEvFerido(S,e,-1)}
      // v73: o bando parte aos poucos (um a cada 1,2 s), e os franceses começam com o mosquete carregado: dá para chegar a tempo
      if(e.ativo&&e.zq&&e.zq.length){e.zt=(e.zt||0)+.3;const em=vivos.filter(function(p){return S.ps[p]!==ST.P_DOWN}),alvo=em.length?em:vivos;e.zq=e.zq.filter(function(q){if(q[1]>e.zt)return true;const zi=q[0];S.zsur[zi]=0;if(S.zs[zi]<ST.Z_DYING&&S.zs[zi]!==ST.Z_CHASE){S.zs[zi]=ST.Z_CHASE;S.ztg[zi]=(q[0]&1)?-1:-100-alvo[q[0]%alvo.length];S.zth[zi]=(q[0]&1)?0:1.5+Math.random()*1.5;S.zit[zi]=0}return false})}
      if(e.ativo){let perto=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING||(S.zin[i]&&!S.H[S.zin[i]-1].open))continue;if(Math.hypot(S.zx[i]-cx,S.zz[i]-cz)<9)perto++}const nb=kEvBando(S,e,62);if(e.bv!==nb){e.bv=nb;e.bt=0}else e.bt+=.3;
        if(!perto&&((nb<=1||nb<=5&&e.bt>20)&&cd<38||cd<14)){e.lt=(e.lt||0)+.3;if(e.lt>1.2)kEvJunta(S,e)}else e.lt=0}}
    else if(e.t==='casa'&&e.h!==undefined)kEvCasaVer(S,e)
    else if(e.t!=='milicia'&&e.t!=='franceses')e.fim=true}}
// quem consertava a roda caiu, morreu ou foi mandado embora: vai outro
function kEvRepVer(S){if(!kWag)return;const ST=CampSim.ST;kWag.forEach(function(w,wi){if(!w.broken||!w.alive)return;const j=w.rep;if(j>=0&&S.ss[j]<ST.S_PIN&&S.sbk[j]===2+wi)return;if((w.repT=(w.repT||0)-.3)>0)return;w.repT=2;if(kEvRep(S,w,wi))0})}
// fala sem a regra de uma vez só (os acontecimentos repetem-se pela estrada)
function kDiz(L,p,who,at,foco){if(kAvOff||!kIntroDone)return;(L||[]).forEach(function(t){kDlgQ.push({t:t,p:!!p,who:who||null,at:at||null,foco:!!foco})})}
// conversa: [[quem, fala], ...] (quem null = o capitão). Os outros aparecem um pouco mais de longe e de baixo, para o rosto
// não sumir debaixo da pala da barretina
function kConversa(C,p,at){if(kAvOff||!kIntroDone)return;C.forEach(function(q){kDlgQ.push({t:q[1],p:!!p,who:q[0]||null,at:q[2]||at||null})})}
// a guia da marcha: a flâmula fica 55 m adiante na rota e, se sair da tela, uma seta na borda aponta para ela
let kFalta=0;function kDistTxt(f){return f>=1000?(f/1000).toFixed(1).replace('.',trL(',','.'))+' km':Math.max(0,Math.round(f/10)*10)+' m'}
function kGuide(dt,S){kDirT-=dt;if(!kDirEl){kDirEl=document.createElement('div');kDirEl.id='kdir';kDirEl.hidden=true;kDirEl.innerHTML='<i class="kseta"></i><span></span>';
    kDirEl.style.cssText='position:absolute;left:0;top:0;z-index:3;pointer-events:none;display:flex;align-items:center;gap:4px;white-space:nowrap;will-change:transform';stage.appendChild(kDirEl)}
  if(!kMap.real||S.over){kDirEl.hidden=true;return}
  if(kCap2){kDirEl.hidden=true;kGoalG.visible=false;if(kDirT<=0){kDirT=.3;kEvStep(S);kEvVer(S);kEvRepVer(S)}return}
  if(kDirT<=0){kDirT=.3;const p=kWP.rotaPerto(S.ax+kOx,S.az+kOz);kProg=p[0];let k=1;while(k<kPtS.length-1&&kPtS[k]<kProg+25)k++;kNext=kWP.PT[k].n;kObjSet(k);const falta=kPtS[k]-kProg;kFalta=falta;const T=kWP.rotaEm(Math.min(kWP.total,kProg+55)),fim=kWP.total-kProg<60;
    {const gx=fim?S.goal[0]:T[0]-kOx,gz=fim?S.goal[1]:T[1]-kOz;kGoalG.position.set(gx,kHgt(gx,gz),gz)}kGoalG.visible=fim;kEvStep(S);kEvVer(S);kEvRepVer(S);kDirEl.lastChild.textContent=kNext+' · '+kDistTxt(falta)}
  kBV.set(kGoalG.position.x,kGoalG.position.y+1.5,kGoalG.position.z).project(camK);const nx=kBV.x,ny=kBV.y,r=stage.getBoundingClientRect();if(Math.abs(nx)<.84&&ny<.56&&ny>-.5){kDirEl.hidden=true;return}
  const k=Math.min(.84/Math.max(1e-6,Math.abs(nx)),(ny>0?.56:.5)/Math.max(1e-6,Math.abs(ny))),ex=nx*k,ey=ny*k,ang=Math.atan2(-ny,nx),px=(ex*.5+.5)*r.width,py=(1-(ey*.5+.5))*r.height,esq=nx<-.2;
  kDirEl.hidden=false;kDirEl.lastChild.hidden=r.height<330;kDirEl.style.flexDirection=esq?'row':'row-reverse';kDirEl.style.transform='translate('+Math.round(px)+'px,'+Math.round(py)+'px) translate('+(esq?'-15px':'calc(-100% + 15px)')+',-50%)';kDirEl.firstChild.style.setProperty('--d',((Math.round(ang/(Math.PI/4))%8)+8)%8)}
window.kPos=function(){return kS&&kReady&&kMap&&kMap.real?[kS.ax+kOx,-(kS.az+kOz),kProg]:null};
window.kMarchar=function(s){kS0=s;if(location.hash!=='#campanha')location.hash='#campanha';if(kS||kLoading)setTimeout(function(){kStart({s:s})},60)};
window.kDbg=function(){return {real:kReal,ox:kOx,oz:kOz,prog:kProg,next:kNext,wins:kWins,genMs:Math.round(kGenMs),swapMs:Math.round(kSwapMs),sliceMs:Math.round(kSliceMs),wk:kWk?1:kWk===0?0:-1,busy:kGenBusy,casas:kMap?kMap.casas.length:0,chunks:kMap?kMap.chunks.length:0,erros:kMap&&kMap.erros,nZ:kS?kS.zAlive:0}};
// ---------- começar (ou recomeçar) a campanha. Com o mapa real: carrega os dados, gera a janela do ponto de partida (o
// acampamento, ou um ponto da rota escolhido no mapa) e só então põe a companhia; sem os dados, fica o mapa antigo.
// v80: Hougoumont sozinho. A janela do mundo fica parada em volta da fazenda (das carroças na vereda do norte ao bosque, do
// caminho de oeste ao fim do jardim); a companhia começa no pátio de baixo, recém-entrada pelo portão norte, virada para o sul;
// as carroças ficam na vereda, do lado de fora do portão (o ponto da rota kS0 é o da frente delas)
function kHgAbsM(u,v){const V=kWP.V;return [V.x+u*HG_C-v*HG_S,V.z-u*HG_S-v*HG_C]}
function kHgAbs(u,v){return kHgAbsM(kHgU(u),v)}
function kHgInicio(){const q=kHgAbs(16,66);return kWP.rotaPerto(q[0],q[1])[0]}
function kHgCentro(){return kHgAbsM(72,26)}
function kHgFixo(){return !!(kReal&&kWP&&(window.FSQ_HG||kCap2||kHgEsp))}
function kStart(o){o=o||{};kLoadShow();if(o.s!==undefined)kS0=o.s;if(o.carga){kCarga=o.carga;kS0=o.carga.s}else if(kCarga&&kCarga.s!==undefined)kS0=kCarga.s;if(kReal===null&&window.K_FIC)kReal=0;if(kReal===null){if(kLoading)return;kLoading=true;kWait(true);kLoadWorld(function(ok){kReal=ok?1:0;kLoading=false;kWait(false);kStart()});return}
  kTok++;if(kBuildQ&&kBuildQ.g)kDispose(kBuildQ.g);kBuildQ=null;kGenBusy=false;kCap2=null;kHgEsp=null;kHora=0;
  if(kReal&&window.FSQ_HG&&!kCarga)kS0=kHgInicio();
  if(kReal){const C=kWP.camp,HG=!!window.FSQ_HG,Hc=HG?kHgCentro():null,q=HG?kHgAbs(11,47).concat([HG_S,HG_C]):kWP.rotaEm(kS0>0?kS0:C.s+30),cg=!HG&&kCarga&&kCarga.co&&Math.hypot(kCarga.co.x-q[0],kCarga.co.z-q[1])<60?[kCarga.co.x,kCarga.co.z]:null,cx=HG?Hc[0]:kSnap(cg?cg[0]:q[0]),cz=HG?Hc[1]:kSnap(cg?cg[1]:q[1]),tok=kTok;
    if(!kMap||!kMap.real||kMap.real.cx!==cx||kMap.real.cz!==cz){kReady=false;kLoading=true;kWait(true);kGen(cx,cz,function(m){kLoading=false;kWait(false);if(tok!==kTok)return;kWorldBuild(m);kBegin(q)});return}
    kBegin(q);return}
  if(!kMap){kWorldBuild(Cenario.mapaCampanha())}kBegin(null)}
function kBegin(q){if(!kCrows){
    // os corvos sobre o campo da batalha: corpo, cabeça e bico, cauda em leque e asas de dois segmentos que batem
    {const cg=new THREE.BufferGeometry(),NV=9*10*3,col=new Float32Array(NV*3),CC=[[.075,.075,.09],[.075,.075,.09],[.06,.06,.07],[.3,.29,.27],[.1,.1,.125],[.085,.085,.1],[.055,.055,.065],[.1,.1,.125],[.085,.085,.1],[.055,.055,.065]];
      for(let b=0;b<9;b++)for(let t=0;t<10;t++)for(let v=0;v<3;v++){const o=((b*10+t)*3+v)*3,k=.85+.3*((b*7+t*3)%5)/5;col[o]=CC[t][0]*k;col[o+1]=CC[t][1]*k;col[o+2]=CC[t][2]*k}
      cg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NV*3),3));cg.setAttribute('color',new THREE.BufferAttribute(col,3));const cm=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));cm.frustumCulled=false;kScene.add(cm);kCrows={g:cg,x:0,z:0}}
    kGoalG=grp(kScene);const gm=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,7,6),M(0x3a3530));gm.position.set(0,3.5,0);kGoalG.add(gm);const fl=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.3,.05),M(0xb5312b));fl.position.set(1.15,6.2,0);kGoalG.add(fl);kGoal=fl;kFxG=grp(kScene);kFx=FX(kFxG,kHgt)}
  if(!kRT)kBakeStart();
  if(!kLive){kLive=kSprites(CampSim.MAXS+CampSim.MAXZ+56,.45);kDead=kSprites(CampSim.MAXC,1.1);kDeadOn=new Uint8Array(CampSim.MAXC);const c=new THREE.CircleGeometry(.3,8);c.rotateX(-Math.PI/2);kSh=kFlat(c,CampSim.MAXS+CampSim.MAXZ+56,0x000000,.24);
    const r=new THREE.RingGeometry(.36,.46,10);r.rotateX(-Math.PI/2);kRing=kFlat(r,CampSim.MAXS,0xe8c860,.9);const r2=new THREE.RingGeometry(.5,.62,12);r2.rotateX(-Math.PI/2);kHurt=kFlat(r2,CampSim.MAXS,0xd23a2a,.9);kMordR=kFlat(r2,CampSim.MAXS,0x8fbf3a,.8);
    const mk=new THREE.RingGeometry(.8,1.0,16);mk.rotateX(-Math.PI/2);kMark=new THREE.Mesh(mk,new THREE.MeshBasicMaterial({color:0xe8c860,transparent:true,opacity:.9,depthWrite:false}));kMark.visible=false;kScene.add(kMark);{const g=new THREE.RingGeometry(1.05,1.35,20);g.rotateX(-Math.PI/2);kFoco=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffd257,transparent:true,opacity:.95,depthWrite:false,depthTest:false}));kFoco.renderOrder=5;kFoco.visible=false;kScene.add(kFoco)}kSmokeInit();
    // sangue no chão: manchas que ficam (as mais antigas somem quando passam de 900)
    const bg=new THREE.CircleGeometry(1,7);bg.rotateX(-Math.PI/2);kBlood=kFlat(bg,K_BLOODMAX,0x4a0b0b,.8);kGoreInit();const cs=new THREE.CircleGeometry(.55,7);cs.rotateX(-Math.PI/2);kCrowSh=kFlat(cs,9,0x000000,.2);
    // a mira da ordem (tocar e segurar): a barra tem a largura da formação e a seta mostra a frente
    kAim=new THREE.Group();const am=new THREE.MeshBasicMaterial({color:0xe8c860,transparent:true,opacity:.8,depthWrite:false,depthTest:false,side:THREE.DoubleSide}),bar=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),am);bar.rotation.x=-Math.PI/2;kAim.add(bar);kAim.bar=bar;
    {const m2=am.clone();m2.opacity=.3;const pe=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m2);pe.rotation.x=-Math.PI/2;kAim.add(pe);kAim.pe=pe;const m3=am.clone();m3.opacity=.5;const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,0,0,1],3));const st=new THREE.Mesh(ag,m3);kAim.add(st);kAim.seta=st}kAim.visible=false;kAim.position.y=.1;kAim.renderOrder=9;kScene.add(kAim)}
  if(kWorks)kScene.remove(kWorks);kWorks=grp(kScene);kWorkM.length=0;kObras.length=0;kObraUso.clear();kFort=null;kGrp.length=0;kGrpS.fill(0);kSelM=false;kBox=null;
  const st=q?[q[0]-kOx,q[1]-kOz,q[2],q[3]]:[kMap.start[0],kMap.start[1],0,-1];kFxG.children.slice().forEach(function(o){kFxG.remove(o)});
  CampSim.ZDT=ZDEATH.map(function(d){return d.T+1.2});if(!CampSim.FIN){try{CampSim.FIN=kFinTable()}catch(e){CampSim.FIN={};kPoseErr.push('fin: '+e.message)}}
  {const D=kDif();kS=CampSim({garRes:1,garMax:30,half:kMap.half,halfMax:kMap.real?K_RH_HG:0,seed:1+Math.floor(Math.random()*9999),goal:kMap.goal.slice(),obst:kMap.obst.map(function(b){return Object.assign({},b)}),casas:kMap.casas,ammo:Math.round(450*D.mun),zspK:D.zsp,zK:D.z,vK:D.v,lootK:D.loot});kS.pfalha=D.falha;kS.setMus=K_MUS;kS.pgr=[.015,.025,.035][CFG.dif]||.025;kS.pmord=[.14,.2,.26][CFG.dif]||.2;kDifN=CFG.dif}CampSim.indoors(kS,kMap.casas,K_ZT.length);kJanSync();kPortDes(kS);kDoors.forEach(function(q){q.a=q.at=q.a0;q.m.rotation.y=q.a0;q.m.visible=true});CampSim.company(kS,st[0],st[1],Math.atan2(st[2],st[3]),K_NSEC);for(let i=0;i<kS.nS;i++)if(kS.kind[i]===0&&!kS.sset[i]&&(i*7+3)%5<3)kS.sset[i]=K_FUZ2;kS.setDiv(kDiv);kWagSel=false;kWagHold=null;kWagGS=null;kMarcha.on=false;kMarcha.sA=null;kMarcha.F=null;kCap2=null;if(kMap&&kMap.real)kS.cap2Hook=window.FSQ_HG?2:1;if(kMap.real)kS.setForm('coluna');kWagInit();if(kWag)kWag.forEach(function(w){const j=kS.addSoldier(w.sx,w.sz,-1,0);kS.sdrv[j]=w.i+1;w.drv=j});kS._n0=kS.nS;kEvPlan();kAppG=[];kCargaSeen=null;kCargaCam=null;kCasaG=null;kV93Reset();if(kCarga){kCargaAplica(kS,kCarga);kCarga=null}kEvSalvo=false;kEvFranOn=false;
  kBloodN=0;kBlood.m.count=0;kGoreReset();kSeen=new Set(kCargaSeen||[]);kCargaSeen=null;kRung=new Set();kSino=null;kSinoCd=0;kSinoB=null;kProg=kS0;kDirT=0;kWins=0;if(!kMap.real){kCrows.x=kMap.roadX(30)+6;kCrows.z=30}else{kCrows.x=1e5;kCrows.z=1e5}if(kMap.real)kMap.hordes.forEach(function(h){if(Math.hypot(h[0]-st[0],h[1]-st[1])<75)kSeen.add('h'+h[5])});kSpawn();kGoalG.position.set(kMap.goal[0],kHgt(kMap.goal[0],kMap.goal[1]),kMap.goal[1]);kGoalG.visible=!kMap.real;
  kBell=false;kDicaArr=false;kBarkReset();kDeadN=0;kDead.n=0;kDead.g.instanceCount=0;kDeadOn.fill(0);kApps.length=0;kDeadAz=99;kTx=st[0]+st[2]*6;kTz=st[1]+st[3]*6;if(kCargaCam){kTx=kCargaCam[0];kTz=kCargaCam[1];kCargaCam=null}kAz=kAzT=0;kHalf=kHalfT=15;kSlow=false;kPause=false;kVel=1;kArm=null;kAvReset();if(kCargaS){kCargaS.forEach(function(k){kSaid[k]=1});kCargaS=null;kTutOn=false}kCk={k:Math.max(0,kCapDe(kS0-170)),s:kS0,t:4};if(kPtS)for(let j=1;j<kPtS.length;j++)if(kPtS[j]<=kS0+5)kCk.k=j;kReady=true;kUi()}
function kKsel(S){const g=document.getElementById('ksel'),key=S.nSec+'/'+S.mixSec+'/'+S.rifSec+'/'+S.fraSec+'/'+S.pruSec+'/'+(kWag?1:0);if(g.dataset.k===key)return;g.dataset.k=key;g.querySelectorAll('button:not([data-s="-1"])').forEach(function(b){b.remove()});
  for(let k=0;k<S.nSec;k++){const b=document.createElement('button');b.dataset.s=k;b.textContent=kRom(k);b.setAttribute('aria-label',kPelNome(k));g.appendChild(b)}
  if(kWag){const b=document.createElement('button');b.dataset.s=-9;b.dataset.w=1;b.innerHTML='<span class="pc" style="--i:'+K_PC.wagon+'"></span><span class="lb">Comboio</span>';b.setAttribute('aria-label','Comboio');g.appendChild(b)}}
function kUi(){if(!kS)return;const S=kS,man=S.man,cia=man<0&&S.sel<0&&!kWagSel&&!kGrp.length;kCardT=0;kKsel(S);{const pel=S.sel>=0&&man<0&&!kWagSel,fm=pel?S.secForm(S.sel):(kMarcha.on?'marcha':S.form);press(document.getElementById('kform'),document.querySelector('#kform button[data-f="'+fm+'"]'));document.getElementById('kform').classList.toggle('pel',pel);{const bq=document.getElementById('k-form');if(bq){const ic=bq.querySelector('.pi');if(ic)ic.style.setProperty('--i',K_PI[fm]===undefined?0:K_PI[fm]);kLabel(bq,tr(fm==='coluna'?'Coluna':fm==='quadrado'?'Quadrado':fm==='marcha'?'Marcha':'Linha'))}}}press(document.getElementById('kpel'),document.querySelector('#kpel button[data-p="'+S.div+'"]'));press(document.getElementById('kvel'),document.querySelector('#kvel button[data-v="'+kVel+'"]'));
  document.querySelectorAll('#ksel button').forEach(function(b){b.setAttribute('aria-pressed',(b.dataset.w?kWagSel:(man<0&&!kWagSel&&+b.dataset.s===S.sel))?'true':'false')});kBad.forEach(function(q){q.b.setAttribute('aria-pressed',(man<0&&!kWagSel&&+q.b.dataset.s===S.sel)?'true':'false')});
  kRos.forEach(function(q){q.b.setAttribute('aria-pressed',(man<0&&!kWagSel&&+q.b.dataset.s===S.sel)?'true':'false')});if(kRos.cia)kRos.cia.setAttribute('aria-pressed',cia?'true':'false');if(kRos.est)kRos.est.setAttribute('aria-pressed',kGrpEst&&kGrp.length?'true':'false');if(kRos.wag){kRos.wag.setAttribute('aria-pressed',kWagSel?'true':'false');kRos.wag.classList.toggle('so',kWagSel);kRos.wag.classList.toggle('para',kWagHold!==null)}{const rk=(S.sel>=0&&man<0&&!kWagSel&&S.sfil[S.sel])||S.ranks;document.querySelectorAll('#kfil button').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.n===rk?'true':'false')})}
  {const bf=document.getElementById('k-filc'),bv=document.getElementById('k-velc');if(bf){const rk=(S.sel>=0&&man<0&&!kWagSel&&S.sfil[S.sel])||S.ranks,ic=bf.querySelector('.pi');if(ic)ic.style.setProperty('--i',K_PI['f'+rk]===undefined?K_PI.f2:K_PI['f'+rk])}if(bv){const t=kVel===2?'2×':kVel===.5?'0,5×':'1×',lb=bv.querySelector('.lb');if(lb&&lb.textContent!==t)lb.textContent=t;bv.setAttribute('aria-pressed',kVel!==1)}}
  document.getElementById('k-fogo').setAttribute('aria-pressed',S.fire);document.getElementById('k-correr').setAttribute('aria-pressed',S.run);document.getElementById('k-lento').setAttribute('aria-pressed',kSlow);const p=document.getElementById('k-pausa');p.setAttribute('aria-pressed',kPause);kLabel(p,kPause?'Continuar':'Pausar');{const pz=document.getElementById('k-pz');if(pz)pz.setAttribute('aria-pressed',kPause&&!kDlgPause)}kPausaUi();
  const km=document.getElementById('kman');km.hidden=man<0;if(man>=0){const K=S.kind[man],pio=K===CampSim.K.PIO;{const kc=document.getElementById('kcard');if(kc)kc.classList.toggle('pio',pio)}document.getElementById('kman-t').textContent=kPapel(man)+' · vida '+Math.max(0,S.shp[man])+'/'+CampSim.CLS[K].hp;document.getElementById('k-barr').hidden=!pio;document.getElementById('k-trin').hidden=!pio;{const be=document.getElementById('k-esta');if(be){be.hidden=!pio;be.setAttribute('aria-pressed',kFort==='estacas')}}{const bt=document.getElementById('k-tabp');if(bt){bt.hidden=!pio;bt.setAttribute('aria-pressed',kArm==='tabuas')}}
    document.getElementById('k-barr').setAttribute('aria-pressed',kFort==='barricada');{const b=document.getElementById('k-ocup');if(b)b.setAttribute('aria-pressed',kArm==='ocupar')}{const b=document.getElementById('k-tabu');if(b)b.setAttribute('aria-pressed',kArm==='tabuas')}document.getElementById('k-trin').setAttribute('aria-pressed',kFort==='trincheira')}
  document.querySelectorAll('#kesp button').forEach(function(b){b.setAttribute('aria-pressed',(man>=0&&S.kind[man]===+b.dataset.k)?'true':'false')})}
// ---------- a ficha do homem escolhido: retrato, patente, nome, o que faz; "ver mais" abre idade, terra, serviço e estado
let kMore=false,kFaceOf=-2,kCardT=0;
const K_FUNC=['Fuzileiro de linha: atira em fileira e defende-se à baioneta','Comanda a companhia; é dele a ordem de marcha','Chefe de seção: espontão, pistola e a fileira alinhada','Pioneiro: abre portas a machado, ergue barricadas e cava trincheiras','Tambor: marca o passo, a recarga e o combate','Cirurgião: trata os feridos que os companheiros arrastam até ele','Alferes: leva a bandeira do regimento','Alferes: leva a bandeira do rei'],
  K_EST=['em forma','apontando','atirando','recarregando','no corpo a corpo','agarrado por um infectado!','em guarda','arrastando um ferido','tratando um ferido','levantando-se','trabalhando na obra','abrindo a porta','ferido, no chão','morrendo','morto'];
// v66: o nome na língua da terra de cada um (os franceses e os prussianos que se juntaram à companhia)
function kNome(i){const n=kS.snac[i];return n===1?CampSim.NOMES_FR[kS.snm[i]]+' '+CampSim.SOBRENOMES_FR[kS.ssn[i]]:n===2?CampSim.NOMES_PR[kS.snm[i]]+' '+CampSim.SOBRENOMES_PR[kS.ssn[i]]:CampSim.NOMES[kS.snm[i]]+' '+CampSim.SOBRENOMES[kS.ssn[i]]}
// a patente, a terra e o regimento de cada um
function kPat(i){const n=kS.snac[i],r=kS.srk[i];return n===1?(r===2?'Sergent':r===1?'Caporal':trL('Fuzileiro','Fusilier')):n===2?(r===2?'Unteroffizier':trL('Mosqueteiro','Musketeer')):CampSim.PATENTES[r]}
function kTerra(i){const n=kS.snac[i],st=kS.sset[i];if(st>=37&&st<=43)return (CampSim.TERRAS[kS.sor[i]]||'Inglaterra')+' · 95º Rifles';if(st>=44&&st<=50)return (CampSim.TERRAS[kS.sor[i]]||'Inglaterra')+' · Royal Regiment of Artillery';return n===1?(CampSim.TERRAS_FR[kS.sor[i]]||'França')+' · 45º de Linha':n===2?(CampSim.TERRAS_PR[kS.sor[i]]||'Prússia')+' · 25º de Infantaria (Lützow)':CampSim.TERRAS[kS.sor[i]]||'não consta'}
let kPull={},kFaceRT=null,kRos=[],kRosN=-1,kRosW=-1,kRosM=-2,kWagSel=false,kWagHold=null,kDiv=2,kVel=1;   // v72: kVel, a velocidade do jogo (0,5, 1 ou 2)
try{const v=+localStorage.getItem('barricada-div');if(v>=1&&v<=3)kDiv=v}catch(e){}
// v64: quem recebe as ordens. Companhia (com o comboio atrás), um pelotão, um homem ou só o comboio (as carroças param ou
// andam pela estrada até o ponto tocado e esperam; "Reunir" ou a flâmula da companhia fazem voltar a seguir)
function kSelCia(){kGrpLimpa();if(!kS||kS.over)return;kS.sel=-1;kS.man=-1;kWagSel=false;kArm=null;const nj=!kCap2&&kS.junta?kS.junta():0;if(kMarchaJunta(kS)||(kMarcha.on&&nj))kToast(trL('A companhia volta à formação de marcha','The company returns to the march formation'));else if(nj)kToast(trL('A companhia se reúne','The company regroups'));kUi();kTutEv('cia')}
function kSelPel(k){kGrpLimpa();if(!kS||kS.over)return;kS.sel=(kS.sel===k&&kS.man<0&&!kWagSel)?-1:k;kS.man=-1;kWagSel=false;kArm=null;kUi();if(kS.sel===k)kTutEv('pelotao')}
function kSelWag(){kGrpLimpa();if(!kS||kS.over||!kWag)return;kWagSel=!kWagSel;if(kWagSel){kS.sel=-1;kS.man=-1;kArm=null;kToast(trL('Carroças escolhidas: toque na estrada e elas vão até lá. Reunir: voltam a seguir a companhia','Wagons selected: tap the road and they go there. Rally: they follow the company again'))}kUi()}
function kPelNome(k){if(kS&&k===kS.mixSec)return 'Pelotão misto';if(kS&&k===kS.rifSec)return trL('95º Rifles','95th Rifles');if(kS&&k===kS.fraSec)return trL('Pelotão francês','French platoon');if(kS&&k===kS.pruSec)return trL('Pelotão prussiano','Prussian platoon');return k<3?['1º','2º','3º'][k]+' pelotão':K_ROM[k]+' seção'}
// v72: o rótulo curto de cada pelotão (o misto é M)
function kRom(k){return kS&&k===kS.mixSec?'M':kS&&k===kS.rifSec?'95':kS&&k===kS.fraSec?'FR':kS&&k===kS.pruSec?'PR':K_ROM[k]}
function kFace(set,ap){kFaceTo(set,document.getElementById('kc-face'),112,undefined,undefined,undefined,undefined,ap)}
// v63: o rosto de um tipo de homem, num canvas qualquer, em N x N pixels; hh = meia altura do quadro (m), cy = altura do centro
function kFaceTo(set,cvs,N,hh,cy0,rot,el,ap){if(K_KEYED[set]&&!ap)ap=[.35,.22,.15,1];if(!K_KEYED[set])ap=null;if(kFaceRT&&kFaceRT.width!==N){kFaceRT.dispose();kFaceRT=null}if(!kFaceRT)kFaceRT=new THREE.WebGLRenderTarget(N,N,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});
  const U=kUnit(set,false),u=U.u,T=kTabOf(set),F=U.P.fn[T.stand[0]],oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha(),h=hh||(kBan(set)?.4:.33),cy=cy0||1.73;try{F[0](u)}catch(e){}if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);U.piv.rotation.y=rot===undefined?.42:rot;
  kBCam.left=-h;kBCam.right=h;kBCam.top=h;kBCam.bottom=-h;kBCam.updateProjectionMatrix();{const e=el===undefined?.1:el;kBCam.position.set(0,cy+12*Math.sin(e),12*Math.cos(e))}kBCam.lookAt(0,cy,0);renderer.setClearColor(0x000000,0);U.piv.visible=true;renderer.setRenderTarget(kFaceRT);renderer.render(kBScene,kBCam);U.piv.visible=false;
  const b=new Uint8Array(N*N*4);try{renderer.readRenderTargetPixels(kFaceRT,0,0,N,N,b)}catch(e){}renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);cvs.width=N;cvs.height=N;const cx=cvs.getContext('2d'),im=cx.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const sI=((N-1-y)*N+x)*4,d=(y*N+x)*4,a=b[sI+3];if(a<100){im.data[d+3]=0;continue}let r=b[sI]*255/a,g=b[sI+1]*255/a,bl=b[sI+2]*255/a;
    if(ap){if(g>5&&r+bl<g*.18){r=ap[0]*g;bl=ap[2]*g;g=ap[1]*g}else if(bl>5&&r+g<bl*.12){const c=ap[3]>1.5?ap:K_PELE;r=c[0]*bl;g=c[1]*bl;bl=c[2]*bl}}
    im.data[d]=Math.min(255,r);im.data[d+1]=Math.min(255,g);im.data[d+2]=Math.min(255,bl);im.data[d+3]=255}cx.putImageData(im,0,0)}
// a ordem de batalha no alto da tela (v64): a bandeira do Rei (a companhia inteira, com o comboio), uma flâmula por pelotão,
// com a força que lhe resta (amarelo), feridos (vermelho) e se está em combate (a flâmula escurece), e a do comboio
function kRosBuild(S){const box=document.getElementById('kros');box.textContent='';kRos=[];kRosN=S.nSec;kRosW=kWag?1:0;kRosM=S.mixSec+'/'+S.rifSec+'/'+S.fraSec+'/'+S.pruSec;
  const mk=function(cls,html,lab,fn){const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=html;b.setAttribute('aria-label',lab);
    ['pointerdown','pointerup','pointermove'].forEach(function(n){b.addEventListener(n,function(ev){ev.stopPropagation()})});b.addEventListener('click',fn);box.appendChild(b);return b};
  // v72: cada um é um cartão: o emblema (a bandeira do rei, a flâmula com o número, a carroça) e embaixo quantos estão de pé
  kRos.cia=mk('cia','<span class="lb">Cia</span><em class="ct"></em>','Companhia inteira, com o comboio',kSelCia);kRos.ciaCt=kRos.cia.querySelector('.ct');
  kRos.est=mk('pel est','<span>'+trL('EM','HQ')+'</span><i><b></b></i><em class="ct"></em>',trL('Estado-maior: o capitão, as bandeiras, o tambor, o cirurgião e os pioneiros livres, sem os pelotões','Staff: the captain, the colours, the drummer, the surgeon and the free pioneers, without the platoons'),kSelEst);kRos.estCt=kRos.est.querySelector('.ct');kRos.estBar=kRos.est.querySelector('b');kRos.estN=-1;
  for(let k=0;k<S.nSec;k++){const b=mk('pel'+(k===S.mixSec?' mix':k===S.rifSec?' rif':k===S.fraSec?' fra':k===S.pruSec?' pru':''),'<span>'+kRom(k)+'</span><i><b></b></i><em class="ct"></em>',kPelNome(k),function(){kSelPel(k)});b.dataset.s=k;kRos.push({b:b,bar:b.querySelector('b'),ct:b.querySelector('.ct'),n:-1,c:'?'})}
  kRos.wag=kWag?mk('com','<span class="pc" style="--i:'+K_PC.wagon+'"></span><em class="ct"></em>','Comboio de carroças',kSelWag):null;kRos.wagCt=kRos.wag?kRos.wag.querySelector('.ct'):null;
  // v84: o cartão do pioneiro: escolhe o próximo pioneiro de pé (a ficha dele traz as obras e as tábuas)
  kRos.pio=mk('com pio','<span class="pi" style="--i:'+K_PI.k3+'"></span><em class="ct"></em>',trL('Pioneiro: barricada, parapeito, estacas e tábuas','Pioneer: barricade, breastwork, stakes and boards'),kSelPio);kRos.pioCt=kRos.pio.querySelector('.ct');kRos.pioN=-1}
// v91b: quem do estado-maior pode ser mandado agora (de pé, fora das casas e das carroças, sem tratar nem arrastar ninguém; o
// pioneiro só se não estiver numa obra)
function kEstQuem(S){const ST=CampSim.ST,L=[];for(let i=0;i<S.nS;i++){if(S.sec[i]>=0||S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0||S.sin[i])continue;const st=S.ss[i];
  if(st===ST.S_HEAL||st===ST.S_DRAG||st===ST.S_BUILD)continue;if(S.kind[i]===CampSim.K.PIO&&S.sbk[i]>=0)continue;L.push(i)}return L}
function kSelEst(){const S=kS;if(!S||S.over)return;if(kGrpEst&&kGrp.length){kGrpLimpa();kUi();return}kGrpLimpa();const L=kEstQuem(S);
  if(!L.length){kToast(trL('Ninguém do estado-maior pode ir agora','Nobody from the staff can go now'));kUi();return}
  L.forEach(function(i){kGrp.push(i);kGrpS[i]=1});kGrpEst=true;S.man=-1;S.sel=-1;kWagSel=false;kArm=null;kFort=null;kMore=false;
  kToast(kCap2?trL('Estado-maior escolhido: toque no chão para mandá-lo. "Voltar à fila" o traz de volta','Staff selected: tap the ground to send them. "Back to ranks" brings them back'):trL('Estado-maior escolhido: toque no chão para mandá-lo. "Voltar à fila" ou a bandeira da companhia trazem-no de volta','Staff selected: tap the ground to send them. "Back to ranks" or the company flag bring them back'));kGrpUi();kUi()}
function kSelPio(){const S=kS;if(!S||S.over)return;kGrpLimpa();const n=S.nS;let ok=false;for(let q=1;q<=n;q++){const i=((S.man<0?-1:S.man)+q+n)%n;if(S.kind[i]===CampSim.K.PIO&&S.ss[i]<CampSim.ST.S_DOWN&&!S.sdrv[i]){S.man=i;kPan=null;kTx=S.sx[i];kTz=S.sz[i];ok=true;break}}if(!ok)kToast(trL('Não há pioneiro de pé','No pioneer standing'));kWagSel=false;kArm=null;kFort=null;kMore=false;kUi()}
function kRoster(S){const ST=CampSim.ST,n=S.nSec;if(kRosN!==n||kRosW!==(kWag?1:0)||kRosM!==S.mixSec+'/'+S.rifSec+'/'+S.fraSec+'/'+S.pruSec){kRosBuild(S);kUi()}
  const N=new Int16Array(n),Fg=new Int16Array(n),D=new Int16Array(n),T=new Int16Array(n);for(let i=0;i<S.nS;i++){const k=S.sec[i],st=S.ss[i];if(k<0||k>=n)continue;T[k]++;if(st>=ST.S_DYING)continue;if(st===ST.S_DOWN||st===ST.S_PIN){D[k]++;continue}N[k]++;if(st===ST.S_MELEE||st===ST.S_GRAB||st===ST.S_GUARD||st===ST.S_AIM||st===ST.S_FIRE)Fg[k]++}
  let tot=0;for(let k=0;k<n;k++){const q=kRos[k],c='pel'+(k===S.mixSec?' mix':k===S.rifSec?' rif':k===S.fraSec?' fra':k===S.pruSec?' pru':'')+' '+(N[k]===0?'fora':(Fg[k]>N[k]*.3?'luta':'')+(D[k]?' baixa':''));tot+=N[k];if(q.n!==N[k]){q.n=N[k];q.bar.style.width=Math.round(N[k]*100/Math.max(1,T[k]))+'%';q.ct.textContent=N[k]}if(q.c!==c){q.c=c;q.b.className=c}}
  tot=S.alive;if(kRos.ciaCt&&kRos.ciaN!==tot){kRos.ciaN=tot;kRos.ciaCt.textContent=tot}if(kRos.estCt){let ne=0,te=0;for(let i=0;i<S.nS;i++)if(S.sec[i]<0&&!S.sdrv[i]&&!S.sbrd[i]){te++;if(S.ss[i]<ST.S_DOWN)ne++}if(kRos.estN!==ne){kRos.estN=ne;kRos.estCt.textContent=ne;kRos.estBar.style.width=Math.round(ne*100/Math.max(1,te))+'%';kRos.est.classList.toggle('fora',ne===0)}}if(kRos.pioCt){let np=0;for(let i=0;i<S.nS;i++)if(S.kind[i]===3&&S.ss[i]<ST.S_DOWN)np++;if(kRos.pioN!==np){kRos.pioN=np;kRos.pioCt.textContent=np;kRos.pio.classList.toggle('fora',np===0)}}if(kRos.wagCt){const nw=kWag.filter(function(w){return w.alive}).length+'/'+kWag.length;if(kRos.wagN!==nw){kRos.wagN=nw;kRos.wagCt.textContent=nw}}}
function kCard(){const S=kS,i=S?S.man:-1,el=document.getElementById('kcard');if(S)kRoster(S);if(i<0||!S){if(!el.hidden)el.hidden=true;return}el.hidden=false;const K=S.kind[i],sec=S.sec[i],st=S.ss[i],fs=S.sset[i]||(K===7?14:K);{const inf=!!S.sinf[i]&&st<CampSim.ST.S_DYING,a=document.getElementById('k-cirg'),b=document.getElementById('k-dfim');if(a&&a.hidden===inf)a.hidden=!inf;if(b&&b.hidden===inf)b.hidden=!inf}if(kFaceOf!==fs+':'+i){kFaceOf=fs+':'+i;kFace(fs,kAppOf(i))}
  {const T=S.traco(i),an=S.sls[i]?trL('até o fim','to the end'):S.sfg[i]?trL('recuando','falling back'):S.svt[i]>0?trL('pulando','climbing'):S.swd[i]?trL('sem fôlego','out of breath'):S.sme[i]>.55?trL('com medo','afraid'):S.sme[i]>.25?trL('tenso','tense'):trL('firme','steady');
    kHudSet('kc-ia',trL('Fôlego ','Wind ')+kTraco(T[0],.98,1.14)+trL(' Mira ',' Aim ')+kTraco(T[1],-.3,.3)+trL(' Nervo ',' Nerve ')+kTraco(T[2],.42,.66)+' · '+an)}
  kHudSet('kc-rank',tr(kPat(i))+(S.svet[i]===2?trL(' · calejado',' · hardened'):S.svet[i]===1?trL(' · veterano',' · veteran'):''));kHudSet('kc-name',kNomeV(i));kHudSet('kc-role',(S.snac[i]===1?'Francês':S.snac[i]===2?'Prussiano':kPapel(i))+(S.sdrv[i]?' · condutor':sec>=0?' · '+kPelNome(sec):' · estado-maior'));
  const hp=Math.max(0,S.shp[i]),mx=CampSim.CLS[K].hp;let pips='';for(let q=0;q<mx;q++)pips+=q<hp?'◆':'◇';kHudSet('kc-hp',pips);kHudSet('kc-kills',S.skl[i]===1?'1 abate':S.skl[i]+' abates');kHudSet('kc-state',kInfTxt(S,i)+tr(S.sgar[i]&&S.shs[i]>=0&&st<CampSim.ST.S_PIN&&(st===0||st===6)?(S.sst[i]===2?(S.sup[i]>=1?'janela de cima':'na janela'):S.sst[i]===3?'saindo da casa':'indo para a casa'):st===0&&S.smv[i]?'marchando':st===4&&K===3?'a machado':K_EST[st]||''));
  document.getElementById('kc-det').hidden=!kMore;{const kq=document.getElementById('kcard');if(kq)kq.classList.toggle('mais',kMore)}kLabel(document.getElementById('kc-more'),kMore?'Ver menos':'Ver mais');
  if(kMore){kHudSet('kc-d-nome',kNomeV(i));kHudSet('kc-d-idade',S.sage[i]+' anos');kHudSet('kc-d-pat',kPat(i)+' · '+(S.syr[i]?S.syr[i]+(S.syr[i]===1?' ano':' anos')+' de serviço':'recém-alistado'));kHudSet('kc-d-func',S.snac[i]?'Achado no caminho, entrou na companhia. Atira e marcha como os outros':S.srk[i]===1?'Cabo da seção: segura a fileira e substitui o sargento':K_FUNC[K]);kHudSet('kc-d-terra',kTerra(i))}
  const full=document.body.classList.contains('kfull'),bar=document.getElementById('bar-campanha'),bt=full?(bar.classList.contains('more')?bar.offsetHeight+8+'px':''):'8px';if(el.style.bottom!==bt)el.style.bottom=bt}
// o ponto do plano de altura h (o chão, se não vier) debaixo de um ponto da tela
function kRay(cx,cy,h){const r=stage.getBoundingClientRect(),nx=((cx-r.left)/r.width)*2-1,ny=1-((cy-r.top)/r.height)*2;kBV.set(nx,ny,-1).unproject(camK);const ox=kBV.x,oy=kBV.y,oz=kBV.z;kBV.set(nx,ny,1).unproject(camK);
  // v65: com relevo, o raio acha o chão por aproximações (o plano na altura do último ponto achado; as encostas são suaves)
  const dx=kBV.x-ox,dy=kBV.y-oy,dz=kBV.z-oz,fix=h!==undefined||!kHR;let y=fix?(h||0):kTy,x=0,z=0;for(let it=0;it<(fix?1:8);it++){const k=(y-oy)/(dy||-1e-6);x=ox+dx*k;z=oz+dz*k;if(fix)break;const y2=kHgt(x,z);if(Math.abs(y2-y)<.01)break;y=y2}return [x,z]}
function kMarkAt(x,z){kMark.position.set(x,kHgt(x,z)+.06,z);{const g=kGrad(x,z);kMark.rotation.set(-Math.atan(g[1]),0,Math.atan(g[0]))}kMark.visible=true;kMarkT=0}
const K_BLOODMAX=1600;function kSplat(x,z,r){const i=kBloodN%K_BLOODMAX,A=kBlood.A,o=i*16,a=Math.random()*6.283,c=Math.cos(a),sn=Math.sin(a),sx=r*(.7+Math.random()*.6),sz=r*(.45+Math.random()*.5);A[o]=c*sx;A[o+2]=-sn*sx;A[o+8]=sn*sz;A[o+10]=c*sz;kOnGnd(A,o,x,z,.03+(i%9)*.0005);kBloodN++;kBlood.m.count=Math.min(K_BLOODMAX,kBloodN);kBlood.m.instanceMatrix.needsUpdate=true}
// largura da formação de quem está escolhido (para a barra da mira) e a frente que a ordem teria sem arrasto
function kAimW(){const S=kS;if(kFort)return kFort==='trincheira'?3.7:3.1;if(kGrp.length)return Math.max(1,Math.ceil(Math.sqrt(kGrp.length*2)))*.8;if(S.man>=0)return .7;if(S.sel>=0)return S.secW(S.sel);let m=0;for(let k=0;k<S.nSec;k++)if(!S.secOwn[k])m++;return S.form==='linha'?m*S.secW():S.form==='coluna'?(S.ranks+1)*.75+.5:Math.ceil(m/4)*S.secW()+3.2}
// v86: o que a mira mostra: [largura, fundo, desvio de lado, desvio de fundo] das vagas de quem vai receber a ordem, medido nas vagas de agora
function kAimBox(){const S=kS;if(kFort)return [kAimW(),1,0,0];if(kGrp.length){const w=kAimW(),nf=Math.max(1,Math.round(w/.8));return [w,Math.max(.8,Math.ceil(kGrp.length/nf)*.9),0,0]}if(S.man>=0)return [.7,.7,0,0];
  const sel=S.sel,own=sel>=0&&S.secOwn[sel],f=own?S.secf[sel]:S.gf,ax=own?S.sax[sel]:S.ax,az=own?S.saz[sel]:S.az,Fx=Math.sin(f),Fz=Math.cos(f),Rx=Fz,Rz=-Fx;let l0=1e9,l1=-1e9,d0=1e9,d1=-1e9,n=0;
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN||S.sown[i]||S.shs[i]>=0)continue;const sc=S.sec[i];if(sel>=0?sc!==sel:(sc<0||S.secOwn[sc]))continue;const ex=S.slx[i]-ax,ez=S.slz[i]-az,l=ex*Rx+ez*Rz,d=ex*Fx+ez*Fz;if(l<l0)l0=l;if(l>l1)l1=l;if(d<d0)d0=d;if(d>d1)d1=d;n++}
  if(!n)return [Math.max(2.4,kAimW()),1.6,0,0];const cen=sel<0||own;return [l1-l0+.7,d1-d0+.7,cen?(l0+l1)/2:0,cen?(d0+d1)/2:0]}
function kAimSet(){const B=kAimBox(),W=B[0],D=B[1],len=Math.max(1.5,Math.min(4.5,W*.28));kAim.bar.scale.x=W;kAim.bar.position.set(B[2],0,B[3]+D/2);kAim.pe.scale.set(W,D,1);kAim.pe.position.set(B[2],-.02,B[3]);kAim.seta.scale.set(W,1,len);kAim.seta.position.set(B[2],0,B[3]+D/2+.35)}
function kAimF(p){const S=kS,i=S.man;if(kFort)return kObraFrente(S,p[0],p[1]);if(kGrp.length){const c=kGrpCentro(S);return Math.atan2(p[0]-c[0],p[1]-c[1])}if(i>=0)return Math.atan2(p[0]-S.sx[i],p[1]-S.sz[i]);if(S.sel>=0&&S.secOwn[S.sel]){const dx=p[0]-S.sax[S.sel],dz=p[1]-S.saz[S.sel];return dx*dx+dz*dz>4?Math.atan2(dx,dz):S.secf[S.sel]}const dx=p[0]-S.ax,dz=p[1]-S.az;return dx*dx+dz*dz>9?Math.atan2(dx,dz):S.gf}
// ---------- v83: ESCOLHER POR QUADRO. O botão Escolher arma o modo; arrastar o dedo abre um quadro na tela e quem está dentro
// dele (de pé, fora das casas e das carroças) passa a ser um grupo: o toque no chão manda só esses homens, que se arrumam em
// fileiras curtas de frente para onde vão (segurar e arrastar vira a frente). Voltar à fila devolve-os aos pelotões
let kSelM=false,kGrp=[],kBox=null,kGrpEst=false;const kGrpS=new Uint8Array(CampSim.MAXS);
function kBoxDraw(){const el=kEl('kbox');if(!el)return;if(!kBox){el.hidden=true;return}const r=stage.getBoundingClientRect(),b=kBox;el.hidden=false;el.style.left=(Math.min(b.x0,b.x1)-r.left)+'px';el.style.top=(Math.min(b.y0,b.y1)-r.top)+'px';el.style.width=Math.abs(b.x1-b.x0)+'px';el.style.height=Math.abs(b.y1-b.y0)+'px'}
function kGrpLimpa(){kGrpEst=false;if(!kGrp.length&&!kSelM)return;kGrp.length=0;kGrpS.fill(0);kSelM=false;kBox=null;kBoxDraw();kGrpUi()}
function kGrpVivos(S){const ST=CampSim.ST;let m=0;for(let k=0;k<kGrp.length;k++){const i=kGrp[k];if(S.ss[i]<ST.S_DOWN&&!S.sdrv[i])kGrp[m++]=i;else kGrpS[i]=0}kGrp.length=m;return m}
function kGrpCentro(S){let x=0,z=0;kGrp.forEach(function(i){x+=S.sx[i];z+=S.sz[i]});const n=kGrp.length||1;return [x/n,z/n]}
function kGrpPega(b){const S=kS,ST=CampSim.ST,r=stage.getBoundingClientRect(),W=r.width,H=r.height,x0=Math.min(b.x0,b.x1)-r.left,x1=Math.max(b.x0,b.x1)-r.left,y0=Math.min(b.y0,b.y1)-r.top,y1=Math.max(b.y0,b.y1)-r.top;
  kGrpEst=false;kGrp.length=0;kGrpS.fill(0);if(x1-x0<14&&y1-y0<14){kToast(trL('Escolher: arraste o dedo para abrir o quadro','Select: drag your finger to open the box'));return}
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0||S.sin[i])continue;const gy=kHgt(S.sx[i],S.sz[i]);kBV.set(S.sx[i],gy+.9,S.sz[i]).project(camK);if(kBV.z>1)continue;const fx=(kBV.x*.5+.5)*W,fy=(.5-kBV.y*.5)*H;
    if(fx<x0||fx>x1||fy<y0||fy>y1)continue;kGrp.push(i);kGrpS[i]=1}
  if(kGrp.length){S.man=-1;S.sel=-1;kWagSel=false;kArm=null;kFort=null;kToast(kGrp.length+trL(kGrp.length>1?' homens escolhidos: toque no chão para mandá-los':' homem escolhido: toque no chão para mandá-lo',kGrp.length>1?' men selected: tap the ground to send them':' man selected: tap the ground to send him'))}
  else kToast(trL('Ninguém dentro do quadro','No one inside the box'));kUi()}
function kGrpOrdem(S,x,z,f){const ST=CampSim.ST,n=kGrpVivos(S);if(!n){kGrpUi();return}kTutEv('quadro');const c=kGrpCentro(S);if(f===undefined){const dx=x-c[0],dz=z-c[1];f=dx*dx+dz*dz>1?Math.atan2(dx,dz):S.sf[kGrp[0]]}
  const F=[Math.sin(f),Math.cos(f)],R=[F[1],-F[0]],cols=Math.max(1,Math.ceil(Math.sqrt(n*2))),L=kGrp.map(function(i){return [i,(S.sx[i]-c[0])*F[0]+(S.sz[i]-c[1])*F[1],(S.sx[i]-c[0])*R[0]+(S.sz[i]-c[1])*R[1]]});
  L.sort(function(a,b){return b[1]-a[1]});
  for(let r=0;r*cols<n;r++){const row=L.slice(r*cols,Math.min(n,(r+1)*cols));row.sort(function(a,b){return a[2]-b[2]});row.forEach(function(q,k){const i=q[0],u=(k-(row.length-1)/2)*.8,v=-r*1.0;
      S.satk[i]=-1;S.sown[i]=1;S.sbk[i]=-1;S.slx[i]=x+R[0]*u+F[0]*v;S.slz[i]=z+R[1]*u+F[1]*v;S.slf[i]=f;if(S.ss[i]===ST.S_BUILD)S.ss[i]=ST.S_FORM})}
  S.reslot();kMarkAt(x,z)}
function kGrpFila(){const S=kS;if(S)kGrp.forEach(function(i){if(S.ss[i]<CampSim.ST.S_DOWN&&S.shs[i]<0)S.release(i)});kGrpLimpa();kUi()}
function kGrpUi(){const el=kEl('kgrp'),bt=kEl('k-esc');if(bt)bt.setAttribute('aria-pressed',String(kSelM));if(!el)return;const S=kS,n=S&&kGrp.length?kGrpVivos(S):0,on=n>0&&tab==='campanha'&&!S.over;if(el.hidden===on)el.hidden=!on;
  if(on){const t=(kGrpEst?trL('Estado-maior','Staff')+' · ':'')+n+' '+trL(n>1?'homens':'homem',n>1?'men':'man'),e=kEl('kgrp-t');if(e.textContent!==t)e.textContent=t}document.body.classList.toggle('kescolhe',kSelM)}
// toques: arrastar move a câmera; tocar num homem escolhe-o, numa casa manda revistar, no chão dá a ordem de marcha;
// tocar e SEGURAR no chão abre a mira — arrastar o dedo a partir dali vira a frente da formação para esse lado
function kPointer(kind,e){if(!kS)return;
  if(kSelM){if(kind==='down'){kBox={x0:e.clientX,y0:e.clientY,x1:e.clientX,y1:e.clientY};kBoxDraw()}else if(kind==='move'){if(kBox){kBox.x1=e.clientX;kBox.y1=e.clientY;kBoxDraw()}}else if(kind==='up'){const b=kBox;kBox=null;kBoxDraw();kSelM=false;if(b)kGrpPega(b);kGrpUi()}return}
  if(kind==='down'){kPan=null;const d=kDrag={x:e.clientX,y:e.clientY,tx:kTx,tz:kTz,t:performance.now(),pan:false,hold:false,f:undefined,p:null};
    setTimeout(function(){if(kDrag!==d||d.pan||pinch||kS.over)return;d.hold=true;d.p=kRay(d.x,d.y);kAim.position.set(d.p[0],kHgt(d.p[0],d.p[1])+.1,d.p[1]);kAimSet();kAim.rotation.y=kAimF(d.p);kAim.visible=true;try{if(navigator.vibrate)navigator.vibrate(10)}catch(_){}},240);return}
  if(!kDrag)return;const dx=e.clientX-kDrag.x,dy=e.clientY-kDrag.y;
  if(kind==='move'){if(kDrag.hold){const p=kRay(e.clientX,e.clientY),ex=p[0]-kDrag.p[0],ez=p[1]-kDrag.p[1];if(ex*ex+ez*ez>1.2){kDrag.f=Math.atan2(ex,ez);kAim.rotation.y=kDrag.f}return}
    if(!kDrag.pan&&Math.hypot(dx,dy)>9)kDrag.pan=true;if(kDrag.pan){const mpp=2*kHalf/Math.max(1,stage.clientHeight),sa=Math.sin(kAz),ca=Math.cos(kAz),se=Math.sin(K_EL);
      kTx=kDrag.tx-ca*dx*mpp-sa*dy*mpp/se;kTz=kDrag.tz+sa*dx*mpp-ca*dy*mpp/se;const H=kS.HALF+(kMap.real?0:20);kTx=Math.max(-H,Math.min(H,kTx));kTz=Math.max(-H,Math.min(H,kTz))}return}
  if(kind==='up'&&kDrag.hold){const S=kS,p=kDrag.p,f=kDrag.f;kAim.visible=false;if(!S.over){if(kFort)kObraPede(S,p[0],p[1],f,kObraTipo(kFort));else if(kGrp.length)kGrpOrdem(S,p[0],p[1],f);else if(kArm&&S.man>=0){if(kObraPaga(S,kObraTipo(kArm)))S.build(S.man,p[0],p[1],f===undefined?S.gf:f,kObraTipo(kArm));kArm=null;kUi()}else{kOrdem(S,p[0],p[1],f);kTutEv(f===undefined?'marcha':'frente')}kMarkAt(p[0],p[1])}kDrag=null;return}
  // soltar sem arrastar: em cima de um homem, escolhe-o; no chão, ordem de marcha (ou a obra do pioneiro, se foi pedida)
  if(kind==='up'&&!kDrag.pan&&performance.now()-kDrag.t<600&&!kS.over){const S=kS,p=kRay(e.clientX,e.clientY);
    if(kFort){kToast(trL('Segure o dedo no lugar da obra e arraste para a direção','Hold your finger where the work goes and drag towards its facing'));kDrag=null;return}
    if(kGrp.length){kGrpOrdem(S,p[0],p[1],undefined);kMarkAt(p[0],p[1]);kDrag=null;return}
    if(!kArm&&S.man>=0){const w=S.pickDown(p[0],p[1],.8);if(w>=0&&w!==S.man&&S.rescue(S.man,w)){kToast('Socorrer '+kNome(w));kMarkAt(S.sx[w],S.sz[w]);kDrag=null;return}}if(!kArm){const im=kPickMan(e.clientX,e.clientY);if(im>=0){S.man=im;kWagSel=false;kMore=false;kUi();kDrag=null;kTutEv('homem');return}}
    // v66: Ocupar armado: a casa tocada recebe a guarnição (ou, se já tem, ela sai)
    if(kArm==='tabuas'){const hi=S.houseAt(p[0],p[1]);kArm=null;if(hi<0)kToast('Tábuas: toque numa casa');else kTabPede(S,hi);kUi();kDrag=null;return}
    if(kArm==='ocupar'){const hi=S.houseAt(p[0],p[1]);kArm=null;if(hi<0){const ks=S.seteiraPerto?S.seteiraPerto(p[0],p[1],3.5):-1;
        if(ks<0)kToast(trL('Ocupar: toque numa casa ou num muro com seteiras','Occupy: tap a house or a loopholed wall'));else if(S.seteiraN(p[0],p[1])){const n=S.seteiraSai(p[0],p[1]);kToast(trL('Saem das seteiras: ','Leaving the loopholes: ')+n)}
        else{const n=S.seteiraOcupa(p[0],p[1]);kToast(n?trL('Nas seteiras: ','At the loopholes: ')+n+trL(n>1?' homens':' homem',n>1?' men':' man'):trL('Ninguém livre para as seteiras','Nobody free for the loopholes'));if(n)kMarkAt(p[0],p[1])}}
      else if(!S.H[hi].posts.length)kToast(trL('Esta casa não tem janelas para atirar','This house has no windows to fire from'));
      else if(S.garrisonN(hi)&&(S.sel<0&&S.man<0?true:S.man>=0?S.shs[S.man]===hi:S.garrisonSec(hi,S.sel)>0)){const n=S.sel>=0&&S.man<0?S.ungarrison(hi,S.sel):S.ungarrison(hi);kToast(trL('Saem da casa: ','Leaving the house: ')+n+trL(n>1?' homens':' homem',n>1?' men':' man'))}
      else if(!S.garrisonLivres(hi))kToast(trL('A casa está cheia: ','The house is full: ')+S.garrisonN(hi)+trL(' homens lá dentro',' men inside'));
      else{const n=S.garrison(hi),lv=S.garrisonLivres(hi);kToast(n?trL('Ocupar a casa: ','Occupy the house: ')+n+trL(n>1?' homens':' homem',n>1?' men':' man')+(lv?trL(' (ainda cabem ',' (room for ')+lv+trL(')',' more)'):trL(' (casa cheia)',' (house full)')):trL('Ninguém livre para ocupar a casa','Nobody free to occupy the house'));if(n)kMarkAt(S.H[hi].x,S.H[hi].z);if(n&&!kTabDica){kTabDica=1;setTimeout(function(){kToast(trL('Para reforçar as janelas: toque no cartão do machado, escolha Tábuas e toque na casa','To reinforce the windows: tap the axe card, pick Boards and tap the house'))},3200)}}kUi();kDrag=null;return}
    if(kWagSel&&kWag&&kWP&&kWagTap(p,-1)){kDrag=null;kUi();return}if(kWagSel&&kWag&&kWP){const q=kWP.rotaPerto(p[0]+kOx,p[1]+kOz),s0=Math.min(q[0],kProg+12);kWagHold=s0;const r=kWP.rotaEm(s0);kMarkAt(r[0]-kOx,r[1]-kOz);kToast(q[1]>25?'Comboio: as carroças só andam pela estrada; vão até o ponto mais perto':'Comboio: as carroças vão até ali e esperam');kUi();kDrag=null;return}
    if(kArm&&S.man>=0){const zi=S.nearestZ(p[0],p[1],45,0,9),f=zi>=0?Math.atan2(S.zx[zi]-p[0],S.zz[zi]-p[1]):S.gf;if(kObraPaga(S,kObraTipo(kArm)))S.build(S.man,p[0],p[1],f,kObraTipo(kArm));kArm=null;kMarkAt(p[0],p[1]);kUi()}
    else{const i=-1,hi=S.houseAt(p[0],p[1]);if(i>=0){S.man=i;kArm=null;kMore=false;kUi()}
      else if(kTapFerido(S,p[0],p[1])){}
      else if(kWagTap(p,S.man)){}
      else if(S.man>=0&&S.pickDown(p[0],p[1],1.1)>=0){const w=S.pickDown(p[0],p[1],1.1);if(S.rescue(S.man,w))kToast('Socorrer '+kNome(w));kMarkAt(S.sx[w],S.sz[w])}
      else if(S.man>=0&&S.pickZ(p[0],p[1],Math.max(.9,kHalf*.07))>=0){const zi=S.pickZ(p[0],p[1],Math.max(.9,kHalf*.07));if(S.attack(S.man,zi))kToast(kNome(S.man)+': atacar');kMarkAt(S.zx[zi],S.zz[zi])}
      else if(S.band.length&&kBandToque(S,p[0],p[1])){}
      else if(S.man>=0&&kSaqToque(S,S.pickCorpo(p[0],p[1],.9))){}
      else if(hi>=0&&!S.H[hi].looted){const n=S.search(hi);if(n)kTutEv('casa');kToast(n?'Revistar a casa: '+n+(n>1?' homens':' homem'):'Ninguém livre para revistar a casa');kMarkAt(S.H[hi].x,S.H[hi].z)}else if(hi>=0){kToast('Casa já revistada')}else{kOrdem(S,p[0],p[1]);kMarkAt(p[0],p[1]);kTutEv('marcha')}}}kDrag=null}
// os marcadores por cima das seções (e o da companhia, junto à bandeira): tocar num deles escolhe quem recebe as ordens
const kBV=new THREE.Vector3();
// v64: escolher um homem pelo desenho dele na tela. O toque vale no corpo inteiro (dos pés à cabeça), não só no ponto do chão;
// entre os que cabem, o de corpo mais perto do dedo; os do pelotão escolhido têm preferência. Condutores e caídos ficam de fora
// v65: o relevo. kHgt(x, z) é a altura do chão (a grade de 4 m da janela, bilinear, a mesma do chão desenhado); kGrad dá
// o declive, para as manchas e os círculos deitarem na encosta; kOnGnd põe uma dessas peças chatas no chão
let kHR=null,kTy=0;const kG2=[0,0];
function kHgt(x,z){const R=kHR;if(!R)return 0;let a=(x-R.x0)/R.s,b=(z-R.z0)/R.s;a=a<0?0:a>R.n-1.001?R.n-1.001:a;b=b<0?0:b>R.m-1.001?R.m-1.001:b;const i=a|0,j=b|0,fx=a-i,fz=b-j,h=R.h,n=R.n,k=j*n+i;return (h[k]*(1-fx)+h[k+1]*fx)*(1-fz)+(h[k+n]*(1-fx)+h[k+n+1]*fx)*fz}
function kGrad(x,z,o){o=o||kG2;if(!kHR){o[0]=o[1]=0;return o}o[0]=(kHgt(x+1.5,z)-kHgt(x-1.5,z))/3;o[1]=(kHgt(x,z+1.5)-kHgt(x,z-1.5))/3;return o}
function kOnGnd(A,o,x,z,dy,y0){A[o+12]=x;A[o+14]=z;if(y0!==undefined){A[o+13]=y0+dy;A[o+1]=A[o+9]=0;return}A[o+13]=kHgt(x,z)+dy;if(kHR){const g=kGrad(x,z);A[o+1]=g[0]*A[o]+g[1]*A[o+2];A[o+9]=g[0]*A[o+8]+g[1]*A[o+10]}}
// dentro de uma casa vale o soalho dela (a casa subiu inteira para a altura do chão no seu centro)
function kSobe(u,h0,hw){const sm=function(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};let p,y,f;
  if(u<.15){p=.05*sm(0,.15,u);y=h0;f=0}else if(u<.3){p=.05+.2*sm(.15,.3,u);y=h0+(Math.max(h0,hw-.95)-h0)*sm(.15,.3,u);f=1}else if(u<.45){p=.25+.15*sm(.3,.45,u);y=Math.max(h0,hw-.95)+(hw-.55-Math.max(h0,hw-.95))*sm(.3,.45,u);f=2}
  else if(u<.6){p=.4+.15*sm(.45,.6,u);y=hw-.55+.55*sm(.45,.6,u);f=3}else if(u<.72){p=.55+.15*sm(.6,.72,u);y=hw;f=4}else if(u<.85){const t=(u-.72)/.13;p=.7+.2*t;y=hw*(1-t*t);f=5}else{p=.9+.1*sm(.85,1,u);y=0;f=u<.95?6:7}
  return [p,Math.max(0,y),f]}
function kHin(k){const c=kMap&&kMap.casas[k-1];return c&&c.h0||0}
function kPickMan(cx,cy){const S=kS,r=stage.getBoundingClientRect(),W=r.width,H=r.height,x0=cx-r.left,y0=cy-r.top,ST=CampSim.ST;let best=-1,bd=1e9;
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN||S.sdrv[i])continue;const gy=kHgt(S.sx[i],S.sz[i]);kBV.set(S.sx[i],gy,S.sz[i]).project(camK);if(kBV.z>1)continue;const fx=(kBV.x*.5+.5)*W,fy=(.5-kBV.y*.5)*H;
    kBV.set(S.sx[i],gy+1.85,S.sz[i]).project(camK);const hy=(.5-kBV.y*.5)*H,hgt=Math.max(8,fy-hy),hw=Math.max(12,hgt*.3),pad=Math.max(7,hgt*.14);
    if(x0<fx-hw||x0>fx+hw||y0<hy-pad||y0>fy+pad)continue;const my=(fy+hy)/2,d=Math.hypot((x0-fx)/hw,(y0-my)/(hgt*.5+pad))*(S.sel>=0&&S.sec[i]===S.sel?.75:1);if(d<bd){bd=d;best=i}}
  return best}
let kBadTop=30;
function kBadges(S){const box=document.getElementById('kbad'),NS=S.nSec;if(kBad.length!==NS+1||kBad.key!==NS+'/'+S.mixSec){box.textContent='';kBad.length=0;kBad.key=NS+'/'+S.mixSec;for(let k=0;k<=NS;k++){const b=document.createElement('button');b.type='button';if(k===NS){b.className='cia';b.innerHTML=K_SV(K_IC.k6);b.setAttribute('aria-label','Companhia inteira')}else{b.textContent=kRom(k);b.setAttribute('aria-label',kPelNome(k));if(k===S.mixSec)b.classList.add('mix')}
      b.dataset.s=k===NS?-1:k;['pointerdown','pointerup','pointermove'].forEach(function(n){b.addEventListener(n,function(ev){ev.stopPropagation()})});
      b.addEventListener('click',function(){const s=+b.dataset.s;if(s<0)kSelCia();else kSelPel(s)});box.appendChild(b);kBad.push({b:b,x:-9999,y:-9999,on:true})}kUi()}
  // v62: as bandeirinhas do mundo não sobem por cima do HUD do alto (a ordem de batalha marca onde ele acaba)
  if(!(kFrame%30)){const st=stage.getBoundingClientRect();kBadTop=30;['khud','kros'].forEach(function(id){const ro=document.getElementById(id);if(ro&&!ro.hidden){const r=ro.getBoundingClientRect();if(r.height>0&&r.bottom<st.top+st.height*.5)kBadTop=Math.max(kBadTop,r.bottom-st.top+22)}})}
  const W=stage.clientWidth,H=stage.clientHeight,X=new Float32Array(NS+1),Z=new Float32Array(NS+1),N=new Int16Array(NS+1);for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN||S.sown[i]||S.sdrv[i])continue;const k=S.sec[i]<0||S.sec[i]>=NS?NS:S.sec[i];X[k]+=S.sx[i];Z[k]+=S.sz[i];N[k]++}
  box.classList.toggle('sm',kHalf>24);for(let k=0;k<=NS;k++){const q=kBad[k];let on=N[k]>0&&!S.over&&(k===NS||kHalf<46),x=0,y=0;if(on){kBV.set(X[k]/N[k],(k===NS?4.6:2.9)+kHgt(X[k]/N[k],Z[k]/N[k]),Z[k]/N[k]).project(camK);x=Math.round((kBV.x*.5+.5)*W);y=Math.round((.5-kBV.y*.5)*H);const vz=kBV.z;if(vz<1)y=kBadSobe(S,x,y,q.b,k===NS);on=vz<1&&x>-20&&x<W+20&&y>kBadTop&&y<H+20}
    if(on!==q.on){q.on=on;q.b.style.display=on?'':'none'}if(on&&(x!==q.x||y!==q.y)){q.x=x;q.y=y;q.b.style.transform='translate('+x+'px,'+y+'px)'}}}
// densidade de pixels do cenário igual à das figuras: a cena é desenhada com tantas linhas quantas as figuras têm de
// texels naquela distância (de perto fica tudo em pixels grossos, cenário e homens no mesmo grão)
function kPixScale(h){if(!CFG.pix)return 1;const rows=2*kHalf*K_CW/(2*K_HALF)*.7;return Math.max(.1,Math.min(1,Math.floor(rows/24)*24/Math.max(1,h)))}
// ---------- fumaça, clarões e brasas (v55): pontos que nascem pequenos, crescem, sobem, derivam com o vento e se desfazem
// em pontilhado (no mesmo grão de pixel do resto da cena); os clarões e as brasas são pontos quentes de vida curta
const K_SMAX=2600;let kSm=null;
function kSmokeInit(){const g=new THREE.BufferGeometry(),P=new Float32Array(K_SMAX*3),D=new Float32Array(K_SMAX*4),aP=new THREE.BufferAttribute(P,3),aD=new THREE.BufferAttribute(D,4);aP.setUsage(THREE.DynamicDrawUsage);aD.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',aP);g.setAttribute('aD',aD);
  const U={uPx:{value:600}},m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:'attribute vec4 aD;uniform float uPx;varying float vA;varying float vS;varying float vH;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=max(1.0,aD.x*uPx);vA=aD.y;vS=aD.z;vH=aD.w;}',
    // v67: a fumaça é transparente de verdade (o pontilhado fazia um xadrez fixo na tela, que parecia defeito de desenho);
    // a opacidade anda em degraus, no mesmo espírito de pixel do resto; o clarão continua sólido
    fragmentShader:'varying float vA;varying float vS;varying float vH;void main(){vec2 q=gl_PointCoord-0.5;float d=length(q);if(d>0.5)discard;float a=vA*smoothstep(0.5,0.12,d);'+
      'if(vH>0.5){if(a<0.3)discard;a=1.0;}else{a=floor(a*7.0+0.35)/7.0*0.8;if(a<0.01)discard;}'+
      'vec3 sm=vec3(vS)*(0.8+0.34*(0.5-q.y))*vec3(1.0,0.985,0.96);vec3 ht=vec3(1.0,0.62,0.2)+vec3(0.0,0.36,0.6)*clamp(1.0-d*2.6,0.0,1.0);gl_FragColor=vec4(mix(sm,ht,step(0.5,vH)),a);}'}));
  m.frustumCulled=false;m.renderOrder=5;kScene.add(m);kSm={m:m,P:P,D:D,aP:aP,aD:aD,U:U,i:0,V:new Float32Array(K_SMAX*3),Q:new Float32Array(K_SMAX*7)}}
// nasce um ponto: lugar, velocidade, vida, tamanho inicial e final, opacidade, tom de cinza (0 a 1), quente (1 = clarão ou brasa)
function kPuff(x,y,z,vx,vy,vz,life,s0,s1,a0,shade,heat,rise){const k=kSm.i++%K_SMAX,P=kSm.P,V=kSm.V,Q=kSm.Q;P[k*3]=x;P[k*3+1]=y;P[k*3+2]=z;V[k*3]=vx;V[k*3+1]=vy;V[k*3+2]=vz;Q[k*7]=0;Q[k*7+1]=life;Q[k*7+2]=s0;Q[k*7+3]=s1;Q[k*7+4]=a0;Q[k*7+5]=heat?1:0;Q[k*7+6]=rise===undefined?.35:rise;kSm.D[k*4+2]=shade;kSm.D[k*4+3]=heat?1:0}
function kSmokeStep(dt,pxh){const P=kSm.P,V=kSm.V,Q=kSm.Q,D=kSm.D,dr=Math.exp(-2.6*dt);for(let k=0;k<K_SMAX;k++){const o=k*7,L=Q[o+1];if(L<=0)continue;const t=Q[o]+=dt;if(t>=L){Q[o+1]=0;D[k*4]=0;D[k*4+1]=0;continue}
    const u=t/L,h=Q[o+5];V[k*3]*=dr;V[k*3+2]*=dr;if(!h)V[k*3+1]+=(Q[o+6]-V[k*3+1])*Math.min(1,dt*1.2);P[k*3]+=(V[k*3]+(h?0:.45*u))*dt;P[k*3+1]+=V[k*3+1]*dt;P[k*3+2]+=(V[k*3+2]+(h?0:.16*u))*dt;D[k*4]=Q[o+2]+(Q[o+3]-Q[o+2])*Math.sqrt(u);D[k*4+1]=Q[o+4]*(h?1-u*u:Math.pow(1-u,1.3))}
  kSm.aP.needsUpdate=true;kSm.aD.needsUpdate=true;kSm.U.uPx.value=pxh}
// v79: o tiro de canhão: clarão grande, a nuvem de pólvora que cobre a peça e o estrondo
function kCanhaoFx(x,z,f){const fx=Math.sin(f),fz=Math.cos(f),gy=kHgt(x,z),mx=x+fx*1.9,mz=z+fz*1.9,my=.75+gy,R=Math.random;kPuff(mx,my,mz,fx*4,0,fz*4,.12,1.2,2.2,1,1,1);kPuff(mx+fx*.6,my,mz+fz*.6,fx*9,0,fz*9,.09,.8,1.4,1,1,1);
  for(let q=0;q<26;q++){const sp=2+R()*9,j=2.4;kPuff(mx,my,mz,fx*sp+(R()-.5)*j,.1+R()*.5,fz*sp+(R()-.5)*j,8+R()*8,.5+R()*.3,3+R()*2.5,.9,.86+R()*.1,0,.08+R()*.1)}
  try{SND.play('canhao',Math.min(1,kVol(x,z)*1.6),.95+R()*.1)}catch(er){}}
// o tiro: o clarão na boca do cano, o sopro de fumaça para a frente e a fumacinha da caçoleta
function kShot(x,z,f,pistol){const fx=Math.sin(f),fz=Math.cos(f),mx=x+fx*1.05,mz=z+fz*1.05,gy=kHgt(x,z),my=(pistol?1.35:1.42)+gy;kPuff(mx,my,mz,fx*2,0,fz*2,.07,.5,.85,1,1,1);kPuff(mx+fx*.3,my,mz+fz*.3,fx*5,0,fz*5,.05,.3,.5,1,1,1);
  // v77: a nuvem da pólvora negra: um jato grosso para a frente que abre e fica pairando à altura da cabeça por uns dez segundos
  const n=pistol?4:11,R=Math.random;for(let q=0;q<n;q++){const sp=1+R()*4.2,j=.7;kPuff(mx,my,mz,fx*sp+(R()-.5)*j,.08+R()*.35,fz*sp+(R()-.5)*j,5+R()*6,.25+R()*.15,1.5+R()*1.6,.86,.86+R()*.1,0,.1+R()*.12)}
  if(!pistol)for(let q=0;q<3;q++){const a=.6+q*1.1+R()*.5;kPuff(x+fx*a+(R()-.5)*.6,my-.1+R()*.3,z+fz*a+(R()-.5)*.6,fx*.5+(R()-.5)*.3,.04,fz*.5+(R()-.5)*.3,10+R()*7,.8,3+R()*1.6,.5,.9,0,.05)}
  kPuff(x+fx*.25,1.5+gy,z+fz*.25,(Math.random()-.5)*.4,.9,(Math.random()-.5)*.4,1.6,.12,.5,.6,.9,0)}
const K_HV={};function kHudSet(id,v,box){if(K_HV[id]===v)return;K_HV[id]=v;document.getElementById(id).textContent=v;if(box)document.getElementById(box).hidden=!v}
// volume de um som conforme a distância ao centro da tela e o zoom
function kVol(x,z){return Math.min(1,1/(1+Math.hypot(x-kTx,z-kTz)/16))*Math.max(.35,Math.min(1.3,14/kHalf))}
let kSndT=0,kDrumT=0,kStepV=0,kBell=false;
// sons de fundo da campanha: gemidos dos infectados perto, o tambor e os passos da marcha, os corvos no campo da batalha, o sino da vila
// v73: enquanto a tela de carregamento está de pé, silêncio (os ambientes entram quando ela começa a sumir)
function kSounds(dt,S){if(kLoadOn&&!kEl('kload').classList.contains('sai')){SND.amb({});return}kSndT-=dt;if(kSndT<=0){kSndT=1.1+Math.random()*2.2;let n=0,bx=0,bz=0,bd=1e9;for(let i=0;i<S.nZ;i+=3){const st=S.zs[i];if(st>=CampSim.ST.Z_DYING||(S.zin[i]&&!S.H[S.zin[i]-1].open))continue;const d=Math.hypot(S.zx[i]-kTx,S.zz[i]-kTz);if(d<40){n++;if(d<bd){bd=d;bx=S.zx[i];bz=S.zz[i]}}}
    if(n)SND.play('zumbi'+(1+Math.floor(Math.random()*5)),kVol(bx,bz)*Math.min(1,.35+n*.06),.8+Math.random()*.35);
    const cb=Math.hypot(kTx-kCrows.x,kTz-kCrows.z);if(cb<60&&Math.random()<.5)SND.play('corvos',.5*Math.max(0,1-cb/60),0,24);
    if(Math.random()<.12)SND.play('rangido',.16+Math.random()*.12,.8+Math.random()*.3,30);
    if(kMap.real){if(S.cap>=0)kMap.sinos.forEach(function(b){if(!kRung.has(b[2])&&Math.hypot(S.sx[S.cap]-b[0],S.sz[S.cap]-b[1])<75){kRung.add(b[2]);SND.play('sino',.5,1);if(!kSinoDica){kSinoDica=1;kToast(trL('Uma igreja: leve um homem até ela e toque o sino para atrair os infectados para lá','A church: take a man to it and ring the bell to draw the infected there'))}}})}
    else if(!kBell&&S.cap>=0&&Math.hypot(S.sx[S.cap]-kMap.roadX(-14),S.sz[S.cap]+14)<40){kBell=true;SND.play('sino',.5,1)}}
  // a marcha: quantos andam; o tambor bate o passo se o tamborista estiver de pé
  let mv=0,dr=false;for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN)continue;if(S.smv[i])mv++;if(S.kind[i]===4)dr=true}const vz=Math.max(.3,Math.min(1.2,14/kHalf))*kVol(S.ccx||0,S.ccz||0);
  kDrumT-=dt;if(mv>20&&dr&&kDrumT<=0){kDrumT=S.run?.3:.555;kDrumN=(kDrumN+1)%8;const k=kDrumN;if(k===7)SND.play('rufo',.35*vz,1.2);else SND.play(k%2?'caixa2':'caixa1',(k%4===0?.6:.32)*vz,1)}
  kThT-=dt;if(kThT<=0&&kChuva<.4){kThT=kNuvem>.3?14+Math.random()*24:35+Math.random()*70;const r=Math.random();if(r<.6)SND.play('trovao'+(1+Math.floor(Math.random()*3)),.3+Math.random()*.25,.8+Math.random()*.25);else SND.play('canhao',.3+Math.random()*.2,.7+Math.random()*.2)}
  kCrT-=dt;if(kCrT<=0){kCrT=5+Math.random()*16;SND.play('corvo'+(1+Math.floor(Math.random()*3)),.12+Math.random()*.22,.85+Math.random()*.3)}
  // moscas onde há corpos perto do centro da tela; o coração bate quando há infectados a menos de 14 m de quem está de pé
  let fl=0;for(let i=0;i<S.nC;i+=2){const d=Math.hypot(S.cx[i]-kTx,S.cz[i]-kTz);if(d<14)fl+=1-d/14}let near=0;if(S.ccx!==undefined)near=S.nearestZ(S.ccx,S.ccz,14,0,9)>=0?1:0;kFear+=(near-kFear)*Math.min(1,dt*.6);
  kStepV+=((mv>12?Math.min(1,mv/50):0)-kStepV)*Math.min(1,dt*3);SND.amb({amb_vendaval:.32,amb_assobio:.16,amb_dia:.08*(1-kChuva),amb_vento:.16,amb_chuva:kChuva*.7,passos:kStepV*.7*vz*(1-kChuva*.6),lama:kStepV*.5*vz*kChuva,moscas:Math.min(.5,fl*.07)*Math.max(.3,Math.min(1.3,14/kHalf)),amb_coracao:kFear*.5})}
let kDrumN=0;
let kJanT=0,kJanSom=0;
// v84: TÁBUAS pelo pioneiro: ele vai até a casa e, chegando, prega tábuas em todas as janelas do térreo (1 suprimento cada)
let kTabJ=null,kTabMan=-1;
function kTabPede(S,hi){const ST=CampSim.ST,PIO=CampSim.K.PIO,h=S.H[hi],falta=S.tabuas(hi,1);if(falta<0){kToast('Esta casa não tem janelas no térreo');return}if(!falta){kToast('As janelas já estão com tábuas');return}if(S.food<=0){kToast('Sem suprimentos para as tábuas');return}
  let i=kTabMan>=0&&kTabMan<S.nS&&S.kind[kTabMan]===PIO&&S.ss[kTabMan]<ST.S_DOWN?kTabMan:-1;if(i<0){let bd=1e9;for(let j=0;j<S.nS;j++){if(S.kind[j]!==PIO||S.ss[j]>=ST.S_DOWN||S.sdrv[j]||S.shs[j]>=0||S.sbk[j]>=0)continue;const d=Math.hypot(S.sx[j]-h.x,S.sz[j]-h.z);if(d<bd){bd=d;i=j}}}
  if(i<0){kToast(trL('Nenhum pioneiro livre para as tábuas','No pioneer free for the boards'));return}let d=h.d[0],bd=1e9;h.d.forEach(function(q){const e=Math.hypot(q.x-S.sx[i],q.z-S.sz[i]);if(e<bd){bd=e;d=q}});
  S.satk[i]=-1;S.sown[i]=1;S.sbk[i]=-1;S.slx[i]=d.x+d.nx*1.2;S.slz[i]=d.z+d.nz*1.2;S.slf[i]=Math.atan2(-d.nx,-d.nz);if(S.ss[i]===ST.S_BUILD)S.ss[i]=ST.S_FORM;S.reslot();kTabJ={hi:hi,man:i,t:90};kMarkAt(h.x,h.z);kToast(kNome(i)+trL(' vai pregar tábuas nas janelas',' is going to board up the windows'))}
function kTabStep(dt,S){const T=kTabJ;if(!T)return;const ST=CampSim.ST,i=T.man,h=S.H[T.hi];T.t-=dt;if(!h||S.ss[i]>=ST.S_DOWN||T.t<=0||!S.sown[i]){kTabJ=null;return}
  const dx=S.sx[i]-h.x,dz=S.sz[i]-h.z,lx=Math.abs(dx*h.c-dz*h.s)-h.hx,lz=Math.abs(dx*h.s+dz*h.c)-h.hz;if(Math.hypot(Math.max(lx,0),Math.max(lz,0))>2.4)return;
  const falta=S.tabuas(T.hi,1),n=S.tabuas(T.hi,0,1);kTabJ=null;S.release(i);if(n>0)kToast(trL('Tábuas em '+n+(n>1?' janelas':' janela')+' (−'+n+(n>1?' suprimentos)':' suprimento)'),'Boards on '+n+(n>1?' windows':' window')+' (−'+n+(n>1?' supplies)':' supply)'))+(n<falta?trL(' · faltou suprimento para as outras',' · not enough supplies for the rest'):''))}
function kToast(t){phaseEl.textContent=t;phaseEl.hidden=false;kToastT=3.2}
// uma obra pronta: a peça entra no cenário
function kWork(x,z,f,t){const g=Cenario.Geo();g.at(x,kHgt(x,z),z,f,function(){if(t===0)Cenario.barricadaP(g,Math.round(x*7+z*3));else if(t===3)Cenario.estacas(g,Math.round(x*3+z*5));else Cenario.parapeito(g,Math.round(x*5+z*7))});const o=g.out(),m=cenMesh(kWorks,o.P,o.C,CEN_MAT,false);kWorkM.push({x:x,z:z,t:t,m:m})}
// ---------- v82: as obras pedidas pelo jogador. Barricada ou Parapeito armado (kFort): cada toque no chão marca uma obra (segurar e
// arrastar vira a frente dela); os pioneiros livres vão fazendo, a mais perto primeiro, e voltam à fila quando a lista acaba.
// Sem arrastar, a obra alinha-se com o muro, a sebe ou a casa ao lado (fecha o vão) e fica de frente para fora
const K_EST_CUSTO=2;function kObraTipo(n){return n==='barricada'?0:n==='estacas'?9:1}
// as estacas pedem suprimentos (madeira e ferragem): sem eles, não se faz
function kObraPaga(S,t){if(t!==9)return true;if(S.food<K_EST_CUSTO){kToast(trL('Faltam suprimentos: as estacas pedem ','Not enough supplies: stakes need ')+K_EST_CUSTO);return false}S.food-=K_EST_CUSTO;return true}
let kTabDica=0,kFort=null,kObras=[],kWorkM=[],kObraT=0,kObraUso=new Set(),kBarFala=-1e9,kFortDica=0,kObraMat=null;
function kMinSeg(t){t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function kObraFrente(S,x,z){let b=null,bd=3.6;const O=S.obst;for(let k=0;k<O.length;k++){const o=O[k];if(o.r!==undefined)continue;const L=Math.max(o.hx,o.hz);if(L<1.2||(o.hx===1.55&&o.hz===.5)||Math.abs(o.x-x)>L+4||Math.abs(o.z-z)>L+4)continue;
    const c=Math.cos(o.ry||0),sn=Math.sin(o.ry||0),lx=(x-o.x)*c-(z-o.z)*sn,lz=(x-o.x)*sn+(z-o.z)*c,d=Math.hypot(Math.max(0,Math.abs(lx)-o.hx),Math.max(0,Math.abs(lz)-o.hz));if(d<bd){bd=d;b=o}}
  const ox=x-S.ax,oz=z-S.az;let f;if(b){f=(b.ry||0)+(b.hx>=b.hz?0:-Math.PI/2);if(Math.sin(f)*ox+Math.cos(f)*oz<0)f+=Math.PI}else f=Math.atan2(ox,oz);return f}
function kObraPede(S,x,z,f,t){const ST=CampSim.ST;if(kObras.length>=14){kToast(trL('Já há obras demais na fila','Too many works already queued'));return}
  if(S.houseAt(x,z)>=0){kToast(trL('Aí não dá: é dentro de uma casa','Not there: that is inside a house'));return}
  let pio=0;for(let i=0;i<S.nS;i++)if(S.kind[i]===CampSim.K.PIO&&S.ss[i]<ST.S_DOWN)pio++;if(!pio){kToast(trL('Não há pioneiro de pé para fazer a obra','No pioneer left standing to build it'));kFort=null;kPrepUi();return}
  if(!kObraPaga(S,t))return;if(f===undefined)f=kObraFrente(S,x,z);if(!kObraMat)kObraMat=new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.72,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(t===1?3.7:3.1,t===1?1.2:1),kObraMat);m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,f,0);m.position.set(x,kHgt(x,z)+.14,z);m.renderOrder=6;kWorks.add(m);
  kObras.push({x:x,z:z,f:f,t:t,w:-1,m:m});kMarkAt(x,z);kSom('fala');
  // v85: uma obra por vez: marcada, a ferramenta desarma sozinha e o pioneiro vai fazer
  if(kFort){kFort=null;kArm=null;kPrepUi();kToast(trL(t===0?'Barricada marcada: o pioneiro já vai':t===9?'Estacas marcadas: o pioneiro já vai':'Parapeito marcado: o pioneiro já vai',t===0?'Barricade marked: the pioneer is on his way':t===9?'Stakes marked: the pioneer is on his way':'Breastwork marked: the pioneer is on his way'))}}
function kObraTira(k){const o=kObras[k];if(o.m){kWorks.remove(o.m);o.m.geometry.dispose()}kObras.splice(k,1)}
function kObraFeita(x,z){for(let k=0;k<kObras.length;k++){const o=kObras[k];if(Math.abs(o.x-x)<.3&&Math.abs(o.z-z)<.3){kObraTira(k);return}}}
const K_HG_NO=[[12,58],[12,40],[20.5,44.8],[32.5,44.8],[-4.2,34],[-4.2,25],[25.4,20.25],[31.6,20.25],[10,11.5],[37.5,20.2],[43.5,20.2],[45,44.8],[42,65],[60,65.4],[70,65],[60,40],[90,40],[60,8],[4.6,66.5],[20.5,12]];
// o caminho de (x0,z0) a (x1,z1) por dentro de Hougoumont: [] se não há muro entre os dois; senão os pontos de passagem (o mais curto)
function kHgRota(S,x0,z0,x1,z1){if(!kCap2||!S.muroEntre(x0,z0,x1,z1))return [];const V=kCap2.V,N=K_HG_NO.map(function(q){return kHg(V,q[0],q[1])}),n=N.length,A=n,B=n+1;N.push([x0,z0],[x1,z1]);
  const D=new Array(n+2).fill(1e9),ant=new Array(n+2).fill(-1),ok=new Array(n+2).fill(false);D[A]=0;
  for(let it=0;it<n+2;it++){let c=-1;for(let k=0;k<n+2;k++)if(!ok[k]&&D[k]<1e9&&(c<0||D[k]<D[c]))c=k;if(c<0||c===B)break;ok[c]=true;
    for(let k=0;k<n+2;k++){if(ok[k]||k===c)continue;const d=Math.hypot(N[k][0]-N[c][0],N[k][1]-N[c][1]);if(D[c]+d>=D[k]||S.muroEntre(N[c][0],N[c][1],N[k][0],N[k][1]))continue;D[k]=D[c]+d;ant[k]=c}}
  if(D[B]>=1e9)return [];const R=[];for(let k=ant[B];k>=0&&k!==A;k=ant[k])R.unshift(K_HG_NO[k]);return R}
function kObraVai(S,i,x,z){S.satk[i]=-1;S.sown[i]=1;S.sbk[i]=-1;S.slx[i]=x;S.slz[i]=z;S.slf[i]=Math.atan2(x-S.sx[i],z-S.sz[i]);if(S.ss[i]===CampSim.ST.S_BUILD)S.ss[i]=CampSim.ST.S_FORM}
function kObraStep(dt,S){kObraT-=dt;if(kObraT>0)return;kObraT=.5;const ST=CampSim.ST,PIO=CampSim.K.PIO;
  if(!kObras.length){if(kObraUso.size){kObraUso.forEach(function(i){if(i!==S.man&&S.ss[i]<ST.S_DOWN&&S.sbk[i]<0&&S.sown[i]&&S.shs[i]<0)S.release(i)});kObraUso.clear()}return}
  const ocup={};
  kObras.forEach(function(o){if(o.w<0)return;const i=o.w,st=S.ss[i];if(st>=ST.S_DOWN||st===ST.S_GRAB||st===ST.S_PIN){o.w=-1;o.via=null;return}
    if(o.via){// a caminho, de ponto em ponto; no último, começa a obra
      if(o.via.length){const q=kHg(kCap2.V,o.via[0][0],o.via[0][1]);if(Math.hypot(S.sx[i]-q[0],S.sz[i]-q[1])<1.8){o.via.shift();if(o.via.length){const r=kHg(kCap2.V,o.via[0][0],o.via[0][1]);kObraVai(S,i,r[0],r[1])}}else if(Math.abs(S.slx[i]-q[0])>.3||Math.abs(S.slz[i]-q[1])>.3){o.w=-1;o.via=null;return}}
      if(!o.via.length){o.via=null;if(!S.build(i,o.x,o.z,o.f,o.t)){o.w=-1;return}}}
    else if(S.sbk[i]!==o.t||Math.abs(S.sbx[i]-o.x)>.3||Math.abs(S.sbz[i]-o.z)>.3){o.w=-1;return}
    ocup[i]=1});
  // cada pioneiro livre pega a obra sem dono mais perto dele
  for(let i=0;i<S.nS;i++){if(S.kind[i]!==PIO||ocup[i]||S.ss[i]>=ST.S_DOWN||S.sbk[i]>=0||S.sdrv[i]||S.shs[i]>=0)continue;const st=S.ss[i];if(st===ST.S_MELEE||st===ST.S_GRAB||st===ST.S_PIN)continue;
    let b=-1,bd=1e9;kObras.forEach(function(o,k){if(o.w>=0)return;const d=Math.hypot(S.sx[i]-o.x,S.sz[i]-o.z);if(d<bd){bd=d;b=k}});if(b<0)break;const o=kObras[b];
    const gx=o.x-Math.sin(o.f)*.9,gz=o.z-Math.cos(o.f)*.9,via=S.navOn?[]:kHgRota(S,S.sx[i],S.sz[i],gx,gz);
    if(via.length){o.via=via;o.w=i;kObraUso.add(i);const r=kHg(kCap2.V,via[0][0],via[0][1]);kObraVai(S,i,r[0],r[1])}else if(S.build(i,o.x,o.z,o.f,o.t)){o.w=i;o.via=null;kObraUso.add(i)}}}
// a barricada estala (perdeu um quarto) e cede (os infectados passam): a peça sai do chão, com o barulho da madeira
function kBarEstala(x,z){SND.play('madeira',kVol(x,z)*.45,0,.3);kFx.puff(new THREE.Vector3(x,.7,z),0x8a7350,5,1,.8,.06,3)}
// v107: OS PORTÕES que cedem (S.portoes): as folhas fechadas (t 5) ou arrombadas (t 6), desenhadas com as obras
function kPortDes(S){if(!kWorks||!S||!S.portoes)return;for(let k=kWorkM.length-1;k>=0;k--){const w=kWorkM[k];if(w.t===5||w.t===6){if(w.m){kWorks.remove(w.m);w.m.geometry.dispose()}kWorkM.splice(k,1)}}
  S.portoes.forEach(function(p){const g=Cenario.Geo(),q=p.hp>0?0:1;g.at(p.x,kHgt(p.x,p.z),p.z,p.ry,function(){Cenario.portaoHG(g,q)});const o=g.out(),m=cenMesh(kWorks,o.P,o.C,CEN_MAT,false);kWorkM.push({x:p.x,z:p.z,t:q?6:5,m:m})})}
let kPortAv=0;
function kPortCede(S,k){kPortDes(S);kDiz([trL('O portão sul cedeu! Estão entrando pelo arco!','The south gate is down! They are coming through the arch!')]);kToast(trL('O portão sul foi arrombado','The south gate has been broken down'));try{SND.play('madeira',1,.8,.5)}catch(e){}}
function kBarCede(S,x,z,tp){for(let k=kWorkM.length-1;k>=0;k--){const w=kWorkM[k];if(w.t===(tp||0)&&Math.abs(w.x-x)<.3&&Math.abs(w.z-z)<.3){if(w.m){kWorks.remove(w.m);w.m.geometry.dispose()}kWorkM.splice(k,1);break}}
  try{SND.door(2)}catch(e){}kFx.puff(new THREE.Vector3(x,.8,z),0x8a7350,16,1.8,1.2,.09,4);const t=performance.now();if(!tp&&t-kBarFala>25000){kBarFala=t;kDiz([K_F_BAR])}}
// o painel da preparação: o relógio, Barricada, Parapeito e Começar (na batalha ficam só as duas obras)
// v84: as obras saíram daqui (pedem-se na ficha do pioneiro). Fica o relógio e Começar na preparação; e, com uma obra armada, a
// ficha dela (tocar na ficha encerra a marcação)
function kPrepUi(){const el=kEl('kprep');if(!el)return;const S=kS,C=kCap2,base=tab==='campanha'&&!!S&&!S.over&&kReady&&!kLoadOn&&!kDlgPause,prep=base&&!!C&&!C.fim&&C.fase===2;if(!base)kFort=null;const on=prep||(base&&!!kFort);
  if(!prep&&kFortDica===1&&!kTutOn&&document.body.dataset.tut==='pio')kTutAlvo(null);if(el.hidden===on)el.hidden=!on;if(!on)return;
  if(prep&&!kFortDica){kFortDica=1;kToast(trL('Para fortificar, toque no cartão do machado, embaixo à esquerda: ele chama um pioneiro','To fortify, tap the axe card at the bottom left: it calls a pioneer'));kMaoDica('pio',function(){return kMaoAlvo('pio')},14);if(!kTutOn)kTutAlvo('pio')}
  if(prep&&kFortDica===1&&S.man>=0&&S.kind[S.man]===CampSim.K.PIO){kFortDica=2;if(!kTutOn)kTutAlvo(null);kMaoDica('barr',function(){return kMaoAlvo('barr')},18);kToast(trL('Na ficha do pioneiro, escolha Barricada, Parapeito ou Estacas; depois segure o dedo no lugar da obra e arraste para a direção','On the pioneer card, pick Barricade, Breastwork or Stakes; then hold your finger where the work goes and drag towards its facing'))}
  const tx=prep?trL('Primeira onda em ','First wave in ')+kMinSeg(C.t):'',te=kEl('kprep-t'),go=kEl('kprep-go');if(te.textContent!==tx)te.textContent=tx;if(te.hidden===prep)te.hidden=!prep;{const v=prep&&!kFort,conf=v&&performance.now()-kGoT<4500,lb=go.querySelector('.lb'),t=conf?trL('Confirmar: a horda vem já','Confirm: horde comes now'):trL('Chamar a horda','Call the horde');if(go.hidden===v)go.hidden=!v;if(lb&&lb.textContent!==t)lb.textContent=t;if(go.classList.contains('conf')!==conf)go.classList.toggle('conf',conf)}
  [['kprep-b','barricada'],['kprep-p','trincheira'],['kprep-e','estacas']].forEach(function(q){const b=kEl(q[0]);if(!b)return;const v=kFort===q[1];if(b.hidden===v)b.hidden=!v;if(b.getAttribute('aria-pressed')!==String(v))b.setAttribute('aria-pressed',String(v))})}
let kFight=false,kAmeaca=0;const kDrumL={},kZPulo=new Map();
function kDrumSnd(i,x,walk){const S=kS,v=kVol(S.sx[i],S.sz[i])*.5,L=kDrumL[i];kDrumL[i]=x;if(L===undefined||v<.02)return;
  if(walk){const a=L%1,b=x%1,cross=function(h){return b>=a?(a<h&&b>=h):(a<h||b>=h)};if(cross(0)||cross(.999))SND.play('caixa1',v,.96+Math.random()*.06);else if(cross(.5))SND.play('caixa2',v*.9,.98+Math.random()*.06);return}
  const a=L,b=x;for(const h of DR_HITS){const t=h[0];if(b>=a?(t>a&&t<=b):(t>a||t<=b))SND.play(h[1]?'caixa2':'caixa1',v*Math.min(1,h[2]),1+(h[2]-.6)*.08)}}
// ---------- v63: os avisos da marcha. Quando a companhia chega a um lugar com nome, ele aparece grande no meio da tela (nos
// cinco pontos da rota, com o número e o título do capítulo); o novo objetivo vem numa fita de pergaminho; e o capitão, William
// Buckley, fala com o jogador numa caixa com o rosto dele (o mesmo boneco do jogo, fotografado de perto, em pixels do tamanho
// dos do HUD), o nome e a fala, que corre letra a letra. Cada aviso tem o seu toque de caixa (gravações do banco de sons). Na
// abertura (saindo do acampamento) o jogo fica parado até o jogador ler as falas; as outras aparecem uma vez e somem sozinhas.
const K_CAPIT=[['I','A Manhã Seguinte'],['II','A Aldeia Silenciosa'],['III','Ninguém Fica para Trás'],['IV','Os Remanescentes'],['V','A Última Linha']],
  K_LUGT={village:'aldeia',hamlet:'lugarejo',town:'vila',locality:'lugar',suburb:'arrabalde',neighbourhood:'bairro',igreja:'igreja',capela:'capela'},
  // v64: as falas do capitão William Buckley, no tom seco de quem já viu tudo dar errado. Nesta história, Quatre-Bras foi o
  // acampamento da aliança engolido de madrugada pela primeira horda; quase não houve combate, as tropas fugiram para todos os
  // lados e os ingleses foram os primeiros a largar. A companhia precisa chegar a Hougoumont com os suprimentos inteiros
  K_FALAS={
    abre:['Quatre-Bras foi um desastre. O front inteiro colapsou.',
      'Nossa única esperança é Hougoumont. Vamos por Ophain e Braine-l’Alleud.',
      'Protejam as carroças. Precisamos dos suprimentos inteiros se não quisermos ser fuzilados por traição.'],
    c1:['Ophain. Os canibais já passaram por aqui. Fiquem de olho nas casas.'],
    c2:['Braine-l’Alleud. Se ainda tem alguém vivo, está escondido. Revistem as casas rápido e sigam.'],
    c3:['Gente de outros regimentos, o que sobrou deles. Quem ainda anda vem com a gente.'],
    c4:['Hougoumont ainda está de pé. Fechem a coluna e levem as carroças até o portão.'],
    ve:['Canibais à frente! Esperem que cheguem perto e atirem.'],
    vir:['Um dos rápidos vem correndo! Derrubem antes que ele salte na linha.'],
    pin:['Um canibal derrubou um homem! Matem a criatura antes que seja tarde.'],
    fer:['Homem ferido! Cirurgião, aqui!'],
    mor:['Perdemos um homem. Fechem a fileira e continuem.'],
    mun:['Pouca munição! Revistem as casas e só atirem com alvo certo.'],
    cav:['Mataram um cavalo! Protejam as outras carroças.'],
    // v65: os acontecimentos da estrada
    roda:['Uma carroça quebrou a roda! Pioneiro, conserte. O resto, protejam a carroça até ela andar.'],
    rodaok:['A roda está consertada. Em frente.'],
    // v70: a tempestade e a primeira falha do mosquete
    chuva:['Chuva! Cubram as caçoletas e guardem os cartuchos debaixo da casaca.'],falha:['Pólvora molhada! Escorvem de novo e continuem atirando.'],
    civis:['Civis fugindo para cá com um bando atrás! Atirem nos canibais, não neles.'],
    civisok:['Esses tiveram sorte. Deixaram o que traziam.'],
    franceses:['Soldados franceses caídos ali. Mandem alguém ver se algum ainda respira.'],
    info_mil:['Diz que tem camponeses armados adiante, esperando casaca vermelha.'],
    info_horda:['Diz que um bando grande desceu para {l}. Olho nas ruas.'],
    milicia:['Emboscada! Camponeses armados atrás da sebe! Alto! Fogo neles!'],
    milicia2:['Emboscada! Camponeses armados no campo! Alto! Fogo neles!'],
    milfim:['Acabou a emboscada. Contem os feridos e voltem a marchar.'],
    carro:['Canibais em cima da carroça! Tirem eles de lá antes que matem os cavalos!'],
    fim:['Chegamos com os suprimentos. Ninguém vai poder nos chamar de desertores.']},
  // os toques: [atraso (s), som, volume, velocidade]. Lugar: um floreio curto; capítulo: rufo e acento; objetivo: três toques
  K_SOM={lugar:[[0,'caixa2',.42,1.08],[.11,'caixa1',.62,1]],cap:[[0,'rufo',.5,1],[2.85,'caixa1',.75,.92]],obj:[[0,'caixa1',.5,1.02],[.2,'caixa1',.5,1.06],[.4,'caixa2',.68,.9]],fala:[[0,'caixa2',.15,1.45]]},
  K_DICAS=['Toque no chão para mandar a companhia marchar; toque e segure para escolher para onde ela olha.',
    'Toque num cartão de baixo para dar ordens só àquele pelotão, ou ao comboio.',
    'Toque num homem para mandar só nele; num infectado, para atacá-lo.',
    'Os virais correm e saltam em cima de um homem: se ninguém matar a criatura em 10 segundos, ele morre.',
    'Toque numa carroça para tirar dela cartuchos ou suprimentos. A vitória pede que as carroças cheguem.',
    'Toque numa casa para revistá-la: rende cartuchos e suprimentos, mas pode haver infectados lá dentro.',
    'O pioneiro ergue barricadas e parapeitos; o cirurgião trata os feridos que levarem até ele.',
    'A seta com o nome do próximo lugar aponta o rumo; a névoa esconde o que a companhia ainda não viu.',
    'Milicianos atiram de longe e recarregam devagar: chegue perto e eles fogem.',
    'Um francês ferido pode saber o que vem adiante. Mande alguém até ele antes dos infectados.',
    'Roda quebrada: o pioneiro conserta. Proteja a carroça até ele terminar.'];
// v66: quem fala (nome e tipo de figura, para o rosto); o capitão é o de sempre
const K_CAPW={n:'Capitão William Buckley',s:1};
// v69/v71: as vozes. Cada fala tem um nome de arquivo (K_VOZ_ID, de i18n/falas.py); K_VOZ (gerado de sons/vozes/vozes.json)
// (v73: o capitão só tem inglês, e fala inglês também na versão em português) diz quais têm áudio e em quê: p português, e inglês, d alemão (o prussiano fala alemão nas duas versões do jogo), f francês
// (o grito do sargento), g uma voz de homem e outra de mulher (quem decide é a figura de quem fala: 33 e 35 são mulheres).
// A voz toca junto com a caixa de fala, e a caixa espera o fim dela para passar sozinha à próxima
const K_SET_F=new Set([33,35]);let kVozA=null;
function kVozArq(pt,who){const id=K_VOZ_ID[pt],v=id&&K_VOZ[id];if(!v)return null;
  const lg=v.indexOf('d')>=0?'de':v.indexOf('f')>=0?'fr':I18N_ON?(v.indexOf('e')>=0?'en':null):(v.indexOf('p')>=0?'pt':v.indexOf('e')>=0?'en':null);if(!lg)return null;
  return 'sons/vozes/'+lg+'/'+id+(v.indexOf('g')>=0?(who&&K_SET_F.has(who.s)?'_f':'_m'):'')+'.mp3'}
function kVozPara(){if(kVozA){kVozA.stop();kVozA=null}}
function kVoz(pt,who){kVozPara();if(!CFG.voz||!SND.voz)return;const p=kVozArq(pt,who);if(p)kVozA=SND.voz(p,1.2)}
function kVozPre(q){if(!q||!CFG.voz||!SND.vozPre)return;const p=kVozArq(q.t,q.who);if(p)SND.vozPre(p)}
// v73: o salvamento. A campanha se salva sozinha nos pontos de controle: cada lugar com nome da rota e, entre eles, a cada 700 m
// de marcha, sempre com tudo calmo (sem luta, sem fala, sem tutorial, nenhum infectado a menos de 30 m da companhia). Guarda a
// companhia homem a homem (quem vive, os ferimentos, os nomes, os aliados do pelotão misto), a munição, as rações, as carroças,
// os acontecimentos que faltam e as falas já ditas. "Continuar a marcha" recomeça dali; os infectados do caminho voltam, como
// em todo ponto de controle. A vitória apaga o salvo; a derrota não (dá para voltar ao último ponto).
const K_SAVE='fsq-salvo1';let kCarga=null,kCargaS=null,kCk={k:0,s:0,t:4};
function kSalvoLe(){try{const g=JSON.parse(localStorage.getItem(K_SAVE)||'null');return g&&g.v===1&&g.sold?g:null}catch(e){return null}}
function kSalvoApaga(){try{localStorage.removeItem(K_SAVE)}catch(e){}}
window.kSalvoLe=kSalvoLe;
function kCapDe(s){let c=0;if(kPtS)for(let k=0;k<kPtS.length;k++)if(kPtS[k]<=s+170)c=k;return c}
// v92: O PONTO SALVO GUARDA CADA HOMEM COMO ELE É E A COMPANHIA ONDE ESTÁ. Antes iam só o nome, a patente, a idade e os anos de
// serviço: os abates sumiam e os que se juntaram pelo caminho voltavam com outra cara (a cara sai do número do homem na lista, que
// muda) e, sem o tipo, com outros atributos. Agora vão também a figura, os abates, o rifle, os golpes, a cara (cor e corte do
// cabelo), onde cada um está e para onde olha, quem estava caído, a formação da companhia e de cada pelotão, as obras dos pioneiros,
// as janelas com tábuas, as casas revistadas e os infectados que ainda estavam dentro delas, os infectados vivos por perto e os
// bandos que já tinham aparecido (para não voltarem do nada). Tudo em coordenadas do mundo, que não mudam com a parte montada do mapa
let kAppG=[],kCargaSeen=null,kCasaG=null,kCargaCam=null;
function kSalva(S,lug){if(!kMap.real||!kWP||!S||S.over||window.FSQ_HG)return false;const ST=CampSim.ST,sold=[],r2=function(v){return Math.round(v*100)/100},
    X=function(x){return r2(x+kOx)},Z=function(z){return r2(z+kOz)};
  for(let i=0;i<S.nS;i++){const a=kAppOf(i),st=S.ss[i],so=S.sown[i]&&!S.sres[i]&&!(S.satk[i]>=0)&&!(S.shs[i]>=0)&&!(S.sbk[i]>=0)&&!S.sdrv[i]&&!S.sbrd[i];
    sold.push([S.kind[i],S.sec8[i],S.snm[i],S.ssn[i],S.sor[i],S.srk[i],S.sage[i],S.syr[i],S.sset[i],S.snac[i],S.shp[i],st<ST.S_DYING?1:0,
      S.skl[i],S.srif[i],S.sfc[i],[(Math.round(a[0]*255)<<16)|(Math.round(a[1]*255)<<8)|Math.round(a[2]*255),a[3]],
      [X(S.sx[i]),Z(S.sz[i]),r2(S.sf[i]),st===ST.S_DOWN||st===ST.S_PIN?1:0,S.sin[i]?1:0,kCap2&&kCap2.casa&&kCap2.casa.indexOf(i)>=0?1:0,so?1:0,X(S.slx[i]),Z(S.slz[i]),r2(S.slf[i])],kV93(i)])}
  const c=kCapDe(kProg),sec=[];for(let k=0;k<S.nSec;k++)sec.push([S.secOwn[k]?1:0,X(S.sax[k]),Z(S.saz[k]),r2(S.secf[k]),S.sform[k],S.sfil[k]]);
  const zb=[];for(let i=0;i<S.nZ;i++)if(S.zs[i]<ST.Z_DYING&&!S.zin[i])zb.push([X(S.zx[i]),Z(S.zz[i]),S.ztype[i],r2(S.zsp[i]),S.zv[i]?1:0,S.zgr[i]&&!S.zgD[i]?1:0]);
  const ca=[];(S.H||[]).forEach(function(h,k){let n=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zs[i]<ST.Z_DYING)n++;const tb=[];(h.jw||[]).forEach(function(w,q){if(w.tab)tb.push([q,r2(w.hp)])});ca.push([X(h.x),Z(h.z),h.looted?1:0,n,tb])});
  const ob=(S.works||[]).map(function(w){return [X(w[0]),Z(w[1]),r2(w[2]),w[3],w[4]===undefined?-1:r2(w[4]),w[5]===undefined?-1:r2(w[5])]});
  const G={v:1,v2:2,t:Date.now(),dif:CFG.dif,s:Math.round(kProg),lug:lug||'',pt:kWP.PT[c]?kWP.PT[c].n:'',cap:c,n0:S._n0,div:kDiv,ammo:S.ammo,food:S.food,time:S.time||0,lost:S.lost||0,kills:S.kills||0,
    co:{x:X(S.ax),z:Z(S.az),f:r2(S.gf),form:S.form,ranks:S.ranks,sec:sec},zb:zb,ca:ca,ob:ob,pt:(S.portoes||[]).map(function(p){return Math.round(p.hp)}),seen:kSeen?Array.from(kSeen):[],band:S.band.map(function(B){return [B.k,X(B.x),Z(B.z),r2(B.f||0)]}),bperd:S.bperd||0,livro:kLivro,
    sold:sold,vivos:sold.filter(function(d){return d[11]}).length,wag:kWag?kWag.map(function(w){return [w.alive?1:0,w.hp,w.ammo,w.food,(w.pas||[]).map(function(q){return q.set})]}):[],evs:kEvs.map(function(e){return [e.s,e.t,e.on?1:0]}),said:Object.keys(kSaid),marcha:kMarcha.F?{F:kMarcha.F,on:kMarcha.on?1:0}:null,cap2:kCap2&&!kCap2.fim?{onda:kCap2.onda,fk:kCap2.fk}:null};
  try{localStorage.setItem(K_SAVE,JSON.stringify(G));return true}catch(e){return false}}
function kSalvoStep(dt,S){if(!kMap.real||!kWP||!kPtS||!S||S.over||!kIntroDone||kAvOff||window.FSQ_HG)return;kCk.t-=dt;if(kCk.t>0)return;kCk.t=1;
  if(kFight||kAmeaca>0||kDlgC||kDlgQ.length||kLoadOn||(typeof kTutOn!=='undefined'&&kTutOn)||S.alive<=0)return;
  if(S.ccx!==undefined&&S.nearestZ(S.ccx,S.ccz,30,0,9)>=0)return;
  let k=-1;for(let j=1;j<kPtS.length;j++)if(kPtS[j]<=kProg&&j>kCk.k)k=j;
  if(k>=0){kCk.k=k;kCk.s=kProg;if(kSalva(S,kWP.PT[k].n))kToast(trL('Salvo sozinho · ','Autosaved · ')+kWP.PT[k].n);return}
  if(kProg-kCk.s>700){kCk.s=kProg;if(kSalva(S,kNext?trL('a caminho de ','toward ')+kNext:''))kToast(trL('Salvo sozinho','Autosaved'))}}
// a companhia salva volta: os mesmos homens (os mortos fora, os feridos com o que restou de vida), os aliados de volta ao pelotão
// misto, as carroças como estavam, os acontecimentos que faltavam e as falas já ditas (para não se repetirem). v92: cada homem
// como era (figura, abates, rifle, golpes, cara) e, com kCargaMundo, onde estava
function kCargaAplica(S,G){const ST=CampSim.ST,n0=S._n0,usado=new Uint8Array(CampSim.MAXS),pos=[];kAppG=[];kCasaG=null;kCargaCam=null;
  G.sold.forEach(function(d,i){let j=-1;
    if(i<G.n0){// os da companhia e os carroceiros: o mesmo lugar na lista; se o tipo não bate, o primeiro livre do mesmo tipo e seção
      if(i<n0&&!usado[i]&&((S.kind[i]===d[0]&&S.sec8[i]===d[1])||d[17]))j=i;else for(let q=0;q<n0;q++)if(!usado[q]&&S.kind[q]===d[0]&&S.sec8[q]===d[1]){j=q;break}
      if(j<0)return}
    else{// os que se juntaram pelo caminho (e o 95º, se foi salvo em Hougoumont): o mesmo tipo, seção, rifle e golpes
      if(!d[11]||(d[1]===10&&!G.cap2))return;j=S.recruit(S.ax,S.az,S.gf,d[8],d[9],d[5],d[12]===undefined?undefined:{kind:d[0],sec8:d[1],rif:d[13]?1:0,fc:d[14]});if(j<0)return}
    usado[j]=1;S.snm[j]=d[2];S.ssn[j]=d[3];S.sor[j]=d[4];S.srk[j]=d[5];S.sage[j]=d[6];S.syr[j]=d[7];S.sset[j]=d[8];
    if(d[12]!==undefined){S.skl[j]=d[12];S.srif[j]=d[13]?1:0}if(d[17]){if(S.kind[j]!==d[0]||S.sec8[j]!==d[1]){S.kind[j]=d[0];S.sec8[j]=d[1];if(d[1]<0)S.sec[j]=-1}if(d[14]!==undefined)S.sfc[j]=d[14];kV93Aplica(S,j,d[17])}if(d[15]&&d[15].length===2){const c=new THREE.Color(d[15][0]);kAppG[j]=new Float32Array([c.r,c.g,c.b,d[15][1]])}
    if(!d[11]){S.ss[j]=ST.S_DEAD;S.sdrv[j]=0}else{S.shp[j]=Math.max(1,d[10]);if(d[16])pos.push([j,d[16]])}});
  if(G.ammo!==undefined)S.ammo=G.ammo;if(G.food!==undefined)S.food=G.food;S.time=G.time||0;S.lost=G.lost||0;if(G.kills)S.kills=G.kills;S.bperd=G.bperd||0;if(G.livro)kLivro=G.livro.slice();
  if(kWag)(G.wag||[]).forEach(function(q,i){const w=kWag[i];if(!w)return;w.hp=q[1];w.ammo=q[2];w.food=q[3];if(q[0]&&q[4])q[4].forEach(function(st){kSenta(w,st)});const W=S.W[i];if(W&&W.w===w)W.hp=q[1];
    if(!q[0]){w.alive=false;w.dead=99;if(W&&W.w===w)W.alive=false;w.root.visible=false;if(w.drv>=0){S.sdrv[w.drv]=0;w.drv=-1}}});
  kEvs=(G.evs||[]).filter(function(e){return !e[2]}).map(function(e){return {s:e[0],t:e[1],on:false}});
  kDiv=G.div||kDiv;S.setDiv(kDiv);kCargaS=G.said||[];if(G.marcha&&G.marcha.F){kMarcha.F=G.marcha.F;kMarcha.on=!!G.marcha.on}for(let i=0;i<S.nS;i++)if(S.sec8[i]===10&&S.kind[i]===CampSim.K.FUZ)S.srif[i]=1;if(G.cap2){S.cap2Hook=2;kCap2Res=G.cap2}
  kCargaSeen=G.seen||null;if(G.co)try{kCargaMundo(S,G,pos)}catch(e){kPoseErr.push('carga: '+e.message)}}
function kCargaMundo(S,G,pos){const ST=CampSim.ST,H=(kMap.half||K_RH)-6,den=function(x,z){return Math.abs(x)<=H&&Math.abs(z)<=H},ev0=S.events.length;
  // a companhia e os pelotões onde estavam (se o lugar cabe na parte montada do mapa; senão ficam na estrada, como antes)
  const co=G.co,ax=co.x-kOx,az=co.z-kOz,ok=den(ax,az);
  if(ok){S.ax=S.gx=ax;S.az=S.gz=az;S.gf=co.f;S.setForm(co.form||S.form);if(co.ranks)S.setRanks(co.ranks);kCargaCam=[ax,az];
    (co.sec||[]).forEach(function(q,k){if(k>=S.nSec)return;S.sform[k]=q[4]||0;S.sfil[k]=q[5]||0;if(!q[0])return;const x=q[1]-kOx,z=q[2]-kOz;if(!den(x,z))return;
      S.secOwn[k]=1;S.secSolto[k]=1;S.sax[k]=S.secx[k]=x;S.saz[k]=S.secz[k]=z;S.secf[k]=q[3]});S.reslot()}
  // cada homem onde estava e para onde olhava (quem estava dentro de uma casa sai para o lugar dele na formação); quem estava
  // mandado sozinho para um lugar continua lá; quem estava caído cai de novo (e precisa ser levado ao cirurgião)
  const casa=[];pos.forEach(function(p){const j=p[0],q=p[1],x=q[0]-kOx,z=q[1]-kOz;
    if(ok&&!q[4]&&!S.sdrv[j]&&den(x,z)){S.sx[j]=x;S.sz[j]=z;S.sf[j]=q[2];if(q[6]||q[5]){const lx=q[7]-kOx,lz=q[8]-kOz;if(den(lx,lz)){S.sown[j]=1;S.slx[j]=lx;S.slz[j]=lz;S.slf[j]=q[9]}}}
    if(q[5])casa.push(j);if(q[3]&&S.ss[j]<ST.S_DOWN)S.wound(j)});
  if(casa.length)kCasaG=casa;
  // as obras dos pioneiros (barricadas, parapeitos, estacas) com a vida que tinham
  if(G.pt&&S.portoes){G.pt.forEach(function(hp,k){const p=S.portoes[k];if(!p)return;if(hp<=0)S.portaoAbre(k,1);else p.hp=Math.min(p.hp0,hp)});kPortDes(S)}
  (G.ob||[]).forEach(function(w){const x=w[0]-kOx,z=w[1]-kOz;if(!den(x,z))return;S.addWork(x,z,w[2],w[3]);const n=S.works[S.works.length-1];if(n&&n.length>4&&w[4]>=0){n[4]=w[4];if(w[5]>0)n[5]=w[5]}kWork(x,z,w[2],w[3])});
  // as casas: as revistadas continuam vazias; dos infectados de dentro, só voltam os que estavam vivos; as janelas com tábuas
  const fora=new Set();(G.ca||[]).forEach(function(c){const x=c[0]-kOx,z=c[1]-kOz;let k=-1;(S.H||[]).forEach(function(h,q){if(k<0&&Math.abs(h.x-x)<.6&&Math.abs(h.z-z)<.6)k=q});if(k<0)return;const h=S.H[k];if(c[2])h.looted=1;
    let n=0;for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zs[i]<ST.Z_DYING&&++n>c[3])fora.add(i);
    (c[4]||[]).forEach(function(t){const w=h.jw&&h.jw[t[0]];if(w){w.tab=1;w.hp=t[1];w.open=0;w.que=0}})});
  if(fora.size)S.zLimpa(function(i){return fora.has(i)});kJanT=.05;
  // os infectados vivos que estavam fora das casas, também os que já tinham passado da borda da parte montada do mapa (como
  // estavam); só os muito longe dela não voltam
  (G.zb||[]).forEach(function(q){const x=q[0]-kOx,z=q[1]-kOz;if(Math.abs(x)>H+46||Math.abs(z)>H+46)return;const i=S.addZombie(x,z,q[2],ST.Z_IDLE,false,!!q[4]);if(i>=0&&q[3])S.zsp[i]=q[3];if(i>=0){const g=q[5]?1:0;if(S.zgr[i]!==g){S.ngr+=g?1:-1;S.zgr[i]=g;if(g)S.zsp[i]=Math.min(S.zsp[i],1.3)}}});
  (G.band||[]).forEach(function(b){S.band.push({k:b[0],set:b[0]===7?14:6,x:b[1]-kOx,z:b[2]-kOz,f:b[3]||0,t:0,by:-1,de:-1})});
  S.events.length=ev0}
// ---------- v93: AS MECÂNICAS NOVAS NA PÁGINA (o simulador está em rel/p93_sim.py). A mordida que vira febre (avisos, o anel
// esverdeado debaixo do mordido, a ficha com Cirurgião e Dar fim), a bandeira no chão (o pano caído no mapa, avisos, tocar nela
// manda alguém buscá-la), os veteranos com apelido (contados aqui: abates de tiro e de golpe, lutas, escapadas), o berrador
// (pálido; o grito e a onda), o Livro da Companhia (os caídos e as bandeiras perdidas), os conhecidos do 2º batalhão (um escocês
// reconhece um infectado de casaca vermelha) e os cartuchos dos caídos (sozinhos com a companhia calma; por ordem, tocando no corpo)
const K_MUS=(function(){const M=new Uint8Array(64);[0,51,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,37,38,39,40,41].forEach(function(s){M[s]=1});return M})();
let kLivro=[],kNick=new Int16Array(CampSim.MAXS).fill(-1),kVetS=new Uint16Array(CampSim.MAXS),kVetM=new Uint16Array(CampSim.MAXS),kVetL=new Uint16Array(CampSim.MAXS),kVetE=new Uint16Array(CampSim.MAXS),
  kBandCai=new Int8Array(CampSim.MAXS),kMordR=null,kBerroO=[],kBandM=new Map(),kConZ=new Map(),kSaqAc=0,kSaqT=0,kDicas93={},kDfimT=0,kAutoSaqT=0,kV93T=0,kV93C=0;
function kV93Reset(){kLivro=[];kNick.fill(-1);kVetS.fill(0);kVetM.fill(0);kVetL.fill(0);kVetE.fill(0);kBandCai.fill(0);kConZ.clear();kSaqAc=0;kSaqT=0;kDfimT=0;kAutoSaqT=0;
  kBandM.forEach(function(m){if(m.parent)m.parent.remove(m)});kBandM.clear();const L=document.getElementById('klivro');if(L)L.hidden=true}
// a dica que aparece uma vez só (e fica mais tempo na tela que um aviso comum)
function kDica93(k,pt,en,atraso){if(kDicas93[k])return;kDicas93[k]=1;setTimeout(function(){kToast(trL(pt,en));kToastT=6},atraso||0)}
// a fala fora de hora: as ocasiões graves (mordida, virou, bandeira) não esperam a folga de 9 s entre uma fala e outra
function kBarkF(S,cat,x,z,quem){const B=kBk;if(!B)return false;const t=B.t;B.t=0;const r=kBark(S,cat,x,z,quem);if(!r)B.t=t;return r}
// o companheiro de pé mais perto de i (o que vê e grita)
function kViz(S,i,r){const ST=CampSim.ST;let b=-1,bd=(r||14)*(r||14);for(let j=0;j<S.nS;j++){if(j===i||j===S.cap||S.ss[j]>=ST.S_PIN||S.sdrv[j])continue;const dx=S.sx[j]-S.sx[i],dz=S.sz[j]-S.sz[i],d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=j}}return b}
// onde: em Hougoumont ou a caminho do próximo lugar
function kOnde(){return kCap2||window.FSQ_HG?{hg:1}:{l:kNext||''}}
function kOndeTxt(o){return !o?'':o.hg?trL('em Hougoumont','at Hougoumont'):o.l?trL('a caminho de ','on the way to ')+o.l:''}
// ---- os APELIDOS dos veteranos (os colegas dão pelo jeito de lutar de cada um)
const K_NICK=[['o Sortudo','Lucky'],['Sete Vidas','Nine Lives'],['o Gato','the Cat'],['o Açougueiro','Butcher'],['Mão de Ferro','Ironhand'],['o Cutelo','Cleaver'],
  ['Olho de Águia','Hawkeye'],['Mira Certa','Deadeye'],['o Atirador','the Marksman'],['o Lenhador','Woodsman'],['Machadinha','Hatchet'],['o Velho','Old Man'],['Vovô','Grandad'],
  ['o Menino','the Lad'],['o Fedelho','the Whelp'],['o Ruivo','Ginger'],['o Muro','the Wall'],['Rocha','Rock'],['o Teimoso','Stubborn'],['Tambor de Ferro','Iron Drum'],
  ['o Escocês','the Scot'],['o Calado','Quiet'],['o Francês','Frenchie'],['o Prussiano','the Prussian'],['o Diabo','the Devil'],['o Padre','the Parson']];
const K_NICKG={sorte:[0,1,2],golpe:[3,4,5],tiro:[6,7,8],pio:[9,10],velho:[11,12],novo:[13,14],ruivo:[15],muro:[16,17,18],tambor:[19],esc:[20,21,24,25],fr:[22],pr:[23]};
function kNickTxt(i){const q=kNick[i];return q>=0&&K_NICK[q]?trL(K_NICK[q][0],K_NICK[q][1]):''}
function kNomeV(i){const n=kNome(i),a=kNickTxt(i);return a?n+' “'+a+'”':n}
function kNickEscolhe(S,i){const ST=CampSim.ST,usados={};for(let j=0;j<S.nS;j++)if(kNick[j]>=0&&S.ss[j]<ST.S_DYING)usados[kNick[j]]=1;
  const tot=kVetS[i]+kVetM[i],a=kAppOf(i),ruivo=a&&a[0]>.42&&a[0]>a[1]*1.45&&a[0]>a[2]*1.9,K=S.kind[i],G=[];
  if(kVetE[i]>=1)G.push('sorte');if(K===CampSim.K.PIO&&kVetM[i]>=3)G.push('pio');if(tot>=5&&kVetM[i]>=tot*.6)G.push('golpe');if(tot>=5&&kVetS[i]>=tot*.7)G.push('tiro');
  if(K===CampSim.K.TAM)G.push('tambor');if(S.sage[i]>=38)G.push('velho');if(S.sage[i]<=18)G.push('novo');if(ruivo)G.push('ruivo');if(kVetL[i]>=3)G.push('muro');
  G.push(S.snac[i]===1?'fr':S.snac[i]===2?'pr':'esc');for(const g of G){const L=K_NICKG[g].filter(function(q){return !usados[q]});if(L.length)return L[Math.floor(Math.random()*L.length)]}return -1}
// o nível de veterano: 1 (veterano, ganha apelido) com 8 abates, ou 3 lutas e 3 abates, ou duas escapadas; 2 (calejado) com 20
// abates ou 5 lutas e 10 abates. Cada nível: mira e nervo melhores (no simulador)
function kVetVe(S,i){if(i<0||i>=S.nS||S.ss[i]>=CampSim.ST.S_DYING||S.kind[i]===CampSim.K.CAP)return;const tot=S.skl[i],L=kVetL[i],E=kVetE[i];
  const n=(tot>=20||(L>=5&&tot>=10))?2:(tot>=8||(L>=3&&tot>=3)||E>=2)?1:0;if(n<=S.svet[i])return;const v0=S.svet[i];S.svet[i]=n;
  if(v0===0){kNick[i]=kNickEscolhe(S,i);const a=kNickTxt(i);if(a)kToast(trL('Os homens agora chamam '+tr(kPat(i))+' '+kNome(i)+' de “'+a+'”','The men now call '+tr(kPat(i))+' '+kNome(i)+' “'+a+'”'));
    kDica93('vet','Veteranos atiram melhor e têm menos medo. Toque num homem para ver a ficha dele','Veterans shoot better and fear less. Tap a man to see his record',3500)}
  else kToast(trL(kNomeV(i)+' agora é um calejado: atira e aguenta ainda melhor',kNomeV(i)+' is now hardened: he shoots and holds even better'))}
function kVetLuta(S){const ST=CampSim.ST;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN||S.sdrv[i])continue;const dx=S.sx[i]-S.ax,dz=S.sz[i]-S.az;if(dx*dx+dz*dz>4900)continue;kVetL[i]++;kVetVe(S,i)}}
// o estado do mordido na ficha
function kInfTxt(S,i){return S.sinf[i]===2?trL('com febre · ','feverish · '):S.sinf[i]===1?trL('mordido · ','bitten · '):''}
// ---- o LIVRO DA COMPANHIA: cada caído (nome, apelido, patente, idade, abates, como e onde) e cada bandeira perdida
function kLivroMorte(S,i){kLivro.push({n:kNome(i),a:kNick[i],p:tr(kPat(i)),i:S.sage[i],k:S.skl[i],c:S.smc[i]|0,cn:S.smcN[i]|0,b:kBandCai[i]|0,o:kOnde(),t:Math.round(S.time||0)})}
function kNumTxt(n){const P=['','um','dois','três','quatro','cinco','seis'],E=['','one','two','three','four','five','six'];return n<=6?trL(P[n],E[n]):String(n)}
function kCausaTxt(e){const n=Math.max(1,e.cn||1);switch(e.c){case 1:return n>1?trL('devorado por '+kNumTxt(n)+' infectados onde estava caído','devoured by '+kNumTxt(n)+' infected where he lay'):trL('devorado onde estava caído','devoured where he lay');
  case 2:return n>1?trL('agarrado e devorado por '+kNumTxt(n)+' infectados','pulled down and devoured by '+kNumTxt(n)+' infected'):trL('agarrado e devorado por um infectado','pulled down and devoured by one of them');
  case 3:return trL('sangrou até morrer antes de chegar ao cirurgião','bled to death before reaching the surgeon');case 4:return trL('mordido, virou um deles','bitten; he turned');
  case 5:return trL('mordido, os companheiros o pouparam de virar','bitten; his comrades spared him from turning');default:return trL('caiu em combate','fell in battle')}}
function kLivroUi(){const el=document.getElementById('klivro'),L=document.getElementById('kl-l');if(!el||!L)return;L.textContent='';const mortos=kLivro.filter(function(e){return !e.bp}).length,bp=kLivro.length-mortos;
  document.getElementById('kl-s').textContent=(mortos?(mortos===1?trL('1 homem caído','1 man fallen'):trL(mortos+' homens caídos',mortos+' men fallen')):trL('Nenhum homem caiu até agora','No man has fallen so far'))+
    (bp?' · '+(bp===1?trL('1 bandeira perdida','1 colour lost'):trL(bp+' bandeiras perdidas',bp+' colours lost')):'');
  kLivro.slice().reverse().forEach(function(e){const li=document.createElement('li');
    if(e.bp){li.className='bp';li.textContent=(e.bp===7?trL('A bandeira do rei','The King’s colour'):trL('A bandeira do regimento','The regimental colour'))+trL(' ficou para trás',' was left behind')+(kOndeTxt(e.o)?', '+kOndeTxt(e.o):'')+'.';L.appendChild(li);return}
    const b=document.createElement('b'),a=e.a>=0&&K_NICK[e.a]?trL(K_NICK[e.a][0],K_NICK[e.a][1]):'';b.textContent=tr(e.p)+' '+e.n+(a?' “'+a+'”':'');li.appendChild(b);
    const s=document.createElement('span');s.textContent=', '+e.i+trL(' anos',' years old')+', '+(e.k===1?trL('1 abate','1 kill'):e.k+trL(' abates',' kills'))+'. '+kCausaTxt(e).replace(/^./,function(c){return c.toUpperCase()})+
      (e.b?(e.b===7?trL(', depois de cair com a bandeira do rei',', after falling with the King’s colour'):trL(', depois de cair com a bandeira do regimento',', after falling with the regimental colour')):'')+(kOndeTxt(e.o)?', '+kOndeTxt(e.o):'')+'.';li.appendChild(s);L.appendChild(li)})}
function kLivroAbre(){const el=document.getElementById('klivro');if(!el)return;kLivroUi();el.hidden=false;const l=document.getElementById('kl-l');if(l)l.scrollTop=0}
// ---- os acontecimentos: contas dos veteranos e o livro (todos), e as reações às coisas novas
function kEv93b(S,e){const k=e[0];if(k===2&&e[4]>=0&&e[4]<S.nS){if(e[3]===1)kVetM[e[4]]++;else kVetS[e[4]]++;kVetVe(S,e[4])}
  else if(k===3&&e[4]>=0)kLivroMorte(S,e[4]);else if(k===48)kHgBark(S,'hgb',e[1],e[2]);else if(k===51)kHgBark(S,'hgm',e[1],e[2],true);else if(k===20&&e[3]>=0){kVetE[e[3]]++;kVetVe(S,e[3])}else if(k===11&&e[4]>=0){kVetE[e[4]]++;kVetVe(S,e[4])}}
// v103: o fogo por fileiras (73: uma linha passa a atirar por fileiras, e[4] = 1, ou volta ao fogo à vontade, 0; 74: uma salva) e a
// retaguarda (75: um dos de trás mira num infectado pelas costas da linha). Um sargento perto da linha diz uma das falas já gravadas
let kFfT=-999,kTrasT=-999;
function kFfiBark(){if(K_BARK.ffi)return;const P=function(c,id){return (K_BARK[c]||[]).filter(function(q){return q[0]===id})};K_BARK.ffi=P('ve','SOL_VE_2').concat(P('cen','SOL_CEN_3'),P('tir','SOL_TIR_3'));K_BARKW.ffi=40}
function kEv103(S,e){const k=e[0],x=e[1],z=e[2],now=S.time||0;if(now<kFfT)kFfT=-999;if(now<kTrasT)kTrasT=-999;   // jogo novo: o relógio volta a zero
  if(k===73&&e[4]===1){if(now-kFfT<60)return;kFfT=now;
    if(!kDicas93.ff)kDica93('ff','Fogo por fileiras! Contra uma horda enorme, a linha parada espera os infectados chegarem perto: uma fileira atira e se ajoelha para recarregar, enquanto a outra atira','Fire by ranks! Against a huge horde, the halted line waits for the infected to come close: one rank fires and kneels to reload while the other fires',0);
    else kToast(trL('Fogo por fileiras!','Fire by ranks!'));
    try{kFfiBark();let q=-1,qd=1e9;for(let i=0;i<S.nS;i++){if(i===S.cap||S.ss[i]>=CampSim.ST.S_PIN||S.sec8[i]<0)continue;const sg=S.kind[i]===CampSim.K.SGT,d=Math.hypot(S.sx[i]-x,S.sz[i]-z)-(sg?30:0);if(d<qd){qd=d;q=i}}if(q>=0)kBarkF(S,'ffi',S.sx[q],S.sz[q],q)}catch(er){}}
  else if(k===75){if(now-kTrasT<45)return;kTrasT=now;kToast(trL('Infectados pelas costas! Os de trás se viram primeiro','Infected from behind! The rear rank turns first'))}}
function kEv93(S,e){const k=e[0],x=e[1],z=e[2],i=e[3],V=kVol(x,z);
  if(k===65){// mordido
    kToast(trL(kNomeV(i)+' foi mordido! Toque nele: Cirurgião ou Dar fim',kNomeV(i)+' has been bitten! Tap him: Surgeon or End it'));
    kDica93('mord','Quem é mordido vira infectado em poucos minutos. Antes da febre, o cirurgião quase sempre cauteriza a mordida; depois dela, quase nunca','A bitten man turns within minutes. Before the fever the surgeon nearly always cauterises the bite; after it, hardly ever',3400);
    kMaoMordido(i);if(i!==S.cap&&Math.random()<.5)kBarkF(S,'arh',x,z,i);else{const j=kViz(S,i);if(j>=0)kBarkF(S,'mrd',x,z,j)}}
  else if(k===66){kToast(trL(kNomeV(i)+' está com febre: anda e mira pior. Sem tratamento, vai virar',kNomeV(i)+' has the fever: he walks and aims worse. Untreated, he will turn'));if(i!==S.cap)kBarkF(S,'feb',x,z,i)}
  else if(k===67){kToast(trL(kNomeV(i)+' virou infectado!',kNomeV(i)+' has turned!'));const j=kViz(S,i,18);if(j>=0)kBarkF(S,'vir',x,z,j);SND.play('zumbi'+(1+Math.floor(Math.random()*3)),Math.min(1,V*1.2),1.1,.3)}
  else if(k===68){kToast(e[4]?trL('O cirurgião cauterizou a mordida de '+kNomeV(i)+': ele vai ficar bem','The surgeon cauterised '+kNomeV(i)+'’s bite: he will be all right'):trL('O cirurgião não conseguiu: a mordida de '+kNomeV(i)+' continua','The surgeon could not save it: '+kNomeV(i)+'’s bite festers on'))}
  else if(k===69){const b=e[4];if(b>=0&&b!==S.cap)kBarkF(S,'prd',S.sx[b],S.sz[b],b)}
  else if(k===63){const kb=e[4];kBandCai[i]=kb;kToast(kb===7?trL('A bandeira do rei caiu!','The King’s colour is down!'):trL('A bandeira do regimento caiu!','The regimental colour is down!'));const j=kViz(S,i,20);if(j>=0)kBarkF(S,'bcai',x,z,j);
    kMaoBand();kDica93('band','Com a bandeira no chão, a companhia tem mais medo. Um homem vai buscá-la sozinho; toque nela para mandar outro','With the colour on the ground the company is more afraid. A man goes for it on his own; tap it to send another',3200)}
  else if(k===62){kToast(trL(tr(kPat(i))+' '+kNomeV(i)+' ergueu a '+(e[4]===7?'bandeira do rei':'bandeira do regimento'),tr(kPat(i))+' '+kNomeV(i)+' raised the '+(e[4]===7?'King’s colour':'regimental colour')));kBarkF(S,'bpe',x,z,i);kVetE[i]++;kVetVe(S,i)}
  else if(k===70){kLivro.push({bp:e[3],o:kOnde(),t:Math.round(S.time||0)});kToast(e[3]===7?trL('A bandeira do rei ficou para trás: está perdida','The King’s colour was left behind: it is lost'):trL('A bandeira do regimento ficou para trás: está perdida','The regimental colour was left behind: it is lost'))}
  else if(k===64){kSaqAc+=e[4]|0;if(Math.random()<.35)kBark(S,'saq',x,z,i)}
  else if(k===61){if(kFogVis(x,z)>.3){const j=kBarkQuem(S,x,z);if(j>=0)kBarkF(S,'gri',x,z,j);kDica93('grita','Um berrador! O infectado pálido: se ele berrar, acorda todos em volta. Derrube-o antes','A screamer! The pale infected: if he screams, he wakes everything around. Drop him first',600)}}
  else if(k===60){if(!SND.play('berro',Math.min(1,V*1.6+.25),1,.5))SND.play('zumbi3',Math.min(1,V*1.5+.2),1.32,.5);kBerro(x,z);setTimeout(function(){if(kS===S&&!S.over)kBarkF(S,'gr2',x,z)},900)}}
// a onda do berro: um anel claro que cresce e some
function kBerro(x,z){let o=kBerroO.find(function(q){return q.t>=1.2});if(!o){if(kBerroO.length>=3)return;const g=new THREE.RingGeometry(.92,1,40);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xe6eadc,transparent:true,opacity:.6,depthWrite:false}));kScene.add(m);o={m:m,t:9};kBerroO.push(o)}
  o.t=0;o.m.position.set(x,kHgt(x,z)+.08,z);o.m.visible=true}
function kBerroStep(dt){kBerroO.forEach(function(o){if(o.t>=1.2){o.m.visible=false;return}o.t+=dt;const u=Math.min(1,o.t/1.2),r=1.5+u*34;o.m.scale.set(r,1,r);o.m.material.opacity=.55*(1-u)})}
// ---- a bandeira no chão: o pano caído e a haste, no lugar onde caiu (some quando alguém a ergue ou quando se perde)
function kBandMesh(B){const g=new THREE.Group(),haste=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,3.0,6),new THREE.MeshStandardMaterial({color:0x4a3320,roughness:.85,flatShading:true}));haste.rotation.z=Math.PI/2;haste.position.set(0,.05,0);g.add(haste);
  const ponta=new THREE.Mesh(new THREE.OctahedronGeometry(.07,0),new THREE.MeshStandardMaterial({color:0xc9a23a,roughness:.5,metalness:.5,flatShading:true}));ponta.position.set(1.55,.06,0);g.add(ponta);
  const pg=new THREE.PlaneGeometry(1.62,1.5,6,5);pg.rotateX(-Math.PI/2);const P=pg.attributes.position;for(let q=0;q<P.count;q++){P.setY(q,.03+Math.random()*.07+Math.max(0,.12-Math.abs(P.getX(q))*.05)*Math.random())}pg.computeVertexNormals();
  const pano=new THREE.Mesh(pg,flagMat(B.k===7?'rei':'regimental',false));pano.position.set(.62,0,.78);pano.rotation.y=.12;pano.receiveShadow=true;g.add(pano);g.rotation.y=(B.f||0)-Math.PI/2;return g}
function kBandStep(S){if(!S.band.length&&!kBandM.size)return;const vivos=new Set(S.band);kBandM.forEach(function(m,B){if(!vivos.has(B)){if(m.parent)m.parent.remove(m);kBandM.delete(B)}});
  S.band.forEach(function(B){let m=kBandM.get(B);if(!m){m=kBandMesh(B);kScene.add(m);kBandM.set(B,m)}m.position.set(B.x,kHgt(B.x,B.z),B.z);m.visible=kFogVis(B.x,B.z)>.05})}
// tocar na bandeira caída: quem está escolhido (ou o fuzileiro livre mais perto dela) vai buscá-la
function kBandToque(S,x,z){let B=null,bd=3.2;S.band.forEach(function(b){const d=(b.x-x)*(b.x-x)+(b.z-z)*(b.z-z);if(d<bd){bd=d;B=b}});if(!B)return false;const ST=CampSim.ST;
  let j=S.man>=0&&S.buscaBand(S.man)?S.man:-1;
  if(j<0){let jd=1e9;for(let i=0;i<S.nS;i++){if(S.kind[i]!==0||S.ss[i]>=ST.S_PIN||S.snac[i]||S.sdrv[i]||S.sin[i]||S.sbrd[i])continue;const d=Math.hypot(S.sx[i]-B.x,S.sz[i]-B.z);if(d<jd){jd=d;j=i}}if(j>=0&&!S.buscaBand(j))j=-1}
  kToast(j>=0?trL(kNomeV(j)+' vai buscar a bandeira',kNomeV(j)+' goes for the colour'):trL('Ninguém livre para buscar a bandeira','Nobody free to fetch the colour'));kMarkAt(B.x,B.z);return true}
// tocar num caído com cartuchos, com um homem escolhido: ele vai recolhê-los (fica uns segundos ajoelhado, exposto)
function kSaqToque(S,c){const i=S.man;if(c<0||!S.saquear(i,c))return false;kToast(trL(kNomeV(i)+': recolher os cartuchos do caído',kNomeV(i)+': take the cartridges from the fallen'));kMarkAt(S.cx[c],S.cz[c]);return true}
// ---- em Hougoumont? (o capítulo da campanha, desde a chegada ao portão norte, ou o jogo de Hougoumont sozinho)
function kNoHG(){return !!(kCap2||kHgEsp||window.FSQ_HG)}
// ---- os conhecidos (v94: também franceses e prussianos; nunca em Hougoumont, onde, sitiados, não há tempo para isso): um soldado vê de
// perto (16 m) um infectado da própria gente e, às vezes, reconhece quem era. O escocês, um de casaca vermelha (o 2º batalhão, o flanco
// que fugiu em Quatre-Bras); o francês, um de casaca azul (o 45º de Linha); o prussiano, um do batalhão de Lützow (Ligny). O medo dos
// que estão perto dele sobe. Cada infectado só é olhado uma vez
const K_CONCAT=['con','cof','cop'],K_CONDICA=[['Esse infectado de casaca vermelha era um dos homens do 2º batalhão, o flanco que fugiu em Quatre-Bras','That red-coated infected was one of the 2nd battalion, the flank that broke at Quatre-Bras'],
  ['Esse infectado de casaca azul era um dos franceses do 45º de Linha, que lutaram ao lado dos escoceses em Quatre-Bras','That blue-coated infected was one of the French 45th of the Line, who fought beside the Scots at Quatre-Bras'],
  ['Esse infectado era um dos prussianos do batalhão de Lützow, desfeito em Ligny','That infected was one of the Prussians of Lützow’s battalion, broken at Ligny']];
function kConStep(S){const ST=CampSim.ST,B=kBk;if(kNoHG()||!B||B.t>0||!kBarkLivre())return false;
  for(let z=0;z<S.nZ;z++){const tz=S.ztype[z];if(tz>2||S.zs[z]>=ST.Z_DYING||S.zin[z])continue;const cat=K_CONCAT[tz];if((B.c[cat]||0)>0)continue;if(kConZ.has(z)&&kConZ.get(z)>S.time-600)continue;
    let j=-1,jd=256;for(let i=0;i<S.nS;i++){if((S.snac[i]|0)!==tz||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sin[i]||i===S.cap)continue;const dx=S.sx[i]-S.zx[z],dz=S.sz[i]-S.zz[z],d2=dx*dx+dz*dz;if(d2<jd){jd=d2;j=i}}if(j<0)continue;
    kConZ.set(z,S.time);if(kFogVis(S.zx[z],S.zz[z])<.3||Math.random()>.35)continue;
    if(kBark(S,cat,S.sx[j],S.sz[j],j)){for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN)continue;const dx=S.sx[i]-S.sx[j],dz=S.sz[i]-S.sz[j];if(dx*dx+dz*dz<100){const T=S.traco(i);S.sme[i]=Math.min(1,S.sme[i]+.22*(1.2-T[2]))}}
      kDica93(cat,K_CONDICA[tz][0],K_CONDICA[tz][1],4200);return true}}return false}
// ---- v94: as falas de Hougoumont que vêm de um acontecimento: quem está mais perto dele fala (as urgentes passam na frente)
function kHgBark(S,cat,x,z,forca){const j=kBarkQuem(S,x,z);if(j<0)return false;return forca?kBarkF(S,cat,x,z,j):kBark(S,cat,x,z,j)}
// infectados no pátio (dentro dos muros da fazenda, fora das casas): o primeiro que entra faz alguém gritar
let kHgDen=0,kHgT=0,kHgPend=0,kHgPx=0,kHgPz=0;
function kHgDentro(S){const C=kCap2;if(!C||!C.V)return null;const ST=CampSim.ST;let n=0,x=0,z=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING||S.zin[i])continue;const dx=S.zx[i]-C.V[0],dz=S.zz[i]-C.V[1];
    if(!kHgFora(dx*HG_C-dz*HG_S,-dx*HG_S-dz*HG_C)){if(!n){x=S.zx[i];z=S.zz[i]}n++}}return [n,x,z]}
// ---- À bandeira!: na luta, com os homens perto de um porta-bandeira com medo, ele chama todos para ela
function kBraStep(S){const ST=CampSim.ST,K=CampSim.K;for(let i=0;i<S.nS;i++){const k=S.kind[i];if((k!==K.BAN&&k!==K.BN2)||S.ss[i]>=ST.S_PIN)continue;let m=0,n=0;
    for(let j=0;j<S.nS;j++){if(S.ss[j]>=ST.S_PIN)continue;const dx=S.sx[j]-S.sx[i],dz=S.sz[j]-S.sz[i];if(dx*dx+dz*dz<196){m+=S.sme[j];n++}}if(n>=4&&m/n>.42)return kBark(S,'bra',S.sx[i],S.sz[i],i)}return false}
// ---- cartuchos: com a companhia calma, os fuzileiros livres recolhem sozinhos os cartuchos dos corpos a até 18 m deles (dois de cada vez)
function kAutoSaq(S,dt){kAutoSaqT-=dt;kSaqT-=dt;if(kSaqAc&&kSaqT<=0){kToast(trL('Cartuchos recolhidos dos caídos: +'+kSaqAc,'Cartridges taken from the fallen: +'+kSaqAc));kSaqAc=0;kSaqT=3}
  if(kAutoSaqT>0)return;kAutoSaqT=1;if(kFight||kAmeaca>0||!S.nC||S.over)return;const ST=CampSim.ST;let ativos=0;for(let i=0;i<S.nS;i++)if(S.saq[i]>=0)ativos++;if(ativos>=2)return;
  for(let c=0;c<S.nC&&ativos<2;c++){if(!S.camm[c])continue;let ja=false;for(let i=0;i<S.nS;i++)if(S.saq[i]===c){ja=true;break}if(ja)continue;
    let b=-1,bd=324;for(let i=0;i<S.nS;i++){if(S.kind[i]!==0||S.ss[i]!==ST.S_FORM||S.sown[i]||S.smv[i]||S.sdrv[i]||S.sin[i]||S.sbrd[i]||S.saq[i]>=0)continue;const dx=S.sx[i]-S.cx[c],dz=S.sz[i]-S.cz[c],d2=dx*dx+dz*dz;if(d2<bd){bd=d2;b=i}}
    if(b>=0&&S.saquear(b,c)){ativos++;kDica93('saq','Os homens recolhem os cartuchos dos caídos. Na luta, escolha um homem e toque no corpo para mandá-lo (fica exposto uns segundos)','The men gather cartridges from the fallen. In a fight, pick a man and tap the body to send him (he is exposed for a few seconds)',1500)}}}
// ---- o passo de cada quadro (o tempo do jogo: parado na pausa)
function kV93Step(S,dt){if(!S)return;kBandStep(S);kBerroStep(dt);if(dt<=0)return;kAutoSaq(S,dt);if(kCap2&&kCap2.V){kHgT-=dt;if(kHgT<=0){kHgT=.25;const d=kHgDentro(S);if(d){if(d[0]&&!kHgDen){kHgDen=1;kHgPend=5;kHgPx=d[1];kHgPz=d[2]}else if(!d[0]&&kHgPend<=0)kHgDen=0}if(kHgPend>0){kHgPend-=.25;if(kHgBark(S,'hgd',kHgPx,kHgPz,true))kHgPend=0}}}kV93T-=dt;if(kV93T>0)return;kV93T=1;kV93C++;if(kConStep(S))return;if(kFight&&kV93C%2===0)kBraStep(S)}
// ---- o que vai no ponto salvo de cada homem (v93) e a volta dele
function kV93(i){const S=kS,r1=function(v){return Math.round(v*10)/10};return [S.sinf[i],r1(S.sinT[i]),r1(S.sinN[i]),r1(S.sinD[i]),S.svet[i],kNick[i],kVetS[i],kVetM[i],kVetL[i],kVetE[i],S.scau[i],kBandCai[i]]}
function kV93Aplica(S,j,v){S.sinf[j]=v[0]|0;S.sinT[j]=+v[1]||0;S.sinN[j]=+v[2]||0;S.sinD[j]=+v[3]||0;S.svet[j]=v[4]|0;kNick[j]=v[5]===undefined?-1:v[5];kVetS[j]=v[6]|0;kVetM[j]=v[7]|0;kVetL[j]=v[8]|0;kVetE[j]=v[9]|0;S.scau[j]=v[10]|0;kBandCai[j]=v[11]|0}
// ---- o Livro: os botões da pausa e do fim abrem; Fechar fecha; o toque não passa para o jogo
(function(){const L=document.getElementById('klivro');if(!L)return;document.body.appendChild(L);
  L.addEventListener('click',function(ev){const b=ev.target.closest('button');ev.stopPropagation();if(b&&b.dataset.o==='fechar')L.hidden=true});
  ['pointerdown','pointerup','pointermove','touchstart'].forEach(function(n){L.addEventListener(n,function(ev){ev.stopPropagation()})});
  ['kpausa','kfim'].forEach(function(id){const el=document.getElementById(id);if(el)el.addEventListener('click',function(ev){const b=ev.target.closest('button');if(b&&b.dataset.o==='livro')kLivroAbre()})})})();
// v95: a bandeirinha de um pelotão (ou da companhia) não pode ficar por cima de um homem: tocar nele escolheria o pelotão
// inteiro. Os homens cujo corpo (com a folga do toque) passa na largura dela são as caixas a evitar; ela sobe, a partir do lugar de
// sempre, até a borda de baixo ficar acima de todos eles. O tamanho dela é medido de vez em quando (muda com o zoom)
const kBadCx=[];
function kBadSobe(S,x,y,b,cia){if(!b._h||kFrame%45===0){b._h=b.offsetHeight||40;b._w=b.offsetWidth||28}
  const ST=CampSim.ST,W=stage.clientWidth,H=stage.clientHeight,hw=b._w/2+3,ab=cia?2:b._h/2,ac=b._h-ab;let n=0;
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING||S.sin[i])continue;const gy=kHgt(S.sx[i],S.sz[i]);kBV.set(S.sx[i],gy,S.sz[i]).project(camK);if(kBV.z>1)continue;const fx=(kBV.x*.5+.5)*W;
    if(fx<x-hw-12||fx>x+hw+12)continue;const fy=(.5-kBV.y*.5)*H;kBV.set(S.sx[i],gy+1.85,S.sz[i]).project(camK);const hy=(.5-kBV.y*.5)*H,hg=Math.max(8,fy-hy),w=Math.max(12,hg*.3),pad=Math.max(7,hg*.14);
    if(fx+w<x-hw||fx-w>x+hw||fy+pad<y-ac-200)continue;kBadCx[n++]=hy-pad;kBadCx[n++]=fy+pad}
  for(let it=0;it<12;it++){let mov=false;for(let k=0;k<n;k+=2){if(kBadCx[k]<y+ab+2&&kBadCx[k+1]>y-ac){y=Math.floor(kBadCx[k]-ab-3);mov=true}}if(!mov)break}
  return y}
// ---------- v96: O TUTORIAL QUE MOSTRA. Uma mãozinha de pixel aparece em cima do que é para tocar e faz o gesto: o toque (com a
// onda), o segurar e arrastar (com a seta) e o quadro de Escolher; com uma etiqueta curta ("Toque", "Segure e arraste"). Ela
// acompanha o alvo (um ponto do chão perto da companhia, um homem, um cartão, uma casa, uma carroça, um botão), em cada fala do
// tutorial e nas dicas que aparecem na hora do uso (ferido, obras, mordido, bandeira caída). O alvo no mundo só vale onde o toque
// chega mesmo ao jogo (nada da interface por cima, nem a caixa de fala) e onde ele faz o que a fala pede (o homem que o toque escolhe,
// a casa que ele acerta). Em Ajuda, "Como jogar" virou uma lista de assuntos com um vídeo curto de cada um (gravados do próprio
// jogo); a fala do tutorial que tem vídeo ganha o botão "Ver como"
const K_MAO_IMG="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='17' height='17' viewBox='0 0 17 17' shape-rendering='crispEdges'%3E%3Cpath fill='%23000' fill-opacity='.45' d='M6 1h2v1h-2zM5 2h4v1h-4zM5 3h4v1h-4zM5 4h4v1h-4zM5 5h6v1h-6zM5 6h8v1h-8zM5 7h10v1h-10zM2 8h2v1h-2zM5 8h11v1h-11zM1 9h15v1h-15zM1 10h15v1h-15zM2 11h14v1h-14zM3 12h13v1h-13zM4 13h11v1h-11zM4 14h11v1h-11zM5 15h9v1h-9zM5 16h9v1h-9z'/%3E%3Cpath fill='%231d140c' d='M5 0h2v1h-2zM4 1h1v1h-1zM7 1h1v1h-1zM4 2h1v1h-1zM7 2h1v1h-1zM4 3h1v1h-1zM7 3h1v1h-1zM4 4h1v1h-1zM7 4h3v1h-3zM4 5h1v1h-1zM7 5h1v1h-1zM10 5h2v1h-2zM4 6h1v1h-1zM7 6h1v1h-1zM10 6h1v1h-1zM12 6h2v1h-2zM1 7h2v1h-2zM4 7h1v1h-1zM7 7h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM14 7h1v1h-1zM0 8h1v1h-1zM3 8h2v1h-2zM12 8h1v1h-1zM14 8h1v1h-1zM0 9h1v1h-1zM4 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM14 10h1v1h-1zM2 11h1v1h-1zM14 11h1v1h-1zM3 12h1v1h-1zM13 12h1v1h-1zM3 13h1v1h-1zM13 13h1v1h-1zM4 14h1v1h-1zM12 14h1v1h-1zM4 15h9v1h-9z'/%3E%3Cpath fill='%23fffaf0' d='M5 1h1v1h-1zM5 2h1v1h-1z'/%3E%3Cpath fill='%23f6e9c8' d='M6 1h1v1h-1zM6 2h1v1h-1zM5 3h2v1h-2zM5 4h2v1h-2zM5 5h2v1h-2zM8 5h2v1h-2zM5 6h2v1h-2zM8 6h2v1h-2zM11 6h1v1h-1zM5 7h2v1h-2zM8 7h2v1h-2zM11 7h1v1h-1zM13 7h1v1h-1zM1 8h2v1h-2zM5 8h7v1h-7zM13 8h1v1h-1zM1 9h3v1h-3zM5 9h9v1h-9zM2 10h12v1h-12zM3 11h11v1h-11zM4 12h9v1h-9zM4 13h1v1h-1zM12 13h1v1h-1zM5 14h1v1h-1zM11 14h1v1h-1z'/%3E%3Cpath fill='%23d9c49a' d='M5 13h7v1h-7zM6 14h5v1h-5z'/%3E%3C/svg%3E";
let kMaoE=null,kMaoK=null,kMaoT0=0,kMaoDS=null,kMaoDT=0,kMaoDemo=null,kMaoW={k:'',t:0,v:null};
function kMaoIni(){if(kMaoE)return;const e=document.createElement('div');e.id='kmao';e.hidden=true;e.setAttribute('aria-hidden','true');
  e.innerHTML='<svg><path class="km-ln"/><path class="km-ar"/><rect class="km-qd"/></svg><i class="km-on"></i><i class="km-hd"></i><i class="km-d"></i><b class="km-t"></b>';
  e.querySelector('.km-d').style.backgroundImage='url("'+K_MAO_IMG+'")';document.body.appendChild(e);const q=function(s){return e.querySelector(s)};
  kMaoE={el:e,ln:q('.km-ln'),ar:q('.km-ar'),qd:q('.km-qd'),on:q('.km-on'),hd:q('.km-hd'),d:q('.km-d'),t:q('.km-t'),txt:null,w:0,h:0,tw:0,th:0}}
// onde fica, na tela, um ponto do mundo (h metros acima do chão) ou o meio de um elemento da página; null se não aparece
function kMaoMundo(x,z,h){const r=stage.getBoundingClientRect();kBV.set(x,(h||0)+kHgt(x,z),z).project(camK);if(kBV.z>1)return null;const sx=r.left+(kBV.x*.5+.5)*r.width,sy=r.top+(.5-kBV.y*.5)*r.height;
  if(sx<r.left+10||sx>r.right-10||sy<r.top+10||sy>r.bottom-10)return null;return [sx,sy]}
function kMaoEl(sel){const el=typeof sel==='string'?document.querySelector(sel):sel;if(!el)return null;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return null;return [r.left+r.width*.5,r.top+r.height*.5]}
function kMaoElG(g,sel){const p=kMaoEl(sel);return p?{g:g,p0:p}:null}
// o ponto da tela está livre para o dedo? (nada da interface por cima: o toque chega ao chão do jogo)
function kMaoLivre(p){if(!p)return false;const e=document.elementFromPoint(p[0],p[1]);return e===cv||e===stage}
// ...e com folga: em volta do dedo e onde a mão fica (embaixo à direita; em cima, se ela vier de ponta-cabeça) também
function kMaoLivreZ(p){if(!kMaoLivre(p))return false;const x=p[0],y=p[1],u=y+(kMaoE&&kMaoE.h||50)+30>innerHeight?-1:1;return kMaoLivre([x-22,y-16])&&kMaoLivre([x+22,y-16])&&kMaoLivre([x-14,y+20])&&kMaoLivre([x+30,y+u*42])&&kMaoLivre([x+8,y+u*62])}
function kMaoDentro(p){if(!p)return false;const r=stage.getBoundingClientRect();return p[0]>r.left+10&&p[0]<r.right-10&&p[1]>r.top+10&&p[1]<r.bottom-10}
// o alvo do mundo escolhido (um ponto do chão, um homem, uma casa, um quadro) fica o mesmo enquanto continuar bom (conferido a
// cada 0,3 s): a mãozinha não pula de um lugar para outro
function kMaoGuarda(k,ok,acha){const now=performance.now(),C=kMaoW;if(C.k===k){if(now-C.t<300)return C.v;if(C.v!==null&&ok(C.v)){C.t=now;return C.v}}const v=acha();kMaoW={k:k,t:now,v:v};return v}
// um ponto do chão perto da companhia onde um toque vira ordem de marcha: na tela, sem nada da interface por cima, sem homem nem casa
const K_MAO_CH=[[12,0],[12,-7],[12,7],[8,-11],[8,11],[16,-5],[16,5],[4,-14],[4,14],[-7,-7],[-7,7],[-11,0],[0,-18],[0,18],[20,0],[-15,-10],[-15,10]];
function kMaoChaoOk(S,x,z){const p=kMaoMundo(x,z,0);return !!p&&kMaoLivreZ(p)&&kPickMan(p[0],p[1])<0&&S.houseAt(x,z)<0}
function kMaoChao(S,k){const v=kMaoGuarda(k,function(v){return kMaoChaoOk(S,v[0],v[1])},function(){const s=Math.sin(S.gf),c=Math.cos(S.gf);
  for(const q of K_MAO_CH){const x=S.ax+s*q[0]+c*q[1],z=S.az+c*q[0]-s*q[1];if(kMaoChaoOk(S,x,z))return [x,z]}return null});return v&&kMaoMundo(v[0],v[1],0)}
// segurar e arrastar: de um ponto livre do chão para o lado (a ponta da seta também na tela)
function kMaoArr(S,k){const v=kMaoGuarda(k,function(v){return kMaoChaoOk(S,v[0],v[1])&&kMaoLivreZ(kMaoMundo(v[2],v[3],0))},function(){const s=Math.sin(S.gf),c=Math.cos(S.gf);
    for(const q of K_MAO_CH){const x=S.ax+s*q[0]+c*q[1],z=S.az+c*q[0]-s*q[1];if(!kMaoChaoOk(S,x,z))continue;for(const l of [11,-11,7,-7]){const x1=x+s*3+c*l,z1=z+c*3-s*l,p1=kMaoMundo(x1,z1,0);if(kMaoDentro(p1)&&kMaoLivreZ(p1))return [x,z,x1,z1]}}return null});
  if(!v)return null;const a=kMaoMundo(v[0],v[1],0),b=kMaoMundo(v[2],v[3],0);return a&&b?{g:'arrasto',p0:a,p1:b}:null}
// um homem da tropa que o toque escolhe mesmo (nada por cima dele, nenhum outro na frente), o mais perto do meio da tela
function kMaoHomemOk(S,j){const ST=CampSim.ST;if(j<0||j>=S.nS||S.ss[j]>=ST.S_PIN||S.sdrv[j]||S.sin[j]||S.sec8[j]<0||j===S.man)return false;const p=kMaoMundo(S.sx[j],S.sz[j],.9);return !!p&&kMaoLivreZ(p)&&kPickMan(p[0],p[1])===j}
function kMaoPerto(S,f){const r=stage.getBoundingClientRect(),cx=r.left+r.width*.5,cy=r.top+r.height*.6,L=[];for(let j=0;j<S.nS;j++){if(!f(j))continue;const p=kMaoMundo(S.sx[j],S.sz[j],.9);if(p)L.push([Math.hypot(p[0]-cx,p[1]-cy),j,p])}return L.sort(function(a,b){return a[0]-b[0]})}
function kMaoHomem(S,k){const j=kMaoGuarda(k,function(j){return kMaoHomemOk(S,j)},function(){const L=kMaoPerto(S,function(j){return S.kind[j]===0});for(let n=0;n<L.length&&n<40;n++)if(kMaoHomemOk(S,L[n][1]))return L[n][1];return null});
  return j===null?null:kMaoMundo(S.sx[j],S.sz[j],.9)}
// o quadro de Escolher: em volta de três a seis homens juntos perto do meio da tela, começando num canto livre
function kMaoQBox(S,m,c){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=0;for(const j of m){if(S.ss[j]>=CampSim.ST.S_DOWN)continue;const p=kMaoMundo(S.sx[j],S.sz[j],.9);if(!p)continue;n++;
    if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}
  if(n<2)return null;x0-=16;x1+=16;y0-=22;y1+=14;const C=c===0?[x0,y0,x1,y1]:c===1?[x1,y1,x0,y0]:c===2?[x0,y1,x1,y0]:[x1,y0,x0,y1];return {g:'quadro',p0:[C[0],C[1]],p1:[C[2],C[3]]}}
function kMaoQLivre(b){const P=b.p0,Q=b.p1;return kMaoLivreZ(P)&&kMaoDentro(Q)&&kMaoLivre(Q)&&kMaoLivre([P[0],Q[1]])&&kMaoLivre([Q[0],P[1]])&&kMaoLivre([(P[0]+Q[0])/2,(P[1]+Q[1])/2])}
function kMaoQuadro(S,k){const ST=CampSim.ST,v=kMaoGuarda(k,function(v){const b=kMaoQBox(S,v.m,v.c);return !!b&&kMaoQLivre(b)},function(){
    const L=kMaoPerto(S,function(j){return S.ss[j]<ST.S_DOWN&&!S.sdrv[j]&&!S.sbrd[j]&&!(S.shs[j]>=0)&&!S.sin[j]}).filter(function(q){return kMaoLivre(q[2])});
    for(let n=0;n<L.length&&n<40;n++){const s=L[n][2];if(!kMaoLivreZ(s))continue;const V=L.filter(function(q){return Math.hypot(q[2][0]-s[0],q[2][1]-s[1])<55}).sort(function(a,b){return Math.hypot(a[2][0]-s[0],a[2][1]-s[1])-Math.hypot(b[2][0]-s[0],b[2][1]-s[1])}).slice(0,6);
      if(V.length<3)continue;const m=V.map(function(q){return q[1]});for(let c=0;c<4;c++){const b=kMaoQBox(S,m,c);if(b&&kMaoQLivre(b))return {m:m,c:c}}}return null});
  return v&&kMaoQBox(S,v.m,v.c)}
// a casa ainda não revistada mais perto da companhia que o toque acerta (nada por cima, nenhum homem na frente)
function kMaoCasaOk(S,v){const h=S.H[v[0]];if(!h||h.looted)return false;const p=kMaoMundo(h.x,h.z,v[1]);if(!p||!kMaoLivreZ(p)||kPickMan(p[0],p[1])>=0)return false;const g=kRay(p[0],p[1]);return S.houseAt(g[0],g[1])===v[0]}
function kMaoCasa(S,k){const v=kMaoGuarda(k,function(v){return kMaoCasaOk(S,v)},function(){const L=[];for(let i=0;i<S.H.length;i++){const h=S.H[i];if(h.looted)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<250)L.push([d,i])}
    L.sort(function(a,b){return a[0]-b[0]});for(let n=0;n<L.length&&n<8;n++)for(const hh of [1.2,.4,2.4])if(kMaoCasaOk(S,[L[n][1],hh]))return [L[n][1],hh];return null});
  return v&&kMaoMundo(S.H[v[0]].x,S.H[v[0]].z,v[1])}
// a fala das casas leva a vista até a casa mais perto ainda não revistada (e só é dita se houver uma a até 250 m)
function kTutCasa(){const S=kS;if(!S)return null;let b=null,bd=250;for(let i=0;i<S.H.length;i++){const h=S.H[i];if(h.looted)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<bd){bd=d;b=h}}return b?[b.x,b.z]:null}
// o alvo da mãozinha em cada fala do tutorial e em cada dica (recalculado a cada quadro: as coisas se mexem)
function kMaoAlvo(k){const S=kS;if(!S||!k)return null;let p;
  switch(k){case 'chao':p=kMaoChao(S,'chao');return p&&{g:'toque',p0:p};
    case 'frente':return kMaoArr(S,'frente');
    case 'pel':return kMaoElG('toque','#kros button.pel:not(.est)');
    case 'homem':p=kMaoHomem(S,'homem');return p&&{g:'toque',p0:p};
    case 'cia':return kMaoElG('toque','#kros button.cia');
    case 'esc':if(kGrp.length){p=kMaoChao(S,'esc-chao');return p&&{g:'toque',p0:p}}if(kSelM)return kMaoQuadro(S,'esc-quadro');return kMaoElG('toque','#k-esc');
    case 'casa':p=kMaoCasa(S,'casa');return p&&{g:'toque',p0:p};
    case 'f_quadrado':return kMaoElG('toque','#kform button[data-f="quadrado"]');
    case 'f_coluna':return kMaoElG('toque','#kform button[data-f="coluna"]');
    case 'fogo':return kMaoElG('aponta','#k-fogo');
    case 'ord':return kMaoElG('aponta','#k-ocup');
    case 'mapa':return kMaoElG('aponta','#kmini');
    case 'carro':{const c=kTutCarro();p=c&&kMaoMundo(c[0],c[1],1);return p&&kMaoLivreZ(p)?{g:'toque',p0:p}:null}
    case 'aju':return kMaoElG('aponta','#k-ajuda');
    case 'pio':return kMaoElG('toque','#kros button.pio');
    case 'barr':if(kArm)return kMaoArr(S,'barr');return kMaoElG('toque','#k-barr')}
  return null}
// alguma janela por cima do jogo (ajuda, pausa, livro, fim)? então a mãozinha some
function kMaoTampado(){for(const id of ['kajuda','kpausa','klivro','kfim']){const e=document.getElementById(id);if(e&&!e.hidden&&e.getClientRects().length)return true}return false}
function kMaoQual(){if(!kS||kLoadOn||kMaoTampado())return null;if(kMaoDemo)return kMaoDemo;if(kS.over)return null;
  if(kDlgC&&kDlgC.tut&&kDlgC.mao){const T=kDlgC.tt||kDlgC.t;if(kDlgN>=T.length*.35){const k=kDlgC.mao;return {k:'t:'+k,alvo:function(){return kMaoAlvo(k)}}}return null}
  if(kMaoDS&&performance.now()<kMaoDT)return kMaoDS;kMaoDS=null;return null}
// uma dica com a mãozinha por alguns segundos (a do tutorial tem a vez)
function kMaoDica(k,alvo,seg){kMaoDS={k:'d:'+k+':'+Math.round(performance.now()),alvo:alvo};kMaoDT=performance.now()+seg*1000}
const K_MAO_TXT={toque:['Toque','Tap'],arrasto:['Segure e arraste','Hold and drag'],quadro:['Arraste','Drag'],aponta:['','']};
function kMaoCirc(el,x,y,r,op){if(op<=0){if(el.style.opacity!=='0')el.style.opacity='0';return}el.style.width=el.style.height=(2*r)+'px';el.style.transform='translate('+(x-r)+'px,'+(y-r)+'px)';el.style.opacity=op}
// o aviso (o quadro de fase) desce para baixo da caixa de fala (e da aba "Ver como") quando os dois aparecem juntos
let kToastY=null;
function kToastPos(){const ph=phaseEl;if(!ph)return;let y=null;if(!ph.hidden&&document.body.classList.contains('kfala')){const d=kEl('kdlg');if(d&&!d.hidden){let b=d.getBoundingClientRect().bottom;const vb=kEl('kd-ver');if(vb&&!vb.hidden)b=Math.max(b,vb.getBoundingClientRect().bottom);
    const pr=(ph.offsetParent||document.body).getBoundingClientRect();y=Math.round(b-pr.top+6)}}if(y!==kToastY){kToastY=y;ph.style.top=y===null?'':y+'px'}}
// com a caixa de fala no alto (deitado), a vista que vai até alguma coisa a põe um pouco abaixo do meio da tela, longe da caixa
function kFocoDesce(q){if(innerHeight>innerWidth)return [q[0],q[1]];const dy=.17*stage.clientHeight,mpp=2*kHalf/Math.max(1,stage.clientHeight),se=Math.sin(K_EL);return [q[0]-Math.sin(kAz)*dy*mpp/se,q[1]-Math.cos(kAz)*dy*mpp/se]}
function kMaoStep(){kToastPos();const sp=kMaoQual();if(!sp){if(kMaoE&&!kMaoE.el.hidden)kMaoE.el.hidden=true;return}kMaoIni();const E=kMaoE,now=performance.now();
  if(sp.k!==kMaoK){kMaoK=sp.k;kMaoT0=sp.t0||now}const a=sp.alvo();if(!a){if(!E.el.hidden)E.el.hidden=true;return}if(E.el.hidden)E.el.hidden=false;
  if(!E.w){E.w=E.d.offsetWidth||34;E.h=E.d.offsetHeight||34}
  const tx=sp.txt||trL(K_MAO_TXT[a.g][0],K_MAO_TXT[a.g][1]);if(E.txt!==tx){E.txt=tx;E.t.textContent=tx;E.t.style.display=tx?'':'none';E.tw=E.t.offsetWidth;E.th=E.t.offsetHeight}
  // quando a mão (e a etiqueta) não cabem embaixo do dedo, ela vem de cima (de ponta-cabeça); perto da borda direita, vem da
  // esquerda (o dedo fica no lugar)
  const fy=a.p0[1]+E.h+(tx?E.th+4:0)+6>innerHeight?-1:1,fx=a.p0[0]>innerWidth-E.w*1.5?-1:1,hx=E.w*5.6/17,hy=E.h*.6/17,t=(now-kMaoT0)/1000;
  let x=a.p0[0],y=a.p0[1],s=1,op=1,on=0,onr=0,hd=0,hdr=0,ln=null,qd=null,seta=false;
  if(a.g==='toque'){const u=t%1.5;if(u<.35){const k=u/.35;x+=fx*(1-k)*16;y+=fy*(1-k)*20;op=k}else if(u<.55)s=.84;if(u>=.4&&u<1.1){const k=(u-.4)/.7;on=.95*(1-k);onr=5+k*22}if(u>1.15)op=Math.max(0,1-(u-1.15)/.3)}
  else if(a.g==='aponta'){const b=(1+Math.sin(t*6))*4;x+=fx*(b*.6+2);y+=fy*(b+3);op=Math.min(1,t*3)}
  else{const P=a.p0,Q=a.p1,u=t%2.8,arr=a.g==='arrasto';
    if(u<.3){const k=u/.3;x+=fx*(1-k)*16;y+=fy*(1-k)*20;op=k}
    else if(u<.75){s=.84;if(arr){hd=.85;hdr=24-(u-.3)/.45*14}}
    else if(u<1.75){s=.84;let k=(u-.75)/1;k=k*k*(3-2*k);x=P[0]+(Q[0]-P[0])*k;y=P[1]+(Q[1]-P[1])*k;if(arr)ln=[P[0],P[1],x,y];else qd=[P[0],P[1],x,y]}
    else{x=Q[0];y=Q[1];if(u>2.1)op=Math.max(0,1-(u-2.1)/.5);if(arr){ln=[P[0],P[1],x,y];seta=true}else qd=[P[0],P[1],x,y]}}
  E.d.style.transform='translate('+Math.round(x-hx)+'px,'+Math.round(y-hy)+'px) scale('+(s*fx)+','+(s*fy)+')';E.d.style.opacity=op;
  kMaoCirc(E.on,a.p0[0],a.p0[1],onr,on);kMaoCirc(E.hd,x,y,hdr,hd);
  if(ln){E.ln.setAttribute('d','M'+ln[0].toFixed(1)+' '+ln[1].toFixed(1)+'L'+ln[2].toFixed(1)+' '+ln[3].toFixed(1));E.ln.style.opacity=op}else E.ln.style.opacity=0;
  if(seta&&ln){const ang=Math.atan2(ln[3]-ln[1],ln[2]-ln[0]),L=13,W=8,ex=ln[2],ey=ln[3],c=Math.cos(ang),sn=Math.sin(ang);E.ar.setAttribute('d','M'+(ex+c*4).toFixed(1)+' '+(ey+sn*4).toFixed(1)+'L'+(ex-c*L-sn*W).toFixed(1)+' '+(ey-sn*L+c*W).toFixed(1)+'L'+(ex-c*L+sn*W).toFixed(1)+' '+(ey-sn*L-c*W).toFixed(1)+'Z');E.ar.style.opacity=op}else E.ar.style.opacity=0;
  if(qd){E.qd.setAttribute('x',Math.min(qd[0],qd[2]).toFixed(1));E.qd.setAttribute('y',Math.min(qd[1],qd[3]).toFixed(1));E.qd.setAttribute('width',Math.abs(qd[2]-qd[0]).toFixed(1));E.qd.setAttribute('height',Math.abs(qd[3]-qd[1]).toFixed(1));E.qd.style.opacity=op}else E.qd.style.opacity=0;
  // a etiqueta embaixo da mão (ou em cima, com a mão de ponta-cabeça)
  if(tx){const bx=(E.h-hy)*s,ty=fy>0?Math.round(y+bx+3):Math.round(y-bx-E.th-3),txx=Math.round(Math.max(4,Math.min(innerWidth-E.tw-4,x-E.tw*(fx>0?.35:.65))));E.t.style.transform='translate('+txx+'px,'+ty+'px)';E.t.style.opacity=op}}
// ---- as dicas na hora do uso, com a mãozinha
// um homem caiu: toque num soldado perto dele (se ninguém estiver escolhido) e depois no ferido
function kMaoFerido(w){kMaoDica('ferido',function(){const S=kS,ST=CampSim.ST;if(w<0||w>=S.nS||S.ss[w]!==ST.S_DOWN)return null;
  if(S.man>=0){const p=kMaoMundo(S.sx[w],S.sz[w],.2);return p&&kMaoLivre(p)?{g:'toque',p0:p}:null}
  const j=kMaoGuarda('d:ferido:'+w,function(j){return kMaoHomemOk(S,j)},function(){const L=[];for(let j=0;j<S.nS;j++){if(j===w||S.kind[j]!==0)continue;L.push([Math.hypot(S.sx[j]-S.sx[w],S.sz[j]-S.sz[w]),j])}
    L.sort(function(a,b){return a[0]-b[0]});for(let n=0;n<L.length&&n<12;n++)if(kMaoHomemOk(S,L[n][1]))return L[n][1];return null});
  const p=j!==null&&kMaoMundo(S.sx[j],S.sz[j],.9);return p?{g:'toque',p0:p}:null},16)}
// o mordido: toque nele; com ele escolhido, o botão Cirurgião
// (some quando ele já espera o cirurgião; o dedo vai onde o toque escolhe ele mesmo, não o vizinho)
function kMaoMordido(i){kMaoDica('mord',function(){const S=kS;if(i<0||i>=S.nS||!S.sinf[i]||S.scau[i]||S.ss[i]>=CampSim.ST.S_PIN)return null;if(S.man===i)return kMaoElG('toque','#k-cirg');
  let q=null;for(const hh of [.9,.6,1.3,.3]){const p=kMaoMundo(S.sx[i],S.sz[i],hh);if(!p||!kMaoLivre(p))continue;if(kPickMan(p[0],p[1])===i)return {g:'toque',p0:p};if(!q)q=p}return q&&{g:'toque',p0:q}},10)}
// a bandeira no chão: toque nela
function kMaoBand(){kMaoDica('band',function(){const S=kS;if(!S.band.length)return null;const B=S.band[0],p=kMaoMundo(B.x,B.z,.1);return p&&kMaoLivre(p)?{g:'toque',p0:p}:null},8)}
// ---- "Como jogar": os assuntos, cada um com o vídeo curto (tutorial/<id>.mp4) e uma explicação
const K_COMO=[['marchar','Marchar','Marching','Toque no chão: quem está escolhido marcha para lá (a companhia, um pelotão, um grupo ou um homem).','Tap the ground: whoever is selected marches there (the company, a platoon, a group or one man).'],
  ['frente','Virar a frente','Facing','Segure o dedo no chão e arraste: a seta mostra para onde a formação vai olhar e a largura dela.','Hold your finger on the ground and drag: the arrow shows where the formation will face and how wide it is.'],
  ['pelotao','Pelotões','Platoons','Os cartões embaixo, à esquerda, escolhem um pelotão; as ordens vão só para ele. O cartão da bandeira chama a companhia inteira de volta.','The cards at the bottom left pick a platoon; orders go to it alone. The colour card calls the whole company back.'],
  ['homem','Um homem só','One man','Toque num soldado: a ficha dele aparece e as ordens vão só para ele. Voltar à fila o devolve ao pelotão.','Tap a soldier: his record appears and orders go to him alone. Back to the ranks returns him to his platoon.'],
  ['quadro','Escolher vários','Selecting several','Toque em Escolher, no alto, e arraste um quadro em volta dos homens; depois toque no chão para mandá-los.','Tap Select at the top and drag a box around the men; then tap the ground to send them.'],
  ['formacao','Formações','Formations','Linha: todos atiram. Coluna: marcham mais depressa. Quadrado: ninguém os pega pelas costas. Fileiras: uma, duas ou três.','Line: everyone fires. Column: they march faster. Square: nobody takes them from behind. Ranks: one, two or three.'],
  ['ferido','Feridos','Wounded','Um homem caiu: toque num soldado e depois no ferido; ele o arrasta até o cirurgião. Ferido deixado para trás é devorado.','A man is down: tap a soldier, then the wounded man; he drags him to the surgeon. A wounded man left behind is devoured.'],
  ['obra','Obras','Works','Toque no cartão do machado (os pioneiros), escolha a obra e segure o dedo no lugar, arrastando para a direção. Gastam suprimentos.','Tap the axe card (the pioneers), pick the work and hold your finger on the spot, dragging towards its facing. They cost supplies.'],
  ['casa','Casas','Houses','Toque numa casa para revistá-la. Com Ocupar, toque nela para pôr homens nas janelas. Tábuas reforçam as janelas.','Tap a house to search it. With Occupy, tap it to put men at the windows. Boards reinforce the windows.'],
  ['mordido','Mordidos','Bitten men','Toque no mordido: Cirurgião (antes da febre, costuma curar) ou Dar fim. Sem nada, ele vira infectado.','Tap the bitten man: Surgeon (before the fever, it usually works) or End it. Left alone, he turns.'],
  ['dicas','Outras dicas','Other tips','Fogo apagado: os homens seguram o fogo (o tiro atrai infectados). Carroças: toque numa para tirar cartuchos. Dois dedos aproximam a vista. Muro alto: ninguém atira por cima. A marcha acaba se o capitão cair.','Fire off: the men hold their fire (shots draw the infected). Wagons: tap one for cartridges. Two fingers zoom. High walls: no one fires over them. The march ends if the captain falls.']];
let kComoSel=null;
function kComoVe(on){if(on)kComoMostra(kComoSel||'marchar');else{const v=document.getElementById('kaj-vid');if(v)try{v.pause()}catch(e){}}}
function kComoUi(){const L=document.getElementById('kaj-l');if(!L||L.childElementCount)return;K_COMO.forEach(function(c){const b=document.createElement('button');b.type='button';b.dataset.c=c[0];b.textContent=trL(c[1],c[2]);L.appendChild(b)})}
function kComoMostra(id){kComoUi();const c=K_COMO.find(function(q){return q[0]===id})||K_COMO[0];kComoSel=c[0];
  document.querySelectorAll('#kaj-l button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===c[0]?'true':'false')});
  const v=document.getElementById('kaj-vid'),tx=document.getElementById('kaj-txt'),sem=c[0]==='dicas';tx.textContent=trL(c[3],c[4]);const box=document.getElementById('kaj-v');box.classList.toggle('sem',sem);
  if(sem){v.pause();v.removeAttribute('src');v.load();return}const src='tutorial/'+c[0]+'.mp4';if(v.getAttribute('src')!==src){v.setAttribute('src',src);box.classList.remove('erro')}try{v.currentTime=0;const pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}}
function kComoAbre(id){kAjuda(true);kComoMostra(id||kComoSel||'marchar')}
(function(){const aj=document.getElementById('kajuda');if(aj&&aj.parentNode!==document.body)document.body.appendChild(aj);
  const L=document.getElementById('kaj-l'),v=document.getElementById('kaj-vid');if(!L||!v)return;
  L.addEventListener('click',function(e){const b=e.target.closest('button');if(b)kComoMostra(b.dataset.c)});
  v.addEventListener('error',function(){const box=document.getElementById('kaj-v');if(box&&v.getAttribute('src'))box.classList.add('erro')});
  const kf=document.getElementById('kform');if(kf)kf.addEventListener('click',function(e){const b=e.target.closest('button');if(b&&b.dataset.f)kTutEv('f_'+b.dataset.f)});
  const ver=document.getElementById('kd-ver');if(ver)ver.addEventListener('click',function(e){e.stopPropagation();if(kDlgC&&kDlgC.vid)kComoAbre(kDlgC.vid)})})();
// ===================== v97: SANGUE (Blood & Gore) =====================
// Gotas de verdade: um InstancedMesh só (uma chamada de desenho) com até K_GMAX gotas no ar; cada uma cai com a gravidade e, ao
// tocar o chão, vira uma mancha comprida na direção em que vinha. Manchas e poças vão para outro InstancedMesh (kG.sm), com a cor
// de cada uma (o sangue fresco é mais vivo, o que escorre do corpo mais escuro), que guarda K_GSPMAX e recicla as mais antigas.
// De onde sai: (1) as finalizações: cada golpe da cena (golpes.js) que tem sangue ('sg') jorra no instante e no ponto do corpo em
// que o golpe pega, para longe de quem bate; o golpe no chão das finalizações de dois golpes (rasteira e finalização, perna e
// nuca, crava e arranca) é o maior e deixa uma poça; o pó ('po') do chute e da coronhada também sai; (2) os cotos (cabeça, braço
// ou perna decepados): o jato quando o pedaço sai e depois golfadas por um segundo e meio (a perna, enquanto ele se arrasta);
// (3) as outras mortes: para longe de quem matou (o tiro sai pelas costas); (4) os homens feridos; (5) quem é arrastado deixa um
// rastro; (6) debaixo de cada corpo uma poça cresce devagar; (7) os infectados comendo pingam.
const K_GMAX=420,K_GSPMAX=1500;let kG=null;
function kGoreInit(){if(kG||typeof kScene==='undefined'||!kScene)return;
  const gm=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xffffff}),K_GMAX);gm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  gm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(K_GMAX*3),3);gm.instanceColor.setUsage(THREE.DynamicDrawUsage);gm.count=0;gm.frustumCulled=false;kScene.add(gm);
  const sg=new THREE.CircleGeometry(1,9);sg.rotateX(-Math.PI/2);
  const sm=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}),K_GSPMAX);sm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(K_GSPMAX*3),3);sm.instanceColor.setUsage(THREE.DynamicDrawUsage);sm.count=0;sm.frustumCulled=false;sm.renderOrder=1;kScene.add(sm);
  kG={m:gm,A:gm.instanceMatrix.array,C:gm.instanceColor.array,n:0,P:new Float32Array(K_GMAX*3),V:new Float32Array(K_GMAX*3),T:new Float32Array(K_GMAX),R:new Float32Array(K_GMAX),
    sm:sm,SA:sm.instanceMatrix.array,SC:sm.instanceColor.array,sn:0,pool:[],fe:{},fin:new Float32Array(512).fill(-1),zd:new Float32Array(2048).fill(-1),dg:new Map(),rig:null,
    v:new THREE.Vector3(),w:new THREE.Vector3(),d:new THREE.Vector3(),cor:false}}
function kGoreReset(){const G=kG;if(!G)return;G.n=0;G.sn=0;G.m.count=0;G.sm.count=0;G.pool.length=0;G.fin.fill(-1);G.zd.fill(-1);G.dg.clear()}
// o mundo recua (a janela da simulação andou): gotas, manchas e poças vão junto
function kGoreShift(dx,dz){const G=kG;if(!G)return;for(let i=0;i<G.n;i++){G.P[i*3]-=dx;G.P[i*3+2]-=dz}const A=G.SA;for(let k=0;k<K_GSPMAX;k++){A[k*16+12]-=dx;A[k*16+14]-=dz}
  G.sm.instanceMatrix.needsUpdate=true;G.pool.forEach(function(p){p.x-=dx;p.z-=dz});G.dg.forEach(function(q){q[0]-=dx;q[1]-=dz})}
// uma mancha no chão em (x, z): comprimento l e largura w (m), o comprimento na direção a (rad, no plano: a=atan2(-dz,dx)),
// fresca de 0 (escura, do corpo) a 1 (viva, do jato). Devolve o índice (as poças crescem mexendo nele)
function kGsp(x,z,l,w,a,fr){const G=kG;if(!G)return -1;const i=G.sn%K_GSPMAX,o=i*16,A=G.SA,c=Math.cos(a),s=Math.sin(a);
  A[o]=c*l;A[o+1]=0;A[o+2]=-s*l;A[o+3]=0;A[o+4]=0;A[o+5]=1;A[o+6]=0;A[o+7]=0;A[o+8]=s*w;A[o+9]=0;A[o+10]=c*w;A[o+11]=0;A[o+15]=1;kOnGnd(A,o,x,z,.036+(i%17)*.0004);
  const C=G.SC,k=i*3,r=.26+.2*fr+Math.random()*.05;C[k]=r;C[k+1]=r*(.07+.04*fr);C[k+2]=r*.07;G.sn++;G.sm.count=Math.min(K_GSPMAX,G.sn);G.sm.instanceMatrix.needsUpdate=true;G.cor=true;return i}
// n gotas saindo de (x, y, z) na direção (dx, dy, dz), com a velocidade v (m/s), espalhadas por sp (0 a 1); r, o tamanho
function kGotas(x,y,z,dx,dy,dz,n,v,sp,r){const G=kG;if(!G)return;r=r||.03;for(let q=0;q<n;q++){let i=G.n;if(i>=K_GMAX)i=Math.floor(Math.random()*K_GMAX);else G.n++;
    const p=i*3,u=v*(.45+Math.random()*.75);G.P[p]=x+(Math.random()-.5)*.06;G.P[p+1]=y+(Math.random()-.5)*.06;G.P[p+2]=z+(Math.random()-.5)*.06;
    G.V[p]=(dx+(Math.random()-.5)*2*sp)*u;G.V[p+1]=(dy+(Math.random()-.2)*sp)*u+.5;G.V[p+2]=(dz+(Math.random()-.5)*2*sp)*u;G.T[i]=2.6;G.R[i]=r*(.5+Math.random()*.9);
    const C=G.C,c=i*3,k=.36+Math.random()*.2;C[c]=k;C[c+1]=k*.05;C[c+2]=k*.045}
  G.m.count=G.n;G.m.instanceColor.needsUpdate=true}
function kGotaTira(i){const G=kG,j=--G.n;if(i===j)return;const P=G.P,V=G.V,C=G.C;for(let q=0;q<3;q++){P[i*3+q]=P[j*3+q];V[i*3+q]=V[j*3+q];C[i*3+q]=C[j*3+q]}G.T[i]=G.T[j];G.R[i]=G.R[j]}
// uma poça que cresce: até o raio r em T segundos (de jogo), depois de 'at' segundos
function kPoca(x,z,r,T,at){const G=kG;if(!G)return;if(G.pool.length>=48)G.pool.shift();G.pool.push({x:x,z:z,r:r,T:T||7,t:-(at||0),i:-1,a:Math.random()*6.283,e:.7+Math.random()*.4})}
// onde está, no mundo, o osso b do infectado z na morte k, d segundos depois de começar (o boneco de pose, sem desenho); dir, o
// sentido do osso (do pai para ele: o coto aponta para lá)
function kGoreOsso(S,z,k,d,b,out,dir){const G=kG;if(!G.rig)G.rig=cqRig();const R=G.rig,pu=FC.u;zdPoseZ(R,ZDEATH[k],d);if(pu)fBegin(pu);R.root.updateMatrixWorld(true);
  const B=R.bones[b];B.getWorldPosition(out);if(dir){B.parent.getWorldPosition(G.w);dir.subVectors(out,G.w);const l=dir.length()||1;dir.multiplyScalar(1/l)}
  const f=S.zf[z],c=Math.cos(f),s=Math.sin(f),x=out.x,zz=out.z,zin=S.zin[z]?kHin(S.zin[z])+(S.zup?S.zup[z]*K_ANDAR:0):undefined;out.x=S.zx[z]+x*c+zz*s;out.z=S.zz[z]-x*s+zz*c;out.y+=zin===undefined?kHgt(S.zx[z],S.zz[z]):zin;
  if(dir){const a=dir.x,e=dir.z;dir.x=a*c+e*s;dir.z=-a*s+e*c}return out}
function kGoreVe(x,y,z){return kInView(x,y,z)&&kFogVis(x,z)>.05}
// a tabela dos eventos de sangue e pó de cada finalização (classe K, golpe f da tabela CampSim.FIN), com o ponto do corpo no espaço
// de quem bate: [instante, 1 sangue / 0 pó, x, y, z, 1 se é o golpe no chão (o maior)]
function kGoreFinEv(K,f){const G=kG,key=K+'_'+f;let L=G.fe[key];if(L!==undefined)return L;L=[];
  try{const F=CampSim.FIN[K][f],u=kUnit(K,false).u,SC=kFinScene(u,F[0]),v=new THREE.Vector3();
    SC.ev.forEach(function(e){if((e[1]!=='sg'&&e[1]!=='po')||!CQP[e[2]])return;cqZombPt(SC,0,e[0],CQP[e[2]],v);L.push([e[0],e[1]==='sg'?1:0,v.x,v.y,v.z,e[1]==='sg'&&e[0]>F[2]+.3?1:0])})}catch(er){L=[]}
  G.fe[key]=L;return L}
// um golpe da finalização pegou: o soldado i, o evento e da tabela
function kGoreGolpe(S,i,e){const f=S.sf[i],c=Math.cos(f),s=Math.sin(f),gy=S.sin[i]?kHin(S.sin[i]):kHgt(S.sx[i],S.sz[i]),x=S.sx[i]+e[2]*c+e[4]*s,z=S.sz[i]-e[2]*s+e[4]*c,y=gy+e[3];
  let dx=x-S.sx[i],dz=z-S.sz[i];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const ve=kGoreVe(x,y,z);
  if(!e[1]){if(ve)kFx.puff(new THREE.Vector3(x,e[3],z),0xb8b0a0,5,.6,.6,.022,0);return}
  const big=e[5];
  if(ve){kGotas(x,y,z,dx*.75,big?.15:.35,dz*.75,big?24:12,big?3.0:2.5,big?.55:.42,big?.036:.03);if(big)kGotas(x,y,z,dx*.35,1,dz*.35,6,2.1,.3,.03);
    kFx.puff(new THREE.Vector3(x,e[3],z),0x7a1010,big?5:3,.5,.35,.045,0)}
  // no chão, logo à frente do golpe
  for(let q=0;q<(big?3:2);q++){const r=.15+Math.random()*.55;kGsp(x+dx*r+(Math.random()-.5)*.25,z+dz*r+(Math.random()-.5)*.25,.12+Math.random()*.16,.06+Math.random()*.06,Math.atan2(-dz,dx),1)}
  // a poça do golpe no chão fica debaixo do corpo, onde ele termina de cair (no 'crava e arranca' o chute o joga para trás)
  if(big){const zi=S.stg[i];let px=x,pz=z;if(zi>=0&&zi<S.nZ&&S.zs[zi]===CampSim.ST.Z_DYING){try{kGoreOsso(S,zi,S.zdk[zi],ZDEATH[S.zdk[zi]].T,1,kG.v,null);px=kG.v.x;pz=kG.v.z}catch(er){}}kPoca(px,pz,.55+Math.random()*.2,6,.4);if(ve){SND.play('corte',kVol(x,z)*.85,0,.07);SND.play('ossos'+(1+Math.floor(Math.random()*2)),kVol(x,z)*.7,0,.12)}}}
// a morte de um infectado (evento 2: [2, x, z, como, quem]); nas finalizações quem cuida do sangue é a cena
function kGoreMorte(S,e){const G=kG;if(!G)return false;const ST=CampSim.ST,by=e[4],x=e[1],z=e[2];
  const fin=by>=0&&by<S.nS&&S.ss[by]===ST.S_MELEE&&S.sfin[by]>0;
  // o infectado que acabou de morrer ali (a poça debaixo do corpo, quando ele estiver no chão)
  let zi=-1;for(let q=0;q<S.nZ;q++)if(S.zs[q]===ST.Z_DYING&&S.zt[q]<.2&&Math.abs(S.zx[q]-x)<.02&&Math.abs(S.zz[q]-z)<.02){zi=q;break}
  if(zi>=0){const dk=S.zdk[zi],D=ZDEATH[dk];if(D){try{kGoreOsso(S,zi,dk,D.T,1,G.v,null);kPoca(G.v.x,G.v.z,(D.cut?.62:.45)+Math.random()*.25,8,CampSim.ZDT[dk]*(S.zq[zi]?.55:.9)*.7)}catch(er){}}}
  if(fin)return true;
  let dx=0,dz=0;if(by>=0&&by<S.nS){dx=x-S.sx[by];dz=z-S.sz[by];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
  const gy=kHgt(x,z),ve=kGoreVe(x,gy+1,z),tiro=e[3]!==1;
  kSplat(x,z,.35+Math.random()*.3);for(let q=0;q<3;q++)kSplat(x+(Math.random()-.5)*1.4,z+(Math.random()-.5)*1.4,.07+Math.random()*.14);
  if(ve){kFx.puff(new THREE.Vector3(x,1.1,z),0x8a1414,3,1.0,.5,.045,0);
    if(dx||dz)kGotas(x+dx*.12,gy+1.15,z+dz*.12,dx*.9,tiro?.12:.3,dz*.9,tiro?10:12,tiro?3.4:2.6,.4,.03);else kGotas(x,gy+1.1,z,0,.6,0,9,2,.8,.03)}
  // o tiro sai pelas costas: um risco comprido no chão atrás dele
  if(dx||dz)for(let q=0;q<(tiro?3:2);q++){const r=.5+Math.random()*(tiro?1.6:.9);kGsp(x+dx*r,z+dz*r,.14+Math.random()*.22,.05+Math.random()*.05,Math.atan2(-dz,dx),1)}
  return true}
// um homem ferido (evento 5: [5, x, z, 0, i]) ou morto (3) ou caído (10)
function kGoreHomem(S,e){const k=e[0],x=e[1],z=e[2],gy=kHgt(x,z);if(k===5){if(kGoreVe(x,gy+1.2,z)){const a=Math.random()*6.283;kGotas(x,gy+1.2,z,Math.cos(a)*.6,.3,Math.sin(a)*.6,7,2.2,.6,.028)}
    kGsp(x+(Math.random()-.5)*.6,z+(Math.random()-.5)*.6,.1+Math.random()*.1,.07+Math.random()*.05,Math.random()*6.283,.9)}
  else if(k===3)kPoca(x+(Math.random()-.5)*.3,z+(Math.random()-.5)*.3,.6+Math.random()*.2,9,1.2);else if(k===10)kPoca(x+(Math.random()-.5)*.3,z+(Math.random()-.5)*.3,.34+Math.random()*.12,12,.8)}
// a cada quadro: as gotas no ar, as poças crescendo, os golpes das finalizações, os cotos, os arrastados e os que comem
function kGoreStep(sim,dt,S){const G=kG;if(!G||!S)return;const ST=CampSim.ST;
  if(sim>0){
    // as finalizações: cada evento da cena na hora certa (o tempo da cena é o S.st do soldado)
    if(G.fin.length<S.nS){const f=new Float32Array(S.nS+256).fill(-1);f.set(G.fin);G.fin=f}
    for(let i=0;i<S.nS;i++){if(S.ss[i]!==ST.S_MELEE||!S.sfin[i]||!CampSim.FIN){G.fin[i]=-1;continue}const t=S.st[i],p=G.fin[i];G.fin[i]=t;if(p<0&&t>.5)continue;
      const L=kGoreFinEv(S.sfc[i],S.sfin[i]-1);for(let q=0;q<L.length;q++){const e=L[q];if(p<e[0]&&t>=e[0])kGoreGolpe(S,i,e)}}
    // os cotos: o jato quando o pedaço sai, depois golfadas
    if(G.zd.length<S.nZ){const f=new Float32Array(S.nZ+512).fill(-1);f.set(G.zd);G.zd=f}
    for(let z=0;z<S.nZ;z++){const st=S.zs[z];
      if(st===ST.Z_EAT||st===ST.Z_EATW){if(Math.random()<sim*.7){const x=S.zx[z]+Math.sin(S.zf[z])*.45,zz=S.zz[z]+Math.cos(S.zf[z])*.45,gy=kHgt(x,zz);if(kGoreVe(x,gy+.4,zz)){kGotas(x,gy+.45,zz,0,.2,0,3,.9,.7,.025);if(Math.random()<.5)kGsp(x+(Math.random()-.5)*.4,zz+(Math.random()-.5)*.4,.12+Math.random()*.1,.08+Math.random()*.06,Math.random()*6.283,.6)}}continue}
      if(st!==ST.Z_DYING){continue}const dk=S.zdk[z],D=ZDEATH[dk],C=D&&D.cut;if(!C)continue;const d=S.zt[z]/(S.zq[z]?.55:.9);let p=G.zd[z];if(d<p)p=-1;G.zd[z]=d;
      const fim=Math.max(C.t+1.5,(D.fim||0)+.2);if(d<C.t||p>=fim)continue;const pri=p<C.t,bate=pri||Math.floor(d/.13)!==Math.floor(p/.13);if(!bate)continue;
      const x0=S.zx[z],z0=S.zz[z];if(!kGoreVe(x0,kHgt(x0,z0)+.8,z0))continue;
      try{kGoreOsso(S,z,dk,d,C.bone,G.v,G.d)}catch(er){continue}const P=G.v,Dd=G.d,pu=.65+.35*Math.abs(Math.sin(d*7.5));
      if(pri){kGotas(P.x,P.y,P.z,Dd.x,Dd.y+.25,Dd.z,18,3.1,.32,.034);kGsp(P.x,P.z,.2+Math.random()*.1,.14,Math.atan2(-Dd.z,Dd.x),1)}
      else{kGotas(P.x,P.y,P.z,Dd.x,Dd.y+.15,Dd.z,3,2.1*pu,.25,.026);if(Math.random()<.45)kGsp(P.x+Dd.x*.3,P.z+Dd.z*.3,.08+Math.random()*.08,.05+Math.random()*.04,Math.random()*6.283,.85)}}
    // quem é arrastado deixa um rastro
    for(let i=0;i<S.nS;i++){if(S.ss[i]!==ST.S_DRAG)continue;const w=S.srs[i];if(w<0||w>=S.nS)continue;const x=S.sx[w],z=S.sz[w];let q=G.dg.get(w);if(!q){G.dg.set(w,[x,z]);continue}
      const dx=x-q[0],dz=z-q[1],l=Math.hypot(dx,dz);if(l<.42)continue;kGsp(x-dx*.5,z-dz*.5,l*.55,.07+Math.random()*.05,Math.atan2(-dz,dx),.7);q[0]=x;q[1]=z}
    if(G.dg.size>24)G.dg.clear()}
  // as gotas no ar
  if(G.n){const A=G.A,P=G.P,V=G.V,T=G.T,R=G.R,h=sim>0?Math.min(sim,.05):0;
    if(h>0)for(let i=G.n-1;i>=0;i--){const p=i*3;T[i]-=h;V[p+1]-=9.8*h;P[p]+=V[p]*h;P[p+1]+=V[p+1]*h;P[p+2]+=V[p+2]*h;const gy=kHgt(P[p],P[p+2]);
      if(P[p+1]<=gy+.015){const sp=Math.hypot(V[p],V[p+2]),r=R[i];kGsp(P[p],P[p+2],r*(1.3+Math.min(3.2,sp*.9)),r*1.25,Math.atan2(-V[p+2],V[p]),.95);kGotaTira(i);continue}
      if(T[i]<=0)kGotaTira(i)}
    for(let i=0;i<G.n;i++){const o=i*16,p=i*3,r=R[i];A[o]=r;A[o+1]=0;A[o+2]=0;A[o+3]=0;A[o+4]=0;A[o+5]=r*1.25;A[o+6]=0;A[o+7]=0;A[o+8]=0;A[o+9]=0;A[o+10]=r;A[o+11]=0;A[o+12]=P[p];A[o+13]=P[p+1];A[o+14]=P[p+2];A[o+15]=1}
    G.m.count=G.n;G.m.instanceMatrix.needsUpdate=true;G.m.instanceColor.needsUpdate=true}else if(G.m.count){G.m.count=0}
  // as poças crescendo
  if(sim>0&&G.pool.length){const A=G.SA;for(let k=G.pool.length-1;k>=0;k--){const q=G.pool[k];q.t+=sim;if(q.t<0)continue;
      if(q.i<0){q.i=kGsp(q.x,q.z,.05,.05,q.a,.15);if(q.i<0){G.pool.splice(k,1);continue}}
      const u=Math.min(1,q.t/q.T),s=q.r*(1-Math.pow(1-u,2.2))+.05,o=q.i*16,c=Math.cos(q.a),sn=Math.sin(q.a);A[o]=c*s*q.e;A[o+2]=-sn*s*q.e;A[o+8]=sn*s;A[o+10]=c*s;kOnGnd(A,o,q.x,q.z,.034+(q.i%17)*.0004);
      G.sm.instanceMatrix.needsUpdate=true;if(u>=1)G.pool.splice(k,1)}}
  if(G.cor){G.cor=false;G.sm.instanceColor.needsUpdate=true}}
// v73: o jogo se joga deitado; com o celular em pé (no navegador; o APK fica sempre deitado), a tela #kgira cobre tudo e o
// tempo do jogo para até deitar de novo
let kGira=false;{const mq=window.matchMedia?matchMedia('(orientation:portrait) and (pointer:coarse)'):null;const f=function(){kGira=!!(mq&&mq.matches)};f();if(mq){if(mq.addEventListener)mq.addEventListener('change',f);else if(mq.addListener)mq.addListener(f)}}
// v73: os comentários dos soldados (K_BARK, de i18n/falas.py): curtos, na língua e com a voz de quem fala (escoceses em inglês,
// prussianos em alemão, franceses em francês; o mesmo homem tem sempre a mesma voz; o balão mostra a tradução) e um balão em cima dele por uns segundos. Nunca por cima de uma fala da história,
// do tutorial ou de outro comentário: um a cada 9 s no mínimo, e cada ocasião tem a sua espera. Ocasiões: a luta começa (ve),
// um homem cai (cai), infectados numa carroça (car), a luta acaba depois de durar (fim), e a marcha calma (mar; na chuva, chu)
// v84: FALAS COM RESPOSTA (só cosmético): depois de certas falas, outro soldado ali perto responde
const K_BARKR={SOL_MAR_1:'SOL_R_MAR_1',SOL_MAR_2:'SOL_R_MAR_2',SOL_MAR_3:'SOL_R_MAR_3',SOL_MAR_4:'SOL_R_MAR_4',SOL_MAR_5:'SOL_R_MAR_5',SOL_MAR_6:'SOL_R_MAR_6',SOL_FIM_2:'SOL_R_FIM_2',SOL_FIM_3:'SOL_R_FIM_3',SOL_REC_1:'SOL_R_REC_1',SOL_MUN_2:'SOL_R_MUN_2',SOL_VE_3:'SOL_VE_2',SOL_CEN_2:'SOL_R_CEN_2',SOL_HGC_4:'SOL_R_HGC_4',SOL_CAI_1:'SOL_CAI_2',SOL_MOR_1:'SOL_MOR_2',SOL_CHU_1:'SOL_CHU_2'};
function kBarkResp(S){const B=kBk,R=B.rsp;B.rsp=null;if(!R||!kBarkLivre())return;const ST=CampSim.ST,a=R.de;if(a<0||a>=S.nS||S.ss[a]>=ST.S_DYING)return;let q=null;for(const c in K_BARK){const f=K_BARK[c].find(function(x){return x[0]===R.id});if(f){q=f;break}}if(!q)return;
  const ka=kBarkLg(S,a),na=q[2+ka]||4;let b=-1,bd=81,bk=0;for(let j=0;j<S.nS;j++){if(j===a||j===S.cap||S.sec8[j]<0||S.ss[j]>=ST.S_PIN)continue;const kj=kBarkLg(S,j),n=q[2+kj];if(!n)continue;
    const d=(S.sx[j]-S.sx[a])*(S.sx[j]-S.sx[a])+(S.sz[j]-S.sz[a])*(S.sz[j]-S.sz[a])+(kj===ka?((j%na)===(a%na)?40:-10):0);if(d<bd){bd=d;b=j;bk=kj}}if(b<0)return;
  B.i=b;B.t=Math.max(B.t,7);const n=q[2+bk];if(n&&CFG.voz&&SND.voz)B.a=SND.voz('sons/vozes/'+K_BARKL[bk]+'/'+q[0]+'_'+(b%n+1)+'.mp3',kBarkGanho(S.sx[b],S.sz[b]));const t=tr(q[1]);B.el.firstChild.textContent='“'+t+'”';B.vt=Math.max(2.4,1.3+t.split(' ').length*.32);B.el.hidden=false;kBarkPos(S)}
const K_BARKW={ve:35,cai:16,car:25,fim:45,rec:40,fal:30,mor:30,per:18,mun:150,cmu:25,cra:25,cna:40,civ:60,mat:45,arr:45,fer:50,cor:150,dez:60,cen:90,tir:14,mrd:25,arh:30,feb:40,vir:15,prd:30,bcai:20,bpe:30,bra:60,con:100,saq:40,gri:20,gr2:30,cof:100,cop:100,hgo:45,hgm:25,hgb:20,hgd:40},K_BARKSO={cof:1,cop:1},K_BARKBAI={SOL_PER_1:1,SOL_PER_4:1};let kBk=null;
function kBarkReset(){if(kBk&&kBk.el)kBk.el.hidden=true;kBk={t:14,c:{},ult:{},luta:false,lt:0,calmo:0,mar:55+Math.random()*45,el:kBk?kBk.el:null,i:-1,vt:0,a:null}}
// v97: o volume do comentário: perto um pouco mais alto, mas audível de qualquer distância e em qualquer zoom (as vozes têm
// todas a mesma sonoridade desde a v97; antes, de longe, iam a 45% e se perdiam no meio dos tiros)
function kBarkGanho(x,z){return (.8+.32*Math.min(1,kVol(x,z)*1.4))*1.12}
function kBarkLivre(){return !kDlgC&&!kDlgQ.length&&!(kVozA&&!kVozA.ended)&&!(kBk.a&&!kBk.a.ended)&&kIntroDone&&!kAvOff&&!(typeof kTutOn!=='undefined'&&kTutOn)}
// quem fala: o mais perto (um pouco ao acaso), escocês, francês ou prussiano, nunca o capitão; cada um na própria língua
const K_BARKL=['en','de','fr'];function kBarkLg(S,i){return S.snac[i]===1?2:S.snac[i]===2?1:0}
function kBarkQuem(S,x,z,so){const ST=CampSim.ST;let b=-1,bd=1e9;for(let i=0;i<S.nS;i++){if(i===S.cap||S.sec8[i]<0||S.ss[i]>=ST.S_PIN||(so!==undefined&&kBarkLg(S,i)!==so))continue;
    const d=Math.hypot(S.sx[i]-x,S.sz[i]-z)+Math.random()*6;if(d<bd){bd=d;b=i}}return b}
function kBark(S,cat,x,z,quem){const B=kBk;if(!B||B.t>0||(B.c[cat]||0)>0||!kBarkLivre())return false;const L=K_BARK[cat];if(!L||!L.length)return false;
  const px=x===undefined?kTx:x,pz=z===undefined?kTz:z;let i=quem>=0&&quem<S.nS&&quem!==S.cap&&S.ss[quem]<CampSim.ST.S_DYING?quem:kBarkQuem(S,px,pz);if(i<0)return false;let k=kBarkLg(S,i);
  // um prussiano ou francês sem fala nesta ocasião cede a vez ao escocês mais perto
  let M=L.filter(function(q){return q[2+k]>0});if(!M.length&&k&&!K_BARKSO[cat]){i=kBarkQuem(S,px,pz,0);k=0;M=L.filter(function(q){return q[2]>0})}if(i<0||!M.length)return false;
  // v92: quem não tem baioneta (Rifles, pioneiros, sargentos, oficiais) não fala dela
  if(S.srif[i]||S.kind[i]!==0){const M2=M.filter(function(q){return !K_BARKBAI[q[0]]});if(M2.length)M=M2;else return false}
  let q=M[Math.floor(Math.random()*M.length)];if(M.length>1&&q[0]===B.ult[cat])q=M[(M.indexOf(q)+1)%M.length];
  B.ult[cat]=q[0];B.t=9;B.c[cat]=K_BARKW[cat]||0;B.i=i;B.rsp=K_BARKR[q[0]]&&Math.random()<.75?{id:K_BARKR[q[0]],de:i}:null;
  const n=q[2+k];if(n&&CFG.voz&&SND.voz)B.a=SND.voz('sons/vozes/'+K_BARKL[k]+'/'+q[0]+'_'+(i%n+1)+'.mp3',kBarkGanho(S.sx[i],S.sz[i]));
  if(!B.el){B.el=document.createElement('div');B.el.id='kbark';B.el.setAttribute('aria-live','polite');B.el.innerHTML='<span></span>';stage.appendChild(B.el)}
  const t=tr(q[1]);B.el.firstChild.textContent='“'+t+'”';B.vt=Math.max(2.4,1.3+t.split(' ').length*.32);B.el.hidden=false;kBarkPos(S);return true}
// v75: os gritos (dor, queda, morte, agarrado ou devorado) na voz e na língua de cada homem (K_GRITO, de i18n/falas.py): o mesmo
// homem tem sempre a mesma voz; cada ocasião tem um intervalo mínimo. Devolve 1 se tocou, -1 se é cedo demais, 0 se não há a voz
const K_GRL=['en','de','fr'],kGrT={},K_GRGAP={gr_dor:.45,gr_cai:.7,gr_mor:.9,gr_mord:.8,gr_gol:.7};
function kGrito(S,cat,i,x,z,lg){const L=typeof K_GRITO!=='undefined'&&K_GRITO[cat];if(!L||!L.length||!SND.grito)return 0;const k=lg!==undefined?lg:(i>=0&&i<S.nS?kBarkLg(S,i):0),now=performance.now()/1000;
  if(kGrT[cat]&&now-kGrT[cat]<(K_GRGAP[cat]||.6))return -1;const M=L.filter(function(q){return q[1+k]>0});if(!M.length)return 0;const q=M[Math.floor(Math.random()*M.length)],n=q[1+k],v=((i>=0?i:Math.floor(Math.random()*n))%n)+1;
  if(!SND.grito('sons/vozes/'+K_GRL[k]+'/'+q[0]+'_'+v+'.mp3',Math.min(1.15,kVol(x,z)*1.1)))return 0;kGrT[cat]=now;return 1}
function kBarkPos(S){const B=kBk,i=B.i,x=S.sx[i],z=S.sz[i];kBV.set(x,kHgt(x,z)+3.1,z).project(camK);const r=stage.getBoundingClientRect();
  if(Math.abs(kBV.x)>1.05||Math.abs(kBV.y)>1.05){B.el.style.visibility='hidden';return}B.el.style.visibility='';
  B.el.style.transform='translate('+Math.round((kBV.x*.5+.5)*r.width)+'px,'+Math.round((.5-kBV.y*.5)*r.height)+'px) translate(-50%,-100%)'}
function kBarkStep(sim,dt,S){if(!kBk)kBarkReset();const B=kBk;
  if(B.i>=0){B.vt-=dt;if(B.vt<=0||S.ss[B.i]>=CampSim.ST.S_DYING){B.el.hidden=true;B.i=-1}else kBarkPos(S)}else if(B.rsp&&!(B.a&&!B.a.ended)){B.rw=(B.rw||0)+dt;if(B.rw>.35){B.rw=0;kBarkResp(S)}}
  if(sim<=0||S.over)return;B.t-=sim;for(const k in B.c)B.c[k]-=sim;if(!kIntroDone)return;
  let cai=null,car=null,fal=null,mor=null,cas=null,civ=null,mat=null;S.events.forEach(function(e){const k=e[0];if(k===10&&!cai)cai=e;else if(k===16&&!car)car=e;else if(k===40&&!fal)fal=e;else if(k===3&&!mor)mor=e;else if(k===13&&!cas)cas=e;else if(k===28&&!civ)civ=e;else if(k===2&&e[4]>=0&&!mat)mat=e});
  if(cai&&kBark(S,'cai',cai[1],cai[2]))return;if(car&&kBark(S,'car',car[1],car[2]))return;
  // v75: as ocasiões contextuais, ditas por quem está nelas
  if(fal&&kBark(S,'fal',fal[1],fal[2],fal[4]))return;if(mor&&kBark(S,'mor',mor[1],mor[2]))return;if(cas&&kBark(S,cas[3]===1?'cmu':cas[3]===2?'cra':'cna',cas[1],cas[2]))return;
  if(civ&&kBark(S,'civ',civ[1],civ[2]))return;if(mat&&Math.random()<.12&&kBark(S,'mat',mat[1],mat[2],mat[4]))return;
  B.sc=(B.sc||0)-sim;if(B.sc<=0){B.sc=.5;const ST=CampSim.ST,cand={};for(let i=0;i<S.nS;i++){if(i===S.cap||S.sec8[i]<0)continue;const st=S.ss[i];
      if(st===ST.S_LOAD&&!cand.rec&&S.nearestZ(S.sx[i],S.sz[i],8,0,9)>=0)cand.rec=i;else if((st===ST.S_MELEE||st===ST.S_GUARD)&&!cand.per&&S.nearestZ(S.sx[i],S.sz[i],2.6,0,9)>=0)cand.per=i;else if(st===ST.S_DRAG&&!cand.arr)cand.arr=i;else if(st===ST.S_DOWN&&!cand.fer&&Math.random()<.15)cand.fer=i}
    for(const c of ['per','rec','arr','fer'])if(cand[c]!==undefined&&kBark(S,c,S.sx[cand[c]],S.sz[cand[c]],cand[c]))return;
    if(kAmmo0>=200&&S.ammo<kAmmo0*.2&&kBark(S,'mun'))return;
    // v92: o fogo. Tiros seguidos (3 ou mais a cada meio segundo, ou uma descarga inteira): um sargento perto de quem atira (ou quem atira) grita
    {const dn=S.shots-(B.sh0===undefined?S.shots:B.sh0);B.sh0=S.shots;B.fogo=dn>=3?(B.fogo||0)+.5*Math.min(3,dn/3):Math.max(0,(B.fogo||0)-.5);
      if(B.fogo>=1.5){let cx=0,cz=0,n=0;for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===ST.S_FIRE||st===ST.S_AIM||st===ST.S_LOAD){cx+=S.sx[i];cz+=S.sz[i];n++}}
        if(n){cx/=n;cz/=n;let q=-1,qd=1e9;for(let i=0;i<S.nS;i++){if(i===S.cap||S.sec8[i]<0||S.ss[i]>=ST.S_PIN)continue;const st=S.ss[i],sg=S.kind[i]===CampSim.K.SGT;if(!sg&&st!==ST.S_FIRE&&st!==ST.S_AIM&&st!==ST.S_LOAD)continue;
          const d=Math.hypot(S.sx[i]-cx,S.sz[i]-cz)-(sg?25:0)+Math.random()*4;if(d<qd){qd=d;q=i}}if(q>=0&&kBark(S,'tir',S.sx[q],S.sz[q],q))return}}}
    if(!kFight&&!kAmeaca){B.co=(B.co||0)-.5;if(B.co<=0){B.co=2;let n=0;for(let c=Math.max(0,S.nC-300);c<S.nC;c++)if(Math.hypot(S.cx[c]-S.ax,S.cz[c]-S.az)<12)n++;if(n>=4&&!kNoHG()&&kBark(S,'cor',S.ax,S.az))return}}}
  // v92: a luta começa com quem mira ou bate, ou com infectados acordados por perto; a fala da chegada depende de quantos são
  // (no teste: 26 infectados de uma vez dão uns 15 acordados ao mesmo tempo; uma horda de 70, uns 45)
  const luta=kFight||kAmeaca>0,nz=kAmeaca,K_DEZ=12,K_CEN=30;
  if(luta&&!B.luta){B.luta=true;B.lt=0;B.calmo=0;B.dez=nz>=K_DEZ;B.cen=nz>=K_CEN;if(!kBark(S,nz>=K_CEN?'cen':nz>=K_DEZ?'dez':'ve'))kBark(S,'ve');return}
  if(B.luta){B.lt+=sim;if(nz>=K_CEN&&!B.cen){if(kBark(S,'cen')){B.cen=true;B.dez=true;return}}else if(nz>=K_DEZ&&!B.dez){if(kBark(S,'dez')){B.dez=true;return}}
    if(!luta){B.calmo+=sim;if(B.calmo>6){B.luta=false;B.mar=Math.max(B.mar,30);if(B.lt>15){if(kNoHG())kBarkF(S,'hgo');else kBark(S,'fim');kVetLuta(S)}}}else B.calmo=0;return}
  B.mar-=sim;if(B.mar<=0)B.mar=kBark(S,kChuva>.5&&Math.random()<.5?'chu':kNoHG()?'hgc':'mar')?70+Math.random()*80:6}
let kAvQ=[],kAvT=0,kObjQ=[],kObjT=0,kDlgQ=[],kDlgC=null,kDlgN=0,kDlgT=0,kDlgW=0,kDlgPause=false,kSaid={},kLugL=null,kLugSeen=null,kAvChk=0,kObjK=-1,kFaceCap=-1,
  kIntroDone=true,kIntroAbre=false,kAvOff=false,kAvUi=false,kAmmo0=0,kLoadOn=false,kLoadP=0,kLoadHold=0,kLoadEnd=0,kLoadTipT=0,kLoadTipI=0;
let kRdt=0,kUiLast=0;function kRealDt(){const n=performance.now(),d=kUiLast&&!window.kAvHold?Math.min(.5,(n-kUiLast)/1000):0;kUiLast=n;return d}
function kSom(n){if(SND.seq)SND.seq(K_SOM[n])}
function kAviso(a,b,c,som){if(kAvOff)return;kAvQ.push({a:a||'',b:b,c:c||'',som:som||'lugar',dur:som==='cap'?4.4:3.2})}
function kObjetivo(t){if(kAvOff)return;kObjQ.push(t)}
// v75: as falas que reagem a algo (um infectado rápido, um homem derrubado…) têm validade: passam à frente das outras e, se
// esperarem demais na fila ou se o que as motivou já acabou (ok() falso), não são ditas e ficam para a próxima vez
const K_FALA_TTL={ve:8,vir:5,pin:4,fer:5,mor:6,cav:6,carro:5,mun:15,falha:6,chuva:20};
function kFala(k,p,at,foco,ok){if(kAvOff||kSaid[k])return;kSaid[k]=1;const ttl=K_FALA_TTL[k],L=(K_FALAS[k]||[]).map(function(t){return {t:t,p:!!p,at:at||null,foco:!!foco,k:k,q0:performance.now(),ttl:ttl||0,ok:ok||null}});
  if(ttl){let i=0;while(i<kDlgQ.length&&kDlgQ[i].ttl)i++;kDlgQ.splice.apply(kDlgQ,[i,0].concat(L))}else L.forEach(function(q){kDlgQ.push(q)})}
function kFalaVale(q){if((q.ttl&&(performance.now()-q.q0)/1000>q.ttl)||(q.ok&&!q.ok())){if(q.k)kSaid[q.k]=0;return false}return true}
const kEl=function(id){return document.getElementById(id)};
// toque na caixa: completa a fala, ou passa à próxima; "Pular" salta o resto da abertura. Nada disso chega ao chão como ordem
function kAvUiInit(){if(kAvUi)return;kAvUi=true;const stop=function(ev){ev.stopPropagation()};
  ['kdlg','kload','kfim'].forEach(function(id){const e=kEl(id);if(!e)return;['pointerdown','pointerup','pointermove'].forEach(function(n){e.addEventListener(n,stop)})});
  kEl('kfim').addEventListener('click',function(ev){const b=ev.target.closest('button');if(!b)return;ev.stopPropagation();if(b.dataset.o==='novo'){kFimReset();kS0=0;kStart()}else if(b.dataset.o==='ponto'){const G=kSalvoLe();kFimReset();if(G)kStart({carga:G});else{kS0=0;kStart()}}else if(b.dataset.o==='menu')location.hash='#menu'});
  kEl('kdlg').addEventListener('click',function(){kDlgNext(false)});kEl('kd-pula').addEventListener('click',function(ev){ev.stopPropagation();if(kDlgC&&kDlgC.tut)kTutPula();else kDlgNext(true)})}
// os lugares que se anunciam: os cinco da rota (capítulos), as igrejas e capelas junto do caminho e os lugares com nome a
// menos de 450 m dele. Cada um, uma vez, quando o capitão (ou o meio da companhia) chega perto
function kLugInit(){kLugSeen=new Set();kLugL=[];
  if(kMap.real&&kWP&&kW){const PT=kWP.PT,s0=kS0>0?kS0:kWP.camp.s+30;
    PT.forEach(function(p,k){kLugL.push({n:p.n,x:p.x,z:p.z,r:k===PT.length-1?130:170,cap:k,s:kPtS?kPtS[k]:0})});
    kWP.marcos.forEach(function(m){if(m.t!=='igreja'&&m.t!=='capela')return;const r=kWP.rotaPerto(m.x,m.z);if(r[1]>260)return;let v='';PT.forEach(function(p){if(Math.hypot(p.x-m.x,p.z-m.z)<700)v=p.n});
      kLugL.push({n:m.n.replace(/^(Igreja|Capela) (de |da |do |dos |das )?/,''),x:m.x,z:m.z,r:Math.max(55,r[1]+45),t:m.t,v:v,s:r[0]})});
    kW.lugares.forEach(function(l){const x=l.p[0],z=-l.p[1];if(PT.some(function(p){return Math.hypot(p.x-x,p.z-z)<450}))return;const r=kWP.rotaPerto(x,z);if(r[1]>450)return;kLugL.push({n:l.n,x:x,z:z,r:Math.max(100,r[1]+70),t:l.t,s:r[0]})});
    kLugL.forEach(function(L,k){if(L.s<s0-40)kLugSeen.add(k)})}
  else if(kMap)kMap.lugares.forEach(function(q){kLugL.push({n:q[0],x:q[1],z:q[2],r:30,t:'',s:0})})}
function kLugStep(S){if(!kLugL||window.FSQ_HG)return;const up=S.cap>=0&&S.ss[S.cap]<CampSim.ST.S_PIN,cx=(up?S.sx[S.cap]:S.ccx||0)+kOx,cz=(up?S.sz[S.cap]:S.ccz||0)+kOz;
  for(let k=0;k<kLugL.length;k++){if(kLugSeen.has(k))continue;const L=kLugL[k],dx=L.x-cx,dz=L.z-cz;if(dx*dx+dz*dz>L.r*L.r)continue;kLugSeen.add(k);kLugShow(L)}}
function kLugShow(L){if(L.cap!==undefined){const C=K_CAPIT[L.cap]||['',''];kAviso('CAPÍTULO '+C[0],L.n,C[1],'cap');if(L.cap>0)kFala('c'+L.cap);return}
  kAviso('',L.n,(K_LUGT[L.t]||'')+(L.v?' · '+L.v:''),'lugar')}
// o objetivo da marcha muda quando a companhia passa um dos pontos da rota (é o mesmo próximo lugar da seta)
function kObjSet(k){if(k===kObjK||!kWP)return;kObjK=k;kObjetivo(k>=kWP.PT.length-1?'Chegar a Hougoumont com as carroças':'Marchar até '+kWP.PT[k].n)}
// começo de cada jogo: limpa os avisos; com a abertura, o jogo já começa parado (a fala do capitão solta)
function kAvReset(){kAvUiInit();kFimReset();kChuvaReset();kTutOn=false;kTutAlvo(null);kAvQ.length=0;kObjQ.length=0;kDlgQ.length=0;kDlgC=null;kSaid={};kObjK=-1;kAvChk=0;kAvT=0;kObjT=0;kDlgW=0;kDlgPause=false;
  ['kav','kobj','kdlg'].forEach(function(id){const e=kEl(id);if(e){e.hidden=true;e.classList.remove('on','fim')}});document.body.classList.remove('kfala','kavon','kobjon');
  kAvOff=!!(window.K_TESTE&&!/intro/.test(location.search));kLugInit();kAmmo0=kS.ammo;kIntroDone=false;
  kIntroAbre=!kAvOff&&(!kMap.real||!kWP||kS0<=kWP.camp.s+60);if(kIntroAbre){kS.step(1/60);kPause=true;kDlgPause=true}}
// depois da tela de carregamento: o capítulo de onde a companhia parte e, saindo do acampamento, a abertura
function kIntroGo(){if(kIntroDone||!kS)return;kIntroDone=true;
  if(window.FSQ_HG&&kMap.real)kAviso(trL('A ÚLTIMA LINHA','THE LAST LINE'),'Hougoumont',trL('Junho de 1815 · a retaguarda','June 1815 · the rearguard'),'cap');
  else if(kMap.real&&kWP&&kPtS){const s0=kS0>0?kS0:kWP.camp.s+30;let c=0;for(let k=0;k<kPtS.length;k++)if(kPtS[k]<=s0+170)c=k;const P=kWP.PT[c],C=K_CAPIT[c]||['',''];
    kLugL.forEach(function(L,k){if(L.cap!==undefined&&L.cap<=c)kLugSeen.add(k)});kAviso('CAPÍTULO '+C[0],P.n,C[1],'cap')}
  else kObjetivo('Chegar a Hougoumont com as carroças');
  if(kIntroAbre){kDlgW=1.5;kFala('abre',true);if(CFG.tut&&!kAvOff)kTutQueue();if(!kDlgC&&!kDlgQ.length&&kDlgPause){kDlgPause=false;kPause=false;kUi()}}else if(kDlgPause){kDlgPause=false;kPause=false;kUi()}}
// o que o capitão comenta (uma vez cada): os primeiros infectados à vista, o primeiro viral, a munição no fim, a vitória
function kAvVer(S){if(S.won){kFala('fim');return}if(S.over)return;
  if(kVisZ>0)kFala('ve',false,null,false,function(){return kFight||kVisZ>0});
  if(!kSaid.vir&&S.cap>=0){const ST=CampSim.ST;for(let i=0;i<S.nZ;i++){if(!S.zv[i]||S.zs[i]>=ST.Z_FIN)continue;const dx=S.zx[i]-S.sx[S.cap],dz=S.zz[i]-S.sz[S.cap];if(dx*dx+dz*dz<55*55&&kFogAt(S.zx[i],S.zz[i])>.5){const zi=i;kFala('vir',false,function(){return S.zs[zi]<ST.Z_DYING?[S.zx[zi],S.zz[zi]]:null},false,function(){return S.zs[zi]<ST.Z_DYING});break}}}
  if(!kSaid.mun&&kAmmo0>=200&&S.ammo<kAmmo0*.25){kFala('mun');kObjetivo(kCap2&&kWag&&kWag.some(function(w){return w.alive&&w.ammo>0})?trL('Toque numa carroça, no pátio do castelo, para tirar cartuchos','Tap a wagon in the château yard to take cartridges'):'Revistar as casas: cartuchos e suprimentos')}}
// e o que acontece na hora: um homem derrubado por um viral, o primeiro ferido, o primeiro morto, o primeiro cavalo
function kAvEv(S){if(kAvOff||!kIntroDone)return;for(let q=0;q<S.events.length;q++){const e=S.events[q],k=e[0],at=[e[1],e[2]],ST=CampSim.ST;if(k===19){const j=e[3];kFala('pin',false,at,false,function(){return S.ss[j]===ST.S_PIN})}else if(k===10){const j=e[4];kFala('fer',false,at,false,function(){return j===undefined||S.ss[j]===ST.S_DOWN})}else if(k===3||k===21)kFala('mor',false,at);else if(k===17)kFala('cav',false,at);else if(k===16)kFala('carro',false,at)}}
// v70: a dificuldade. Veterano é o jogo como foi pensado: difícil, mas não impossível; Recruta é para aprender; Desesperado,
// quase impossível. Muda quantos infectados há (bandos, banquetes e os de dentro das casas), quantos são virais, a
// velocidade deles, a munição de saída (companhia e carroças), o que se acha nas casas e a chance de o tiro falhar na chuva
const K_DIF=[{n:'Recruta',en:'Recruit',z:.65,v:.5,zsp:.92,mun:1.4,loot:1.4,falha:.1},{n:'Veterano',en:'Veteran',z:1,v:1,zsp:1,mun:1,loot:1,falha:.2},
  {n:'Desesperado',en:'Desperate',z:1.35,v:1.6,zsp:1.1,mun:.75,loot:.7,falha:.32}];
let kDifN=1;function kDif(){const d=CFG.dif;return K_DIF[d===0||d===2?d:1]}
// v70: a tempestade de 17 de junho de 1815. O céu fecha antes de Braine-l'Alleud e chove até o fim da marcha: a imagem escurece
// e esfria, a chuva cai em riscos de pixel, o relâmpago clareia tudo e o trovão vem depois (mais perto, mais depressa e mais
// forte). Na simulação (kS.chuva): tiros falham, a recarga demora mais, a lama segura todos e a vista encurta. A chuva sobe aos
// poucos até 1 e fica; quem começa a marcha depois desse ponto já sai com chuva
let kChuva=0,kNuvem=0,kChuvaT=0,kRaio=0,kRaioT=10,kRaioA=-1,kTrovQ=-1,kTrovPerto=false,kFalhaN=0;
let kHora=0,kHoraT=0;const K_HORAS=[[0,1,1,1,1,0],[1,1.13,.86,.64,.93,.12],[1.5,.88,.78,.9,.74,.6],[2,.64,.75,1,.6,1],[2.6,.74,.8,.98,.7,.72],[3,1.06,.9,.84,.9,.18],[3.5,1,1,1,1,0]],kHoraV=[1,1,1,1,0],K_FOGOS=[[18.4,59.2],[63,33.5],[140,33.5],[8,12.5],[K_HG_G,40],[K_HG_G,10]],kTiroL=[];
function kHoraAlvo(){const C=kCap2;let a=0;if(C){const O=kOndas().length;a=C.fim?3.5:C.fase<2?.8:C.fase<3?.8+.3*(1-Math.max(0,Math.min(1,C.t/K_PREP_HG))):C.onda<=1?1.5:C.onda<O?2:(C.tf||0)>0?3:2.6}kHoraT=a}
function kHoraStep(dt){kHoraAlvo();const v=dt/55;kHora+=Math.max(-v*4,Math.min(v,kHoraT-kHora));let k=0;while(k<K_HORAS.length-2&&kHora>K_HORAS[k+1][0])k++;const A=K_HORAS[k],B=K_HORAS[k+1],t=Math.max(0,Math.min(1,(kHora-A[0])/(B[0]-A[0])));for(let q=0;q<5;q++)kHoraV[q]=A[q+1]+(B[q+1]-A[q+1])*t}
function kLuzTiro(x,z){kTiroL.push([x,z,performance.now()]);if(kTiroL.length>6)kTiroL.shift()}
function kLuzes(L){for(let k=0;k<8;k++)L[k].set(0,0,1,0);if(!kCap2||kHoraV[4]<=.01)return;const V=kCap2.V,t=performance.now()*.001,F=K_FOGOS.map(function(f){const q=kHgM(V,f[0],f[1]);return [q[0],q[1],(q[0]-kTx)*(q[0]-kTx)+(q[1]-kTz)*(q[1]-kTz)]}).sort(function(a,b){return a[2]-b[2]});
  for(let k=0;k<5&&k<F.length;k++)L[k].set(F[k][0],F[k][1],15+Math.sin(t*7+k*2)*.6+Math.sin(t*13.7+k)*.4,.92);
  const now=performance.now();let n=5;for(let k=kTiroL.length-1;k>=0&&n<8;k--){const s=kTiroL[k],a=1-(now-s[2])/150;if(a>0)L[n++].set(s[0],s[1],8.5,a*.8)}}
function kChuvaS(){return kMap&&kMap.real&&kPtS&&kPtS.length>2?kPtS[2]-520:Infinity}
function kChuvaReset(){kChuvaT=0;kRaio=0;kRaioT=10;kRaioA=-1;kTrovQ=-1;kFalhaN=0;kChuva=kNuvem=kProg>=kChuvaS()?1:0;if(window.FSQ_HG){kChuva=0;kNuvem=.3}if(kS)kS.chuva=kChuva}
function kChuvaStep(dt,S){const s0=kChuvaS();
  if(window.FSQ_HG||kCap2){kChuva=Math.max(0,kChuva-dt/25);kNuvem=kNuvem>.3?Math.max(.3,kNuvem-dt/70):kNuvem}
  else{if(kProg>=s0-480)kNuvem=Math.min(1,kNuvem+dt/40);if(kProg>=s0)kChuva=Math.min(1,kChuva+dt/30)}S.chuva=kChuva;kChuvaT=(kChuvaT+dt)%30;
  if(kChuva>.3&&kIntroDone&&!kSaid.chuva)kFala('chuva');
  if(kChuva>.4){kRaioT-=dt;if(kRaioT<=0){kRaioT=8+Math.random()*18;kRaioA=0;const d=.35+Math.random()*2.8;kTrovQ=d;kTrovPerto=d<1.3}}
  if(kRaioA>=0){kRaioA+=dt;const a=kRaioA;kRaio=Math.min(1,kChuva)*(Math.exp(-a*10)+(a>.16?.75*Math.exp(-(a-.16)*12):0));if(a>1.2){kRaioA=-1;kRaio=0}}
  if(kTrovQ>=0){kTrovQ-=dt;if(kTrovQ<0)SND.play(kTrovPerto?'trovao'+(4+Math.floor(Math.random()*2)):'trovao'+(1+Math.floor(Math.random()*3)),kTrovPerto?.8:.5,.85+Math.random()*.2)}}
// a falha: o cão bate, a escorva queima na caçoleta (um clarão e uma fumacinha) e o tiro não sai; na primeira, o capitão manda escorvar de novo
function kFalha(e){const x=e[1],z=e[2],f=e[3],fx=Math.sin(f),fz=Math.cos(f),gy=kHgt(x,z);
  kPuff(x+fx*.28,1.48+gy,z+fz*.28,0,.2,0,.09,.1,.24,1,1,1);kPuff(x+fx*.25,1.5+gy,z+fz*.25,(Math.random()-.5)*.3,.8,(Math.random()-.5)*.3,1.7,.1,.42,.55,.9,0);
  SND.play('falha',kVol(x,z)*.9,.92+Math.random()*.16,.12);kFalhaN++;kFala('falha')}
// v70: o tutorial do capitão, no acampamento (o único trecho sem infectados), logo depois da abertura. Cada fala espera o jogador
// fazer o que ela pede (e pisca o que é para tocar); as que só explicam passam sozinhas; a de revistar desiste se não houver casa
// perto. Pular encerra o tutorial; qualquer outra fala que chegue (infectados à vista, por exemplo) também. Só na primeira
// campanha, ou com a opção Tutorial ligada nas configurações
const K_TUT=[['Antes de sairmos: toque no chão para onde a companhia deve ir.','marcha',null,0,'chao','marchar'],
  ['Bom. Agora toque e segure no chão, e arraste para onde a frente deve olhar.','frente',null,0,'frente','frente'],
  ['Embaixo, à esquerda, os cartões I e II são os pelotões, com quantos homens cada um tem de pé. Toque num para mandar só nele.','pelotao','pel',0,'pel','pelotao'],
  ['Para mandar num homem só, toque nele.','homem',null,0,'homem','homem'],
  ['Para mandar em vários homens, toque em Escolher, no alto, e arraste um quadro em volta deles. Depois, toque no chão.','quadro','esc',0,'esc','quadro'],
  ['O cartão da bandeira, antes dos pelotões, chama a companhia inteira de volta. Toque nele.','cia','cia',0,'cia','pelotao'],
  ['As casas escondem cartuchos e suprimentos, às vezes canibais. Toque numa para revistá-la.','casa',null,35,'casa','casa'],
  ['Em cima das ordens fica a formação: Linha para atirar, Coluna para marchar, Quadrado quando nos cercarem. Toque em Quadrado.','f_quadrado','forma',0,'f_quadrado','formacao'],
  ['Agora Coluna, para seguirmos pela estrada.','f_coluna','forma',0,'f_coluna','formacao'],
  ['Fogo deixa os homens atirarem à vontade. Apagado, eles seguram o fogo: o barulho dos tiros atrai mais infectados.',null,'fogo',0,'fogo',null],
  ['Correr, Parar e Reunir fazem o que dizem. Ocupar, e depois um toque numa casa, põe homens nas janelas dela.',null,'ord',0,'ord','casa'],
  ['No canto de cima, o mapa: toque nele para olhar lá. E o botão 1×, embaixo à direita, acelera o tempo quando a estrada estiver calma.',null,'mapa',0,'mapa',null],
  ['Se a munição acabar, toque numa carroça para tirar mais. Sem as carroças, nada disso vale.',null,'com',0,'carro',null],
  ['Esqueceu alguma coisa? Em Ajuda, no alto, vídeos curtos mostram como se faz.',null,'aju',0,'aju',null],
  ['É isso. Em marcha, e ninguém fica para trás.',null,null,0,null,null]];
let kTutOn=false,kTutSel=null;
function kTutQueue(){kTutOn=true;K_TUT.forEach(function(q){const wg=q[2]==='com',wc=q[1]==='casa';kDlgQ.push({t:q[0],p:false,who:null,at:wg?kTutCarro:wc?kTutCasa:null,foco:wg||wc?1:0,tut:1,w:q[1],alvo:wg?'carro':q[2],wt:q[3],mao:q[4],vid:q[5],ok:wc?function(){return !!kTutCasa()}:null})})}
function kTutCarro(){if(!kWag)return null;for(let i=0;i<kWag.length;i++){const w=kWag[i];if(w.alive)return [w.bx,w.bz2]}return null}
function kTutEv(ev){if(kDlgC&&kDlgC.tut&&(kDlgC.w===ev||(kDlgC.w==='marcha'&&ev==='frente'))){kDlgC.w=null;kDlgN=1e9;kDlgNext(false)}}
// o que piscar vai como marca no corpo da página (as flâmulas e botões são refeitos o tempo todo; a regra de estilo os acha sempre)
function kTutAlvo(sel){if(kTutSel===sel)return;kTutSel=sel;if(sel==='forma')kLeq(true,true);else if(document.body.dataset.tut==='forma')kLeq(false,true);if(sel)document.body.dataset.tut=sel;else delete document.body.dataset.tut}
function kTutFim(){if(!kTutOn)return;kTutOn=false;kTutAlvo(null);if(CFG.tut){CFG.tut=0;cfgSave()}}
function kTutPula(){for(let i=kDlgQ.length-1;i>=0;i--)if(kDlgQ[i].tut)kDlgQ.splice(i,1);if(kDlgC&&kDlgC.tut){kDlgC=null;kVozPara();kDlgEnd(!kDlgQ.length)}kTutFim()}
// v69: o fim da marcha. Quando a companhia chega a Hougoumont (depois da fala do capitão) ou cai, um quadro com o que
// aconteceu: os homens de pé, os mortos, os infectados abatidos, quem se juntou à companhia, as carroças e o tempo de
// marcha (ou quanto faltava); e os botões para recomeçar ou voltar ao menu. Os textos já saem no idioma escolhido
let kFimT=-1,kFimOn=false,kRecrN=0,kCivN=0,kNovoT=0;   // kNovoT: Recomeçar no meio da marcha pede um segundo toque (não há como salvar)
// v69: o aplicativo foi para segundo plano (outra tela, telefone tocando) com a marcha correndo: o jogo fica em pausa
document.addEventListener('visibilitychange',function(){if(document.hidden&&tab==='campanha'&&kS&&!kS.over){if(!kPause){kPause=true;kUi()}if(kReady&&!kIntroAbre)kSalva(kS,kNext?trL('a caminho de ','toward ')+kNext:'')}
  if(!document.hidden&&kCtxLost)setTimeout(kCtxConfere,5000)});
// v77: a PAUSA. O botão Pausa (e o aplicativo ir para o segundo plano) para o jogo e abre o quadro: Continuar, Salvar e Menu
// principal. Antes, ao voltar ao aplicativo, o jogo ficava parado sem nada que dissesse que estava em pausa
function kPausaUi(){const el=kEl('kpausa');if(!el)return;const on=tab==='campanha'&&!!kS&&!kS.over&&kPause&&!kDlgPause&&!kRotaOn&&kReady&&!kLoadOn;if(el.hidden===!on)return;el.hidden=!on;
  if(on){const S=kS;kEl('kp-t').textContent=kCap2?'Hougoumont · '+(kCap2.onda?trL('onda ','wave ')+Math.min(kCap2.onda,kOndas().length)+trL(' de ',' of ')+kOndas().length:trL('antes da primeira onda','before the first wave')):kNext?trL('A caminho de ','On the way to ')+kNext:'Form Square!';{const bs=kEl('kpausa').querySelector('[data-o="salvar"]');if(bs)bs.hidden=!!window.FSQ_HG}kEl('kp-s').textContent=S.alive+' '+trL('homens','men')+' · '+S.ammo+' '+trL('cartuchos','cartridges')+' · '+S.kills+' '+trL('abates','kills')+(kWag?' · '+kWag.filter(function(w){return w.alive}).length+'/'+kWag.length+' '+trL('carroças','wagons'):'');{const q=kEl('kp-ok');q.hidden=!!window.FSQ_HG;q.textContent=trL('Pode salvar a qualquer momento: a campanha continua exatamente daqui.','You can save at any moment: the campaign carries on from exactly here.')}}}
// os gráficos não voltaram do segundo plano: salva e recarrega a página, que retoma o ponto salvo sozinha
function kCtxConfere(){if(!kCtxLost||document.hidden)return;try{if(kS&&!kS.over)kSalva(kS,kNext?trL('a caminho de ','toward ')+kNext:'');sessionStorage.setItem('fsq-retoma','1')}catch(e){}location.reload()}
// v77: o PERCURSO. Tocar no minimapa abre a carta da marcha inteira (a de Ferraris, de 1777) com a rota, os cinco pontos, o que
// já se andou e onde está a companhia; o jogo para enquanto ela está aberta
let kRotaOn=false,kRotaP0=false,kRotaImg=null,kRotaImgOk=false;
function kRotaAbre(){if(!kS||!kW||!kWP||kS.over||!kMap||!kMap.real)return;kRotaOn=true;kRotaP0=kPause;kPause=true;kEl('krota').hidden=false;
  if(!kRotaImg){kRotaImg=new Image();kRotaImg.onload=function(){kRotaImgOk=true;if(kRotaOn)kRotaDesenha()};kRotaImg.src='mapa/ferraris.jpg'}requestAnimationFrame(kRotaDesenha);kUi()}
function kRotaFecha(){if(!kRotaOn)return;kRotaOn=false;kPause=kRotaP0;kEl('krota').hidden=true;kUi()}
function kRotaKm(m){return (Math.max(0,m)/1000).toFixed(1).replace('.',CFG.lang===1?'.':',')+' km'}
function kRotaDesenha(){if(!kRotaOn)return;const cv=kEl('kr-c'),d=Math.min(2,window.devicePixelRatio||1),r=cv.getBoundingClientRect(),w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const g=cv.getContext('2d'),W=kW,B=W.bbox;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;W.pernas.forEach(function(L){for(let i=0;i<L.p.length;i+=2){x0=Math.min(x0,L.p[i]);x1=Math.max(x1,L.p[i]);y0=Math.min(y0,L.p[i+1]);y1=Math.max(y1,L.p[i+1])}});
  const mg=650,top=h*.15,bot=h*.13,vx=(x0+x1)/2,vy=(y0+y1)/2,sc=Math.min(w/(x1-x0+2*mg),(h-top-bot)/(y1-y0+2*mg)),cy=top+(h-top-bot)/2,u=Math.max(1,Math.min(w,h*1.8)/420),
    SX=function(x){return (x-vx)*sc+w/2},SY=function(y){return cy-(y-vy)*sc},
    lab=function(t,x,y,f,c){g.font=f;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=3*u;g.strokeStyle='#efe3c8e0';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)},
    line=function(p){g.beginPath();for(let i=0;i<p.length;i+=2){const x=SX(p[i]),y=SY(p[i+1]);if(i)g.lineTo(x,y);else g.moveTo(x,y)}};
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#d9caa6';g.fillRect(0,0,w,h);
  if(kRotaImgOk){g.drawImage(kRotaImg,SX(B[0]),SY(B[3]),(B[2]-B[0])*sc,(B[3]-B[1])*sc)}
  {const gr=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.75);gr.addColorStop(0,'rgba(120,88,48,.08)');gr.addColorStop(1,'rgba(40,24,10,.55)');g.fillStyle=gr;g.fillRect(0,0,w,h)}
  g.lineCap='round';g.lineJoin='round';
  W.pernas.forEach(function(L){if(!L.p.length)return;line(L.p);g.strokeStyle='#efe3c8';g.lineWidth=5.5*u;g.stroke();line(L.p);g.strokeStyle='#8e1f1a';g.lineWidth=2.4*u;g.setLineDash([6*u,5*u]);g.stroke();g.setLineDash([])});
  {g.beginPath();let f=true;for(let s=0;;s+=12){const sv=Math.min(s,kProg),R=kWP.rotaEm(sv),x=SX(R[0]),y=SY(-R[1]);if(f){g.moveTo(x,y);f=false}else g.lineTo(x,y);if(sv>=kProg)break}g.strokeStyle='#3a1410';g.lineWidth=3.4*u;g.stroke()}
  const caixas=[];W.pontos.forEach(function(p,k){const x=SX(p.p[0]),y=SY(p.p[1]),rr=8*u,feito=kPtS[k]<=kProg+25,prox=!feito&&kWP.PT[k]&&kWP.PT[k].n===kNext;
    g.beginPath();g.arc(x,y,rr*(prox?1.2:1),0,7);g.fillStyle=feito?'#6a5a3c':prox?'#c23a31':'#8e1f1a';g.fill();g.strokeStyle=prox?'#ffe9a6':'#efe3c8';g.lineWidth=2*u;g.stroke();
    g.fillStyle='#fff';g.font=Math.round(8*u)+'px "Barricada Px",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(p.k,x,y+.5*u);
    g.font=Math.round(11*u)+'px "Barricada Titulo",Georgia,serif';const tw=g.measureText(p.n).width,hh=12*u;let ly=y-rr-7*u,lx=x;const bate=function(xx,yy){return caixas.some(function(c){return Math.abs(c[0]-xx)<(c[2]+tw)/2+4*u&&Math.abs(c[1]-yy)<hh})};
    {const C=[[x,y-rr-7*u],[x,y+rr+8*u],[x+rr+tw/2+5*u,y],[x-rr-tw/2-5*u,y]];let k2=0;while(k2<C.length-1&&bate(C[k2][0],C[k2][1]))k2++;lx=C[k2][0];ly=C[k2][1]}caixas.push([lx,ly,tw]);
    lab(p.n,lx,ly,Math.round(11*u)+'px "Barricada Titulo",Georgia,serif','#2a1c10');if(prox||k===W.pontos.length-1){const cy2=ly<y?y+rr+8*u:ly+11*u;g.font=Math.round(7*u)+'px "Barricada Px",monospace';caixas.push([lx,cy2,g.measureText(tr(p.cap)).width]);lab(tr(p.cap),lx,cy2,Math.round(7*u)+'px "Barricada Px",monospace','#5a4630')}});
  {const x=SX(kS.ax+kOx),y=SY(-(kS.az+kOz)),t=performance.now()/1000;g.beginPath();g.arc(x,y,(6+2*Math.sin(t*4))*u,0,7);g.strokeStyle='#1c3a6e';g.lineWidth=2*u;g.stroke();
    g.fillStyle='#1c3a6e';g.fillRect(x-.8*u,y-14*u,1.6*u,14*u);g.fillStyle='#b9362e';g.beginPath();g.moveTo(x+.8*u,y-14*u);g.lineTo(x+9*u,y-11*u);g.lineTo(x+.8*u,y-8*u);g.closePath();g.fill()}
  {const L=1000,xx=14*u,yy=h-12*u;g.fillStyle='#2a1c10';g.fillRect(xx,yy,L*sc,2.5*u);g.fillRect(xx,yy-3*u,1.5*u,8*u);g.fillRect(xx+L*sc-1.5*u,yy-3*u,1.5*u,8*u);lab('1 km',xx+L*sc/2,yy-6*u,Math.round(8*u)+'px "Barricada Px",monospace','#2a1c10');
    const nx=w-18*u,ny=h-16*u;g.beginPath();g.moveTo(nx,ny-12*u);g.lineTo(nx-5*u,ny);g.lineTo(nx,ny-3*u);g.lineTo(nx+5*u,ny);g.closePath();g.fillStyle='#2a1c10';g.fill();lab('N',nx,ny+8*u,Math.round(8*u)+'px "Barricada Px",monospace','#2a1c10')}
  kEl('kr-s').textContent=(kNext?trL('Próximo: ','Next: ')+kNext+' ('+kRotaKm(kFalta)+') · ':'')+trL('até Hougoumont: ','to Hougoumont: ')+kRotaKm(kWP.total-kProg);
  requestAnimationFrame(kRotaDesenha)}
(function(){const kp=kEl('kpausa');if(kp){document.body.appendChild(kp);const kr0=kEl('krota');if(kr0)document.body.appendChild(kr0)}if(kp)kp.addEventListener('click',function(ev){const b=ev.target.closest('button');if(!b||!kS)return;const o=b.dataset.o;
    if(o==='seguir'){kPause=false;kUi()}else if(o==='salvar'){const ok=kSalva(kS,kNext?trL('a caminho de ','toward ')+kNext:'');const q=kEl('kp-ok');q.hidden=false;q.textContent=ok?trL('Salvo neste ponto','Saved right here')+(kNext?trL(', a caminho de ',', on the way to ')+kNext:'')+'. '+trL('Ao continuar, a companhia volta exatamente aqui.','When you continue, the company comes back exactly here.'):trL('Aqui não dá para salvar','Cannot save here')}
    else if(o==='menu')location.hash='#menu'});
  if(kp)['pointerdown','pointerup','pointermove','touchstart'].forEach(function(n){kp.addEventListener(n,function(ev){ev.stopPropagation()})});
  const kr=kEl('krota');if(kr){kr.addEventListener('click',function(ev){ev.stopPropagation();kRotaFecha()});['pointerdown','pointerup','touchstart'].forEach(function(n){kr.addEventListener(n,function(ev){ev.stopPropagation()})})}
  const pz=kEl('k-pz');if(pz)pz.addEventListener('click',function(){if(!kS||kS.over)return;kPause=!kPause;kUi()})})();
function kFimReset(){kFimT=-1;kFimOn=false;kRecrN=0;kCivN=0;document.body.classList.remove('kfimon');const e=kEl('kfim');if(e){e.hidden=true;e.classList.remove('on','perdeu')}}
function kFimStep(dt,S){if(kFimOn||!S||!S.over||kAvOff)return;if(kFimT<0)kFimT=S.won?2.2:3.2;if(kDlgC||kDlgQ.length)return;kFimT-=dt;if(kFimT<=0){kFimOn=true;kFimShow(S)}}
function kFimShow(S){const e=kEl('kfim');if(!e)return;if(S.won)kSalvoApaga();{const u=e.querySelector('[data-o="ponto"]');if(u)u.hidden=!!S.won||!kSalvoLe()}const L=trL,nw=kWag?kWag.filter(function(w){return w.alive}).length:0,tw=kWag?kWag.length:0,t=Math.round(S.time||0),
    tm=Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),cm=S.cap<0||S.ss[S.cap]>=CampSim.ST.S_DYING;
  let falta='';if(kWP&&kPtS&&!S.won){const f=Math.max(0,kWP.total-kProg)/1000;if(f>=.05)falta=f.toFixed(1).replace('.',L(',','.'))+' km'}
  const HG=!!window.FSQ_HG,On=kCap2?Math.min(kCap2.onda,kOndas().length):0;
  kEl('kf-k').textContent=S.won?L('Vitória','Victory'):L('Derrota','Defeat');kEl('kf-t').textContent=S.won?'Hougoumont':HG?L('Hougoumont caiu','Hougoumont has fallen'):L('A companhia caiu','The company has fallen');
  if(HG)kEl('kf-s').textContent=S.won?L('O bosque ficou quieto. Os feridos do celeiro vão chegar a Bruxelas.','The wood fell quiet. The wounded in the barn will reach Brussels.')
    :(cm?L('O capitão William Buckley caiu em Hougoumont.','Captain William Buckley fell at Hougoumont.'):L('Não sobrou ninguém de pé.','No one is left standing.'))+(On?L(' Resistiram até a onda '+On+' de '+kOndas().length+'.',' They held until wave '+On+' of '+kOndas().length+'.'):'');else
  kEl('kf-s').textContent=S.won?(tw?L('A companhia chegou com '+nw+' de '+tw+' carroças. ','The company arrived with '+nw+' of '+tw+' wagons. '):'')+L('Ninguém vai poder chamá-los de desertores.','No one can call them deserters now.')
    :(cm?L('O capitão William Buckley caiu','Captain William Buckley fell')+(kNext?L(' a caminho de ',' on the way to ')+kNext:'')+'.':L('Não sobrou ninguém de pé.','No one is left standing.'))+(falta?L(' Faltavam '+falta+' para Hougoumont.',' '+falta+' short of Hougoumont.'):'');
  const R=[[L('Homens de pé','Men standing'),S.alive+'/'+S.nS],[L('Mortos','Dead'),S.lost],[L('Infectados abatidos','Infected killed'),S.kills]];
  if(HG&&kCap2)R.push([L('Ondas','Waves'),On+'/'+kOndas().length]);if(kRecrN&&!HG)R.push([L('Aliados que se juntaram','Allies who joined'),kRecrN]);if(kCivN)R.push([L('Civis salvos','Civilians saved'),kCivN]);if(tw)R.push([L('Carroças','Wagons'),nw+'/'+tw]);R.push([HG?L('Tempo de batalha','Time in battle'):L('Tempo de marcha','Time on the march'),tm]);R.push([L('Dificuldade','Difficulty'),L(K_DIF[kDifN===0||kDifN===2?kDifN:1].n,K_DIF[kDifN===0||kDifN===2?kDifN:1].en)]);
  const dl=kEl('kf-l');dl.textContent='';R.forEach(function(r){const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=r[0];b.textContent=String(r[1]);dl.appendChild(a);dl.appendChild(b)});
  e.classList.toggle('perdeu',!S.won);e.hidden=false;void e.offsetWidth;e.classList.add('on');document.body.classList.add('kfimon')}
function kAvStep(dt,S){if(!kIntroDone){if(!kLoadOn)kIntroGo();return}
  kAvChk-=dt;if(kAvChk<=0){kAvChk=.5;kLugStep(S);if(!kAvOff)kAvVer(S)}
  const av=kEl('kav'),ob=kEl('kobj');
  if(kAvT>0){kAvT-=dt;if(kAvT<=1&&av.classList.contains('on'))av.classList.remove('on');if(kAvT<=0){av.hidden=true;document.body.classList.remove('kavon')}}
  if(kAvT<=0&&kAvQ.length&&!kLoadOn){const q=kAvQ.shift();kEl('kav-a').textContent=q.a;kEl('kav-b').textContent=q.b;kEl('kav-c').textContent=q.c;av.hidden=false;void av.offsetWidth;av.classList.add('on');document.body.classList.add('kavon');kAvT=q.dur+1;kSom(q.som)}
  if(kObjT>0){kObjT-=dt;if(kObjT<=.7&&ob.classList.contains('on'))ob.classList.remove('on');if(kObjT<=0){ob.hidden=true;document.body.classList.remove('kobjon')}}
  if(kObjT<=0&&kObjQ.length&&kAvT<=0&&!kLoadOn&&!(kDlgC&&kDlgC.p)&&!kDlgQ.some(function(q){return q.p})){kEl('kobj-b').textContent=kObjQ.shift();ob.hidden=false;void ob.offsetWidth;ob.classList.add('on');document.body.classList.add('kobjon');kObjT=4.6;kSom('obj')}
  kDlgStep(dt,S);kFocoStep(dt);kFimStep(dt,S)}
function kDlgStep(dt,S){const el=kEl('kdlg'),tx=kEl('kd-txt'),fc=kEl('kd-face');
  // se o capitão cai no meio da fala, a caixa fecha
  if(kDlgC&&(S.cap<0||S.ss[S.cap]>=CampSim.ST.S_PIN)){kDlgQ.length=0;kDlgC=null;kTutFim();kTutAlvo(null);kDlgEnd(true);return}
  if(kTutOn&&kDlgQ.length>1&&kDlgQ[0].tut&&kDlgQ.some(function(q){return !q.tut})){const nt=kDlgQ.filter(function(q){return !q.tut}),tu=kDlgQ.filter(function(q){return q.tut});kDlgQ.length=0;Array.prototype.push.apply(kDlgQ,nt.concat(tu))}
  if(!kDlgC){if(kDlgW>0){kDlgW-=dt;return}if(!kDlgQ.length||kLoadOn)return;
    // o capitão tem de estar de pé para falar
    if(S.cap<0||S.ss[S.cap]>=CampSim.ST.S_PIN){kDlgQ.length=0;kDlgEnd(true);return}
    while(kDlgQ.length&&!kFalaVale(kDlgQ[0]))kDlgQ.shift();if(!kDlgQ.length){kDlgEnd(true);return}
    kDlgC=kDlgQ.shift();kDlgN=0;kDlgT=0;kDlgC.tt=tr(kDlgC.t);kVoz(kDlgC.t,kDlgC.who);kVozPre(kDlgQ[0]);kTutAlvo(kDlgC.tut?kDlgC.alvo:null);if(kDlgC.p&&!kPause){kPause=true;kDlgPause=true;kUi()}
    kFocoAt=kDlgC.at||null;if(kFocoAt&&(kDlgC.p||kDlgC.foco)){const q=kFocoPos();if(q)kPan=kFocoDesce(q)}
    {const W=kDlgC.who||K_CAPW,cap=W===K_CAPW;if(kFaceCap!==W.s){kFaceCap=W.s;try{kFaceTo(W.s,fc,34,cap?.29:.34,W.cy||(cap?1.69:1.6),W.r,cap?.1:-.2)}catch(e){kPoseErr.push('rosto: '+e.message)}}kEl('kd-name').textContent=W.n}
    tx.textContent='';const pu=!!((kDlgC.p&&kDlgQ.length)||kDlgC.tut);kEl('kd-pula').hidden=!pu;{const vb=kEl('kd-ver');if(vb){vb.hidden=!kDlgC.vid;el.classList.toggle('ver',!!kDlgC.vid)}}el.classList.toggle('pula',pu);const was=!el.hidden&&el.classList.contains('on');el.hidden=false;el.classList.remove('fim');
    if(!was){void el.offsetWidth;el.classList.add('on')}document.body.classList.add('kfala');fc.classList.add('fala');kSom('fala')}
  const C=kDlgC,T=C.tt||C.t,L=T.length;
  if(kDlgN<L){const n0=kDlgN|0;kDlgN=Math.min(L,kDlgN+dt*42);if((kDlgN|0)!==n0)tx.textContent=T.slice(0,kDlgN|0);if(kDlgN>=L){el.classList.add('fim');fc.classList.remove('fala')}return}
  kDlgT+=dt;if(C.w&&C.wt&&kDlgT>C.wt){C.w=null;kDlgNext(false);return}
  if(!C.p&&!C.w&&kDlgT>Math.min(10,3.2+L*.06)&&!(kVozA&&!kVozA.ended&&kDlgT<30))kDlgNext(false)}
function kDlgNext(all){if(!kDlgC)return;const el=kEl('kdlg'),C=kDlgC;
  const T=C.tt||C.t;if(!all&&kDlgN<T.length){kDlgN=T.length;kEl('kd-txt').textContent=T;el.classList.add('fim');kEl('kd-face').classList.remove('fala');return}
  if(!all&&C.w)return;   // v70: a fala do tutorial espera o jogador fazer o que ela pede
  if(all)while(kDlgQ.length&&kDlgQ[0].p)kDlgQ.shift();
  kDlgC=null;kVozPara();if(C.tut&&!kDlgQ.some(function(q){return q.tut})){kTutAlvo(null);kTutFim()}if(kDlgQ.length&&kDlgQ[0].p)return;kDlgEnd(!kDlgQ.length)}
function kDlgEnd(hide){if(kDlgPause){kDlgPause=false;kPause=false;kUi()}if(!hide)return;kVozPara();const el=kEl('kdlg');el.classList.remove('on','fim');document.body.classList.remove('kfala');setTimeout(function(){if(!kDlgC)el.hidden=true},260)}
// ---------- v63: a tela de carregamento. Cobre o palco do começo da campanha até o mundo, a companhia e as figuras estarem
// prontos; a barra segue as etapas (o mapa, a janela do mundo, as figuras) e depois a tela some devagar sobre o jogo
function kLoadShow(){const el=kEl('kload');if(!el)return;kAvUiInit();if(!kLoadOn){kLoadP=0;kLoadTipT=0;kLoadTipI=Math.floor(Math.random()*K_DICAS.length);['kl-ca','kl-cb','kl-cc'].forEach(function(id){kEl(id).textContent=''})}kLoadOn=true;kLoadHold=0;el.hidden=false;el.classList.remove('sai');document.body.classList.add('kload');if(SND.amb)SND.amb({})}
function kLoadStep(dt){if(!kLoadOn)return;const el=kEl('kload');
  if(el.classList.contains('sai')){kLoadEnd-=dt;if(kLoadEnd<=0){kLoadOn=false;el.hidden=true;el.classList.remove('sai');document.body.classList.remove('kload')}return}
  const done=!!(kReady&&!kBakeQ&&!kLoading&&kS),tgt=done?1:kReal===null?.15:kLoading?.55:kBakeQ?.55+.43*kBakeQ.i/Math.max(1,K_NPRE):.6,p0=kLoadP;
  kLoadP+=(tgt-kLoadP)*Math.min(1,dt*(done?7:2));if(kLoadP<p0)kLoadP=p0;kEl('kl-fill').style.width=(kLoadP*100).toFixed(1)+'%';
  // o capítulo de onde a companhia vai partir (quando o mapa já chegou)
  if(kWP&&kPtS&&!kEl('kl-cb').textContent){const s0=kS0>0?kS0:kWP.camp.s+30;let c=0;for(let k=0;k<kPtS.length;k++)if(kPtS[k]<=s0+170)c=k;const C=K_CAPIT[c]||['',''];kEl('kl-ca').textContent='Capítulo '+C[0];kEl('kl-cb').textContent=kWP.PT[c].n;kEl('kl-cc').textContent=C[1]}
  if(done&&kLoadP>.985){kLoadHold+=dt;if(window.K_TESTE&&kAvOff){kLoadOn=false;el.hidden=true;document.body.classList.remove('kload');return}if(kLoadHold>.35){el.classList.add('sai');kLoadEnd=1.25}}}
// ---------- um quadro
let kAutoK=1,kAutoLo=0,kAutoHi=0,kAutoDn=0,kAutoG=0,kFpsEl=null;
function kAutoPasso(stall){if(stall||kBakeQ||kLoading)kAutoG=0;else kAutoG++;
  if(CFG.auto&&kAutoG>=16&&!stall&&kReady&&!kPause&&!kBakeQ&&!kBuildQ&&!kLoading&&!kCtxLost&&!document.hidden&&kFps>0&&(!window.K_TESTE||window.K_AUTO_T)){
    if(kFps<26){kAutoLo++;kAutoHi=0}else if(kFps>=36){kAutoHi++;kAutoLo=0}else{kAutoLo=Math.max(0,kAutoLo-1);kAutoHi=0}
    if(kAutoLo>=6&&kAutoK>.53){kAutoK=Math.max(.52,+(kAutoK-.12).toFixed(2));kAutoLo=0;kAutoDn++}
    else if(kAutoHi>=40&&kAutoK<1&&kAutoDn<=3){kAutoK=Math.min(1,+(kAutoK+.12).toFixed(2));kAutoHi=0}}
  else if(!CFG.auto&&kAutoK!==1){kAutoK=1;kAutoLo=kAutoHi=kAutoDn=0}
  if(CFG.fps){if(!kFpsEl){kFpsEl=document.createElement('div');kFpsEl.id='kfps';kFpsEl.style.cssText='position:absolute;left:50%;bottom:2px;transform:translateX(-50%);z-index:7;pointer-events:none;font:600 11px monospace;color:#efe3c8;text-shadow:0 1px 2px #000,0 0 3px #000;white-space:nowrap';stage.appendChild(kFpsEl)}
    kFpsEl.hidden=false;kFpsEl.textContent=kFps+trL(' qps',' fps')+(kAutoK<1?' · '+Math.round(kAutoK*100)+'%':'')+' · '+kPixW+'×'+kPixH}
  else if(kFpsEl)kFpsEl.hidden=true}
window.kAutoDbg=function(){return {k:kAutoK,lo:kAutoLo,hi:kAutoHi,dn:kAutoDn,fps:kFps}};
function stepCamp(dt){kRdt=kRealDt();kLoadStep(kRdt);kPausaUi();if(!kReady||kCtxLost)return;if(kCap2Res&&kS&&!kCap2&&!kBakeQ){kHgEsp={res:kCap2Res,t:0};kCap2Res=null}else if(window.FSQ_HG&&kS&&!kCap2&&!kBakeQ&&kMap&&kMap.real&&!kS.over&&kIntroDone)kCap2Start(kS);
  if(kHgEsp&&kS&&!kCap2&&!kBakeQ&&kMap&&kMap.real){kHgEsp.t+=kRdt;if((kMap.half===K_RH_HG&&!kGenBusy&&!kBuildQ)||kHgEsp.t>60){const r=kHgEsp.res;kHgEsp=null;kCap2Start(kS,r)}}if(kBakeQ){kBakeStep();return}
  {const nw=performance.now();if(!kFpsT)kFpsT=nw;kFpsN++;if(nw-kFpsT>500){const stall=nw-kFpsT>1500;kFps=Math.round(kFpsN*1000/(nw-kFpsT));kFpsT=nw;kFpsN=0;kAutoPasso(stall)}}   // qps de verdade (o dt do laço vem limitado)
  const S=kS,ST=CampSim.ST,sim=(kPause||(kGira&&!window.K_SEMGIRA))?0:Math.min(dt,.05)*(kSlow?.15:1)*kVel;if(sim>0){const n=Math.max(1,Math.ceil(sim/.05-1e-6));for(let q=0;q<n;q++)S.step(sim/n)}
  if(kMap.real&&!kGenBusy&&!S.over){const Hc=kHgFixo()?kHgCentro():null;if(Hc?Math.abs(kMap.real.cx-Hc[0])+Math.abs(kMap.real.cz-Hc[1])>1:Math.max(Math.abs(S.ax),Math.abs(S.az))>40){kGenBusy=true;kGenT=performance.now();const tok=kTok;kGen(Hc?Hc[0]:kSnap(S.ax+kOx),Hc?Hc[1]:kSnap(S.az+kOz),function(m){if(tok!==kTok)return;kGenMs=Math.max(kGenMs,performance.now()-kGenT);kBuildQ={m:m,i:0,g:null}})}}
  if(kBuildQ)kBuildStep();kGuide(sim,S);kFogStep(dt,S);kMarchaStep(sim,S);if(kCap2)kCap2Step(sim,S);if(kWag)kWagStep(sim,S);kChuvaStep(sim,S);kHoraStep(sim);kMiniStep(dt,S);
  let nsh=0;S.events.forEach(function(e){const k=e[0];kEv93b(S,e);if(k>=24&&k<=29){kEvEvents(S,e);return}if(k===1||k===9){if(nsh++<3)SND.shot(k===9,Math.hypot(e[1]-kTx,e[2]-kTz));kShot(e[1],e[2],e[3],k===9);kLuzTiro(e[1],e[2])}
    else if(k===2){if(!kGoreMorte(S,e)){kFx.puff(new THREE.Vector3(e[1],1.1,e[2]),0x8a1414,5,1.2,.9,.05,9);kSplat(e[1],e[2],.4+Math.random()*.35);for(let q=0;q<3;q++)kSplat(e[1]+(Math.random()-.5)*1.6,e[2]+(Math.random()-.5)*1.6,.08+Math.random()*.16)}if(e[3]===1&&Math.random()<.5)SND.play('ossos'+(1+Math.floor(Math.random()*2)),kVol(e[1],e[2])*.7,0,.12);if(e[3]===1)SND.play('corte',kVol(e[1],e[2])*.8,0,.07);if(Math.random()<.3)SND.play('queda',kVol(e[1],e[2])*.5,0,.25)}
    else if(k===5){kGoreHomem(S,e);kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0xa01818,3,1.0,.7,.04,9);for(let q=0;q<2;q++)kSplat(e[1]+(Math.random()-.5)*.8,e[2]+(Math.random()-.5)*.8,.1+Math.random()*.18);if(Math.random()<.4&&!(e[4]>=0&&kGrito(S,'gr_dor',e[4],e[1],e[2])))SND.play('dor',kVol(e[1],e[2])*.7,.9+Math.random()*.2,.6);SND.play('soco'+(1+Math.floor(Math.random()*3)),kVol(e[1],e[2])*.8,0,.08)}else if(k===6)SND.play('zumbi'+(1+Math.floor(Math.random()*3)),kVol(e[1],e[2]),0,.4)
    else if(k===3){kSplat(e[1],e[2],.8+Math.random()*.4);kGoreHomem(S,e)}else if(k===10){kGoreHomem(S,e);if(!kDicaArr&&!kTutOn){kDicaArr=true;const w10=e[4];setTimeout(function(){kMaoFerido(w10);kToast(trL('Um homem caiu. Toque num soldado e depois no ferido para ele o arrastar até o cirurgião','A man is down. Tap a soldier, then the wounded man, to drag him to the surgeon'))},2500)}kSplat(e[1],e[2],.45+Math.random()*.3);SND.play('queda',kVol(e[1],e[2]),0,.2);if(Math.random()<.75)kGrito(S,'gr_cai',e[4],e[1],e[2])}
    else if(k===8){kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0xd8d0c0,2,.7,.3,.03,0);SND.play('zunido',kVol(e[1],e[2])*.6,0,.1)}else if(k===12){kDoors.forEach(function(q){if(q.h===e[1]&&q.d===e[2]){q.at=q.a1;if(e[3]===2){q.m.visible=false;kFx.puff(new THREE.Vector3(q.m.position.x,1,q.m.position.z),0x6a5236,10,1.6,.8,.06,6)}}});SND.door(e[3]);
      if(e[3]===2&&kS.garrisonN(e[1])&&kS.H[e[1]].d[e[2]].que){const h=kS.H[e[1]];if(!h.avQue){h.avQue=1;kDiz(['A porta cedeu! Baionetas na escada!'])}}}
    else if(k===40)kFalha(e);
    else if(k===59){if(Math.random()<.4)kGrito(S,'gr_gol',e[3],e[1],e[2])}
    else if(k>=60&&k<=70)kEv93(S,e);
    else if(k===73||k===75)kEv103(S,e);
    else if(k===41){const q=S.W[e[4]],w=q&&q.w;if(w&&w.alive){kSenta(w,S.pset[e[3]]);if(!kCivEmb){kCivEmb=true;kToast('Civis sobem nas carroças')}}}
    else if(k===33){kDoors.forEach(function(q){if(q.h===e[1]&&q.d===e[2])q.at=q.a0});SND.door(0)}
    else if(k===34){const t=performance.now();if(!kBateT[e[3]]||t-kBateT[e[3]]>420){kBateT[e[3]]=t;SND.play('soco',kVol(e[1],e[2])*.75,.55,.25);kFx.puff(new THREE.Vector3(e[1],kHgt(e[1],e[2])+1.1,e[2]),0x8a7a60,2,.5,.5,.03,1)}}
    else if(k===13){kToast(e[3]===1?'Casa revistada: +'+e[4]+' cartuchos':e[3]===2?'Casa revistada: +'+e[4]+' suprimentos':'Casa revistada: nada de útil');SND.loot();kSobrev(kS,e[1],e[2])}else if(k===14)kFx.puff(new THREE.Vector3(e[1],1.5,e[2]),0x9ac27a,3,.5,.8,.04,-1);else if(k===15){0;SND.play('rufo',.4,1.1,3)}
    else if(k===16&&kWag&&kWag[e[3]]){kWag[e[3]].hit=.55;kFx.puff(new THREE.Vector3(e[1],1.3,e[2]),0x8a1414,4,1.1,.8,.05,9);kSplat(e[1]+(Math.random()-.5),e[2]+(Math.random()-.5),.35+Math.random()*.3);SND.play('soco'+(1+Math.floor(Math.random()*3)),kVol(e[1],e[2])*.8,.8,.1)}
    else if(k===30){kPull[e[3]]={t:0,x0:e[1],z0:e[2]};0;kGrito(S,'gr_mord',e[3],e[1],e[2]);SND.play('queda',kVol(e[1],e[2])*.8,.9,.3)}
    else if(k===17){0;for(let q=0;q<4;q++)kSplat(e[1]+(Math.random()-.5)*2,e[2]+(Math.random()-.5)*2,.5+Math.random()*.5);SND.play('queda',kVol(e[1],e[2]),.7,.3)}
    else if(k===18){0}
    else if(k===23)SND.play('zumbi'+(1+Math.floor(Math.random()*3)),kVol(e[1],e[2])*1.1,1.45,.3);
    else if(k===19){0;kMarkAt(e[1],e[2]);kGrito(S,'gr_mord',e[3],e[1],e[2]);SND.play('queda',kVol(e[1],e[2]),0,.2);kFx.puff(new THREE.Vector3(e[1],.3,e[2]),0x8a7350,6,1.0,.6,.05,3)}
    else if(k===20){0}else if(k===21){0;for(let q=0;q<3;q++)kSplat(e[1]+(Math.random()-.5)*1.2,e[2]+(Math.random()-.5)*1.2,.3+Math.random()*.4)}
    else if(k===22){0}
    else if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2]);kFx.puff(new THREE.Vector3(e[1],.4,e[2]),0x8a7350,8,1.2,.9,.07,3)}
    else if(k===47){kBarCede(S,e[1],e[2],e[4]);if(e[4]===5)kPortCede(S,e[5])}else if(k===48&&e[4]===5){const t=performance.now();if(t-kPortAv>20000){kPortAv=t;kToast(trL('Estão batendo no portão sul: a madeira estala','They are pounding on the south gate: the wood is cracking'))}}else if(k===55){kFx.puff(new THREE.Vector3(e[1],kHgt(e[1],e[2])+.5,e[2]),0x8a7a5a,6,1.1,.8,.06,2);SND.play('queda',kVol(e[1],e[2])*.5,1.1,.5)}else if(k===56){if(e[4]===3)kFx.puff(new THREE.Vector3(e[1],kHgt(e[1],e[2])+1.2,e[2]),0x9a8a6a,2,.5,.4,.03,1)}else if(k===57)kIaEv(S,e);else if(k===53){kJanT=.05;kFx.puff(new THREE.Vector3(e[1],kHgt(e[1],e[2])+1.4,e[2]),0x8a7350,3,.6,.5,.04,1);if(!kJanSom||performance.now()-kJanSom>260){kJanSom=performance.now();SND.play('soco',kVol(e[1],e[2])*.7,1.5,.2)}}
    else if(k===54){kJanT=.05;kFx.puff(new THREE.Vector3(e[1],kHgt(e[1],e[2])+1.4,e[2]),0x6a5236,9,1.4,.8,.06,5);SND.play('madeira',kVol(e[1],e[2])*.8,1.1,.4);if(kS.garrisonN(e[3])){const h=kS.H[e[3]];if(!h.avJan){h.avJan=1;kToast(trL('Quebraram uma janela! Estão entrando na casa','They broke a window! They are getting into the house'))}}}else if(k===51){if(e.length>=7)kZPulo.set(e[3],e.length>=9?[S.time,e[4],e[5],e[6]||0,e[1],e[2],e[7]||1.9,e[8]||1.4]:[S.time,e[4],e[5],e[6]||0,e[1],e[2]]);const mx=(e[1]+e[4])/2,mz=(e[2]+e[5])/2;kFx.puff(new THREE.Vector3(mx,kHgt(mx,mz)+(e[7]||1.2),mz),0x8a7a5a,4,1,.7,.05,3)}else if(k===52){kFx.puff(new THREE.Vector3(e[1],.9,e[2]),0x8a1414,5,1.2,.9,.05,9);kSplat(e[1],e[2],.35+Math.random()*.3)}else if(k===48)kBarEstala(e[1],e[2]);else if(k===50){if(Math.random()<.4)SND.play('madeira',kVol(e[1],e[2])*.25,1.15,.5)}else if(k===49)kToast(trL('Uma das peças ficou sem metralha','One of the guns is out of canister'))});
  kObraStep(sim,S);kTabStep(sim,S);kSinoStep(sim,S);kPrepUi();if(kGrp.length&&!(kFrame%30))kGrpUi();
  kAvEv(S);kBarkStep(sim,dt,S);kGoreStep(sim,dt,S);kSalvoStep(dt,S);kV93Step(S,sim);kMaoStep();const hadMan=S.man;S.events.length=0;if(sim>0)kSounds(dt,S);
  // câmera
  const k=Math.min(1,dt*6);kAz+=(kAzT-kAz)*k;kHalf+=(kHalfT-kHalf)*Math.min(1,dt*8);const R=kHalf*CAM_K,ce=Math.cos(K_EL),se=Math.sin(K_EL),sa=Math.sin(kAz),ca=Math.cos(kAz);
  // v56: a câmera é ortográfica e a cena é desenhada na densidade de pixels das figuras (K_CW pixels para cada 2,6 m).
  // Assim um boneco e uma casa são desenhados na mesma grade, com o mesmo grão: de perto, pixels grandes e nítidos em tudo;
  // de longe, a imagem inteira é reduzida de uma vez. A câmera anda de pixel em pixel, para o chão não tremer sob os homens.
  {const PPM=K_CW/(2*K_HALF),asp=Math.max(.2,cv.width/Math.max(1,cv.height)),DR=260,rmax=Math.sqrt((CFG.res>=1080?4.6e6:CFG.res>=720?3.2e6:1.8e6)/asp);let H,hh;
    if(CFG.pix){const rows=2*kHalf*PPM;H=Math.max(64,Math.round(Math.min(rows,rmax)*kAutoK/2)*2);hh=rows<=rmax&&kAutoK>=1?H/(2*PPM):kHalf}else{H=Math.max(64,Math.round(cv.height*kAutoK)&~1);hh=kHalf}
    const W=Math.max(64,Math.round(H*asp/2)*2),hw=hh*W/H,ppm=H/(2*hh);kPixW=W;kPixH=H;kPix1=Math.abs(ppm-PPM)<PPM*.01;camK.left=-hw;camK.right=hw;camK.top=hh;camK.bottom=-hh;camK.updateProjectionMatrix();
    kTy=kHgt(kTx,kTz);let px=kTx+DR*sa*ce,py=kTy+DR*se,pz=kTz+DR*ca*ce;const ux=-sa*se,uy=ce,uz=-ca*se,s1=1/ppm,a=px*ca-pz*sa,b=px*ux+py*uy+pz*uz,da=a-Math.round(a/s1)*s1,db=b-Math.round(b/s1)*s1;px-=ca*da+ux*db;py-=uy*db;pz-=-sa*da+uz*db;
    camK.position.set(px,py,pz);camK.lookAt(px-sa*ce,py-se,pz-ca*ce);camK.updateMatrixWorld();kCamPix[0]=Math.round((a-da)*ppm);kCamPix[1]=Math.round((b-db)*ppm);kVw.px=px;kVw.py=py;kVw.pz=pz;kVw.rx=ca;kVw.rz=-sa;kVw.ux=ux;kVw.uy=uy;kVw.uz=uz;kVw.hw=hw;kVw.hh=hh;kScene.fog.near=DR+70;kScene.fog.far=DR+260;
    [kLive,kDead].forEach(function(o){o.U.uToCam.value.set(sa,0,ca);o.U.uFogNear.value=DR+70;o.U.uFogFar.value=DR+260;o.U.uRes.value.set(W,H);o.U.uCell.value=2*K_HALF*ppm});kPpm=ppm}
  // vivos: soldados e infectados
  kFrame++;let n=0,nr=0,nh=0,nmr=0;const L=kLive,SA=kSh.A,RA=kRing.A,HA=kHurt.A,MA=kMordR.A,man=S.man;
  if(!(kFrame%10)){kFight=false;for(let i=0;i<S.nS&&!kFight;i++){const s=S.ss[i];if(s===ST.S_AIM||s===ST.S_FIRE||s===ST.S_MELEE||s===ST.S_GUARD)kFight=true}
    // v92: quantos infectados acordados (correndo, atacando, pulando, montados) estão a menos de 70 m da companhia
    kAmeaca=0;for(let z=0;z<S.nZ;z++){const s=S.zs[z];if(s<ST.Z_CHASE||s>ST.Z_FIN||s===ST.Z_EAT||s===ST.Z_EATW)continue;const dx=S.zx[z]-S.ax,dz=S.zz[z]-S.az;if(dx*dx+dz*dz<4900)kAmeaca++}}
  for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===ST.S_DEAD)continue;const t=S.st[i],K=S.kind[i];let nm='stand',k=K>=6?Math.floor(S.time*7+i*3)%8:0,face=S.sf[i];
    const w=S.sdk[i]||1,FT=K_FT[w];
    if(st===ST.S_DYING){if(S.spr[i]===2){nm='pin';k=0}else if(S.sdw[i]){nm='ae'+w}else if(t<FT){nm='f'+w;k=t/FT*10}else nm='c'+w}
    else if(st===ST.S_PIN){nm='pin';k=Math.floor(S.time*7+i)%8;const r=Math.max(.35,1.75*(1-t/ST.PIN_T))*(1+.07*Math.sin(S.time*14));HA[nh*16]=HA[nh*16+10]=r;kOnGnd(HA,nh*16,S.sx[i]-Math.sin(S.sf[i])*.35,S.sz[i]-Math.cos(S.sf[i])*.35,.06);nh++}
    else if(st===ST.S_DOWN){HA[nh*16]=HA[nh*16+10]=1;const hb=S.sby[i],ht=hb>=0&&S.ss[hb]===ST.S_HEAL?S.st[hb]:-1;
      if(ht>1.2){nm='care';k=(ht-1.2)/(CampSim.HEAL_T-1.2)*12}else if(t<0){nm='a'+w;k=12+(Math.sin(S.time*(.8+(i%5)*.13)+i*1.9)*.5+.5)*7}else if(t<FT){nm='f'+w;k=t/FT*10}else if(t<FT+AG_T){nm='a'+w;k=(t-FT)/AG_T*20}else nm='ae'+w;kOnGnd(HA,nh*16,S.sx[i],S.sz[i],.05);nh++}
    else if(st===ST.S_RISE){if(S.spr[i]){nm='pinup';k=t/1.2*6}else if(t<1.3){nm='rise';k=t/1.3*8}}else if(st===ST.S_GRAB){nm='grab';const ph=Math.floor(t*9)%10;k=ph<6?ph:10-ph}
    else if(st===ST.S_MELEE){const sf=S.sfin[i];if(sf&&CampSim.FIN&&CampSim.FIN[S.sfc[i]]){const F=CampSim.FIN[S.sfc[i]][sf-1];nm='g'+F[0];k=t/F[1]*20}else{nm='melee';k=t/CampSim.CLS[K].sw*(K?14:16)}}else if(st===ST.S_BUILD){if(K===3){if(S.sbk[i]===1){if(t<CampSim.BUILD_T*.5){nm='dig1';k=Math.floor(t/1.2*8)%8}else{nm='dig2';k=Math.floor(t/1.75*8)%8}}else{nm='build';k=Math.floor(t/1.1*8)%8}}else{nm='melee';k=Math.floor(t*14)%(K?14:16)}}
    else if(st===ST.S_OPEN){if(K===0){nm='kick';k=t/.9*6}else{nm='melee';k=K===3?Math.floor(t*12)%14:t/.6*14}}else if(st===ST.S_HEAL){if(K===5){if(t<1.2){nm='kn';k=t/1.2*6}else{nm='heal';k=(t-1.2)/(CampSim.HEAL_T-1.2)*12}}else{nm='rise';k=2}}
    else if(st===ST.S_DRAG&&S.sth[i]>50){nm='drag';k=Math.floor(S.sph[i]/.7*8)%8;face+=Math.PI}
    else if(S.smv[i]){if(S.svl[i]>2.05&&K<6){nm='run';k=Math.floor(S.sph[i]/2.05*12)%12}else{const nw=K>=6&&K<=7?12:16;nm='walk';k=Math.floor(S.sph[i]/1.392*nw)%nw}}else if(st===ST.S_GUARD)nm='guard';else if(st===ST.S_AIM){nm='aim';k=t/.075}else if(st===ST.S_FIRE){nm='fire';k=t/.03125}else if(st===ST.S_LOAD){if(!K&&S.sajo&&S.sajo[i]){nm='kload';k=t/(S.srif[i]?10.4:8)*64}else{nm='load';k=K?t/8*32:t/8*64}}
    if(K===4&&st<ST.S_PIN&&(nm==='walk'||nm==='run'||nm==='stand')){const bug=S.sset[i]===42;if(S.smv[i]){nm='drumw';k=Math.floor(S.sph[i]/1.392*16)%16;if(!bug)kDrumSnd(i,S.sph[i]/1.392,true)}else if(kFight){nm='drum';const pt=S.time%DR_T;k=Math.floor(pt/DR_T*16);if(!bug)kDrumSnd(i,pt,false)}}
    const drv=S.sdrv[i]&&st<ST.S_GRAB;if(drv){nm='sit';k=S.time%3<.4?1:0;face=S.sf[i]}else if(S.saq[i]>=0&&S.saqT[i]>0&&st<ST.S_PIN){nm='rise';k=2}
    // v64: o condutor arrancado do banco: cai do alto da carroça até o chão, ao lado do infectado, em pouco mais de meio segundo
    let px=S.sx[i],pz=S.sz[i],py=drv?1.05:0;const pu=kPull[i];if(pu){pu.t+=dt;const u=Math.min(1,pu.t/.6);if(u>=1)delete kPull[i];else{px=pu.x0+(S.sx[i]-pu.x0)*u;pz=pu.z0+(S.sz[i]-pu.z0)*u;py=1.05*(1-u*u)+.25*Math.sin(u*Math.PI);nm='f1';k=u*7}}
    const sel=i===man||(man<0&&S.sel>=0&&S.sec[i]===S.sel)||kGrpS[i]===1;const hin=S.sin[i]?kHin(S.sin[i])+S.sup[i]*K_ANDAR:undefined,gy=py+(hin===undefined?kHgt(px,pz):hin)+(S.sjy[i]||0);if(kInView(px,gy,pz)){const nc=kCell(L,n,px,pz,S.sset[i]||(K===7?14:K),nm,k,face,S.shu[i]>0?1.7:sel?1.12:1,gy,0,0,kAppOf(i));kOnGnd(SA,n*16,px,pz,py>.2?-60:.03,hin);n++;if(nc>1){kOnGnd(SA,n*16,px,pz,-60,hin);n++}}
    if(sel||K===1){const b=i===man?1.5:1;RA[nr*16]=RA[nr*16+10]=b;kOnGnd(RA,nr*16,S.sx[i],S.sz[i],.04);nr++}
    if(S.sinf[i]&&st<ST.S_DYING&&!S.sin[i]&&!drv){const r=S.sinf[i]===2?.92+.14*Math.sin(S.time*6+i):.8;MA[nmr*16]=MA[nmr*16+10]=r;kOnGnd(MA,nmr*16,S.sx[i],S.sz[i],.05);nmr++}}
  if((kWagSel||kTutSel==='carro')&&kWag)kWag.forEach(function(w){RA[nr*16]=RA[nr*16+10]=2.4;kOnGnd(RA,nr*16,w.bx,w.bz2,.04);nr++});
  kVisZ=0;for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st===ST.Z_DEAD)continue;if((S.zin[i]&&!S.H[S.zin[i]-1].open)||kFogVis(S.zx[i],S.zz[i])<.05)continue;if(st<ST.Z_DYING&&kFogAt(S.zx[i],S.zz[i])>=.3)kVisZ++;const t=S.zt[i],q=S.zq[i];let nm='idle',k=Math.floor(t*2+i)%6,zy=0,zb=0;
    if(st===ST.Z_DYING){const dk=S.zdk[i],dur=CampSim.ZDT[dk]*(q?.55:.9),nf=kTabOf(7)['d'+dk][1];if(t<dur){nm='d'+dk;k=t/dur*nf}else nm='zc'+dk}else if(st===ST.Z_HIT){nm='hit';k=t/.6*6}
    else if(st===ST.Z_FIN){nm='claw';k=(t/1.5*12)%12}
    else if(st===ST.Z_ATK){if(q){nm='swipe';k=(t/.75*10)%10}else{nm='claw';k=(t/1.5*12)%12}}else if(st===ST.Z_EAT||st===ST.Z_EATW){nm='eat';k=Math.floor(t*4+i)%8}
    else if(st===ST.Z_LEAP){const u=t/.5;nm='leap';k=u<.12?0:u<.24?1:u<.52?2:u<.8?3:u<.92?4:5;zy=S.zly[i]}else if(st===ST.Z_MOUNT){nm='mount';k=Math.floor(t*10)%8;zb=1}
    else if(st!==ST.Z_IDLE&&S.zpl[i]>0){const ob=S.obstArr&&S.zmb[i]>=0?S.obstArr[S.zmb[i]]:null,hw=(ob&&ob.h)||1.9;nm='pile';k=S.zpl[i]>hw*.42?(((S.time*2.2+i*.37)|0)&1):2+(((S.time*1.6+i*.29)|0)&1)}
    else if(st!==ST.Z_IDLE&&S.zpr[i]){const fz=(i+Math.floor(S.time/1.7))%3;if(fz===1){nm='swipe';k=Math.floor(S.time*11+i*3)%10}else{nm='claw';k=Math.floor(S.time*(fz?9:12)+i*5)%12}}
    else if(st!==ST.Z_IDLE){if(S.zv[i]||S.zsp[i]>2.1){nm='run';k=Math.floor(S.zph[i]/8.3*12)%12}else{nm='walk';k=Math.floor(S.zph[i]/(Math.PI/6))%12}}
    if(S.zpl[i]>0&&st<ST.Z_DYING&&st!==ST.Z_LEAP)zy=S.zpl[i];let zx=S.zx[i],zz=S.zz[i];
    if(kZPulo.size){const pu=kZPulo.get(i);if(pu){const u=(S.time-pu[0])/(pu.length>7?pu[7]:.62);if(u>=1||u<0||st>=ST.Z_DYING)kZPulo.delete(i);else if(pu.length>7){const q=kSobe(u,pu[3],pu[6]);zx=pu[1]+(pu[4]-pu[1])*q[0];zz=pu[2]+(pu[5]-pu[2])*q[0];zy=q[1];nm='climb';k=q[2]}else{const e=u*u*(3-2*u);zx=pu[1]+(pu[4]-pu[1])*e;zz=pu[2]+(pu[5]-pu[2])*e;zy=pu[3]*(1-e)+Math.sin(Math.PI*u)*.85;nm='leap';k=u<.12?0:u<.24?1:u<.52?2:u<.8?3:u<.92?4:5}}}
    const zin=S.zin[i]?kHin(S.zin[i])+(S.zup?S.zup[i]*K_ANDAR:0):undefined,gy=zy+(zin===undefined?kHgt(zx,zz):zin);if(!kInView(zx,gy,zz))continue;let tz=1;if(S.zgr[i]&&!S.zgD[i]&&st<ST.Z_DYING){tz=1.45;if(S.zgT[i]>0){tz=1.55+.5*Math.abs(Math.sin(S.time*9));nm='hit';k=Math.min(5,S.zgT[i]/2.2*6)}}kCell(L,n,zx,zz,7+S.ztype[i],nm,k,S.zf[i],tz,gy,zb,S.zv[i]);kOnGnd(SA,n*16,zx,zz,.03,zin);n++}
  // v65: a gente da estrada (os de tocaia só aparecem quando se mostram, ou quando o francês avisou deles)
  for(let p=0;p<S.nP;p++){const st=S.ps[p];if(st===ST.P_DEAD||(st===ST.P_HIDE&&!S.pinfo[p])||(st===ST.P_LOAD&&S.pcob[p]&&S.pk[p]===ST.P_MIL))continue;if(kFogVis(S.px[p],S.pz[p])<.05)continue;const gp=kHgt(S.px[p],S.pz[p]);if(!kInView(S.px[p],gp,S.pz[p]))continue;const t=S.pt[p],w=S.pdk[p]||1;let nm='stand',k=0;
    if(st===ST.P_DYING){if(S.pk[p]===ST.P_FRA)nm='ae'+w;else{const FT=K_FT[w];if(t<FT){nm='f'+w;k=t/FT*10}else nm='c'+w}}
    else if(st===ST.P_DOWN){if(S.pdk[p]===4){nm='sit';k=1}else{nm='a'+w;k=12+(Math.sin(S.time*1.1+p)*.5+.5)*7}}
    else if(st===ST.P_AIM){nm='aim';k=t/.075}else if(st===ST.P_FIRE){nm='fire';k=t/.03125}else if(st===ST.P_LOAD){nm='load';k=Math.min(63,t/9*64)}else if(st===ST.P_MELEE){nm='melee';k=t*16}
    else if(S.pmv[p]){if(S.pvl[p]>2.05){nm='run';k=Math.floor(S.pph[p]/2.05*12)%12}else{nm='walk';k=Math.floor(S.pph[p]/1.392*16)%16}}
    kCell(L,n,S.px[p],S.pz[p],S.pset[p],nm,k,S.pf[p],1,gp);kOnGnd(SA,n*16,S.px[p],S.pz[p],.03);n++}
  L.g.instanceCount=n;L.aP.needsUpdate=true;L.aC.needsUpdate=true;L.aV.needsUpdate=true;kSh.m.count=n;kSh.m.instanceMatrix.needsUpdate=true;kRing.m.count=nr;kRing.m.instanceMatrix.needsUpdate=true;kHurt.m.count=nh;kHurt.m.instanceMatrix.needsUpdate=true;kMordR.m.count=nmr;kMordR.m.instanceMatrix.needsUpdate=true;
  // v68: corpos. Só os que estão perto da vista têm célula no atlas, refeita a cada 6 quadros (e na hora, quando a câmera gira
  // ou cai alguém); os longe saem do desenho e não guardam lugar. Antes cada corpo do mundo inteiro, em cada lado para onde a
  // câmera já tinha girado, prendia uma célula para sempre: numa campanha longa o atlas enchia e as figuras piscavam ou sumiam
  {const gira=Math.abs(kAz-kDeadAz)>.01;if(gira)kDeadAz=kAz;
    if(gira||S.nC!==kDeadN||!(kFrame%6)){const Rv=kHalf*2.8+16,R2=Rv*Rv,P=kDead.P;let mud=false;
      for(let i=kDeadN;i<S.nC;i++){kDeadOn[i]=0;P[i*3+1]=-9999;mud=true}
      for(let i=0;i<S.nC;i++){const dx=S.cx[i]-kTx,dz=S.cz[i]-kTz;if(dx*dx+dz*dz>R2||S.ckind[i]===9){if(kDeadOn[i]){kDeadOn[i]=0;P[i*3+1]=-9999;mud=true}continue}
        const cin=S.cin?S.cin[i]:0;if(cin&&S.cup[i]>=.5&&!kCimaV[cin-1]){if(kDeadOn[i]){kDeadOn[i]=0;P[i*3+1]=-9999;mud=true}continue}
        kDeadOn[i]=1;mud=true;const cp=S.cpose[i];kCell(kDead,i,S.cx[i],S.cz[i],S.cset[i],cp>=50&&cp<66?'zc'+(cp-50):cp===16&&S.cset[i]>=7?'corpse2':cp>20&&cp<24?'c'+(cp-20):cp>30&&cp<34?'ae'+(cp-30):cp===40?'pc':'corpse',0,S.cf[i],S.ckind[i]===0?.92:1,cin?kHin(cin)+S.cup[i]*K_ANDAR:kHgt(S.cx[i],S.cz[i]),0,0,S.ckind[i]===0?null:kAppCorpo(i))}
      kDeadN=S.nC;kDead.g.instanceCount=S.nC;if(mud){kDead.aP.needsUpdate=true;kDead.aC.needsUpdate=true;kDead.aV.needsUpdate=true}}}
  // fotografa as figuras encomendadas neste quadro (até 5 ms; mais folgado se o jogo está parado)
  {const muita=kWant.length+kWantP.length>40&&kFps>45;kBakeSome(kPause?12:muita?9:kFps<28?3:5,kPause?40:muita?26:kFps<28?6:14)}
  // v68: o telhado some devagar (e volta devagar) quando há homens dentro, e só se a câmera está perto o bastante para ver o
  // interior; de longe fica no lugar. Antes sumia e voltava de uma vez a cada homem que entrava ou saía para revistar a casa
  kVisStep(dt,S);let kCutK=0;const cSa=Math.sin(kAz),cCa=Math.cos(kAz);
  for(let k=0;k<kRoofs.length;k++){const h=S.H[k],R=kRoofs[k],ud=R.userData;let dentro=false;for(let i=0;i<S.nS&&!dentro;i++)if(S.sin[i]===k+1&&S.ss[i]<ST.S_DYING)dentro=true;
    let tira=dentro&&kHalf<20;if(!tira&&kHalf<11&&h.open){const dx=kTx-h.x,dz=kTz-h.z;if(Math.abs(dx*h.c-dz*h.s)<h.hx+1.5&&Math.abs(dx*h.s+dz*h.c)<h.hz+1.5)tira=true}
    if(tira)ud.hold=1.4;else if(ud.hold>0){ud.hold-=dt;tira=true}
    const a0=ud.a===undefined?1:ud.a,alvo=tira?0:1;let a=a0+(alvo-a0)*Math.min(1,dt*6);if(Math.abs(a-alvo)<.03)a=alvo;ud.a=a;
    if(a>=1){if(R.material!==CEN_MAT)R.material=CEN_MAT;R.visible=true}else if(a<=0){R.visible=false}else{if(!ud.mt){ud.mt=CEN_MAT.clone();ud.mt.transparent=true;ud.mt.depthWrite=false}ud.mt.opacity=a;R.material=ud.mt;R.visible=true}
    const pz=ud.piso;let doisA=false;if(pz){let cima=false,baixo=false;if(a<.5)for(let i=0;i<S.nS&&!(cima&&baixo);i++)if(S.sin[i]===k+1&&S.ss[i]<ST.S_DYING){if(S.sup[i]>.5)cima=true;else baixo=true}if(a<.5&&!cima&&S.zup)for(let i=0;i<S.nZ;i++)if(S.zin[i]===k+1&&S.zup[i]>.5&&S.zs[i]<ST.Z_DEAD){cima=true;break}pz.visible=cima;kCimaV[k]=cima?1:0;doisA=cima&&baixo;
      // v84: gente nos dois andares: o soalho de cima fica translúcido (vê-se o térreo por baixo) e o corte desce ao térreo
      if(doisA){if(!ud.pmt){ud.pmt=CEN_MAT.clone();ud.pmt.onBeforeCompile=function(){};ud.pmt.transparent=true;ud.pmt.opacity=.4;ud.pmt.depthWrite=false}if(pz.material!==ud.pmt)pz.material=ud.pmt}else{if(!K_PISO_MAT){K_PISO_MAT=CEN_MAT.clone();K_PISO_MAT.onBeforeCompile=function(){}}if(pz.material!==K_PISO_MAT)pz.material=K_PISO_MAT}}
    // v83: o corte das paredes viradas para a câmera (a normal de cada uma contra a direção de onde se olha)
    if(a<.5&&h)kCutL.push([Math.hypot(h.x-kTx,h.z-kTz)-Math.max(h.hx,h.hz),k,pz&&pz.visible&&!doisA?1:0])}
  kCutL.sort(function(p,q){return p[0]-q[0]});for(let n=0;n<kCutL.length&&kCutK<K_CUT_N;n++){const k=kCutL[n][1],h=S.H[k],c=kMap.casas[k],nz=h.s*cSa+h.c*cCa,nx=h.c*cSa-h.s*cCa;kCutA[kCutK].set(h.x,h.z,h.c,h.s);kCutB[kCutK].set(h.hx,h.hz,((c&&c.h0)||0)+(kCutL[n][2]?K_ANDAR:0)+K_CUT_H,h.E||.28);kCutW[kCutK].set(nz>.08?1:0,nz<-.08?1:0,nx>.08?1:0,nx<-.08?1:0);kCutK++}kCutL.length=0;
  for(;kCutK<K_CUT_N;kCutK++)kCutB[kCutK].x=0;
  if(kJanT>0){kJanT-=dt;if(kJanT<=0)kJanSync()}
  kDoors.forEach(function(q){if(q.a!==q.at){q.a+=(q.at-q.a)*Math.min(1,dt*9);if(Math.abs(q.at-q.a)<.01)q.a=q.at;q.m.rotation.y=q.a}});if(kToastT>0){kToastT-=dt;if(kToastT<=0)phaseEl.hidden=true}
  // v68: a sombra das nuvens no chão fica parada: andando, a borda dela (com o pontilhado dos tons) faiscava pelo chão todo,
  // um tanto a cada quadro, mesmo com o jogo parado
  if(kGroundU)kGroundU.uCl.value.set(.37,.61);
  if(kCrows){const P=kCrows.g.attributes.position.array,tt=performance.now()*.001,SA=kCrowSh.A;let o=0;const V=function(x,y,z){P[o++]=x;P[o++]=y;P[o++]=z};
    for(let b=0;b<9;b++){const a=tt*(.3+b*.028)+b*2.1,r=7+b*1.7,x=kCrows.x+Math.cos(a)*r,z=kCrows.z+Math.sin(a)*r*.8,gl=Math.sin(tt*.35+b*1.3)>.55,y=9+b*.8+Math.sin(tt*.5+b)*1.5,fx=-Math.sin(a),fz=Math.cos(a)*.8,fl=Math.hypot(fx,fz),dx=fx/fl,dz=fz/fl,rx=dz,rz=-dx,
        w=gl?.12:Math.sin(tt*8.5+b*1.7),Q=function(f,s,h){return [x+dx*f+rx*s,y+h,z+dz*f+rz*s]},T=function(p,q,u){V(p[0],p[1],p[2]);V(q[0],q[1],q[2]);V(u[0],u[1],u[2])},
        N=Q(.4,0,.03),SL=Q(.1,-.11,0),SR=Q(.1,.11,0),TB=Q(-.3,0,0),TL=Q(-.62,-.15,.02),TR=Q(-.62,.15,.02),BK=Q(.56,0,-.04),HL=Q(.3,-.06,.06);
      T(N,SL,TB);T(N,TB,SR);T(TB,TL,TR);T(N,BK,HL);
      for(const sg of [-1,1]){const S0=sg<0?SL:SR,J=Q(.16,sg*.55,w*.22),TP=Q(-.08,sg*1.08,w*.62),TI=Q(-.24,sg*.5,w*.16);T(S0,J,TI);T(S0,TI,TB);T(J,TP,TI)}
      const q=b*16;SA[q]=SA[q+5]=SA[q+10]=1;SA[q+12]=x-y*.5;SA[q+13]=.05;SA[q+14]=z+y*.22}
    kCrows.g.attributes.position.needsUpdate=true;kCrowSh.m.count=9;kCrowSh.m.instanceMatrix.needsUpdate=true}
  // a fazenda que ainda arde (fumaça escura e brasas), os destroços a fumegar no campo da batalha
  kSmokeT-=dt;if(kSmokeT<=0&&!kMap.real){kSmokeT=.22;const bx=kMap.casas[13].x,bz=kMap.casas[13].z,R=Math.random;if(Math.hypot(bx-kTx,bz-kTz)<95){for(const q of [[-1.5,0,4.4],[2,-1,3.8],[6,-9,.6]]){kPuff(bx+q[0]+(R()-.5),q[2],bz+q[1]+(R()-.5),(R()-.5)*.3,1.1+R()*.6,(R()-.5)*.3,7+R()*5,.5,2.6+R()*1.6,.7,.16+R()*.14,0)}
      if(R()<.7)kPuff(bx+(R()-.5)*4,2.2+R(),bz+(R()-.5)*3,(R()-.5)*1.2,1.5+R()*2,(R()-.5)*1.2,.9+R()*.8,.09,.03,1,1,1)}
    if(R()<.5)for(const q of [[kMap.roadX(34)+9,33],[kMap.roadX(26)+20,24],[kMap.roadX(30)-12,29]])if(Math.hypot(q[0]-kTx,q[1]-kTz)<80)kPuff(q[0]+(R()-.5),.4,q[1]+(R()-.5),0,.5+R()*.3,0,5+R()*3,.25,1.5,.5,.55+R()*.2,0)}
  kSmokeStep(dt,kPpm);
  if(kAim.visible&&(!kDrag||!kDrag.hold))kAim.visible=false;kBadges(S);kCardT-=dt;if(kCardT<=0){kCardT=.25;kCard()}
  kMarkT+=dt;if(kMark.visible){const s=1+kMarkT*.6;kMark.scale.set(s,1,s);kMark.material.opacity=Math.max(0,.9-kMarkT*.6);if(kMarkT>1.5)kMark.visible=false}
  if(kGoal)kGoal.rotation.y=Math.sin(performance.now()*.002)*.2;kFx.step(dt);if(man!==hadMan||(man>=0&&S.ss[man]>=ST.S_PIN)){if(man>=0&&S.ss[man]>=ST.S_PIN)S.man=-1;kUi()}
  kAvStep(kRdt,S);
  // onde a companhia está (o lugar do mapa mais perto do capitão)
  let lug='';if(S.cap>=0){let bd=45*45;kMap.lugares.forEach(function(q){const dx=q[1]-S.sx[S.cap],dz=q[2]-S.sz[S.cap],d2=dx*dx+dz*dz;if(d2<bd){bd=d2;lug=q[0]+' · '}});if(!lug&&kMap.real&&kNext)lug='A caminho de '+kNext+' · '}
  const nw=kWag?kWag.filter(function(w){return w.alive}).length:0,cg=S.goal&&S.cap>=0?Math.hypot(S.sx[S.cap]-S.goal[0],S.sz[S.cap]-S.goal[1])<S.goal[2]:false;
  kHudSet('kh-place',S.won?'Vitória: Hougoumont'+(kWag?' · '+nw+' de '+kWag.length+' carroças':''):S.over?'A companhia caiu':kCap2?'Hougoumont · '+(kCap2.fim?trL('o bosque está quieto','the wood is quiet'):kCap2.onda?trL('onda ','wave ')+Math.min(kCap2.onda,kOndas().length)+'/'+kOndas().length:kCap2.fase<2?trL('a retaguarda','the rearguard'):kCap2.fase===2?trL('preparem a defesa','prepare the defence'):trL('lá vêm eles','here they come')):cg&&!S.wagOk?'Hougoumont: esperando as carroças':(lug&&lug.indexOf('A caminho')<0?lug.replace(' · ',''):kMap.real&&kNext?kNext+' · '+kDistTxt(kFalta):lug.replace(' · ','')));kHudSet('kh-men',S.alive+'/'+S.nS);kHudSet('kh-wound',S.down,'kh-c-wound');kHudSet('kh-ammo',S.ammo);kHudSet('kh-food',S.food,'kh-c-food');kHudSet('kh-z',kVisZ);kHudSet('kh-fps',kFps+' qps');kHudSet('kh-wag',kWag?nw+'/'+kWag.length:'','kh-c-wag');if(kWag)document.getElementById('kh-c-wag').classList.toggle('bad',nw<kWag.length);
  hud.textContent=(S.won?'Vitória: a companhia chegou a Hougoumont. ':S.over?'A companhia caiu. ':'')+lug+'Homens '+S.alive+'/'+S.nS+(S.down?' · Feridos '+S.down:'')+' · Cartuchos '+S.ammo+(S.food?' · Rações '+S.food:'')+' · Infectados '+S.zAlive+' · '+kFps+' qps'}
// ---------- v72: o minimapa, no canto de cima à direita. O chão é o da própria pintura do mapa (a mesma textura do terreno,
// reduzida), escurecido onde a companhia ainda não viu; por cima, as casas, o caminho até o próximo lugar (pontilhado dourado),
// a companhia (pontos claros, o capitão em ouro), as carroças, os aliados (azul), os civis e os infectados à vista (vermelho), e
// o retângulo do que a câmera mostra. Gira com a câmera: o alto do minimapa é para onde a câmera olha. Um toque leva a câmera lá
let kMiniT=0,kMiniBg=null,kMiniBgOf=null,kMiniFog=null,kMiniR=75;
function kMiniBgMake(){const N=kMap.N||2048,D=kMap.D,M=256,c=document.createElement('canvas');c.width=c.height=M;const g=c.getContext('2d'),im=g.createImageData(M,M),st=N/M;
  if(D)for(let j=0;j<M;j++){const r=Math.floor((j+.5)*st);for(let i=0;i<M;i++){const o=(r*N+Math.floor((i+.5)*st))*4,q=(j*M+i)*4;im.data[q]=D[o]*.82;im.data[q+1]=D[o+1]*.82;im.data[q+2]=D[o+2]*.82;im.data[q+3]=255}}
  g.putImageData(im,0,0);kMiniBg=c;kMiniBgOf=kMap}
function kMiniFogMake(){const F=kFog;if(!F)return null;const N=F.N;if(!kMiniFog||kMiniFog.width!==N){kMiniFog=document.createElement('canvas');kMiniFog.width=kMiniFog.height=N}
  const g=kMiniFog.getContext('2d'),im=g.createImageData(N,N),D=F.D,X=F.exp;for(let k=0;k<N*N;k++){const v=D[k*4]/255,e=X[k]||D[k*4+1]>8;im.data[k*4]=9;im.data[k*4+1]=8;im.data[k*4+2]=6;im.data[k*4+3]=Math.round(255*(e?.42*(1-v):.9))}
  g.putImageData(im,0,0);return kMiniFog}
function kMiniStep(dt,S){const el=document.getElementById('kmini');if(!el)return;const on=document.body.classList.contains('kfull')&&!!kMap;if(el.hidden===on)el.hidden=!on;if(!on)return;
  kMiniT-=dt;if(kMiniT>0)return;kMiniT=.2;if(!kMap.D&&!kMiniBg)return;if(kMiniBgOf!==kMap)kMiniBgMake();
  const cv=document.getElementById('kmini-c'),W=cv.width,H=cv.height,g=cv.getContext('2d'),sc=W/(2*kMiniR),sa=Math.sin(kAz),ca=Math.cos(kAz),cx=kTx,cz=kTz,E=kMap.text,ST=CampSim.ST;
  // do mundo (x, z) para o minimapa: direita da câmera = (cos, -sen); frente = (-sen, -cos)
  const a=sc*ca,b=sc*sa,c=-sc*sa,d=sc*ca,e=W/2-(a*cx+c*cz),f=H/2-(b*cx+d*cz),P=function(x,z){return [a*x+c*z+e,b*x+d*z+f]};
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#14110c';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=true;
  g.setTransform(a,b,c,d,e,f);g.drawImage(kMiniBg,-E,-E,2*E,2*E);
  // as casas
  g.fillStyle='#3a2c22';g.strokeStyle='#8f7650';g.lineWidth=.6/sc;for(let k=0;k<S.H.length;k++){const h=S.H[k];if(Math.abs(h.x-cx)>kMiniR*1.5||Math.abs(h.z-cz)>kMiniR*1.5)continue;
    g.beginPath();[[1,1],[1,-1],[-1,-1],[-1,1]].forEach(function(q,j){const lx=q[0]*h.hx,lz=q[1]*h.hz,x=h.x+lx*h.c+lz*h.s,z=h.z-lx*h.s+lz*h.c;if(j)g.lineTo(x,z);else g.moveTo(x,z)});g.closePath();g.fill();g.stroke()}
  // a névoa: escuro onde nunca viu, meio escuro onde já viu e agora não vê
  const fog=kMiniFogMake();if(fog){g.imageSmoothingEnabled=true;g.drawImage(fog,-E,-E,2*E,2*E)}
  g.setTransform(1,0,0,1,0,0);
  // o caminho até o próximo lugar
  if(kMap.real&&kWP){g.strokeStyle='#e9c463';g.lineWidth=1.5;g.setLineDash([3,3]);g.beginPath();let first=true;for(let s2=kProg;s2<=Math.min(kWP.total,kProg+kMiniR*2.2);s2+=6){const q=kWP.rotaEm(s2),m=P(q[0]-kOx,q[1]-kOz);if(first){g.moveTo(m[0],m[1]);first=false}else g.lineTo(m[0],m[1])}g.stroke();g.setLineDash([])}
  const dot=function(x,z,col,r){const m=P(x,z);if(m[0]<-3||m[1]<-3||m[0]>W+3||m[1]>H+3)return;g.fillStyle=col;g.fillRect(Math.round(m[0]-r),Math.round(m[1]-r),2*r,2*r)};
  // a gente da estrada, os infectados à vista, as carroças e a companhia
  for(let p=0;p<S.nP;p++){const st=S.ps[p];if(st>=ST.P_DYING||(st===ST.P_HIDE&&!S.pinfo[p]))continue;if(kFogVis(S.px[p],S.pz[p])<.25)continue;const k=S.pk[p];dot(S.px[p],S.pz[p],k===ST.P_ALI||k===ST.P_FRA?'#7fa8ee':k===ST.P_MIL?'#ee9a3a':'#d9d0bb',1)}
  for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;const x=S.zx[i],z=S.zz[i];if(Math.abs(x-cx)>kMiniR*1.5||Math.abs(z-cz)>kMiniR*1.5||kFogVis(x,z)<.3)continue;dot(x,z,'#e0402e',1)}
  if(kWag)kWag.forEach(function(w){if(w.alive)dot(w.x,w.z,'#c79a5a',2)});
  for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING)continue;dot(S.sx[i],S.sz[i],S.ss[i]===ST.S_DOWN?'#e8a090':'#f4ead0',1)}
  if(S.cap>=0)dot(S.sx[S.cap],S.sz[S.cap],'#ffd34d',2);
  // o que a câmera mostra
  if(kVw&&kVw.hw){const w=kVw.hw*sc,h=kVw.hh/Math.sin(K_EL)*sc;g.strokeStyle='rgba(255,233,166,.7)';g.lineWidth=1;g.strokeRect(Math.round(W/2-w)+.5,Math.round(H/2-h)+.5,Math.round(2*w),Math.round(2*h))}
  // o norte (gira junto)
  const nl=document.getElementById('kmini-n');if(nl){const x=W/2+(c*-kMiniR*.86),y=H/2+(d*-kMiniR*.86);nl.style.left=(x/W*100).toFixed(1)+'%';nl.style.top=(y/H*100).toFixed(1)+'%'}}
// toque no minimapa: a câmera vai ao ponto (não chega ao chão como ordem)
function kMiniTap(ev){ev.stopPropagation();ev.preventDefault();const cv=document.getElementById('kmini-c'),r=cv.getBoundingClientRect(),W=cv.width,sc=W/(2*kMiniR),mx=(ev.clientX-r.left)/r.width*W-W/2,my=(ev.clientY-r.top)/r.height*W-W/2,sa=Math.sin(kAz),ca=Math.cos(kAz);
  // inversa de (a b; c d) = rotação: dx = (ca*mx + sa*my)/sc, dz = (-sa*mx + ca*my)/sc
  kTx+=(ca*mx+sa*my)/sc;kTz+=(-sa*mx+ca*my)/sc}
// ---------- ícones (traço de gravura) e os rótulos dos botões
const K_SV=function(d,f){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'},K_DOT=function(P){return P.map(function(q){return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="1.5" fill="currentColor" stroke="none"/>'}).join('')};
const K_IC={linha:K_DOT([[4,9],[8,9],[12,9],[16,9],[20,9],[4,15],[8,15],[12,15],[16,15],[20,15]]),coluna:K_DOT([[9,4],[15,4],[9,9],[15,9],[9,14],[15,14],[9,19],[15,19]]),quadrado:K_DOT([[5,5],[10,5],[14,5],[19,5],[5,10],[19,10],[5,14],[19,14],[5,19],[10,19],[14,19],[19,19]]),
  cia:K_DOT([[5,7],[9,7],[13,7],[17,7],[5,12],[9,12],[13,12],[17,12]])+'<path d="M11 17v4M9 21h4M11 17l5 1.5-5 1.5" />',
  fogo:'<path d="M3 20L15 8M5 20l-2-2M14 9l2-2"/><path d="M18 7l3-3M19 10l3 .5M16 5l.5-3"/>',correr:'<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>',ve:'<path d="M9 5L5 9l4 4M5 9h8a6 6 0 016 6v4"/>',vd:'<path d="M15 5l4 4-4 4M19 9h-8a6 6 0 00-6 6v4"/>',
  reunir:'<path d="M4 4l5 5M9 5v4H5M20 4l-5 5M15 5v4h4M4 20l5-5M9 19v-4H5M20 20l-5-5M15 19v-4h4"/>',lento:'<path d="M7 4h10M7 20h10M8 4c0 5 8 6 8 16M16 4c0 5-8 6-8 16"/>',pausa:'<path d="M9 5v14M15 5v14" stroke-width="2.6"/>',
  ce:'<path d="M5 12a7 7 0 102.5-5.4M7 3v4h4"/>',cd:'<path d="M19 12a7 7 0 11-2.5-5.4M17 3v4h-4"/>',cap:'<path d="M2.5 15c3-8 16-8 19 0-3 2.2-16 2.2-19 0z"/><circle cx="12" cy="11.5" r="1.3" fill="currentColor"/>',novo:'<path d="M5 12a7 7 0 107-7H8M10 2L7 5l3 3"/>',menu:'<path d="M5 7h14M5 12h14M5 17h14"/>',
  k1:'<path d="M2.5 15c3-8 16-8 19 0-3 2.2-16 2.2-19 0z"/><circle cx="12" cy="11.5" r="1.3" fill="currentColor"/>',k3:'<path d="M6 21L15 7"/><path d="M13 4c3-.5 6 2 6.5 6l-4 .5-3.5-3z" fill="currentColor"/>',k5:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8" stroke-width="2.4"/>',
  k4:'<path d="M6 10v6.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V10"/><ellipse cx="12" cy="10" rx="6" ry="2.4"/><path d="M8 3l3 5M16 3l-3 5"/>',k2:'<path d="M6 7l6 4 6-4M6 12l6 4 6-4M6 17l6 4 6-4"/>',k6:'<path d="M6 21V4M6 5c4-2 6 2 12 0v8c-6 2-8-2-12 0"/>',
  ver:'<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.4"/>',fila:'<path d="M3 12h10M9 8l4 4-4 4"/><path d="M18 5v14" stroke-width="2.4"/>',barricada:'<path d="M3 19h18M4 19L8 7M9 19l4-12M14 19l4-12M3 13h18"/>',trincheira:'<path d="M2 9h5l2 9h6l2-9h5"/><path d="M10 14l1-3M14 14l-1-3"/>',
  cheia:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',parar:'<path d="M7 7h10v10H7z" fill="currentColor"/>',f1:K_DOT([[5,12],[9.5,12],[14.5,12],[19,12]]),f2:K_DOT([[5,9],[9.5,9],[14.5,9],[19,9],[5,15],[9.5,15],[14.5,15],[19,15]]),f3:K_DOT([[5,6],[9.5,6],[14.5,6],[19,6],[5,12],[9.5,12],[14.5,12],[19,12],[5,18],[9.5,18],[14.5,18],[19,18]]),ordens:'<path d="M5 7h14M5 12h14M5 17h14"/>',
  men:'<path d="M8 17V8.6c0-1 1.8-1.8 4-1.8s4 .8 4 1.8V17z"/><path d="M6.5 17h11.5l2 2H6.5z" fill="currentColor"/><path d="M12 6.6V3"/>',wound:'<path d="M12 5v14M5 12h14" stroke-width="3.2"/>',ammo:'<path d="M6 18l8-8a2.3 2.3 0 013.2 3.2l-8 8z"/><circle cx="18.2" cy="5.8" r="2" fill="currentColor"/>',
  food:'<path d="M3.5 15c0-4.2 3.8-6.5 8.5-6.5s8.500 2.3 8.500 6.500v2h-17z"/><path d="M9 9.500l1 3M13 9l1 3"/>',z:'<path d="M6 11a6 6 0 1112 0v3.200l-2 1v2.800H8v-2.800l-2-1z"/><circle cx="9.600" cy="11.500" r="1.300" fill="currentColor"/><circle cx="14.400" cy="11.500" r="1.300" fill="currentColor"/><path d="M11 18v-1.500M13 18v-1.500"/>'};
const K_ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
function kLabel(b,t){const l=b.querySelector('.lb');if(l)l.textContent=t;else b.textContent=t}
// v110: o leque da formação (abre por cima da fila das ordens). No passo do tutorial da formação fica aberto até o passo acabar
function kLeq(on,forca){if(!on&&!forca&&document.body.dataset.tut==='forma')return;document.body.classList.toggle('kleq',!!on);const b=document.getElementById('k-form');if(b)b.setAttribute('aria-expanded',on?'true':'false')}
// v62: os ícones são desenhos de pixel (uma folha só; --i é o lugar do desenho nela)
const K_PI={"marcha":23,"salvar":30,"linha":0,"coluna":1,"quadrado":2,"f1":3,"f2":4,"f3":5,"fogo":6,"correr":7,"parar":8,"reunir":9,"vd":10,"ve":11,"cia":12,"lento":13,"pausa":14,"ce":15,"cd":16,"cap":17,"k1":18,"novo":19,"menu":20,"ordens":21,"ver":22,"fila":23,"barricada":24,"estacas":24,"tabuas":38,"filc":4,"velc":13,"trincheira":25,"k3":26,"k5":27,"k4":28,"k2":29,"k6":30,"cheia":31,"sair":32,"mais":33,"placa":34,"p1":35,"p2":36,"p3":37,"ocupar":38,"comboio":39,"marcha":39,"salvar":40},K_PC={"men":0,"wound":1,"ammo":2,"food":3,"z":4,"wagon":5,"sign":6};
function kDeco(b,key){const t=b.textContent;b.setAttribute('aria-label',b.getAttribute('aria-label')||t);b.innerHTML=(K_PI[key]!==undefined?'<i class="pi" style="--i:'+K_PI[key]+'"></i>':'')+'<span class="lb">'+t+'</span>'}
// ---------- botões
K_PI.form=0;
(function(){const o=document.getElementById('kord'),b=document.createElement('button');b.id='k-form';b.dataset.o='form';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Formação: linha, coluna, quadrado, marcha e fileiras');b.textContent='Formação';o.insertBefore(b,document.getElementById('k-fogo'));
  b.addEventListener('click',function(){kLeq(!document.body.classList.contains('kleq'),true)});
  document.getElementById('kform').addEventListener('click',function(e){const q=e.target.closest('button');if(q&&q.dataset.f!=='salvar')kLeq(false)});
  document.addEventListener('pointerdown',function(e){if(document.body.classList.contains('kleq')&&!(e.target&&e.target.closest&&e.target.closest('#bar-campanha')))kLeq(false)},true)})();
(function(){document.querySelectorAll('#kform button').forEach(function(b){kDeco(b,b.dataset.f)});document.querySelectorAll('#kord button,#ktempo button,#kman button').forEach(function(b){kDeco(b,b.dataset.o)});document.querySelectorAll('#kfil button').forEach(function(b){kDeco(b,'f'+b.dataset.n)});document.querySelectorAll('#kpel button').forEach(function(b){kDeco(b,'p'+b.dataset.p)});document.querySelectorAll('#kesp button').forEach(function(b){kDeco(b,'k'+b.dataset.k)});
  kDeco(document.querySelector('#ksel button[data-s="-1"]'),'cia');kDeco(document.getElementById('k-full'),'cheia');kDeco(document.getElementById('k-pz'),'pausa');kDeco(document.getElementById('k-menu'),'ordens');
  ['men','wound','ammo','food','z','wag'].forEach(function(k){document.getElementById('kh-c-'+k).insertAdjacentHTML('afterbegin','<i class="pc" style="--i:'+K_PC[k==='wag'?'wagon':k]+'"></i>')})})();
(function(){const fs=document.getElementById('kfs'),bf=document.getElementById('k-full'),bm=document.getElementById('k-menu'),bar=document.getElementById('bar-campanha');
  ['pointerdown','pointerup','pointermove'].forEach(function(n){fs.addEventListener(n,function(e){e.stopPropagation()})});
  bf.addEventListener('click',function(){const on=document.body.classList.toggle('kfull');bf.setAttribute('aria-pressed',on);kLabel(bf,on?'Sair':'Tela cheia');const ic=bf.querySelector('.pi');if(ic)ic.style.setProperty('--i',K_PI[on?'sair':'cheia']);bm.hidden=!on;bar.classList.remove('more');document.body.classList.remove('kmais');kLabel(bm,'Mais');resize()});
  bm.addEventListener('click',function(){const m=bar.classList.toggle('more');document.body.classList.toggle('kmais',m);kLabel(bm,m?'Menos':'Mais')});
  const kc=document.getElementById('kcard');kc.appendChild(document.getElementById('kman'));['pointerdown','pointerup','pointermove'].forEach(function(n){kc.addEventListener(n,function(e){e.stopPropagation()})});
  document.getElementById('kc-more').addEventListener('click',function(){kMore=!kMore;kCardT=0});document.getElementById('kc-x').addEventListener('click',function(){if(kS){kS.man=-1;kArm=null;kUi()}})})();
(function(){const sel=document.getElementById('ksel');
  sel.addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;if(b.dataset.w)kSelWag();else if(+b.dataset.s<0)kSelCia();else kSelPel(+b.dataset.s)});
  // v72: a velocidade do jogo; o minimapa (toque: a câmera vai lá)
  document.getElementById('kvel').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;kVel=+b.dataset.v;kUi()});
  {const km=document.getElementById('kmini');['pointerdown','pointerup','pointermove','touchstart'].forEach(function(n){km.addEventListener(n,function(ev){ev.stopPropagation()})});km.addEventListener('click',function(ev){ev.stopPropagation();ev.preventDefault();kRotaAbre()})}
  document.getElementById('kpel').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;kDiv=+b.dataset.p;try{localStorage.setItem('barricada-div',kDiv)}catch(er){}kS.setDiv(kDiv);kWagSel=false;kUi()});
  document.getElementById('kform').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;const f=b.dataset.f,S=kS;
    // v77: com um pelotão escolhido, só ele muda de formação; com a companhia, Marcha refaz a formação salva, Salvar guarda a de
    // agora e linha, coluna ou quadrado valem para todos (e desfazem a de marcha)
    if(S.sel>=0&&S.man<0&&!kWagSel){if(f==='linha'||f==='coluna'||f==='quadrado'){S.setSecForm(S.sel,f);kToast(kPelNome(S.sel)+': '+tr(b.getAttribute('aria-label')||f))}kUi();return}
    if(f==='marcha'){kMarchaLiga(S,true);return}if(f==='salvar'){kMarchaSalva(S);return}
    if(kMarcha.on)kMarchaLiga(S,false,true);S.setForm(f);kUi()});
  document.getElementById('kfil').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;const S=kS;if(S.sel>=0&&S.man<0&&!kWagSel)S.setSecRanks(S.sel,+b.dataset.n);else S.setRanks(+b.dataset.n);kUi()});
  document.getElementById('kord').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;const o=b.dataset.o;
    if(o==='fogo')kS.fire=!kS.fire;else if(o==='correr')kS.run=!kS.run;else if(o==='ve')kS.turn(Math.PI/4);else if(o==='vd')kS.turn(-Math.PI/4);else if(o==='reunir'){kS.sel=-1;kS.rejoin();kArm=null;kWagSel=false;if(kWagHold!==null){kWagHold=null;kToast('O comboio volta a seguir a companhia')}}else if(o==='parar'){if(kWagSel&&kWag){kWagHold=Math.max.apply(null,kWag.map(kWagS));kToast('Comboio parado')}else kS.halt()}else if(o==='ocupar'){kWagSel=false;kArm=kArm==='ocupar'?null:'ocupar';if(kArm)kToast('Toque numa casa para ocupá-la')}else if(o==='filc'||o==='velc'){const L=[].slice.call(document.querySelectorAll(o==='filc'?'#kfil button':'#kvel button')),k=L.findIndex(function(q){return q.getAttribute('aria-pressed')==='true'});if(L.length)L[(k+1)%L.length].click()}else if(o==='tabuas'){kWagSel=false;kArm=kArm==='tabuas'?null:'tabuas';if(kArm)kToast('Toque numa casa ocupada: tábuas nas janelas, 1 suprimento cada')}kUi()});
  // especialistas: escolhe o próximo homem de pé dessa classe e leva a câmera até ele
  document.getElementById('kesp').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;const S=kS,K=+b.dataset.k,n=S.nS;for(let q=1;q<=n;q++){const i=((S.man<0?-1:S.man)+q+n)%n;if(S.kind[i]===K&&S.ss[i]<CampSim.ST.S_DOWN){S.man=i;kTx=S.sx[i];kTz=S.sz[i];break}}kArm=null;kUi()});
  document.getElementById('kman').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS||kS.man<0)return;const o=b.dataset.o,S=kS;
    if(o==='fila'){S.release(S.man);S.man=-1;kArm=null}
    else if(o==='cirurg'){const i=S.man;if(S.trata(i)){kToast(trL(kNomeV(i)+' se deita à espera do cirurgião',kNomeV(i)+' lies down to wait for the surgeon'));S.man=-1;kArm=null}else kToast(trL('Agora não dá: ele está preso na luta','Not now: he is caught in the fight'))}
    else if(o==='darfim'){const i=S.man,t=performance.now();if(!kDfimT||t-kDfimT>3500){kDfimT=t;kToast(trL('Dar fim em '+kNomeV(i)+'? Toque de novo em Dar fim para confirmar','End it for '+kNomeV(i)+'? Tap End it again to confirm'));return}kDfimT=0;S.darFim(i);S.man=-1;kArm=null}
    else if(o==='barricada'||o==='trincheira'||o==='estacas'){kFort=kFort===o?null:o;kArm=null;kSelM=false;if(kFort){S.man=-1;kToast(trL('Segure o dedo no lugar da obra e arraste para a direção','Hold your finger where the work goes and drag towards its facing'))}kPrepUi()}
    else if(o==='tabuas'){kFort=null;kArm=kArm==='tabuas'?null:'tabuas';kTabMan=S.man;if(kArm)kToast(trL('Toque numa casa: o pioneiro vai pregar tábuas nas janelas (1 suprimento cada)','Tap a house: the pioneer will board up its windows (1 supply each)'))}
    else if(o==='ver'){kTx=S.sx[S.man];kTz=S.sz[S.man]}kUi()});
  document.getElementById('ktempo').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;const o=b.dataset.o;
    if(o==='lento')kSlow=!kSlow;else if(o==='pausa')kPause=!kPause;else if(o==='ce')kAzT+=Math.PI/4;else if(o==='cd')kAzT-=Math.PI/4;else if(o==='cap'&&kS.cap>=0){kTx=kS.sx[kS.cap];kTz=kS.sz[kS.cap]}else if(o==='novo'){const n=performance.now();if(kS&&!kS.over&&n-kNovoT>3500){kNovoT=n;kToast('Toque de novo em Recomeçar para começar a marcha do zero');return}kNovoT=0;kStart()}else if(o==='menu'){location.hash='#menu';return}kUi()})})();
// ---------- v82: o painel da preparação de Hougoumont
let kGoT=0;
(function(){const el=kEl('kprep');if(!el)return;kDeco(kEl('kprep-b'),'barricada');kDeco(kEl('kprep-p'),'trincheira');if(kEl('kprep-e'))kDeco(kEl('kprep-e'),'barricada');kDeco(kEl('kprep-go'),'');
  ['pointerdown','pointerup','pointermove'].forEach(function(n){el.addEventListener(n,function(e){e.stopPropagation()})});
  el.addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS||kS.over)return;const o=b.dataset.o;
    if(o==='go'){if(kCap2&&kCap2.fase===2){const n=performance.now();if(n-kGoT>4500){kGoT=n;kToast(trL('A horda vem JÁ e a preparação acaba. Toque de novo para confirmar','The horde comes NOW and the preparation ends. Tap again to confirm'))}else{kGoT=0;kCap2.t=0}}}
    else{kFort=null;kArm=null;kToast(trL('Obra cancelada','Work cancelled'))}
    kPrepUi()})})();
// ---------- v88: como jogar
let kAjudaP=false,kAjudaVista=0;
function kAjuda(on){const el=kEl('kajuda');if(!el)return;if(on){if(kDlgPause&&el.hidden)return;if(el.hidden){kAjudaP=kPause;kPause=true;kDlgPause=true}el.hidden=false}else{if(!el.hidden){kPause=kAjudaP;kDlgPause=false}el.hidden=true;try{localStorage.setItem('barricada-ajuda','1')}catch(e){}}kUi();kComoVe(on)}
function kAjudaAuto(){if(kAjudaVista||!kReady||kDlgPause||kLoadOn||!kS||kS.over||tab!=='campanha')return;kAjudaVista=1;if(navigator.webdriver)return;let v=null;try{v=localStorage.getItem('barricada-ajuda')}catch(e){}if(!v)kAjuda(true)}
(function(){const b=kEl('k-ajuda'),el=kEl('kajuda');if(!b||!el)return;kDeco(b,'placa');b.addEventListener('click',function(e){e.stopPropagation();kAjuda(el.hidden)});el.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('#kajuda-ok'))kAjuda(false)});['pointerdown','pointerup','pointermove','wheel','touchstart','touchmove'].forEach(function(n){el.addEventListener(n,function(e){e.stopPropagation()})})})();
// ---------- v83: escolher por quadro: o botão e o cartão do grupo
(function(){const b=kEl('ksino-b');if(!b)return;kDeco(b,'reunir');b.addEventListener('click',function(ev){ev.stopPropagation();kSinoToca()})})();
(function(){const bt=kEl('k-esc'),el=kEl('kgrp');if(!bt||!el)return;kDeco(bt,'quadrado');kDeco(el.querySelector('button'),'fila');
  [bt,el].forEach(function(q){['pointerdown','pointerup','pointermove'].forEach(function(n){q.addEventListener(n,function(e){e.stopPropagation()})})});
  bt.addEventListener('click',function(){if(!kS||kS.over)return;kSelM=!kSelM;if(kSelM){kFort=null;kArm=null;kToast(trL('Escolher: arraste o dedo em volta dos homens','Select: drag your finger around the men'))}kGrpUi();kPrepUi()});
  el.addEventListener('click',function(e){const b=e.target.closest('button');if(b)kGrpFila()})})();
