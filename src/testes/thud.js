// prints do HUD: tela cheia em pé e deitado, a gaveta "Mais", a ficha de um homem e um aviso
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
for(const [VW,VH,tag] of [[412,915,'pe'],[915,412,'deitado']]){
const ctx=await b.newContext({viewport:{width:VW,height:VH},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DPR||2)});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.tap('#k-full');await p.waitForTimeout(2500);
await ev('kToast("Um viral derrubou Joseph Leslie: 10 s para o salvarem");kHalfT=13;1');await p.waitForTimeout(1800);await p.screenshot({path:'fig/hud_'+tag+'_1.png'});
await p.tap('#k-menu');await p.waitForTimeout(1200);await p.screenshot({path:'fig/hud_'+tag+'_2.png'});await p.tap('#k-menu');await p.waitForTimeout(500);
await ev('kS.man=5;kUi();1');await p.waitForTimeout(1500);await p.screenshot({path:'fig/hud_'+tag+'_3.png'});
console.log(tag,errs.slice(0,3).join(' | ')||'sem erros',await p.evaluate(()=>document.fonts.check('20px "Barricada Px"')));await ctx.close()}
await b.close()})();
