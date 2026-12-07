// v82: Hougoumont sozinho, o roteiro novo. A conversa para o jogo e não há infectado; depois a preparação (o painel, as obras
// marcadas no chão, os pioneiros fazendo); depois as ondas (as barricadas estalam e cedem). Argumentos: curto (para na primeira onda)
const {chromium}=require('playwright');const fs=require('fs');
const ARG=process.argv.slice(2),CURTO=ARG.includes('curto'),SEMBAR=ARG.includes('sembar'),PF=SEMBAR?'fig/v84s_':'fig/v84_';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
const est=()=>ev('JSON.stringify({fase:kCap2.fase,t:Math.round(kCap2.t),pausa:kPause,dlgPausa:kDlgPause,fala:kDlgC?kDlgC.t.slice(0,46):null,quem:kDlgC&&kDlgC.who?kDlgC.who.n.slice(0,22):(kDlgC?"capitão":null),fila:kDlgQ.length,z:kS.zAlive,chuva:kChuva,nuvem:kNuvem,painel:!kEl("kprep").hidden,cam:[Math.round(kTx),Math.round(kTz)]})');
await p.waitForTimeout(2500);console.log('conversa 1:',await est());await p.screenshot({path:PF+'conversa1.png'});
for(let k=2;k<=5;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(2600);console.log('conversa '+k+':',await est());if(k===3||k===4)await p.screenshot({path:PF+'conversa'+k+'.png'})}
await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(1500);console.log('depois da conversa:',await est());
await ev('(function(){const q=kHg(kCap2.V,10,52);kTx=q[0];kTz=q[1];kHalfT=kHalf=30;return 1})()');await p.waitForTimeout(2500);await p.screenshot({path:PF+'prep_patio.png'});
await ev('(function(){const q=kHg(kCap2.V,45,34);kTx=q[0];kTz=q[1];kHalfT=kHalf=62;return 1})()');await p.waitForTimeout(3000);await p.screenshot({path:PF+'prep_geral.png'});
// as obras: Barricada armada, quatro toques (dois no portão norte, dois na brecha da sebe) e um parapeito atrás do portão
if(!SEMBAR){console.log('obras pedidas:',await ev(`(function(){const S=kS,P=function(u,v){return kHg(kCap2.V,u,v)};kFort='barricada';const a=kFort;[[3.4,69.6],[6.1,69.6],[59,68],[61,68]].forEach(function(q){const w=P(q[0],q[1]);kObraPede(S,w[0],w[1],undefined,0)});
  kFort='trincheira';const c=kFort;{const w=P(4.75,66.5);kObraPede(S,w[0],w[1],undefined,1)}kFort=null;
  return JSON.stringify({armado:[a,c,kFort],fila:kObras.map(function(o){return [o.t,Math.round((o.f-HG_RY)*57.3)]})})})()`))}
const bloco=T=>ev('(function(){const S=kS,dt=.05,t0=performance.now();let n=0;window.__c=window.__c||{cede:0,estala:0,obra:0};for(let q=0;q<'+T+'/dt;q++){S.step(dt);n++;kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2]);window.__c.obra++}else if(k===47){kBarCede(S,e[1],e[2],e[4]);window.__c.cede++}else if(k===48)window.__c.estala++;else if(k===51)window.__c.escala=(window.__c.escala||0)+1;else if(k===52)window.__c.estaca=(window.__c.estaca||0)+1;else if(k===54)window.__c.jan=(window.__c.jan||0)+1;else if(k===55)window.__c.caiu=(window.__c.caiu||0)+1;else if(k===56)window.__c.pulo=(window.__c.pulo||0)+1;else if(k===57)window.__c["ia"+e[4]]=(window.__c["ia"+e[4]]||0)+1});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return Math.round((performance.now()-t0)/n*100)/100})()');
const rel=()=>ev(`JSON.stringify((function(){const S=kS,ST=CampSim.ST,C=kCap2;let viv=0,dentro=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;viv++;const dx=S.zx[i]-C.V[0],dz=S.zz[i]-C.V[1],u=dx*HG_C-dz*HG_S,v=-dx*HG_S-dz*HG_C;if(u>-1&&u<110&&v>-1&&v<68)dentro++}
  const nac=[0,0,0,0];for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DYING){const s=S.sec8[i];nac[s===8?1:s===9?2:s===10?3:0]++}
  return {t:Math.round(S.time),fase:C.fase,prep:Math.round(C.t),onda:C.onda,z:viv,dentro:dentro,cia:nac.join('/'),obras:S.works.length,bar:S.works.filter(function(w){return w[3]===0}).map(function(w){return Math.round(w[4])}).join(','),fila:kObras.length,c:window.__c,gar:S.garrisonN(0),canhao:S.guns.map(function(g){return g.tiros+'/'+g.mortos}).join(' '),cart:S.ammo,fim:C.fim,won:S.won,over:S.over}})())`);
for(let k=0;k<6;k++){const ms=await bloco(15);console.log('  prep',await rel(),'ms/passo',ms)}
await ev('(function(){const q=kHg(kCap2.V,4.75,62);kTx=q[0];kTz=q[1];kHalfT=kHalf=17;return 1})()');await p.waitForTimeout(4000);await p.screenshot({path:PF+'obras_portao.png'});
await ev('(function(){const q=kHg(kCap2.V,60,60);kTx=q[0];kTz=q[1];kHalfT=kHalf=20;return 1})()');await p.waitForTimeout(4000);await p.screenshot({path:PF+'obras_brecha.png'});
console.log('painel na preparação:',await ev('JSON.stringify({t:kEl("kprep-t").textContent,go:!kEl("kprep-go").hidden,lugar:kEl("kh-place")?kEl("kh-place").textContent:""})'));
await ev('kEl("kprep-go").click();1');let r;
for(let k=0;k<(CURTO?8:90);k++){const ms=await bloco(10);if(!ARG.includes('semcarro'))await ev('(function(){const S=kS;if(S.ammo<120&&kWag){for(let i=0;i<kWag.length;i++){const w=kWag[i];if(w.alive&&w.ammo>0){kWagTap([w.bx,w.bz2],-1);break}}}return 1})()');r=JSON.parse(await rel());r.ms=ms;if(k%2===0||r.over)console.log('  ',JSON.stringify(r));if(r.over)break;
  if(r.onda===1&&r.z>20&&!globalThis.__f1&&r.t>100){globalThis.__f1=1;await ev('(function(){const q=kHg(kCap2.V,50,10);kTx=q[0];kTz=q[1];kHalfT=kHalf=60;return 1})()');await p.waitForTimeout(5000);await p.screenshot({path:PF+'onda1.png'})}
  if(r.c.cede>0&&!globalThis.__f2){globalThis.__f2=1;await ev('(function(){const q=kHg(kCap2.V,4.75,62);kTx=q[0];kTz=q[1];kHalfT=kHalf=22;return 1})()');await p.waitForTimeout(5000);await p.screenshot({path:PF+'cedeu.png'})}}
console.log('fim:',JSON.stringify(r));console.log('painel na batalha:',await ev('JSON.stringify({vis:!kEl("kprep").hidden,t:kEl("kprep-t").hidden,go:kEl("kprep-go").hidden,lugar:kEl("kh-place")?kEl("kh-place").textContent:""})'));
console.log(errs.slice(0,8).join('\n')||'sem erros');console.log('pose:',await ev('JSON.stringify(kPoseErr.slice(0,5))'));await b.close()})();
