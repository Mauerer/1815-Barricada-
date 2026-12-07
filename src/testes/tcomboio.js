// v76: a formação de marcha. Monta: pelotão I uns 25 m à frente na estrada, carroças no meio, pelotão II atrás delas; toca em
// Salvar; manda a companhia 140 m adiante e confere que cada um manteve a sua distância ao longo da estrada (e a ordem I,
// carroças, II); um pelotão com ordem própria sai e "Reunir" o devolve; Quadrado desfaz; o salvamento guarda a formação
const {chromium}=require('playwright');
(async()=>{const S0=+(process.argv[2]||3350);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1000);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];kTutOn=false;1');
// sem infectados por perto, para medir só a marcha
await ev('(function(){const S=kS;for(let i=0;i<S.nZ;i++)if(S.zs[i]<CampSim.ST.Z_DYING&&Math.hypot(S.zx[i]-S.ax,S.zz[i]-S.az)<260)S.zs[i]=CampSim.ST.Z_DEAD;return 1})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);kMarchaStep(dt,S);if(kWag)kWagStep(dt,S);S.events.length=0;kDlgQ.length=0}if(kDlgC)kDlgNext(true);return 1})()');
const mede=()=>ev(`JSON.stringify((function(){const S=kS,ST=CampSim.ST,A=kRotaS(S.ax,S.az),o={anc:Math.round(A[0]),sec:[],wag:[]};for(let k=0;k<S.nSec;k++){let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==k||S.ss[i]>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i])continue;x+=S.sx[i];z+=S.sz[i];n++}
  if(n){const q=kRotaS(x/n,z/n);o.sec.push([Math.round(q[0]-A[0]),Math.round(q[1])])}}o.anc2=[];for(let k=0;k<S.nSec;k++){const c=S.secAnc(k),q=kRotaS(c[0],c[1]);o.anc2.push(Math.round(q[0]-A[0]))}o.wag=kWag.map(function(w){return Math.round(kWagS(w)-A[0])});o.longe=Math.round(A[2]);return o})())`);
await bloco(5);console.log('início:',await mede());
// monta: I 25 m à frente, II atrás da última carroça
await ev(`(function(){const S=kS,A=kRotaS(S.ax,S.az),w=kWag.map(function(w){return kWagS(w)}),tr=Math.min.apply(null,w);const P=function(s,l){const R=kWP.rotaEm(s);return [R[0]-kOx+R[3]*l,R[1]-kOz-R[2]*l]};
  kWagHold=Math.max.apply(null,w);S.sel=0;let q=P(A[0]+25,0);S.order(q[0],q[1]);S.sel=1;q=P(tr-14,0);S.order(q[0],q[1]);S.sel=-1;return 1})()`);
await bloco(40);console.log('montada:',await mede());
await p.click('#kform button[data-f="salvar"]');await p.waitForTimeout(400);
console.log('salvar:',await ev('JSON.stringify({F:kMarcha.F,on:kMarcha.on,aviso:(document.getElementById("ktoast")||{}).textContent||null,botao:document.querySelector(\'#kform button[data-f="comboio"]\').getAttribute("aria-pressed")})'));
// a companhia anda 140 m pela estrada
await ev('(function(){const S=kS,A=kRotaS(S.ax,S.az),R=kWP.rotaEm(A[0]+140);S.sel=-1;S.order(R[0]-kOx,R[1]-kOz);return 1})()');
for(let k=0;k<4;k++){await bloco(30);console.log('  marchando:',await mede())}
await bloco(60);const fim=JSON.parse(await mede());console.log('depois de andar:',JSON.stringify(fim));
await ev('(function(){const S=kS;let x=0,z=0;kWag.forEach(function(w){x+=w.bx;z+=w.bz2});kTx=x/kWag.length;kTz=z/kWag.length;kHalfT=34;return 1})()');await p.waitForTimeout(3000);await p.screenshot({path:'fig/comboio.png'});await p.screenshot({path:'fig/comboio_hud.png',clip:{x:530,y:315,width:385,height:97}});
// ordem própria: o pelotão I sai; Reunir o devolve
await ev('(function(){const S=kS;S.sel=0;S.order(S.ax+20,S.az+20);S.sel=-1;kUi();return 1})()');await bloco(4);console.log('pelotão I solto:',await ev('kS.secSolto[0]'),'· comboio:',await ev('kMarcha.on'));
await p.click('#kord button[data-o="reunir"]').catch(async()=>{await ev('kS.rejoin();1')});await bloco(2);console.log('depois de Reunir: solto',await ev('kS.secSolto[0]'),'· preso de novo',await ev('kS.secOwn[0]'));
// salvamento
console.log('no salvo:',await ev('(function(){kSalva(kS,"teste");const G=kSalvoLe();return JSON.stringify(G.marcha)})()'));
await p.click('#kform button[data-f="quadrado"]');await p.waitForTimeout(300);console.log('quadrado: comboio',await ev('kMarcha.on'),'· seções presas',await ev('Array.from(kS.secOwn).slice(0,3).join("")'),'· formação',await ev('kS.form'));
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
