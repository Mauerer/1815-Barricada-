const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage();await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1200);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
console.log(await ev('(function(){const c={};let tot=0;for(let s=0;s<kCap;s++){if(!kPin[s])continue;tot++;const key=kKeyOf[s];if(key<0){c.x=(c.x||0)+1;continue}const d=key%K_ND,q=(key-d)/K_ND,fr=q%K_FMAX,set=(q-fr)/K_FMAX;c[set]=(c[set]||0)+1}return "presos "+tot+" de "+kCap+" | por tipo "+JSON.stringify(c)})()'));
await b.close()})();
