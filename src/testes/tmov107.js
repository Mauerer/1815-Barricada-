// v107 (navegador, Hougoumont sozinho): OS PELOTÕES PASSAM PELAS PORTAS E PORTÕES? Manda um pelotão pequeno (SEC, o dos franceses) e
// um grande (o I) por um circuito: pátio de cima -> jardim pequeno (pela porta do jardim em arco e pela porta do jardim pequeno) ->
// jardim (canteiros) -> pátio de baixo (pelo portão do jardim) -> pátio de cima (pela arcada). Em cada perna, quantos chegaram
// (a até 2,5 m da vaga) em 40, 70 e 100 s. Uso: node rel/tmov107.js [foto]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);S.events.length=0;kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(5);await ev('kCap2.t=99999;1');
console.log('pelotões:',JSON.stringify(await evj('(function(){const S=kS,R=[];for(let k=0;k<S.nSec;k++){let n=0;for(let i=0;i<S.nS;i++)if(S.sec[i]===k&&S.ss[i]<CampSim.ST.S_DOWN)n++;R.push(n)}return R})()')));
const LEG=[['pátio de cima',10,11],['jardim pequeno',20,-6],['jardim (canteiros)',52,10],['pátio de baixo',14,50],['pátio de cima',10,11]];
for(const sec of (process.env.SECS||'3,0').split(',').map(Number)){console.log('--- pelotão',sec);
  for(const L of LEG){await ev(`(function(){const S=kS,q=kHg(kCap2.V,${L[1]},${L[2]});S.sel=${sec};S.man=-1;S.order(q[0],q[1]);S.setSecForm(${sec},'coluna');S.sel=-1;return 1})()`);const R=[];
    for(const t of [40,70,100]){await bloco(t===40?40:30);R.push(await evj(`(function(){const S=kS;let n=0,ok=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==${sec}||S.ss[i]>=CampSim.ST.S_DOWN||S.shs[i]>=0)continue;n++;if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<2.5)ok++}return ok+'/'+n})()`))}
    console.log(' ->',L[0],'aos 40/70/100 s:',R.join('  '))}}
if(process.argv[2]){await ev(`(function(){const q=kHg(kCap2.V,30,-1);kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=9;return 1})()`);await p.waitForTimeout(2500);await ev('phaseEl.hidden=true;kToastT=0;1');await p.screenshot({path:process.argv[2],type:'jpeg',quality:90})}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
