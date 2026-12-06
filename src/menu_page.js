// ================= MENU, CONFIGURAÇÕES E SOM =================
// As configurações ficam guardadas no aparelho: volume da música e dos efeitos, resolução do desenho (altura em pontos; o
// palco estica isso em pixel art), tamanho das figuras da campanha (lado de cada figura na folha, em pontos) e, v69, o idioma
// (0 português, 1 inglês; sem escolha guardada, o do aparelho).
const MN_RES=360,CFG=(function(){const big=(navigator.deviceMemory||4)>=4,d={musica:.6,efeitos:.7,res:big?720:540,figs:big?80:64,pos:1,pix:1,lang:/^pt/i.test(navigator.language||'pt')?0:1,dif:1,tut:1,voz:1};try{const s=JSON.parse(localStorage.getItem('barricada-cfg2')||'{}');for(const k in d)if(typeof s[k]==='number'&&isFinite(s[k]))d[k]=s[k]}catch(e){}
  d.figs=Math.min(96,d.figs);if(renderer.capabilities.maxTextureSize<4096)d.figs=64;return d})();
function cfgSave(){try{localStorage.setItem('barricada-cfg2',JSON.stringify(CFG))}catch(e){}}
// ---------- som. Os efeitos e os ambientes são gravações (BigSoundBank.com, de Joseph Sardin, em CC0), carregadas da pasta
// sons/; se um arquivo faltar, toca a versão sintetizada. A música do menu é uma gravação ("Luto", feita no Eleven Music); sem
// ela, toca "Dumbarton's Drums", a marcha dos Royal Scots (melodia tradicional, publicada em 1697), em pífaro e tambor sintetizados.
const SND=(function(){let musS=null,musEsp=0,musFalha=false,ac=null,mus=null,sfx=null,ambG=null,nbuf=null,on=false,timer=null,t0=0,g8=0,lfo=null,unl=false,loading=false;const BUF={},AMB={},last={},
  FILES=['musica_menu','amb_chuva','amb_vento','bandeira','corvos','corvo1','corvo2','corvo3','trovao1','trovao2','trovao3','trovao4','trovao5','amb_noite','amb_fogo','amb_dia','passos','comer','tiro1','tiro2','tiro3','pistola','corte','zunido','soco1','soco2','soco3','zumbi1','zumbi2','zumbi3','zumbi4','zumbi5','porta','ranger','madeira','queda','caixa1','caixa2','rufo','grito','saque','sino','amb_vendaval','amb_assobio','amb_coracao','moscas','sussurro','coruja','ossos1','ossos2','lama','rangido','canhao','dor','falha'];const E8=.265,TR=9;
  const N={C:0,D:2,E:4,F:5,G:7,A:9,B:10};                                   // em fá maior: o si é bemol
  const P=function(txt){const o=[];let t=0;txt.split(/\s+/).forEach(function(k){if(!k||k==='|')return;const m=k.split(':'),d=+m[1];o.push([t,12*(+m[0][1]+1)+N[m[0][0]]+TR,d]);t+=d});return o};
  const A=P('F4:1 G4:1 | A4:3 C5:1 A4:1 B4:1 G4:1 A4:1 | F4:2 C5:1.5 D5:.5 C5:2 B4:1 A4:1 | G4:1 F4:1 G4:1 A4:1 B4:1 A4:1 G4:1 F4:1 | D4:2 D5:1.5 E5:.5 D5:2 C5:1 D5:1 | F5:3 G5:1 A5:1 G5:1 F5:1 D5:1 | C5:1 A4:1 C5:1 D5:1 F5:3 F4:1 | G4:1 A4:1 F5:1 D5:1 C5:1 A4:1 G4:1 F4:1 | D4:2 D5:1.5 E5:.5 D5:2'),
    B=P('C5:1 D5:1 | F5:3 G5:1 F5:1 G5:1 A5:1 G5:1 | F5:2 A5:1.5 B5:.5 A5:2 G5:1 F5:1 | G5:1 F5:1 G5:1 A5:1 B5:1 A5:1 G5:1 F5:1 | D5:2 G5:1.5 A5:.5 G5:2 F5:1 D5:1 | C5:1 D5:1 F5:1 G5:1 A5:1 G5:1 F5:1 D5:1 | C5:1 A4:1 C5:1 D5:1 F5:2 F5:1 G5:1 | A5:1 G5:1 F5:1 D5:1 C5:1 A4:1 G4:1 F4:1 | D4:2 D5:1.5 E5:.5 D5:2');
  // a volta inteira: A A B B (256 colcheias); cada parte começa duas colcheias antes do seu primeiro compasso
  const LOOP=[];[A,A,B,B].forEach(function(S,k){S.forEach(function(n){LOOP.push([((k*64-2+n[0])%256+256)%256,n[1],n[2]])})});
  const BY=[];for(let i=0;i<256;i++)BY.push([]);LOOP.forEach(function(n){BY[Math.floor(n[0]+1e-6)].push(n)});
  function ctx(){if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;try{ac=new AC()}catch(e){return null}mus=ac.createGain();sfx=ac.createGain();ambG=ac.createGain();const cp=ac.createDynamicsCompressor();mus.connect(cp);sfx.connect(cp);ambG.connect(cp);cp.connect(ac.destination);
      nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;lfo=ac.createOscillator();lfo.frequency.value=5.3;lfo.start();vol()}
    if(ac.state==='suspended')ac.resume();return ac}
  function vol(){if(mus){mus.gain.value=CFG.musica*.55;sfx.gain.value=CFG.efeitos*.9;ambG.gain.value=CFG.efeitos*.8}}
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
  // pífaro: fundamental e segundo harmônico, um sopro de ruído, ataque com um toque de língua; dois tocadores (um pouco desafinados)
  function fife(t,midi,dur){const f=440*Math.pow(2,(midi-69)/12),len=Math.max(.07,dur*E8-.035);[[-5,.5],[6,.42]].forEach(function(v){const o=ac.createOscillator(),o2=ac.createOscillator(),a=ac.createGain(),a2=ac.createGain(),vb=ac.createGain();
      o.frequency.value=f;o2.frequency.value=f*2;o.detune.value=v[0];o2.detune.value=v[0];vb.gain.value=7;lfo.connect(vb);vb.connect(o.detune);vb.connect(o2.detune);
      a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v[1]*.2,t+.022);a.gain.setValueAtTime(v[1]*.17,t+Math.max(.03,len-.04));a.gain.linearRampToValueAtTime(0,t+len);a2.gain.value=.2;o.connect(a);o2.connect(a2);a2.connect(a);a.connect(mus);o.start(t);o2.start(t);o.stop(t+len+.03);o2.stop(t+len+.03)});
    noise(t,Math.min(.09,len),f*2,f*2,6,.045,mus)}
  function snare(t,g){noise(t,.085,2400,1500,.9,g*.34,mus);tone(t,.05,210,150,g*.1,mus,'triangle')}
  function bass(t,g){tone(t,.2,82,44,g*.5,mus)}
  // a caixa: compasso de marcha (acentos no 1 e no 3, toques leves, rufo de cinco na última colcheia); rufo longo no fim das frases
  function drums(g,t){if(g<16){if(g<8){for(let q=0;q<4;q++)snare(t+q*E8/4,.25+.6*(g*4+q)/32)}else{const k=g-8;if(k===0||k===2||k===4)snare(t,1),bass(t,1)}return}
    const n=(g-16)%256,k=n%8,bar=Math.floor(n/8)%8;if(k===0||k===4){snare(t,1);snare(t-.03,.35);bass(t,k===0?1:.75)}else if(k===2||k===6)snare(t,.6);else if(k===1||k===3||k===5)snare(t,.28);
    if(k===7||(bar%4===3&&k===6))for(let q=0;q<4;q++)snare(t+q*E8/4,.3+.12*q)}
  function tick(){if(!on||!ac)return;while(t0+g8*E8<ac.currentTime+.4){const t=t0+g8*E8,n=((g8-16)%256+256)%256;if(g8>=16||n>=254)BY[n].forEach(function(q){fife(t+(q[0]-n)*E8,q[1],q[2])});drums(g8,t);g8++}}
  // v71: as vozes das falas: cada arquivo é carregado na primeira vez e guardado; toca no canal dos efeitos e abaixa a música e
  // os ambientes enquanto fala. voz() devolve {ended, stop()}; sem áudio ligado (ou sem o arquivo), já vem terminada
  const VZ={};let duckN=0;
  function vozCarrega(p,cb){let q=VZ[p];if(q){if(q.done){if(cb)cb(q.b)}else if(cb)q.cb.push(cb);return}
    q=VZ[p]={b:null,done:false,cb:cb?[cb]:[]};const fim=function(b){q.b=b||null;q.done=true;const L=q.cb;q.cb=[];L.forEach(function(f){try{f(q.b)}catch(e){}})};
    if(!ac){fim(null);return}const x=new XMLHttpRequest();x.open('GET',p);x.responseType='arraybuffer';
    x.onload=function(){if(x.response&&x.response.byteLength>500){try{ac.decodeAudioData(x.response,fim,function(){fim(null)})}catch(e){fim(null)}}else fim(null)};x.onerror=function(){fim(null)};try{x.send()}catch(e){fim(null)}}
  function duck(d){duckN=Math.max(0,duckN+d);if(!mus||!ac)return;const t=ac.currentTime,k=duckN>0;mus.gain.setTargetAtTime(CFG.musica*.55*(k?.4:1),t,.15);ambG.gain.setTargetAtTime(CFG.efeitos*.8*(k?.5:1),t,.25)}
  function voz(p,g){const h={ended:false,src:null,stop:function(){if(h.src){try{h.src.stop()}catch(e){}}else h.ended=true}};
    if(!ac||ac.state!=='running'||CFG.efeitos<=0){h.ended=true;return h}
    vozCarrega(p,function(b){if(h.ended)return;if(!b||!ac||ac.state==='closed'){h.ended=true;return}const s=ac.createBufferSource(),a=ac.createGain();s.buffer=b;a.gain.value=g||1;s.connect(a);a.connect(sfx);
      s.onended=function(){if(h.src===s){h.src=null;h.ended=true;duck(-1)}};h.src=s;duck(1);s.start()});return h}
  return {vol:vol,unlock:function(){unl=true;if(ctx())load()},play:play,seq:seq,has:function(n){return !!BUF[n]},amb:function(w){want=w||{};amb()},playing:function(){return on},
    voz:voz,vozPre:function(p){if(ac)vozCarrega(p)},
    // v73: a música do menu é uma gravação (sons/musica_menu.mp3, orquestral) em laço, que entra e sai devagar; sem o arquivo,
    // toca a marcha de pífaro e tambor de antes
    music:function(go){if(go===on)return;if(!go){on=false;clearInterval(timer);if(mus&&ac){mus.gain.cancelScheduledValues(ac.currentTime);mus.gain.setTargetAtTime(0,ac.currentTime,.12);const ms=musS;musS=null;setTimeout(function(){if(ms)try{ms.stop()}catch(e){}if(!on)vol()},900)}return}
      if(!unl||!ctx()||ac.state!=='running')return;on=true;
      if(FILES.indexOf('musica_menu')>=0&&!musFalha){const t=ac.currentTime;mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(0,t);
        const vai=function(){if(!on||musS)return;const b=BUF.musica_menu;if(!b){if(musEsp++<60){setTimeout(vai,250);return}musFalha=true;vol();t0=ac.currentTime+.15;g8=0;tick();timer=setInterval(tick,90);return}
          const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(mus);s.start();musS=s;const t2=ac.currentTime;mus.gain.setValueAtTime(0,t2);mus.gain.linearRampToValueAtTime(CFG.musica*.55,t2+2.5)};musEsp=0;vai();return}
      vol();t0=ac.currentTime+.15;g8=0;tick();timer=setInterval(tick,90)},
    shot:function(pistol,dist){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime,g=1/(1+(dist||0)/22);if(play(pistol?'pistola':'tiro'+(1+Math.floor(Math.random()*3)),g*(pistol?.7:.9)))return;noise(t,pistol?.16:.3,pistol?3200:2200,260,.6,g*(pistol?.5:.8),sfx,'lowpass');tone(t,.12,pistol?190:120,50,g*.5,sfx)},
    door:function(how){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime;if(how===2&&BUF.madeira){play('madeira',1);play('porta',.6,.8);return}if(how===1&&play('porta',1))return;if(how===0&&play('ranger',.8))return;for(let q=0;q<(how===2?3:1);q++){tone(t+q*.22,.16,how===2?160:95,45,.7,sfx);noise(t+q*.22,.12,900,300,.8,.5,sfx,'lowpass')}},
    loot:function(){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime;if(play('saque',.9,1))return;tone(t,.25,880,880,.18,sfx,'triangle');tone(t+.12,.35,1320,1320,.16,sfx,'triangle')},
    ready:function(){return !!ac&&ac.state==='running'},
    // v69: com o aplicativo em segundo plano, o som para (e volta quando ele volta)
    fundo:function(h){if(!ac)return;try{if(h)ac.suspend();else if(unl)ac.resume()}catch(e){}}}})();
document.addEventListener('visibilitychange',function(){SND.fundo(document.hidden)});
// ---------- v74: a cena do menu, "Depois de Quatre-Bras". O campo da batalha ao fim da tarde, debaixo de chuva: os mortos das
// três nações e os infectados pelo chão, os corvos (uns a bicar, outros às voltas no céu, um pousado no mastro); a bandeira do
// regimento, rasgada, cravada de viés no chão; o fuzil cravado pela baioneta com a barretina por cima; a carroça tombada com o
// cavalo morto. Na crista, contra o resto de luz do poente, o que sobrou da companhia marcha para longe, ao lado de uma quinta
// a arder. A câmera desliza devagar; de vez em quando um relâmpago ao longe e, uns segundos depois, o trovão.
const mnScene=new THREE.Scene(),camMn=new THREE.PerspectiveCamera(38,1,.1,900);
let mnReady=false,mnT=0,mnParts=[],mnClouds=[],mnPG=null,mnEmit=[0,0,0,0,0,0,0,0],mnCam=null,mnFlag=null,mnMarch=[],mnMarchT=0,mnGlow=[],mnCrow=[],mnRain=null,mnBolt=null,
  mnFl={f:0,t:6,s:9,th:-1},mnL={},mnFlames=[],mnCaw=4,mnCrowMat=null;
const MN_SKY=0x5b616b;mnScene.background=new THREE.Color(MN_SKY);mnScene.fog=new THREE.Fog(MN_SKY,14,240);
// partículas da cena (fumaça, fagulhas, respingos): bolinhas facetadas que sobem, crescem e somem
function mnPuff(x,y,z,o){let p=null;for(let i=0;i<mnParts.length;i++)if(mnParts[i].t>=mnParts[i].life){p=mnParts[i];break}
  if(!p){if(mnParts.length>190)return;const m=new THREE.Mesh(mnPG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:o.fog||false}));mnScene.add(m);p={m:m};mnParts.push(p)}
  p.t=0;p.life=o.life;p.s0=o.s0;p.s1=o.s1;p.op=o.op;p.vx=o.vx||0;p.vy=o.vy;p.vz=o.vz||0;p.m.position.set(x,y,z);p.m.material.color.setHex(o.col);p.m.visible=true;p.m.rotation.set(Math.random()*3,Math.random()*3,0)}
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
  const g=new THREE.Group(),b=new THREE.Group(),wl=new THREE.Group(),wr=new THREE.Group();b.add(new THREE.Mesh(G([].concat.apply([],body.map(function(p){return p}))),mat));
  wl.add(new THREE.Mesh(wing(1),mat));wr.add(new THREE.Mesh(wing(-1),mat));wl.position.set(.03,.03,0);wr.position.set(-.03,.03,0);b.add(wl);b.add(wr);g.add(b);g.scale.setScalar(.72);mnScene.add(g);return {g:g,b:b,wl:wl,wr:wr}}
function mnCrowFold(c,k){c.wl.rotation.set(0,1.45*k,-.15*k);c.wr.rotation.set(0,-1.45*k,.15*k);const s=1-.45*k;c.wl.scale.setScalar(s);c.wr.scale.setScalar(s)}
function menuBuild(){const g=Cenario.Geo(),HX=Cenario.HEX,hh=function(a,b){let h=(a*374761393+b*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296},
    mixc=function(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]},nz=function(x,z){return .5+.25*Math.sin(x*.9+z*.4)*Math.cos(z*1.1-x*.3)+.25*Math.sin(x*2.3-z*1.7+1.3)*Math.sin(z*.6+2)};
  // o chão: lama e trigo pisado perto, os talhões encharcados na encosta, a estrada na crista; mais longe, os campos no lusco-fusco
  const LAMA=HX(0x3f3428),LAMA2=HX(0x2f271f),TRIGO=HX(0x76683f),PASTO=HX(0x48532f),ESTR=HX(0x5a4c3b),FC=[HX(0x56603a),HX(0x6e6a45),HX(0x4b5833),HX(0x5a4a38),HX(0x64663f),HX(0x7a7350)],
    fid=function(x,z){return [Math.floor((x+z*.22)/38),Math.floor((z-x*.1)/31)]},
    cor=function(x,z){const rd=Math.abs(z-mnRZ(x)-.4);if(rd<2.4)return mixc(ESTR,LAMA2,rd<.5||rd>2?.35:0);
      if(z>-18){const n=nz(x,z),k=mnSm((n-.38)/.3);let c=mixc(LAMA,TRIGO,k);if(n<.3)c=mixc(c,LAMA2,mnSm((.3-n)/.12));return mixc(c,PASTO,mnSm((-z-8)/10)*.6)}
      if(z>-64){const f=fid(x,z),e=fid(x+2.5,z+2.5);return f[0]!==e[0]||f[1]!==e[1]?HX(0x39432a):FC[Math.floor(hh(f[0]+50,f[1]+90)*6)]}
      const f=fid(x*.8,z*.8),e=fid(x*.8+4,z*.8+4);return f[0]!==e[0]||f[1]!==e[1]?HX(0x333d27):FC[Math.floor(hh(f[0]+9,f[1]+31)*6)]},
    qd=function(x,z,cs){const c=cor(x+cs/2,z+cs/2),j=.86*(.9+.2*hh(Math.round(x*7),Math.round(z*7)));g.quad([x,mnH(x,z),z],[x+cs,mnH(x+cs,z),z],[x+cs,mnH(x+cs,z+cs),z+cs],[x,mnH(x,z+cs),z+cs],[c[0]*j,c[1]*j,c[2]*j])};
  for(let x=-16;x<16-1e-6;x+=.5)for(let z=-16;z<8-1e-6;z+=.5)qd(x,z,.5);
  for(let x=-64;x<64-1e-6;x+=2)for(let z=-64;z<8-1e-6;z+=2){if(x>=-16&&x+2<=16&&z>=-16&&z+2<=8)continue;qd(x,z,2)}
  for(let x=-336;x<336-1e-6;x+=6)for(let z=-334;z<-64-1e-6;z+=6)qd(x,z,6);
  // o trigo pisado em tufos, as poças (o céu cinzento nelas) e o sangue que a chuva espalha
  const MORTOS=[[2.3,.4],[.9,1.2],[-1.7,.8],[-3.7,-1.6],[-.5,-2.7],[3.8,-3.3],[1.3,-5.6],[-2.6,-6.5],[5.8,-7.9],[-5.4,-2.6],[-9.4,-6.6],[8.6,-12],[-10.5,-13.5],[10.4,-4.2],[-4.4,-5.2],[-7.6,-9.8],[-6.2,-7.6]],
    longe=function(x,z){for(let i=0;i<MORTOS.length;i++)if(Math.hypot(x-MORTOS[i][0],z-MORTOS[i][1])<1.5)return true;return false};
  Cenario.capim(g,{mat:function(x,z){const n=nz(x,z);return n>.52?'dry':n>.4?'grass':'none'},h:mnH},[-15,15,-15,6],1100,11,{alto:.55,avoid:longe});
  Cenario.capim(g,{mat:function(){return 'grass'},h:mnH},[-40,40,-44,-16],1400,13,{});
  const poca=function(x,z,r,col,y){const n=11;for(let i=0;i<n;i++){const a0=6.283*i/n,a1=6.283*(i+1)/n,r0=r*(.7+.5*hh(i,Math.round(x*9))),r1=r*(.7+.5*hh((i+1)%n,Math.round(x*9)));
      g.tri([x,y,z],[x+Math.cos(a0)*r0,y,z+Math.sin(a0)*r0*.8],[x+Math.cos(a1)*r1,y,z+Math.sin(a1)*r1*.8],col)}};
  [[-.6,3.2,.9],[2.8,4.4,.6],[-3.4,1.6,1.1],[1.4,-1.2,1.3],[-5.2,-2.6,.8],[4.8,-4.6,1.0],[-1.8,-8.2,1.4],[6.2,.8,.7],[-7.6,-6.2,1.2]].forEach(function(q){poca(q[0],q[1],q[2],HX(0x5c6370),.012)});
  [[2.2,.3,.55],[.85,1.1,.4],[-1.7,.8,.5],[-3.7,-1.6,.45],[-.5,-2.7,.5],[3.8,-3.3,.5],[1.3,-5.6,.6],[-2.6,-6.5,.6]].forEach(function(q){poca(q[0],q[1],q[2],HX(0x3a1612),.016)});
  // as colinas do fundo: árvores nas sebes, quintas e um moinho; perto da crista, um bosque à direita e árvores soltas
  for(let i=0;i<170;i++){const x=-300+hh(i,3)*600,z=-70-hh(i,7)*250,f=fid(x*.8,z*.8),e=fid(x*.8+5,z*.8+5);if(f[0]===e[0]&&f[1]===e[1]&&hh(i,11)<.8)continue;g.at(x,mnH(x,z),z,i,function(){Cenario.arvoreLeve(g,300+i,i%4===0?1:i%3?2:0)},1.1+hh(i,5)*.5)}
  for(let i=0;i<12;i++){const x=24+i*2.4+hh(i,4)*2,z=mnRZ(x)-3-hh(i,8)*6;g.at(x,mnH(x,z),z,i,function(){if(i%4===1)Cenario.choupo(g,40+i);else Cenario.arvoreLeve(g,90+i,i%3?2:1)},1.2)}
  for(let i=0;i<6;i++){const x=-58+i*5+hh(i,6)*3,z=mnRZ(x)-4-hh(i,9)*5;g.at(x,mnH(x,z),z,i,function(){Cenario.arvoreLeve(g,130+i,i%2?2:0)},1.25)}
  [[44,-150,.3,'casa'],[56,-160,-.2,'celeiro'],[-80,-170,.6,'casa'],[-96,-182,1.1,'celeiro'],[110,-196,-.3,'tijolo']].forEach(function(q){g.at(q[0],mnH(q[0],q[1])-.2,q[1],q[2],function(){if(q[3]==='celeiro')Cenario.celeiroF(g,{},g);else Cenario.casaV(g,Cenario.CASAS[q[3]],g)},1.5)});
  g.at(-30,mnH(-30,-230),-230,-.3,function(){Cenario.moinho(g,1.6)},1.8);
  // a quinta a arder na crista, à esquerda: a casa em ruína e o celeiro
  const FX=-21,FZ=mnRZ(-21)-5,FY=mnH(FX,FZ);g.at(FX,FY-.25,FZ,.35,function(){Cenario.casaV(g,Cenario.CASAS.ruina,g)},1.0);g.at(FX-9,mnH(FX-9,FZ-4)-.3,FZ-4,.2,function(){Cenario.celeiroF(g,{},g)},1.0);
  // o que ficou no chão: mosquetes (um de baioneta), a caixa de cartuchos aberta, o tambor rebentado
  const W=HX(0x55402e),FE=HX(0x46474a),BA=HX(0x8b8e93),mosq=function(x,z,ry,bay){g.at(x,mnH(x,z)+.02,z,ry,function(){g.quad([-.03,0,-.7],[.03,0,-.7],[.03,0,.75],[-.03,0,.75],W);for(const s of [-1,1])g.quad([s*.03,0,-.7],[s*.03,0,.75],[s*.03,.05,.75],[s*.03,.05,-.7],W,[0,0,0]);
      g.quad([-.03,.05,-.7],[.03,.05,-.7],[.03,.05,.75],[-.03,.05,.75],W);g.quad([-.045,0,-.7],[.045,0,-.7],[.045,.12,-.95],[-.045,.12,-.95],W);g.quad([-.012,.055,0],[.012,.055,0],[.012,.055,1.2],[-.012,.055,1.2],FE);
      if(bay)g.quad([-.008,.04,1.15],[.008,.04,1.15],[.008,.03,1.62],[-.008,.03,1.62],BA)},.78)};
  mosq(1.6,1.9,1.1,true);mosq(-1.0,1.9,-.4,false);mosq(-2.9,-.9,2.2,true);mosq(3.1,-2.2,.3,false);mosq(.4,-3.9,-1.3,true);mosq(-4.6,-4.9,.8,false);mosq(4.6,-6.6,1.9,true);mosq(-.8,-6.9,.2,false);
  g.at(-4.3,0,.4,.6,function(){Cenario.pilhaMunicao(g)},.7);
  const o=g.out();cenMesh(mnScene,o.P,o.C,CEN_MAT,false);
  // o tambor caído de lado, com a pele furada
  {const d=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.4,12,1,true),M(0x2c3a66)),p=new THREE.Mesh(new THREE.CircleGeometry(.235,12),M(0xcfc6b0)),r1=new THREE.Mesh(new THREE.TorusGeometry(.245,.025,4,14),M(0x8e2a24)),r2=r1.clone();
    p.position.y=.2;p.rotation.x=-Math.PI/2;r1.position.y=.2;r1.rotation.x=Math.PI/2;r2.position.y=-.2;r2.rotation.x=Math.PI/2;d.add(c);d.add(p);d.add(r1);d.add(r2);d.rotation.set(0,.7,Math.PI/2-.15);d.position.set(-2.2,.24,2.6);mnScene.add(d)}
  // as barretinas caídas (e a que está em cima do fuzil cravado)
  const shako=function(x,y,z,rx,ry,rz,par){const sk=new THREE.Group(),bd=new THREE.Mesh(new THREE.CylinderGeometry(.088,.098,.19,8),M(0x1f1f24)),pk=new THREE.Mesh(new THREE.BoxGeometry(.11,.012,.07),M(0x1f1f24)),pl=new THREE.Mesh(new THREE.BoxGeometry(.05,.07,.012),M(0xc99a38)),tf=new THREE.Mesh(new THREE.ConeGeometry(.028,.1,5),M(0xd8d2c6));
    bd.position.y=.095;pk.position.set(0,.012,.12);pl.position.set(0,.11,.1);tf.position.set(0,.24,.07);sk.add(bd);sk.add(pk);sk.add(pl);sk.add(tf);sk.position.set(x,y,z);sk.rotation.set(rx,ry,rz);(par||mnScene).add(sk);return sk};
  shako(.4,.09,2.9,1.45,.6,0);shako(-3.2,.09,-2.2,-1.5,2.0,.3);shako(2.6,.09,-4.6,1.5,-1.1,0);
  // o fuzil cravado pela baioneta, de viés, com uma barretina pendurada na coronha: a sepultura de alguém
  {const mg=Cenario.Geo();mg.at(0,0,0,0,function(){mg.quad([-.03,0,-.7],[.03,0,-.7],[.03,0,.75],[-.03,0,.75],W);for(const s of [-1,1])mg.quad([s*.03,0,-.7],[s*.03,0,.75],[s*.03,.05,.75],[s*.03,.05,-.7],W,[0,0,0]);mg.quad([-.03,.05,-.7],[.03,.05,-.7],[.03,.05,.75],[-.03,.05,.75],W);
      mg.quad([-.045,0,-.7],[.045,0,-.7],[.045,.12,-.95],[-.045,.12,-.95],W);mg.quad([-.012,.055,0],[.012,.055,0],[.012,.055,1.2],[-.012,.055,1.2],FE);mg.quad([-.01,.04,1.15],[.01,.04,1.15],[.01,.03,1.62],[-.01,.03,1.62],BA)});
    const mo=mg.out(),gr=new THREE.Group(),mm=cenMesh(gr,mo.P,mo.C,CEN_MAT,false);mm.rotation.x=Math.PI/2;mm.scale.setScalar(.78);gr.position.set(-2.4,.98,-2.6);gr.rotation.set(-.06,.4,.12);mnScene.add(gr);shako(-.02,.84,.05,.25,0,-.2,gr)}
  // a carroça tombada (sem a roda de trás da esquerda, que está deitada ao lado) e o cavalo morto ainda nos varais
  {const P=Cenario.carroPecas({seed:13}),w=new THREE.Group(),mk=function(m,par,p,rx,rz){const me=new THREE.Mesh(cenGeo(m.P,m.C),CEN_MAT);if(p)me.position.set(p[0],p[1],p[2]);me.rotation.set(rx||0,0,rz||0);par.add(me);return me};
    w.position.set(-7.6,0,-9.8);w.rotation.y=.62;mnScene.add(w);const bd=new THREE.Group();bd.rotation.set(.04,0,.34);bd.position.y=-.3;w.add(bd);mk(P.corpo,bd);mk(P.rodaT,bd,[1.0,P.rb,0]);
    const fr=new THREE.Group();fr.position.set(0,0,P.zf);fr.rotation.x=.12;bd.add(fr);mk(P.frente,fr);mk(P.rodaD,fr,[.95,P.rf,0]);mk(P.rodaT,w,[-2.1,.07,1.1],0,Math.PI/2);mk(P.rodaD,w,[-1.6,.36,3.6],.3,1.2);
    const H=Cenario.cavaloPecas({seed:5,pelo:1}),hz=new THREE.Group(),root=new THREE.Group();hz.position.set(.5,0,5.6);hz.rotation.y=.25;w.add(hz);hz.add(root);mk(H.corpo,root);
    const nk=new THREE.Group();nk.position.set(H.pPescoco[0],H.pPescoco[1],H.pPescoco[2]);nk.rotation.x=.95;root.add(nk);mk(H.pescoco,nk);mk(H.cabeca,nk,H.pCabeca,.55);
    for(const s of [-1,1]){const fl=new THREE.Group();fl.position.set(s*H.pDf[0],H.pDf[1],H.pDf[2]);fl.rotation.x=s>0?-.55:-.15;root.add(fl);mk(H.dU,fl);mk(H.dL,fl,H.pJd,s>0?.45:.9);
      const tl=new THREE.Group();tl.position.set(s*H.pTr[0],H.pTr[1],H.pTr[2]);tl.rotation.x=s>0?.6:.25;root.add(tl);mk(H.tU,tl);mk(H.tL,tl,H.pJt,-.35)}
    mk(H.cauda,root,H.pCauda,.5);root.rotation.z=Math.PI/2*.97;root.position.set(1.28,.41,0)}
  // os mortos: casacas vermelhas, franceses, prussianos, o carroceiro e os infectados que caíram com eles
  const mort=function(o,x,z,ry,w,h){try{const u=unit(false,mnScene,h||GH,o);u.fig.position.set(x,mnH(x,z),z);u.fig.rotation.y=ry;const T=soldDeathDemo(u,w,0);soldDeathDemo(u,w,T+.03);if(u.hair)syncHair(u);return u}catch(e){return null}},
    zmort=function(zi,x,z,ry,dk,h){try{const u=unit(true,mnScene,h||GH,K_ZT[zi]?{zvar:K_ZT[zi],zcor:zi%3}:{zShako:true});u.fig.position.set(x,mnH(x,z),z);u.fig.rotation.y=ry;zArmReset(u);zDeath(u,dk,ZDEATH[dk].T+1.5);return u}catch(e){return null}},
    viv=function(v,c,x){return Object.assign({kind:'infectado',vivo:true,zvar:v,zcor:c},x||{})};
  mort({},2.3,.4,2.6,'morte1',MH);zmort(3,.9,1.2,-.8,1,MH);mort({},-1.7,.8,.9,'morte3',MH);mort(viv('frances',0),-3.7,-1.6,2.0,'morte2');zmort(0,-.5,-2.7,1.7,5);
  mort(viv('prussiano',0),3.8,-3.3,-1.1,'morte1');mort({},1.3,-5.6,.3,'morte2');zmort(1,-2.6,-6.5,3.0,7);zmort(5,5.8,-7.9,-2.2,2);mort(viv('frances',2),-5.4,-2.6,-.4,'morte3');
  mort(viv('carroceiro',0,{musket:false}),-9.4,-6.6,1.4,'morte1');zmort(2,8.6,-12,1,9);mort(viv('lutzow',0),-10.5,-13.5,2.3,'morte2');zmort(4,10.4,-4.2,-.6,10);
  // a bandeira do regimento, rasgada e chamuscada, no mastro cravado de viés; molhada, pesa e bate devagar
  {const fg=new THREE.Group();fg.position.set(4.9,-.15,-2.8);fg.rotation.set(-.1,0,.3);mnScene.add(fg);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.032,.04,3.75,6),M(0x4a3a28));pole.position.y=1.87;fg.add(pole);
    const fin=new THREE.Mesh(new THREE.ConeGeometry(.05,.22,4),M(0xb08a3a));fin.position.y=3.86;fg.add(fin);
    const pl=new THREE.PlaneGeometry(1.75,1.25,18,12);pl.translate(.875,-.625,0);const gq=pl.toNonIndexed(),P=gq.attributes.position,n=P.count/3,keep=[],UV=gq.attributes.uv,pk=[],uk=[],ck=[];
    for(let t=0;t<n;t++){let cx=0,cy=0;for(let k=0;k<3;k++){cx+=P.getX(t*3+k)/3;cy+=P.getY(t*3+k)/3}const u=cx/1.75,v=-cy/1.25,
        rag=.74+.1*Math.sin(v*17+1)+.08*Math.sin(v*6.1)+.06*Math.sin(v*31),bot=.9-.08*Math.sin(u*13)-.25*mnSm((u-.45)/.4),
        hole=Math.hypot(u-.52,v-.4)<.07||Math.hypot((u-.3)*1.3,v-.72)<.05||Math.hypot(u-.62,v-.78)<.06;if(u>rag||v>bot||hole)continue;
      const ed=Math.min(rag-u,bot-v,Math.abs(Math.hypot(u-.52,v-.4)-.07)),sj=.55+.45*mnSm(ed/.09);for(let k=0;k<3;k++){const i=t*3+k;pk.push(P.getX(i),P.getY(i),0);uk.push(UV.getX(i),UV.getY(i));ck.push(sj*.82,sj*.78,sj*.74)}}
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(pk,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(uk,2));cg.setAttribute('color',new THREE.Float32BufferAttribute(ck,3));cg.computeVertexNormals();
    let mf,mb;try{mf=new THREE.MeshStandardMaterial({map:flagTex('regimental',false),vertexColors:true,roughness:.95,flatShading:true,side:THREE.FrontSide});mb=new THREE.MeshStandardMaterial({map:flagTex('regimental',true),vertexColors:true,roughness:.95,flatShading:true,side:THREE.BackSide})}
    catch(e){mf=new THREE.MeshStandardMaterial({color:0x27356a,vertexColors:true,side:THREE.FrontSide});mb=new THREE.MeshStandardMaterial({color:0x27356a,vertexColors:true,side:THREE.BackSide})}
    const cl=new THREE.Group();cl.position.y=3.7;fg.add(cl);cl.add(new THREE.Mesh(cg,mf));cl.add(new THREE.Mesh(cg,mb));mnFlag={g:cg,b:Float32Array.from(pk),grp:fg}}
  // o céu de tempestade: chumbo no alto, uma faixa de luz amarelada do poente por baixo das nuvens, atrás da crista
  {const sg=new THREE.SphereGeometry(600,32,16),P=sg.attributes.position,C=new Float32Array(P.count*3),hz=new THREE.Color(0xe8b47c),hg=new THREE.Color(0x7a808a),md=new THREE.Color(0x4a505a),zn=new THREE.Color(0x23272e),c=new THREE.Color();
    for(let i=0;i<P.count;i++){const y=P.getY(i)/600,ax=Math.atan2(P.getX(i),-P.getZ(i)),sun=Math.pow(Math.max(0,Math.cos(ax+.35)),3),t=Math.max(0,y);c.copy(hg).lerp(md,mnSm(t*3));c.lerp(hz,(1-mnSm(t*3.6))*(.12+.88*sun));c.lerp(zn,mnSm(t*1.6-.2));C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
    sg.setAttribute('color',new THREE.BufferAttribute(C,3));const sm=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false});mnScene.add(new THREE.Mesh(sg,sm));mnL.sky=sm}
  mnPG=new THREE.IcosahedronGeometry(1,0);
  // clarões: o poente atrás das nuvens e o fogo da quinta
  {const cv2=document.createElement('canvas');cv2.width=cv2.height=64;const cx=cv2.getContext('2d'),gr=cx.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,220,160,1)');gr.addColorStop(.25,'rgba(255,160,70,.55)');gr.addColorStop(1,'rgba(255,120,40,0)');cx.fillStyle=gr;cx.fillRect(0,0,64,64);
    const gt=new THREE.CanvasTexture(cv2),mk=function(x,y,z,sc,op,fl){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op,fog:false}));sp.position.set(x,y,z);sp.scale.set(sc,sc*(fl||1),1);mnScene.add(sp);mnGlow.push({s:sp,sc:sc,op:op,fl:fl||1});return sp};
    mk(FX,FY+3,FZ+1,13,.55);mk(FX,FY+1.5,FZ+1.5,6,.6);mk(-200,24,-560,360,.22,.35)}
  // o fogo da quinta: chamas sobre a ruína, a luz que ela lança na crista
  [[0xff6a1a,1.1,3.2,0,0],[0xffa030,.8,2.4,.5,.3],[0xffd070,.45,1.5,-.4,.2],[0xff7a20,.9,2.6,-2.2,-.6],[0xffb040,.5,1.7,2.1,.4],[0xff8a2a,.7,2.2,-3.4,-1.6]].forEach(function(q,i){const m=new THREE.Mesh(new THREE.ConeGeometry(q[1],q[2],5),new THREE.MeshBasicMaterial({color:q[0],fog:false}));m.position.set(FX+q[3],FY+2.6+q[2]/2,FZ+q[4]);mnScene.add(m);mnFlames.push({m:m,h:q[2],k:i,y:FY+2.6})});
  mnL.fire=new THREE.PointLight(0xff7a2a,3.2,34,1.4);mnL.fire.position.set(FX,FY+4,FZ+2);mnScene.add(mnL.fire);mnL.fx=[FX,FY,FZ];
  // luz: o resto do poente, baixo e quente, pelas costas (desenha os contornos); o céu fechado por cima; o clarão dos relâmpagos
  mnL.hemi=new THREE.HemisphereLight(0x8d98ab,0x302b24,.95);mnScene.add(mnL.hemi);const sun=new THREE.DirectionalLight(0xe0a876,.5);sun.position.set(-6,3,-14);mnScene.add(sun);
  const fill=new THREE.DirectionalLight(0x8e9bb2,.42);fill.position.set(2,5,9);mnScene.add(fill);mnL.flash=new THREE.DirectionalLight(0xdfe6ff,0);mnL.flash.position.set(4,12,-6);mnScene.add(mnL.flash);
  // o teto de nuvens: duas camadas de ruído que se repete (a de cima fechada, a de baixo rota e mais rápida), vistas de baixo;
  // pelos buracos, perto do horizonte, aparece a faixa do poente
  {const tex=function(seed,lo,hi,dk){const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),im=x.createImageData(N,N),R=[];for(let o=0;o<6;o++){const n=4<<o,a=[];for(let i=0;i<n*n;i++)a.push(hh(i+seed*977,o*131+seed));R.push({n:n,a:a})}
      for(let py=0;py<N;py++)for(let px=0;px<N;px++){let v=0,w=.5,tw=0;for(let o=0;o<6;o++){const L=R[o],fx=px/N*L.n,fy=py/N*L.n,ix=Math.floor(fx),iy=Math.floor(fy),tx=mnSm(fx-ix),ty=mnSm(fy-iy),A=function(i,j){return L.a[((j%L.n)*L.n+(i%L.n))]},
          a=A(ix,iy)+(A(ix+1,iy)-A(ix,iy))*tx,b=A(ix,iy+1)+(A(ix+1,iy+1)-A(ix,iy+1))*tx;v+=(a+(b-a)*ty)*w;tw+=w;w*=.55}v/=tw;const al=mnSm((v-lo)/(hi-lo)),sh=1-dk*mnSm((v-lo)/(hi-lo)*1.3),k=(py*N+px)*4;
        im.data[k]=Math.round(78*sh+20);im.data[k+1]=Math.round(82*sh+20);im.data[k+2]=Math.round(90*sh+22);im.data[k+3]=Math.round(255*al*.97)}
      x.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t},
    lay=function(tx,y,sz,cz,rep){tx.repeat.set(rep,rep);const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial({map:tx,transparent:true,fog:false,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=Math.PI/2;m.position.set(0,y,cz);mnScene.add(m);return m};
    const a=lay(tex(3,.34,.62,.35),62,1900,-560,4),b=lay(tex(7,.5,.72,.55),36,1100,-330,3);mnClouds.push({m:a,v:.0011},{m:b,v:.0026});mnL.cloud=[a.material,b.material]}
  // a companhia na crista, marchando para a esquerda: o capitão, o porta-bandeira com a bandeira do rei, o tambor e doze homens em fila dupla
  {const L=[[{kind:'capitao',officer:true,hair:'repartido',hairColor:'castanho'},'off',0,0],[{kind:'porta',flag:'rei'},'en',2.2,0],[{kind:'tambor'},'fig',4.0,0]];for(let k=0;k<12;k++)L.push([{},'fuz',5.8+Math.floor(k/2)*1.45,k%2?.6:-.6]);
    L.forEach(function(q,i){try{const u=unit(false,mnScene,GH,q[0]);mnMarch.push({u:u,m:q[1],s:q[2],o:q[3],ph:(i*.137)%1})}catch(e){}})}
  // os corvos: três a bicar os mortos, um pousado no alto do mastro, oito às voltas por cima da bandeira
  [[2.8,-.2,.4],[-1.1,-2.3,2.4],[-2.2,-6.0,-1.2]].forEach(function(q,i){const c=mnCrowMk();c.g.position.set(q[0],.08,q[1]);c.g.rotation.y=q[2];mnCrowFold(c,1);c.mode='bica';c.ph=i*1.9;c.x=q[0];c.z=q[1];mnCrow.push(c)});
  {const c=mnCrowMk();mnFlag.grp.updateMatrixWorld(true);const v=mnFlag.grp.localToWorld(new THREE.Vector3(0,3.98,0));c.g.position.copy(v);c.g.rotation.y=-2.2;mnCrowFold(c,1);c.mode='poleiro';c.ph=0;mnCrow.push(c)}
  for(let i=0;i<8;i++){const c=mnCrowMk();c.mode='voa';c.r=3.5+Math.random()*5;c.h=5.5+Math.random()*3;c.w=(.22+Math.random()*.16)*(i%3?1:-1);c.a=Math.random()*6.283;c.ph=Math.random()*9;c.cx=4+Math.random()*3;c.cz=-10-Math.random()*5;mnCrow.push(c)}
  // a chuva: riscos que caem de viés numa caixa que acompanha a câmera
  {const N=1100,P=new Float32Array(N*6),D=[];for(let i=0;i<N;i++)D.push([(Math.random()-.5)*32,Math.random()*13,-28+Math.random()*34,13+Math.random()*6]);
    const gq=new THREE.BufferGeometry();gq.setAttribute('position',new THREE.BufferAttribute(P,3));const ls=new THREE.LineSegments(gq,new THREE.LineBasicMaterial({color:0xaab5c3,transparent:true,opacity:.34,depthWrite:false,fog:false}));ls.frustumCulled=false;mnScene.add(ls);mnRain={g:gq,P:P,D:D}}
  // o raio: uma tira quebrada, branca, que só aparece no clarão
  {const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xeef2ff,fog:false,side:THREE.DoubleSide}));m.visible=false;m.frustumCulled=false;mnScene.add(m);mnBolt=m}
  mnReady=true}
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
  // o fogo da quinta e a fumaça preta que o vento leva para a direita
  const fl=.75+.25*Math.sin(t*11.3)*Math.sin(t*7.1+1)+.12*Math.sin(t*23);mnL.fire.intensity=2.6+fl*1.2;
  mnFlames.forEach(function(q){const k=.75+.35*Math.sin(t*(7+q.k*2.3)+q.k*2)*Math.sin(t*(4.3+q.k))+.1*Math.sin(t*29+q.k);q.m.scale.set(.9+.15*Math.sin(t*9+q.k),k,.9+.15*Math.cos(t*8+q.k));q.m.position.y=q.y+q.h*k/2;q.m.rotation.y=t*(1.2+q.k*.3)});
  mnGlow.forEach(function(q,i){const k=i<2?.85+.25*Math.sin(t*(8+i*3))*Math.sin(t*5.1+i):1;q.s.scale.set(q.sc*k,q.sc*k*q.fl,1);q.s.material.opacity=q.op*k});
  const FX=mnL.fx[0],FY=mnL.fx[1],FZ=mnL.fx[2];
  mnEmit[0]-=dt;if(mnEmit[0]<=0){mnEmit[0]=.7;mnPuff(FX+(Math.random()-.5)*3,FY+5,FZ+(Math.random()-.5)*2,{life:24,s0:1.4,s1:9,op:.55,vx:.9+1.1*wind,vy:1.5,col:0x211f1e})}
  mnEmit[1]-=dt;if(mnEmit[1]<=0){mnEmit[1]=.12;mnPuff(FX+(Math.random()-.5)*3,FY+4,FZ+(Math.random()-.5)*1.5,{life:1.8,s0:.12,s1:.04,op:1,vy:2.5+Math.random()*1.5,vx:1+Math.random(),col:Math.random()<.5?0xffb040:0xff7a20})}
  mnEmit[2]-=dt;if(mnEmit[2]<=0){mnEmit[2]=2.2;mnPuff(50+Math.random()*3,mnH(50,-156)+6,-156,{life:30,s0:3,s1:14,op:.4,vx:1.2,vy:1.3,col:0x2b2927})}
  // respingos da chuva no chão perto da câmera
  mnEmit[3]-=dt;while(mnEmit[3]<=0){mnEmit[3]+=.025;const x=camMn.position.x+(Math.random()-.5)*12,z=camMn.position.z-1.5-Math.random()*9;mnPuff(x,mnH(x,z)+.03,z,{life:.22,s0:.025,s1:.05,op:.55,vy:.5,col:0xc7ced8})}
  for(let i=0;i<mnParts.length;i++){const p=mnParts[i];if(p.t>=p.life){p.m.visible=false;continue}p.t+=dt;const k=p.t/p.life;p.m.position.x+=(p.vx+.1*Math.sin(t*1.3+i))*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;const sc=p.s0+(p.s1-p.s0)*k;p.m.scale.set(sc,sc,sc);p.m.material.opacity=p.op*(k<.15?k/.15:1-(k-.15)/.85)}
  // a chuva
  {const R=mnRain,P=R.P,cx=camMn.position.x,cz=camMn.position.z,vx=2+2.5*wind;for(let i=0;i<R.D.length;i++){const d=R.D[i];d[1]-=d[3]*dt;d[0]+=vx*dt;if(d[1]<0){d[1]+=13;d[0]=(Math.random()-.5)*32}if(d[0]>16)d[0]-=32;
      const x=cx+d[0],z=cz+d[2],y=d[1],j=i*6;P[j]=x;P[j+1]=y;P[j+2]=z;P[j+3]=x-vx*.045;P[j+4]=y+d[3]*.045;P[j+5]=z}R.g.attributes.position.needsUpdate=true}
  // a bandeira: molhada, bate devagar e pende; nas rajadas abre mais
  if(mnFlag){const P=mnFlag.g.attributes.position,B=mnFlag.b,w=wind;for(let i=0;i<P.count;i++){const x=B[i*3],y=B[i*3+1],u=x/1.75;
      P.setZ(i,(Math.sin(x*2.6-t*3.1+y*.7)*.12+Math.sin(x*6.2-t*5.2)*.03)*u*(.4+.8*w));P.setY(i,y-(.5-.32*w)*u*u-.04*Math.sin(x*2-t*2.2)*u);P.setX(i,x*(.93+.07*w))}P.needsUpdate=true;mnFlag.g.computeVertexNormals()}
  // a companhia: cada homem anda pela crista e, saindo pela esquerda, volta pela direita (a coluna nunca se parte)
  mnMarchT+=dt;if(mnMarchT>=.05){const T=t;mnMarchT=0;const xh=1-T*1.05;
    for(let i=0;i<mnMarch.length;i++){const q=mnMarch[i],u=q.u,x=-48+(((xh+q.s+48)%96)+96)%96,mz=mnRZ(x-.5)-mnRZ(x+.5),z=mnRZ(x)+.4+q.o,tm=((T+q.ph*MARCH_T)%MARCH_T+MARCH_T)%MARCH_T;
      u.fig.position.set(x,mnH(x,z),z);u.fig.rotation.y=Math.atan2(-1,mz);try{if(q.m==='off')poseMarchOff(u,tm,false);else if(q.m==='en'){poseMarchEn(u,tm,false);if(u.flag)flagUpdate(u,T)}else if(q.m==='fig')poseFig(u,tm,'march');else poseMarch(u,tm,false);if(u.hair)syncHair(u)}catch(e){}}}
  // os corvos
  for(let i=0;i<mnCrow.length;i++){const c=mnCrow[i];if(c.mode==='voa'){c.a+=c.w*dt;const x=c.cx+Math.cos(c.a)*c.r,z=c.cz+Math.sin(c.a)*c.r,y=c.h+.6*Math.sin(t*.5+c.ph);c.g.position.set(x,y,z);c.g.rotation.set(0,-c.a+(c.w>0?0:Math.PI),c.w>0?.35:-.35);
      const cy=(t+c.ph)%6,fp=cy<2.2?Math.sin(t*10+c.ph)*.75:.12+.05*Math.sin(t*2+c.ph);c.wl.rotation.set(0,0,fp);c.wr.rotation.set(0,0,-fp)}
    else if(c.mode==='bica'){const cy=(t+c.ph)%3.2,pk=cy<.9?Math.max(0,Math.sin(cy/.9*Math.PI*3))*.9:0;c.b.rotation.x=pk;c.b.position.y=-.03*pk;if(cy>2.6&&cy<2.75)c.g.position.y=.08+.12*Math.sin((cy-2.6)/.15*Math.PI);else c.g.position.y=.08}
    else{const cy=(t+3)%7;c.b.rotation.y=cy<3?0:cy<5?.7:-.4}}
  mnCaw-=dt;if(mnCaw<=0){mnCaw=5+Math.random()*9;SND.play('corvo'+(1+Math.floor(Math.random()*3)),.22+.15*Math.random(),null,2)}
  mnClouds.forEach(function(c){c.m.material.map.offset.x-=c.v*(.5+wind)*dt})}
// ---------- os botões do menu e das configurações
(function(){const el=document.getElementById('menu'),main=document.getElementById('mn-main'),cfg=document.getElementById('mn-cfg'),foot=document.getElementById('mn-foot'),dif=document.getElementById('mn-dif');
  // v70: Campanha abre a escolha da dificuldade de uma marcha nova; com uma marcha em andamento, o primeiro botão volta a ela
  function irCampanha(nova){location.hash='#campanha';setTimeout(function(){if(!document.body.classList.contains('kfull'))document.getElementById('k-full').click()},60);if(nova&&kS)setTimeout(function(){kStart()},120)}
  dif.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;dif.hidden=true;main.hidden=false;el.classList.remove('cfg');if(b.dataset.a==='voltar')return;if(b.dataset.a==='continuar'){if(kS&&!kS.over){irCampanha(false);return}const G=window.kSalvoLe&&kSalvoLe();if(G){CFG.dif=G.dif;cfgSave();kCarga=G;irCampanha(true)}return}CFG.dif=+b.dataset.d;cfgSave();kCarga=null;kS0=0;irCampanha(true)});
  const sync=function(){cfg.querySelectorAll('.grp').forEach(function(gp){const k=gp.dataset.k;gp.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',Math.abs(+b.dataset.v-CFG[k])<1e-6?'true':'false')})})};
  window.menuMusic=function(){const want=tab==='menu'&&CFG.musica>0;SND.music(want);SND.amb(tab==='menu'?{amb_chuva:.6,amb_vento:.3,bandeira:.1,corvos:.1}:{});foot.textContent=want&&!SND.ready()?'Toque na tela para ligar o som':'Música: “Luto”, feita no Eleven Music · sons gravados: BigSoundBank.com (CC0)'};
  document.addEventListener('pointerdown',function(){SND.unlock();setTimeout(window.menuMusic,60)},true);
  main.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='campanha'){main.hidden=true;dif.hidden=false;el.classList.add('cfg');{const bc=dif.querySelector('[data-a="continuar"]'),G=!(kS&&!kS.over)&&window.kSalvoLe?kSalvoLe():null;bc.hidden=!(kS&&!kS.over)&&!G;document.getElementById('mn-salvo').textContent=G?[G.lug||G.pt,G.vivos+' homens',['Recruta','Veterano','Desesperado'][G.dif===0||G.dif===2?G.dif:1]].filter(Boolean).join(' · '):''}const v=CFG.dif===0||CFG.dif===2?CFG.dif:1;dif.querySelectorAll('button[data-d]').forEach(function(x){x.setAttribute('aria-pressed',+x.dataset.d===v?'true':'false')})}
    else if(a==='oficina')location.hash='#modelos';else if(a==='mapa')location.hash='#mapa';else if(a==='config'){main.hidden=true;cfg.hidden=false;el.classList.add('cfg');sync()}});
  try{if(sessionStorage.getItem('barricada-cfg-aberta')){sessionStorage.removeItem('barricada-cfg-aberta');main.hidden=true;cfg.hidden=false;el.classList.add('cfg');sync()}}catch(e){}
  cfg.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='voltar'){cfg.hidden=true;main.hidden=false;el.classList.remove('cfg');return}const k=b.closest('.grp').dataset.k,v=+b.dataset.v;if(k==='lang'&&v===CFG.lang)return;CFG[k]=v;cfgSave();sync();SND.vol();
    // v69: o idioma vale para a página inteira: recarrega e volta às configurações
    if(k==='lang'){try{sessionStorage.setItem('barricada-cfg-aberta','1')}catch(e2){}location.reload();return}
    if(k==='musica')window.menuMusic();else if(k==='efeitos')SND.loot();else if(k==='pos')resize();else if(k==='res'){kRes=v;resize()}else if(k==='figs'&&kRT){kBakeStart()}})})();
