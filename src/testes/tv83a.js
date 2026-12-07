// v83: Hougoumont — o rifle Baker de perto, a casa do jardineiro por dentro, as tábuas nas janelas, a seleção por quadro e as estacas
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47)kBarCede(S,e[1],e[2],e[4]);else if(k===53||k===54)kJanT=.05});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()');
console.log('fase',await ev('kCap2.fase'),'supr',await ev('kS.food'));
// 1) o 95º de perto
await cam(64,2.4,4.2);await p.waitForTimeout(5000);await p.screenshot({path:'fig/v83_a1_baker.png'});
// 2) a casa do jardineiro: a guarnição entra; foto por dentro
await bloco(25);console.log('guarnição',await ev('(function(){const q=kHg(kCap2.V,13,3.15),hi=kS.houseAt(q[0],q[1]);return JSON.stringify({hi:hi,n:kS.garrisonN(hi),jw:kS.H[hi].jw.length,posts:kS.H[hi].posts.length,andar:kS.H[hi].andar})})()'));
await cam(13,3.15,6.5);await p.waitForTimeout(5000);await p.screenshot({path:'fig/v83_a2_casa.png'});
// 3) tábuas
console.log('tábuas',await ev('(function(){const q=kHg(kCap2.V,13,3.15),hi=kS.houseAt(q[0],q[1]),f0=kS.food,n=kS.tabuas(hi);kJanSync();return JSON.stringify({n:n,f0:f0,f1:kS.food,hp:kS.H[hi].jw.map(function(w){return w.hp})})})()'));
await p.waitForTimeout(3000);await p.screenshot({path:'fig/v83_a3_tabuas.png'});
// 4) seleção por quadro no pelotão 0
await cam(10.5,53,9);await p.waitForTimeout(2500);await p.screenshot({path:'fig/v83_a4_antes.png'});
await p.click('#k-esc');const st=await p.$eval('#stage',e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]});console.log('stage',st.join(','),'selM',await ev('kSelM'));
const X0=st[0]+st[2]*.36,Y0=st[1]+st[3]*.3,X1=st[0]+st[2]*.52,Y1=st[1]+st[3]*.7;
await p.evaluate(([x0,y0,x1,y1])=>{const el=document.getElementById('stage'),c=el.querySelector('canvas')||el,f=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,pointerType:'touch',clientX:x,clientY:y,isPrimary:true}));f('pointerdown',x0,y0);for(let k=1;k<=6;k++)f('pointermove',x0+(x1-x0)*k/6,y0+(y1-y0)*k/6);window.__fim=()=>f('pointerup',x1,y1)},[X0,Y0,X1,Y1]);
await p.waitForTimeout(600);await p.screenshot({path:'fig/v83_a5_quadro.png'});await p.evaluate(()=>window.__fim());await p.waitForTimeout(600);
console.log('grupo',await ev('JSON.stringify({n:kGrp.length,selM:kSelM,card:!kEl("kgrp").hidden,txt:kEl("kgrp-t").textContent})'));await p.waitForTimeout(1500);await p.screenshot({path:'fig/v83_a6_grupo.png'});
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
