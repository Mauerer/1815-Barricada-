// v64: ataque à carroça: cavalo mordido (coice), condutor arrancado do banco, cavalo caído e devorado
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:700,height:520},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text())});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1000);
const ev=c=>p.evaluate(x=>__ev(x),c);
// a companhia longe da carroça 0 (não atira), infectados em volta do cavalo e do condutor
await ev("kS.fire=false;kPause=false;kWagHold=kWagS(kWag[0]);(function(){const w=kWag[0];for(let i=0;i<kS.nS;i++){if(kS.sdrv[i])continue;kS.sx[i]+=60;kS.slx[i]+=60}kS.ax+=60;kS.gx+=60;kS.reslot();const c=Math.cos(w.f),s=Math.sin(w.f);for(const [lx,lz] of [[1.2,.3],[-1.2,.4],[1.3,-.6],[-1.1,-.8],[1.6,-2.7],[-1.7,-2.6]]){kS.addZombie(w.x+c*lx+s*lz,w.z-s*lx+c*lz,0,CampSim.ST.Z_CHASE)}kTx=w.x;kTz=w.z-1;kHalfT=kHalf=5.5})();1");
const shot=async(f,ms)=>{await p.waitForTimeout(ms||1600);await p.evaluate(()=>{window.kAvHold=1});await p.screenshot({path:f});await p.evaluate(()=>{window.kAvHold=0})};
// anda até o primeiro coice
let r=await ev("(function(){const w=kWag[0];for(let t=0;t<30*20;t++){kS.step(1/30);if(kS.events.some(function(e){return e[0]===16&&e[3]===0}))return 'mordida em '+(t/30).toFixed(1)+'s hp '+w.hp}return 'sem mordida'})()");
await p.waitForTimeout(150);
console.log(r);await ev('kPause=true;1');await shot('fig/v64_carro1.png',300);await ev('kPause=false;1');
r=await ev("(function(){const w=kWag[0];kS.events.length=0;for(let t=0;t<30*30;t++){kS.step(1/30);if(kS.events.some(function(e){return e[0]===30}))return 'arrancado em '+(t/30).toFixed(1)+'s';kS.events.length=0;if(!w.alive)return 'cavalo caiu antes, hp '+w.hp}return 'nada'})()");
await p.waitForTimeout(250);
console.log(r);await ev('kPause=true;1');await shot('fig/v64_carro2.png',200);await ev('kPause=false;1');
r=await ev("(function(){const w=kWag[0];for(let t=0;t<30*40&&w.alive;t++){kS.step(1/30);kS.events.length=0}for(let t=0;t<30*18;t++){kS.step(1/30);kS.events.length=0}let n=0;for(let i=0;i<kS.nZ;i++)if(kS.zs[i]===CampSim.ST.Z_EAT)n++;return 'cavalo vivo '+w.alive+' comendo '+n})()");
console.log(r);await ev('kPause=true;1');await shot('fig/v64_carro3.png');
console.log(errs.slice(0,6).join(' | ')||'sem erros');await b.close()})();
