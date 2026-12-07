// v84: o HUD com um pioneiro escolhido (tela cheia), em Hougoumont
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
console.log(await ev(`(function(){const S=kS;let n=0,pi=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===3&&S.ss[i]<CampSim.ST.S_DOWN){n++;if(pi<0)pi=i}S.man=pi;kTx=S.sx[pi];kTz=S.sz[pi];kHalfT=kHalf=8;kUi();kCard();return n+' pioneiros; escolhido '+pi+' | kman escondido '+kEl('kman').hidden+' | barra.more '+document.getElementById('bar-campanha').classList.contains('more')})()`));
await p.waitForTimeout(3500);await p.screenshot({path:'fig/v84_a1_pioneiro.png'});
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
