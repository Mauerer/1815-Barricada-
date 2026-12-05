// v63: tela de carregamento, título do capítulo, fala do capitão (parada), objetivo e avisos de lugar
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const mode=process.argv[2]||'retrato';const [VW,VH]=mode==='retrato'?[393,852]:[852,393];
const ctx=await b.newContext({viewport:{width:VW,height:VH},hasTouch:true,isMobile:true,deviceScaleFactor:3});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text())});
const shot=async function(o){await p.evaluate(()=>{window.kAvHold=1});await p.screenshot(o);await p.evaluate(()=>{window.kAvHold=0})};
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(400);
await p.evaluate(()=>{document.body.classList.add('kfull')});
await p.waitForTimeout(1600);await shot({path:'fig/in_'+mode+'_1load.png'});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.waitForTimeout(1200);await shot({path:'fig/in_'+mode+'_2fade.png'});
await p.waitForTimeout(2600);await shot({path:'fig/in_'+mode+'_3fala.png'});
console.log('pausado',await p.evaluate(()=>__ev('kPause')),'fala',await p.evaluate(()=>__ev('kDlgC&&kDlgC.t.slice(0,30)')),'fila',await p.evaluate(()=>__ev('kDlgQ.length')));
await p.tap('#kdlg');await p.waitForTimeout(300);await p.tap('#kdlg');await p.waitForTimeout(2500);await shot({path:'fig/in_'+mode+'_4fala2.png'});
await p.tap('#kd-pula');await p.waitForTimeout(800);
console.log('depois de pular: pausado',await p.evaluate(()=>__ev('kPause')),'fala',await p.evaluate(()=>__ev('kDlgC?1:0')),'obj fila',await p.evaluate(()=>__ev('kObjQ.length+" t="+kObjT.toFixed(1)')));
await p.waitForTimeout(700);await shot({path:'fig/in_'+mode+'_5obj.png'});
// um lugar com igreja e uma fala do caminho
await p.waitForTimeout(4500);
await p.evaluate(()=>__ev("kAviso('','Saint-Étienne','igreja · Braine-l’Alleud','lugar');kFala('vir');1"));await p.waitForTimeout(1600);await shot({path:'fig/in_'+mode+'_6lugar.png'});
await p.waitForTimeout(5000);
await p.evaluate(()=>__ev("kAviso('CAPÍTULO III','Braine-l’Alleud','Ninguém Fica para Trás','cap');kSaid.c2=0;kFala('c2');kObjetivo('Marchar até Merbe-Braine');1"));await p.waitForTimeout(2200);await shot({path:'fig/in_'+mode+'_7cap.png'});
await p.waitForTimeout(3600);await shot({path:'fig/in_'+mode+'_8obj.png'});
console.log(mode,'erros:',errs.slice(0,5).join(' | ')||'nenhum','| avisos de pose',await p.evaluate(()=>__ev('kPoseErr.slice(0,3).join(";")')));
await ctx.close();await b.close()})();
