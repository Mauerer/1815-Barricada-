// v92 (navegador, como no celular): O PONTO SALVO GUARDA TUDO DE CADA HOMEM E O LUGAR. Joga até um ponto, junta franceses e
// prussianos, dá abates, derruba um homem, constrói uma barricada, marca uma casa como revistada, põe infectados por perto, espera a
// tropa assentar, salva; fecha o jogo, abre de novo e "Continuar campanha": compara cada homem pelo nome (tipo, seção, patente, idade,
// anos, figura, cara, atributos, abates, caído, onde está), as obras, a casa, os infectados e onde a câmera olha.
// Uso: node rel/tv92s2.js [s do ponto salvo, padrão 2600] [foto ou -] [luta: salva no meio de uma luta, com infectados atacando]
const {chromium}=require('playwright');const S0=+(process.argv[2]||2600),FIG=process.argv[3]&&process.argv[3]!=='-'?process.argv[3]:'',LUTA=process.argv[4]==='luta';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});await ctx.addInitScript(()=>{Object.defineProperty(window,'K_TESTE',{get(){return 0},set(){},configurable:false})});
let p=await ctx.newPage();const errs=[];const ouve=pg=>pg.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});ouve(p);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const abre=async()=>{await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500)};
await abre();await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
// o cenário do teste: aliados, abates, um caído, um morto, uma barricada, uma casa revistada, uns infectados a 35-45 m
console.log('montado:',await ev(`(function(){const S=kS,ST=CampSim.ST;const R=[[22,1],[23,1],[24,1],[27,2],[28,2]];R.forEach(function(r){S.recruit(S.ax+3,S.az+3,S.gf,r[0],r[1],0)});
  for(let i=0;i<S.nS;i++)S.skl[i]=(i*7)%6;let w=-1;for(let i=5;i<S.nS;i++)if(S.sec8[i]>=0&&S.ss[i]<ST.S_DOWN&&S.kind[i]===0){w=i;break}S.wound(w);
  let m=-1;for(let i=w+3;i<S.nS;i++)if(S.sec8[i]>=0&&S.ss[i]<ST.S_DOWN&&S.kind[i]===0){m=i;break}S.ss[m]=ST.S_DEAD;
  S.addWork(S.ax+6,S.az-6,.5,0);let hb=-1,hd=1e9;(S.H||[]).forEach(function(h,k){const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<hd){hd=d;hb=k}});if(hb>=0)S.H[hb].looted=1;
  for(let k=0;k<6;k++)S.addZombie(S.ax+35+k*2,S.az+40,k%3,ST.Z_IDLE,false,false);window._T={w:w,m:m,hb:hb};return JSON.stringify({homens:S.nS,caido:w,morto:m,casa:hb,dist:Math.round(hd)})})()`));
await p.waitForTimeout(7000);   // a tropa assenta na formação (e os infectados parados não andam muito)
if(LUTA){console.log('luta:',await ev(`(function(){const S=kS,ST=CampSim.ST;let c=0;for(let k=0;k<14;k++){const a=S.gf+Math.PI*(k/14-.5),d=12+Math.random()*7;if(S.addZombie(S.ax+Math.sin(a)*d,S.az+Math.cos(a)*d,k%3,ST.Z_CHASE,false,false)>=0)c++}return c})()`));await p.waitForTimeout(3500);console.log('no meio da luta:',await ev('JSON.stringify({ameaca:kAmeaca,luta:kFight})'))}
const ficha=()=>ev(`(function(){const S=kS,ST=CampSim.ST,o=[];for(let i=0;i<S.nS;i++){if(S.sdrv[i])continue;const a=kAppOf(i),t=S.traco(i);
  o.push({chave:[S.snm[i],S.ssn[i],S.sor[i],S.sage[i],S.snac[i]].join('-'),k:S.kind[i],s8:S.sec8[i],nome:kNome(i),pat:kPat(i),idade:S.sage[i],anos:S.syr[i],set:S.sset[i],
    cabelo:Array.from(a).map(function(v){return +v.toFixed(4)}).join(','),traco:t.map(function(v){return +v.toFixed(3)}).join(','),abates:S.skl[i],rif:S.srif[i],
    caido:S.ss[i]===ST.S_DOWN?1:0,morto:S.ss[i]>=ST.S_DYING?1:0,x:S.sx[i]+kOx,z:S.sz[i]+kOz})}
  const W=(S.works||[]).map(function(w){return [Math.round(w[0]+kOx),Math.round(w[1]+kOz),w[3]]}),Z=[];for(let i=0;i<S.nZ;i++)if(S.zs[i]<ST.Z_DYING&&!S.zin[i])Z.push([S.zx[i]+kOx,S.zz[i]+kOz]);
  const L=(S.H||[]).filter(function(h){return h.looted}).map(function(h){return [Math.round(h.x+kOx),Math.round(h.z+kOz)]});
  return JSON.stringify({o:o,W:W,Z:Z,L:L,cam:[kTx+kOx,kTz+kOz],ax:[S.ax+kOx,S.az+kOz],prog:Math.round(kProg),kills:S.kills,form:S.form})})()`);
const A=JSON.parse(await ficha());
console.log('salvo:',await ev(`(function(){const ok=kSalva(kS,'Teste');const G=kSalvoLe();return JSON.stringify({ok:ok,s:G&&G.s,homens:G&&G.vivos,kb:Math.round(JSON.stringify(G).length/1024)})})()`));
await p.close();p=await ctx.newPage();ouve(p);await abre();await p.evaluate(()=>{document.querySelector('#mn-main [data-a="continuar"]').click()});await ready();await p.waitForTimeout(1500);
const B=JSON.parse(await ficha());
console.log('depuração:',await ev(`(function(){const G=kSalvoLe(),H=(kMap.half||K_RH)-6;let fora=0;(G.zb||[]).forEach(function(q){const x=q[0]-kOx,z=q[1]-kOz;if(Math.abs(x)>H||Math.abs(z)>H)fora++});return JSON.stringify({zb:(G.zb||[]).length,fora:fora,half:kMap.half,ox:kOx,oz:kOz,nZ:kS.nZ,vivos:(function(){let n=0;for(let i=0;i<kS.nZ;i++)if(kS.zs[i]<CampSim.ST.Z_DYING)n++;return n})()})})()`));
const campos=['k','s8','nome','pat','idade','anos','set','cabelo','traco','abates','rif','caido','morto'],dif={};let ex=[],dm=[];const porK={};B.o.forEach(function(b){(porK[b.chave]=porK[b.chave]||[]).push(b)});
A.o.forEach(function(a){const L=porK[a.chave];if(!L||!L.length){dif.sumiu=(dif.sumiu||0)+1;if(ex.length<8)ex.push('sumiu: '+a.nome);return}const b=L.shift();
  campos.forEach(function(c){if(String(a[c])!==String(b[c])){dif[c]=(dif[c]||0)+1;if(ex.length<8)ex.push(a.nome+' '+c+': '+a[c]+' -> '+b[c])}});if(!a.morto)dm.push(Math.hypot(a.x-b.x,a.z-b.z))});
dm.sort(function(x,y){return x-y});const q=f=>dm.length?dm[Math.floor((dm.length-1)*f)].toFixed(2):'-';
console.log('homens antes',A.o.length,'depois',B.o.length,'| diferenças por campo:',JSON.stringify(dif));if(ex.length)console.log(ex.join('\n'));
console.log('distância de cada homem ao lugar salvo (m): mediana',q(.5),'90%',q(.9),'máx',q(1),'| companhia',Math.hypot(A.ax[0]-B.ax[0],A.ax[1]-B.ax[1]).toFixed(2),'| câmera olha a',Math.hypot(B.cam[0]-B.ax[0],B.cam[1]-B.ax[1]).toFixed(1),'m da companhia');
console.log('obras antes',JSON.stringify(A.W),'depois',JSON.stringify(B.W));console.log('casas revistadas antes',JSON.stringify(A.L),'depois',JSON.stringify(B.L));
const zd=A.Z.map(function(a){let m=1e9;B.Z.forEach(function(b){m=Math.min(m,Math.hypot(a[0]-b[0],a[1]-b[1]))});return m});console.log('infectados fora das casas antes',A.Z.length,'depois',B.Z.length,'| achados a menos de 3 m do lugar salvo:',zd.filter(function(d){return d<3}).length);
console.log('abates da companhia',A.kills,'->',B.kills,'| estrada',A.prog,'->',B.prog,'| formação',A.form,'->',B.form);
if(FIG)await p.screenshot({path:FIG});
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
