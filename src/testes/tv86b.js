// v86 (navegador, Hougoumont): a mira do pelotão, o pioneiro que vai do pátio ao portão norte, e a horda a achar as passagens
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' '))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(1500);
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05,E={};for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){E[e[0]]=(E[e[0]]||0)+1;if(e[0]===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(e[0]===47){try{kBarCede(e[1],e[2])}catch(_){}}});S.events.length=0;kObraStep(dt,S);kTabStep(dt,S);kDlgQ.length=0;if(S.over)break}return JSON.stringify(E)})()');
await p.evaluate(()=>{const el=document.getElementById('stage'),c=el.querySelector('canvas')||el;window.__f=(t,X,Y)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:9,pointerType:'touch',clientX:X,clientY:Y,isPrimary:true}))});
const segura=async(x,y,dx,dy,fig)=>{await p.evaluate(([x,y])=>window.__f('pointerdown',x,y),[x,y]);await p.waitForTimeout(450);await p.evaluate(([x,y,dx,dy])=>{for(let k=1;k<=5;k++)window.__f('pointermove',x+dx*k/5,y+dy*k/5)},[x,y,dx,dy]);await p.waitForTimeout(300);if(fig)await p.screenshot({path:fig});const r=await ev('JSON.stringify({caixa:kAimBox().map(function(v){return +v.toFixed(1)}),visivel:kAim.visible})');await p.evaluate(([x,y])=>window.__f('pointerup',x,y),[x+dx,y+dy]);await p.waitForTimeout(300);return r};
// 1) a mira com o 1.º pelotão escolhido (em linha): a largura é a das vagas dele
await cam(10.5,50,15);await p.waitForTimeout(600);await ev('(function(){kS.sel=0;kS.man=-1;kUi();return 1})()');
console.log('mira do pelotão:',await segura(560,250,40,-25,'fig/v86_b1_mira.png'),await ev('JSON.stringify({secW:+kS.secW().toFixed(1),form:kS.form})'));
await bloco(6);
// 2) o pioneiro: barricada no portão norte, marcada com ele no meio do pátio
await cam(4.6,69.2,13);await p.waitForTimeout(900);await p.click('#kros button.pio');await p.waitForTimeout(400);await p.click('#k-barr');await p.waitForTimeout(300);
await segura(457,206,0,-50);console.log('obra marcada:',await ev('JSON.stringify({obras:kObras.length,fort:kFort,o:kObras[0]?kHgUV(kObras[0].x,kObras[0].z):null})'));
let t=0,feita=0;for(;t<90&&!feita;t+=5){const E=JSON.parse(await bloco(5));feita=E[7]||0}
console.log('barricada do portão norte: feita',feita,'aos',t,'s | obras na fila',await ev('kObras.length'),'| obras no chão',await ev('kS.works.length'));
await p.waitForTimeout(1500);await p.screenshot({path:'fig/v86_b2_obra.png'});
// 3) a horda (jogador parado): quem entra, quem força o muro e a barricada
await ev('(function(){kCap2.t=0;return 1})()');const L=[];
for(let k=0;k<6;k++){const E=JSON.parse(await bloco(30));L.push(await ev('(function(){const S=kS,ST=CampSim.ST,V=kCap2.V;let viv=0,den=0,pr=0,cam=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;viv++;const dx=S.zx[i]-V[0],dz=S.zz[i]-V[1],u=dx*HG_C-dz*HG_S,v=-dx*HG_S-dz*HG_C;if(!kHgFora(u,v))den++;if(S.zpr[i])pr++;if(S.zdt[i]>0)cam++}let al=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<ST.S_DYING)al++;return (S.time|0)+"s: vivos "+viv+", dentro "+den+", a forçar "+pr+", pelo caminho "+cam+", homens "+al+", obras "+S.works.length+", fim "+S.over})()')+' ev '+JSON.stringify({sobem:E[51]||0,caem:E[55]||0,pulam_obra:E[50]||0,cede:E[47]||0}))}
console.log(L.join('\n'));
await cam(4.6,72,11);await p.waitForTimeout(5000);await p.screenshot({path:'fig/v86_b3_portao.png'});
await cam(64,-2,11);await p.waitForTimeout(5000);await p.screenshot({path:'fig/v86_b4_muro.png'});
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
