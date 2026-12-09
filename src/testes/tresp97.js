// v97: as respostas: quem fala é escocês, francês ou prussiano; quem responde, e em que língua (o arquivo de voz pedido)
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(3000);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kIntroDone=true;kAvOff=false;kPause=true;kS.zLimpa();CFG.voz=1;return 1})()');
const R=await evj(`(function(){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){x+=S.sx[i];z+=S.sz[i];n++}x/=n;z/=n;const NAC={0:[],1:[],2:[]};
  for(const nc of [1,2])for(let k=0;k<3;k++){const i=S.recruit(x+k*1.2,z+nc*1.5,S.gf,true,nc,0,{});if(i>=0)NAC[nc].push(i)}
  for(let i=0;i<S.nS&&NAC[0].length<3;i++)if(!S.snac[i]&&S.kind[i]===0&&i!==S.cap)NAC[0].push(i);
  const o=SND.voz,VZ=[];SND.voz=function(p){VZ.push(p);return {ended:true,stop:function(){}}};const out=[];kBk.t=0;kBk.c={};kBark(S,'mar',S.sx[NAC[0][0]],S.sz[NAC[0][0]],NAC[0][0]);
  for(const id in K_BARKR)for(const nc of [0,1,2]){const a=NAC[nc][0];kBk.t=0;kBk.c={};kBk.i=-1;VZ.length=0;kBk.rsp={id:K_BARKR[id],de:a};kBarkResp(S);
    out.push([id+'→'+K_BARKR[id],['escocês','francês','prussiano'][nc],kBk.i>=0?['escocês','francês','prussiano'][S.snac[kBk.i]|0]:'-',VZ[0]||'(sem voz)'])}
  SND.voz=o;return out})()`);
if(typeof R==='string'){console.log(R);process.exit(1)}
const c={};for(const r of R){const k=r[1]+' → '+r[2];c[k]=(c[k]||0)+1}
console.log(JSON.stringify(c));R.filter(r=>r[1]!=='escocês').slice(0,14).forEach(r=>console.log('  '+r.join(' | ')+(r[3]!=='(sem voz)'&&!fs.existsSync(r[3])?'  ARQUIVO FALTA':'')));
console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
