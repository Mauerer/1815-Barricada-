const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:3,isMobile:true,hasTouch:true});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.evaluate(()=>{document.body.classList.add('kfull')});await p.waitForTimeout(1800);
await p.evaluate(()=>{window.kAvHold=1});await p.screenshot({path:'fig/v63_load.png',clip:{x:0,y:250,width:393,height:420}});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.evaluate(()=>{window.kAvHold=0});await p.waitForTimeout(6000);
await p.evaluate(()=>{window.kAvHold=1});await p.screenshot({path:'fig/v63_hud.png',clip:{x:0,y:0,width:393,height:330}});await b.close()})();
