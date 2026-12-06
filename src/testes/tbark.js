// v73: os comentários dos soldados. Com a fila de falas vazia: a luta começa e alguém comenta, com balão em cima dele e a voz
// do arquivo certo (a língua é a de quem fala, a voz é a do homem: i%n+1); um francês fala francês e um prussiano alemão; com uma fala da história aberta, ninguém comenta; a marcha calma comenta sozinha.
// node rel/tbark.js [en]
const {chromium}=require('playwright');
(async()=>{const EN=process.argv.includes('en');const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});
if(EN)await ctx.addInitScript(()=>{try{localStorage.setItem('barricada-cfg2',JSON.stringify({lang:1}))}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutOn=false;1');await p.waitForTimeout(800);
// finge que as vozes existem (3 por língua) e guarda o arquivo pedido
await ev('Object.values(K_BARK).forEach(L=>L.forEach(q=>{q[2]=q[2]||4;q[3]=q[3]||(/_(MAR_2|MAR_4)$/.test(q[0])?0:2);q[3]=/MAR_2|MAR_4/.test(q[0])?0:q[3];q[4]=/MAR_2|MAR_4/.test(q[0])?0:(q[4]||3)}));window.__pedidos=[];const v0=SND.voz;SND.voz=function(pth,g){__pedidos.push(pth);return {ended:true,stop:function(){}}};CFG.voz=1;1');
console.log('ocasiões:',await ev('Object.keys(K_BARK).map(k=>k+":"+K_BARK[k].length).join(" ")'));
const r1=JSON.parse(await ev('JSON.stringify((function(){kBk.t=0;kBk.c={};const ok=kBark(kS,"ve");const el=document.getElementById("kbark");return {ok:ok,quem:kBk.i,balao:el&&!el.hidden?el.textContent:null,pedido:__pedidos.slice(-1)[0]||null,esperado:kBk.i>=0?"en/…_"+(kBk.i%4+1)+".mp3":null}})())'));
console.log('luta começa:',JSON.stringify(r1));
await p.waitForTimeout(600);const bb=await p.evaluate(()=>{const e=document.getElementById('kbark');if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),getComputedStyle(e).visibility]});console.log('balão na tela:',JSON.stringify(bb));
await p.screenshot({path:'fig/bark72.png'});
// franceses e prussianos: todos viram franceses por um instante, depois prussianos (a ocasião da marcha tem falas que não existem em francês)
for(const [nac,nome] of [[1,'francês'],[2,'prussiano']]){const r=JSON.parse(await ev('JSON.stringify((function(){const sv=Array.from(kS.snac);for(let i=0;i<kS.nS;i++)if(i!==kS.cap)kS.snac[i]='+nac+';const o=[];for(let k=0;k<6;k++){kBk.t=0;kBk.c={};kDlgQ.length=0;__pedidos.length=0;if(kBark(kS,"mar"))o.push(__pedidos[0]);if(kBk.el)kBk.el.hidden=true}for(let i=0;i<kS.nS;i++)kS.snac[i]=sv[i];return o})())'));
  console.log(nome+':',r.join(' '))}
console.log('logo depois, outro? (espera de 9 s):',await ev('kBark(kS,"mar")'));
console.log('com uma fala aberta:',await ev('(function(){kBk.t=0;kBk.c={};kDiz(["Canibais à frente! Esperem que cheguem perto e atirem."]);return kBark(kS,"mar")})()'));
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await p.waitForTimeout(500);
// a marcha calma: espera o relógio do jogo andar
await ev('kBk.t=0;kBk.c={};kBk.mar=1;kBk.luta=false;kFight=false;__pedidos.length=0;1');
let m=null;for(let k=0;k<30&&!m;k++){await p.waitForTimeout(1000);m=await ev('__pedidos.length?__pedidos[0]:null')}
console.log('marcha calma comentou:',m,'· balão:',await p.evaluate(()=>{const e=document.getElementById('kbark');return e&&!e.hidden?e.textContent:null}));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
