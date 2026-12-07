// v86 (navegador, Hougoumont): a grade de navegação nas passagens, os feridos nas macas, o botão da horda, a mira da formação e o corte de perto
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' '))});
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});await p.waitForTimeout(1500);
const cam=(u,v,h)=>ev('(function(){const q=kHg(kCap2.V,'+u+','+v+');kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf='+h+';return 1})()');
// 1) a grade: as passagens abertas, os caminhos de dentro para fora e entre o pátio e o jardim
console.log('grade:',await ev(`(function(){const S=kS,V=kCap2.V,H=function(u,v){return kHg(V,u,v)},em=function(u,v){const q=H(u,v);return S.navEm(q[0],q[1])},cam=function(a,b){const A=H(a[0],a[1]),B=H(b[0],b[1]),r=S.navPath(A[0],A[1],B[0],B[1]);return r.n+' pontos, '+(r.custo<1e8?r.custo.toFixed(0)+' m':'SEM CAMINHO')+' ('+r.it+' passos)'};
  return JSON.stringify({navOn:S.navOn,portaoNorte:em(4.6,69.6),brechaSebe:em(60,68),portaoJardim:em(28.6,45),muroSul:em(60,-1),patio_fora_norte:cam([10.5,50],[4.6,82]),patio_jardim:cam([10.5,50],[64,30]),jardim_fora_sul:cam([64,10],[64,-20]),fora_sul_patio:cam([64,-20],[10.5,50])})})()`));
// 2) os feridos nas macas
await cam(3.2,43,6.5);await p.waitForTimeout(1500);await p.screenshot({path:'fig/v86_a1_macas.png'});
console.log('feridos:',await ev('(function(){const S=kS,ST=CampSim.ST;let n=0,neg=0;for(let i=0;i<S.nS;i++)if(S.ss[i]===ST.S_DOWN){n++;if(S.st[i]<0)neg++}return n+" caídos, "+neg+" à espera (deitados)"})()'));
// 3) o painel da preparação e a confirmação da horda
await cam(10.5,50,16);await p.waitForTimeout(800);console.log('painel:',await ev('JSON.stringify({go:kEl("kprep-go").textContent,escondido:kEl("kprep-go").hidden,fase:kCap2.fase,t:Math.round(kCap2.t)})'));
await p.click('#kprep-go');await p.waitForTimeout(500);console.log('1.º toque:',await ev('JSON.stringify({go:kEl("kprep-go").textContent,fase:kCap2.fase,t:Math.round(kCap2.t),aviso:phaseEl.textContent.slice(0,70)})'));await p.screenshot({path:'fig/v86_a2_horda.png'});
await p.waitForTimeout(5000);console.log('5 s depois:',await ev('JSON.stringify({go:kEl("kprep-go").textContent,fase:kCap2.fase})'));
// 4) a mira: segurar o dedo no chão com a companhia escolhida
const P=[520,170];
await p.evaluate(([x,y])=>{const el=document.getElementById('stage'),c=el.querySelector('canvas')||el;window.__f=(t,X,Y)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:9,pointerType:'touch',clientX:X,clientY:Y,isPrimary:true}));window.__f('pointerdown',x,y)},P);await p.waitForTimeout(450);
await p.evaluate(([x,y])=>{for(let k=1;k<=5;k++)window.__f('pointermove',x+k*10,y+k*3)},P);await p.waitForTimeout(300);
console.log('mira:',await ev('JSON.stringify({caixa:kAimBox().map(function(v){return +v.toFixed(1)}),antiga:+kAimW().toFixed(1),form:kS.form,visivel:kAim.visible})'));await p.screenshot({path:'fig/v86_a3_mira.png'});
await p.evaluate(([x,y])=>window.__f('pointerup',x+50,y+15),P);await p.waitForTimeout(300);
// 5) o corte de perto, meio transparente
await cam(14,58,9);await p.waitForTimeout(1800);await p.screenshot({path:'fig/v86_a4_corte.png'});
await cam(8,22,9);await p.waitForTimeout(1500);await p.screenshot({path:'fig/v86_a5_corte2.png'});
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
