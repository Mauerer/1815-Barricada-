// v70: o tutorial do capitão, jogado pelos toques de verdade: pula a abertura, marcha (toque no chão), vira a frente (toque,
// segura e arrasta), escolhe um pelotão (flâmula), um homem (toque nele), a companhia (bandeira), revista uma casa, e espera as
// falas que só explicam. Depois confere que o tutorial não volta, que Pular encerra e que outra fala o interrompe.
// node rel/ttut.js [en]
const {chromium}=require('playwright');
(async()=>{const EN=process.argv.includes('en');const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});
await ctx.addInitScript(l=>{try{if(!sessionStorage.getItem('t-tut')){sessionStorage.setItem('t-tut','1');localStorage.setItem('barricada-cfg2',JSON.stringify({lang:l,tut:1}))}}catch(e){}},EN?1:0);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const linha=()=>ev('kDlgC?(kDlgC.tut?"T:":"")+(kDlgC.tt||kDlgC.t):""');
async function espera(re,ms){const t0=Date.now();while(Date.now()-t0<(ms||30000)){const l=await linha();if(re.test(l))return l;await p.waitForTimeout(250)}return 'NÃO CHEGOU: '+(await linha())}
async function aFrente(m){await ev('(function(){const S=kS,f=S.gf;kTx=S.ccx+Math.sin(f)*'+m+';kTz=S.ccz+Math.cos(f)*'+m+';return 1})()');await p.waitForTimeout(700)}
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000});console.log('tutorial na fila:',await ev('kTutOn'),'· falas do tutorial:',await ev('kDlgQ.filter(q=>q.tut).length'));
// a abertura (em pausa) pode ser pulada sem perder o tutorial
await espera(/./,20000);await p.waitForTimeout(800);await p.click('#kd-pula');console.log('pulou a abertura; tutorial ainda na fila:',await ev('kDlgQ.filter(q=>q.tut).length+(kDlgC&&kDlgC.tut?1:0)'));
const W=412,H=915;
console.log('1',await espera(/^T:/));await aFrente(22);await p.mouse.click(W/2,H*.42);
console.log('2',await espera(/^T:.*(segure|hold)/));await p.mouse.move(W/2,H*.42);await p.mouse.down();await p.waitForTimeout(450);await p.mouse.move(W/2+90,H*.42-50,{steps:6});await p.waitForTimeout(100);await p.mouse.up();
console.log('3',await espera(/^T:.*(cartões|cards)/));await p.waitForTimeout(400);console.log('   piscando:',await p.evaluate(()=>[...document.querySelectorAll('#kros button,#ksel button')].filter(e=>getComputedStyle(e).animationName==='ktut').map(e=>e.getAttribute('aria-label')).join(', ')));
await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/tut_pelotao'+(EN?'_en':'')+'.png'});await ev('window.kAvHold=0;1');await p.click('#kros button.pel[data-s="0"]');
console.log('4',await espera(/^T:.*(homem só|single man)/));
const sx=JSON.parse(await ev('JSON.stringify((function(){const S=kS,r=stage.getBoundingClientRect();kTx=S.ccx;kTz=S.ccz;return 1})())'));await p.waitForTimeout(700);
const pt=JSON.parse(await ev('JSON.stringify((function(){const S=kS,r=stage.getBoundingClientRect();let i=-1,bd=1e9;for(let k=0;k<S.nS;k++){if(S.kind[k]!==0||S.ss[k]>=CampSim.ST.S_PIN||S.sdrv[k])continue;const v=new THREE.Vector3(S.sx[k],kHgt(S.sx[k],S.sz[k])+.9,S.sz[k]).project(camK);const x=(v.x*.5+.5)*r.width,y=(.5-v.y*.5)*r.height,d=Math.hypot(x-r.width/2,y-r.height*.45);if(d<bd){bd=d;i=[r.left+x,r.top+y,k]}}return i})())'));
await p.mouse.click(pt[0],pt[1]);console.log('   tocou no homem',pt[2],'· escolhido',await ev('kS.man'));
console.log('5',await espera(/^T:.*(bandeira|colour)/));await p.click('#kros button.cia');
console.log('6',await espera(/^T:.*(casas|Houses)/));
const hp=JSON.parse(await ev('JSON.stringify((function(){const S=kS;let b=-1,bd=70;for(let k=0;k<S.H.length;k++){const h=S.H[k];if(h.looted)continue;const d=Math.hypot(h.x-S.ccx,h.z-S.ccz);if(d<bd){bd=d;b=k}}if(b<0)return null;kTx=S.H[b].x;kTz=S.H[b].z;return [b,Math.round(bd)]})())'));
if(hp){await p.waitForTimeout(800);const q=JSON.parse(await ev('JSON.stringify((function(){const h=kS.H['+hp[0]+'],r=stage.getBoundingClientRect(),v=new THREE.Vector3(h.x,kHgt(h.x,h.z)+.5,h.z).project(camK);return [r.left+(v.x*.5+.5)*r.width,r.top+(.5-v.y*.5)*r.height]})())'));await p.mouse.click(q[0],q[1]);console.log('   tocou na casa',hp[0],'a',hp[1],'m')}else console.log('   nenhuma casa perto: espera o prazo');
console.log('7',await espera(/^T:.*(ordens|orders)/,45000));console.log('7b',await espera(/^T:.*(mapa|map)/,30000));await p.waitForTimeout(400);console.log('   piscando:',await p.evaluate(()=>[...document.querySelectorAll('#kmini,#kvel button')].filter(e=>getComputedStyle(e).animationName==='ktut').map(e=>e.id||e.getAttribute('aria-label')).join(', ')));console.log('8',await espera(/^T:.*(carroça|wagon)/,20000));console.log('9',await espera(/^T:.*(É isso|That)/,20000));
await p.waitForFunction(()=>__ev('!kTutOn'),null,{timeout:30000}).catch(()=>{});console.log('fim do tutorial: ligado',await ev('kTutOn'),'· opção guardada',await ev('CFG.tut'),'· nada piscando',await p.evaluate(()=>!document.body.dataset.tut));
// outra campanha: o tutorial não volta
await ev('kStart();1');await p.waitForTimeout(1500);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000});console.log('campanha nova: tutorial na fila',await ev('kDlgQ.filter(q=>q.tut).length'));
// ligado de novo: Pular encerra; e uma fala de verdade (infectados à vista) interrompe
await ev('CFG.tut=1;kStart();1');await p.waitForTimeout(1500);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000});await espera(/./,20000);await p.click('#kd-pula');await espera(/^T:/);
await p.click('#kd-pula');await p.waitForTimeout(500);console.log('Pular: tutorial',await ev('kTutOn'),'· falas do tutorial',await ev('kDlgQ.filter(q=>q.tut).length+(kDlgC&&kDlgC.tut?1:0)'),'· opção',await ev('CFG.tut'));
await ev('CFG.tut=1;kStart();1');await p.waitForTimeout(1500);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000});await espera(/./,20000);await p.click('#kd-pula');await espera(/^T:/);
await ev('kDiz(["Canibais à frente! Esperem que cheguem perto e atirem."]);1');await p.waitForTimeout(800);console.log('interrompido por outra fala: tutorial',await ev('kTutOn'),'· agora diz:',await linha());
console.log(errs.join('\n')||'sem erros');await b.close()})();
