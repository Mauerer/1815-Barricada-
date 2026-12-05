const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.tap('#k-full');await p.waitForTimeout(1500);const ev=c=>p.evaluate(x=>__ev(x),c);await ev('kPause=true;1');await p.waitForTimeout(400);
const r=await ev("(function(){const out=[];const R=stage.getBoundingClientRect();for(let j=0;j<kS.nS&&out.length<6;j+=9){if(kS.ss[j]>=6||kS.sdrv[j])continue;kBV.set(kS.sx[j],kHgt(kS.sx[j],kS.sz[j])+1.0,kS.sz[j]).project(camK);const x=(kBV.x*.5+.5)*R.width,y=(.5-kBV.y*.5)*R.height;const el=document.elementFromPoint(x+R.left,y+R.top);out.push([j,x|0,y|0,kPickMan(x+R.left,y+R.top),el?el.id||el.tagName+'.'+el.className:'-'])}return JSON.stringify(out)+' R '+JSON.stringify([R.left,R.top,R.width,R.height])})()");
console.log(r);
const q=JSON.parse(r.split(' R ')[0]).filter(a=>a[1]>10&&a[1]<383&&a[2]>10&&a[2]<842);for(const [j,x,y] of q.slice(0,3)){await p.tap('#stage',{position:{x,y}});await p.waitForTimeout(300);console.log('tap',j,'=>',await ev('kS.man'));await ev('kS.man=-1;kUi();1')}
console.log(errs.join('|')||'sem erros');await b.close()})();
