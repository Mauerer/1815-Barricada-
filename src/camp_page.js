// ================= ABA CAMPANHA (protótipo): a companhia num mapa grande, em tempo real =================
// Para caber no celular, as figuras não são desenhadas em 3D uma a uma. Ao abrir a aba, cada tipo (as sete classes da companhia
// e sete infectados) é posto em cada pose e fotografado de oito lados para uma folha de figuras (4096 x 2048); no jogo, cada
// homem, infectado ou corpo é um retângulo virado para a câmera com a figura certa. Todos os vivos saem numa chamada de desenho
// só, todos os corpos noutra; por isso os corpos podem ficar no chão para sempre. O chão é uma textura pintada (Cenario.pinta).
const kScene=new THREE.Scene();kScene.background=new THREE.Color(0x9aa1a3);kScene.fog=new THREE.Fog(0x9aa1a3,80,240);
const kSun=lights(kScene,new THREE.Vector3(0,0,0),40);kSun.castShadow=false;
const camK=new THREE.OrthographicCamera(-1,1,1,-1,1,1500),K_EL=.7,K_COLS=41,K_NSET=17,K_HALF=1.3,K_CY=.8,K_ZT=[null,'frances','prussiano','lavrador','camponesa','dama','ferreiro'],K_ZD=[0,1,2,5,7,9,10],K_NSEC=8,
  K_KIND=[null,'capitao','sargento','pioneiro','tambor','cirurgiao','porta'],K_BIG=.65;let K_CW=CFG.figs;
const K_VS='attribute vec3 aPos;attribute vec3 aCell;uniform vec3 uToCam;uniform float uCy;uniform float uBias;uniform float uCols;uniform vec2 uRes;uniform float uCell;varying vec2 vUv;varying float vTint;varying float vFog;'+
  'void main(){vec4 mv=viewMatrix*vec4(aPos.x,uCy,aPos.z,1.0);vec4 c=projectionMatrix*mv;vec2 px=floor(c.xy/c.w*uRes*0.5+0.5)+vec2(0.0,floor(uCell+0.5)*aPos.y);gl_Position=vec4((px+position.xy*uCell*0.5)/(uRes*0.5),0.0,1.0);'+
  'vec4 ac=projectionMatrix*(viewMatrix*vec4(aPos.x+uToCam.x*uBias,0.0,aPos.z+uToCam.z*uBias,1.0));gl_Position.z=ac.z/ac.w;'+
  'vUv=(aCell.xy+uv)/uCols;vTint=aCell.z;vFog=-mv.z;}';
const K_FS='uniform sampler2D uMap;uniform vec3 uFogColor;uniform float uFogNear;uniform float uFogFar;varying vec2 vUv;varying float vTint;varying float vFog;'+
  'void main(){vec4 t=texture2D(uMap,vUv);if(t.a<0.4)discard;t.rgb/=t.a;float f=clamp((vFog-uFogNear)/(uFogFar-uFogNear),0.0,1.0);gl_FragColor=vec4(mix(t.rgb*vTint,uFogColor,f),1.0);}';
let kS=null,kMap=null,kReady=false,kAz=0,kAzT=0,kHalf=15,kHalfT=15,kTx=0,kTz=0,kSlow=false,kPause=false,kRT=null,kLive=null,kDead=null,kSh=null,kRing=null,kHurt=null,kFx=null,kMark=null,kGoal=null,kDeadN=0,kDeadAz=99,kDrag=null,kBakeQ=null,kWorld=null,kWorks=null,kFps=0,kFpsT=0,kFpsN=0,kMarkT=9,kArm=null,kGroundU=null,kCrows=null,kCrowSh=null,kSmokeT=0,kBlood=null,kBloodN=0,kAim=null,kBad=[],kThT=40,kCrT=6,kFear=0,kPoseErr=[],kRes=CFG.res,kRoofs=[],kDoors=[],kToastT=0;
const kBScene=new THREE.Scene(),kBCam=new THREE.OrthographicCamera(-K_HALF,K_HALF,K_HALF,-K_HALF,.1,40);
(function(){const s=lights(kBScene,new THREE.Vector3(0,1,0),4);s.castShadow=false;kBCam.position.set(0,K_CY+12*Math.sin(K_EL),12*Math.cos(K_EL));kBCam.lookAt(0,K_CY,0)})();
window.campZoom=function(v){if(v===undefined)return kHalfT;kHalfT=Math.max(2.4,Math.min(55,v))};
// ---------- as figuras (v55). Antes havia duas folhas fixas com poucos quadros de cada animação, vistos de oito lados.
// Agora há um ATLAS preenchido por encomenda: cada combinação (tipo, quadro, lado) é fotografada do modelo de verdade na
// primeira vez que alguém precisa dela e fica guardada; as que ninguém usa há algum tempo cedem o lugar. Assim cabem as
// animações inteiras (a recarga tem 32 quadros em vez de 8) e 24 lados (15° de passo) em vez de 8, sem gastar mais memória.
// As tabelas dizem, para cada tipo, as animações e quantos quadros têm: F = fuzileiro, E = as outras classes, Z = infectados
const K_ND=24,K_FMAX=128,K_ZND=12;
function kTab(L){const T={n:0};L.forEach(function(q){T[q[0]]=[T.n,q[1]];T.n+=q[1]});return T}
const K_TF=kTab([['walk',16],['stand',1],['aim',4],['fire',4],['load',32],['melee',10],['guard',1],['grab',6],['kick',6],['drag',8],['rise',8],['down',3],['fall',10],['corpse',1]]),
  K_TE=kTab([['walk',16],['stand',1],['melee',8],['guard',1],['grab',4],['rise',8],['down',2],['fall',10],['corpse',1]]),
  K_TB=kTab([['walk',16],['stand',12],['melee',8],['guard',1],['grab',4]]),K_TZ=kTab([['walk',12],['idle',6],['claw',8],['swipe',6],['hit',4],['eat',8],['fall',10],['corpse',1],['fall2',8],['corpse2',1]]),K_ALT={aim:'guard',fire:'guard',load:'stand',kick:'melee',drag:'walk'},K_DEATH={rise:1,down:1,fall:1,corpse:1,fall2:1,corpse2:1};
function kBan(set){return set===6||set>=14}
function kTop(set){return set===6?15:16}   // a célula de cima (a bandeira) do tipo 6 é o tipo 15; a do 14 é o 16
function kTabOf(set){return set===0?K_TF:kBan(set)?K_TB:set<7?K_TE:K_TZ}
function kStrike(u,name,t){const W=cqWeapon(u),SC=cqScene(name,W.wk||W.cls);if(!SC)throw new Error('sem cena '+name);const cls=cqKey(SC,W),tt=Math.min(SC.T,t);runCQ(u,SC.sold[cls],tt,0,{SC:SC,cls:cls,t:tt})}
// quem arrasta um companheiro: de joelhos dobrados, tronco para a frente, as duas mãos embaixo, à frente (o ferido está diante dele)
function kDragPose(u,ph){poseMarch(u,ph*MARCH_T,false);const b=gaitBody(ph,false);b.tx=(b.tx||0)+.85;b.ry=(b.ry||0)-.2;b.lkx=(b.lkx||0)+.75;b.rkx=(b.rkx||0)+.55;b.lhx=(b.lhx||0)-.75;b.rhx=(b.rhx||0)-.35;b.hx=-.5;b.hy=0;b.hz=0;setBody(u,b);
  if(u.shako)u.shako.matrix.identity();fBegin(u);H1.set(-.17,-.38,.4);ikN(u.RA,H1,-1,null,0);H2.set(.17,-.38,.4);ikN(u.LA,H2,1,null,0)}
// as poses de cada tipo: fn[quadro] = [pose, pose de reserva]. As quedas usam um segundo boneco (mexem nas armas e nas roupas)
function kPoses(set){const T2=2*Math.PI,T=kTabOf(set),FN=[],add=function(nm,fn,fb){const q=T[nm];if(!q)return;for(let k=0;k<q[1];k++)(function(k){FN[q[0]+k]=[function(u){fn(u,k,q[1])},fb]})(k)};let T1=0,Tm=0;
  const mortes=function(){add('rise',function(u,k){if(!Tm)Tm=soldDeathDemo(u,'morte2',0);soldDeathDemo(u,'morte2',Tm*(.8-k*.075))});add('down',function(u,k){if(!Tm)Tm=soldDeathDemo(u,'morte2',0);soldDeathDemo(u,'morte2',k?Tm*(1-.035*k):Tm+.03)});
    add('fall',function(u,k){if(!T1)T1=soldDeathDemo(u,'morte1',0);soldDeathDemo(u,'morte1',T1*(k+1)/11)});add('corpse',function(u){if(!T1)T1=soldDeathDemo(u,'morte1',0);soldDeathDemo(u,'morte1',T1+.03)})};
  if(set===0){const st=function(u){poseStand(u,0)},by=function(u){poseBayonet(u,.95)};add('walk',function(u,k,n){poseMarch(u,k/n*MARCH_T,false)});add('stand',st);
    add('aim',function(u,k){if(k<3)poseRaise(u,[.25,.5,.8][k]);else poseAim(u,0,9)},function(u){poseAim(u,0,9)});add('fire',function(u,k){poseAim(u,0,[.02,.07,.14,.24][k])});add('load',function(u,k,n){poseReload(u,RT*(k+.5)/n)},st);
    add('melee',function(u,k){poseBayonet(u,.3+k*.17)});add('guard',function(u){kStrike(u,'bloqueio',.5)},function(u){poseBayonet(u,.5)});add('grab',function(u,k){runTL(u,HURT_S.dano1[0],HURT_S.dano1[1]*(.12+k*.15))});
    add('kick',function(u,k){kStrike(u,'chute1',GP_H*(.35+k*.13))},by);add('drag',function(u,k,n){kDragPose(u,k/n)},st);mortes();return {mk:function(p){return unit(false,p,GH,{})},fn:FN}}
  if(set<7||set===14){const K=K_KIND[set],cap=set===1,ban=kBan(set),st=cap?function(u){poseOfficer(u,0)}:ban?function(u){poseEnsign(u,0)}:function(u){poseFig(u,0,'idle')};
    add('walk',function(u,k,n){const t=k/n*MARCH_T;if(cap)poseMarchOff(u,t,false);else if(ban)poseMarchEn(u,t,false);else poseFig(u,t,'march')});add('stand',st);
    add('melee',function(u,k){kStrike(u,'golpe1',GP_H*(.25+k*.14))},st);add('guard',function(u){kStrike(u,'bloqueio',.5)},st);add('grab',function(u,k){kStrike(u,'agarrao1',.5+k*.35)},st);if(!ban)mortes();
    return {mk:function(p){return unit(false,p,GH,cap?{kind:'capitao',officer:true}:ban?{kind:'porta',flag:set===14?'rei':'regimental'}:{kind:K})},fn:FN}}
  const zi=set-7,kd=K_ZD[zi],k2=K_ZD[(zi+3)%7],KN={ry:.5,rz:0,tx:1.05,hx:-.55,hz:0,lsx:-1.3,lsz:0,lex:-.5,rsx:-1.3,rsz:0,rex:-.5,lhx:-.25,lkx:1.75,rhx:-.4,rkx:1.8,rrz:0},R=function(u){zArmReset(u)},
    EA=[{tx:1.05,hx:-.55,lex:-.5,rex:-.5},{tx:1.2,hx:-.3,lex:-.9,rex:-.2},{tx:1.05,hx:-.55,lex:-.5,rex:-.5},{tx:.95,hx:-.75,lex:-.2,rex:-.9}];
  add('walk',function(u,k,n){R(u);zWalk(u,k/n*T2)});add('idle',function(u,k){R(u);zIdle(u,k*.5)});add('claw',function(u,k){R(u);zClaw(u,k*.075)});add('swipe',function(u,k){R(u);zSwipe(u,.06+k*.07)},function(u){R(u);zClaw(u,.3)});
  add('hit',function(u,k){R(u);zdPoseZ(u,ZHIT[1],.08+k*.11)});add('eat',function(u,k){R(u);const a=EA[k>>1],b=EA[((k>>1)+1)%4],t=(k&1)*.5,o={};for(const q in a)o[q]=a[q]+(b[q]-a[q])*t;setZ(u,ZP(Object.assign({},KN,o)))});
  add('fall2',function(u,k){R(u);zDeath(u,k2,ZDEATH[k2].T*(.12+k*.1))});add('corpse2',function(u){zDeath(u,k2,ZDEATH[k2].T+1.5)});add('fall',function(u,k){R(u);zDeath(u,kd,ZDEATH[kd].T*(.1+k*.085))});add('corpse',function(u){zDeath(u,kd,ZDEATH[kd].T+1.5)});
  return {mk:function(p){const u=unit(true,p,GH,K_ZT[zi]?{zvar:K_ZT[zi],zcor:zi%3}:{zShako:true});u.ph=0;return u},fn:FN}}
// ---- o atlas: kSlotOf[chave] = lugar (ou -1); chave = (tipo, quadro, lado)
let kCols=51,kCap=0,kSlotOf=null,kKeyOf=null,kUse=null,kOk=null,kPin=null,kWantS=null,kWant=[],kPend=[],kFrame=1,kClock=0,kMipT=0,kUnits=[],kDef=null,kDeadMiss=false,kBakeMs=2,kBakes=0;
function kKey(set,fr,d){return (set*K_FMAX+fr)*K_ND+d}
function kUnit(set,dead){if(set>=15)set=set===15?6:14;const id=set*2+(dead?1:0);let U=kUnits[id];if(!U){const P=kPoses(set),piv=grp(kBScene);U=kUnits[id]={P:P,piv:piv,u:P.mk(piv)};piv.visible=false}return U}
function kNeed(key,pin){if(kWantS[key]===kFrame)return;kWantS[key]=kFrame;kWant.push(pin?-key-1:key)}
// o lugar de uma célula; se ainda não existe, encomenda-a e devolve a mais parecida que houver (outro lado do mesmo quadro,
// um quadro anterior da mesma animação, ou a figura parada)
function kSlot(set,fr,d,a0,pin){const key=kKey(set,fr,d);let sl=kSlotOf[key];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}
  if(sl<0)kNeed(key,pin);kMiss=true;const base=(set*K_FMAX+fr)*K_ND;
  for(let e=1;e<=5;e++){sl=kSlotOf[base+(d+e)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}sl=kSlotOf[base+(d-e+K_ND)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}}
  for(let f=fr-1;f>=a0&&f>fr-6;f--){const b2=(set*K_FMAX+f)*K_ND;for(let e=0;e<=2;e++){sl=kSlotOf[b2+(d+e)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}sl=kSlotOf[b2+(d-e+K_ND)%K_ND];if(sl>=0&&kOk[sl]){kUse[sl]=kFrame;return sl}}}
  return kDef[set*8+((Math.round(d/3)%8)+8)%8]}
let kMiss=false,kPixW=2,kPixH=2,kPix1=false,kPpm=30;
function kFree(){for(let c=0;c<kCap;c++){kClock=(kClock+1)%kCap;const p=kClock;if(kPin[p])continue;if(kKeyOf[p]<0)return p;if(kUse[p]<kFrame-50){kSlotOf[kKeyOf[p]]=-1;kKeyOf[p]=-1;return p}}return -1}
function kBakeCell(key,sl,pin,semPose){const d=key%K_ND,q=(key-d)/K_ND,fr=q%K_FMAX,set=(q-fr)/K_FMAX,T=kTabOf(set);let dead=false;for(const nm in K_DEATH){const a=T[nm];if(a&&fr>=a[0]&&fr<a[0]+a[1])dead=true}
  const U=kUnit(set,dead),u=U.u,F=U.P.fn[fr]||U.P.fn[(T.stand||T.idle)[0]],up=set>=15?2*K_HALF:0;
  if(!semPose)try{F[0](u)}catch(e){if(kPoseErr.length<40)kPoseErr.push(set+'/'+fr+': '+e.message);try{(F[1]||function(){})(u)}catch(e2){}}
  if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);U.piv.rotation.y=d*2*Math.PI/K_ND;
  kBCam.left=-K_HALF;kBCam.right=K_HALF;kBCam.top=K_HALF+up;kBCam.bottom=-K_HALF+up;kBCam.updateProjectionMatrix();kBCam.position.set(0,K_CY+12*Math.sin(K_EL),12*Math.cos(K_EL));kBCam.lookAt(0,K_CY,0);
  const rt=kRT[0],x=(sl%kCols)*K_CW,y=Math.floor(sl/kCols)*K_CW;rt.viewport.set(x,y,K_CW,K_CW);rt.scissor.set(x,y,K_CW,K_CW);rt.scissorTest=true;U.piv.visible=true;renderer.setRenderTarget(rt);renderer.render(kBScene,kBCam);U.piv.visible=false;
  kKeyOf[sl]=key;kSlotOf[key]=sl;kOk[sl]=kPix1?1:0;kUse[sl]=kFrame;if(pin)kPin[sl]=1;kPend.push(sl);kBakes++}
// fotografa o que foi encomendado neste quadro, até gastar o tempo dado; de tempos a tempos refaz os níveis reduzidos do
// atlas (só então as células novas passam a valer, para não aparecer lixo quando a figura está pequena na tela)
function kBakeSome(ms,max){if(kWant.length){const t0=performance.now(),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);let n=0;
    for(let w=0;w<kWant.length&&n<max&&(n<2||performance.now()-t0<ms);w++){let key=kWant[w],pin=false;if(key<0){key=-key-1;pin=true}if(kSlotOf[key]>=0)continue;const sl=kFree();if(sl<0)break;kBakeCell(key,sl,pin);n++}
    renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);if(n)kBakeMs+=((performance.now()-t0)/n-kBakeMs)*.1}
  kWant.length=0;if(kPend.length&&performance.now()-kMipT>200)kMip()}
function kMip(){try{const gl=renderer.getContext(),tx=renderer.properties.get(kRT[0].texture).__webglTexture;if(tx){renderer.state.bindTexture(gl.TEXTURE_2D,tx);gl.generateMipmap(gl.TEXTURE_2D)}}catch(e){}
  for(let i=0;i<kPend.length;i++)kOk[kPend[i]]=1;kPend.length=0;kMipT=performance.now();if(kDeadMiss){kDeadN=0;kDeadMiss=false}}
function kBakeStart(){if(kRT)kRT.forEach(function(r){r.dispose()});K_CW=CFG.figs;const big=(navigator.deviceMemory||4)>=4,size=Math.min(big?4096:3072,renderer.capabilities.maxTextureSize||2048);kCols=Math.floor(size/K_CW);kCap=kCols*kCols;
  const r=new THREE.WebGLRenderTarget(kCols*K_CW,kCols*K_CW,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});r.texture.generateMipmaps=false;kRT=[r];
  const oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);renderer.setRenderTarget(r);renderer.clear();renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);
  const NK=K_NSET*K_FMAX*K_ND;kSlotOf=new Int32Array(NK).fill(-1);kWantS=new Uint32Array(NK);kKeyOf=new Int32Array(kCap).fill(-1);kUse=new Uint32Array(kCap);kOk=new Uint8Array(kCap);kPin=new Uint8Array(kCap);kDef=new Int32Array(K_NSET*8);kWant.length=0;kPend.length=0;kClock=0;kFrame=60;kBakes=0;
  kBakeQ={i:0};kPoseErr.length=0;if(kLive)[kLive,kDead].forEach(function(o){o.U.uMap.value=r.texture;o.U.uCols.value=kCols})}
// carga: cria os bonecos de cada tipo e fotografa o mínimo que nunca sai do atlas (parado e primeiro passo, de oito lados)
function kBakeStep(){const q=kBakeQ;if(!q)return true;const set=q.i,T=kTabOf(set),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);kUnit(set,false);if(!kBan(set))kUnit(set,true);
  for(let d8=0;d8<8;d8++){const st=(T.stand||T.idle)[0];let sl=kFree();kBakeCell(kKey(set,st,d8*3),sl,true);kDef[set*8+d8]=sl;sl=kFree();kBakeCell(kKey(set,T.walk[0],d8*3),sl,true)}
  // as bandeiras: o pano é simulado de verdade, por isso os quadros de parado (12) e de marcha (16) são fotografados em
  // sequência, com o pano a correr entre um e outro, de doze lados, e ficam guardados para sempre
  if(set===6||set===14){const u=kUnit(set,false).u;let t=500;for(let k=0;k<70;k++)poseEnsign(u,t+=1/30);for(let k=0;k<T.stand[1];k++){poseEnsign(u,t+=.1);for(let d=0;d<K_ND;d+=2)for(const q of [set,kTop(set)]){const key=kKey(q,T.stand[0]+k,d);if(kSlotOf[key]<0)kBakeCell(key,kFree(),true,true)}}
    for(let k=0;k<12;k++)poseMarchEn(u,t+=MARCH_T/16,false);const t0=Math.ceil(t/MARCH_T)*MARCH_T;for(let k=0;k<T.walk[1];k++){poseMarchEn(u,t0+k/16*MARCH_T,false);for(let d=0;d<K_ND;d+=2)for(const q of [set,kTop(set)]){const key=kKey(q,T.walk[0]+k,d);if(kSlotOf[key]<0)kBakeCell(key,kFree(),true,true)}}}
  renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);q.i++;busyEl.hidden=false;busyEl.textContent='Preparando as tropas… '+q.i+'/'+K_NSET;
  if(q.i>=K_NSET){kMip();kBakeQ=null;busyEl.hidden=true;busyEl.textContent='Esculpindo os modelos…';return true}return false}
// ---------- as malhas de figuras: um retângulo por unidade (aPos = lugar; aCell = coluna, linha e brilho)
function kSprites(max,bias){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
  const P=new Float32Array(max*3),C=new Float32Array(max*3),aP=new THREE.InstancedBufferAttribute(P,3),aC=new THREE.InstancedBufferAttribute(C,3);aP.setUsage(THREE.DynamicDrawUsage);aC.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aPos',aP);g.setAttribute('aCell',aC);g.instanceCount=0;
  const U={uMap:{value:kRT[0].texture},uCols:{value:kCols},uToCam:{value:new THREE.Vector3(0,0,1)},uRes:{value:new THREE.Vector2(2,2)},uCell:{value:K_CW},uCy:{value:K_CY},uBias:{value:bias},
    uFogColor:{value:new THREE.Color(0x9aa1a3)},uFogNear:{value:80},uFogFar:{value:240}},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:K_VS,fragmentShader:K_FS}));m.frustumCulled=false;kScene.add(m);
  return {m:m,g:g,P:P,C:C,aP:aP,aC:aC,U:U,n:0}}
function kFlat(geo,max,color,op){const A=new Float32Array(max*16),m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:op,depthWrite:false}),max);m.instanceMatrix=new THREE.InstancedBufferAttribute(A,16);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<max;i++){A[i*16]=A[i*16+5]=A[i*16+10]=A[i*16+15]=1}m.count=0;m.frustumCulled=false;kScene.add(m);return {m:m,A:A}}
function kCell(o,i,x,z,set,nm,k,face,tint){let big=kBan(set);if(big&&K_DEATH[nm]){set=0;big=false}const T=kTabOf(set);let q=T[nm];if(!q)q=T[K_ALT[nm]]||T.stand||T.idle;
  const kk=Math.min(q[1]-1,Math.max(0,k|0)),fr=q[0]+kk,cp=nm==='corpse'||nm==='corpse2',nd=cp?8:big?12:set<7?K_ND:K_ZND,stp=K_ND/nd,d=(((Math.round((face-kAz)/(2*Math.PI/nd))%nd)+nd)%nd)*stp,sl=kSlot(set,fr,d,q[0],cp);
  // encomenda já os dois quadros seguintes da mesma animação, para estarem prontos quando chegar a vez deles
  if(q[1]>1&&!cp&&!big){const k1=kKey(set,q[0]+(kk+1)%q[1],d);if(kSlotOf[k1]<0)kNeed(k1,false);const k2=kKey(set,q[0]+(kk+2)%q[1],d);if(kSlotOf[k2]<0)kNeed(k2,false)}
  o.P[i*3]=x;o.P[i*3+1]=0;o.P[i*3+2]=z;o.C[i*3]=sl%kCols;o.C[i*3+1]=Math.floor(sl/kCols);o.C[i*3+2]=tint;if(!big)return 1;
  // a bandeira: a segunda célula, uma célula acima
  const s2=kSlot(kTop(set),fr,d,q[0],false),j=i+1;o.P[j*3]=x;o.P[j*3+1]=1;o.P[j*3+2]=z;o.C[j*3]=s2%kCols;o.C[j*3+1]=Math.floor(s2/kCols);o.C[j*3+2]=tint;return 2}
// ---------- o chão: a textura pintada num quadrado, com um grão fino por cima (para não ficar borrado de perto), e um
// plano liso em volta até a névoa
function kGround(){const N=kMap.N||2048,E=kMap.text,D=kMap.D||kMap.pinta(N),tex=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);tex.needsUpdate=true;
  if(kGnd){const old=kGnd.material.map;kGnd.material.map=tex;if(old)old.dispose();kGnd.scale.set(E,1,E);if(kGroundU)kGroundU.uDetRep.value=2*E/2.2;const f=kMap.fundo;kBg.material.color.setRGB(f[0],f[1],f[2]);return}
  // ladrilho de detalhe (256 pontos sobre 2,2 m): R = folhas de capim, G = grão de terra e pedrinhas, B = manchas largas
  const dn=256,dd=new Uint8Array(dn*dn*4),fr=new Float32Array(dn*dn).fill(.5),fs=new Float32Array(dn*dn);let sd=12345;const rn=function(){sd=(sd*1103515245+12345)>>>0;return (sd>>>8)/16777216};
  for(let k=0;k<3400;k++){let x=rn()*dn,y=rn()*dn;const a=(rn()-.5)*1.5+(rn()<.5?0:Math.PI),len=5+rn()*11,v=(rn()<.5?-1:1)*(.16+rn()*.3),cx=Math.sin(a),cy=Math.cos(a);for(let q=0;q<len;q++){const i=((x|0)%dn+dn)%dn,j=((y|0)%dn+dn)%dn;fr[j*dn+i]=Math.max(0,Math.min(1,fr[j*dn+i]+v*(1-q/len*.6)));x+=cx;y+=cy}}
  for(let i=0;i<dn*dn;i++)fs[i]=.38+rn()*.24;for(let k=0;k<120;k++){const cx=rn()*dn,cy=rn()*dn,r=1.5+rn()*3.5,v=.25+rn()*.3;for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const d=Math.hypot(x,y*1.2);if(d>r+1)continue;const i=(((cx+x)|0)%dn+dn)%dn,j=(((cy+y)|0)%dn+dn)%dn;fs[j*dn+i]=d>r?.22:.5+v*(1-d/r*.5)-(y>0?.12:0)}}
  for(let j=0;j<dn;j++)for(let i=0;i<dn;i++){const P=8,L=dn/P,a=i/L,b=j/L,i0=Math.floor(a),j0=Math.floor(b),fx=a-i0,fz=b-j0,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz),h=function(p,q){let t=(((p%P+P)%P)*374761393+((q%P+P)%P)*668265263)>>>0;t=((t^(t>>>13))*1274126177)>>>0;return ((t^(t>>>16))>>>0)/4294967296},o=(j*dn+i)*4;
      dd[o]=fr[j*dn+i]*255;dd[o+1]=fs[j*dn+i]*255;dd[o+2]=(h(i0,j0)*(1-u)*(1-v)+h(i0+1,j0)*u*(1-v)+h(i0,j0+1)*(1-u)*v+h(i0+1,j0+1)*u*v)*255;dd[o+3]=255}
  const det=new THREE.DataTexture(dd,dn,dn,THREE.RGBAFormat);det.wrapS=det.wrapT=THREE.RepeatWrapping;det.magFilter=THREE.LinearFilter;det.minFilter=THREE.LinearMipmapLinearFilter;det.generateMipmaps=true;det.anisotropy=tex.anisotropy;det.needsUpdate=true;
  const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.95,metalness:0});mat.onBeforeCompile=function(sh){kGroundU=sh.uniforms;sh.uniforms.uCl={value:new THREE.Vector2()};sh.uniforms.uDet={value:det};sh.uniforms.uDetRep={value:2*E/2.2};
    sh.fragmentShader='uniform sampler2D uDet;uniform float uDetRep;uniform vec2 uCl;float kB2(vec2 a){a=floor(a);return fract(a.x/2.0+a.y*a.y*0.75);}float kB4(vec2 a){return kB2(0.5*a)*0.25+kB2(a);}\n'+sh.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.rgb=floor(gl_FragColor.rgb*20.0+kB4(gl_FragCoord.xy))/20.0;\n#include <dithering_fragment>').replace('#include <map_fragment>','#include <map_fragment>\n float cl=texture2D(uDet,vUv*0.55+uCl).b;diffuseColor.rgb*=mix(1.0,0.6,smoothstep(0.46,0.72,cl));vec4 dt=texture2D(uDet,vUv*uDetRep);float dl=texture2D(uDet,vUv*uDetRep*0.19).b;diffuseColor.rgb*=mix(0.66+0.68*dt.g,0.62+0.76*dt.r,texelColor.a)*(0.9+0.2*dl);diffuseColor.a=1.0;')};
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,3,2,0,2,1]);
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.scale.set(E,1,E);kGnd=m;kScene.add(m);
  if(kMap.roadX){const cn=128,cd=new Uint8Array(cn*cn*4),CB=[[125,122,114],[142,138,128],[109,106,99],[153,148,138]],hh=function(a,b){let h=(a*374761393+b*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296};
    for(let j=0;j<cn;j++)for(let i=0;i<cn;i++){const r=Math.floor(j/32),xo=(i+(r&1)*16)%cn,c=Math.floor(xo/32),fx=xo%32-16,fy=j%32-16,k=hh(c+3,r+7),col=CB[Math.floor(k*4)],e=Math.max(Math.abs(fx)-10+hh(c,r)*3,Math.abs(fy)-10+hh(r,c)*3),
        v=(e>4.2?.5:e>2.8?.74:1)*(.8+.22*hh(r*5+1,c*3))*(.95+.1*hh(i,j))*.86,o=(j*cn+i)*4;cd[o]=col[0]*v;cd[o+1]=col[1]*v;cd[o+2]=col[2]*v;cd[o+3]=255}
    const ct=new THREE.DataTexture(cd,cn,cn,THREE.RGBAFormat);ct.wrapS=ct.wrapT=THREE.RepeatWrapping;ct.magFilter=THREE.LinearFilter;ct.minFilter=THREE.LinearMipmapLinearFilter;ct.generateMipmaps=true;ct.anisotropy=tex.anisotropy;ct.needsUpdate=true;
    const P=[],U=[],Nn=[],I=[],rx=kMap.roadX,hw=1.42;let nv=0;for(let z=-E;z<=E;z+=2){const x=rx(z),sl=rx(z+.5)-rx(z-.5),cs=1/Math.sqrt(1+sl*sl),ox=hw*cs,oz=-hw*sl*cs;P.push(x-ox,.012,z-oz,x+ox,.012,z+oz);U.push(0,z/1.7,2*hw/1.7,z/1.7);Nn.push(0,1,0,0,1,0);
      if(nv){I.push(nv-2,nv,nv+1,nv-2,nv+1,nv-1)}nv+=2}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));rg.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));rg.setIndex(I);
    const rm=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:ct,roughness:.95,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));rm.frustumCulled=false;kScene.add(rm)}
  const f=kMap.fundo,g2=new THREE.PlaneGeometry(2400,2400);g2.rotateX(-Math.PI/2);const m2=new THREE.Mesh(g2,new THREE.MeshStandardMaterial({color:new THREE.Color(f[0],f[1],f[2]),roughness:.95,metalness:0}));m2.position.y=-.03;kBg=m2;kScene.add(m2)}
// ---------- começar (ou recomeçar) a campanha
// ---------- v58: o mundo real. A companhia marcha pelo mapa verdadeiro (mapa/mundo.json) numa janela de 300 m que anda com
// ela: quando a âncora da formação se afasta 40 m do centro, a janela seguinte é gerada em segundo plano (Web Worker), as
// peças entram aos poucos e, na troca, tudo o que tem posição recua o mesmo tanto (a simulação e o desenho ficam sempre
// perto da origem, para os pixels não tremerem). kOx, kOz = onde a origem da janela está no mundo.
let kReal=null,kW=null,kWP=null,kWk=null,kWkCb={},kWkPend={},kGenId=0,kGenBusy=false,kTok=0,kSeen=null,kGnd=null,kBg=null,kGoalG=null,kRung=null,kS0=0,kOx=0,kOz=0,kBuildQ=null,kFxG=null,kDirEl=null,kDirT=0,kProg=0,kNext='',kLoading=false,kPtS=null,kWins=0,kGenMs=0,kSwapMs=0,kSliceMs=0,kGenT=0;
const K_RH=100,K_RN=1536,kSnap=function(v){return Math.round(v/50)*50};
function kWait(on){busyN+=on?1:-1;busyEl.hidden=busyN<=0}
function kLoadWorld(cb){const x=new XMLHttpRequest();x.open('GET','mapa/mundo.json');x.onload=function(){try{kW=JSON.parse(x.responseText);kWP=Cenario.mundoPrep(kW);kPtS=kWP.PT.map(function(p){return kWP.rotaPerto(p.x,p.z)[0]});kPtS[0]=0;kPtS[kPtS.length-1]=kWP.total}catch(e){kW=null;kWP=null}cb(!!kWP)};x.onerror=function(){cb(false)};x.send()}
// gera uma janela e empacota o que a página precisa (corre igual no Worker e, se ele faltar, aqui mesmo)
function kGenPack(C,WP,d){const M=C.mapaCampanha({real:{wp:WP,cx:d.cx,cz:d.cz},half:d.half}),D=M.pinta(d.N),tr=[D.buffer],u8=function(a){const b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=Math.max(0,Math.min(255,a[i]*255+.5));tr.push(b.buffer);return b};
  const out={id:d.id,real:M.real,text:M.text,half:M.half,D:D,N:d.N,fundo:M.fundo,obst:M.obst,hordes:M.hordes,feasts:M.feasts,lugares:M.lugares,sinos:M.sinos,start:M.start,goal:M.goal,erros:M.erros,
    chunks:M.chunks.map(function(c){tr.push(c.P.buffer);return {P:c.P,C:u8(c.C)}}),
    casas:M.casas.map(function(c){tr.push(c.roof.P.buffer);return {key:c.key,wid:c.wid,x:c.x,z:c.z,ry:c.ry,L:c.L,D:c.D,E:c.E,h:c.h,nome:c.nome,ruina:c.ruina,ob:c.ob,zumbis:c.zumbis,loot:c.loot,portas:c.portas,roof:{P:c.roof.P,C:u8(c.roof.C)}}})};return [out,tr]}
function kGen(cx,cz,cb){const d={id:++kGenId,cx:cx,cz:cz,half:K_RH,N:K_RN},local=function(q,f){setTimeout(function(){f(kGenPack(Cenario,kWP,q)[0])},0)};
  if(kWk===null){try{const sc=document.scripts,A='// ================= CENÁRIO: terreno',E="})(typeof window!=='undefined'?window:this);";let src='';for(let i=0;i<sc.length&&!src;i++){const t=sc[i].textContent,a=t.indexOf(A);if(a>=0)src=t.slice(a,t.indexOf(E,a)+E.length)}
      if(!src||typeof Worker==='undefined')throw 0;kWk=new Worker(URL.createObjectURL(new Blob([src+'\n'+kGenPack.toString()+'\nlet WP=null;self.onmessage=function(e){const d=e.data;if(d.W){WP=Cenario.mundoPrep(d.W);return}const r=kGenPack(Cenario,WP,d);self.postMessage(r[0],r[1])};'],{type:'text/javascript'})));
      kWk.onmessage=function(e){const f=kWkCb[e.data.id];delete kWkCb[e.data.id];delete kWkPend[e.data.id];if(f)f(e.data)};
      kWk.onerror=function(){const P=kWkPend,F=kWkCb;kWk=0;kWkPend={};kWkCb={};Object.keys(P).forEach(function(k){local(P[k],F[k])})};kWk.postMessage({W:kW})}catch(e){kWk=0}}
  if(kWk){kWkCb[d.id]=cb;kWkPend[d.id]=d;kWk.postMessage(d)}else local(d,cb)}
// malha de cenário das janelas reais: sem normais (o material é de faces chapadas) e com a cor em bytes
function kMesh(parent,P,C){if(!P||!P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',C instanceof Uint8Array?new THREE.BufferAttribute(C,3,true):new THREE.BufferAttribute(C,3));if(!(C instanceof Uint8Array))g.computeVertexNormals();
  const m=new THREE.Mesh(g,CEN_MAT);m.frustumCulled=false;parent.add(m);return m}
function kHouseMeshes(G,map,k,roofs,doors){const c=map.casas[k];roofs.push(kMesh(G,c.roof.P,c.roof.C));c.portas.forEach(function(q,di){if(q.sem)return;const g=Cenario.Geo();Cenario.folhaPorta(g,q.w,q.h,q.cor);const o=g.out(),m=kMesh(G,o.P,o.C),a0=Math.atan2(-q.tz,q.tx);let a1=a0+1.9;if(Math.cos(a1)*q.nx-Math.sin(a1)*q.nz<0)a1=a0-1.9;
    m.position.set(q.hx,0,q.hz);m.rotation.y=a0;doors.push({m:m,h:k,d:di,a0:a0,a1:a1,a:a0,at:a0})})}
function kDispose(G){if(!G)return;kScene.remove(G);G.traverse(function(o){if(o.geometry)o.geometry.dispose()})}
// monta o mundo de uma vez (no começo); as trocas de janela usam kBuildStep, aos poucos
function kWorldBuild(map){kDispose(kWorld);kMap=map;kWorld=grp(kScene);kRoofs=[];kDoors=[];kOx=map.real?map.real.cx:0;kOz=map.real?map.real.cz:0;kGround();map.chunks.forEach(function(c){kMesh(kWorld,c.P,c.C)});for(let k=0;k<map.casas.length;k++)kHouseMeshes(kWorld,map,k,kRoofs,kDoors)}
function kDoorSync(){kDoors.forEach(function(q){const h=kS.H[q.h],d=h&&h.d[q.d];q.a=q.at=d&&d.open?q.a1:q.a0;q.m.rotation.y=q.a;q.m.visible=true})}
function kSpawn(){const S=kS,c0=S.nC;kMap.hordes.forEach(function(h){if(h[5]!==undefined){if(kSeen.has('h'+h[5]))return;kSeen.add('h'+h[5])}CampSim.horde(S,h[0],h[1],h[2],h[3],K_ZT.length,h[4])});
  kMap.feasts.forEach(function(f){if(f[5]!==undefined){if(kSeen.has('f'+f[5]))return;kSeen.add('f'+f[5]);if(kCrows){kCrows.x=f[0];kCrows.z=f[1]}}CampSim.feast(S,f[0],f[1],f[2],f[3],K_ZT.length,[0])});
  for(let i=c0;i<S.nC;i++)for(let q=0;q<3;q++)kSplat(S.cx[i]+(Math.random()-.5)*1.2,S.cz[i]+(Math.random()-.5)*1.2,.25+Math.random()*.55)}
// troca de janela, aos poucos: as peças novas entram (no lugar certo, por cima das antigas) uns milissegundos por quadro;
// quando estão todas, o mundo antigo sai e a simulação e os efeitos recuam o que o centro andou
function kBuildStep(){const Q=kBuildQ,m=Q.m,t0=performance.now(),fat=function(){kSliceMs=Math.max(kSliceMs,performance.now()-t0)};if(!Q.g){Q.g=grp(kScene);Q.g.position.set(m.real.cx-kOx,0,m.real.cz-kOz);Q.roofs=[];Q.doors=[];Q.j=0}
  while(Q.i<m.chunks.length&&performance.now()-t0<5){const c=m.chunks[Q.i++];kMesh(Q.g,c.P,c.C)}if(Q.i<m.chunks.length){fat();return}
  while(Q.j<m.casas.length&&performance.now()-t0<5)kHouseMeshes(Q.g,m,Q.j++,Q.roofs,Q.doors);if(Q.j<m.casas.length){fat();return}
  const dx=m.real.cx-kOx,dz=m.real.cz-kOz,S=kS;kDispose(kWorld);kWorld=Q.g;kWorld.position.set(0,0,0);kRoofs=Q.roofs;kDoors=Q.doors;kMap=m;kOx=m.real.cx;kOz=m.real.cz;kGround();
  const nv=S.janela(dx,dz,m.obst,m.casas);CampSim.indoors(S,m.casas,K_ZT.length,nv);
  kTx-=dx;kTz-=dz;{const A=kBlood.A;for(let k=0;k<900;k++){A[k*16+12]-=dx;A[k*16+14]-=dz}kBlood.m.instanceMatrix.needsUpdate=true}
  [kWorks,kFxG].forEach(function(G){if(G)G.children.forEach(function(o){o.position.x-=dx;o.position.z-=dz})});if(kSm){const P=kSm.P;for(let k=0;k<K_SMAX;k++){P[k*3]-=dx;P[k*3+2]-=dz}kSm.aP.needsUpdate=true}
  kMark.position.x-=dx;kMark.position.z-=dz;if(kCrows){kCrows.x-=dx;kCrows.z-=dz}kDeadAz=99;kDrag=null;kAim.visible=false;kSpawn();kDoorSync();kBuildQ=null;kGenBusy=false;kWins++;kSwapMs=Math.max(kSwapMs,performance.now()-t0)}
// a guia da marcha: a flâmula fica 55 m adiante na rota e, se sair da tela, uma seta na borda aponta para ela
function kGuide(dt,S){kDirT-=dt;if(!kDirEl){kDirEl=document.createElement('div');kDirEl.id='kdir';kDirEl.hidden=true;kDirEl.innerHTML='<svg viewBox="0 0 24 24" width="30" height="30"><path d="M3 12h13M11 5l8 7-8 7" fill="none" stroke="#efe3c8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 12h13M11 5l8 7-8 7" fill="none" stroke="#8e1f1a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';
    kDirEl.style.cssText='position:absolute;left:0;top:0;z-index:3;pointer-events:none;display:flex;align-items:center;gap:4px;font:600 12px Georgia,serif;color:#efe3c8;text-shadow:0 1px 2px #000,0 0 3px #000;white-space:nowrap;will-change:transform';stage.appendChild(kDirEl)}
  if(!kMap.real||S.over){kDirEl.hidden=true;return}
  if(kDirT<=0){kDirT=.3;const p=kWP.rotaPerto(S.ax+kOx,S.az+kOz);kProg=p[0];let k=1;while(k<kPtS.length-1&&kPtS[k]<kProg+25)k++;kNext=kWP.PT[k].n;const falta=kPtS[k]-kProg,T=kWP.rotaEm(Math.min(kWP.total,kProg+55)),fim=kWP.total-kProg<60;
    kGoalG.position.set(fim?S.goal[0]:T[0]-kOx,0,fim?S.goal[1]:T[1]-kOz);kDirEl.lastChild.textContent=kNext+' · '+(falta>=1000?(falta/1000).toFixed(1).replace('.',',')+' km':Math.max(0,Math.round(falta/10)*10)+' m')}
  kBV.set(kGoalG.position.x,1.5,kGoalG.position.z).project(camK);const nx=kBV.x,ny=kBV.y,r=stage.getBoundingClientRect();if(Math.abs(nx)<.84&&ny<.56&&ny>-.5){kDirEl.hidden=true;return}
  const k=Math.min(.84/Math.max(1e-6,Math.abs(nx)),(ny>0?.56:.5)/Math.max(1e-6,Math.abs(ny))),ex=nx*k,ey=ny*k,ang=Math.atan2(-ny,nx),px=(ex*.5+.5)*r.width,py=(1-(ey*.5+.5))*r.height,esq=nx<-.2;
  kDirEl.hidden=false;kDirEl.lastChild.hidden=r.height<430;kDirEl.style.flexDirection=esq?'row':'row-reverse';kDirEl.style.transform='translate('+Math.round(px)+'px,'+Math.round(py)+'px) translate('+(esq?'-15px':'calc(-100% + 15px)')+',-50%)';kDirEl.firstChild.style.transform='rotate('+ang.toFixed(3)+'rad)'}
window.kPos=function(){return kS&&kReady&&kMap&&kMap.real?[kS.ax+kOx,-(kS.az+kOz),kProg]:null};
window.kMarchar=function(s){kS0=s;if(location.hash!=='#campanha')location.hash='#campanha';if(kS||kLoading)setTimeout(function(){kStart({s:s})},60)};
window.kDbg=function(){return {real:kReal,ox:kOx,oz:kOz,prog:kProg,next:kNext,wins:kWins,genMs:Math.round(kGenMs),swapMs:Math.round(kSwapMs),sliceMs:Math.round(kSliceMs),wk:kWk?1:kWk===0?0:-1,busy:kGenBusy,casas:kMap?kMap.casas.length:0,chunks:kMap?kMap.chunks.length:0,erros:kMap&&kMap.erros,nZ:kS?kS.zAlive:0}};
// ---------- começar (ou recomeçar) a campanha. Com o mapa real: carrega os dados, gera a janela do ponto de partida (o
// acampamento, ou um ponto da rota escolhido no mapa) e só então põe a companhia; sem os dados, fica o mapa antigo.
function kStart(o){o=o||{};if(o.s!==undefined)kS0=o.s;if(kReal===null&&window.K_FIC)kReal=0;if(kReal===null){if(kLoading)return;kLoading=true;kWait(true);kLoadWorld(function(ok){kReal=ok?1:0;kLoading=false;kWait(false);kStart()});return}
  kTok++;if(kBuildQ&&kBuildQ.g)kDispose(kBuildQ.g);kBuildQ=null;kGenBusy=false;
  if(kReal){const q=kS0>0?kWP.rotaEm(kS0):[kWP.camp.rx,kWP.camp.rz,kWP.camp.tx,kWP.camp.tz],cx=kSnap(q[0]),cz=kSnap(q[1]),tok=kTok;
    if(!kMap||!kMap.real||kMap.real.cx!==cx||kMap.real.cz!==cz){kReady=false;kLoading=true;kWait(true);kGen(cx,cz,function(m){kLoading=false;kWait(false);if(tok!==kTok)return;kWorldBuild(m);kBegin(q)});return}
    kBegin(q);return}
  if(!kMap){kWorldBuild(Cenario.mapaCampanha())}kBegin(null)}
function kBegin(q){if(!kCrows){
    // os corvos sobre o campo da batalha: corpo, cabeça e bico, cauda em leque e asas de dois segmentos que batem
    {const cg=new THREE.BufferGeometry(),NV=9*10*3,col=new Float32Array(NV*3),CC=[[.075,.075,.09],[.075,.075,.09],[.06,.06,.07],[.3,.29,.27],[.1,.1,.125],[.085,.085,.1],[.055,.055,.065],[.1,.1,.125],[.085,.085,.1],[.055,.055,.065]];
      for(let b=0;b<9;b++)for(let t=0;t<10;t++)for(let v=0;v<3;v++){const o=((b*10+t)*3+v)*3,k=.85+.3*((b*7+t*3)%5)/5;col[o]=CC[t][0]*k;col[o+1]=CC[t][1]*k;col[o+2]=CC[t][2]*k}
      cg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NV*3),3));cg.setAttribute('color',new THREE.BufferAttribute(col,3));const cm=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));cm.frustumCulled=false;kScene.add(cm);kCrows={g:cg,x:0,z:0}}
    kGoalG=grp(kScene);const gm=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,7,6),M(0x3a3530));gm.position.set(0,3.5,0);kGoalG.add(gm);const fl=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.3,.05),M(0xb5312b));fl.position.set(1.15,6.2,0);kGoalG.add(fl);kGoal=fl;kFxG=grp(kScene);kFx=FX(kFxG)}
  if(!kRT)kBakeStart();
  if(!kLive){kLive=kSprites(CampSim.MAXS+CampSim.MAXZ+8,.45);kDead=kSprites(CampSim.MAXC,1.1);const c=new THREE.CircleGeometry(.3,8);c.rotateX(-Math.PI/2);kSh=kFlat(c,CampSim.MAXS+CampSim.MAXZ+8,0x000000,.24);
    const r=new THREE.RingGeometry(.36,.46,10);r.rotateX(-Math.PI/2);kRing=kFlat(r,CampSim.MAXS,0xe8c860,.9);const r2=new THREE.RingGeometry(.5,.62,12);r2.rotateX(-Math.PI/2);kHurt=kFlat(r2,CampSim.MAXS,0xd23a2a,.9);
    const mk=new THREE.RingGeometry(.8,1.0,16);mk.rotateX(-Math.PI/2);kMark=new THREE.Mesh(mk,new THREE.MeshBasicMaterial({color:0xe8c860,transparent:true,opacity:.9,depthWrite:false}));kMark.visible=false;kScene.add(kMark);kSmokeInit();
    // sangue no chão: manchas que ficam (as mais antigas somem quando passam de 900)
    const bg=new THREE.CircleGeometry(1,7);bg.rotateX(-Math.PI/2);kBlood=kFlat(bg,900,0x4a0b0b,.8);const cs=new THREE.CircleGeometry(.55,7);cs.rotateX(-Math.PI/2);kCrowSh=kFlat(cs,9,0x000000,.2);
    // a mira da ordem (tocar e segurar): a barra tem a largura da formação e a seta mostra a frente
    kAim=new THREE.Group();const am=new THREE.MeshBasicMaterial({color:0xe8c860,transparent:true,opacity:.8,depthWrite:false,depthTest:false,side:THREE.DoubleSide}),bar=new THREE.Mesh(new THREE.PlaneGeometry(1,.45),am);bar.rotation.x=-Math.PI/2;kAim.add(bar);kAim.bar=bar;
    const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.Float32BufferAttribute([-.75,0,1.0,.75,0,1.0,0,0,2.6,-.26,0,.25,.26,0,.25,.26,0,1.0,-.26,0,.25,.26,0,1.0,-.26,0,1.0],3));kAim.add(new THREE.Mesh(ag,am));kAim.visible=false;kAim.position.y=.1;kAim.renderOrder=9;kScene.add(kAim)}
  if(kWorks)kScene.remove(kWorks);kWorks=grp(kScene);
  const st=q?[q[0]-kOx,q[1]-kOz,q[2],q[3]]:[kMap.start[0],kMap.start[1],0,-1];kFxG.children.slice().forEach(function(o){kFxG.remove(o)});
  kS=CampSim({half:kMap.half,seed:1+Math.floor(Math.random()*9999),goal:kMap.goal.slice(),obst:kMap.obst.map(function(b){return Object.assign({},b)}),casas:kMap.casas});CampSim.indoors(kS,kMap.casas,K_ZT.length);kDoors.forEach(function(q){q.a=q.at=q.a0;q.m.rotation.y=q.a0;q.m.visible=true});CampSim.company(kS,st[0],st[1],Math.atan2(st[2],st[3]),K_NSEC);
  kBloodN=0;kBlood.m.count=0;kSeen=new Set();kRung=new Set();kProg=kS0;kDirT=0;kWins=0;if(!kMap.real){kCrows.x=kMap.roadX(30)+6;kCrows.z=30}else{kCrows.x=1e5;kCrows.z=1e5}if(kMap.real)kMap.hordes.forEach(function(h){if(Math.hypot(h[0]-st[0],h[1]-st[1])<75)kSeen.add('h'+h[5])});kSpawn();kGoalG.position.set(kMap.goal[0],0,kMap.goal[1]);
  kBell=false;kDeadN=0;kDead.n=0;kDead.g.instanceCount=0;kDeadAz=99;kTx=st[0]+st[2]*6;kTz=st[1]+st[3]*6;kAz=kAzT=0;kHalf=kHalfT=15;kSlow=false;kPause=false;kArm=null;kReady=true;kUi()}
function kUi(){if(!kS)return;const S=kS,man=S.man;kCardT=0;press(document.getElementById('kform'),document.querySelector('#kform button[data-f="'+S.form+'"]'));document.querySelectorAll('#ksel button').forEach(function(b){b.setAttribute('aria-pressed',(man<0&&+b.dataset.s===S.sel)?'true':'false')});kBad.forEach(function(q){q.b.setAttribute('aria-pressed',(man<0&&+q.b.dataset.s===S.sel)?'true':'false')});kRos.forEach(function(q){q.b.setAttribute('aria-pressed',(man<0&&+q.b.dataset.s===S.sel)?'true':'false')});document.querySelectorAll('#kfil button').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.n===S.ranks?'true':'false')});
  document.getElementById('k-fogo').setAttribute('aria-pressed',S.fire);document.getElementById('k-correr').setAttribute('aria-pressed',S.run);document.getElementById('k-lento').setAttribute('aria-pressed',kSlow);const p=document.getElementById('k-pausa');p.setAttribute('aria-pressed',kPause);kLabel(p,kPause?'Continuar':'Pausar');
  const km=document.getElementById('kman');km.hidden=man<0;if(man>=0){const K=S.kind[man],pio=K===CampSim.K.PIO;document.getElementById('kman-t').textContent=CampSim.NAMES[K]+' · vida '+Math.max(0,S.shp[man])+'/'+CampSim.CLS[K].hp;document.getElementById('k-barr').hidden=!pio;document.getElementById('k-trin').hidden=!pio;
    document.getElementById('k-barr').setAttribute('aria-pressed',kArm==='barricada');document.getElementById('k-trin').setAttribute('aria-pressed',kArm==='trincheira')}
  document.querySelectorAll('#kesp button').forEach(function(b){b.setAttribute('aria-pressed',(man>=0&&S.kind[man]===+b.dataset.k)?'true':'false')})}
// ---------- a ficha do homem escolhido: retrato, patente, nome, o que faz; "ver mais" abre idade, terra, serviço e estado
let kMore=false,kFaceOf=-2,kCardT=0;
const K_FUNC=['Fuzileiro de linha: atira em fileira e defende-se à baioneta','Comanda a companhia; é dele a ordem de marcha','Chefe de seção: espontão, pistola e a fileira alinhada','Pioneiro: abre portas a machado, ergue barricadas e cava trincheiras','Tambor: marca o passo, a recarga e o combate','Cirurgião: trata os feridos que os companheiros arrastam até ele','Alferes: leva a bandeira do regimento','Alferes: leva a bandeira do rei'],
  K_EST=['em forma','apontando','atirando','recarregando','no corpo a corpo','agarrado por um infectado!','em guarda','arrastando um ferido','tratando um ferido','levantando-se','trabalhando na obra','abrindo a porta','ferido, no chão','morrendo','morto'];
function kNome(i){return CampSim.NOMES[kS.snm[i]]+' '+CampSim.SOBRENOMES[kS.ssn[i]]}
let kFaceRT=null,kRos=[];
function kFace(set){const cvs=document.getElementById('kc-face'),N=112;if(!kFaceRT)kFaceRT=new THREE.WebGLRenderTarget(N,N,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});
  const U=kUnit(set,false),u=U.u,T=kTabOf(set),F=U.P.fn[T.stand[0]],oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha(),h=kBan(set)?.4:.33,cy=1.73;try{F[0](u)}catch(e){}if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);U.piv.rotation.y=.42;
  kBCam.left=-h;kBCam.right=h;kBCam.top=h;kBCam.bottom=-h;kBCam.updateProjectionMatrix();kBCam.position.set(0,cy+12*Math.sin(.1),12*Math.cos(.1));kBCam.lookAt(0,cy,0);renderer.setClearColor(0x000000,0);U.piv.visible=true;renderer.setRenderTarget(kFaceRT);renderer.render(kBScene,kBCam);U.piv.visible=false;
  const b=new Uint8Array(N*N*4);try{renderer.readRenderTargetPixels(kFaceRT,0,0,N,N,b)}catch(e){}renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);cvs.width=N;cvs.height=N;const cx=cvs.getContext('2d'),im=cx.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const sI=((N-1-y)*N+x)*4,d=(y*N+x)*4,a=b[sI+3];if(a<100){im.data[d+3]=0;continue}im.data[d]=Math.min(255,b[sI]*255/a);im.data[d+1]=Math.min(255,b[sI+1]*255/a);im.data[d+2]=Math.min(255,b[sI+2]*255/a);im.data[d+3]=255}cx.putImageData(im,0,0)}
// a ordem de batalha no alto da tela: uma flâmula por seção, com a força que lhe resta (verde), feridos (vermelho) e se está
// em combate (a flâmula escurece); tocar numa delas passa-lhe o comando
function kRoster(S){const box=document.getElementById('kros'),ST=CampSim.ST;if(!kRos.length){for(let k=0;k<K_NSEC;k++){const b=document.createElement('button');b.type='button';b.dataset.s=k;b.innerHTML='<span>'+K_ROM[k]+'</span><i><b></b></i>';b.setAttribute('aria-label','Seção '+(k+1));
      ['pointerdown','pointerup','pointermove'].forEach(function(n){b.addEventListener(n,function(ev){ev.stopPropagation()})});b.addEventListener('click',function(){if(!kS||kS.over)return;kS.sel=(kS.sel===k&&kS.man<0)?-1:k;kS.man=-1;kArm=null;kUi()});box.appendChild(b);kRos.push({b:b,bar:b.querySelector('b'),n:-1,c:'?'})}}
  const N=new Int16Array(K_NSEC),Fg=new Int16Array(K_NSEC),D=new Int16Array(K_NSEC);for(let i=0;i<S.nS;i++){const k=S.sec[i],st=S.ss[i];if(k<0||st>=ST.S_DYING)continue;if(st===ST.S_DOWN){D[k]++;continue}N[k]++;if(st===ST.S_MELEE||st===ST.S_GRAB||st===ST.S_GUARD||st===ST.S_AIM||st===ST.S_FIRE)Fg[k]++}
  for(let k=0;k<K_NSEC;k++){const q=kRos[k],c=N[k]===0?'fora':(Fg[k]>N[k]*.3?'luta':'')+(D[k]?' baixa':'');if(q.n!==N[k]){q.n=N[k];q.bar.style.width=Math.round(N[k]*10)+'%'}if(q.c!==c){q.c=c;q.b.className=c}}}
function kCard(){const S=kS,i=S?S.man:-1,el=document.getElementById('kcard');if(S)kRoster(S);if(i<0||!S){if(!el.hidden)el.hidden=true;return}el.hidden=false;const K=S.kind[i],sec=S.sec[i],st=S.ss[i];if(kFaceOf!==K){kFaceOf=K;kFace(K===7?14:K)}
  kHudSet('kc-rank',CampSim.PATENTES[S.srk[i]]);kHudSet('kc-name',kNome(i));kHudSet('kc-role',CampSim.NAMES[K]+(sec>=0?' · '+K_ROM[sec]+' seção':' · estado-maior'));
  const hp=Math.max(0,S.shp[i]),mx=CampSim.CLS[K].hp;let pips='';for(let q=0;q<mx;q++)pips+=q<hp?'◆':'◇';kHudSet('kc-hp',pips);kHudSet('kc-kills',S.skl[i]===1?'1 abate':S.skl[i]+' abates');kHudSet('kc-state',st===0&&S.smv[i]?'marchando':st===4&&K===3?'a machado':K_EST[st]||'');
  document.getElementById('kc-det').hidden=!kMore;kLabel(document.getElementById('kc-more'),kMore?'Ver menos':'Ver mais');
  if(kMore){kHudSet('kc-d-nome',kNome(i));kHudSet('kc-d-idade',S.sage[i]+' anos');kHudSet('kc-d-pat',CampSim.PATENTES[S.srk[i]]+' · '+(S.syr[i]?S.syr[i]+(S.syr[i]===1?' ano':' anos')+' de serviço':'recém-alistado'));kHudSet('kc-d-func',S.srk[i]===1?'Cabo da seção: segura a fileira e substitui o sargento':K_FUNC[K]);kHudSet('kc-d-terra',CampSim.TERRAS[S.sor[i]])}
  const full=document.body.classList.contains('kfull'),bar=document.getElementById('bar-campanha'),bt=(full?(bar.classList.contains('more')?bar.offsetHeight+8:150):8)+'px';if(el.style.bottom!==bt)el.style.bottom=bt}
// o ponto do plano de altura h (o chão, se não vier) debaixo de um ponto da tela
function kRay(cx,cy,h){const r=stage.getBoundingClientRect(),nx=((cx-r.left)/r.width)*2-1,ny=1-((cy-r.top)/r.height)*2;kBV.set(nx,ny,-1).unproject(camK);const ox=kBV.x,oy=kBV.y,oz=kBV.z;kBV.set(nx,ny,1).unproject(camK);
  const dx=kBV.x-ox,dy=kBV.y-oy,dz=kBV.z-oz,k=((h||0)-oy)/(dy||-1e-6);return [ox+dx*k,oz+dz*k]}
function kMarkAt(x,z){kMark.position.set(x,.06,z);kMark.visible=true;kMarkT=0}
function kSplat(x,z,r){const i=kBloodN%900,A=kBlood.A,o=i*16,a=Math.random()*6.283,c=Math.cos(a),sn=Math.sin(a),sx=r*(.7+Math.random()*.6),sz=r*(.45+Math.random()*.5);A[o]=c*sx;A[o+2]=-sn*sx;A[o+8]=sn*sz;A[o+10]=c*sz;A[o+12]=x;A[o+13]=.03+(i%9)*.0005;A[o+14]=z;kBloodN++;kBlood.m.count=Math.min(900,kBloodN);kBlood.m.instanceMatrix.needsUpdate=true}
// largura da formação de quem está escolhido (para a barra da mira) e a frente que a ordem teria sem arrasto
function kAimW(){const S=kS;if(S.man>=0)return .7;if(S.sel>=0)return S.secW();let m=0;for(let k=0;k<S.nSec;k++)if(!S.secOwn[k])m++;return S.form==='linha'?m*S.secW():S.form==='coluna'?(S.ranks+1)*.75+.5:Math.ceil(m/4)*S.secW()+3.2}
function kAimF(p){const S=kS,i=S.man;if(i>=0)return Math.atan2(p[0]-S.sx[i],p[1]-S.sz[i]);if(S.sel>=0&&S.secOwn[S.sel]){const dx=p[0]-S.sax[S.sel],dz=p[1]-S.saz[S.sel];return dx*dx+dz*dz>4?Math.atan2(dx,dz):S.secf[S.sel]}const dx=p[0]-S.ax,dz=p[1]-S.az;return dx*dx+dz*dz>9?Math.atan2(dx,dz):S.gf}
// toques: arrastar move a câmera; tocar num homem escolhe-o, numa casa manda revistar, no chão dá a ordem de marcha;
// tocar e SEGURAR no chão abre a mira — arrastar o dedo a partir dali vira a frente da formação para esse lado
function kPointer(kind,e){if(!kS)return;
  if(kind==='down'){const d=kDrag={x:e.clientX,y:e.clientY,tx:kTx,tz:kTz,t:performance.now(),pan:false,hold:false,f:undefined,p:null};
    setTimeout(function(){if(kDrag!==d||d.pan||pinch||kS.over)return;d.hold=true;d.p=kRay(d.x,d.y);kAim.position.set(d.p[0],.1,d.p[1]);kAim.bar.scale.x=kAimW();kAim.rotation.y=kAimF(d.p);kAim.visible=true;try{if(navigator.vibrate)navigator.vibrate(10)}catch(_){}},240);return}
  if(!kDrag)return;const dx=e.clientX-kDrag.x,dy=e.clientY-kDrag.y;
  if(kind==='move'){if(kDrag.hold){const p=kRay(e.clientX,e.clientY),ex=p[0]-kDrag.p[0],ez=p[1]-kDrag.p[1];if(ex*ex+ez*ez>1.2){kDrag.f=Math.atan2(ex,ez);kAim.rotation.y=kDrag.f}return}
    if(!kDrag.pan&&Math.hypot(dx,dy)>9)kDrag.pan=true;if(kDrag.pan){const mpp=2*kHalf/Math.max(1,stage.clientHeight),sa=Math.sin(kAz),ca=Math.cos(kAz),se=Math.sin(K_EL);
      kTx=kDrag.tx-ca*dx*mpp-sa*dy*mpp/se;kTz=kDrag.tz+sa*dx*mpp-ca*dy*mpp/se;const H=kS.HALF+20;kTx=Math.max(-H,Math.min(H,kTx));kTz=Math.max(-H,Math.min(H,kTz))}return}
  if(kind==='up'&&kDrag.hold){const S=kS,p=kDrag.p,f=kDrag.f;kAim.visible=false;if(!S.over){if(kArm&&S.man>=0){S.build(S.man,p[0],p[1],f===undefined?S.gf:f,kArm==='barricada'?0:1);kArm=null;kUi()}else S.order(p[0],p[1],f);kMarkAt(p[0],p[1])}kDrag=null;return}
  // soltar sem arrastar: em cima de um homem, escolhe-o; no chão, ordem de marcha (ou a obra do pioneiro, se foi pedida)
  if(kind==='up'&&!kDrag.pan&&performance.now()-kDrag.t<600&&!kS.over){const S=kS,p=kRay(e.clientX,e.clientY);
    if(kArm&&S.man>=0){const zi=S.nearestZ(p[0],p[1],45,0,9),f=zi>=0?Math.atan2(S.zx[zi]-p[0],S.zz[zi]-p[1]):S.gf;S.build(S.man,p[0],p[1],f,kArm==='barricada'?0:1);kArm=null;kMarkAt(p[0],p[1]);kUi()}
    else{const q=kRay(e.clientX,e.clientY,.9),i=S.pick(q[0],q[1],Math.max(.55,kHalf*.05)),hi=i<0?S.houseAt(p[0],p[1]):-1;if(i>=0){S.man=i;kArm=null;kMore=false;kUi()}
      else if(S.man>=0&&S.pickDown(p[0],p[1],1.1)>=0){const w=S.pickDown(p[0],p[1],1.1);if(S.rescue(S.man,w))kToast('Socorrer '+kNome(w));kMarkAt(S.sx[w],S.sz[w])}
      else if(S.man>=0&&S.pickZ(p[0],p[1],Math.max(.9,kHalf*.07))>=0){const zi=S.pickZ(p[0],p[1],Math.max(.9,kHalf*.07));if(S.attack(S.man,zi))kToast(kNome(S.man)+': atacar');kMarkAt(S.zx[zi],S.zz[zi])}
      else if(hi>=0&&!S.H[hi].looted){const n=S.search(hi);kToast(n?'Revistar a casa: '+n+(n>1?' homens':' homem'):'Ninguém livre para revistar a casa');kMarkAt(S.H[hi].x,S.H[hi].z)}else if(hi>=0){kToast('Casa já revistada')}else{S.order(p[0],p[1]);kMarkAt(p[0],p[1])}}}kDrag=null}
// os marcadores por cima das seções (e o da companhia, junto à bandeira): tocar num deles escolhe quem recebe as ordens
const kBV=new THREE.Vector3();
function kBadges(S){const box=document.getElementById('kbad');if(!kBad.length){for(let k=0;k<=K_NSEC;k++){const b=document.createElement('button');b.type='button';if(k===K_NSEC){b.className='cia';b.innerHTML=K_SV(K_IC.k6);b.setAttribute('aria-label','Companhia inteira')}else{b.textContent=K_ROM[k];b.setAttribute('aria-label','Seção '+(k+1))}
      b.dataset.s=k===K_NSEC?-1:k;['pointerdown','pointerup','pointermove'].forEach(function(n){b.addEventListener(n,function(ev){ev.stopPropagation()})});
      b.addEventListener('click',function(){if(!kS||kS.over)return;const s=+b.dataset.s;kS.sel=(s>=0&&kS.sel===s&&kS.man<0)?-1:s;kS.man=-1;kArm=null;kUi()});box.appendChild(b);kBad.push({b:b,x:-9999,y:-9999,on:true})}}
  const W=stage.clientWidth,H=stage.clientHeight,X=new Float32Array(K_NSEC+1),Z=new Float32Array(K_NSEC+1),N=new Int16Array(K_NSEC+1);for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_DOWN||S.sown[i])continue;const k=S.sec[i]<0?K_NSEC:S.sec[i];X[k]+=S.sx[i];Z[k]+=S.sz[i];N[k]++}
  box.classList.toggle('sm',kHalf>24);for(let k=0;k<=K_NSEC;k++){const q=kBad[k];let on=N[k]>0&&!S.over&&(k===K_NSEC||kHalf<46),x=0,y=0;if(on){kBV.set(X[k]/N[k],k===K_NSEC?4.6:2.9,Z[k]/N[k]).project(camK);x=Math.round((kBV.x*.5+.5)*W);y=Math.round((.5-kBV.y*.5)*H);on=kBV.z<1&&x>-20&&x<W+20&&y>30&&y<H+20}
    if(on!==q.on){q.on=on;q.b.style.display=on?'':'none'}if(on&&(x!==q.x||y!==q.y)){q.x=x;q.y=y;q.b.style.transform='translate('+x+'px,'+y+'px)'}}}
// densidade de pixels do cenário igual à das figuras: a cena é desenhada com tantas linhas quantas as figuras têm de
// texels naquela distância (de perto fica tudo em pixels grossos, cenário e homens no mesmo grão)
function kPixScale(h){if(!CFG.pix)return 1;const rows=2*kHalf*K_CW/(2*K_HALF)*.7;return Math.max(.1,Math.min(1,Math.floor(rows/24)*24/Math.max(1,h)))}
// ---------- fumaça, clarões e brasas (v55): pontos que nascem pequenos, crescem, sobem, derivam com o vento e se desfazem
// em pontilhado (no mesmo grão de pixel do resto da cena); os clarões e as brasas são pontos quentes de vida curta
const K_SMAX=800;let kSm=null;
function kSmokeInit(){const g=new THREE.BufferGeometry(),P=new Float32Array(K_SMAX*3),D=new Float32Array(K_SMAX*4),aP=new THREE.BufferAttribute(P,3),aD=new THREE.BufferAttribute(D,4);aP.setUsage(THREE.DynamicDrawUsage);aD.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',aP);g.setAttribute('aD',aD);
  const U={uPx:{value:600}},m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:'attribute vec4 aD;uniform float uPx;varying float vA;varying float vS;varying float vH;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=max(1.0,aD.x*uPx);vA=aD.y;vS=aD.z;vH=aD.w;}',
    fragmentShader:'varying float vA;varying float vS;varying float vH;void main(){vec2 q=gl_PointCoord-0.5;float d=length(q);if(d>0.5)discard;float a=vA*smoothstep(0.5,0.1,d);float th=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(0.06711056,0.00583715))));if(a<th*0.92+0.04)discard;'+
      'vec3 sm=vec3(vS)*(0.8+0.34*(0.5-q.y))*vec3(1.0,0.985,0.96);vec3 ht=vec3(1.0,0.62,0.2)+vec3(0.0,0.36,0.6)*clamp(1.0-d*2.6,0.0,1.0);gl_FragColor=vec4(mix(sm,ht,step(0.5,vH)),1.0);}'}));
  m.frustumCulled=false;m.renderOrder=5;kScene.add(m);kSm={m:m,P:P,D:D,aP:aP,aD:aD,U:U,i:0,V:new Float32Array(K_SMAX*3),Q:new Float32Array(K_SMAX*6)}}
// nasce um ponto: lugar, velocidade, vida, tamanho inicial e final, opacidade, tom de cinza (0 a 1), quente (1 = clarão ou brasa)
function kPuff(x,y,z,vx,vy,vz,life,s0,s1,a0,shade,heat){const k=kSm.i++%K_SMAX,P=kSm.P,V=kSm.V,Q=kSm.Q;P[k*3]=x;P[k*3+1]=y;P[k*3+2]=z;V[k*3]=vx;V[k*3+1]=vy;V[k*3+2]=vz;Q[k*6]=0;Q[k*6+1]=life;Q[k*6+2]=s0;Q[k*6+3]=s1;Q[k*6+4]=a0;Q[k*6+5]=heat?1:0;kSm.D[k*4+2]=shade;kSm.D[k*4+3]=heat?1:0}
function kSmokeStep(dt,pxh){const P=kSm.P,V=kSm.V,Q=kSm.Q,D=kSm.D,dr=Math.exp(-2.6*dt);for(let k=0;k<K_SMAX;k++){const o=k*6,L=Q[o+1];if(L<=0)continue;const t=Q[o]+=dt;if(t>=L){Q[o+1]=0;D[k*4]=0;D[k*4+1]=0;continue}
    const u=t/L,h=Q[o+5];V[k*3]*=dr;V[k*3+2]*=dr;if(!h)V[k*3+1]+=(.35-V[k*3+1])*Math.min(1,dt*1.2);P[k*3]+=(V[k*3]+(h?0:.45*u))*dt;P[k*3+1]+=V[k*3+1]*dt;P[k*3+2]+=(V[k*3+2]+(h?0:.16*u))*dt;D[k*4]=Q[o+2]+(Q[o+3]-Q[o+2])*Math.sqrt(u);D[k*4+1]=Q[o+4]*(h?1-u*u:Math.pow(1-u,1.3))}
  kSm.aP.needsUpdate=true;kSm.aD.needsUpdate=true;kSm.U.uPx.value=pxh}
// o tiro: o clarão na boca do cano, o sopro de fumaça para a frente e a fumacinha da caçoleta
function kShot(x,z,f,pistol){const fx=Math.sin(f),fz=Math.cos(f),mx=x+fx*1.05,mz=z+fz*1.05,my=pistol?1.35:1.42;kPuff(mx,my,mz,fx*2,0,fz*2,.07,.5,.85,1,1,1);kPuff(mx+fx*.3,my,mz+fz*.3,fx*5,0,fz*5,.05,.3,.5,1,1,1);
  const n=pistol?3:6;for(let q=0;q<n;q++){const sp=1.2+Math.random()*3.6,j=.5;kPuff(mx,my,mz,fx*sp+(Math.random()-.5)*j,.15+Math.random()*.5,fz*sp+(Math.random()-.5)*j,2.8+Math.random()*3,.2+Math.random()*.12,.95+Math.random()*.9,.78,.84+Math.random()*.12,0)}
  kPuff(x+fx*.25,1.5,z+fz*.25,(Math.random()-.5)*.4,.9,(Math.random()-.5)*.4,1.6,.12,.5,.6,.9,0)}
const K_HV={};function kHudSet(id,v,box){if(K_HV[id]===v)return;K_HV[id]=v;document.getElementById(id).textContent=v;if(box)document.getElementById(box).hidden=!v}
// volume de um som conforme a distância ao centro da tela e o zoom
function kVol(x,z){return Math.min(1,1/(1+Math.hypot(x-kTx,z-kTz)/16))*Math.max(.35,Math.min(1.3,14/kHalf))}
let kSndT=0,kDrumT=0,kStepV=0,kBell=false;
// sons de fundo da campanha: gemidos dos infectados perto, o tambor e os passos da marcha, os corvos no campo da batalha, o sino da vila
function kSounds(dt,S){kSndT-=dt;if(kSndT<=0){kSndT=1.1+Math.random()*2.2;let n=0,bx=0,bz=0,bd=1e9;for(let i=0;i<S.nZ;i+=3){const st=S.zs[i];if(st>=CampSim.ST.Z_DYING||(S.zin[i]&&!S.H[S.zin[i]-1].open))continue;const d=Math.hypot(S.zx[i]-kTx,S.zz[i]-kTz);if(d<40){n++;if(d<bd){bd=d;bx=S.zx[i];bz=S.zz[i]}}}
    if(n)SND.play('zumbi'+(1+Math.floor(Math.random()*5)),kVol(bx,bz)*Math.min(1,.35+n*.06),.8+Math.random()*.35);
    const cb=Math.hypot(kTx-kCrows.x,kTz-kCrows.z);if(cb<60&&Math.random()<.5)SND.play('corvos',.5*Math.max(0,1-cb/60),0,24);
    if(Math.random()<.12)SND.play('rangido',.16+Math.random()*.12,.8+Math.random()*.3,30);
    if(kMap.real){if(S.cap>=0)kMap.sinos.forEach(function(b){if(!kRung.has(b[2])&&Math.hypot(S.sx[S.cap]-b[0],S.sz[S.cap]-b[1])<75){kRung.add(b[2]);SND.play('sino',.5,1)}})}
    else if(!kBell&&S.cap>=0&&Math.hypot(S.sx[S.cap]-kMap.roadX(-14),S.sz[S.cap]+14)<40){kBell=true;SND.play('sino',.5,1)}}
  // a marcha: quantos andam; o tambor bate o passo se o tamborista estiver de pé
  let mv=0,dr=false;for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_DOWN)continue;if(S.smv[i])mv++;if(S.kind[i]===4)dr=true}const vz=Math.max(.3,Math.min(1.2,14/kHalf))*kVol(S.ccx||0,S.ccz||0);
  kDrumT-=dt;if(mv>20&&dr&&kDrumT<=0){kDrumT=S.run?.3:.555;kDrumN=(kDrumN+1)%8;const k=kDrumN;if(k===7)SND.play('rufo',.35*vz,1.2);else SND.play(k%2?'caixa2':'caixa1',(k%4===0?.6:.32)*vz,1)}
  kThT-=dt;if(kThT<=0){kThT=35+Math.random()*70;const r=Math.random();if(r<.6)SND.play('trovao'+(1+Math.floor(Math.random()*3)),.3+Math.random()*.25,.8+Math.random()*.25);else SND.play('canhao',.3+Math.random()*.2,.7+Math.random()*.2)}
  kCrT-=dt;if(kCrT<=0){kCrT=5+Math.random()*16;SND.play('corvo'+(1+Math.floor(Math.random()*3)),.12+Math.random()*.22,.85+Math.random()*.3)}
  // moscas onde há corpos perto do centro da tela; o coração bate quando há infectados a menos de 14 m de quem está de pé
  let fl=0;for(let i=0;i<S.nC;i+=2){const d=Math.hypot(S.cx[i]-kTx,S.cz[i]-kTz);if(d<14)fl+=1-d/14}let near=0;if(S.ccx!==undefined)near=S.nearestZ(S.ccx,S.ccz,14,0,9)>=0?1:0;kFear+=(near-kFear)*Math.min(1,dt*.6);
  kStepV+=((mv>12?Math.min(1,mv/50):0)-kStepV)*Math.min(1,dt*3);SND.amb({amb_vendaval:.55,amb_assobio:.3,amb_dia:.1,amb_vento:.25,passos:kStepV*.7*vz,moscas:Math.min(.5,fl*.07)*Math.max(.3,Math.min(1.3,14/kHalf)),amb_coracao:kFear*.5})}
let kDrumN=0;
function kToast(t){phaseEl.textContent=t;phaseEl.hidden=false;kToastT=3.2}
// uma obra pronta: a peça entra no cenário
function kWork(x,z,f,t){const g=Cenario.Geo();g.at(x,0,z,f,function(){if(t===0)Cenario.barricadaP(g,Math.round(x*7+z*3));else Cenario.trincheira(g,Math.round(x*5+z*7))});const o=g.out();cenMesh(kWorks,o.P,o.C,CEN_MAT,false)}
// ---------- um quadro
function stepCamp(dt){if(!kReady)return;if(kBakeQ){kBakeStep();return}
  kFpsT+=dt;kFpsN++;if(kFpsT>.5){kFps=Math.round(kFpsN/kFpsT);kFpsT=0;kFpsN=0}
  const S=kS,ST=CampSim.ST,sim=kPause?0:Math.min(dt,.05)*(kSlow?.15:1);if(sim>0)S.step(sim);
  if(kMap.real&&!kGenBusy&&!S.over&&Math.max(Math.abs(S.ax),Math.abs(S.az))>40){kGenBusy=true;kGenT=performance.now();const tok=kTok;kGen(kSnap(S.ax+kOx),kSnap(S.az+kOz),function(m){if(tok!==kTok)return;kGenMs=Math.max(kGenMs,performance.now()-kGenT);kBuildQ={m:m,i:0,g:null}})}
  if(kBuildQ)kBuildStep();kGuide(dt,S);
  let nsh=0;S.events.forEach(function(e){const k=e[0];if(k===1||k===9){if(nsh++<3)SND.shot(k===9,Math.hypot(e[1]-kTx,e[2]-kTz));kShot(e[1],e[2],e[3],k===9)}
    else if(k===2){kFx.puff(new THREE.Vector3(e[1],1.1,e[2]),0x8a1414,5,1.2,.9,.05,9);kSplat(e[1],e[2],.4+Math.random()*.35);for(let q=0;q<3;q++)kSplat(e[1]+(Math.random()-.5)*1.6,e[2]+(Math.random()-.5)*1.6,.08+Math.random()*.16);if(e[3]===1&&Math.random()<.5)SND.play('ossos'+(1+Math.floor(Math.random()*2)),kVol(e[1],e[2])*.7,0,.12);if(e[3]===1)SND.play('corte',kVol(e[1],e[2])*.8,0,.07);if(Math.random()<.3)SND.play('queda',kVol(e[1],e[2])*.5,0,.25)}
    else if(k===5){kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0xa01818,3,1.0,.7,.04,9);for(let q=0;q<2;q++)kSplat(e[1]+(Math.random()-.5)*.8,e[2]+(Math.random()-.5)*.8,.1+Math.random()*.18);if(Math.random()<.35)SND.play('dor',kVol(e[1],e[2])*.7,.9+Math.random()*.2,.6);SND.play('soco'+(1+Math.floor(Math.random()*3)),kVol(e[1],e[2])*.8,0,.08)}else if(k===6)SND.play('zumbi'+(1+Math.floor(Math.random()*3)),kVol(e[1],e[2]),0,.4)
    else if(k===3){kSplat(e[1],e[2],.8+Math.random()*.4)}else if(k===10){kSplat(e[1],e[2],.45+Math.random()*.3);SND.play('queda',kVol(e[1],e[2]),0,.2);if(Math.random()<.2)SND.play('grito',kVol(e[1],e[2])*.6,1,6)}
    else if(k===8){kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0xd8d0c0,2,.7,.3,.03,0);SND.play('zunido',kVol(e[1],e[2])*.6,0,.1)}else if(k===12){kDoors.forEach(function(q){if(q.h===e[1]&&q.d===e[2]){q.at=q.a1;if(e[3]===2){q.m.visible=false;kFx.puff(new THREE.Vector3(q.m.position.x,1,q.m.position.z),0x6a5236,10,1.6,.8,.06,6)}}});SND.door(e[3])}
    else if(k===13){kToast(e[3]===1?'Casa revistada: +'+e[4]+' cartuchos':e[3]===2?'Casa revistada: +'+e[4]+' rações':'Casa revistada: nada de útil');SND.loot()}else if(k===14)kFx.puff(new THREE.Vector3(e[1],1.5,e[2]),0x9ac27a,3,.5,.8,.04,-1);else if(k===15){kToast('Infectados à vista: a companhia parou para atirar');SND.play('rufo',.4,1.1,3)}
    else if(k===7){kWork(e[1],e[2],e[3],e[4]);kFx.puff(new THREE.Vector3(e[1],.4,e[2]),0x8a7350,8,1.2,.9,.07,3)}});
  const hadMan=S.man;S.events.length=0;if(sim>0)kSounds(dt,S);
  // câmera
  const k=Math.min(1,dt*6);kAz+=(kAzT-kAz)*k;kHalf+=(kHalfT-kHalf)*Math.min(1,dt*8);const R=kHalf*CAM_K,ce=Math.cos(K_EL),se=Math.sin(K_EL),sa=Math.sin(kAz),ca=Math.cos(kAz);
  // v56: a câmera é ortográfica e a cena é desenhada na densidade de pixels das figuras (K_CW pixels para cada 2,6 m).
  // Assim um boneco e uma casa são desenhados na mesma grade, com o mesmo grão: de perto, pixels grandes e nítidos em tudo;
  // de longe, a imagem inteira é reduzida de uma vez. A câmera anda de pixel em pixel, para o chão não tremer sob os homens.
  {const PPM=K_CW/(2*K_HALF),asp=Math.max(.2,cv.width/Math.max(1,cv.height)),DR=260,rmax=Math.sqrt((CFG.res>=1080?4.6e6:CFG.res>=720?3.2e6:1.8e6)/asp);let H,hh;
    if(CFG.pix){const rows=2*kHalf*PPM;H=Math.max(64,Math.round(Math.min(rows,rmax)/2)*2);hh=rows<=rmax?H/(2*PPM):kHalf}else{H=cv.height&~1;hh=kHalf}
    const W=Math.max(64,Math.round(H*asp/2)*2),hw=hh*W/H,ppm=H/(2*hh);kPixW=W;kPixH=H;kPix1=Math.abs(ppm-PPM)<PPM*.01;camK.left=-hw;camK.right=hw;camK.top=hh;camK.bottom=-hh;camK.updateProjectionMatrix();
    let px=kTx+DR*sa*ce,py=DR*se,pz=kTz+DR*ca*ce;const ux=-sa*se,uy=ce,uz=-ca*se,s1=1/ppm,a=px*ca-pz*sa,b=px*ux+py*uy+pz*uz,da=a-Math.round(a/s1)*s1,db=b-Math.round(b/s1)*s1;px-=ca*da+ux*db;py-=uy*db;pz-=-sa*da+uz*db;
    camK.position.set(px,py,pz);camK.lookAt(px-sa*ce,py-se,pz-ca*ce);camK.updateMatrixWorld();kScene.fog.near=DR+70;kScene.fog.far=DR+260;
    [kLive,kDead].forEach(function(o){o.U.uToCam.value.set(sa,0,ca);o.U.uFogNear.value=DR+70;o.U.uFogFar.value=DR+260;o.U.uRes.value.set(W,H);o.U.uCell.value=2*K_HALF*ppm});kPpm=ppm}
  // vivos: soldados e infectados
  kFrame++;let n=0,nr=0,nh=0;const L=kLive,SA=kSh.A,RA=kRing.A,HA=kHurt.A,man=S.man;
  for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===ST.S_DEAD)continue;const t=S.st[i],K=S.kind[i];let nm='stand',k=K>=6?Math.floor(S.time*10+i*3)%12:0,face=S.sf[i];
    if(st===ST.S_DYING){if(t<1.2){nm='fall';k=t/1.2*10}else nm='corpse'}else if(st===ST.S_DOWN){nm='down';k=Math.floor(S.time*1.4+i)%3;HA[nh*16+12]=S.sx[i];HA[nh*16+13]=.05;HA[nh*16+14]=S.sz[i];nh++}
    else if(st===ST.S_RISE){if(t<1.3){nm='rise';k=t/1.3*8}}else if(st===ST.S_GRAB){nm='grab';const ph=Math.floor(t*9)%10;k=ph<6?ph:10-ph}
    else if(st===ST.S_MELEE){nm='melee';k=t/CampSim.CLS[K].sw*10}else if(st===ST.S_BUILD){nm='melee';k=Math.floor(t*9)%10}
    else if(st===ST.S_OPEN){if(K===0){nm='kick';k=t/.9*6}else{nm='melee';k=K===3?Math.floor(t*9)%10:t/.6*8}}else if(st===ST.S_HEAL){nm='rise';k=2}
    else if(st===ST.S_DRAG&&S.sth[i]>50){nm='drag';k=Math.floor(S.sph[i]/.7*8)%8;face+=Math.PI}
    else if(S.smv[i]){nm='walk';k=Math.floor(S.sph[i]/1.392*16)%16}else if(st===ST.S_GUARD)nm='guard';else if(st===ST.S_AIM){nm='aim';k=t/.09}else if(st===ST.S_FIRE){nm='fire';k=t/.0625}else if(st===ST.S_LOAD){nm='load';k=t/8*32}
    const sel=i===man||(man<0&&S.sel>=0&&S.sec[i]===S.sel);const nc=kCell(L,n,S.sx[i],S.sz[i],K===7?14:K,nm,k,face,S.shu[i]>0?1.7:sel?1.12:1);SA[n*16+12]=S.sx[i];SA[n*16+13]=.03;SA[n*16+14]=S.sz[i];n++;if(nc>1){SA[n*16+12]=S.sx[i];SA[n*16+13]=-9;SA[n*16+14]=S.sz[i];n++}
    if(sel||K===1){const b=i===man?1.5:1;RA[nr*16]=RA[nr*16+10]=b;RA[nr*16+12]=S.sx[i];RA[nr*16+13]=.04;RA[nr*16+14]=S.sz[i];nr++}}
  for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st===ST.Z_DEAD)continue;const t=S.zt[i],q=S.zq[i];let nm='idle',k=Math.floor(t*2+i)%6;
    if(st===ST.Z_DYING){if(q){if(t<.5){nm='fall2';k=t/.5*8}else nm='corpse2'}else if(t<1.2){nm='fall';k=t/1.2*10}else nm='corpse'}else if(st===ST.Z_HIT){nm='hit';k=t/.6*4}
    else if(st===ST.Z_ATK){if(q){nm='swipe';k=(t/.75*6)%6}else{nm='claw';k=(t/1.5*8)%8}}else if(st===ST.Z_EAT||st===ST.Z_EATW){nm='eat';k=Math.floor(t*4+i)%8}else if(st!==ST.Z_IDLE){nm='walk';k=Math.floor(S.zph[i]/(Math.PI/6))%12}
    kCell(L,n,S.zx[i],S.zz[i],7+S.ztype[i],nm,k,S.zf[i],1);SA[n*16+12]=S.zx[i];SA[n*16+13]=.03;SA[n*16+14]=S.zz[i];n++}
  L.g.instanceCount=n;L.aP.needsUpdate=true;L.aC.needsUpdate=true;kSh.m.count=n;kSh.m.instanceMatrix.needsUpdate=true;kRing.m.count=nr;kRing.m.instanceMatrix.needsUpdate=true;kHurt.m.count=nh;kHurt.m.instanceMatrix.needsUpdate=true;
  // corpos: só entram os novos; se a câmera girou, refaz o lado de todos
  if(Math.abs(kAz-kDeadAz)>.01){kDeadN=0;kDeadAz=kAz}
  if(S.nC>kDeadN){kMiss=false;for(let i=kDeadN;i<S.nC;i++)kCell(kDead,i,S.cx[i],S.cz[i],S.cset[i],S.cpose[i]===16&&S.cset[i]>=7?'corpse2':'corpse',0,S.cf[i],S.ckind[i]===0?.92:1);kDeadN=S.nC;kDead.g.instanceCount=S.nC;kDead.aP.needsUpdate=true;kDead.aC.needsUpdate=true;if(kMiss)kDeadMiss=true}
  // fotografa as figuras encomendadas neste quadro (até 5 ms; mais folgado se o jogo está parado)
  kBakeSome(kPause?12:5,kPause?40:14);
  for(let k=0;k<kRoofs.length;k++){const h=S.H[k];let on=true;for(let i=0;i<S.nS&&on;i++)if(S.sin[i]===k+1&&S.ss[i]<ST.S_DYING)on=false;if(on&&kHalf<11&&h.open){const dx=kTx-h.x,dz=kTz-h.z;if(Math.abs(dx*h.c-dz*h.s)<h.hx+1.5&&Math.abs(dx*h.s+dz*h.c)<h.hz+1.5)on=false}kRoofs[k].visible=on}
  kDoors.forEach(function(q){if(q.a!==q.at){q.a+=(q.at-q.a)*Math.min(1,dt*9);if(Math.abs(q.at-q.a)<.01)q.a=q.at;q.m.rotation.y=q.a}});if(kToastT>0){kToastT-=dt;if(kToastT<=0)phaseEl.hidden=true}
  if(kGroundU)kGroundU.uCl.value.set(S.time*.0035+performance.now()*1e-6,S.time*.0016);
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
  if(kGoal)kGoal.rotation.y=Math.sin(performance.now()*.002)*.2;kFx.step(dt);if(man!==hadMan||(man>=0&&S.ss[man]>=ST.S_DOWN)){if(man>=0&&S.ss[man]>=ST.S_DOWN)S.man=-1;kUi()}
  // onde a companhia está (o lugar do mapa mais perto do capitão)
  let lug='';if(S.cap>=0){let bd=45*45;kMap.lugares.forEach(function(q){const dx=q[1]-S.sx[S.cap],dz=q[2]-S.sz[S.cap],d2=dx*dx+dz*dz;if(d2<bd){bd=d2;lug=q[0]+' · '}});if(!lug&&kMap.real&&kNext)lug='A caminho de '+kNext+' · '}
  kHudSet('kh-place',S.won?'Vitória: Hougoumont':S.over?'A companhia caiu':lug.replace(' · ',''));kHudSet('kh-men',S.alive+'/'+S.nS);kHudSet('kh-wound',S.down,'kh-c-wound');kHudSet('kh-ammo',S.ammo);kHudSet('kh-food',S.food,'kh-c-food');kHudSet('kh-z',S.zAlive);kHudSet('kh-fps',kFps+' qps');
  hud.textContent=(S.won?'Vitória: a companhia chegou a Hougoumont. ':S.over?'A companhia caiu. ':'')+lug+'Homens '+S.alive+'/'+S.nS+(S.down?' · Feridos '+S.down:'')+' · Cartuchos '+S.ammo+(S.food?' · Rações '+S.food:'')+' · Infectados '+S.zAlive+' · '+kFps+' qps'}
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
function kDeco(b,key){const t=b.textContent;b.setAttribute('aria-label',b.getAttribute('aria-label')||t);b.innerHTML=(K_IC[key]?K_SV(K_IC[key]):'')+'<span class="lb">'+t+'</span>'}
// ---------- botões
(function(){document.querySelectorAll('#kform button').forEach(function(b){kDeco(b,b.dataset.f)});document.querySelectorAll('#kord button,#ktempo button,#kman button').forEach(function(b){kDeco(b,b.dataset.o)});document.querySelectorAll('#kfil button').forEach(function(b){kDeco(b,'f'+b.dataset.n)});document.querySelectorAll('#kesp button').forEach(function(b){kDeco(b,'k'+b.dataset.k)});
  kDeco(document.querySelector('#ksel button[data-s="-1"]'),'cia');kDeco(document.getElementById('k-full'),'cheia');kDeco(document.getElementById('k-menu'),'ordens');
  ['men','wound','ammo','food','z'].forEach(function(k){document.getElementById('kh-c-'+k).insertAdjacentHTML('afterbegin',K_SV(K_IC[k]))})})();
(function(){const fs=document.getElementById('kfs'),bf=document.getElementById('k-full'),bm=document.getElementById('k-menu'),bar=document.getElementById('bar-campanha');
  ['pointerdown','pointerup','pointermove'].forEach(function(n){fs.addEventListener(n,function(e){e.stopPropagation()})});
  bf.addEventListener('click',function(){const on=document.body.classList.toggle('kfull');bf.setAttribute('aria-pressed',on);kLabel(bf,on?'Sair':'Tela cheia');bm.hidden=!on;bar.classList.remove('more');kLabel(bm,'Mais');resize()});
  bm.addEventListener('click',function(){const m=bar.classList.toggle('more');kLabel(bm,m?'Menos':'Mais')});
  const kc=document.getElementById('kcard');kc.appendChild(document.getElementById('kman'));['pointerdown','pointerup','pointermove'].forEach(function(n){kc.addEventListener(n,function(e){e.stopPropagation()})});
  document.getElementById('kc-more').addEventListener('click',function(){kMore=!kMore;kCardT=0});document.getElementById('kc-x').addEventListener('click',function(){if(kS){kS.man=-1;kArm=null;kUi()}})})();
(function(){const sel=document.getElementById('ksel');for(let s=0;s<K_NSEC;s++){const b=document.createElement('button');b.dataset.s=s;b.textContent=K_ROM[s];b.setAttribute('aria-label','Seção '+(s+1));b.setAttribute('aria-pressed','false');sel.appendChild(b)}
  sel.addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;kS.sel=+b.dataset.s;kS.man=-1;kArm=null;kUi()});
  document.getElementById('kform').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;kS.setForm(b.dataset.f);kUi()});
  document.getElementById('kfil').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;kS.setRanks(+b.dataset.n);kUi()});
  document.getElementById('kord').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;const o=b.dataset.o;
    if(o==='fogo')kS.fire=!kS.fire;else if(o==='correr')kS.run=!kS.run;else if(o==='ve')kS.turn(Math.PI/4);else if(o==='vd')kS.turn(-Math.PI/4);else if(o==='reunir'){kS.sel=-1;kS.rejoin();kArm=null}else if(o==='parar')kS.halt();kUi()});
  // especialistas: escolhe o próximo homem de pé dessa classe e leva a câmera até ele
  document.getElementById('kesp').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;const S=kS,K=+b.dataset.k,n=S.nS;for(let q=1;q<=n;q++){const i=((S.man<0?-1:S.man)+q+n)%n;if(S.kind[i]===K&&S.ss[i]<CampSim.ST.S_DOWN){S.man=i;kTx=S.sx[i];kTz=S.sz[i];break}}kArm=null;kUi()});
  document.getElementById('kman').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS||kS.man<0)return;const o=b.dataset.o,S=kS;
    if(o==='fila'){S.release(S.man);S.man=-1;kArm=null}else if(o==='barricada'||o==='trincheira')kArm=kArm===o?null:o;else if(o==='ver'){kTx=S.sx[S.man];kTz=S.sz[S.man]}kUi()});
  document.getElementById('ktempo').addEventListener('click',function(e){const b=e.target.closest('button');if(!b||!kS)return;const o=b.dataset.o;
    if(o==='lento')kSlow=!kSlow;else if(o==='pausa')kPause=!kPause;else if(o==='ce')kAzT+=Math.PI/4;else if(o==='cd')kAzT-=Math.PI/4;else if(o==='cap'&&kS.cap>=0){kTx=kS.sx[kS.cap];kTz=kS.sz[kS.cap]}else if(o==='novo')kStart();else if(o==='menu'){location.hash='#menu';return}kUi()})})();
