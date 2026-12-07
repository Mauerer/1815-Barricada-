// v89: a hora em Hougoumont (prints do jogo, com a névoa e o painel): o entardecer na preparação, a noite com as ondas, a aurora
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|GLSL/i.test(m.text()))errs.push('CON '+m.text().slice(0,300))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(6000);
const az0=+await ev('kAz');
const cam=(u,v,h,da)=>ev('(function(){const q=kHgM(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';kAz=kAzT='+(az0+(da||0))+';return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){if(e[0]===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}});S.events.length=0;kObraStep(dt,S);kTabStep(dt,S);kDlgQ.length=0;if(S.over)break}return 1})()');
console.log('hora na preparação:',await ev('JSON.stringify({h:+kHora.toFixed(2),alvo:kHoraT,v:kHoraV.map(function(x){return +x.toFixed(2)})})'));
await cam(14,30,24,Math.PI/2);await p.waitForTimeout(3500);await p.screenshot({path:'fig/v89_i1_entardecer.png'});
// a noite: a primeira e a segunda onda saem; a página corre de verdade para se verem os tiros
await ev('(function(){kCap2.t=0;return 1})()');await bloco(2);await ev('(function(){kCap2.t=0;return 1})()');await bloco(2);await ev('(function(){kHora=2;return 1})()');await bloco(95);
console.log('hora nas ondas:',await ev('JSON.stringify({onda:kCap2.onda,h:+kHora.toFixed(2),alvo:kHoraT,v:kHoraV.map(function(x){return +x.toFixed(2)}),inf:kS.zAlive,t:Math.round(kS.time)})'));
await cam(14,34,22,Math.PI/2);await p.waitForTimeout(4000);await p.screenshot({path:'fig/v89_i2_noite.png'});
const q=await ev('(function(){const S=kS,ST=CampSim.ST;let b=-1,bd=1e9;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;for(let j=0;j<S.nS;j+=3){if(S.ss[j]>=ST.S_DOWN)continue;const d=Math.hypot(S.zx[i]-S.sx[j],S.zz[i]-S.sz[j]);if(d<bd){bd=d;b=j}}}if(b<0)return "sem infectados";kPan=null;kTx=S.sx[b];kTz=S.sz[b];kHalfT=kHalf=15;return "infectado mais perto a "+bd.toFixed(0)+" m"})()');console.log(q);
await p.waitForTimeout(5000);await p.screenshot({path:'fig/v89_i3_tiros.png'});
// a aurora
await ev('(function(){kHoraAlvo=function(){kHoraT=3};kHora=3;return 1})()');await cam(40,20,30,Math.PI/2);await p.waitForTimeout(3500);await p.screenshot({path:'fig/v89_i4_aurora.png'});
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
