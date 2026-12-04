// ================= ABA CAMPANHA (protótipo): a companhia num mapa grande, em tempo real =================
// Para caber no celular, as figuras não são desenhadas em 3D uma a uma. Ao abrir a aba, cada tipo (as sete classes da companhia
// e sete infectados) é posto em cada pose e fotografado de oito lados para uma folha de figuras (4096 x 2048); no jogo, cada
// homem, infectado ou corpo é um retângulo virado para a câmera com a figura certa. Todos os vivos saem numa chamada de desenho
// só, todos os corpos noutra; por isso os corpos podem ficar no chão para sempre. O chão é uma textura pintada (Cenario.pinta).
const kScene=new THREE.Scene();kScene.background=new THREE.Color(0x9aa1a3);kScene.fog=new THREE.Fog(0x9aa1a3,80,240);
const kSun=lights(kScene,new THREE.Vector3(0,0,0),40);kSun.castShadow=false;
const camK=new THREE.PerspectiveCamera(30,1,.5,1200),K_EL=.7,K_COLS=41,K_NSET=14,K_HALF=1.3,K_CY=.8,K_ZT=[null,'frances','prussiano','lavrador','camponesa','dama','ferreiro'],K_ZD=[0,1,2,5,7,9,10],K_NSEC=8,
  K_KIND=[null,'capitao','sargento','pioneiro','tambor','cirurgiao','porta'],K_BIG=.65;let K_CW=CFG.figs;
const K_VS='attribute vec3 aPos;attribute vec3 aCell;uniform vec3 uRight;uniform vec3 uUp;uniform vec3 uToCam;uniform float uHalf;uniform float uCy;uniform float uBias;varying vec2 vUv;varying float vTint;varying float vFog;varying float vT;'+
  'void main(){float sc=1.0+aPos.y;vec3 c=vec3(aPos.x,uCy*sc,aPos.z);vec3 wp=c+uRight*(position.x*uHalf*sc)+uUp*(position.y*uHalf*sc);vec4 mv=viewMatrix*vec4(wp,1.0);gl_Position=projectionMatrix*mv;'+
  'vec4 ac=projectionMatrix*(viewMatrix*vec4(aPos.x+uToCam.x*uBias,0.0,aPos.z+uToCam.z*uBias,1.0));gl_Position.z=ac.z/ac.w*gl_Position.w;'+
  'float tz=step(63.5,aCell.x);vT=tz;vUv=(vec2(aCell.x-64.0*tz,aCell.y)+uv*0.984+0.008)/'+K_COLS+'.0;vTint=aCell.z;vFog=-mv.z;}';
const K_FS='uniform sampler2D uMap;uniform sampler2D uMap2;uniform vec3 uFogColor;uniform float uFogNear;uniform float uFogFar;varying vec2 vUv;varying float vTint;varying float vFog;varying float vT;'+
  'void main(){vec4 t=vT<0.5?texture2D(uMap,vUv):texture2D(uMap2,vUv);if(t.a<0.4)discard;t.rgb/=t.a;float f=clamp((vFog-uFogNear)/(uFogFar-uFogNear),0.0,1.0);gl_FragColor=vec4(mix(t.rgb*vTint,uFogColor,f),1.0);}';
let kS=null,kMap=null,kReady=false,kAz=0,kAzT=0,kHalf=15,kHalfT=15,kTx=0,kTz=0,kSlow=false,kPause=false,kRT=null,kLive=null,kDead=null,kSh=null,kRing=null,kHurt=null,kFx=null,kMark=null,kGoal=null,kDeadN=0,kDeadAz=99,kDrag=null,kBakeQ=null,kWorld=null,kWorks=null,kFps=0,kFpsT=0,kFpsN=0,kMarkT=9,kArm=null,kGroundU=null,kCrows=null,kCrowSh=null,kSmokeT=0,kBlood=null,kBloodN=0,kAim=null,kBad=[],kThT=40,kCrT=6,kFear=0,kPoseErr=[],kRes=CFG.res,kRoofs=[],kDoors=[],kToastT=0;
const kBScene=new THREE.Scene(),kBCam=new THREE.OrthographicCamera(-K_HALF,K_HALF,K_HALF,-K_HALF,.1,40);
(function(){const s=lights(kBScene,new THREE.Vector3(0,1,0),4);s.castShadow=false;kBCam.position.set(0,K_CY+12*Math.sin(K_EL),12*Math.cos(K_EL));kBCam.lookAt(0,K_CY,0)})();
window.campZoom=function(v){if(v===undefined)return kHalfT;kHalfT=Math.max(2.4,Math.min(55,v))};
// ---------- a folha de figuras: duas folhas (a companhia; os infectados), cada figura fotografada de oito lados em cada quadro
// de cada animação. As tabelas dizem, para cada tipo, as animações e quantos quadros têm: F = fuzileiro (40 quadros),
// E = as outras classes (22), Z = infectados (29)
function kTab(L){const T={n:0};L.forEach(function(q){T[q[0]]=[T.n,q[1]];T.n+=q[1]});return T}
const K_TF=kTab([['walk',8],['stand',1],['aim',2],['fire',2],['load',8],['melee',4],['guard',1],['grab',2],['kick',2],['fall',3],['corpse',1],['down',2],['rise',2],['drag',2]]),
  K_TE=kTab([['walk',8],['stand',1],['melee',4],['guard',1],['grab',1],['fall',3],['corpse',1],['down',1],['rise',2]]),
  K_TZ=kTab([['walk',8],['idle',2],['claw',4],['swipe',3],['hit',2],['eat',3],['fall',3],['corpse',1],['fall2',2],['corpse2',1]]),K_ALT={aim:'guard',fire:'guard',load:'stand',kick:'melee',drag:'walk'};
function kTabOf(set){return set===0?K_TF:set<7?K_TE:K_TZ}
function kBase(set){return set===0?0:set<7?K_TF.n*8+(set-1)*K_TE.n*8:(set-7)*K_TZ.n*8}
function kStrike(u,name,t){const W=cqWeapon(u),SC=cqScene(name,W.wk||W.cls);if(!SC)throw new Error('sem cena '+name);const cls=cqKey(SC,W),tt=Math.min(SC.T,t);runCQ(u,SC.sold[cls],tt,0,{SC:SC,cls:cls,t:tt})}
// quem arrasta um companheiro: de joelhos dobrados, tronco para a frente, as duas mãos embaixo, à frente (o ferido está diante dele)
function kDragPose(u,ph){poseMarch(u,ph*MARCH_T,false);const b=gaitBody(ph,false);b.tx=(b.tx||0)+.85;b.ry=(b.ry||0)-.2;b.lkx=(b.lkx||0)+.75;b.rkx=(b.rkx||0)+.55;b.lhx=(b.lhx||0)-.75;b.rhx=(b.rhx||0)-.35;b.hx=-.5;b.hy=0;b.hz=0;setBody(u,b);
  if(u.shako)u.shako.matrix.identity();fBegin(u);H1.set(-.17,-.38,.4);ikN(u.RA,H1,-1,null,0);H2.set(.17,-.38,.4);ikN(u.LA,H2,1,null,0)}
// os quadros de cada tipo: [animação, quadro, pose, pose de reserva]. As quedas vêm por último (mexem nas armas)
function kPoses(set){const T2=2*Math.PI,F=[],add=function(nm,n,fn,fb){for(let k=0;k<n;k++)(function(k){F.push([nm,k,function(u){fn(u,k)},fb])})(k)};let T1=0,Tm=0;
  const mortes=function(){add('rise',2,function(u,k){if(!k)Tm=soldDeathDemo(u,'morte2',0);soldDeathDemo(u,'morte2',Tm*[.62,.34][k])});add('down',set===0?2:1,function(u,k){soldDeathDemo(u,'morte2',k?Tm*.93:Tm+.03)});
    add('fall',3,function(u,k){if(!k)T1=soldDeathDemo(u,'morte1',0);soldDeathDemo(u,'morte1',T1*[.25,.5,.75][k])});add('corpse',1,function(u){soldDeathDemo(u,'morte1',T1+.03)})};
  if(set===0){const st=function(u){poseStand(u,0)},by=function(u){poseBayonet(u,.95)};add('walk',8,function(u,k){poseMarch(u,k/8*MARCH_T,false)});add('stand',1,st);
    add('aim',2,function(u,k){if(k)poseAim(u,0,9);else poseRaise(u,.55)},function(u){poseAim(u,0,9)});add('fire',2,function(u,k){poseAim(u,0,k?.22:.04)});add('load',8,function(u,k){poseReload(u,RT*(k+.5)/8)},st);
    add('melee',4,function(u,k){poseBayonet(u,[.55,.95,1.35,1.85][k])});add('guard',1,function(u){kStrike(u,'bloqueio',.5)},function(u){poseBayonet(u,.5)});add('grab',2,function(u,k){runTL(u,HURT_S.dano1[0],HURT_S.dano1[1]*[.3,.6][k])});
    add('kick',2,function(u,k){kStrike(u,'chute1',GP_H*[.6,.95][k])},by);add('drag',2,function(u,k){kDragPose(u,[.25,.75][k])},st);mortes();return {mk:function(p){return unit(false,p,GH,{})},f:F}}
  if(set<7){const K=K_KIND[set],cap=set===1,ban=set===6,st=cap?function(u){poseOfficer(u,0)}:ban?function(u){poseEnsign(u,0)}:function(u){poseFig(u,0,'idle')};
    add('walk',8,function(u,k){const t=k/8*MARCH_T;if(cap)poseMarchOff(u,t,false);else if(ban)poseMarchEn(u,t,false);else poseFig(u,t,'march')});add('stand',1,st);
    add('melee',4,function(u,k){kStrike(u,'golpe1',GP_H*[.35,.65,.95,1.2][k])},st);add('guard',1,function(u){kStrike(u,'bloqueio',.5)},st);add('grab',1,function(u){kStrike(u,'agarrao1',1.2)},st);if(!ban)mortes();
    return {mk:function(p){return unit(false,p,GH,cap?{kind:'capitao',officer:true}:{kind:K})},f:F}}
  const zi=set-7,kd=K_ZD[zi],k2=K_ZD[(zi+3)%7],KN={ry:.5,rz:0,tx:1.05,hx:-.55,hz:0,lsx:-1.3,lsz:0,lex:-.5,rsx:-1.3,rsz:0,rex:-.5,lhx:-.25,lkx:1.75,rhx:-.4,rkx:1.8,rrz:0},R=function(u){zArmReset(u)};
  add('walk',8,function(u,k){R(u);zWalk(u,k/8*T2)});add('idle',2,function(u,k){R(u);zIdle(u,k*1.5)});add('claw',4,function(u,k){R(u);zClaw(u,k*.1745)});add('swipe',3,function(u,k){R(u);zSwipe(u,[.1,.26,.42][k])},function(u){R(u);zClaw(u,.3)});
  add('hit',2,function(u,k){R(u);zdPoseZ(u,ZHIT[1],k?.4:.15)});add('eat',3,function(u,k){R(u);setZ(u,ZP(Object.assign({},KN,[{},{tx:1.2,hx:-.3,lex:-.9,rex:-.2},{tx:.95,hx:-.75,lex:-.2,rex:-.9}][k])))});
  add('fall2',2,function(u,k){R(u);zDeath(u,k2,ZDEATH[k2].T*[.35,.7][k])});add('corpse2',1,function(u){zDeath(u,k2,ZDEATH[k2].T+1.5)});add('fall',3,function(u,k){R(u);zDeath(u,kd,ZDEATH[kd].T*[.25,.45,.7][k])});add('corpse',1,function(u){zDeath(u,kd,ZDEATH[kd].T+1.5)});
  return {mk:function(p){const u=unit(true,p,GH,K_ZT[zi]?{zvar:K_ZT[zi],zcor:zi%3}:{zShako:true});u.ph=0;return u},f:F}}
function kBakeSet(set){const P=kPoses(set),T=kTabOf(set),piv=grp(kBScene),u=P.mk(piv),bs=set===6?1+K_BIG:1;kBCam.left=-K_HALF*bs;kBCam.right=K_HALF*bs;kBCam.top=K_HALF*bs;kBCam.bottom=-K_HALF*bs;kBCam.updateProjectionMatrix();kBCam.position.set(0,K_CY*bs+12*Math.sin(K_EL),12*Math.cos(K_EL));kBCam.lookAt(0,K_CY*bs,0);
  for(let fi=0;fi<P.f.length;fi++){const q=P.f[fi],pose=T[q[0]][0]+q[1];try{q[2](u)}catch(e){kPoseErr.push(set+'/'+q[0]+q[1]+': '+e.message);try{(q[3]||function(){})(u)}catch(e2){kPoseErr.push(set+'/'+q[0]+' (reserva): '+e2.message)}}
    if(u.hair)syncHair(u);u.fig.position.set(-u.root.position.x,0,-u.root.position.z);
    const rt=kRT[set<7?0:1];for(let d=0;d<8;d++){piv.rotation.y=d*Math.PI/4;const cell=kBase(set)+pose*8+d,x=(cell%K_COLS)*K_CW,y=Math.floor(cell/K_COLS)*K_CW;rt.viewport.set(x,y,K_CW,K_CW);rt.scissor.set(x,y,K_CW,K_CW);rt.scissorTest=true;renderer.setRenderTarget(rt);renderer.render(kBScene,kBCam)}}
  kBScene.remove(piv);renderer.setRenderTarget(null)}
function kBakeStart(){if(kRT)kRT.forEach(function(r){r.dispose()});K_CW=CFG.figs;const mk=function(){const r=new THREE.WebGLRenderTarget(K_COLS*K_CW,K_COLS*K_CW,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});r.texture.generateMipmaps=false;return r};kRT=[mk(),mk()];
  const oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0x000000,0);kRT.forEach(function(r){renderer.setRenderTarget(r);renderer.clear()});renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);kBakeQ={i:0,oc:oc,oa:oa};kPoseErr.length=0;
  if(kLive)[kLive,kDead].forEach(function(o){o.U.uMap.value=kRT[0].texture;o.U.uMap2.value=kRT[1].texture})}
// pronta a folha: liga os níveis reduzidos (uma última foto em cada folha faz o three.js gerá-los)
function kBakeEnd(){kRT.forEach(function(r,k){r.texture.generateMipmaps=true;r.viewport.set(0,0,1,1);r.scissor.set(0,0,1,1);r.scissorTest=true;renderer.setRenderTarget(r);renderer.render(kBScene,kBCam)});renderer.setRenderTarget(null)
  // as folhas já não precisam da memória de profundidade (só servia para fotografar): devolve-a ao aparelho
  try{const gl=renderer.getContext();kRT.forEach(function(r){const pr=renderer.properties.get(r);if(pr&&pr.__webglDepthbuffer&&pr.__webglFramebuffer){gl.bindFramebuffer(gl.FRAMEBUFFER,pr.__webglFramebuffer);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,null);gl.deleteRenderbuffer(pr.__webglDepthbuffer);pr.__webglDepthbuffer=null}});gl.bindFramebuffer(gl.FRAMEBUFFER,null)}catch(e){}}
function kBakeStep(){const q=kBakeQ;if(!q)return true;renderer.setClearColor(0x000000,0);kBakeSet(q.i);renderer.setClearColor(q.oc,q.oa);q.i++;busyEl.hidden=false;busyEl.textContent='Preparando as tropas… '+q.i+'/'+K_NSET;
  if(q.i>=K_NSET){kBakeEnd();kBakeQ=null;busyEl.hidden=true;busyEl.textContent='Esculpindo os modelos…';if(kPoseErr.length)console.warn('poses com falha: '+kPoseErr.join(' | '));return true}return false}
// ---------- as malhas de figuras: um retângulo por unidade (aPos = lugar; aCell = coluna, linha e brilho)
function kSprites(max,bias){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
  const P=new Float32Array(max*3),C=new Float32Array(max*3),aP=new THREE.InstancedBufferAttribute(P,3),aC=new THREE.InstancedBufferAttribute(C,3);aP.setUsage(THREE.DynamicDrawUsage);aC.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aPos',aP);g.setAttribute('aCell',aC);g.instanceCount=0;
  const U={uMap:{value:kRT[0].texture},uMap2:{value:kRT[1].texture},uRight:{value:new THREE.Vector3(1,0,0)},uUp:{value:new THREE.Vector3(0,1,0)},uToCam:{value:new THREE.Vector3(0,0,1)},uHalf:{value:K_HALF},uCy:{value:K_CY},uBias:{value:bias},
    uFogColor:{value:new THREE.Color(0x9aa1a3)},uFogNear:{value:80},uFogFar:{value:240}},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:K_VS,fragmentShader:K_FS}));m.frustumCulled=false;kScene.add(m);
  return {m:m,g:g,P:P,C:C,aP:aP,aC:aC,U:U,n:0}}
function kFlat(geo,max,color,op){const A=new Float32Array(max*16),m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:op,depthWrite:false}),max);m.instanceMatrix=new THREE.InstancedBufferAttribute(A,16);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<max;i++){A[i*16]=A[i*16+5]=A[i*16+10]=A[i*16+15]=1}m.count=0;m.frustumCulled=false;kScene.add(m);return {m:m,A:A}}
function kCell(o,i,x,z,set,nm,k,face,tint){let big=set===6;if(big&&(nm==='fall'||nm==='corpse'||nm==='down'||nm==='rise')){set=0;big=false}const T=kTabOf(set);let q=T[nm];if(!q)q=T[K_ALT[nm]]||T.stand||T.idle;
  const pose=q[0]+Math.min(q[1]-1,Math.max(0,k|0)),d=((Math.round((face-kAz)/(Math.PI/4))%8)+8)%8,cell=kBase(set)+pose*8+d;o.P[i*3]=x;o.P[i*3+1]=big?K_BIG:0;o.P[i*3+2]=z;o.C[i*3]=cell%K_COLS+(set<7?0:64);o.C[i*3+1]=Math.floor(cell/K_COLS);o.C[i*3+2]=tint}
// ---------- o chão: a textura pintada num quadrado, com um grão fino por cima (para não ficar borrado de perto), e um
// plano liso em volta até a névoa
function kGround(){const N=2048,E=kMap.text,D=kMap.pinta(N),tex=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);tex.needsUpdate=true;
  // ladrilho de detalhe (256 pontos sobre 2,2 m): R = folhas de capim, G = grão de terra e pedrinhas, B = manchas largas
  const dn=256,dd=new Uint8Array(dn*dn*4),fr=new Float32Array(dn*dn).fill(.5),fs=new Float32Array(dn*dn);let sd=12345;const rn=function(){sd=(sd*1103515245+12345)>>>0;return (sd>>>8)/16777216};
  for(let k=0;k<3400;k++){let x=rn()*dn,y=rn()*dn;const a=(rn()-.5)*1.5+(rn()<.5?0:Math.PI),len=5+rn()*11,v=(rn()<.5?-1:1)*(.16+rn()*.3),cx=Math.sin(a),cy=Math.cos(a);for(let q=0;q<len;q++){const i=((x|0)%dn+dn)%dn,j=((y|0)%dn+dn)%dn;fr[j*dn+i]=Math.max(0,Math.min(1,fr[j*dn+i]+v*(1-q/len*.6)));x+=cx;y+=cy}}
  for(let i=0;i<dn*dn;i++)fs[i]=.38+rn()*.24;for(let k=0;k<120;k++){const cx=rn()*dn,cy=rn()*dn,r=1.5+rn()*3.5,v=.25+rn()*.3;for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const d=Math.hypot(x,y*1.2);if(d>r+1)continue;const i=(((cx+x)|0)%dn+dn)%dn,j=(((cy+y)|0)%dn+dn)%dn;fs[j*dn+i]=d>r?.22:.5+v*(1-d/r*.5)-(y>0?.12:0)}}
  for(let j=0;j<dn;j++)for(let i=0;i<dn;i++){const P=8,L=dn/P,a=i/L,b=j/L,i0=Math.floor(a),j0=Math.floor(b),fx=a-i0,fz=b-j0,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz),h=function(p,q){let t=(((p%P+P)%P)*374761393+((q%P+P)%P)*668265263)>>>0;t=((t^(t>>>13))*1274126177)>>>0;return ((t^(t>>>16))>>>0)/4294967296},o=(j*dn+i)*4;
      dd[o]=fr[j*dn+i]*255;dd[o+1]=fs[j*dn+i]*255;dd[o+2]=(h(i0,j0)*(1-u)*(1-v)+h(i0+1,j0)*u*(1-v)+h(i0,j0+1)*(1-u)*v+h(i0+1,j0+1)*u*v)*255;dd[o+3]=255}
  const det=new THREE.DataTexture(dd,dn,dn,THREE.RGBAFormat);det.wrapS=det.wrapT=THREE.RepeatWrapping;det.magFilter=THREE.LinearFilter;det.minFilter=THREE.LinearMipmapLinearFilter;det.generateMipmaps=true;det.anisotropy=tex.anisotropy;det.needsUpdate=true;
  const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.95,metalness:0});mat.onBeforeCompile=function(sh){kGroundU=sh.uniforms;sh.uniforms.uCl={value:new THREE.Vector2()};sh.uniforms.uDet={value:det};sh.uniforms.uDetRep={value:2*E/2.2};
    sh.fragmentShader='uniform sampler2D uDet;uniform float uDetRep;uniform vec2 uCl;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float cl=texture2D(uDet,vUv*0.55+uCl).b;diffuseColor.rgb*=mix(1.0,0.6,smoothstep(0.46,0.72,cl));vec4 dt=texture2D(uDet,vUv*uDetRep);float dl=texture2D(uDet,vUv*uDetRep*0.19).b;diffuseColor.rgb*=mix(0.66+0.68*dt.g,0.62+0.76*dt.r,texelColor.a)*(0.9+0.2*dl);diffuseColor.a=1.0;')};
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-E,0,-E,E,0,-E,E,0,E,-E,0,E],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,3,2,0,2,1]);
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;kScene.add(m);
  {const cn=128,cd=new Uint8Array(cn*cn*4),CB=[[125,122,114],[142,138,128],[109,106,99],[153,148,138]],hh=function(a,b){let h=(a*374761393+b*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296};
    for(let j=0;j<cn;j++)for(let i=0;i<cn;i++){const r=Math.floor(j/32),xo=(i+(r&1)*16)%cn,c=Math.floor(xo/32),fx=xo%32-16,fy=j%32-16,k=hh(c+3,r+7),col=CB[Math.floor(k*4)],e=Math.max(Math.abs(fx)-10+hh(c,r)*3,Math.abs(fy)-10+hh(r,c)*3),
        v=(e>4.2?.5:e>2.8?.74:1)*(.8+.22*hh(r*5+1,c*3))*(.95+.1*hh(i,j))*.86,o=(j*cn+i)*4;cd[o]=col[0]*v;cd[o+1]=col[1]*v;cd[o+2]=col[2]*v;cd[o+3]=255}
    const ct=new THREE.DataTexture(cd,cn,cn,THREE.RGBAFormat);ct.wrapS=ct.wrapT=THREE.RepeatWrapping;ct.magFilter=THREE.LinearFilter;ct.minFilter=THREE.LinearMipmapLinearFilter;ct.generateMipmaps=true;ct.anisotropy=tex.anisotropy;ct.needsUpdate=true;
    const P=[],U=[],Nn=[],I=[],rx=kMap.roadX,hw=1.42;let nv=0;for(let z=-E;z<=E;z+=2){const x=rx(z),sl=rx(z+.5)-rx(z-.5),cs=1/Math.sqrt(1+sl*sl),ox=hw*cs,oz=-hw*sl*cs;P.push(x-ox,.012,z-oz,x+ox,.012,z+oz);U.push(0,z/1.7,2*hw/1.7,z/1.7);Nn.push(0,1,0,0,1,0);
      if(nv){I.push(nv-2,nv,nv+1,nv-2,nv+1,nv-1)}nv+=2}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));rg.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));rg.setIndex(I);
    const rm=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:ct,roughness:.95,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));rm.frustumCulled=false;kScene.add(rm)}
  const f=kMap.fundo,g2=new THREE.PlaneGeometry(2400,2400);g2.rotateX(-Math.PI/2);const m2=new THREE.Mesh(g2,new THREE.MeshStandardMaterial({color:new THREE.Color(f[0],f[1],f[2]),roughness:.95,metalness:0}));m2.position.y=-.03;kScene.add(m2)}
// ---------- começar (ou recomeçar) a campanha
function kStart(){if(!kMap){kMap=Cenario.mapaCampanha();kWorld=grp(kScene);kGround();kMap.chunks.forEach(function(c){cenMesh(kWorld,c.P,c.C,CEN_MAT,false)});
    // os corvos sobre o campo da batalha: corpo, cabeça e bico, cauda em leque e asas de dois segmentos que batem
    {const cg=new THREE.BufferGeometry(),NV=9*10*3,col=new Float32Array(NV*3),CC=[[.075,.075,.09],[.075,.075,.09],[.06,.06,.07],[.3,.29,.27],[.1,.1,.125],[.085,.085,.1],[.055,.055,.065],[.1,.1,.125],[.085,.085,.1],[.055,.055,.065]];
      for(let b=0;b<9;b++)for(let t=0;t<10;t++)for(let v=0;v<3;v++){const o=((b*10+t)*3+v)*3,k=.85+.3*((b*7+t*3)%5)/5;col[o]=CC[t][0]*k;col[o+1]=CC[t][1]*k;col[o+2]=CC[t][2]*k}
      cg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NV*3),3));cg.setAttribute('color',new THREE.BufferAttribute(col,3));const cm=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));cm.frustumCulled=false;kScene.add(cm);kCrows={g:cg,x:kMap.roadX(30)+6,z:30}}
    kMap.casas.forEach(function(c){kRoofs.push(cenMesh(kWorld,c.roof.P,c.roof.C,CEN_MAT,false));c.portas.forEach(function(q,di){if(q.sem)return;const g=Cenario.Geo();Cenario.folhaPorta(g,q.w,q.h,q.cor);const o=g.out(),m=cenMesh(kWorld,o.P,o.C,CEN_MAT,false),a0=Math.atan2(-q.tz,q.tx);let a1=a0+1.9;if(Math.cos(a1)*q.nx-Math.sin(a1)*q.nz<0)a1=a0-1.9;
        m.position.set(q.hx,0,q.hz);m.rotation.y=a0;kDoors.push({m:m,h:kMap.casas.indexOf(c),d:di,a0:a0,a1:a1,a:a0,at:a0})})});
    const gm=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,7,6),M(0x3a3530));gm.position.set(kMap.goal[0],3.5,kMap.goal[1]);kScene.add(gm);const fl=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.3,.05),M(0xb5312b));fl.position.set(kMap.goal[0]+1.15,6.2,kMap.goal[1]);kScene.add(fl);kGoal=fl;kFx=FX(kScene)}
  if(!kRT)kBakeStart();
  if(!kLive){kLive=kSprites(CampSim.MAXS+CampSim.MAXZ,.45);kDead=kSprites(CampSim.MAXC,1.1);const c=new THREE.CircleGeometry(.3,8);c.rotateX(-Math.PI/2);kSh=kFlat(c,CampSim.MAXS+CampSim.MAXZ,0x000000,.24);
    const r=new THREE.RingGeometry(.36,.46,10);r.rotateX(-Math.PI/2);kRing=kFlat(r,CampSim.MAXS,0xe8c860,.9);const r2=new THREE.RingGeometry(.5,.62,12);r2.rotateX(-Math.PI/2);kHurt=kFlat(r2,CampSim.MAXS,0xd23a2a,.9);
    const mk=new THREE.RingGeometry(.8,1.0,16);mk.rotateX(-Math.PI/2);kMark=new THREE.Mesh(mk,new THREE.MeshBasicMaterial({color:0xe8c860,transparent:true,opacity:.9,depthWrite:false}));kMark.visible=false;kScene.add(kMark);
    // sangue no chão: manchas que ficam (as mais antigas somem quando passam de 900)
    const bg=new THREE.CircleGeometry(1,7);bg.rotateX(-Math.PI/2);kBlood=kFlat(bg,900,0x4a0b0b,.8);const cs=new THREE.CircleGeometry(.55,7);cs.rotateX(-Math.PI/2);kCrowSh=kFlat(cs,9,0x000000,.2);
    // a mira da ordem (tocar e segurar): a barra tem a largura da formação e a seta mostra a frente
    kAim=new THREE.Group();const am=new THREE.MeshBasicMaterial({color:0xe8c860,transparent:true,opacity:.8,depthWrite:false,depthTest:false,side:THREE.DoubleSide}),bar=new THREE.Mesh(new THREE.PlaneGeometry(1,.45),am);bar.rotation.x=-Math.PI/2;kAim.add(bar);kAim.bar=bar;
    const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.Float32BufferAttribute([-.75,0,1.0,.75,0,1.0,0,0,2.6,-.26,0,.25,.26,0,.25,.26,0,1.0,-.26,0,.25,.26,0,1.0,-.26,0,1.0],3));kAim.add(new THREE.Mesh(ag,am));kAim.visible=false;kAim.position.y=.1;kAim.renderOrder=9;kScene.add(kAim)}
  if(kWorks)kScene.remove(kWorks);kWorks=grp(kScene);
  kS=CampSim({half:kMap.half,seed:1+Math.floor(Math.random()*9999),goal:kMap.goal,obst:kMap.obst,casas:kMap.casas});CampSim.indoors(kS,kMap.casas,K_ZT.length);kDoors.forEach(function(q){q.a=q.at=q.a0;q.m.rotation.y=q.a0;q.m.visible=true});CampSim.company(kS,kMap.start[0],kMap.start[1],Math.PI,K_NSEC);
  kMap.hordes.forEach(function(h){CampSim.horde(kS,h[0],h[1],h[2],h[3],K_ZT.length,h[4])});kMap.feasts.forEach(function(f){CampSim.feast(kS,f[0],f[1],f[2],f[3],K_ZT.length,[0])});
  kBloodN=0;kBlood.m.count=0;for(let i=0;i<kS.nC;i++)for(let q=0;q<3;q++)kSplat(kS.cx[i]+(Math.random()-.5)*1.2,kS.cz[i]+(Math.random()-.5)*1.2,.25+Math.random()*.55);
  kBell=false;kDeadN=0;kDead.n=0;kDead.g.instanceCount=0;kDeadAz=99;kTx=kMap.start[0];kTz=kMap.start[1]-6;kAz=kAzT=0;kHalf=kHalfT=15;kSlow=false;kPause=false;kArm=null;kReady=true;kUi()}
function kUi(){if(!kS)return;const S=kS,man=S.man;press(document.getElementById('kform'),document.querySelector('#kform button[data-f="'+S.form+'"]'));document.querySelectorAll('#ksel button').forEach(function(b){b.setAttribute('aria-pressed',(man<0&&+b.dataset.s===S.sel)?'true':'false')});kBad.forEach(function(q){q.b.setAttribute('aria-pressed',(man<0&&+q.b.dataset.s===S.sel)?'true':'false')});document.querySelectorAll('#kfil button').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.n===S.ranks?'true':'false')});
  document.getElementById('k-fogo').setAttribute('aria-pressed',S.fire);document.getElementById('k-correr').setAttribute('aria-pressed',S.run);document.getElementById('k-lento').setAttribute('aria-pressed',kSlow);const p=document.getElementById('k-pausa');p.setAttribute('aria-pressed',kPause);kLabel(p,kPause?'Continuar':'Pausar');
  const km=document.getElementById('kman');km.hidden=man<0;if(man>=0){const K=S.kind[man],pio=K===CampSim.K.PIO;document.getElementById('kman-t').textContent=CampSim.NAMES[K]+' · vida '+Math.max(0,S.shp[man])+'/'+CampSim.CLS[K].hp;document.getElementById('k-barr').hidden=!pio;document.getElementById('k-trin').hidden=!pio;
    document.getElementById('k-barr').setAttribute('aria-pressed',kArm==='barricada');document.getElementById('k-trin').setAttribute('aria-pressed',kArm==='trincheira')}
  document.querySelectorAll('#kesp button').forEach(function(b){b.setAttribute('aria-pressed',(man>=0&&S.kind[man]===+b.dataset.k)?'true':'false')})}
// o ponto do plano de altura h (o chão, se não vier) debaixo de um ponto da tela
function kRay(cx,cy,h){const r=stage.getBoundingClientRect(),nx=((cx-r.left)/r.width)*2-1,ny=1-((cy-r.top)/r.height)*2,a=r.width/r.height,t=Math.tan(15*Math.PI/180),ce=Math.cos(K_EL),se=Math.sin(K_EL),sa=Math.sin(kAz),ca=Math.cos(kAz),R=kHalf*CAM_K,
    C=[kTx+R*sa*ce,R*se,kTz+R*ca*ce],d=[-sa*ce+ca*nx*t*a-sa*se*ny*t,-se+ce*ny*t,-ca*ce-sa*nx*t*a-ca*se*ny*t],k=((h||0)-C[1])/d[1];return [C[0]+d[0]*k,C[2]+d[2]*k]}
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
    else{const q=kRay(e.clientX,e.clientY,.9),i=S.pick(q[0],q[1],Math.max(.55,kHalf*.05)),hi=i<0?S.houseAt(p[0],p[1]):-1;if(i>=0){S.man=i;kArm=null;kUi()}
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
function kPixScale(h){if(!CFG.pix)return 1;const rows=2*kHalf*K_CW/(2*K_HALF);return Math.max(.1,Math.min(1,Math.round(rows/36)*36/Math.max(1,h)))}
const K_HV={};function kHudSet(id,v,box){if(K_HV[id]===v)return;K_HV[id]=v;document.getElementById(id).textContent=v;if(box)document.getElementById(box).hidden=!v}
// volume de um som conforme a distância ao centro da tela e o zoom
function kVol(x,z){return Math.min(1,1/(1+Math.hypot(x-kTx,z-kTz)/16))*Math.max(.35,Math.min(1.3,14/kHalf))}
let kSndT=0,kDrumT=0,kStepV=0,kBell=false;
// sons de fundo da campanha: gemidos dos infectados perto, o tambor e os passos da marcha, os corvos no campo da batalha, o sino da vila
function kSounds(dt,S){kSndT-=dt;if(kSndT<=0){kSndT=1.1+Math.random()*2.2;let n=0,bx=0,bz=0,bd=1e9;for(let i=0;i<S.nZ;i+=3){const st=S.zs[i];if(st>=CampSim.ST.Z_DYING||(S.zin[i]&&!S.H[S.zin[i]-1].open))continue;const d=Math.hypot(S.zx[i]-kTx,S.zz[i]-kTz);if(d<40){n++;if(d<bd){bd=d;bx=S.zx[i];bz=S.zz[i]}}}
    if(n)SND.play('zumbi'+(1+Math.floor(Math.random()*5)),kVol(bx,bz)*Math.min(1,.35+n*.06),.8+Math.random()*.35);
    const cb=Math.hypot(kTx-kMap.roadX(30)-8,kTz-30);if(cb<60&&Math.random()<.5)SND.play('corvos',.5*Math.max(0,1-cb/60),0,24);
    if(Math.random()<.12)SND.play('rangido',.16+Math.random()*.12,.8+Math.random()*.3,30);
    if(!kBell&&S.cap>=0&&Math.hypot(S.sx[S.cap]-kMap.roadX(-14),S.sz[S.cap]+14)<40){kBell=true;SND.play('sino',.5,1)}}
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
  let nsh=0;S.events.forEach(function(e){const k=e[0];if(k===1||k===9){if(nsh++<3)SND.shot(k===9,Math.hypot(e[1]-kTx,e[2]-kTz));const p=new THREE.Vector3(e[1]+Math.sin(e[3])*1.0,1.4,e[2]+Math.cos(e[3])*1.0);kFx.puff(p,0xffd060,2,1.0,.08,.07,0);kFx.puff(p,0xf0ece4,k===9?2:4,.5,k===9?1:1.5,k===9?.09:.12,0)}
    else if(k===2){kFx.puff(new THREE.Vector3(e[1],1.1,e[2]),0x8a1414,5,1.2,.9,.05,9);kSplat(e[1],e[2],.4+Math.random()*.35);for(let q=0;q<3;q++)kSplat(e[1]+(Math.random()-.5)*1.6,e[2]+(Math.random()-.5)*1.6,.08+Math.random()*.16);if(e[3]===1&&Math.random()<.5)SND.play('ossos'+(1+Math.floor(Math.random()*2)),kVol(e[1],e[2])*.7,0,.12);if(e[3]===1)SND.play('corte',kVol(e[1],e[2])*.8,0,.07);if(Math.random()<.3)SND.play('queda',kVol(e[1],e[2])*.5,0,.25)}
    else if(k===5){kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0xa01818,3,1.0,.7,.04,9);for(let q=0;q<2;q++)kSplat(e[1]+(Math.random()-.5)*.8,e[2]+(Math.random()-.5)*.8,.1+Math.random()*.18);if(Math.random()<.35)SND.play('dor',kVol(e[1],e[2])*.7,.9+Math.random()*.2,.6);SND.play('soco'+(1+Math.floor(Math.random()*3)),kVol(e[1],e[2])*.8,0,.08)}else if(k===6)SND.play('zumbi'+(1+Math.floor(Math.random()*3)),kVol(e[1],e[2]),0,.4)
    else if(k===3){kSplat(e[1],e[2],.8+Math.random()*.4)}else if(k===10){kSplat(e[1],e[2],.45+Math.random()*.3);SND.play('queda',kVol(e[1],e[2]),0,.2);if(Math.random()<.2)SND.play('grito',kVol(e[1],e[2])*.6,1,6)}
    else if(k===8){kFx.puff(new THREE.Vector3(e[1],1.2,e[2]),0xd8d0c0,2,.7,.3,.03,0);SND.play('zunido',kVol(e[1],e[2])*.6,0,.1)}else if(k===12){kDoors.forEach(function(q){if(q.h===e[1]&&q.d===e[2]){q.at=q.a1;if(e[3]===2){q.m.visible=false;kFx.puff(new THREE.Vector3(q.m.position.x,1,q.m.position.z),0x6a5236,10,1.6,.8,.06,6)}}});SND.door(e[3])}
    else if(k===13){kToast(e[3]===1?'Casa revistada: +'+e[4]+' cartuchos':e[3]===2?'Casa revistada: +'+e[4]+' rações':'Casa revistada: nada de útil');SND.loot()}else if(k===14)kFx.puff(new THREE.Vector3(e[1],1.5,e[2]),0x9ac27a,3,.5,.8,.04,-1)
    else if(k===7){kWork(e[1],e[2],e[3],e[4]);kFx.puff(new THREE.Vector3(e[1],.4,e[2]),0x8a7350,8,1.2,.9,.07,3)}});
  const hadMan=S.man;S.events.length=0;if(sim>0)kSounds(dt,S);
  // câmera
  const k=Math.min(1,dt*6);kAz+=(kAzT-kAz)*k;kHalf+=(kHalfT-kHalf)*Math.min(1,dt*8);const R=kHalf*CAM_K,ce=Math.cos(K_EL),se=Math.sin(K_EL),sa=Math.sin(kAz),ca=Math.cos(kAz);
  camK.position.set(kTx+R*sa*ce,R*se,kTz+R*ca*ce);camK.lookAt(kTx,0,kTz);kScene.fog.near=R+70;kScene.fog.far=R+260;
  [kLive,kDead].forEach(function(o){o.U.uRight.value.set(ca,0,-sa);o.U.uUp.value.set(-sa*se,ce,-ca*se);o.U.uToCam.value.set(sa,0,ca);o.U.uFogNear.value=R+70;o.U.uFogFar.value=R+260});
  // vivos: soldados e infectados
  let n=0,nr=0,nh=0;const L=kLive,SA=kSh.A,RA=kRing.A,HA=kHurt.A,man=S.man;
  for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st===ST.S_DEAD)continue;const t=S.st[i],K=S.kind[i];let nm='stand',k=0,face=S.sf[i];
    if(st===ST.S_DYING){if(t<1.2){nm='fall';k=t/.4}else nm='corpse'}else if(st===ST.S_DOWN){nm='down';k=Math.floor(S.time*.9+i)&1;HA[nh*16+12]=S.sx[i];HA[nh*16+13]=.05;HA[nh*16+14]=S.sz[i];nh++}
    else if(st===ST.S_RISE){if(t<1.3){nm='rise';k=t/.65}}else if(st===ST.S_GRAB){nm='grab';k=Math.floor(t*3)&1}
    else if(st===ST.S_MELEE){nm='melee';const q=t/CampSim.CLS[K].sw;k=q<.22?0:q<.4?1:q<.62?2:3}else if(st===ST.S_BUILD){nm='melee';k=Math.floor(t*4)%4}
    else if(st===ST.S_OPEN){if(K===0){nm='kick';k=t>.4?1:0}else{nm='melee';k=K===3?Math.floor(t*5)%4:1}}else if(st===ST.S_HEAL){nm='rise';k=0}
    else if(st===ST.S_DRAG&&S.sth[i]>50){nm='drag';k=Math.floor(S.sph[i]/.35)&1;face+=Math.PI}
    else if(S.smv[i]){nm='walk';k=Math.floor(S.sph[i]/.174)%8}else if(st===ST.S_GUARD)nm='guard';else if(st===ST.S_AIM){nm='aim';k=t>.3?1:0}else if(st===ST.S_FIRE){nm='fire';k=t>.1?1:0}else if(st===ST.S_LOAD){nm='load';k=Math.min(7,t)}
    const sel=i===man||(man<0&&S.sel>=0&&S.sec[i]===S.sel);kCell(L,n,S.sx[i],S.sz[i],K,nm,k,face,S.shu[i]>0?1.7:sel?1.12:1);SA[n*16+12]=S.sx[i];SA[n*16+13]=.03;SA[n*16+14]=S.sz[i];n++;
    if(sel||K===1){const b=i===man?1.5:1;RA[nr*16]=RA[nr*16+10]=b;RA[nr*16+12]=S.sx[i];RA[nr*16+13]=.04;RA[nr*16+14]=S.sz[i];nr++}}
  for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st===ST.Z_DEAD)continue;const t=S.zt[i],q=S.zq[i];let nm='idle',k=Math.floor(t*.6+i)&1;
    if(st===ST.Z_DYING){if(q){if(t<.5){nm='fall2';k=t/.25}else nm='corpse2'}else if(t<1.2){nm='fall';k=t/.4}else nm='corpse'}else if(st===ST.Z_HIT){nm='hit';k=t>.3?1:0}
    else if(st===ST.Z_ATK){if(q){nm='swipe';k=(t/.75*3)%3}else{nm='claw';k=(t/1.5*4)%4}}else if(st===ST.Z_EAT||st===ST.Z_EATW){nm='eat';k=Math.floor(t*2.2+i)%3}else if(st!==ST.Z_IDLE){nm='walk';k=Math.floor(S.zph[i]/(Math.PI/4))%8}
    kCell(L,n,S.zx[i],S.zz[i],7+S.ztype[i],nm,k,S.zf[i],1);SA[n*16+12]=S.zx[i];SA[n*16+13]=.03;SA[n*16+14]=S.zz[i];n++}
  L.g.instanceCount=n;L.aP.needsUpdate=true;L.aC.needsUpdate=true;kSh.m.count=n;kSh.m.instanceMatrix.needsUpdate=true;kRing.m.count=nr;kRing.m.instanceMatrix.needsUpdate=true;kHurt.m.count=nh;kHurt.m.instanceMatrix.needsUpdate=true;
  // corpos: só entram os novos; se a câmera girou, refaz o lado de todos
  if(Math.abs(kAz-kDeadAz)>.01){kDeadN=0;kDeadAz=kAz}
  if(S.nC>kDeadN){for(let i=kDeadN;i<S.nC;i++)kCell(kDead,i,S.cx[i],S.cz[i],S.cset[i],S.cpose[i]===16&&S.cset[i]>=7?'corpse2':'corpse',0,S.cf[i],S.ckind[i]===0?.92:1);kDeadN=S.nC;kDead.g.instanceCount=S.nC;kDead.aP.needsUpdate=true;kDead.aC.needsUpdate=true}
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
  kSmokeT-=dt;if(kSmokeT<=0){kSmokeT=.7;const bx=kMap.casas[13].x,bz=kMap.casas[13].z;[[bx-1.5,bz,4.6,1],[bx+2,bz-1,4.0,1],[bx+6,bz-9,.6,1],[kMap.roadX(34)+9,33,.4,0],[kMap.roadX(26)+20,24,.4,0],[kMap.roadX(30)-12,29,.4,0]].forEach(function(q){
      if(Math.hypot(q[0]-kTx,q[1]-kTz)<80)kFx.puff(new THREE.Vector3(q[0]+(Math.random()-.5)*.6,q[2],q[1]+(Math.random()-.5)*.6),q[3]?0x3a3633:0xf0ece4,1,q[3]?.22:.16,q[3]?9:4,q[3]?.3:.09,q[3]?-.25:-.12)})}
  if(kAim.visible&&(!kDrag||!kDrag.hold))kAim.visible=false;kBadges(S);
  kMarkT+=dt;if(kMark.visible){const s=1+kMarkT*.6;kMark.scale.set(s,1,s);kMark.material.opacity=Math.max(0,.9-kMarkT*.6);if(kMarkT>1.5)kMark.visible=false}
  if(kGoal)kGoal.rotation.y=Math.sin(performance.now()*.002)*.2;kFx.step(dt);if(man!==hadMan||(man>=0&&S.ss[man]>=ST.S_DOWN)){if(man>=0&&S.ss[man]>=ST.S_DOWN)S.man=-1;kUi()}
  // onde a companhia está (o lugar do mapa mais perto do capitão)
  let lug='';if(S.cap>=0){let bd=45*45;kMap.lugares.forEach(function(q){const dx=q[1]-S.sx[S.cap],dz=q[2]-S.sz[S.cap],d2=dx*dx+dz*dz;if(d2<bd){bd=d2;lug=q[0]+' · '}})}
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
  bm.addEventListener('click',function(){const m=bar.classList.toggle('more');kLabel(bm,m?'Menos':'Mais')})})();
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
