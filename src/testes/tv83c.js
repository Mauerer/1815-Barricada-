// v83 (campanha): o objetivo secundário da munição guardada e o sino
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(2000);
console.log('acontecimentos planejados:',await ev('kEvs.map(function(e){return e.t+"@"+Math.round(e.s)}).join(" ")'),'| sinos na janela',await ev('JSON.stringify((kMap.sinos||[]).map(function(b){return [Math.round(b[0]),Math.round(b[1]),b[2],b[4],b[5]]}))'));
// 1) o objetivo: força o acontecimento já
console.log('paiol:',await ev(`(function(){const S=kS;kEvs=[{s:kProg,t:'paiol',on:false}];for(let k=0;k<8&&!kEvs[0].on;k++){kEvStep(S);if(!kEvs[0].on)kEvs[0].s=kProg}const e=kEvs[0];if(!e.on||e.h===undefined)return 'não montou '+JSON.stringify({on:e.on,adia:e.adia,fim:e.fim});const h=S.H[e.h];
  return JSON.stringify({casa:e.h,dist:Math.round(Math.hypot(h.x-e.mx,h.z-e.mz)),loot:h.loot,bando:e.Z.length,ferido:[Math.round(S.px[e.fer]),Math.round(S.pz[e.fer])],st:S.ps[e.fer],pk:S.pk[e.fer]})})()`));
await ev('(function(){const e=kEvs[0];kPan=null;kTx=e.mx;kTz=e.mz;kHalfT=kHalf=7;return 1})()');await p.waitForTimeout(5000);await p.screenshot({path:'fig/v83_c1_ferido.png'});
console.log('fala:',await ev(`(function(){const S=kS,e=kEvs[0];kIntroDone=true;kAvOff=false;kDlgQ.length=0;kEvInfo(S,e.fer);return JSON.stringify({fase:e.fase,falas:kDlgQ.map(function(q){return q.t.slice(0,28)}),av:e.av})})()`));
await p.waitForTimeout(2500);await p.screenshot({path:'fig/v83_c2_fala.png'});
await ev('(function(){kDlgQ.length=0;while(kDlgC)kDlgNext(true);const e=kEvs[0];kPan=null;kTx=e.cx;kTz=e.cz;kHalfT=kHalf=14;for(let k=0;k<30;k++)kEvVer(kS);return 1})()');await p.waitForTimeout(4500);await p.screenshot({path:'fig/v83_c3_casa.png'});
console.log('revistada:',await ev(`(function(){const S=kS,e=kEvs[0],h=S.H[e.h];h.looted=1;kEvVer(S);return JSON.stringify({fim:e.fim,toast:phaseEl.textContent})})()`));
// 2) o sino: uma capela de mentira ao lado da companhia, 40 infectados a 60–120 m
console.log('sino:',await ev(`(function(){const S=kS,ST=CampSim.ST;kMap.sinos=[[S.ax+9,S.az,'t',0,2.5,4.4]];for(let k=0;k<40;k++){const a=k/40*6.283,r=60+Math.random()*60;S.addZombie(S.ax+Math.cos(a)*r,S.az+Math.sin(a)*r,0,ST.Z_IDLE,0,0)}S.sx[0]=S.ax+4;S.sz[0]=S.az;kSinoT=0;kSinoStep(.1,S);const vis=!kEl('ksino').hidden;kEl('ksino-b').click();const on=!!kSino;kSinoStep(.1,S);let w=0;for(let i=0;i<S.nZ;i++)if(S.zs[i]===ST.Z_WALK&&Math.hypot(S.zix[i]-(S.ax+9),S.ziz[i]-S.az)<9)w++;return JSON.stringify({botao:vis,tocando:on,indo:w,cd:Math.round(kSinoCd),toast:phaseEl.textContent})})()`));
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
