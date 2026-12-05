// confere as tabelas de quadros (totais por tipo) e assa as figuras novas (civis, milícia sem baioneta, franceses de azul)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
console.log('totais',await ev('JSON.stringify([K_TF,K_TE,K_TZ].map(T=>{let m=0;for(const k in T)m=Math.max(m,T[k][0]+T[k][1]);return m}))'),'FMAX',await ev('K_FMAX'));
console.log('prep',await ev('(function(){const r=[];for(let s=17;s<K_NSET;s++){kPrep(s);r.push(s+":"+(kDef[s*8]>=0?"ok":"x")+(kDefDead[s*8]>=0?"+c":""))}return r.join(" ")})()'));
console.log('erros de pose',await ev('JSON.stringify(kPoseErr.slice(0,8))'));
// retratos das figuras novas (corpo inteiro)
const urls=JSON.parse(await ev('(function(){const R=[];for(const s of [17,18,19,20,24,25,32,33,34,35,36]){const c=document.createElement("canvas");kFaceTo(s,c,160,1.0,.95,.42,.1);R.push(c.toDataURL())}return JSON.stringify(R)})()'));
const fs=require('fs');fs.writeFileSync('/tmp/fig_novas.html','<body style="margin:0;background:#4a4a40">'+urls.map(u=>'<img src="'+u+'" style="width:160px;height:160px;image-rendering:pixelated">').join('')+'</body>');
const q=await b.newPage({viewport:{width:160*6,height:160*2}});await q.goto('file:///tmp/fig_novas.html');await q.screenshot({path:'fig/figs_v67.png'});
console.log(errs.join('\n')||'sem erros');await b.close()})();
