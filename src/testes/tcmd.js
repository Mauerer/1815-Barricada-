// v64: pelotões, companhia com comboio, comboio parado e escolha de um homem pelo toque
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text())});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.tap('#k-full');await p.waitForTimeout(1500);const ev=c=>p.evaluate(x=>__ev(x),c);
console.log('divisão',await ev('kS.nSec+" div "+kS.div+" pelotões "+[0,1,2].map(k=>{let n=0;for(let i=0;i<kS.nS;i++)if(kS.sec[i]===k)n++;return n}).join("/")'));
console.log('flâmulas',await p.evaluate(()=>[...document.querySelectorAll('#kros button')].map(b=>b.className+':'+b.getAttribute('aria-pressed')+':'+b.getAttribute('aria-label')).join(' | ')));
await p.screenshot({path:'fig/v64_cmd1.png'});
// três pelotões e quadrado
await p.tap('#kpel button[data-p="3"]');await p.waitForTimeout(300);await p.tap('#kform button[data-f="quadrado"]');
await ev('for(let t=0;t<30*20;t++){kS.step(1/30);kS.events.length=0};kTx=kS.ax;kTz=kS.az;kHalfT=kHalf=11;1');await p.waitForTimeout(2500);
console.log('3 pelotões:',await ev('kS.nSec'),'flâmulas',await p.evaluate(()=>document.querySelectorAll('#kros button.pel').length));
await p.screenshot({path:'fig/v64_cmd2.png'});
// o comboio: escolhe e manda parar mais atrás
await p.tap('#kros button.com');await p.waitForTimeout(300);console.log('comboio escolhido',await ev('kWagSel'),'pressed',await p.evaluate(()=>document.querySelector('#kros button.com').className));
const box=await p.locator('#stage').boundingBox();await p.tap('#stage',{position:{x:box.width*.5,y:box.height*.8}});await p.waitForTimeout(400);
console.log('comboio parado em',await ev('kWagHold===null?"nada":kWagHold.toFixed(0)+" (frente da companhia "+kProg.toFixed(0)+")"'));
// reunir volta a seguir
await p.tap('#kord button[data-o="reunir"]');await p.waitForTimeout(300);console.log('depois de reunir: hold',await ev('kWagHold'),'sel',await ev('kWagSel'));
// escolher um homem tocando na cabeça dele
const pos=await ev("(function(){let i=-1;const R0=stage.getBoundingClientRect();for(let j=0;j<kS.nS;j++){if(kS.kind[j]!==0||kS.ss[j]>=6||kS.sdrv[j])continue;kBV.set(kS.sx[j],kHgt(kS.sx[j],kS.sz[j])+1.6,kS.sz[j]).project(camK);const xx=(kBV.x*.5+.5)*R0.width,yy=(.5-kBV.y*.5)*R0.height;if(xx>40&&xx<R0.width-40&&yy>200&&yy<R0.height-250){i=j;break}}const r=stage.getBoundingClientRect();kBV.set(kS.sx[i],kHgt(kS.sx[i],kS.sz[i])+1.6,kS.sz[i]).project(camK);return [i,(kBV.x*.5+.5)*r.width,(.5-kBV.y*.5)*r.height]})()");
await p.tap('#stage',{position:{x:pos[1],y:pos[2]}});await p.waitForTimeout(400);console.log('toque na cabeça do homem',pos[0],'=> escolhido',await ev('kS.man'));
await p.waitForTimeout(800);await p.screenshot({path:'fig/v64_cmd3.png'});
console.log(errs.slice(0,5).join(' | ')||'sem erros');await b.close()})();
