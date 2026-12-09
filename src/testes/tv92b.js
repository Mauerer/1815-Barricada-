// v92 (navegador): AS FALAS QUE DEPENDEM DO QUE ESTÁ ACONTECENDO. Cenários na estrada da campanha, cada um com o tempo de jogo
// contado: poucos infectados; umas duas dezenas; uma horda; a companhia em fogo cerrado; corpo a corpo. Anota cada fala (ocasião
// e id) e cada grito de esforço do golpe, e se houve conversa de marcha ou "acabou" com infectados ainda por perto.
// Uso: node rel/tv92b.js [cenários separados por vírgula: poucos,dezenas,horda,fogo,corpo]
const {chromium}=require('playwright');const CEN=(process.argv[2]||'poucos,dezenas,horda,fogo,corpo').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:2600});1');await p.waitForTimeout(800);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];kPause=false;kTutOn=false;1');
// anota as falas e os gritos
await ev(`(function(){window._F=[];const kb=kBark;kBark=function(S,cat,x,z,q){const r=kb(S,cat,x,z,q);if(r)_F.push([+(kS.time||0).toFixed(1),cat,kBk.ult[cat],kAmeaca]);return r};
  const kg=kGrito;kGrito=function(S,cat,i,x,z,lg){if(cat==='gr_gol')_F.push([+(kS.time||0).toFixed(1),'gr_gol','',kAmeaca]);return kg(S,cat,i,x,z,lg)};return 1})()`);
const limpa=()=>ev('(function(){const S=kS;S.zLimpa();kBarkReset();kBk.t=0;_F.length=0;S.halt();return 1})()');
const espera=async(seg)=>{const t0=+await ev('kS.time');for(let k=0;k<400;k++){await p.waitForTimeout(1000);const t=+await ev('kS.time');if(t-t0>=seg)break}};
const poe=(n,dmin,dmax,est)=>ev(`(function(){const S=kS,ST=CampSim.ST;let c=0;for(let k=0;k<${n};k++){const a=Math.PI*.6*(k/${n}-.5)+S.gf,d=${dmin}+Math.random()*(${dmax}-${dmin});const i=S.addZombie(S.ax+Math.sin(a)*d,S.az+Math.cos(a)*d,k%3,${est},false,false);if(i>=0)c++}return c})()`);
for(const c of CEN){await limpa();await espera(3);let n=0;
  if(c==='poucos')n=await poe(4,20,28,'CampSim.ST.Z_CHASE');
  else if(c==='dezenas')n=await poe(26,22,32,'CampSim.ST.Z_CHASE');
  else if(c==='horda')n=await poe(70,22,33,'CampSim.ST.Z_CHASE');
  else if(c==='fogo')n=await poe(40,24,32,'CampSim.ST.Z_CHASE');
  else if(c==='corpo')n=await poe(10,2.5,4,'CampSim.ST.Z_CHASE');
  const t0=+await ev('kS.time'),s0=+await ev('kS.shots');let am=0;for(let k=0;k<400;k++){await p.waitForTimeout(700);am=Math.max(am,+await ev('kAmeaca'));if(+await ev('kS.time')-t0>=(c==='horda'?30:22))break}
  const r=JSON.parse(await ev(`JSON.stringify({F:_F,vivos:kS.alive,zumbis:kS.zAlive,ameaca:kAmeaca,tiros:kS.shots})`));
  const cats={};r.F.forEach(function(f){cats[f[1]]=(cats[f[1]]||0)+1});
  const ruim=r.F.filter(function(f){return (f[1]==='mar'||f[1]==='chu'||f[1]==='fim'||f[1]==='cor')&&f[3]>0});
  console.log(c,'('+n+' infectados; ameaça máx '+am+', tiros '+(r.tiros-s0)+') falas:',JSON.stringify(cats),'| conversa/"acabou" com infectados perto:',ruim.length,'| sequência:',r.F.slice(0,10).map(function(f){return f[0]+'s '+f[1]+(f[2]?':'+f[2]:'')+' ('+f[3]+')'}).join(', '))}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
