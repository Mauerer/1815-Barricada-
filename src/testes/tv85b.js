// v85: Hougoumont — o 95º com o rifle na mão, os feridos tratados pelo cirurgião, o corte das construções de perto
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' '))});p.on('console',m=>{if(m.type()==='error'&&!/GPU stall|ReadPixels/.test(m.text()))errs.push('CON '+m.text().slice(0,260))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;window.__c=window.__c||{};for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];window.__c[k]=(window.__c[k]||0)+1;if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}});S.events.length=0;kObraStep(dt,S);kTabStep(dt,S);kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()');
const fer=()=>ev('(function(){const S=kS,ST=CampSim.ST;let d=0,cir=-1;for(let i=0;i<S.nS;i++){if(S.ss[i]===ST.S_DOWN)d++;if(S.kind[i]===5&&S.ss[i]<ST.S_DOWN)cir=i}return JSON.stringify({caidos:d,down:S.down,homens:S.alive,cir:cir,cirEst:cir>=0?S.ss[cir]:-1,nS:S.nS})})()');
console.log('feridos no começo:',await fer());
await cam(64,2.4,3.6);await p.waitForTimeout(5000);await p.screenshot({path:'fig/v85_b1_rifle.png'});
await ev('kAzT=kAz=kAz+Math.PI;1');await p.waitForTimeout(3500);await p.screenshot({path:'fig/v85_b2_rifle_frente.png'});await ev('kAzT=kAz=kAz-Math.PI;1');
await bloco(30);console.log('depois de 30 s:',await fer());await bloco(60);console.log('depois de 90 s:',await fer());
await cam(2,43,7);await p.waitForTimeout(3500);await p.screenshot({path:'fig/v85_b3_celeiro.png'});
// o corte de perto: o portão norte, de longe (15) e de perto (8)
await cam(4.75,66,15);await p.waitForTimeout(2500);await p.screenshot({path:'fig/v85_b4_longe.png'});
await cam(4.75,66,8.5);await p.waitForTimeout(3500);console.log('corte:',await ev('JSON.stringify({on:kVisOn,k:kVisK,L:kVisL.value,n:kVisB.filter(function(b){return b.x>0}).length})'));await p.screenshot({path:'fig/v85_b5_perto.png'});
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
