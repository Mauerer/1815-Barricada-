// v92 (navegador, campanha): SALVAR EM HOUGOUMONT E CONTINUAR PELO MENU, E CADA HOMEM VOLTA COMO ERA (também o 95º e os feridos
// aliados, sem duplicar ninguém nem os parapeitos dos canhões). Base: v91d. A marcha chega a Hougoumont (como o tv89e), a primeira onda
// sai, o jogo salva; fecha-se o jogo, abre-se de novo e toca-se em "Continuar campanha": a companhia tem de voltar a Hougoumont, na
// mesma onda, com o jogo a andar
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
let ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
const T=+await ev('kWP.total');await ev('kStart({s:'+(T-130)+'});1');await p.waitForTimeout(800);await ready();await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];kPause=false;1');await p.waitForTimeout(800);
console.log('partida:',await ev('JSON.stringify({half:kMap.half,HALF:kS.HALF,hook:kS.cap2Hook,hg:!!window.FSQ_HG,nS:kS.nS,ammo:kS.ammo,wag:kWag.map(function(w){return w.ammo})})'));
// gasta munição das carroças e mata uns homens, para ver a partilha dos cartuchos e o peso das ondas
await ev('(function(){kWag.forEach(function(w){w.ammo=20});const S=kS,ST=CampSim.ST;let n=0;for(let i=0;i<S.nS&&n<40;i++)if(S.kind[i]===0&&S.ss[i]<ST.S_DOWN&&!S.sdrv[i]){S.ss[i]=ST.S_DEAD;n++}return n})()');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);let fim=false;S.events.forEach(function(e){const k=e[0];if(k>=24&&k<=29)kEvEvents(S,e);if(k===46){kHgEsp={res:null,t:0};fim=true}});S.events.length=0;kDlgQ.length=0;if(S.over||fim)break}if(kDlgC)kDlgNext(true);return 1})()');
await ev('(function(){const S=kS;for(let i=0;i<S.nZ;i++)if(S.zs[i]<CampSim.ST.Z_DYING)S.zs[i]=CampSim.ST.Z_DEAD;S.order(S.goal[0],S.goal[1]);return 1})()');
for(let k=0;k<30;k++){await bloco(6);const c=JSON.parse(await ev('JSON.stringify({esp:!!kHgEsp,cap2:!!kCap2,d:Math.round(Math.hypot(kS.sx[kS.cap]-kS.goal[0],kS.sz[kS.cap]-kS.goal[1])),wagOk:kS.wagOk,over:kS.over})'));if(k%4===0||c.esp)console.log('  chegando:',JSON.stringify(c));if(c.esp||c.cap2||c.over)break;await ev('kS.order(kS.goal[0],kS.goal[1]);1')}
// a página, sozinha, troca a janela e só então começa o capítulo II
const t0=Date.now();await p.waitForFunction(()=>__ev('!!kCap2'),null,{timeout:240000});console.log('capítulo II começou',((Date.now()-t0)/1000).toFixed(0),'s depois da chegada');
console.log('janela:',await ev('JSON.stringify({half:kMap.half,HALF:kS.HALF,fog:kFog.N,text:kMap.text,obst:kS.obst.length,fk:+kCap2.fk.toFixed(2),ondas:kOndas(),prep:Math.round(kCap2.t),fase:kCap2.fase,wag:kWag.map(function(w){return w.ammo}),vivos:kS.alive})'));
console.log('postos:',await ev(`(function(){const S=kS,ST=CampSim.ST,V=kCap2.V;let n95=0,fora=0,longe=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING)continue;if(Math.abs(S.sx[i])>S.HALF||Math.abs(S.sz[i])>S.HALF)longe++;if(S.sec8[i]===10){n95++;const dx=S.sx[i]-V[0],dz=S.sz[i]-V[1];if(kHgFora(dx*HG_C-dz*HG_S,-dx*HG_S-dz*HG_C))fora++}}
  const H=function(u,v){return kHgM(V,u,v)},cam=function(a,b){const A=H(a[0],a[1]),B=H(b[0],b[1]),r=S.navPath(A[0],A[1],B[0],B[1]);return r.custo<1e8?r.custo.toFixed(0)+' m':'SEM CAMINHO'};
  return JSON.stringify({n95:n95,n95_fora_dos_muros:fora,fora_da_janela:longe,canhoes:S.guns.map(function(g){const dx=g.x-V[0],dz=g.z-V[1];return [Math.round(dx*HG_C-dz*HG_S),Math.round(-dx*HG_S-dz*HG_C)]}),portao_ao_jardim:cam([4.6,74],[140,30]),sul_ao_patio:cam([120,-20],[10.5,50])})})()`));
await p.waitForTimeout(1500);await ev('if(kDlgC)kDlgNext(true);kDlgQ.length=0;1');
// a conversa e a preparação passam; a primeira onda sai
for(let k=0;k<60;k++){await bloco(5);const f=+await ev('kCap2?kCap2.fase:-1');if(f>=3)break;await ev('if(kCap2&&kCap2.fase===2)kCap2.t=Math.min(kCap2.t,3);1')}
await bloco(8);
console.log('ondas:',await ev('JSON.stringify({fase:kCap2.fase,onda:kCap2.onda,infectados:kS.zAlive,esperado:Math.round(kOndas()[0]*kDif().z*kCap2.fk),dentro_da_janela:(function(){let n=0;for(let i=0;i<kS.nZ;i++)if(kS.zs[i]<CampSim.ST.Z_DYING&&Math.abs(kS.zx[i])<=kS.HALF&&Math.abs(kS.zz[i])<=kS.HALF)n++;return n})()})'));
const ficha=()=>p.evaluate(()=>__ev(`(function(){const S=kS,ST=CampSim.ST,o=[];for(let i=0;i<S.nS;i++){if(S.sdrv[i]||S.ss[i]>=ST.S_DYING)continue;const a=kAppOf(i),t=S.traco(i);
  o.push({chave:[S.snm[i],S.ssn[i],S.sor[i],S.sage[i],S.snac[i],S.sec8[i]].join('-'),k:S.kind[i],s8:S.sec8[i],nome:kNome(i),pat:kPat(i),anos:S.syr[i],set:S.sset[i],cabelo:Array.from(a).map(function(v){return +v.toFixed(4)}).join(','),traco:t.map(function(v){return +v.toFixed(3)}).join(','),abates:S.skl[i],rif:S.srif[i],caido:S.ss[i]===ST.S_DOWN?1:0})}
  let n95=0,cai=0;o.forEach(function(q){if(q.s8===10)n95++;if(q.caido)cai++});return JSON.stringify({o:o,n95:n95,caidos:cai,obras:(S.works||[]).length,parapeitos:(S.works||[]).filter(function(w){return w[3]===1}).length,casa:kCap2?kCap2.casa.length:-1})})()`));
await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)S.skl[i]=(i*5)%7;return 1})()');const A=JSON.parse(await ficha());
const G0=await ev('(function(){const ok=kSalva(kS,"Hougoumont");const G=kSalvoLe();return JSON.stringify({ok:ok,s:G&&G.s,cap2:G&&G.cap2,vivos:G&&G.vivos})})()');console.log('salvo:',G0);
await p.close();p=await ctx.newPage();p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
console.log('botão:',await p.evaluate(()=>{const b=document.querySelector('#mn-main [data-a="continuar"]');return b&&!b.hidden?b.textContent:'escondido'}));
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="continuar"]').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const t1=Date.now();await p.waitForFunction(()=>__ev('!!kCap2'),null,{timeout:300000}).catch(()=>{});console.log('capítulo II de volta:',await p.evaluate(()=>__ev('!!kCap2')),((Date.now()-t1)/1000).toFixed(0),'s');
await p.waitForTimeout(6000);
const est=()=>p.evaluate(()=>__ev('JSON.stringify({prog:Math.round(kProg),cap2:kCap2?{fase:kCap2.fase,onda:kCap2.onda,fk:+kCap2.fk.toFixed(2)}:null,half:kMap.half,pausa:kPause,pausaDaFala:kDlgPause,tempo:+(kS.time||0).toFixed(1),vivos:kS.alive,zumbis:kS.zAlive})'));
const B=JSON.parse(await ficha());{const campos=['k','s8','nome','pat','anos','set','cabelo','traco','abates','rif'],dif={};let ex=[];const porK={};B.o.forEach(function(q){(porK[q.chave]=porK[q.chave]||[]).push(q)});
  A.o.forEach(function(a){const L=porK[a.chave];if(!L||!L.length){dif.sumiu=(dif.sumiu||0)+1;if(ex.length<6)ex.push('sumiu: '+a.nome+' ('+a.s8+')');return}const q=L.shift();campos.forEach(function(c){if(String(a[c])!==String(q[c])){dif[c]=(dif[c]||0)+1;if(ex.length<6)ex.push(a.nome+' '+c+': '+a[c]+' -> '+q[c])}})});
  let novos=0;for(const k in porK)novos+=porK[k].length;console.log('homens de pé antes',A.o.length,'depois',B.o.length,'| a mais depois (duplicados ou criados de novo):',novos,'| diferenças:',JSON.stringify(dif));if(ex.length)console.log(ex.join('\n'));
  console.log('95º antes',A.n95,'depois',B.n95,'| caídos',A.caidos,'->',B.caidos,'| obras',A.obras,'->',B.obras,'| parapeitos',A.parapeitos,'->',B.parapeitos,'| na casa',A.casa,'->',B.casa)}
const e1=await est();console.log('carregado:',e1);await p.waitForTimeout(10000);console.log('10 s depois:',await est());
await p.screenshot({path:'fig/v92/hg_carregado.png'});
console.log(errs.length?errs.slice(0,5).join('\n'):'sem erros');await b.close()})();
