// v83: os interiores — a casa do jardineiro e o castelo (dois andares) com o corte das paredes; tábuas e janela quebrada
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error'||/WebGL|shader|THREE/i.test(m.text()))errs.push('CON '+m.text().slice(0,300))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47)kBarCede(S,e[1],e[2],e[4]);else if(k===53||k===54)kJanT=.05});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()');
await ev('kEl("kprep").hidden=true;1');
await bloco(25);await cam(13,3.15,6.5);await p.waitForTimeout(5000);await p.screenshot({path:'fig/v83_b1_casa.png'});
console.log('tábuas',await ev('(function(){const q=kHg(kCap2.V,13,3.15),hi=kS.houseAt(q[0],q[1]),n=kS.tabuas(hi);kS.H[hi].jw[1].open=1;kS.H[hi].jw[1].tab=0;kJanSync();return n})()'));
await ev('kAzT=kAz=kAz+Math.PI;1');await p.waitForTimeout(4000);await p.screenshot({path:'fig/v83_b2_casa_tras.png'});
await ev('kAzT=kAz=kAz+Math.PI;1');
// o castelo: o pelotão 2 ocupa-o (os de cima primeiro)
console.log('castelo',await ev('(function(){const q=kHg(kCap2.V,3.6,22.6),hi=kS.houseAt(q[0],q[1]);if(hi<0)return "sem casa";const h=kS.H[hi];kS.sel=kS.nSec>2?2:0;const n=kS.garrison(hi);kS.sel=-1;return JSON.stringify({hi:hi,n:n,posts:h.posts.length,altos:h.posts.filter(function(p){return p.alto}).length,andar:h.andar,jw:h.jw.length})})()'));
await bloco(40);await cam(3.6,22.6,9);await p.waitForTimeout(5000);await p.screenshot({path:'fig/v83_b3_castelo.png'});
console.log('em cima',await ev('(function(){let c=0,d=0;for(let i=0;i<kS.nS;i++)if(kS.sin[i]){d++;if(kS.sup[i]>.5)c++}return d+" dentro, "+c+" em cima"})()'));
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
