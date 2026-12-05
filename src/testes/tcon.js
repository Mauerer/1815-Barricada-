// avisos e erros do console (WebGL, shaders) numa marcha de 30 s, em pé e em tela cheia
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2})).newPage();const M={};p.on('console',m=>{const k=m.type()+': '+m.text().slice(0,220);M[k]=(M[k]||0)+1});p.on('pageerror',e=>{const k='pageerror: '+e.message;M[k]=(M[k]||0)+1});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await ev('kStart({s:3200});1');await p.waitForTimeout(800);await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
for(let k=0;k<30;k++){await ev('(function(){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+40));kS.order(q[0]-kOx,q[1]-kOz);return 1})()');await p.waitForTimeout(1000)}
console.log(await ev('(function(){const gl=renderer.getContext();const e=gl.getError();return "glError "+e+" | programas "+renderer.info.programs.length+" | geometrias "+renderer.info.memory.geometries+" texturas "+renderer.info.memory.textures})()'));
for(const [k,v] of Object.entries(M))if(!/^log:/.test(k)||/WebGL|THREE|shader|GL_/i.test(k))console.log(v+'x '+k);
await b.close()})();
