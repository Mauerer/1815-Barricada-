// v84: Hougoumont — a ficha do pioneiro (obras e tábuas), posicionar segurando e arrastando, os dois andares, pular a cerca
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' '))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;window.__c=window.__c||{};for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];window.__c[k]=(window.__c[k]||0)+1;if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===53||k===54)kJanT=.05});S.events.length=0;kObraStep(dt,S);kTabStep(dt,S);kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()');
console.log('painel no começo:',await ev('JSON.stringify({vis:!kEl("kprep").hidden,b:kEl("kprep-b").hidden,p:kEl("kprep-p").hidden,e:kEl("kprep-e").hidden,go:kEl("kprep-go").hidden,t:kEl("kprep-t").textContent,tabu:!!document.getElementById("k-tabu")})'));
// 1) a ficha do pioneiro
console.log(await ev(`(function(){const S=kS;let pi=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===3&&S.ss[i]<CampSim.ST.S_DOWN){pi=i;break}S.man=pi;kTx=S.sx[pi];kTz=S.sz[pi];kHalfT=kHalf=8;kUi();kCard();return 'pioneiro '+pi+' | ia: '+kEl('kc-ia').textContent})()`));
await p.waitForTimeout(2500);await p.screenshot({path:'fig/v84_b1_ficha.png'});
// 2) Barricada na ficha: a ficha fecha, aparece a ficha da obra; segurar e arrastar no portão norte
await p.click('#k-barr');console.log('armada:',await ev('JSON.stringify({fort:kFort,man:kS.man,chip:!kEl("kprep-b").hidden,card:!document.getElementById("kcard").hidden})'));
await cam(4.75,66,9);await p.waitForTimeout(1500);
const pt=await ev('(function(){const q=kHg(kCap2.V,4.75,69.6),v=new THREE.Vector3(q[0],kHgt(q[0],q[1]),q[1]).project(camK),r=stage.getBoundingClientRect();return JSON.stringify([r.left+(v.x*.5+.5)*r.width,r.top+(.5-v.y*.5)*r.height])})()');const P=JSON.parse(pt);
await p.evaluate(([x,y])=>{const el=document.getElementById('stage'),c=el.querySelector('canvas')||el;window.__f=(t,X,Y)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:9,pointerType:'touch',clientX:X,clientY:Y,isPrimary:true}));window.__f('pointerdown',x,y)},P);
await p.waitForTimeout(420);await p.evaluate(([x,y])=>{for(let k=1;k<=5;k++)window.__f('pointermove',x-k*9,y-k*14)},P);await p.waitForTimeout(300);await p.screenshot({path:'fig/v84_b2_arrastar.png'});
await p.evaluate(([x,y])=>window.__f('pointerup',x-45,y-70),P);await p.waitForTimeout(300);
console.log('obra marcada:',await ev('JSON.stringify(kObras.map(function(o){return {t:o.t,f:Math.round((o.f-HG_RY)*57.3),u:0}}))'),'| fort ainda',await ev('kFort'));
await p.click('#kprep-b');console.log('encerrada:',await ev('JSON.stringify({fort:kFort,vis:!kEl("kprep-b").hidden})'));
await bloco(40);console.log('obras feitas:',await ev('JSON.stringify(kS.works.map(function(w){return w[3]}))'));
// 3) tábuas pelo pioneiro na casa do fazendeiro
console.log('tábuas pedidas:',await ev(`(function(){const S=kS,q=kHg(kCap2.V,25.6,63.6),hi=S.houseAt(q[0],q[1]);kTabMan=-1;window.__hi=hi;window.__f0=S.food;kTabPede(S,hi);return JSON.stringify({hi:hi,job:kTabJ?kTabJ.man:null,toast:phaseEl.textContent})})()`));
await bloco(40);console.log('tábuas:',await ev('JSON.stringify({tab:kS.H[window.__hi].jw.map(function(w){return w.tab}),supr:[window.__f0,kS.food],job:!!kTabJ,toast:phaseEl.textContent})'));
// 4) os dois andares da casa do jardineiro
await bloco(5);console.log('casa:',await ev(`(function(){const S=kS,q=kHg(kCap2.V,13,3.15),hi=S.houseAt(q[0],q[1]);let c=0,bx=0;for(let i=0;i<S.nS;i++)if(S.sin[i]===hi+1){if(S.sup[i]>.5)c++;else bx++}return 'em cima '+c+', em baixo '+bx})()`));
await cam(13,3.15,6.5);await p.waitForTimeout(5000);await p.screenshot({path:'fig/v84_b3_andares.png'});
// 5) pular: oito homens mandados para o outro lado da cerca do jardim (v 62,5)
console.log(await ev(`(function(){const S=kS,ST=CampSim.ST,q=kHg(kCap2.V,56,58.5);kGrpLimpa();let n=0;for(let i=0;i<S.nS&&n<8;i++)if(S.sec[i]===1&&S.kind[i]===0&&S.ss[i]<ST.S_DOWN){kGrp.push(i);kGrpS[i]=1;n++}kGrpOrdem(S,q[0],q[1],HG_SUL+Math.PI);return n+' mandados para junto da cerca'})()`));
await bloco(30);await ev(`(function(){const S=kS,q=kHg(kCap2.V,56,66);kGrpOrdem(S,q[0],q[1],HG_SUL+Math.PI);window.__c[56]=0;return 1})()`);
await cam(56,62.5,6);await ev('kPause=true;1');let foto=false;for(let k=0;k<12;k++){await ev('kPause=false;1');await bloco(.6);const r=await ev('JSON.stringify({pulos:window.__c[56]||0,noAr:kGrp.filter(function(i){return kS.sjy[i]>.2}).length})');if(!foto&&JSON.parse(r).noAr>=2){foto=true;await p.waitForTimeout(900);await ev('kPause=true;1');await p.waitForTimeout(1800);await p.evaluate(()=>{const e=document.getElementById('kpausa');if(e)e.style.visibility='hidden'});await p.screenshot({path:'fig/v84_b4_pulo.png'});console.log('  foto do pulo:',r)}}
console.log('pulos da cerca:',await ev('window.__c[56]||0'),'| chegaram:',await ev(`(function(){const S=kS,q=kHg(kCap2.V,56,66);return kGrp.filter(function(i){return Math.hypot(S.sx[i]-q[0],S.sz[i]-q[1])<3}).length+'/'+kGrp.length})()`));
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
