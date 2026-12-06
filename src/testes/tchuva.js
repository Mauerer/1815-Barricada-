// v70: a tempestade na página. Começa a marcha depois do ponto da chuva (antes de Braine-l'Alleud): confere a chuva cheia,
// a fala do capitão, os sons novos, um relâmpago, e o combate com falhas (clarão na caçoleta e a fala da primeira falha).
// Fotografa a mesma cena sem chuva, com chuva e no relâmpago. node rel/tchuva.js [en]
const {chromium}=require('playwright');
(async()=>{const EN=process.argv.includes('en');const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});
if(EN)await ctx.addInitScript(()=>{try{localStorage.setItem('barricada-cfg2',JSON.stringify({lang:1}))}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
const s0=await ev('kChuvaS()');console.log('a chuva começa em',Math.round(s0),'m da rota; Braine-l\'Alleud em',await ev('Math.round(kPtS[2])'));
await ev('kStart({s:kPtS[2]-260});1');await p.waitForTimeout(1500);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000});
await p.waitForTimeout(3000);
console.log('depois do começo: kChuva',await ev('kChuva.toFixed(2)'),'· na simulação',await ev('kS.chuva.toFixed(2)'),'· chance de falha',await ev('kS.pfalha'),'· fala da chuva dita',await ev('!!kSaid.chuva'),
  '· sons carregados',await ev('JSON.stringify(["amb_chuva","falha","trovao4","trovao5"].map(n=>SND.has(n)))'));
const falas=JSON.parse(await ev('JSON.stringify([kDlgC?(kDlgC.tt||kDlgC.t):null].concat(kDlgQ.map(q=>tr(q.t))))'));console.log('falas na fila:',falas.filter(Boolean).join(' | '));
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kAvQ.length=0;kObjQ.length=0;1');await p.waitForTimeout(800);
// a mesma cena sem chuva, com chuva e no relâmpago (o jogo em pausa para a cena não mudar entre as fotos)
await ev('kPause=true;kUi();1');await p.waitForTimeout(300);
await ev('window._c=[kChuva,kNuvem];kChuva=0;kNuvem=0;kRaio=0;1');await p.waitForTimeout(400);await p.screenshot({path:'fig/chuva_sem.png'});
await ev('kChuva=_c[0];kNuvem=_c[1];kChuvaT=7.3;1');await p.waitForTimeout(400);await p.screenshot({path:'fig/chuva_com.png'});
await ev('kRaio=.9;1');await p.waitForTimeout(150);await p.screenshot({path:'fig/chuva_raio.png'});await ev('kRaio=0;kPause=false;kUi();1');
// combate: um bando corre para a companhia; contar tiros e falhas
await ev('(function(){const S=kS,f=S.gf;CampSim.horde(S,S.ccx+Math.sin(f)*28,S.ccz+Math.cos(f)*28,70,6,K_ZT.length,false,0);for(let i=0;i<S.nZ;i++)if(S.zs[i]===0){S.zs[i]=2;S.ztg[i]=-1}S.fire=true;return 1})()');
const t0=Date.now();let falhou=false;while(Date.now()-t0<150000){await p.waitForTimeout(3000);const r=JSON.parse(await ev('JSON.stringify({t:kS.shots,f:kS.falhas,fn:kFalhaN,fala:!!kSaid.falha,z:kS.zAlive})'));if(r.fn>0&&!falhou){falhou=true;await p.screenshot({path:'fig/chuva_falha.png'})}if(r.f>=3&&r.fala)break}
console.log('combate na chuva:',await ev('JSON.stringify({tiros:kS.shots,falhas:kS.falhas,falhasNaTela:kFalhaN,falaDaFalha:!!kSaid.falha})'));
console.log(errs.join('\n')||'sem erros');await b.close()})();
