// os rostos da caixa de fala (34 px, como no jogo), com alturas de enquadramento diferentes: node rel/trosto.js sets cy,hh;cy,hh
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:600,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await ready();await ev('kStart({s:3350});1');await p.waitForTimeout(800);await ready();
const sets=(process.argv[2]||'1,19,22,24,26,27,29,30').split(',').map(Number),V=(process.argv[3]||'1.69,.29;1.62,.31').split(';').map(v=>v.split(',').map(Number));
const urls=JSON.parse(await ev('(function(){const R=[];for(const s of '+JSON.stringify(sets)+'){kPrep&&kPrep(s);for(const v of '+JSON.stringify(V)+'){const c=document.createElement("canvas");kFaceTo(s,c,34,v[1],v[0],undefined,v[2]);R.push(c.toDataURL())}}return JSON.stringify(R)})()'));
const html='<body style="margin:0;background:#28383a;display:grid;grid-template-columns:repeat('+V.length+',136px);gap:4px">'+urls.map(u=>'<img src="'+u+'" style="width:136px;height:136px;image-rendering:pixelated">').join('')+'</body>';
fs.writeFileSync('/tmp/rosto.html',html);const q=await b.newPage({viewport:{width:140*V.length,height:140*sets.length}});await q.goto('file:///tmp/rosto.html');await q.screenshot({path:'fig/rostos.png',fullPage:true});
console.log(errs.join('\n')||'sem erros');await b.close()})();
