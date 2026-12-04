// ================= MENU, CONFIGURAÇÕES E SOM =================
// As configurações ficam guardadas no aparelho: volume da música e dos efeitos, resolução do desenho (altura em pontos; o
// palco estica isso em pixel art) e tamanho das figuras da campanha (lado de cada figura na folha, em pontos).
const CFG=(function(){const d={musica:.6,efeitos:.7,res:360,figs:(navigator.deviceMemory||4)>=4?96:64};try{const s=JSON.parse(localStorage.getItem('barricada-cfg')||'{}');for(const k in d)if(typeof s[k]==='number'&&isFinite(s[k]))d[k]=s[k]}catch(e){}
  if(renderer.capabilities.maxTextureSize<4096)d.figs=64;return d})();
function cfgSave(){try{localStorage.setItem('barricada-cfg',JSON.stringify(CFG))}catch(e){}}
// ---------- som: tudo sintetizado (Web Audio), sem arquivos. A música do menu é "Dumbarton's Drums", a marcha dos Royal
// Scots (melodia tradicional, publicada em 1697), em pífaro e tambor: dois pífaros quase em uníssono, caixa com rufos e bumbo.
const SND=(function(){let ac=null,mus=null,sfx=null,nbuf=null,on=false,timer=null,t0=0,g8=0,lfo=null,unl=false;const E8=.265,TR=9;
  const N={C:0,D:2,E:4,F:5,G:7,A:9,B:10};                                   // em fá maior: o si é bemol
  const P=function(txt){const o=[];let t=0;txt.split(/\s+/).forEach(function(k){if(!k||k==='|')return;const m=k.split(':'),d=+m[1];o.push([t,12*(+m[0][1]+1)+N[m[0][0]]+TR,d]);t+=d});return o};
  const A=P('F4:1 G4:1 | A4:3 C5:1 A4:1 B4:1 G4:1 A4:1 | F4:2 C5:1.5 D5:.5 C5:2 B4:1 A4:1 | G4:1 F4:1 G4:1 A4:1 B4:1 A4:1 G4:1 F4:1 | D4:2 D5:1.5 E5:.5 D5:2 C5:1 D5:1 | F5:3 G5:1 A5:1 G5:1 F5:1 D5:1 | C5:1 A4:1 C5:1 D5:1 F5:3 F4:1 | G4:1 A4:1 F5:1 D5:1 C5:1 A4:1 G4:1 F4:1 | D4:2 D5:1.5 E5:.5 D5:2'),
    B=P('C5:1 D5:1 | F5:3 G5:1 F5:1 G5:1 A5:1 G5:1 | F5:2 A5:1.5 B5:.5 A5:2 G5:1 F5:1 | G5:1 F5:1 G5:1 A5:1 B5:1 A5:1 G5:1 F5:1 | D5:2 G5:1.5 A5:.5 G5:2 F5:1 D5:1 | C5:1 D5:1 F5:1 G5:1 A5:1 G5:1 F5:1 D5:1 | C5:1 A4:1 C5:1 D5:1 F5:2 F5:1 G5:1 | A5:1 G5:1 F5:1 D5:1 C5:1 A4:1 G4:1 F4:1 | D4:2 D5:1.5 E5:.5 D5:2');
  // a volta inteira: A A B B (256 colcheias); cada parte começa duas colcheias antes do seu primeiro compasso
  const LOOP=[];[A,A,B,B].forEach(function(S,k){S.forEach(function(n){LOOP.push([((k*64-2+n[0])%256+256)%256,n[1],n[2]])})});
  const BY=[];for(let i=0;i<256;i++)BY.push([]);LOOP.forEach(function(n){BY[Math.floor(n[0]+1e-6)].push(n)});
  function ctx(){if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;try{ac=new AC()}catch(e){return null}mus=ac.createGain();sfx=ac.createGain();const cp=ac.createDynamicsCompressor();mus.connect(cp);sfx.connect(cp);cp.connect(ac.destination);
      nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;lfo=ac.createOscillator();lfo.frequency.value=5.3;lfo.start();vol()}
    if(ac.state==='suspended')ac.resume();return ac}
  function vol(){if(mus){mus.gain.value=CFG.musica*.55;sfx.gain.value=CFG.efeitos*.7}}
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
  return {vol:vol,unlock:function(){unl=true;ctx()},playing:function(){return on},
    music:function(go){if(go===on)return;if(!go){on=false;clearInterval(timer);if(mus&&ac){mus.gain.cancelScheduledValues(ac.currentTime);mus.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(function(){if(!on)vol()},900)}return}
      if(!unl||!ctx()||ac.state!=='running')return;vol();on=true;t0=ac.currentTime+.15;g8=0;tick();timer=setInterval(tick,90)},
    shot:function(pistol,dist){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime,g=1/(1+(dist||0)/22);noise(t,pistol?.16:.3,pistol?3200:2200,260,.6,g*(pistol?.5:.8),sfx,'lowpass');tone(t,.12,pistol?190:120,50,g*.5,sfx)},
    door:function(how){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime;for(let q=0;q<(how===2?3:1);q++){tone(t+q*.22,.16,how===2?160:95,45,.7,sfx);noise(t+q*.22,.12,900,300,.8,.5,sfx,'lowpass')}},
    loot:function(){if(!ac||CFG.efeitos<=0||ac.state!=='running')return;const t=ac.currentTime;tone(t,.25,880,880,.18,sfx,'triangle');tone(t+.12,.35,1320,1320,.16,sfx,'triangle')},
    ready:function(){return !!ac&&ac.state==='running'}}})();
// ---------- a cena do menu: o acampamento ao anoitecer, visto do chão. As tendas, a fogueira com o caldeirão, um pioneiro
// sentado no banquinho a fumar cachimbo e um fuzileiro sentado no chão, sem a barretina. A cena fica parada; mexem-se o
// fogo, as fagulhas, a fumaça (da fogueira, do caldeirão e do cachimbo) e as nuvens.
const mnScene=new THREE.Scene(),camMn=new THREE.PerspectiveCamera(36,1,.1,400);let mnReady=false,mnT=0,mnFire=null,mnFlames=[],mnParts=[],mnClouds=[],mnPipe=null,mnPG=null,mnEmit=[0,0,0,0],mnPio=null,mnFuz=null,mnCam=null;
const MN_SKY=0x6f7f95;mnScene.background=new THREE.Color(MN_SKY);mnScene.fog=new THREE.Fog(MN_SKY,22,95);
function mnSit(u,b,arms){setBody(u,b);if(u.shako)u.shako.matrix.identity();fBegin(u);arms(u);if(u.hair)syncHair(u)}
// partículas da cena (fumaça e fagulhas): bolinhas facetadas que sobem, crescem e somem
function mnPuff(x,y,z,o){let p=null;for(let i=0;i<mnParts.length;i++)if(mnParts[i].t>=mnParts[i].life){p=mnParts[i];break}
  if(!p){if(mnParts.length>150)return;const m=new THREE.Mesh(mnPG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false}));mnScene.add(m);p={m:m};mnParts.push(p)}
  p.t=0;p.life=o.life;p.s0=o.s0;p.s1=o.s1;p.op=o.op;p.vx=o.vx||0;p.vy=o.vy;p.vz=o.vz||0;p.m.position.set(x,y,z);p.m.material.color.setHex(o.col);p.m.visible=true;p.m.rotation.set(Math.random()*3,Math.random()*3,0)}
function menuBuild(){const g=Cenario.Geo(),MP=Cenario.Mapa({flat:999,zflat:[-999,999],road:false}),HX=Cenario.HEX,dirt=HX(0x5e4d38),R=function(a,b){return a+Math.random()*(b-a)};
  // chão: pasto, com a terra pisada em volta do fogo
  for(let x=-26;x<26;x+=.8)for(let z=-34;z<12;z+=.8){const cx=x+.4,cz=z+.4,c=MP.cor(cx*1.3+40,cz*1.3-17),d=Math.hypot(cx,cz*1.15),k=Math.max(0,Math.min(1,(4.2-d)/2.2+(Math.sin(cx*3.1)+Math.cos(cz*2.3))*.12)),j=.8*(.95+.1*Math.random());
    g.quad([x,0,z],[x+.8,0,z],[x+.8,0,z+.8],[x,0,z+.8],[(c[0]+(dirt[0]-c[0])*k)*j,(c[1]+(dirt[1]-c[1])*k)*j,(c[2]+(dirt[2]-c[2])*k)*j])}
  Cenario.capim(g,{mat:function(){return 'grass'},h:function(){return 0}},[-14,14,-18,5],1500,5,{avoid:function(x,z){return Math.hypot(x,z*1.15)<3.1}});Cenario.miudezas(g,[-10,10,-12,4.5],120,8,function(x,z){return Math.hypot(x,z)<3});
  // o acampamento
  g.at(0,0,0,0,function(){Cenario.fogueira(g,3);Cenario.caldeirao(g)});
  [[-3.3,-2.9,.55,1],[.5,-4.4,-.05,2],[4.1,-2.6,-.7,3],[-6.6,-5.6,.3,4],[7.3,-6,-.4,5]].forEach(function(q){g.at(q[0],0,q[1],q[2]+Math.PI/2,function(){Cenario.barraca(g,q[3])},1.25)});
  g.at(-1.2,0,.55,0,function(){Cenario.banquinho(g)});g.at(.2,0,-2.1,.15,function(){Cenario.tronco(g,1.7,4)});g.at(2.9,0,-1.5,.4,function(){Cenario.ensarilhadas(g,[0,0,0])});
  g.at(-4.6,0,-.2,1.2,function(){Cenario.lenha(g,5)});g.at(-9.5,0,-9,.5,function(){Cenario.carrocao(g,{})});g.at(10.5,0,-10.5,-.4,function(){Cenario.carroMunicao(g,{})});
  g.at(-3,0,-13,0,function(){Cenario.carvalho(g,104)});g.at(8.5,0,-16,0,function(){Cenario.olmo(g,802)});[-17,-11,13,18,23,-23].forEach(function(x,i){g.at(x,0,-21-i%3*3,0,function(){Cenario.choupo(g,7+i)})});
  for(let i=0;i<26;i++)g.at(-30+i*2.4,0,-33+Math.sin(i)*1.5,i,function(){Cenario.arvoreLeve(g,40+i,i%3===0?1:2)},1.2);
  const o=g.out();cenMesh(mnScene,o.P,o.C,CEN_MAT,false);
  // luz: fim de tarde azulado, um resto de sol baixo e o fogo
  mnScene.add(new THREE.HemisphereLight(0x93a3c4,0x3a3226,.62));const sun=new THREE.DirectionalLight(0xffc9a0,.5);sun.position.set(-9,5,-4);mnScene.add(sun);
  mnFire=new THREE.PointLight(0xff8a3a,2.4,13,1.6);mnFire.position.set(0,.55,0);mnScene.add(mnFire);
  [[0xff6a1a,.26,.62,0],[0xffa030,.19,.5,.07],[0xffe07a,.11,.34,-.05]].forEach(function(q,i){const m=new THREE.Mesh(new THREE.ConeGeometry(q[1],q[2],5),new THREE.MeshBasicMaterial({color:q[0],fog:false}));m.position.set(q[3],.06+q[2]/2,q[3]*.6);mnScene.add(m);mnFlames.push({m:m,h:q[2],k:i})});
  mnPG=new THREE.IcosahedronGeometry(1,0);
  // nuvens: massas facetadas, claras em cima e cor de fim de tarde embaixo, que passam devagar
  for(let i=0;i<9;i++){const cg=Cenario.Geo(),n=3+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const r=5+Math.random()*5;Cenario.copa(cg,[(k-(n-1)/2)*r*1.1,Math.random()*2,Math.random()*3],[r*1.5,r*.55,r],HX(0x8f8fa0),i*7+k,{jit:.3,base:.25,hi:HX(0xd9b9a6)})}
    const co=cg.out(),m=new THREE.Mesh(cenGeo(co.P,co.C),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));m.position.set(-90+i*23+Math.random()*8,26+Math.random()*16,-70-Math.random()*40);mnScene.add(m);mnClouds.push({m:m,v:.5+Math.random()*.5})}
  // o pioneiro no banquinho, virado para o fogo, com o cachimbo
  {const u=unit(false,mnScene,MH,{kind:'pioneiro'});mnPio=u;u.fig.position.set(-1.2,0,.55);u.fig.rotation.y=Math.PI/2-.3;try{poseFig(u,0,'idle')}catch(e){}
    ['machado','estaca'].forEach(function(k){if(u.items&&u.items[k])u.items[k].visible=false});
    mnSit(u,{ry:.56,rz:-.02,tx:.3,ty:-.12,hx:.12,hy:-.25,lhx:-1.42,lkx:1.5,rhx:-1.3,rkx:1.25},function(u){H1.set(-.06,.5,.2);ikN(u.RA,H1,-1,[-.34,.1,.12],.6);H2.set(.14,-.02,.34);ikN(u.LA,H2,1,[.34,.05,.1],.5)});
    const pg=new THREE.Group(),st=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,.12),M(0x3a2a1c)),bw=new THREE.Mesh(new THREE.BoxGeometry(.03,.04,.03),M(0x5a3a22));st.position.set(0,0,.06);bw.position.set(0,.012,.125);pg.add(st);pg.add(bw);pg.position.set(-.012,.045,.085);pg.rotation.set(.25,-.2,0);u.head.add(pg);mnPipe=bw}
  // o fuzileiro sentado no chão, joelhos dobrados, braços sobre os joelhos, sem a barretina; o mosquete deitado ao lado
  {const u=unit(false,mnScene,MH,{});mnFuz=u;u.fig.position.set(1.15,0,.8);u.fig.rotation.y=-Math.PI/2+.4;try{poseStand(u,0)}catch(e){}
    if(u.shako)u.shako.visible=false;if(u.musket)u.musket.visible=false;
    mnSit(u,{ry:.23,rz:-.05,tx:.5,hx:-.12,hy:.3,lhx:-2.22,lkx:2.02,rhx:-2.08,rkx:1.84},function(u){H1.set(-.15,.27,.36);ikN(u.RA,H1,-1,[-.36,.0,.1],.5);H2.set(.15,.3,.36);ikN(u.LA,H2,1,[.36,.0,.1],.5)});
    const mg=Cenario.Geo(),W=HX(0x5a4030),F=HX(0x4a4a4c);mg.at(0,0,0,0,function(){mg.quad([-.03,0,-.7],[.03,0,-.7],[.03,0,.75],[-.03,0,.75],W);for(const s of [-1,1])mg.quad([s*.03,0,-.7],[s*.03,0,.75],[s*.03,.05,.75],[s*.03,.05,-.7],W,[0,0,0]);mg.quad([-.03,.05,-.7],[.03,.05,-.7],[.03,.05,.75],[-.03,.05,.75],W);
      mg.quad([-.045,0,-.7],[.045,0,-.7],[.045,.12,-.95],[-.045,.12,-.95],W);mg.quad([-.012,.055,.0],[.012,.055,.0],[.012,.055,1.2],[-.012,.055,1.2],F)});const mo=mg.out(),mm=cenMesh(mnScene,mo.P,mo.C,CEN_MAT,false);mm.position.set(1.8,.02,1.25);mm.rotation.y=.5;
    // a barretina dele, pousada no chão ao lado
    const sk=new THREE.Group(),bd=new THREE.Mesh(new THREE.CylinderGeometry(.088,.098,.19,8),M(0x1f1f24)),pk=new THREE.Mesh(new THREE.BoxGeometry(.11,.012,.07),M(0x1f1f24)),pl=new THREE.Mesh(new THREE.BoxGeometry(.05,.07,.012),M(0xc99a38)),tf=new THREE.Mesh(new THREE.ConeGeometry(.028,.1,5),M(0xf0ece4));
    bd.position.y=.095;pk.position.set(0,.012,.12);pl.position.set(0,.11,.1);tf.position.set(0,.24,.07);sk.add(bd);sk.add(pk);sk.add(pl);sk.add(tf);sk.position.set(1.72,0,.28);sk.rotation.y=-1.9;mnScene.add(sk)}
  mnReady=true}
function stepMenu(dt){if(!mnReady)return;mnT+=dt;const t=mnT,fl=.75+.25*Math.sin(t*11.3)*Math.sin(t*7.1+1)+.12*Math.sin(t*23);
  mnFire.intensity=2.1+fl*.9;mnFire.position.x=.05*Math.sin(t*9);mnFlames.forEach(function(f){const s=.8+.35*Math.sin(t*(9+f.k*3.7)+f.k*2)*Math.sin(t*(5.3+f.k))+.1*Math.sin(t*31+f.k);f.m.scale.set(.9+.15*Math.sin(t*13+f.k),s,.9+.15*Math.cos(t*11+f.k));f.m.position.y=.06+f.h*s/2;f.m.rotation.y=t*(1.5+f.k)});
  // a câmera: no chão, quase parada (um respirar leve)
  const pt=camMn.aspect<1,fv=pt?56:36;if(camMn.fov!==fv){camMn.fov=fv;camMn.updateProjectionMatrix()}camMn.position.set((pt?.05:.35)+.05*Math.sin(t*.21),(pt?.6:.46)+.015*Math.sin(t*.33),pt?7.3:4.9);camMn.lookAt(.02,pt?.55:1.0,0);if(mnCam){camMn.position.set(mnCam[0],mnCam[1],mnCam[2]);camMn.lookAt(mnCam[3],mnCam[4],mnCam[5])}
  mnEmit[0]-=dt;if(mnEmit[0]<=0){mnEmit[0]=.16;mnPuff((Math.random()-.5)*.25,.75,(Math.random()-.5)*.25,{life:5,s0:.1,s1:.55,op:.2,vy:.62,vx:.14,col:0x8a8a8e})}
  mnEmit[1]-=dt;if(mnEmit[1]<=0){mnEmit[1]=.22+Math.random()*.3;mnPuff((Math.random()-.5)*.3,.5,(Math.random()-.5)*.3,{life:1.6,s0:.022,s1:.008,op:1,vy:1.1+Math.random()*.6,vx:(Math.random()-.5)*.7,vz:(Math.random()-.5)*.5,col:Math.random()<.5?0xffb040:0xff7a20})}
  mnEmit[2]-=dt;if(mnEmit[2]<=0&&mnPipe){mnEmit[2]=.55+Math.random()*.5;const v=new THREE.Vector3();mnPipe.getWorldPosition(v);mnPuff(v.x,v.y+.03,v.z,{life:3.2,s0:.012,s1:.12,op:.5,vy:.2,vx:.05,col:0xc8c8cc})}
  mnEmit[3]-=dt;if(mnEmit[3]<=0){mnEmit[3]=.4;mnPuff((Math.random()-.5)*.2,.98,(Math.random()-.5)*.2,{life:2.4,s0:.05,s1:.3,op:.22,vy:.42,vx:.1,col:0xd8d8dc})}
  for(let i=0;i<mnParts.length;i++){const p=mnParts[i];if(p.t>=p.life){p.m.visible=false;continue}p.t+=dt;const k=p.t/p.life;p.m.position.x+=(p.vx+.1*Math.sin(t*1.3+i))*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;const s=p.s0+(p.s1-p.s0)*k;p.m.scale.set(s,s,s);p.m.material.opacity=p.op*(k<.15?k/.15:1-(k-.15)/.85)}
  mnClouds.forEach(function(c){c.m.position.x+=c.v*dt;if(c.m.position.x>120)c.m.position.x=-120})}
// ---------- os botões do menu e das configurações
(function(){const el=document.getElementById('menu'),main=document.getElementById('mn-main'),cfg=document.getElementById('mn-cfg'),foot=document.getElementById('mn-foot');
  const sync=function(){cfg.querySelectorAll('.grp').forEach(function(gp){const k=gp.dataset.k;gp.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',Math.abs(+b.dataset.v-CFG[k])<1e-6?'true':'false')})})};
  window.menuMusic=function(){const want=tab==='menu'&&CFG.musica>0;SND.music(want);foot.textContent=want&&!SND.ready()?'Toque na tela para ligar o som':'“Dumbarton’s Drums”, a marcha dos Royal Scots, em pífaro e tambor'};
  document.addEventListener('pointerdown',function(){SND.unlock();setTimeout(window.menuMusic,60)},true);
  main.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='campanha'){location.hash='#campanha';setTimeout(function(){if(!document.body.classList.contains('kfull'))document.getElementById('k-full').click()},60)}
    else if(a==='oficina')location.hash='#modelos';else if(a==='config'){main.hidden=true;cfg.hidden=false;sync()}});
  cfg.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='voltar'){cfg.hidden=true;main.hidden=false;return}const k=b.closest('.grp').dataset.k,v=+b.dataset.v;CFG[k]=v;cfgSave();sync();SND.vol();
    if(k==='musica')window.menuMusic();else if(k==='efeitos')SND.loot();else if(k==='res'){kRes=v;resize()}else if(k==='figs'&&kRT){kBakeStart()}})})();
