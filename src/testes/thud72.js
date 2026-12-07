// v72: o HUD de comando novo, com toques de verdade: entra em tela cheia pelo botão, toca no minimapa (a câmera vai lá), muda
// a velocidade (e mede o tempo do jogo contra o do relógio), escolhe um pelotão pelo cartão, abre e fecha o Mais, troca a
// divisão em pelotões e fotografa com uma fala aberta. node rel/thud72.js [pe]
const {chromium}=require('playwright');
(async()=>{const PE=process.argv.includes('pe'),W=PE?412:915,H=PE?915:412;const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await ready();
await p.click('#k-full');await p.waitForTimeout(800);console.log('tela cheia:',await p.evaluate(()=>document.body.classList.contains('kfull')),'· botões embaixo do mapa:',await p.evaluate(()=>[...document.querySelectorAll('#kfs button')].filter(b=>!b.hidden).map(b=>b.getAttribute('aria-label')).join(', ')));
await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await p.waitForTimeout(1500);
// o minimapa: visível, e um toque perto da borda de cima leva a câmera para a frente
const mm=await p.evaluate(()=>{const r=document.getElementById('kmini').getBoundingClientRect();return [r.left,r.top,r.width,r.height,!document.getElementById('kmini').hidden]});console.log('minimapa:',mm.map(v=>typeof v==='number'?Math.round(v):v).join(' '));
const c0=JSON.parse(await ev('JSON.stringify([kTx,kTz,kAz])'));await p.mouse.click(mm[0]+mm[2]*.5,mm[1]+mm[3]*.15);await p.waitForTimeout(400);const c1=JSON.parse(await ev('JSON.stringify([kTx,kTz])'));
console.log('toque no minimapa (v77: abre o percurso):',await ev('!document.getElementById("krota").hidden'),'· pausado',await ev('kPause'),'· ordens dadas:',await ev('kS.events.filter(e=>e[0]===99).length'));await p.click('#kr-x');await p.waitForTimeout(300);console.log('    fechou:',await ev('document.getElementById("krota").hidden'),'· pausado',await ev('kPause'));
await ev('kTx=kS.ax;kTz=kS.az;1');
// a velocidade: tempo do jogo em 3 s de relógio, em 1× e em 2×
const mede=async()=>{const t0=+await ev('kS.time'),r0=Date.now();await p.waitForTimeout(3000);return (+await ev('kS.time')-t0)/((Date.now()-r0)/1000)};
const v1=await mede();await p.click('#kvel button[data-v="2"]');await p.waitForTimeout(200);const v2=await mede();await p.click('#kvel button[data-v="0.5"]');await p.waitForTimeout(200);const v05=await mede();await p.click('#kvel button[data-v="1"]');
console.log('tempo do jogo por segundo de relógio: 1× '+v1.toFixed(2)+' · 2× '+v2.toFixed(2)+' · 0,5× '+v05.toFixed(2)+' (o quadro do navegador de teste é lento; o que conta é a razão: '+(v2/v1).toFixed(2)+' e '+(v05/v1).toFixed(2)+')');
// o cartão do 2º pelotão escolhe o pelotão; o da bandeira volta à companhia
await p.click('#kros button.pel[data-s="1"]');await p.waitForTimeout(300);console.log('cartão II: escolhido',await ev('kS.sel'),'· marcado',await p.evaluate(()=>document.querySelector('#kros button.pel[data-s="1"]').getAttribute('aria-pressed')));
await p.click('#kros button.cia');await p.waitForTimeout(300);console.log('cartão da bandeira: escolhido',await ev('kS.sel'));
// três pelotões: três cartões
await p.click('#kpel button[data-p="3"]');await p.waitForTimeout(600);console.log('três pelotões: cartões',await p.evaluate(()=>[...document.querySelectorAll('#kros button')].map(b=>(b.querySelector('span')||{}).textContent+'='+(b.querySelector('.ct')||{}).textContent).join(' ')));
await p.click('#kpel button[data-p="2"]');await p.waitForTimeout(400);
// Mais abre o painel completo e fecha
await p.click('#k-menu');await p.waitForTimeout(400);const mais=await p.evaluate(()=>document.getElementById('bar-campanha').classList.contains('more'));await p.screenshot({path:'fig/hud72_mais'+(PE?'_pe':'')+'.png'});await p.click('#k-menu');await p.waitForTimeout(300);
console.log('Mais: abriu',mais,'· fechou',await p.evaluate(()=>!document.getElementById('bar-campanha').classList.contains('more')));
// uma fala aberta, com um homem escolhido (o cartão dele)
await ev('kDiz(["Canibais à frente! Esperem que cheguem perto e atirem."]);1');await p.waitForTimeout(1500);await ev('kS.man=5;kUi();1');await p.waitForTimeout(800);
await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/hud72_fala'+(PE?'_pe':'')+'.png'});await ev('window.kAvHold=0;1');
// nada do HUD por cima de outro pedaço do HUD (retângulos)
const R=await p.evaluate(()=>{const ids=['khud','kmini','kfs','kros','kpel','kform','kfil','kvel','kord','kdlg','kcard'],o={};ids.forEach(id=>{const e=document.getElementById(id);if(!e||e.hidden||getComputedStyle(e).display==='none')return;const r=e.getBoundingClientRect();if(r.width&&r.height)o[id]=[r.left,r.top,r.right,r.bottom]});return o});
const ov=[];const K=Object.keys(R);for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=R[K[i]],c=R[K[j]];const x=Math.min(a[2],c[2])-Math.max(a[0],c[0]),y=Math.min(a[3],c[3])-Math.max(a[1],c[1]);if(x>2&&y>2&&!(['kform','kfil','kvel','kord'].includes(K[i])&&['kform','kfil','kvel','kord'].includes(K[j])))ov.push(K[i]+'×'+K[j]+' '+Math.round(x)+'x'+Math.round(y))}
console.log('sobreposições:',ov.join(', ')||'nenhuma','· fora da tela:',K.filter(k=>R[k][0]<-1||R[k][1]<-1||R[k][2]>W+1||R[k][3]>H+1).join(', ')||'nada');
console.log(errs.join('\n')||'sem erros');await b.close()})();
