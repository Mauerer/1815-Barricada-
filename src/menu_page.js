// ================= MENU, CONFIGURAÇÕES E SOM =================
// As configurações ficam guardadas no aparelho: volume da música e dos efeitos, resolução do desenho (altura em pontos; o
// palco estica isso em pixel art), tamanho das figuras da campanha (lado de cada figura na folha, em pontos) e, v69, o idioma
// (0 português, 1 inglês; sem escolha guardada, o do aparelho).
const MN_RES=360,CFG=(function(){const big=(navigator.deviceMemory||4)>=4,d={musica:.6,efeitos:.7,res:big?720:540,figs:big?80:64,pos:1,pix:1,lang:/^pt/i.test(navigator.language||'pt')?0:1,dif:1,tut:1,voz:1};try{const s=JSON.parse(localStorage.getItem('barricada-cfg2')||'{}');for(const k in d)if(typeof s[k]==='number'&&isFinite(s[k]))d[k]=s[k]}catch(e){}
  d.figs=Math.min(96,d.figs);if(renderer.capabilities.maxTextureSize<4096)d.figs=64;return d})();
function cfgSave(){try{localStorage.setItem('barricada-cfg2',JSON.stringify(CFG))}catch(e){}}
// ---------- som. Os efeitos e os ambientes são gravações (BigSoundBank.com, de Joseph Sardin, em CC0), carregadas da pasta
// sons/; se um arquivo faltar, toca a versão sintetizada. A música do menu é sintetizada: "Dumbarton's Drums", a marcha dos Royal
// Scots (melodia tradicional, publicada em 1697), em pífaro e tambor: dois pífaros quase em uníssono, caixa com rufos e bumbo.
const SND=(function(){let musS=null,musEsp=0,musFalha=false,ac=null,mus=null,sfx=null,ambG=null,nbuf=null,on=false,timer=null,t0=0,g8=0,lfo=null,unl=false,loading=false;const BUF={},AMB={},last={},
  FILES=['musica_menu','amb_noite','amb_fogo','bandeira','amb_dia','amb_vento','passos','corvos','comer','tiro1','tiro2','tiro3','pistola','corte','zunido','soco1','soco2','soco3','zumbi1','zumbi2','zumbi3','zumbi4','zumbi5','porta','ranger','madeira','queda','caixa1','caixa2','rufo','grito','saque','sino','amb_vendaval','amb_assobio','amb_coracao','moscas','sussurro','trovao1','trovao2','trovao3','coruja','corvo1','corvo2','corvo3','ossos1','ossos2','lama','rangido','canhao','dor','amb_chuva','falha','trovao4','trovao5'];const E8=.265,TR=9;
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
// ---------- a cena do menu: o acampamento ao anoitecer, visto do chão. As tendas, a fogueira com o caldeirão, um pioneiro
// sentado no banquinho a fumar cachimbo e um fuzileiro sentado no chão, sem a barretina. A cena fica parada; mexem-se o
// fogo, as fagulhas, a fumaça (da fogueira, do caldeirão e do cachimbo) e as nuvens.
const mnScene=new THREE.Scene(),camMn=new THREE.PerspectiveCamera(36,1,.1,700);let mnReady=false,mnT=0,mnFire=null,mnFire2=null,mnFlames=[],mnParts=[],mnClouds=[],mnPipe=null,mnPG=null,mnEmit=[0,0,0,0,0],mnPio=null,mnFuz=null,mnCam=null,mnFlag=null,mnZ=[],mnGlow=[];
const MN_SKY=0x8d8a9c;mnScene.background=new THREE.Color(MN_SKY);mnScene.fog=new THREE.Fog(MN_SKY,40,420);
function mnSit(u,b,arms){setBody(u,b);if(u.shako)u.shako.matrix.identity();fBegin(u);arms(u);if(u.hair)syncHair(u)}
// partículas da cena (fumaça e fagulhas): bolinhas facetadas que sobem, crescem e somem
function mnPuff(x,y,z,o){let p=null;for(let i=0;i<mnParts.length;i++)if(mnParts[i].t>=mnParts[i].life){p=mnParts[i];break}
  if(!p){if(mnParts.length>170)return;const m=new THREE.Mesh(mnPG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false}));mnScene.add(m);p={m:m};mnParts.push(p)}
  p.t=0;p.life=o.life;p.s0=o.s0;p.s1=o.s1;p.op=o.op;p.vx=o.vx||0;p.vy=o.vy;p.vz=o.vz||0;p.m.position.set(x,y,z);p.m.material.color.setHex(o.col);p.m.visible=true;p.m.rotation.set(Math.random()*3,Math.random()*3,0)}
// o relevo do fundo: plano no acampamento, sobe devagar para as colinas (a câmera está no chão: só assim os campos aparecem)
function mnH(x,z){const t=Math.max(0,Math.min(1,(-z-36)/230)),k=t*t*(3-2*t);return k*(40+14*Math.sin(x*.011+.8)+7*Math.sin(x*.031+z*.017))+Math.max(0,Math.min(1,(-z-30)/40))*1.2*Math.sin(x*.07)*Math.sin(z*.05)}
function mnRX(z){const q=Math.max(0,-z-40);return 4+.0045*q*q+1.2*Math.sin(z*.05)}
function menuBuild(){const g=Cenario.Geo(),MP=Cenario.Mapa({flat:999,zflat:[-999,999],road:false}),HX=Cenario.HEX,dirt=HX(0x5e4d38),hh=function(a,b){let h=(a*374761393+b*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296};
  const mixc=function(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
  // chão do acampamento: malha fina perto da câmera, pasto com a terra pisada em volta do fogo e nos caminhos entre as tendas
  const chao=function(x0,x1,z0,z1,cs){for(let x=x0;x<x1-1e-6;x+=cs)for(let z=z0;z<z1-1e-6;z+=cs){if(cs>.5&&x>=-9&&x+cs<=9&&z>=-10&&z+cs<=6)continue;const cx=x+cs/2,cz=z+cs/2,c=MP.cor(cx*1.3+40,cz*1.3-17),d=Math.hypot(cx,cz*1.15),pa=Math.abs(cx+cz*.35+1.2)<.7&&cz<-1&&cz>-12?.7:0,
        k=Math.max(pa,Math.max(0,Math.min(1,(4.0-d)/2.2+(Math.sin(cx*3.1)+Math.cos(cz*2.3))*.14))),j=.82*(.9+.2*hh(Math.round(cx*9),Math.round(cz*9))),q=mixc(c,dirt,k);g.quad([x,0,z],[x+cs,0,z],[x+cs,0,z+cs],[x,0,z+cs],[q[0]*j,q[1]*j,q[2]*j])}};
  chao(-9,9,-10,6,.3);chao(-40,40,-36,12,1);
  Cenario.capim(g,{mat:function(){return 'grass'},h:function(){return 0}},[-16,16,-22,5.5],2600,5,{avoid:function(x,z){return Math.hypot(x,z*1.15)<3.2||(Math.abs(x+z*.35+1.2)<.8&&z<-1&&z>-12)}});Cenario.miudezas(g,[-12,12,-14,5],260,8,function(x,z){return Math.hypot(x,z)<3});
  // as colinas: talhões de trigo, feno, pasto e terra arada, divididos por sebes e linhas de árvores; quintas, a igreja, o moinho
  const FC=[HX(0x6f7a44),HX(0x8a8552),HX(0x5d6c3c),HX(0x6a5640),HX(0x7c8048),HX(0x566638),HX(0x938c5a)],fid=function(x,z){return [Math.floor((x+z*.22)/38),Math.floor((z-x*.1)/31)]};
  for(let x=-330;x<330;x+=6)for(let z=-330;z<-36;z+=6){const cx=x+3,cz=z+3,f=fid(cx,cz),e=fid(cx+3.2,cz+3.2),ed=f[0]!==e[0]||f[1]!==e[1],c=ed?HX(0x3d4a2c):FC[Math.floor(hh(f[0]+50,f[1]+90)*7)],j=.8*(.93+.14*hh(Math.round(x),Math.round(z)));
      g.quad([x,mnH(x,z),z],[x+6,mnH(x+6,z),z],[x+6,mnH(x+6,z+6),z+6],[x,mnH(x,z+6),z+6],[c[0]*j,c[1]*j,c[2]*j])}
  for(let i=0;i<150;i++){const x=-300+hh(i,3)*600,z=-48-hh(i,7)*250,f=fid(x,z),e=fid(x+5,z+5);if(f[0]===e[0]&&f[1]===e[1]&&hh(i,11)<.8)continue;if(z>-126&&Math.abs(x-mnRX(z))<7)continue;g.at(x,mnH(x,z),z,i,function(){Cenario.arvoreLeve(g,300+i,i%4===0?1:i%3?2:0)},1.1+hh(i,5)*.5)}
  const lights=[];const farm=function(x,z,ry,t){g.at(x,mnH(x,z)-.2,z,ry,function(){if(t==='celeiro')Cenario.celeiroF(g,{},g);else if(t==='capela')Cenario.capelaF(g,{},g);else Cenario.casaV(g,Cenario.CASAS[t],g)},1.5);if(t!=='celeiro'&&t!=='capela')lights.push([x+Math.sin(ry)*4.5,mnH(x,z)+2,z+Math.cos(ry)*4.5])};
  farm(17,-62,.35,'casa');farm(30,-70,-.3,'celeiro');farm(-34,-88,.5,'tijolo');farm(-48,-80,1.2,'celeiro');farm(52,-128,.2,'estalagem');farm(64,-118,-.4,'casa');farm(40,-140,0,'capela');farm(74,-134,.6,'casebre');farm(-6,-150,.2,'casa');farm(-90,-150,.4,'casa');farm(110,-180,-.2,'casa');
  g.at(26,mnH(26,-196),-196,.4,function(){Cenario.moinho(g,.5)},1.8);g.at(-70,mnH(-70,-230),-230,-.3,function(){Cenario.moinho(g,1.1)},1.8);
  for(let i=0;i<7;i++)g.at(19+i*1.9+hh(i,1),mnH(12,-52),-52-i*.6,i,function(){Cenario.arvoreLeve(g,500+i,i%3?0:2)});
  // o acampamento: a fogueira com o caldeirão, as tendas em duas filas (com uma abertura para o vale), o que os homens largaram
  g.at(0,0,0,0,function(){Cenario.fogueira(g,3);Cenario.caldeirao(g)});
  [[-3.7,-2.7,.6,1],[-.9,-4.9,.1,2],[5.6,-2.3,-.75,3],[-7.2,-5.4,.35,4],[-4.2,-8.2,.1,5],[8.6,-6.2,-.5,6],[-10.6,-9.2,.3,7],[12.5,-9.5,-.4,8],[-13,-3.6,.9,9]].forEach(function(q){g.at(q[0],0,q[1],q[2]+Math.PI/2,function(){Cenario.barraca(g,q[3])},1.25)});
  g.at(-1.2,0,.55,0,function(){Cenario.banquinho(g)});g.at(.3,0,-2.2,.12,function(){Cenario.tronco(g,1.8,4)});g.at(3.4,0,-1.9,.4,function(){Cenario.ensarilhadas(g,[0,0,0])});g.at(-5.4,0,-.6,.7,function(){Cenario.ensarilhadas(g,[0,0,0])});
  g.at(-4.9,0,.9,1.2,function(){Cenario.lenha(g,5)});g.at(6.2,0,.2,-.5,function(){Cenario.pilhaMunicao(g)});g.at(-11.5,0,-12,.5,function(){Cenario.carrocao(g,{})});g.at(15,0,-13,-.4,function(){Cenario.carroMunicao(g,{})});g.at(-8.6,0,-1.5,-.9,function(){Cenario.carrocaF(g,{carga:'armas'})});
  // o tambor deitado junto à tenda, a segunda fogueira ao longe
  g.at(-2.6,0,-1.2,.3,function(){g.at(0,.24,0,0,function(){const n=10,B=HX(0x2c3a66),Wc=HX(0xd8d0bc);for(let i=0;i<n;i++){const a0=6.283*i/n,a1=6.283*(i+1)/n;g.quad([Math.cos(a0)*.24,-.2,Math.sin(a0)*.24],[Math.cos(a1)*.24,-.2,Math.sin(a1)*.24],[Math.cos(a1)*.24,.2,Math.sin(a1)*.24],[Math.cos(a0)*.24,.2,Math.sin(a0)*.24],i%2?B:HX(0x354574),[0,0,0]);
        g.tri([0,.2,0],[Math.cos(a0)*.24,.2,Math.sin(a0)*.24],[Math.cos(a1)*.24,.2,Math.sin(a1)*.24],Wc);for(const y of [-.2,.2])g.quad([Math.cos(a0)*.25,y-.02,Math.sin(a0)*.25],[Math.cos(a1)*.25,y-.02,Math.sin(a1)*.25],[Math.cos(a1)*.25,y+.02,Math.sin(a1)*.25],[Math.cos(a0)*.25,y+.02,Math.sin(a0)*.25],HX(0x8e2a24),[0,y,0])}})});
  g.at(9.5,0,-7.6,0,function(){Cenario.fogueira(g,7)});
  // árvores perto: um carvalho e um grupo à esquerda, olmos e choupos à direita (o meio fica aberto para as colinas)
  g.at(-5.5,0,-14,0,function(){Cenario.carvalho(g,104)});g.at(-15,0,-18,0,function(){Cenario.carvalho(g,107)},1.15);g.at(17,0,-19,0,function(){Cenario.olmo(g,802)});[-24,-19,22,27,-31,33].forEach(function(x,i){g.at(x,0,-24-i%3*3,0,function(){Cenario.choupo(g,7+i)})});
  for(let i=0;i<14;i++){const x=-44+i*2.6+hh(i,2);if(x>-9)break;g.at(x,0,-30+Math.sin(i)*2,i,function(){Cenario.arvoreLeve(g,40+i,i%3===0?1:2)},1.25)}
  for(let i=0;i<8;i++)g.at(24+i*2.8,0,-31+Math.cos(i)*2,i,function(){Cenario.arvoreLeve(g,70+i,i%3===0?1:2)},1.25);
  // a estrada de Bruxelas: sai do acampamento, sobe a colina entre os choupos e entra na vila (como no mapa da campanha)
  {const RD=HX(0x6f5e47),CB=[HX(0x8d897f),HX(0x9c978b),HX(0x7c7870),HX(0xa8a295)];
    for(let z=-15;z>-124;z-=1.5){const x0=mnRX(z),x1=mnRX(z-1.5),dx=x1-x0,L=Math.hypot(dx,1.5),px=1.5/L,pz=dx/L,y0=mnH(x0,z)+.05,y1=mnH(x1,z-1.5)+.05,j=.8*(.9+.2*hh(Math.round(z*3),4)),
        P=function(x,y,zz,u){return [x+px*u,y,zz+pz*u]};g.quad(P(x0,y0,z,-3),P(x0,y0,z,3),P(x1,y1,z-1.5,3),P(x1,y1,z-1.5,-3),[RD[0]*j,RD[1]*j,RD[2]*j]);
      for(let k=0;k<5;k++){const c=CB[Math.floor(hh(k+Math.round(z*2),9)*4)],u0=-1.75+k*.7,jj=.8*(.88+.24*hh(k,Math.round(z*4)));g.quad(P(x0,y0+.03,z,u0),P(x0,y0+.03,z,u0+.66),P(x1,y1+.03,z-1.5,u0+.66),P(x1,y1+.03,z-1.5,u0),[c[0]*jj,c[1]*jj,c[2]*jj])}}
    for(let i=0;i<8;i++){const z=-44-i*10.5,sd=i%2?1:-1,x=mnRX(z)+sd*(5.5+(z<-80?2:0));g.at(x,mnH(x,z),z,i,function(){Cenario.choupo(g,60+i*2)},1.0)}
    g.at(mnRX(-17)+3.8,0,-17,.3,function(){Cenario.poste(g)})}
  // miudezas do acampamento: a roupa no varal, a lanterna no poste, o caixote com os pratos, o machado do pioneiro cravado no cepo, as mochilas
  {const W=HX(0x5a4030),LN=[HX(0xd8d0bc),HX(0xc9c2ae),HX(0xb9b29e),HX(0x8e2a24)];for(const x of [-10.2,-6.9])g.at(x,0,-2.2,0,function(){g.quad([-.04,0,-.04],[.04,0,-.04],[.04,1.9,-.04],[-.04,1.9,-.04],W,[0,1,1]);g.quad([-.04,0,.04],[.04,0,.04],[.04,1.9,.04],[-.04,1.9,.04],W,[0,1,-1])});
    g.quad([-10.2,1.8,-2.2],[-6.9,1.8,-2.2],[-6.9,1.83,-2.2],[-10.2,1.83,-2.2],HX(0x8a7a5a),[0,0,5]);[[-9.7,.75,.9],[-8.9,.55,.6],[-8.2,.8,1.0],[-7.5,.5,.7]].forEach(function(q,i){g.quad([q[0],1.8-q[2],-2.2],[q[0]+q[1],1.8-q[2]+.03*(i%2),-2.2],[q[0]+q[1],1.8,-2.2],[q[0],1.8,-2.2],LN[i],[0,0,5])});
    g.at(3.1,0,-.5,0,function(){g.quad([-.035,0,0],[.035,0,0],[.035,2.1,0],[-.035,2.1,0],W,[0,1,3]);g.quad([0,2.05,0],[.45,2.05,0],[.45,2.1,0],[0,2.1,0],W,[0,1,3])});
    g.at(2.15,0,.15,.4,function(){g.quad([-.32,.34,-.25],[.32,.34,-.25],[.32,.34,.25],[-.32,.34,.25],HX(0x8a6a44));for(const z of [-.25,.25])g.quad([-.32,0,z],[.32,0,z],[.32,.34,z],[-.32,.34,z],HX(0x6e5436),[0,.2,0]);for(const x of [-.32,.32])g.quad([x,0,-.25],[x,0,.25],[x,.34,.25],[x,.34,-.25],HX(0x7a5e3c),[0,.2,0]);g.at(0,-.43,0,0,function(){Cenario.mesaPosta(g,[0,0,0],0)},.9)});
    g.at(.3,0,-2.2,.12,function(){g.quad([-.02,.3,-.02],[.02,.3,-.02],[.3,1.0,.1],[.26,1.0,.1],W,[0,.6,2]);g.tri([-.12,.33,0],[.1,.33,0],[-.02,.52,.02],HX(0x55585e),[0,0,2])});
    [[-2.9,-1.9],[-3.3,-1.6],[4.7,-1.6],[-1.6,-3.9]].forEach(function(q,i){g.at(q[0],0,q[1],i,function(){Cenario.copa(g,[0,.2,0],[.26,.2,.2],HX(0x3c3e46),i+3,{jit:.2,base:.9,folhas:0});Cenario.copa(g,[0,.44,0],[.2,.09,.09],HX(0x7e868c),i+9,{jit:.15,base:.9,folhas:0})})})}
  const o=g.out();cenMesh(mnScene,o.P,o.C,CEN_MAT,false);
  // céu de fim de tarde: laranja no horizonte do lado do sol, azul fundo no alto; as primeiras estrelas
  {const sg=new THREE.SphereGeometry(560,28,14),P=sg.attributes.position,C=new Float32Array(P.count*3),hz=new THREE.Color(0xe7a878),md=new THREE.Color(0x8c88a6),zn=new THREE.Color(0x2d3b63),c=new THREE.Color();
    for(let i=0;i<P.count;i++){const y=P.getY(i)/560,ax=Math.atan2(P.getX(i),-P.getZ(i)),sun=Math.max(0,Math.cos(ax+.9)),t=Math.max(0,y);c.copy(md).lerp(hz,(1-Math.min(1,t*5))*(.35+.65*sun));c.lerp(zn,Math.min(1,t*1.9));C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
    sg.setAttribute('color',new THREE.BufferAttribute(C,3));mnScene.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false})));
    const sp=[];for(let i=0;i<70;i++){const a=hh(i,1)*6.283,e=.35+hh(i,2)*1.1;sp.push(Math.cos(a)*Math.cos(e)*540,Math.sin(e)*540,Math.sin(a)*Math.cos(e)*540)}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
    mnScene.add(new THREE.Points(pg,new THREE.PointsMaterial({size:1.6,sizeAttenuation:false,color:0xe6e9ff,fog:false,transparent:true,opacity:.65,depthWrite:false})))}
  // janelas acesas nas quintas
  lights.forEach(function(q){const m=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),new THREE.MeshBasicMaterial({color:0xffc060,fog:false}));m.position.set(q[0],q[1],q[2]);mnScene.add(m)});
  // luz: fim de tarde azulado, um resto de sol baixo e os fogos
  mnScene.add(new THREE.HemisphereLight(0x9aa6c8,0x3a3226,.66));const sun=new THREE.DirectionalLight(0xffb98a,.62);sun.position.set(-9,4,-6);mnScene.add(sun);
  mnFire=new THREE.PointLight(0xff8a3a,2.4,13,1.6);mnFire.position.set(0,.55,0);mnScene.add(mnFire);mnFire2=new THREE.PointLight(0xff8a3a,1.6,9,1.6);mnFire2.position.set(9.5,.5,-7.6);mnScene.add(mnFire2);
  [[0xff6a1a,.26,.62,0,0,0],[0xffa030,.19,.5,.07,0,0],[0xffe07a,.11,.34,-.05,0,0],[0xff7a20,.2,.5,0,9.5,-7.6],[0xffc050,.1,.3,.03,9.5,-7.6]].forEach(function(q,i){const m=new THREE.Mesh(new THREE.ConeGeometry(q[1],q[2],5),new THREE.MeshBasicMaterial({color:q[0],fog:false}));m.position.set(q[4]+q[3],.06+q[2]/2,q[5]+q[3]*.6);mnScene.add(m);mnFlames.push({m:m,h:q[2],k:i})});
  mnPG=new THREE.IcosahedronGeometry(1,0);
  // clarões: um disco de luz que soma por cima (fogueiras, lanterna, janelas das quintas)
  {const cv2=document.createElement('canvas');cv2.width=cv2.height=64;const cx=cv2.getContext('2d'),gr=cx.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,220,160,1)');gr.addColorStop(.25,'rgba(255,160,70,.55)');gr.addColorStop(1,'rgba(255,120,40,0)');cx.fillStyle=gr;cx.fillRect(0,0,64,64);
    const gt=new THREE.CanvasTexture(cv2),mk=function(x,y,z,sc,op){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op,fog:false}));sp.position.set(x,y,z);sp.scale.set(sc,sc,1);mnScene.add(sp);mnGlow.push({s:sp,sc:sc,op:op});return sp};
    mk(0,.55,.05,3.0,.32);mk(9.5,.5,-7.6,2.4,.35);mk(3.5,1.98,-.5,.9,.6);lights.forEach(function(q){mk(q[0],q[1],q[2],5,.45)});
    const ln=new THREE.Mesh(new THREE.BoxGeometry(.1,.15,.1),new THREE.MeshBasicMaterial({color:0xffd27a,fog:false}));ln.position.set(3.5,1.95,-.5);mnScene.add(ln)}
  // infectados ao longe, na estrada: vêm devagar na direção do acampamento
  [[-62,0],[-84,2],[-73,4],[-101,5],[-112,1],[-93,3]].forEach(function(q,i){try{const u=unit(true,mnScene,GH,K_ZT[q[1]]?{zvar:K_ZT[q[1]],zcor:i%3}:{zShako:true});u.ph=i*1.7;mnZ.push({u:u,z:q[0],o:(i%3-1)*1.1,sp:.22+.06*(i%3)})}catch(e){}});
  // nuvens: massas facetadas, rosadas por baixo, que passam devagar
  for(let i=0;i<11;i++){const cg=Cenario.Geo(),n=3+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const r=7+Math.random()*7;Cenario.copa(cg,[(k-(n-1)/2)*r*1.1,Math.random()*2,Math.random()*3],[r*1.6,r*.42,r],HX(0x7f7c94),i*7+k,{jit:.3,base:.25,hi:HX(0xe9b79a),folhas:0})}
    const co=cg.out(),m=new THREE.Mesh(cenGeo(co.P,co.C),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));m.position.set(-190+i*38+Math.random()*10,55+Math.random()*45,-190-Math.random()*120);mnScene.add(m);mnClouds.push({m:m,v:.7+Math.random()*.6})}
  // a bandeira do regimento no mastro, ao vento
  {const pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,5.2,6),M(0x4a3a28));pole.position.set(-6.3,2.6,-3.2);mnScene.add(pole);const fg=new THREE.PlaneGeometry(2.1,1.5,12,6),P=fg.attributes.position,C=new Float32Array(P.count*3),bl=new THREE.Color(0x27356a),rd=new THREE.Color(0xa52a26),wh=new THREE.Color(0xd8d2c0),gd=new THREE.Color(0xc9a040);
    for(let i=0;i<P.count;i++){const x=P.getX(i)+1.05,y=P.getY(i);let c=bl;if(x<.75&&y>.1){c=Math.abs(y-.42)<.09||Math.abs(x-.37)<.09?rd:Math.abs(y-.42)<.17||Math.abs(x-.37)<.17?wh:bl}else if(Math.hypot(x-1.2,y+.05)<.3)c=Math.hypot(x-1.2,y+.05)<.19?rd:gd;C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
    fg.setAttribute('color',new THREE.BufferAttribute(C,3));const fm=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true,roughness:.9}));fm.position.set(-6.3+1.07,4.4,-3.2);mnScene.add(fm);mnFlag={g:fg,b:Float32Array.from(P.array)}}
  // o pioneiro no banquinho, virado para o fogo, com o cachimbo; o avental de couro assenta sobre as coxas
  {const u=unit(false,mnScene,MH,{kind:'pioneiro'});mnPio=u;u.fig.position.set(-1.2,0,.55);u.fig.rotation.y=Math.PI/2-.3;try{poseFig(u,0,'idle')}catch(e){}
    ['machado','estaca'].forEach(function(k){if(u.items&&u.items[k])u.items[k].visible=false});
    mnSit(u,{ry:.56,rz:-.02,tx:.28,ty:-.12,hx:.12,hy:-.25,lhx:-1.42,lkx:1.5,rhx:-1.3,rkx:1.25},function(u){H1.set(-.06,.5,.2);ikN(u.RA,H1,-1,[-.34,.1,.12],.6);H2.set(.14,-.02,.34);ikN(u.LA,H2,1,[.34,.05,.1],.5)});
    if(u.apron)try{for(let i=0;i<420;i++)apronStep(u.apron,u,1/60)}catch(e){}
    const pg=new THREE.Group(),st=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,.12),M(0x3a2a1c)),bw=new THREE.Mesh(new THREE.BoxGeometry(.03,.04,.03),M(0x5a3a22));st.position.set(0,0,.06);bw.position.set(0,.012,.125);pg.add(st);pg.add(bw);pg.position.set(-.012,.045,.085);pg.rotation.set(.25,-.2,0);u.head.add(pg);mnPipe=bw}
  // o fuzileiro sentado no chão, sem a barretina: uma perna estendida, a outra dobrada com o braço sobre o joelho, apoiado na outra mão
  {const u=unit(false,mnScene,MH,{});mnFuz=u;u.fig.position.set(1.2,0,.75);u.fig.rotation.y=-Math.PI/2+.45;try{poseStand(u,0)}catch(e){}
    if(u.shako)u.shako.visible=false;if(u.musket)u.musket.visible=false;
    mnSit(u,{ry:.215,rz:-.05,tx:-.1,hx:.1,hy:.35,lhx:-2.2,lkx:1.33,rhx:-1.56,rkx:.1},function(u){H2.set(.13,.1,.4);ikN(u.LA,H2,1,[.36,.0,.1],.5);H1.set(-.3,-.24,-.16);ikN(u.RA,H1,-1,[-.4,.1,-.2],.5)});
    const mg=Cenario.Geo(),W=HX(0x5a4030),F=HX(0x4a4a4c);mg.at(0,0,0,0,function(){mg.quad([-.03,0,-.7],[.03,0,-.7],[.03,0,.75],[-.03,0,.75],W);for(const s of [-1,1])mg.quad([s*.03,0,-.7],[s*.03,0,.75],[s*.03,.05,.75],[s*.03,.05,-.7],W,[0,0,0]);mg.quad([-.03,.05,-.7],[.03,.05,-.7],[.03,.05,.75],[-.03,.05,.75],W);
      mg.quad([-.045,0,-.7],[.045,0,-.7],[.045,.12,-.95],[-.045,.12,-.95],W);mg.quad([-.012,.055,.0],[.012,.055,.0],[.012,.055,1.2],[-.012,.055,1.2],F)});const mo=mg.out(),mm=cenMesh(mnScene,mo.P,mo.C,CEN_MAT,false);mm.position.set(1.95,.02,1.3);mm.rotation.y=.5;
    const sk=new THREE.Group(),bd=new THREE.Mesh(new THREE.CylinderGeometry(.088,.098,.19,8),M(0x1f1f24)),pk=new THREE.Mesh(new THREE.BoxGeometry(.11,.012,.07),M(0x1f1f24)),pl=new THREE.Mesh(new THREE.BoxGeometry(.05,.07,.012),M(0xc99a38)),tf=new THREE.Mesh(new THREE.ConeGeometry(.028,.1,5),M(0xf0ece4));
    bd.position.y=.095;pk.position.set(0,.012,.12);pl.position.set(0,.11,.1);tf.position.set(0,.24,.07);sk.add(bd);sk.add(pk);sk.add(pl);sk.add(tf);sk.position.set(1.85,0,.1);sk.rotation.y=-1.9;mnScene.add(sk)}
  // ao fundo: a sentinela de costas, de arma ao ombro, e dois homens de pé junto à outra fogueira
  [[-9.4,-6.4,2.6,1.3],[8.7,-8.5,.5,4.2],[10.5,-8.2,-.9,7.7]].forEach(function(q){try{const u=unit(false,mnScene,GH,{});u.fig.position.set(q[0],0,q[1]);u.fig.rotation.y=q[2];poseStand(u,q[3]);if(u.hair)syncHair(u)}catch(e){}});
  mnReady=true}
function stepMenu(dt){if(!mnReady)return;mnT+=dt;const t=mnT,fl=.75+.25*Math.sin(t*11.3)*Math.sin(t*7.1+1)+.12*Math.sin(t*23);
  mnFire.intensity=2.1+fl*.9;mnFire.position.x=.05*Math.sin(t*9);mnFire2.intensity=1.3+.5*Math.sin(t*9.7)*Math.sin(t*6.3);mnFlames.forEach(function(f){const s=.8+.35*Math.sin(t*(9+f.k*3.7)+f.k*2)*Math.sin(t*(5.3+f.k))+.1*Math.sin(t*31+f.k);f.m.scale.set(.9+.15*Math.sin(t*13+f.k),s,.9+.15*Math.cos(t*11+f.k));f.m.position.y=.06+f.h*s/2;f.m.rotation.y=t*(1.5+f.k)});
  // a câmera: no chão, quase parada (um respirar leve); de pé no celular, mais longe para caberem os dois
  const pt=camMn.aspect<1,fv=pt?56:36;if(camMn.fov!==fv){camMn.fov=fv;camMn.updateProjectionMatrix()}camMn.position.set((pt?.05:.35)+.05*Math.sin(t*.21),(pt?.6:.46)+.015*Math.sin(t*.33),pt?7.3:4.9);camMn.lookAt(.02,pt?.55:1.0,0);if(mnCam){camMn.position.set(mnCam[0],mnCam[1],mnCam[2]);camMn.lookAt(mnCam[3],mnCam[4],mnCam[5])}
  mnEmit[0]-=dt;if(mnEmit[0]<=0){mnEmit[0]=.16;mnPuff((Math.random()-.5)*.25,.75,(Math.random()-.5)*.25,{life:5,s0:.1,s1:.55,op:.2,vy:.62,vx:.14,col:0x8a8a8e})}
  mnEmit[1]-=dt;if(mnEmit[1]<=0){mnEmit[1]=.22+Math.random()*.3;mnPuff((Math.random()-.5)*.3,.5,(Math.random()-.5)*.3,{life:1.6,s0:.022,s1:.008,op:1,vy:1.1+Math.random()*.6,vx:(Math.random()-.5)*.7,vz:(Math.random()-.5)*.5,col:Math.random()<.5?0xffb040:0xff7a20})}
  mnEmit[2]-=dt;if(mnEmit[2]<=0&&mnPipe){mnEmit[2]=.55+Math.random()*.5;const v=new THREE.Vector3();mnPipe.getWorldPosition(v);mnPuff(v.x,v.y+.03,v.z,{life:3.2,s0:.012,s1:.12,op:.5,vy:.2,vx:.05,col:0xc8c8cc})}
  mnEmit[3]-=dt;if(mnEmit[3]<=0){mnEmit[3]=.4;mnPuff((Math.random()-.5)*.2,.98,(Math.random()-.5)*.2,{life:2.4,s0:.05,s1:.3,op:.22,vy:.42,vx:.1,col:0xd8d8dc})}
  mnEmit[4]-=dt;if(mnEmit[4]<=0){mnEmit[4]=.3;mnPuff(9.5+(Math.random()-.5)*.2,.7,-7.6,{life:5,s0:.1,s1:.6,op:.18,vy:.6,vx:.14,col:0x8a8a8e})}
  for(let i=0;i<mnParts.length;i++){const p=mnParts[i];if(p.t>=p.life){p.m.visible=false;continue}p.t+=dt;const k=p.t/p.life;p.m.position.x+=(p.vx+.1*Math.sin(t*1.3+i))*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;const s=p.s0+(p.s1-p.s0)*k;p.m.scale.set(s,s,s);p.m.material.opacity=p.op*(k<.15?k/.15:1-(k-.15)/.85)}
  mnEmit[5]=(mnEmit[5]||0)-dt;if(mnEmit[5]<=0){mnEmit[5]=1.5;mnPuff(58+Math.random()*3,mnH(58,-205)+3,-205,{life:26,s0:3,s1:15,op:.5,vx:1.3,vy:1.7,col:0x24211f})}
  mnGlow.forEach(function(q,i){const f=i<2?.85+.3*Math.sin(t*(9+i*3))*Math.sin(t*6.1+i):.93+.07*Math.sin(t*3+i);q.s.scale.set(q.sc*f,q.sc*f,1);q.s.material.opacity=q.op*f});
  for(let i=0;i<mnZ.length;i++){const q=mnZ[i];q.z+=q.sp*dt;if(q.z>-52)q.z=-120;const x=mnRX(q.z)+q.o;q.u.fig.position.set(x,mnH(x,q.z)+.05,q.z);q.u.fig.rotation.y=Math.atan2(mnRX(q.z+1)-mnRX(q.z),1);zArmReset(q.u);zWalk(q.u,t*1.6+q.u.ph)}
  mnClouds.forEach(function(c){c.m.position.x+=c.v*dt;if(c.m.position.x>230)c.m.position.x=-230});
  if(mnFlag){const P=mnFlag.g.attributes.position,B=mnFlag.b;for(let i=0;i<P.count;i++){const x=B[i*3]+1.05,y=B[i*3+1];P.setZ(i,Math.sin(x*3.4-t*4.2+y*.8)*.11*x+Math.sin(x*7-t*6.5)*.03*x);P.setY(i,y-.1*x*x*.25+Math.sin(x*2.2-t*3)*.03*x)}P.needsUpdate=true}}
// ---------- os botões do menu e das configurações
(function(){const el=document.getElementById('menu'),main=document.getElementById('mn-main'),cfg=document.getElementById('mn-cfg'),foot=document.getElementById('mn-foot'),dif=document.getElementById('mn-dif');
  // v70: Campanha abre a escolha da dificuldade de uma marcha nova; com uma marcha em andamento, o primeiro botão volta a ela
  function irCampanha(nova){location.hash='#campanha';setTimeout(function(){if(!document.body.classList.contains('kfull'))document.getElementById('k-full').click()},60);if(nova&&kS)setTimeout(function(){kStart()},120)}
  dif.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;dif.hidden=true;main.hidden=false;el.classList.remove('cfg');if(b.dataset.a==='voltar')return;if(b.dataset.a==='continuar'){if(kS&&!kS.over){irCampanha(false);return}const G=window.kSalvoLe&&kSalvoLe();if(G){CFG.dif=G.dif;cfgSave();kCarga=G;irCampanha(true)}return}CFG.dif=+b.dataset.d;cfgSave();kCarga=null;kS0=0;irCampanha(true)});
  const sync=function(){cfg.querySelectorAll('.grp').forEach(function(gp){const k=gp.dataset.k;gp.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',Math.abs(+b.dataset.v-CFG[k])<1e-6?'true':'false')})})};
  window.menuMusic=function(){const want=tab==='menu'&&CFG.musica>0;SND.music(want);SND.amb(tab==='menu'?{amb_noite:.5,amb_fogo:.6,bandeira:.12,amb_assobio:.22}:{});foot.textContent=want&&!SND.ready()?'Toque na tela para ligar o som':'Música: “Luto”, feita no Eleven Music · sons gravados: BigSoundBank.com (CC0)'};
  document.addEventListener('pointerdown',function(){SND.unlock();setTimeout(window.menuMusic,60)},true);
  main.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='campanha'){main.hidden=true;dif.hidden=false;el.classList.add('cfg');{const bc=dif.querySelector('[data-a="continuar"]'),G=!(kS&&!kS.over)&&window.kSalvoLe?kSalvoLe():null;bc.hidden=!(kS&&!kS.over)&&!G;document.getElementById('mn-salvo').textContent=G?[G.lug||G.pt,G.vivos+' homens',['Recruta','Veterano','Desesperado'][G.dif===0||G.dif===2?G.dif:1]].filter(Boolean).join(' · '):''}const v=CFG.dif===0||CFG.dif===2?CFG.dif:1;dif.querySelectorAll('button[data-d]').forEach(function(x){x.setAttribute('aria-pressed',+x.dataset.d===v?'true':'false')})}
    else if(a==='oficina')location.hash='#modelos';else if(a==='mapa')location.hash='#mapa';else if(a==='config'){main.hidden=true;cfg.hidden=false;el.classList.add('cfg');sync()}});
  try{if(sessionStorage.getItem('barricada-cfg-aberta')){sessionStorage.removeItem('barricada-cfg-aberta');main.hidden=true;cfg.hidden=false;el.classList.add('cfg');sync()}}catch(e){}
  cfg.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='voltar'){cfg.hidden=true;main.hidden=false;el.classList.remove('cfg');return}const k=b.closest('.grp').dataset.k,v=+b.dataset.v;if(k==='lang'&&v===CFG.lang)return;CFG[k]=v;cfgSave();sync();SND.vol();
    // v69: o idioma vale para a página inteira: recarrega e volta às configurações
    if(k==='lang'){try{sessionStorage.setItem('barricada-cfg-aberta','1')}catch(e2){}location.reload();return}
    if(k==='musica')window.menuMusic();else if(k==='efeitos')SND.loot();else if(k==='pos')resize();else if(k==='res'){kRes=v;resize()}else if(k==='figs'&&kRT){kBakeStart()}})})();
