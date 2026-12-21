// ================= MENU, CONFIGURAÇÕES E SOM =================
// As configurações ficam guardadas no aparelho: volume da música e dos efeitos, resolução do desenho (altura em pontos; o
// palco estica isso em pixel art), tamanho das figuras da campanha (lado de cada figura na folha, em pontos) e, v69, o idioma
// (0 português, 1 inglês; sem escolha guardada, o do aparelho).
const MN_RES=360,CFG=(function(){const big=(navigator.deviceMemory||4)>=4,d={musica:.6,efeitos:.7,res:big?720:540,figs:big?80:64,pos:1,pix:1,lang:/^pt/i.test(navigator.language||'pt')?0:1,dif:1,tut:1,voz:1,fps:0,auto:1};try{const s=JSON.parse(localStorage.getItem('barricada-cfg2')||'{}');for(const k in d)if(typeof s[k]==='number'&&isFinite(s[k]))d[k]=s[k]}catch(e){}
  d.figs=Math.min(96,d.figs);if(renderer.capabilities.maxTextureSize<4096)d.figs=64;return d})();
function cfgSave(){try{localStorage.setItem('barricada-cfg2',JSON.stringify(CFG))}catch(e){}}
// ---------- som. Os efeitos e os ambientes são gravações (BigSoundBank.com, de Joseph Sardin, em CC0), carregadas da pasta
// sons/; se um arquivo faltar, toca a versão sintetizada. v75: a música do menu ("Luto") toca por um elemento de áudio, em
// laço, sem decodificar a faixa inteira na memória (no celular a decodificação demorava ou falhava e a música não vinha).
const SND=(function(){let musEl=null,musF=null,ac=null,mus=null,sfx=null,ambG=null,vzG=null,nbuf=null,on=false,unl=false,loading=false;const BUF={},AMB={},last={},
  FILES=['amb_chuva','amb_vento','bandeira','corvos','corvo1','corvo2','corvo3','trovao1','trovao2','trovao3','trovao4','trovao5','amb_noite','amb_fogo','amb_dia','passos','comer','tiro1','tiro2','tiro3','pistola','corte','zunido','soco1','soco2','soco3','zumbi1','zumbi2','zumbi3','zumbi4','zumbi5','porta','ranger','madeira','queda','caixa1','caixa2','rufo','grito','saque','sino','amb_vendaval','amb_assobio','amb_coracao','moscas','sussurro','coruja','ossos1','ossos2','lama','rangido','canhao','dor','falha','berro'];
  function ctx(){if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;try{ac=new AC()}catch(e){return null}mus=ac.createGain();sfx=ac.createGain();ambG=ac.createGain();vzG=ac.createGain();const cp=ac.createDynamicsCompressor();mus.connect(cp);sfx.connect(cp);ambG.connect(cp);vzG.connect(cp);cp.connect(ac.destination);
      nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;vol()}
    if(ac.state==='suspended')ac.resume();return ac}
  function vol(){if(mus){mus.gain.value=CFG.musica*.55;sfx.gain.value=CFG.efeitos*.9;ambG.gain.value=CFG.efeitos*.5;vzG.gain.value=CFG.efeitos>0?Math.max(.6,CFG.efeitos)*.95:0}if(musEl&&on&&!musF)musEl.volume=Math.min(1,CFG.musica*.55)}
  // carrega os arquivos um a um (os do menu primeiro); cada um que chega já pode tocar
  function load(){if(loading||!ac)return;loading=true;let k=0;const next=function(){if(k>=FILES.length)return;const n=FILES[k++],x=new XMLHttpRequest();x.open('GET','sons/'+n+'.mp3');x.responseType='arraybuffer';
      x.onload=function(){if(x.response&&x.response.byteLength>500){try{ac.decodeAudioData(x.response,function(b){BUF[n]=b;amb();next()},function(){next()})}catch(e){next()}}else next()};x.onerror=next;try{x.send()}catch(e){next()}};next();next()}
  function play(n,g,rate,gap){const b=BUF[n];if(!b||!ac||ac.state!=='running'||CFG.efeitos<=0)return !!b;const t=ac.currentTime;if(gap&&last[n]&&t-last[n]<gap)return true;last[n]=t;const s=ac.createBufferSource(),a=ac.createGain();s.buffer=b;s.playbackRate.value=rate||(.94+Math.random()*.12);a.gain.value=g;s.connect(a);a.connect(sfx);s.start();return true}
  // v63: uma sequência de toques gravados, [[atraso em s, nome, volume, velocidade], ...], marcada no relógio do áudio
  // (o ritmo não treme como com setTimeout); é com ela que os avisos da marcha tocam a caixa
  function seq(L){if(!ac||ac.state!=='running'||CFG.efeitos<=0)return;const t=ac.currentTime+.02;for(let k=0;k<L.length;k++){const q=L[k],b=BUF[q[1]];if(!b)continue;const s=ac.createBufferSource(),a=ac.createGain();s.buffer=b;s.playbackRate.value=q[3]||1;a.gain.value=q[2];s.connect(a);a.connect(sfx);s.start(t+q[0])}}
  // ambientes em laço: cada camada toca o arquivo e engata o seguinte um segundo e meio antes do fim (os arquivos já vêm com a
  // entrada e a saída suaves); want = {nome: volume}
  let want={};function amb(){if(!ac)return;for(const n in want){if(!BUF[n])continue;let A=AMB[n];if(!A){A=AMB[n]={g:ac.createGain(),next:0};A.g.gain.value=0;A.g.connect(ambG)}A.g.gain.setTargetAtTime(want[n],ac.currentTime,.6)}
    for(const n in AMB)if(!(n in want))AMB[n].g.gain.setTargetAtTime(0,ac.currentTime,.5)}
  setInterval(function(){if(!ac||ac.state!=='running')return;const t=ac.currentTime;for(const n in AMB){const A=AMB[n],b=BUF[n];if(!(n in want)||!b)continue;if(t>A.next-.3){const st=Math.max(t,A.next),s=ac.createBufferSource();s.buffer=b;s.connect(A.g);s.start(st);A.next=st+b.duration-1.5}}},200);
  function noise(t,dur,f0,f1,q,g,dest,type){const s=ac.createBufferSource();s.buffer=nbuf;s.loop=true;const f=ac.createBiquadFilter();f.type=type||'bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    const a=ac.createGain();a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(a);a.connect(dest);s.start(t,Math.random()*.8);s.stop(t+dur+.02)}
  function tone(t,dur,f0,f1,g,dest,type){const o=ac.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);const a=ac.createGain();a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(a);a.connect(dest);o.start(t);o.stop(t+dur+.02)}
  // v71: as vozes das falas: cada arquivo é carregado na primeira vez e guardado; toca no canal dos efeitos e abaixa a música e
  // os ambientes enquanto fala. voz() devolve {ended, stop()}; sem áudio ligado (ou sem o arquivo), já vem terminada
  const VZ=new Map();let duckN=0,grN=0,vzSeg=0;
  // v97: VZ guarda, por arquivo, o áudio já aberto ({b, done, cb}); a ordem do Map é a do uso (o mais antigo primeiro), e passando
  // de K_VZMAX segundos guardados sai o usado há mais tempo
  const K_VZMAX=240;
  function vzUsa(k,q){VZ.delete(k);VZ.set(k,q);if(vzSeg<=K_VZMAX)return;for(const [kk,qq] of VZ){if(vzSeg<=K_VZMAX*.8)break;if(!qq.done||kk===k)continue;if(qq.b)vzSeg-=qq.b.duration;VZ.delete(kk)}}
  function vzAbre(p,cb){let q=VZ.get(p);if(q){vzUsa(p,q);if(q.done){if(cb)cb(q.b)}else if(cb)q.cb.push(cb);return}
    q={b:null,done:false,cb:cb?[cb]:[]};VZ.set(p,q);const fim=function(b){q.b=b||null;q.done=true;if(q.b)vzSeg+=q.b.duration;vzUsa(p,q);const L=q.cb;q.cb=[];L.forEach(function(f){try{f(q.b)}catch(e){}})};
    if(!ac){fim(null);return}const x=new XMLHttpRequest();x.open('GET',p);x.responseType='arraybuffer';
    x.onload=function(){if(x.response&&x.response.byteLength>500){try{ac.decodeAudioData(x.response,fim,function(){fim(null)})}catch(e){fim(null)}}else fim(null)};x.onerror=function(){fim(null)};try{x.send()}catch(e){fim(null)}}
  // v97: o índice dos pacotes (só existe na versão da web): {arquivo da voz: [pacote, início (s), duração (s)]}
  let VPK;const VPKQ=[];
  function vpkCarrega(){if(VPK!==undefined||vpkCarrega.on)return;vpkCarrega.on=1;const fim=function(v){VPK=v&&v.p?v.p:null;VPKQ.splice(0).forEach(function(f){try{f()}catch(e){}})};
    const x=new XMLHttpRequest();x.open('GET','sons/vozes/pacotes.json');x.onload=function(){let v=null;if(x.status<400)try{v=JSON.parse(x.responseText)}catch(e){}fim(v)};x.onerror=function(){fim(null)};try{x.send()}catch(e){fim(null)}}
  // a voz p: cb({b: o áudio, o: onde começa, d: quanto dura}) ou cb(null)
  function vozCarrega(p,cb){if(VPK===undefined){VPKQ.push(function(){vozCarrega(p,cb)});vpkCarrega();return}
    const k=VPK&&VPK[p];if(k){vzAbre(k[0],function(b){if(cb)cb(b?{b:b,o:k[1],d:k[2]}:null)});return}
    vzAbre(p,function(b){if(cb)cb(b?{b:b,o:0,d:0}:null)})}
  function duck(d){duckN=Math.max(0,duckN+d);if(!mus||!ac)return;const t=ac.currentTime,k=duckN>0;mus.gain.setTargetAtTime(CFG.musica*.55*(k?.4:1),t,.15);ambG.gain.setTargetAtTime(CFG.efeitos*.5*(k?.5:1),t,.25);sfx.gain.setTargetAtTime(CFG.efeitos*.9*(k?.62:1),t,.12)}
  function voz(p,g){const h={ended:false,src:null,stop:function(){if(h.src){try{h.src.stop()}catch(e){}}else h.ended=true}};
    if(!ac||ac.state!=='running'||CFG.efeitos<=0){h.ended=true;return h}
    vozCarrega(p,function(e){if(h.ended)return;if(!e||!ac||ac.state==='closed'){h.ended=true;return}const s=ac.createBufferSource(),a=ac.createGain();s.buffer=e.b;a.gain.value=g||1;s.connect(a);a.connect(vzG||sfx);
      s.onended=function(){if(h.src===s){h.src=null;h.ended=true;duck(-1)}};h.src=s;duck(1);if(e.d)s.start(0,e.o,e.d);else s.start()});return h}
  return {vol:vol,unlock:function(){unl=true;if(ctx())load()},play:play,seq:seq,has:function(n){return !!BUF[n]},amb:function(w){want=w||{};amb()},playing:function(){return on},
    voz:voz,vozPre:function(p){if(ac)vozCarrega(p)},
    // v75: um grito curto (sem abaixar a música nem os ambientes), no canal dos efeitos; no máximo três ao mesmo tempo
    grito:function(p,g){if(!ac||ac.state!=='running'||CFG.efeitos<=0||grN>=3)return false;grN++;vozCarrega(p,function(e){if(!e||!ac||ac.state==='closed'){grN--;return}const s=ac.createBufferSource(),a=ac.createGain();s.buffer=e.b;s.playbackRate.value=.96+Math.random()*.08;a.gain.value=g||1;s.connect(a);a.connect(sfx);s.onended=function(){grN--};if(e.d)s.start(0,e.o,e.d);else s.start()});return true},
    // v75: a música do menu entra e sai devagar (volume do elemento de áudio); sem o gesto do jogador o navegador recusa o play,
    // e ela tenta de novo no próximo toque
    music:function(go){if(go===on&&(!go||(musEl&&!musEl.paused)))return;on=go;if(!musEl){if(!go)return;musEl=new Audio('sons/musica_menu.mp3');musEl.loop=true;musEl.preload='auto';musEl.volume=0}
      clearInterval(musF);musF=null;const alvo=go?Math.min(1,CFG.musica*.55):0;if(go){try{const p=musEl.play();if(p&&p.catch)p.catch(function(){on=false})}catch(e){on=false}}
      musF=setInterval(function(){const v=musEl.volume,d=alvo-v,st=go?.012:.04;if(Math.abs(d)<=st){musEl.volume=alvo;clearInterval(musF);musF=null;if(!go)musEl.pause()}else musEl.volume=Math.max(0,Math.min(1,v+(d>0?st:-st)))},50)},
    shot:function(pistol,dist){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime,g=1/(1+(dist||0)/22);if(play(pistol?'pistola':'tiro'+(1+Math.floor(Math.random()*3)),g*(pistol?.7:.9)))return;noise(t,pistol?.16:.3,pistol?3200:2200,260,.6,g*(pistol?.5:.8),sfx,'lowpass');tone(t,.12,pistol?190:120,50,g*.5,sfx)},
    door:function(how){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime;if(how===2&&BUF.madeira){play('madeira',1);play('porta',.6,.8);return}if(how===1&&play('porta',1))return;if(how===0&&play('ranger',.8))return;for(let q=0;q<(how===2?3:1);q++){tone(t+q*.22,.16,how===2?160:95,45,.7,sfx);noise(t+q*.22,.12,900,300,.8,.5,sfx,'lowpass')}},
    loot:function(){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime;if(play('saque',.9,1))return;tone(t,.25,880,880,.18,sfx,'triangle');tone(t+.12,.35,1320,1320,.16,sfx,'triangle')},
    ready:function(){return !!ac&&ac.state==='running'},
    // v69: com o aplicativo em segundo plano, o som para (e volta quando ele volta)
    fundo:function(h){if(musEl){try{if(h)musEl.pause();else if(on){const p=musEl.play();if(p&&p.catch)p.catch(function(){})}}catch(e){}}if(!ac)return;try{if(h)ac.suspend();else if(unl)ac.resume()}catch(e){}},
    musica:function(){return musEl?{t:+musEl.currentTime.toFixed(2),pausa:musEl.paused,vol:+musEl.volume.toFixed(2),erro:musEl.error?musEl.error.code:0}:null}}})();
document.addEventListener('visibilitychange',function(){SND.fundo(document.hidden)});
// ---------- v74: a cena do menu, "Depois de Quatre-Bras". O campo da batalha ao fim da tarde, debaixo de chuva: os mortos das
// três nações e os infectados pelo chão, os corvos (uns a bicar, outros às voltas no céu, um pousado no mastro); a bandeira do
// regimento, rasgada, cravada de viés no chão; o fuzil cravado pela baioneta com a barretina por cima; a carroça tombada com o
// cavalo morto. Na crista, contra o resto de luz do poente, o que sobrou da companhia marcha para longe, ao lado de uma quinta
// a arder. A câmera desliza devagar; de vez em quando um relâmpago ao longe e, uns segundos depois, o trovão.
// v75: mais leve e mais extenso. Tudo o que não se mexe (os mortos, os cavalos, a carroça, o canhão) vira uma malha só, sem
// esqueleto; os homens da crista são poucas malhas prontas, uma por passo da marcha (nada de pose nem de pano a cada quadro);
// fumaça, fagulhas e respingos são pontos de um desenho só. O campo vai até à crista, com mais mortos, um canhão desmontado,
// crateras que ainda fumegam e o resto de uma barricada. A cena faz-se aos poucos (MN_PASSOS), atrás da tela de abertura.
const mnScene=new THREE.Scene(),camMn=new THREE.PerspectiveCamera(38,1,.1,900);
let mnReady=false,mnT=0,mnClouds=[],mnEmit=[0,0,0,0,0,0,0,0],mnCam=null,mnFlag=null,mnMarch=[],mnGlow=[],mnCrow=[],mnRain=null,mnBolt=null,
  mnFl={f:0,t:6,s:9,th:-1},mnL={},mnFlames=[],mnCaw=4,mnCrowMat=null,mnB=null,mnFum=[];
const MN_SKY=0x5b616b;mnScene.background=new THREE.Color(MN_SKY);mnScene.fog=new THREE.Fog(MN_SKY,14,240);
// partículas (fumaça, fagulhas, respingos): pontos redondos num desenho só, que sobem, crescem e somem
const MNP={N:280,k:0};
function mnPartIni(){const N=MNP.N;MNP.x=new Float32Array(N*3);MNP.v=new Float32Array(N*3);MNP.c=new Float32Array(N*3);MNP.t=new Float32Array(N).fill(1);MNP.life=new Float32Array(N).fill(1);MNP.s0=new Float32Array(N);MNP.s1=new Float32Array(N);MNP.op=new Float32Array(N);
  MNP.sz=new Float32Array(N);MNP.al=new Float32Array(N);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(MNP.x,3));g.setAttribute('aSize',new THREE.BufferAttribute(MNP.sz,1));g.setAttribute('aAlpha',new THREE.BufferAttribute(MNP.al,1));g.setAttribute('aCol',new THREE.BufferAttribute(MNP.c,3));
  const m=new THREE.ShaderMaterial({uniforms:{uS:{value:300}},transparent:true,depthWrite:false,
    vertexShader:'attribute float aSize;attribute float aAlpha;attribute vec3 aCol;varying float vA;varying vec3 vC;uniform float uS;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=max(1.0,aSize*uS/max(0.1,-mv.z));vA=aAlpha;vC=aCol;}',
    fragmentShader:'varying float vA;varying vec3 vC;void main(){vec2 d=gl_PointCoord-0.5;float r=dot(d,d);if(r>0.25||vA<0.004)discard;gl_FragColor=vec4(vC,vA*(1.0-smoothstep(0.02,0.25,r)));}'});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=2;mnScene.add(p);MNP.g=g;MNP.m=m}
const mnPC=new THREE.Color();
function mnPuff(x,y,z,o){const N=MNP.N;let i=-1;for(let q=0;q<N;q++){const j=(MNP.k+q)%N;if(MNP.t[j]>=MNP.life[j]){i=j;break}}if(i<0)return;MNP.k=(i+1)%N;
  MNP.x[i*3]=x;MNP.x[i*3+1]=y;MNP.x[i*3+2]=z;MNP.v[i*3]=o.vx||0;MNP.v[i*3+1]=o.vy||0;MNP.v[i*3+2]=o.vz||0;MNP.t[i]=0;MNP.life[i]=o.life;MNP.s0[i]=o.s0*2;MNP.s1[i]=o.s1*2;MNP.op[i]=o.op;
  mnPC.setHex(o.col);MNP.c[i*3]=mnPC.r;MNP.c[i*3+1]=mnPC.g;MNP.c[i*3+2]=mnPC.b;MNP.g.attributes.aCol.needsUpdate=true}
function mnPartStep(dt,t){const N=MNP.N,X=MNP.x,V=MNP.v;for(let i=0;i<N;i++){if(MNP.t[i]>=MNP.life[i]){MNP.al[i]=0;MNP.sz[i]=0;continue}MNP.t[i]+=dt;const k=Math.min(1,MNP.t[i]/MNP.life[i]);
    X[i*3]+=(V[i*3]+.1*Math.sin(t*1.3+i))*dt;X[i*3+1]+=V[i*3+1]*dt;X[i*3+2]+=V[i*3+2]*dt;MNP.sz[i]=MNP.s0[i]+(MNP.s1[i]-MNP.s0[i])*k;MNP.al[i]=MNP.op[i]*(k<.15?k/.15:1-(k-.15)/.85)}
  const A=MNP.g.attributes;A.position.needsUpdate=true;A.aSize.needsUpdate=true;A.aAlpha.needsUpdate=true;MNP.m.uniforms.uS.value=(postRT?postRT.height:360)/(2*Math.tan(camMn.fov*Math.PI/360))}
// o relevo: plano no campo dos mortos; sobe para a crista (z perto de -46, a uns 6 m de altura), por onde passa a estrada e a
// companhia marcha; desce atrás dela e volta a subir devagar nas colinas do fundo, que ficam quase sempre abaixo da crista
const mnSm=function(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function mnRZ(x){return -46+3.5*Math.sin(x*.035+.6)}
function mnRY(x){return 6+1.2*Math.sin(x*.047+2.1)}
function mnH(x,z){const zc=mnRZ(x),top=mnRY(x),d=z-zc;let h=d>=0?top*mnSm(1-(d-2)/30):top-3.4*mnSm(-d/24);
  h+=mnSm((-z-95)/210)*(22+9*Math.sin(x*.012+1)+5*Math.sin(x*.029+z*.02));return h+.4*Math.sin(x*.21+z*.13)*Math.sin(z*.17)*mnSm((-z-18)/12)}
// um corvo: corpo em losango, cabeça com o bico, cauda em leque e as duas asas (cada uma gira no ombro)
function mnCrowMk(){if(!mnCrowMat)mnCrowMat=new THREE.MeshLambertMaterial({color:0x141518,side:THREE.DoubleSide});const mat=mnCrowMat,
    G=function(v){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g},
    N=[0,.02,.18],T=[0,.005,-.15],L=[-.062,0,.01],R=[.062,0,.01],U=[0,.06,.03],D=[0,-.05,.03],H1=[0,.075,.2],Hl=[-.03,.045,.17],Hr=[.03,.045,.17],Bk=[0,.045,.32],Bl=[-.011,.05,.23],Br=[.011,.05,.23],
    body=[N,L,U,N,U,R,N,D,L,N,R,D,T,U,L,T,R,U,T,L,D,T,D,R,N,Hl,H1,N,H1,Hr,N,Hr,Hl,H1,Bl,Bk,H1,Bk,Br,Bl,Br,Bk,T,[-.075,.012,-.31],[.075,.012,-.31],T,[0,.012,-.33],[-.075,.012,-.31]],
    wing=function(s){return G([0,0,.07,s*.22,0,.05,s*.2,0,-.12,0,0,.07,s*.2,0,-.12,0,0,-.08,s*.22,0,.05,s*.48,0,-.04,s*.2,0,-.12,s*.48,0,-.04,s*.36,0,-.22,s*.2,0,-.12])};
  const g=new THREE.Group(),b=new THREE.Group(),wl=new THREE.Group(),wr=new THREE.Group();b.add(new THREE.Mesh(G([].concat.apply([],body)),mat));
  wl.add(new THREE.Mesh(wing(1),mat));wr.add(new THREE.Mesh(wing(-1),mat));wl.position.set(.03,.03,0);wr.position.set(-.03,.03,0);b.add(wl);b.add(wr);g.add(b);g.scale.setScalar(.72);mnScene.add(g);return {g:g,b:b,wl:wl,wr:wr}}
function mnCrowFold(c,k){c.wl.rotation.set(0,1.45*k,-.15*k);c.wr.rotation.set(0,-1.45*k,.15*k);const s=1-.45*k;c.wl.scale.setScalar(s);c.wr.scale.setScalar(s)}
// v75: junta numa malha só, sem esqueleto, o que está em objs na pose em que está: o corpo esfolado vértice a vértice pelos ossos,
// as peças presas pelos seus quadros; a cor de cada vértice vezes a do material (com textura, a do texel). q (m): os vértices
// juntam-se numa grade e os triângulos que somem saem (mesmo desenho na resolução do menu, muito menos triângulos). rel: o
// resultado fica nas coordenadas deste objeto (os homens da crista)
const mnTexPx={},MN_V=new THREE.Vector3(),MN_INV=new THREE.Matrix4(),MN_CAM=[.5,1.6,6];
// a grade de cada vértice cresce com a distância à câmera (um pouco menos que um ponto da tela de 360 linhas): longe, os detalhes
// que não se veem somem; perto nada muda
function mnQ(x,y,z,k){const r=Math.max(.004,Math.hypot(x-MN_CAM[0],y-MN_CAM[1],z-MN_CAM[2])*(k||.0016));return Math.pow(2,Math.floor(Math.log2(r)))}   // em degraus (potências de 2): vértices vizinhos caem na mesma grade
function mnSimpl(P,C){const p=[],c=[],q=new Float32Array(9);for(let t=0;t+8<P.length;t+=9){for(let k=0;k<3;k++){const x=P[t+k*3],y=P[t+k*3+1],z=P[t+k*3+2],g=mnQ(x,y,z);q[k*3]=Math.round(x/g)*g;q[k*3+1]=Math.round(y/g)*g;q[k*3+2]=Math.round(z/g)*g}
    const e=function(a,b){return q[a*3]===q[b*3]&&q[a*3+1]===q[b*3+1]&&q[a*3+2]===q[b*3+2]};if(e(0,1)||e(1,2)||e(0,2))continue;for(let k=0;k<9;k++){p.push(q[k]);c.push(C[t+k])}}return {P:new Float32Array(p),C:new Float32Array(c)}}
function mnTexel(map,u,v){const im=map&&map.image;if(!im||!im.width)return null;let d=mnTexPx[map.uuid];if(!d){const cv=document.createElement('canvas');cv.width=Math.min(128,im.width);cv.height=Math.max(1,Math.round(cv.width*im.height/im.width));const x=cv.getContext('2d');x.drawImage(im,0,0,cv.width,cv.height);d=mnTexPx[map.uuid]={w:cv.width,h:cv.height,p:x.getImageData(0,0,cv.width,cv.height).data}}
  const px=Math.max(0,Math.min(d.w-1,Math.floor(u*d.w))),py=Math.max(0,Math.min(d.h-1,Math.floor((1-v)*d.h))),k=(py*d.w+px)*4;return [d.p[k]/255,d.p[k+1]/255,d.p[k+2]/255]}
function mnBake(objs,q,rel,acc){acc=acc||{P:[],C:[]};if(rel){rel.updateMatrixWorld(true);MN_INV.copy(rel.matrixWorld).invert()}
  objs.forEach(function(o){o.updateMatrixWorld(true);o.traverse(function(m){if(!(m.isMesh||m.isSkinnedMesh))return;for(let p=m;p;p=p.parent)if(!p.visible)return;
    const g=m.geometry,pos=g.attributes.position,col=g.attributes.color,uv=g.attributes.uv,idx=g.index,mat=Array.isArray(m.material)?m.material[0]:m.material;if(!pos||!mat)return;
    const mc=mat.color||{r:1,g:1,b:1},map=mat.map,nv=pos.count,W=new Float32Array(nv*3),Ck=new Float32Array(nv*3);
    for(let i=0;i<nv;i++){if(m.isSkinnedMesh&&m.boneTransform)m.boneTransform(i,MN_V);else MN_V.fromBufferAttribute(pos,i);MN_V.applyMatrix4(m.matrixWorld);if(rel)MN_V.applyMatrix4(MN_INV);
      if(q){const g=q===true?mnQ(MN_V.x,MN_V.y,MN_V.z,.004):q;MN_V.x=Math.round(MN_V.x/g)*g;MN_V.y=Math.round(MN_V.y/g)*g;MN_V.z=Math.round(MN_V.z/g)*g}W[i*3]=MN_V.x;W[i*3+1]=MN_V.y;W[i*3+2]=MN_V.z;
      let r=col?col.getX(i):1,gg=col?col.getY(i):1,b=col?col.getZ(i):1;if(map&&uv){const tx=mnTexel(map,uv.getX(i),uv.getY(i));if(tx){r*=tx[0];gg*=tx[1];b*=tx[2]}}Ck[i*3]=r*mc.r;Ck[i*3+1]=gg*mc.g;Ck[i*3+2]=b*mc.b}
    const n=idx?idx.count:nv,side=mat.side,put=function(a,b,c){for(const i of [a,b,c]){acc.P.push(W[i*3],W[i*3+1],W[i*3+2]);acc.C.push(Ck[i*3],Ck[i*3+1],Ck[i*3+2])}};
    for(let t=0;t+2<n;t+=3){const a=idx?idx.getX(t):t,b=idx?idx.getX(t+1):t+1,c=idx?idx.getX(t+2):t+2;
      if(q){const e=function(i,j){return W[i*3]===W[j*3]&&W[i*3+1]===W[j*3+1]&&W[i*3+2]===W[j*3+2]};if(e(a,b)||e(b,c)||e(a,c))continue}
      if(side===THREE.BackSide)put(a,c,b);else{put(a,b,c);if(side===THREE.DoubleSide)put(a,c,b)}}})});return acc}
let mnBakeMat=null;
function mnBakeMesh(acc,par){if(!acc.P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(acc.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(acc.C,3));g.computeVertexNormals();
  if(!mnBakeMat)mnBakeMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0});const m=new THREE.Mesh(g,mnBakeMat);(par||mnScene).add(m);return m}
// a construção da cena, um passo por vez (a tela de abertura mostra o progresso); menuBuild() faz tudo de uma vez
const MN_HH=function(a,b){let h=(a*374761393+b*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296},
  MN_MIX=function(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]},MN_NZ=function(x,z){return .5+.25*Math.sin(x*.9+z*.4)*Math.cos(z*1.1-x*.3)+.25*Math.sin(x*2.3-z*1.7+1.3)*Math.sin(z*.6+2)},
  MN_FID=function(x,z){return [Math.floor((x+z*.22)/38),Math.floor((z-x*.1)/31)]};
// os mortos: [tipo, x, z, giro, morte]; tipo 0 casaca vermelha, 'z0'..'z6' infectado (com a morte dele), senão a roupa de K_PV
const MN_MORTOS=[[0,2.3,.4,2.6,'morte1'],['z3',.9,1.2,-.8,1],[0,-1.7,.8,.9,'morte3'],['frances',-3.7,-1.6,2.0,'morte2'],['z0',-.5,-2.7,1.7,5],['prussiano',3.8,-3.3,-1.1,'morte1'],[0,1.3,-5.6,.3,'morte2'],
  ['z1',-2.6,-6.5,3.0,7],['z5',5.8,-7.9,-2.2,2],['frances2',-5.4,-2.6,-.4,'morte3'],['carroceiro',-9.4,-6.6,1.4,'morte1'],['z2',8.6,-12,1,9],['lutzow',-10.5,-13.5,2.3,'morte2'],['z4',10.4,-4.2,-.6,10],
  // v75: o campo segue até à crista
  [0,-3.2,-11.5,1.2,'morte1'],['z6',2.8,-10.2,-.4,0],[0,6.6,-15.5,2.9,'morte3'],['frances',-7.8,-17,0.6,'morte1'],['z1',-1.4,-16.4,2.2,7],[0,1.6,-19.6,-1.6,'morte2'],['prussiano',12.4,-18.6,.8,'morte3'],
  ['z0',-12.6,-21,1.5,5],[0,-5.2,-23.4,2.4,'morte1'],['z5',4.4,-24.6,-2.6,2],['frances2',9.2,-27.4,1.1,'morte2'],[0,-9.6,-28.6,-.5,'morte3'],['z3',-2.2,-29.8,.9,1],[0,14.6,-11.2,-2,'morte1'],['z2',-15.4,-12.4,.4,9],
  ['lutzow',15.8,-26,2.6,'morte1'],[0,-17.4,-25.6,1.9,'morte2'],['z4',7.2,-31.6,-1.2,10],[0,.4,-33.2,.2,'morte1']];
const MN_PASSOS=[
  // o chão: lama e trigo pisado perto, os talhões encharcados na encosta, a estrada na crista; mais longe, os campos no lusco-fusco
  function(B){const g=B.g=Cenario.Geo(),HX=Cenario.HEX,hh=MN_HH,mixc=MN_MIX,nz=MN_NZ,fid=MN_FID,LAMA=HX(0x3f3428),LAMA2=HX(0x2f271f),TRIGO=HX(0x76683f),PASTO=HX(0x48532f),ESTR=HX(0x5a4c3b),QUEI=HX(0x2a231d),
      FC=[HX(0x56603a),HX(0x6e6a45),HX(0x4b5833),HX(0x5a4a38),HX(0x64663f),HX(0x7a7350)];
    // v75: as crateras dos canhões (terra revolvida e queimada) e o caminho de terra pisada pelos regimentos
    B.CRAT=[[-6.5,-13.5,2.2],[7.8,-20.5,2.6],[-11.5,-26,2.4],[3.2,-28.5,2],[13.5,-14,1.8]];
    const cor=function(x,z){const rd=Math.abs(z-mnRZ(x)-.4);if(rd<2.4)return mixc(ESTR,LAMA2,rd<.5||rd>2?.35:0);
        for(let i=0;i<B.CRAT.length;i++){const c=B.CRAT[i],d=Math.hypot(x-c[0],(z-c[1])*1.15)/c[2];if(d<1.35)return mixc(QUEI,LAMA,mnSm((d-.55)/.8))}
        if(z>-34){const n=z>-16?nz(x,z):nz(x*.4+3,z*.4),k=mnSm((n-.38)/.3);let c=mixc(LAMA,TRIGO,k);if(n<.3)c=mixc(c,LAMA2,mnSm((.3-n)/.12));return mixc(c,PASTO,mnSm((-z-14)/22)*.68)}
        if(z>-64){const f=fid(x,z),e=fid(x+2.5,z+2.5);return f[0]!==e[0]||f[1]!==e[1]?HX(0x39432a):FC[Math.floor(hh(f[0]+50,f[1]+90)*6)]}
        const f=fid(x*.8,z*.8),e=fid(x*.8+4,z*.8+4);return f[0]!==e[0]||f[1]!==e[1]?HX(0x333d27):FC[Math.floor(hh(f[0]+9,f[1]+31)*6)]},
      crat=function(x,z){let h=0;for(let i=0;i<B.CRAT.length;i++){const c=B.CRAT[i],d=Math.hypot(x-c[0],(z-c[1])*1.15)/c[2];if(d<1.3)h+=d<.85?-.45*(1-d*d/.72):.18*Math.sin((d-.85)/.45*Math.PI)}return h},
      H=function(x,z){return mnH(x,z)+crat(x,z)},
      qd=function(x,z,cs){const c=cor(x+cs/2,z+cs/2),j=.86*(1+(cs<.9?.2:cs<5?.07:.12)*(hh(Math.round(x*7),Math.round(z*7))-.5));g.quad([x,H(x,z),z],[x+cs,H(x+cs,z),z],[x+cs,H(x+cs,z+cs),z+cs],[x,H(x,z+cs),z+cs],[c[0]*j,c[1]*j,c[2]*j])};
    B.H=H;
    for(let x=-16;x<16-1e-6;x+=.5)for(let z=-16;z<8-1e-6;z+=.5)qd(x,z,.5);
    for(let x=-40;x<40-1e-6;x+=1)for(let z=-36;z<8-1e-6;z+=1){if(x>=-16&&x+1<=16&&z>=-16&&z+1<=8)continue;qd(x,z,1)}
    for(let x=-64;x<64-1e-6;x+=2)for(let z=-64;z<8-1e-6;z+=2){if(x>=-40&&x+2<=40&&z>=-36&&z+2<=8)continue;qd(x,z,2)}
    for(let x=-336;x<336-1e-6;x+=6)for(let z=-334;z<-64-1e-6;z+=6)qd(x,z,6)},
  // o trigo pisado em tufos (longe dos mortos), as poças com o céu cinzento e o sangue que a chuva espalha
  function(B){const g=B.g,HX=Cenario.HEX,hh=MN_HH,nz=MN_NZ,longe=function(x,z){for(let i=0;i<MN_MORTOS.length;i++){const m=MN_MORTOS[i];if(Math.hypot(x-m[1],z-m[2])<1.5)return true}for(let i=0;i<B.CRAT.length;i++){const c=B.CRAT[i];if(Math.hypot(x-c[0],z-c[1])<c[2])return true}return false};
    Cenario.capim(g,{mat:function(x,z){const n=nz(x,z);return n>.52?'dry':n>.4?'grass':'none'},h:B.H},[-15,15,-15,6],900,11,{alto:.55,avoid:longe});
    Cenario.capim(g,{mat:function(x,z){return nz(x,z)>.45?'grass':'none'},h:B.H},[-36,36,-40,-15],900,13,{avoid:longe});
    const poca=function(x,z,r,col,y){const n=11,y0=B.H(x,z)+y;for(let i=0;i<n;i++){const a0=6.283*i/n,a1=6.283*(i+1)/n,r0=r*(.7+.5*hh(i,Math.round(x*9))),r1=r*(.7+.5*hh((i+1)%n,Math.round(x*9)));
        g.tri([x,y0,z],[x+Math.cos(a0)*r0,y0,z+Math.sin(a0)*r0*.8],[x+Math.cos(a1)*r1,y0,z+Math.sin(a1)*r1*.8],col)}};
    [[-.6,3.2,.9],[2.8,4.4,.6],[-3.4,1.6,1.1],[1.4,-1.2,1.3],[-5.2,-2.6,.8],[4.8,-4.6,1.0],[-1.8,-8.2,1.4],[6.2,.8,.7],[-7.6,-6.2,1.2],[-6.5,-13.5,1.1],[3.2,-28.5,.9],[-11.5,-26,1.0]].forEach(function(q){poca(q[0],q[1],q[2],HX(0x5c6370),.012)});
    MN_MORTOS.forEach(function(m){poca(m[1]-.2,m[2]-.1,m[2]>-9?.55:.75,HX(0x3a1612),.016)})},
  // as colinas do fundo: árvores nas sebes e um moinho (as quintas de lá ficavam escondidas atrás da crista); perto da crista, um bosque à direita e árvores soltas
  function(B){const g=B.g,hh=MN_HH,fid=MN_FID;
    for(let i=0;i<45;i++){const x=-300+hh(i,3)*600,z=-70-hh(i,7)*250,f=fid(x*.8,z*.8),e=fid(x*.8+5,z*.8+5);if(f[0]===e[0]&&f[1]===e[1]&&hh(i,11)<.85)continue;g.at(x,mnH(x,z),z,i,function(){Cenario.arvoreLeve(g,300+i,i%4===0?1:i%3?2:0)},1.1+hh(i,5)*.5)}
    for(let i=0;i<12;i++){const x=24+i*2.4+hh(i,4)*2,z=mnRZ(x)-3-hh(i,8)*6;g.at(x,mnH(x,z),z,i,function(){if(i%4===1)Cenario.choupo(g,40+i);else Cenario.arvoreLeve(g,90+i,i%3?2:1)},1.2)}
    for(let i=0;i<6;i++){const x=-58+i*5+hh(i,6)*3,z=mnRZ(x)-4-hh(i,9)*5;g.at(x,mnH(x,z),z,i,function(){Cenario.arvoreLeve(g,130+i,i%2?2:0)},1.25)}
    g.at(-30,mnH(-30,-230),-230,-.3,function(){Cenario.moinho(g,1.6)},1.8);
    // a quinta a arder na crista, à esquerda: a casa em ruína e o celeiro
    const FX=-21,FZ=mnRZ(-21)-5,FY=mnH(FX,FZ);B.F=[FX,FY,FZ];g.at(FX,FY-.25,FZ,.35,function(){Cenario.casaV(g,Cenario.CASAS.ruina,g)},1.0);g.at(FX-9,mnH(FX-9,FZ-4)-.3,FZ-4,.2,function(){Cenario.celeiroF(g,{},g)},1.0)},
  // o que ficou no chão: mosquetes (alguns de baioneta), a caixa de cartuchos, o resto de uma barricada; a malha do cenário fecha aqui
  function(B){const g=B.g,HX=Cenario.HEX,W=HX(0x55402e),FE=HX(0x46474a),BA=HX(0x8b8e93),hh=MN_HH;B.W=W;B.FE=FE;B.BA=BA;
    const mosq=function(x,z,ry,bay){g.at(x,B.H(x,z)+.02,z,ry,function(){g.quad([-.03,0,-.7],[.03,0,-.7],[.03,0,.75],[-.03,0,.75],W);for(const s of [-1,1])g.quad([s*.03,0,-.7],[s*.03,0,.75],[s*.03,.05,.75],[s*.03,.05,-.7],W,[0,0,0]);
        g.quad([-.03,.05,-.7],[.03,.05,-.7],[.03,.05,.75],[-.03,.05,.75],W);g.quad([-.045,0,-.7],[.045,0,-.7],[.045,.12,-.95],[-.045,.12,-.95],W);g.quad([-.012,.055,0],[.012,.055,0],[.012,.055,1.2],[-.012,.055,1.2],FE);
        if(bay)g.quad([-.008,.04,1.15],[.008,.04,1.15],[.008,.03,1.62],[-.008,.03,1.62],BA)},.78)};
    mosq(1.6,1.9,1.1,true);mosq(-1.0,1.9,-.4,false);mosq(-2.9,-.9,2.2,true);mosq(3.1,-2.2,.3,false);mosq(.4,-3.9,-1.3,true);mosq(-4.6,-4.9,.8,false);mosq(4.6,-6.6,1.9,true);mosq(-.8,-6.9,.2,false);
    for(let i=0;i<22;i++){const x=-16+hh(i,21)*32,z=-9-hh(i,23)*24;mosq(x,z,hh(i,25)*6.28,i%3===0)}
    g.at(-4.3,0,.4,.6,function(){Cenario.pilhaMunicao(g)},.7);
    // a barricada dos que resistiram aqui: carroças de mão, tábuas e cestos, meio derrubada
    try{g.at(-8.5,B.H(-8.5,-19.5),-19.5,.5,function(){Cenario.barricadaP(g,7)},1)}catch(e){}
    const o=g.out(),r=mnSimpl(o.P,o.C);cenMesh(mnScene,r.P,r.C,CEN_MAT,false);B.g=null},
  // as peças soltas que não se mexem, juntas numa malha: o tambor, as barretinas, o fuzil cravado, a carroça, os cavalos, o canhão
  function(B){const O=[],grp=function(){const g=new THREE.Group();mnScene.add(g);O.push(g);return g},W=B.W,FE=B.FE,BA=B.BA;
    {const d=grp(),c=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.4,12,1,true),M(0x2c3a66)),p=new THREE.Mesh(new THREE.CircleGeometry(.235,12),M(0xcfc6b0)),r1=new THREE.Mesh(new THREE.TorusGeometry(.245,.025,4,14),M(0x8e2a24)),r2=r1.clone();
      p.position.y=.2;p.rotation.x=-Math.PI/2;r1.position.y=.2;r1.rotation.x=Math.PI/2;r2.position.y=-.2;r2.rotation.x=Math.PI/2;d.add(c);d.add(p);d.add(r1);d.add(r2);d.rotation.set(0,.7,Math.PI/2-.15);d.position.set(-2.2,.24,2.6)}
    const shako=function(x,y,z,rx,ry,rz,par){const sk=new THREE.Group(),bd=new THREE.Mesh(new THREE.CylinderGeometry(.088,.098,.19,8),M(0x1f1f24)),pk=new THREE.Mesh(new THREE.BoxGeometry(.11,.012,.07),M(0x1f1f24)),pl=new THREE.Mesh(new THREE.BoxGeometry(.05,.07,.012),M(0xc99a38)),tf=new THREE.Mesh(new THREE.ConeGeometry(.028,.1,5),M(0xd8d2c6));
      bd.position.y=.095;pk.position.set(0,.012,.12);pl.position.set(0,.11,.1);tf.position.set(0,.24,.07);sk.add(bd);sk.add(pk);sk.add(pl);sk.add(tf);sk.position.set(x,y,z);sk.rotation.set(rx,ry,rz);(par||grp()).add(sk);return sk};
    shako(.4,.09,2.9,1.45,.6,0);shako(-3.2,.09,-2.2,-1.5,2.0,.3);shako(2.6,.09,-4.6,1.5,-1.1,0);[[-4.6,-12.2],[5.4,-17.4],[-2.6,-21.6],[10.8,-23.2],[-13.2,-17.6]].forEach(function(q,i){shako(q[0],B.H(q[0],q[1])+.09,q[1],i%2?1.5:-1.5,i*1.3,.2)});
    // o fuzil cravado pela baioneta, de viés, com uma barretina pendurada na coronha: a sepultura de alguém
    {const mg=Cenario.Geo();mg.at(0,0,0,0,function(){mg.quad([-.03,0,-.7],[.03,0,-.7],[.03,0,.75],[-.03,0,.75],W);for(const s of [-1,1])mg.quad([s*.03,0,-.7],[s*.03,0,.75],[s*.03,.05,.75],[s*.03,.05,-.7],W,[0,0,0]);mg.quad([-.03,.05,-.7],[.03,.05,-.7],[.03,.05,.75],[-.03,.05,.75],W);
        mg.quad([-.045,0,-.7],[.045,0,-.7],[.045,.12,-.95],[-.045,.12,-.95],W);mg.quad([-.012,.055,0],[.012,.055,0],[.012,.055,1.2],[-.012,.055,1.2],FE);mg.quad([-.01,.04,1.15],[.01,.04,1.15],[.01,.03,1.62],[-.01,.03,1.62],BA)});
      const mo=mg.out(),gr=grp(),mm=cenMesh(gr,mo.P,mo.C,CEN_MAT,false);mm.rotation.x=Math.PI/2;mm.scale.setScalar(.78);gr.position.set(-2.4,.98,-2.6);gr.rotation.set(-.06,.4,.12);shako(-.02,.84,.05,.25,0,-.2,gr)}
    const mk=function(m,par,p,rx,rz){const me=new THREE.Mesh(cenGeo(m.P,m.C),CEN_MAT);if(p)me.position.set(p[0],p[1],p[2]);me.rotation.set(rx||0,0,rz||0);par.add(me);return me},
      cavalo=function(par,x,z,ry,seed,pelo){const H=Cenario.cavaloPecas({seed:seed,pelo:pelo}),hz=new THREE.Group(),root=new THREE.Group();hz.position.set(x,0,z);hz.rotation.y=ry;par.add(hz);hz.add(root);mk(H.corpo,root);
        const nk=new THREE.Group();nk.position.set(H.pPescoco[0],H.pPescoco[1],H.pPescoco[2]);nk.rotation.x=.95;root.add(nk);mk(H.pescoco,nk);mk(H.cabeca,nk,H.pCabeca,.55);
        for(const s of [-1,1]){const fl=new THREE.Group();fl.position.set(s*H.pDf[0],H.pDf[1],H.pDf[2]);fl.rotation.x=s>0?-.55:-.15;root.add(fl);mk(H.dU,fl);mk(H.dL,fl,H.pJd,s>0?.45:.9);
          const tl=new THREE.Group();tl.position.set(s*H.pTr[0],H.pTr[1],H.pTr[2]);tl.rotation.x=s>0?.6:.25;root.add(tl);mk(H.tU,tl);mk(H.tL,tl,H.pJt,-.35)}
        mk(H.cauda,root,H.pCauda,.5);root.rotation.z=Math.PI/2*.97;root.position.set(1.28,.41,0)};
    // a carroça tombada (sem a roda de trás da esquerda, que está deitada ao lado) e o cavalo morto ainda nos varais
    {const P=Cenario.carroPecas({seed:13}),w=grp();w.position.set(-7.6,0,-9.8);w.rotation.y=.62;const bd=new THREE.Group();bd.rotation.set(.04,0,.34);bd.position.y=-.3;w.add(bd);mk(P.corpo,bd);mk(P.rodaT,bd,[1.0,P.rb,0]);
      const fr=new THREE.Group();fr.position.set(0,0,P.zf);fr.rotation.x=.12;bd.add(fr);mk(P.frente,fr);mk(P.rodaD,fr,[.95,P.rf,0]);mk(P.rodaT,w,[-2.1,.07,1.1],0,Math.PI/2);mk(P.rodaD,w,[-1.6,.36,3.6],.3,1.2);cavalo(w,.5,5.6,.25,5,1)}
    // v75: mais dois cavalos mortos mais acima, no caminho da crista
    {const a=grp();a.position.set(-12.2,B.H(-12.2,-18.4)-.05,-18.4);cavalo(a,0,0,1.1,8,2);const b=grp();b.position.set(13.2,B.H(13.2,-22.6)-.05,-22.6);cavalo(b,0,0,-2.3,11,0)}
    // v75: o canhão desmontado: o reparo virado, uma roda solta, o cano de bronze no chão
    {const c=grp();c.position.set(8.8,B.H(8.8,-13.6),-13.6);c.rotation.y=-.5;const br=M(0x6d5a33),pr=M(0x3a3f2c),cano=new THREE.Mesh(new THREE.CylinderGeometry(.11,.17,1.9,10),br),boca=new THREE.Mesh(new THREE.TorusGeometry(.12,.035,5,10),br),cul=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),br);
      cano.rotation.set(0,.3,Math.PI/2);cano.position.set(.2,.15,.6);boca.position.set(1.12,.12,.88);boca.rotation.y=Math.PI/2+.3;cul.position.set(-.75,.16,.32);c.add(cano);c.add(boca);c.add(cul);
      const rep=new THREE.Mesh(new THREE.BoxGeometry(.32,.26,2.2),pr);rep.position.set(-.5,.28,-.4);rep.rotation.set(.12,.4,.85);c.add(rep);const rep2=new THREE.Mesh(new THREE.BoxGeometry(.1,.4,1.1),pr);rep2.position.set(-.2,.18,-1.3);rep2.rotation.set(0,.4,1.4);c.add(rep2);
      const P=Cenario.carroPecas({seed:3});mk(P.rodaT,c,[-1.2,.75,-.9],0,0);mk(P.rodaT,c,[.9,.07,-1.4],0,Math.PI/2)}
    B.estatico={P:[],C:[]};mnBake(O,true,null,B.estatico);O.forEach(function(o){mnScene.remove(o)})},
  // os mortos (em três passos): cada um posto na pose da morte, deitado conforme o chão, e juntado à malha parada
  function(B){mnMortos(B,0,12)},function(B){mnMortos(B,12,24)},function(B){mnMortos(B,24,MN_MORTOS.length);mnBakeMesh(B.estatico);B.estatico=null},
  // a bandeira do regimento, rasgada e chamuscada, no mastro cravado de viés; molhada, pesa e bate devagar
  function(B){const fg=new THREE.Group();fg.position.set(4.9,-.15,-2.8);fg.rotation.set(-.1,0,.3);mnScene.add(fg);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.032,.04,3.75,6),M(0x4a3a28));pole.position.y=1.87;fg.add(pole);
    const fin=new THREE.Mesh(new THREE.ConeGeometry(.05,.22,4),M(0xb08a3a));fin.position.y=3.86;fg.add(fin);
    const pl=new THREE.PlaneGeometry(1.75,1.25,18,12);pl.translate(.875,-.625,0);const gq=pl.toNonIndexed(),P=gq.attributes.position,n=P.count/3,UV=gq.attributes.uv,pk=[],uk=[],ck=[];
    for(let t=0;t<n;t++){let cx=0,cy=0;for(let k=0;k<3;k++){cx+=P.getX(t*3+k)/3;cy+=P.getY(t*3+k)/3}const u=cx/1.75,v=-cy/1.25,
        rag=.74+.1*Math.sin(v*17+1)+.08*Math.sin(v*6.1)+.06*Math.sin(v*31),bot=.9-.08*Math.sin(u*13)-.25*mnSm((u-.45)/.4),
        hole=Math.hypot(u-.52,v-.4)<.07||Math.hypot((u-.3)*1.3,v-.72)<.05||Math.hypot(u-.62,v-.78)<.06;if(u>rag||v>bot||hole)continue;
      const ed=Math.min(rag-u,bot-v,Math.abs(Math.hypot(u-.52,v-.4)-.07)),sj=.55+.45*mnSm(ed/.09);for(let k=0;k<3;k++){const i=t*3+k;pk.push(P.getX(i),P.getY(i),0);uk.push(UV.getX(i),UV.getY(i));ck.push(sj*.82,sj*.78,sj*.74)}}
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(pk,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(uk,2));cg.setAttribute('color',new THREE.Float32BufferAttribute(ck,3));cg.computeVertexNormals();
    let mf,mb;try{mf=new THREE.MeshStandardMaterial({map:flagTex('regimental',false),vertexColors:true,roughness:.95,flatShading:true,side:THREE.FrontSide});mb=new THREE.MeshStandardMaterial({map:flagTex('regimental',true),vertexColors:true,roughness:.95,flatShading:true,side:THREE.BackSide})}
    catch(e){mf=new THREE.MeshStandardMaterial({color:0x27356a,vertexColors:true,side:THREE.FrontSide});mb=new THREE.MeshStandardMaterial({color:0x27356a,vertexColors:true,side:THREE.BackSide})}
    const cl=new THREE.Group();cl.position.y=3.7;fg.add(cl);cl.add(new THREE.Mesh(cg,mf));cl.add(new THREE.Mesh(cg,mb));mnFlag={g:cg,b:Float32Array.from(pk),grp:fg,t:0}},
  // o céu de tempestade, os clarões, o fogo da quinta, a luz e o teto de nuvens
  function(B){const hh=MN_HH,FX=B.F[0],FY=B.F[1],FZ=B.F[2];
    {const sg=new THREE.SphereGeometry(600,32,16),P=sg.attributes.position,C=new Float32Array(P.count*3),hz=new THREE.Color(0xe8b47c),hg=new THREE.Color(0x7a808a),md=new THREE.Color(0x4a505a),zn=new THREE.Color(0x23272e),c=new THREE.Color();
      for(let i=0;i<P.count;i++){const y=P.getY(i)/600,ax=Math.atan2(P.getX(i),-P.getZ(i)),sun=Math.pow(Math.max(0,Math.cos(ax+.35)),3),t=Math.max(0,y);c.copy(hg).lerp(md,mnSm(t*3));c.lerp(hz,(1-mnSm(t*3.6))*(.12+.88*sun));c.lerp(zn,mnSm(t*1.6-.2));C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
      sg.setAttribute('color',new THREE.BufferAttribute(C,3));const sm=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false});mnScene.add(new THREE.Mesh(sg,sm));mnL.sky=sm}
    {const cv2=document.createElement('canvas');cv2.width=cv2.height=64;const cx=cv2.getContext('2d'),gr=cx.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,220,160,1)');gr.addColorStop(.25,'rgba(255,160,70,.55)');gr.addColorStop(1,'rgba(255,120,40,0)');cx.fillStyle=gr;cx.fillRect(0,0,64,64);
      const gt=new THREE.CanvasTexture(cv2),mk=function(x,y,z,sc,op,fl){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op,fog:false}));sp.position.set(x,y,z);sp.scale.set(sc,sc*(fl||1),1);mnScene.add(sp);mnGlow.push({s:sp,sc:sc,op:op,fl:fl||1});return sp};
      mk(FX,FY+3,FZ+1,13,.55);mk(FX,FY+1.5,FZ+1.5,6,.6);mk(-200,24,-560,360,.22,.35)}
    [[0xff6a1a,1.1,3.2,0,0],[0xffa030,.8,2.4,.5,.3],[0xffd070,.45,1.5,-.4,.2],[0xff7a20,.9,2.6,-2.2,-.6],[0xffb040,.5,1.7,2.1,.4],[0xff8a2a,.7,2.2,-3.4,-1.6]].forEach(function(q,i){const m=new THREE.Mesh(new THREE.ConeGeometry(q[1],q[2],5),new THREE.MeshBasicMaterial({color:q[0],fog:false}));m.position.set(FX+q[3],FY+2.6+q[2]/2,FZ+q[4]);mnScene.add(m);mnFlames.push({m:m,h:q[2],k:i,y:FY+2.6})});
    mnL.fire=new THREE.PointLight(0xff7a2a,3.2,34,1.4);mnL.fire.position.set(FX,FY+4,FZ+2);mnScene.add(mnL.fire);mnL.fx=[FX,FY,FZ];
    mnL.hemi=new THREE.HemisphereLight(0x8d98ab,0x302b24,.95);mnScene.add(mnL.hemi);const sun=new THREE.DirectionalLight(0xe0a876,.5);sun.position.set(-6,3,-14);mnScene.add(sun);
    const fill=new THREE.DirectionalLight(0x8e9bb2,.42);fill.position.set(2,5,9);mnScene.add(fill);mnL.flash=new THREE.DirectionalLight(0xdfe6ff,0);mnL.flash.position.set(4,12,-6);mnScene.add(mnL.flash);
    // o teto de nuvens: duas camadas de ruído que se repete (a de cima fechada, a de baixo rota e mais rápida), vistas de baixo
    const tex=function(seed,lo,hi,dk){const N=128,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),im=x.createImageData(N,N),R=[];for(let o=0;o<5;o++){const n=4<<o,a=[];for(let i=0;i<n*n;i++)a.push(hh(i+seed*977,o*131+seed));R.push({n:n,a:a})}
        for(let py=0;py<N;py++)for(let px=0;px<N;px++){let v=0,w=.5,tw=0;for(let o=0;o<5;o++){const L=R[o],fx=px/N*L.n,fy=py/N*L.n,ix=Math.floor(fx),iy=Math.floor(fy),tx=mnSm(fx-ix),ty=mnSm(fy-iy),A=function(i,j){return L.a[((j%L.n)*L.n+(i%L.n))]},
            a=A(ix,iy)+(A(ix+1,iy)-A(ix,iy))*tx,b=A(ix,iy+1)+(A(ix+1,iy+1)-A(ix,iy+1))*tx;v+=(a+(b-a)*ty)*w;tw+=w;w*=.55}v/=tw;const al=mnSm((v-lo)/(hi-lo)),sh=1-dk*mnSm((v-lo)/(hi-lo)*1.3),k=(py*N+px)*4;
          im.data[k]=Math.round(78*sh+20);im.data[k+1]=Math.round(82*sh+20);im.data[k+2]=Math.round(90*sh+22);im.data[k+3]=Math.round(255*al*.97)}
        x.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t},
      lay=function(tx,y,sz,cz,rep){tx.repeat.set(rep,rep);const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial({map:tx,transparent:true,fog:false,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=Math.PI/2;m.position.set(0,y,cz);mnScene.add(m);return m};
    const a=lay(tex(3,.34,.62,.35),62,1900,-560,4),b=lay(tex(7,.5,.72,.55),36,1100,-330,3);mnClouds.push({m:a,v:.0011},{m:b,v:.0026});mnL.cloud=[a.material,b.material]},
  // a companhia na crista: cada tipo de homem vira dez malhas prontas, uma por passo do ciclo da marcha (com a bandeira do rei
  // pintada nas cores da textura); na cena, cada homem é uma malha que troca de passo
  function(B){const NF=10,TIP={off:{o:{kind:'capitao',officer:true,hair:'repartido',hairColor:'castanho'},p:function(u,t){poseMarchOff(u,t,false)}},en:{o:{kind:'porta',flag:'rei'},p:function(u,t){poseMarchEn(u,t,false);if(u.flag)for(let k=0;k<3;k++)flagUpdate(u,t+k*.05)}},
      fig:{o:{kind:'tambor'},p:function(u,t){poseFig(u,t,'march')}},fuz:{o:{},p:function(u,t){poseMarch(u,t,false)}}};B.FR={};
    for(const k in TIP){try{const u=unit(false,mnScene,GH,TIP[k].o);u.fig.position.set(0,-50,0);const L=[];for(let f=0;f<NF;f++){TIP[k].p(u,f/NF*MARCH_T);if(u.hair)syncHair(u);const a=mnBake([u.fig],.07,u.fig);L.push(mnBakeMesh(a,null))}
      L.forEach(function(m){if(m)mnScene.remove(m)});B.FR[k]=L.map(function(m){return m?m.geometry:null});mnScene.remove(u.fig)}catch(e){}}
    const L=[['off',0,0],['en',2.2,0],['fig',4.0,0]];for(let k=0;k<12;k++)L.push(['fuz',5.8+Math.floor(k/2)*1.45,k%2?.6:-.6]);
    L.forEach(function(q,i){const F=B.FR[q[0]];if(!F||!F[0])return;const m=new THREE.Mesh(F[0],mnBakeMat);mnScene.add(m);mnMarch.push({m:m,F:F,s:q[1],o:q[2],ph:(i*.137)%1})})},
  // os corvos, a chuva, o raio e as partículas
  function(B){[[2.8,-.2,.4],[-1.1,-2.3,2.4],[-2.2,-6.0,-1.2],[1.4,-19.2,1.6]].forEach(function(q,i){const c=mnCrowMk();c.g.position.set(q[0],(B.H?B.H(q[0],q[1]):0)+.08,q[1]);c.y0=c.g.position.y;c.g.rotation.y=q[2];mnCrowFold(c,1);c.mode='bica';c.ph=i*1.9;mnCrow.push(c)});
    {const c=mnCrowMk();mnFlag.grp.updateMatrixWorld(true);const v=mnFlag.grp.localToWorld(new THREE.Vector3(0,3.98,0));c.g.position.copy(v);c.g.rotation.y=-2.2;mnCrowFold(c,1);c.mode='poleiro';c.ph=0;mnCrow.push(c)}
    for(let i=0;i<6;i++){const c=mnCrowMk();c.mode='voa';c.r=3.5+Math.random()*5;c.h=5.5+Math.random()*3;c.w=(.22+Math.random()*.16)*(i%3?1:-1);c.a=Math.random()*6.283;c.ph=Math.random()*9;c.cx=4+Math.random()*3;c.cz=-10-Math.random()*5;mnCrow.push(c)}
    {const N=900,P=new Float32Array(N*6),D=[];for(let i=0;i<N;i++)D.push([(Math.random()-.5)*32,Math.random()*13,-28+Math.random()*34,13+Math.random()*6]);
      const gq=new THREE.BufferGeometry();gq.setAttribute('position',new THREE.BufferAttribute(P,3));const ls=new THREE.LineSegments(gq,new THREE.LineBasicMaterial({color:0xaab5c3,transparent:true,opacity:.34,depthWrite:false,fog:false}));ls.frustumCulled=false;mnScene.add(ls);mnRain={g:gq,P:P,D:D}}
    {const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xeef2ff,fog:false,side:THREE.DoubleSide}));m.visible=false;m.frustumCulled=false;mnScene.add(m);mnBolt=m}
    mnFum=(B.CRAT||[]).slice(0,4).map(function(c){return {x:c[0],y:(B.H?B.H(c[0],c[1]):0)+.1,z:c[1],t:Math.random()}});
    mnPartIni()}];
// os mortos de i0 a i1: deitados conforme a inclinação do chão (um grupo inclinado por fora), postos na morte e juntados
function mnMortos(B,i0,i1){const viv=function(v,c,x){return Object.assign({kind:'infectado',vivo:true,zvar:v,zcor:c},x||{})},ROUPA={frances:viv('frances',0),frances2:viv('frances',2),prussiano:viv('prussiano',0),lutzow:viv('lutzow',0),carroceiro:viv('carroceiro',0,{musket:false})};
  for(let i=i0;i<i1;i++){const m=MN_MORTOS[i],x=m[1],z=m[2],H=B.H||mnH,y=H(x,z),gx=(H(x+.6,z)-H(x-.6,z))/1.2,gz=(H(x,z+.6)-H(x,z-.6))/1.2,q=true;
    const g=new THREE.Group();g.position.set(x,y-.02,z);g.rotation.set(-Math.atan(gz),0,Math.atan(gx));mnScene.add(g);
    try{let u;if(typeof m[0]==='string'&&m[0][0]==='z'){const zi=+m[0].slice(1);u=unit(true,g,GH,K_ZT[zi]?{zvar:K_ZT[zi],zcor:zi%3}:{zShako:true});u.fig.rotation.y=m[3];zArmReset(u);zDeath(u,m[4],ZDEATH[m[4]].T+1.5)}
      else{u=unit(false,g,GH,m[0]===0?{}:ROUPA[m[0]]);u.fig.rotation.y=m[3];const T=soldDeathDemo(u,m[4],0);soldDeathDemo(u,m[4],T+.03);if(u.hair)syncHair(u)}
      mnBake([g],q,null,B.estatico)}catch(e){}
    mnScene.remove(g)}}
function menuPasso(){if(mnReady)return 1;if(!mnB)mnB={k:0};MN_PASSOS[mnB.k++](mnB);if(mnB.k>=MN_PASSOS.length){mnReady=true;mnB=null;return 1}return mnB.k/MN_PASSOS.length}
function menuBuild(){while(!mnReady)menuPasso()}
// o raio: de dentro das nuvens até ao horizonte, aos zigue-zagues, com um ramo
function mnBoltNew(){const P=[],x0=-150+Math.random()*300,z0=-330-Math.random()*60,seg=function(a,b,w){P.push(a[0]-w,a[1],a[2],a[0]+w,a[1],a[2],b[0]+w,b[1],b[2],a[0]-w,a[1],a[2],b[0]+w,b[1],b[2],b[0]-w,b[1],b[2])};
  let p=[x0,110,z0];const pts=[p];for(let i=0;i<13;i++){p=[p[0]+(Math.random()-.5)*16,p[1]-8-Math.random()*3,p[2]];pts.push(p)}for(let i=0;i<pts.length-1;i++)seg(pts[i],pts[i+1],1.3-i*.06);
  let q=pts[4];for(let i=0;i<5;i++){const r=[q[0]+5+Math.random()*9,q[1]-6-Math.random()*4,q[2]];seg(q,r,.7);q=r}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));mnBolt.geometry.dispose();mnBolt.geometry=g}
function stepMenu(dt){if(!mnReady)return;mnT+=dt;const t=mnT,wind=.55+.45*Math.sin(t*.23)*Math.sin(t*.11+1);
  // a câmera: baixa, entre os mortos; desliza de lado e avança e recua muito devagar
  const pt=camMn.aspect<1,fv=pt?62:38;if(camMn.fov!==fv){camMn.fov=fv;camMn.updateProjectionMatrix()}
  camMn.position.set(.5+1.5*Math.sin(t*.045),(pt?1.9:1.6)+.1*Math.sin(t*.07),(pt?8.6:6.3)-.7*(.5-.5*Math.cos(t*.033)));camMn.lookAt(-.4+.6*Math.sin(t*.045+.7),pt?2.6:3.15,-12);
  if(mnCam){camMn.position.set(mnCam[0],mnCam[1],mnCam[2]);camMn.lookAt(mnCam[3],mnCam[4],mnCam[5])}
  // o relâmpago: um clarão duplo, o raio por um instante e, conforme a distância, o trovão uns segundos depois
  mnFl.t-=dt;if(mnFl.t<=0){mnFl.t=10+Math.random()*14;mnFl.s=0;mnBoltNew();mnFl.th=.9+Math.random()*2.4}
  mnFl.s+=dt;const s=mnFl.s,f=s<.07?1:s<.15?.2:s<.23?.8:s<.7?.8*(1-(s-.23)/.47):0;mnBolt.visible=s<.3&&(s<.07||s>.15);
  if(mnFl.th>0){mnFl.th-=dt;if(mnFl.th<=0)SND.play('trovao'+(1+Math.floor(Math.random()*5)),.5+.4*Math.random(),.9+Math.random()*.15)}
  mnL.hemi.intensity=.95+f*1.1;mnL.flash.intensity=f*1.8;mnL.sky.color.setScalar(1+f*1.2);mnL.cloud.forEach(function(q){q.color.setScalar(1+f*1.5)});const fc=1+f*.6;mnScene.fog.color.setHex(MN_SKY).multiplyScalar(fc);mnScene.background.copy(mnScene.fog.color);
  // o fogo da quinta e a fumaça preta que o vento leva para a direita; as crateras ainda fumegam
  const fl=.75+.25*Math.sin(t*11.3)*Math.sin(t*7.1+1)+.12*Math.sin(t*23);mnL.fire.intensity=2.6+fl*1.2;
  mnFlames.forEach(function(q){const k=.75+.35*Math.sin(t*(7+q.k*2.3)+q.k*2)*Math.sin(t*(4.3+q.k))+.1*Math.sin(t*29+q.k);q.m.scale.set(.9+.15*Math.sin(t*9+q.k),k,.9+.15*Math.cos(t*8+q.k));q.m.position.y=q.y+q.h*k/2;q.m.rotation.y=t*(1.2+q.k*.3)});
  mnGlow.forEach(function(q,i){const k=i<2?.85+.25*Math.sin(t*(8+i*3))*Math.sin(t*5.1+i):1;q.s.scale.set(q.sc*k,q.sc*k*q.fl,1);q.s.material.opacity=q.op*k});
  const FX=mnL.fx[0],FY=mnL.fx[1],FZ=mnL.fx[2];
  mnEmit[0]-=dt;if(mnEmit[0]<=0){mnEmit[0]=.9;mnPuff(FX+(Math.random()-.5)*3,FY+5,FZ+(Math.random()-.5)*2,{life:24,s0:1.6,s1:10,op:.55,vx:.9+1.1*wind,vy:1.5,col:0x211f1e})}
  mnEmit[1]-=dt;if(mnEmit[1]<=0){mnEmit[1]=.16;mnPuff(FX+(Math.random()-.5)*3,FY+4,FZ+(Math.random()-.5)*1.5,{life:1.8,s0:.14,s1:.05,op:1,vy:2.5+Math.random()*1.5,vx:1+Math.random(),col:Math.random()<.5?0xffb040:0xff7a20})}
  mnEmit[2]-=dt;if(mnEmit[2]<=0){mnEmit[2]=2.2;mnPuff(50+Math.random()*3,mnH(50,-156)+6,-156,{life:30,s0:3,s1:14,op:.4,vx:1.2,vy:1.3,col:0x2b2927})}
  for(let i=0;i<mnFum.length;i++){const c=mnFum[i];c.t-=dt;if(c.t<=0){c.t=1.1+Math.random()*.8;mnPuff(c.x+(Math.random()-.5)*.8,c.y,c.z+(Math.random()-.5)*.8,{life:8,s0:.3,s1:2.2,op:.2,vx:.4+.6*wind,vy:.5,col:0x4a4c50})}}
  // respingos da chuva no chão perto da câmera
  mnEmit[3]-=dt;while(mnEmit[3]<=0){mnEmit[3]+=.04;const x=camMn.position.x+(Math.random()-.5)*12,z=camMn.position.z-1.5-Math.random()*9;mnPuff(x,mnH(x,z)+.03,z,{life:.22,s0:.025,s1:.05,op:.55,vy:.5,col:0xc7ced8})}
  mnPartStep(dt,t);
  // a chuva
  {const R=mnRain,P=R.P,cx=camMn.position.x,cz=camMn.position.z,vx=2+2.5*wind;for(let i=0;i<R.D.length;i++){const d=R.D[i];d[1]-=d[3]*dt;d[0]+=vx*dt;if(d[1]<0){d[1]+=13;d[0]=(Math.random()-.5)*32}if(d[0]>16)d[0]-=32;
      const x=cx+d[0],z=cz+d[2],y=d[1],j=i*6;P[j]=x;P[j+1]=y;P[j+2]=z;P[j+3]=x-vx*.045;P[j+4]=y+d[3]*.045;P[j+5]=z}R.g.attributes.position.needsUpdate=true}
  // a bandeira: molhada, bate devagar e pende; nas rajadas abre mais (a 30 quadros por segundo basta)
  if(mnFlag){mnFlag.t+=dt;if(mnFlag.t>=.033){mnFlag.t=0;const P=mnFlag.g.attributes.position,B=mnFlag.b,w=wind;for(let i=0;i<P.count;i++){const x=B[i*3],y=B[i*3+1],u=x/1.75;
      P.setZ(i,(Math.sin(x*2.6-t*3.1+y*.7)*.12+Math.sin(x*6.2-t*5.2)*.03)*u*(.4+.8*w));P.setY(i,y-(.5-.32*w)*u*u-.04*Math.sin(x*2-t*2.2)*u);P.setX(i,x*(.93+.07*w))}P.needsUpdate=true;mnFlag.g.computeVertexNormals()}}
  // a companhia: cada homem anda pela crista e, saindo pela esquerda, volta pela direita (a coluna nunca se parte)
  {const xh=1-t*1.05;for(let i=0;i<mnMarch.length;i++){const q=mnMarch[i],x=-48+(((xh+q.s+48)%96)+96)%96,mz=mnRZ(x-.5)-mnRZ(x+.5),z=mnRZ(x)+.4+q.o,ph=(((t/MARCH_T+q.ph)%1)+1)%1,G=q.F[Math.floor(ph*q.F.length)%q.F.length];
      q.m.position.set(x,mnH(x,z),z);q.m.rotation.y=Math.atan2(-1,mz);if(G&&q.m.geometry!==G)q.m.geometry=G}}
  // os corvos
  for(let i=0;i<mnCrow.length;i++){const c=mnCrow[i];if(c.mode==='voa'){c.a+=c.w*dt;const x=c.cx+Math.cos(c.a)*c.r,z=c.cz+Math.sin(c.a)*c.r,y=c.h+.6*Math.sin(t*.5+c.ph);c.g.position.set(x,y,z);c.g.rotation.set(0,-c.a+(c.w>0?0:Math.PI),c.w>0?.35:-.35);
      const cy=(t+c.ph)%6,fp=cy<2.2?Math.sin(t*10+c.ph)*.75:.12+.05*Math.sin(t*2+c.ph);c.wl.rotation.set(0,0,fp);c.wr.rotation.set(0,0,-fp)}
    else if(c.mode==='bica'){const cy=(t+c.ph)%3.2,pk=cy<.9?Math.max(0,Math.sin(cy/.9*Math.PI*3))*.9:0;c.b.rotation.x=pk;c.b.position.y=-.03*pk;if(cy>2.6&&cy<2.75)c.g.position.y=c.y0+.12*Math.sin((cy-2.6)/.15*Math.PI);else c.g.position.y=c.y0}
    else{const cy=(t+3)%7;c.b.rotation.y=cy<3?0:cy<5?.7:-.4}}
  mnCaw-=dt;if(mnCaw<=0){mnCaw=5+Math.random()*9;SND.play('corvo'+(1+Math.floor(Math.random()*3)),.22+.15*Math.random(),null,2)}
  mnClouds.forEach(function(c){c.m.material.map.offset.x-=c.v*(.5+wind)*dt})}
// ---------- os botões do menu e das configurações
(function(){const el=document.getElementById('menu'),main=document.getElementById('mn-main'),cfg=document.getElementById('mn-cfg'),foot=document.getElementById('mn-foot'),dif=document.getElementById('mn-dif');
  // v70: Campanha abre a escolha da dificuldade de uma marcha nova; com uma marcha em andamento, o primeiro botão volta a ela
  function irCampanha(nova){location.hash='#campanha';setTimeout(function(){if(!document.body.classList.contains('kfull'))document.getElementById('k-full').click()},60);if(nova&&kS)setTimeout(function(){kStart()},120)}
  dif.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;dif.hidden=true;main.hidden=false;el.classList.remove('cfg');if(b.dataset.a==='voltar')return;if(b.dataset.a==='continuar'){if(kS&&!kS.over){irCampanha(false);return}const G=window.kSalvoLe&&kSalvoLe();if(G){CFG.dif=G.dif;cfgSave();kCarga=G;irCampanha(true)}return}CFG.dif=+b.dataset.d;cfgSave();kCarga=null;kS0=0;irCampanha(true)});
  {const fg=cfg.querySelector('.grp[data-k="figs"]'),mk=function(k,nome,ops){const d=document.createElement('div');d.className='grp';d.dataset.k=k;const sp=document.createElement('span');sp.textContent=nome;d.appendChild(sp);ops.forEach(function(o){const b=document.createElement('button');b.dataset.v=o[0];b.textContent=o[1];d.appendChild(b)});return d};
    if(fg&&!cfg.querySelector('.grp[data-k="auto"]')){const L=function(pt,en){return CFG.lang===1?en:pt},a=mk('auto',L('Desempenho','Performance'),[[1,L('Automático','Automatic')],[0,L('Fixo','Fixed')]]),f=mk('fps',L('Quadros/s','Frame rate'),[[0,L('Ocultos','Hidden')],[1,L('Na tela','On screen')]]);fg.parentNode.insertBefore(a,fg.nextSibling);a.parentNode.insertBefore(f,a.nextSibling)}}
  const sync=function(){cfg.querySelectorAll('.grp').forEach(function(gp){const k=gp.dataset.k;gp.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',Math.abs(+b.dataset.v-CFG[k])<1e-6?'true':'false')})})};
  window.menuMusic=function(){const want=tab==='menu'&&CFG.musica>0&&!window.kBootOn;SND.music(want);SND.amb(tab==='menu'?{amb_chuva:.5,amb_vento:.22,bandeira:.08,corvos:.1}:{});foot.textContent='';foot.hidden=true;mnSync()};
  // v77: "Continuar campanha" no menu principal, com a marcha em andamento ou o último ponto salvo
  function mnSync(){const bc=main.querySelector('[data-a="continuar"]');if(!bc)return;const vivo=!!(kS&&!kS.over),G=!vivo&&window.kSalvoLe&&!window.FSQ_HG?kSalvoLe():null;bc.hidden=!vivo&&!G;
    if(window.FSQ_HG){const b=bc.querySelector('b');if(b)b.textContent=trL('Voltar à batalha','Back to the battle')}
    const sm=document.getElementById('mn-salvo2');if(sm)sm.textContent=vivo?trL('Marcha em andamento','March in progress'):G?[G.lug||G.pt,G.vivos+' '+trL('homens','men'),[trL('Recruta','Recruit'),trL('Veterano','Veteran'),trL('Desesperado','Desperate')][G.dif===0||G.dif===2?G.dif:1]].filter(Boolean).join(' · '):''}
  window.mnSync=mnSync;
  // v80: o APK de Hougoumont (window.FSQ_HG): o mesmo menu, com o nome da batalha e um botão só para ela
  if(window.FSQ_HG)setTimeout(function(){document.title='Form Square! Hougoumont';const sb=el.querySelector('.mn-sub');if(sb)sb.textContent=trL('Hougoumont · A Última Linha · Junho de 1815','Hougoumont · The Last Line · June 1815');
    const bc=main.querySelector('[data-a="campanha"]');if(bc)bc.textContent=trL('Defender Hougoumont','Defend Hougoumont');const nm=dif.querySelector('.mn-dt');if(nm)nm.textContent=trL('Nova batalha','New battle');
    const bm=dif.querySelector('[data-a="continuar"] b');if(bm)bm.textContent=trL('Voltar à batalha','Back to the battle');const kb=document.querySelector('#kboot h1');if(kb)kb.innerHTML='Form Square!<br><span style="font-size:.55em">Hougoumont</span>'},0)
  function continuar(){if(kS&&!kS.over){irCampanha(false);return true}const G=window.kSalvoLe&&kSalvoLe();if(G){CFG.dif=G.dif;cfgSave();kCarga=G;irCampanha(true);return true}return false}
  // v77: depois de recarregar a página (os gráficos não voltaram do segundo plano), retoma o ponto salvo sozinho
  try{if(sessionStorage.getItem('fsq-retoma')){sessionStorage.removeItem('fsq-retoma');setTimeout(function(){window.kBootOn=false;const kb=document.getElementById('kboot');if(kb)kb.hidden=true;continuar()},400)}}catch(e){}
  ['pointerdown','pointerup','touchend','click','keydown'].forEach(function(n){document.addEventListener(n,function(){SND.unlock();window.menuMusic()},true)});
  main.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='campanha'){main.hidden=true;dif.hidden=false;el.classList.add('cfg');{const bc=dif.querySelector('[data-a="continuar"]'),G=!(kS&&!kS.over)&&window.kSalvoLe?kSalvoLe():null;bc.hidden=true;document.getElementById('mn-salvo').textContent=G?[G.lug||G.pt,G.vivos+' homens',['Recruta','Veterano','Desesperado'][G.dif===0||G.dif===2?G.dif:1]].filter(Boolean).join(' · '):''}const v=CFG.dif===0||CFG.dif===2?CFG.dif:1;dif.querySelectorAll('button[data-d]').forEach(function(x){x.setAttribute('aria-pressed',+x.dataset.d===v?'true':'false')})}
    else if(a==='continuar'){continuar()}else if(a==='oficina')location.hash='#modelos';else if(a==='mapa')location.hash='#mapa';else if(a==='config'){main.hidden=true;cfg.hidden=false;el.classList.add('cfg');sync()}});
  try{if(sessionStorage.getItem('barricada-cfg-aberta')){sessionStorage.removeItem('barricada-cfg-aberta');main.hidden=true;cfg.hidden=false;el.classList.add('cfg');sync()}}catch(e){}
  cfg.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='voltar'){cfg.hidden=true;main.hidden=false;el.classList.remove('cfg');return}const k=b.closest('.grp').dataset.k,v=+b.dataset.v;if(k==='lang'&&v===CFG.lang)return;CFG[k]=v;cfgSave();sync();SND.vol();
    // v69: o idioma vale para a página inteira: recarrega e volta às configurações
    if(k==='lang'){try{sessionStorage.setItem('barricada-cfg-aberta','1')}catch(e2){}location.reload();return}
    if(k==='musica')window.menuMusic();else if(k==='efeitos')SND.loot();else if(k==='pos')resize();else if(k==='res'){kRes=v;resize()}else if(k==='figs'&&kRT){kBakeStart()}})})();
// v75: a tela de abertura. Cobre tudo enquanto a cena do menu se faz (um passo de cada vez, com a barra) e no fim pede um toque,
// que também destrava o som (o navegador só deixa tocar depois de um gesto) e começa a música. Aberta direto noutra aba
// (#campanha…), some logo; nos testes, sai sozinha quando a cena fica pronta
let mnFaz=false;window.kBootOn=false;
function mnConstroi(){if(mnReady){kBootPronto();return}if(mnFaz)return;mnFaz=true;const bar=document.getElementById('kb-fill');
  const passo=function(){const t0=performance.now();let p=0;do{p=menuPasso()}while(p<1&&performance.now()-t0<16);if(bar)bar.style.width=Math.round(p*100)+'%';if(p<1)setTimeout(passo,0);else{mnFaz=false;kBootPronto()}};setTimeout(passo,40)}
function kBootPronto(){const el=document.getElementById('kboot');if(!el||!window.kBootOn)return;requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('pronto');if(window.K_TESTE)kBootSai()})})}
function kBootSai(){const el=document.getElementById('kboot');if(!el||!window.kBootOn)return;window.kBootOn=false;el.classList.add('sai');setTimeout(function(){el.hidden=true},950);if(window.menuMusic)window.menuMusic()}
(function(){const el=document.getElementById('kboot');if(!el)return;const h=location.hash;if(h&&h!=='#menu'&&h!=='#'){el.hidden=true;return}window.kBootOn=true;
  ['pointerdown','pointerup','click'].forEach(function(n){el.addEventListener(n,function(){if(!el.classList.contains('pronto'))return;SND.unlock();kBootSai();if(window.menuMusic)window.menuMusic()})})})();
