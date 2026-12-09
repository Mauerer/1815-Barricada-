// v93 (navegador): O PONTO SALVO COM AS COISAS NOVAS. Um mordido (antes da febre), um com febre, um veterano com apelido, a
// bandeira do regimento no chão, a do rei com um fuzileiro que a ergueu, uma bandeira perdida, um caído no livro (Dar fim), um
// berrador parado a 40 m. Salva, fecha, abre de novo e "Continuar campanha": compara cada homem pelo nome (tipo, seção, figura,
// mordida, tempo dela, veterano, apelido, contas), as bandeiras no chão e a perdida, o livro e o berrador.
// Uso: node rel/tv93s.js [s do ponto salvo, padrão 2600]
const {chromium}=require('playwright');const S0=+(process.argv[2]||2600);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});
let p=await ctx.newPage();const errs=[];const ouve=pg=>pg.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});ouve(p);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const abre=async()=>{await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500)};
await abre();await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kEvs=[];return 1})()');
console.log('montado:',await ev(`(function(){const S=kS,ST=CampSim.ST,K=CampSim.K,L=[];for(let i=0;i<S.nS;i++)if(S.kind[i]===0&&S.sec8[i]>=0&&S.sec8[i]<8&&S.ss[i]<ST.S_PIN&&!S.snac[i]&&!S.sdrv[i])L.push(i);
  const m1=L[0],m2=L[3],v=L[6],f=L[9];S.morde(m1);S.sinT[m1]=20;S.morde(m2);S.sinT[m2]=S.sinN[m2]+5;S.sinf[m2]=2;
  S.skl[v]=9;kVetS[v]=7;kVetM[v]=2;kVetL[v]=1;S.events.push([2,S.sx[v],S.sz[v],0,v]);
  let rb=-1,rr=-1;for(let i=0;i<S.nS;i++){if(S.kind[i]===K.BAN)rb=i;if(S.kind[i]===K.BN2)rr=i}
  S.soltaBand(rr);const B=S.band[S.band.length-1];S.sx[f]=B.x;S.sz[f]=B.z;
  window._T={m1:m1,m2:m2,v:v,f:f,rb:rb,rr:rr};return JSON.stringify(window._T)})()`));
const esp=async(cond,seg)=>{for(let k=0;k<(seg||40)*4;k++){if(await ev(cond)===true)return true;await p.waitForTimeout(250)}return false};
await ev('kPause=false;1');console.log('o fuzileiro ergueu a do rei:',await esp('kS.band.length===0&&kS.kind[_T.f]===CampSim.K.BN2',40));
console.log('rei erguido por:',await ev(`(function(){const S=kS;return JSON.stringify({band:S.band.length,f:[S.kind[_T.f],S.sec8[_T.f],S.sset[_T.f]],rr:[S.kind[_T.rr],S.sec8[_T.rr]]})})()`));
// a perdida (a do regimento cai e fica longe) e, de novo, a do regimento no chão (a que fica para o ponto salvo); um caído no livro; o berrador
await ev(`(function(){const S=kS,ST=CampSim.ST;S.soltaBand(_T.rb);S.band.forEach(function(b){b.x=S.ax+120;b.z=S.az});return 1})()`);await p.waitForTimeout(1200);
await ev(`(function(){const S=kS,ST=CampSim.ST;let nb=-1;for(let i=0;i<S.nS;i++)if(S.kind[i]===0&&S.sec8[i]>=0&&S.ss[i]<ST.S_PIN&&!S.snac[i]&&i!==_T.m1&&i!==_T.m2&&i!==_T.v&&i!==_T.f){nb=i;break}
  S.kind[nb]=CampSim.K.BAN;S.sset[nb]=6;S.sec[nb]=-1;S.sec8[nb]=-1;S.sfc[nb]=6;S.soltaBand(nb);const B=S.band[S.band.length-1],a=S.gf+Math.PI/2;B.x=S.ax+Math.sin(a)*62;B.z=S.az+Math.cos(a)*62;
  let d=-1;for(let i=S.nS-1;i>=0;i--)if(S.kind[i]===0&&S.sec8[i]>=0&&S.ss[i]<ST.S_PIN&&i!==_T.m1&&i!==_T.m2&&i!==_T.v&&i!==_T.f&&i!==nb){d=i;break}
  S.morde(d);S.darFim(d);_T.nb=nb;_T.d=d;return 1})()`);
console.log('o do Dar fim morreu:',await esp('kS.ss[_T.d]===CampSim.ST.S_DEAD',60));await p.waitForTimeout(500);
await ev(`(function(){const S=kS,ST=CampSim.ST,a=S.gf-Math.PI/2;const g=S.addZombie(S.ax+Math.sin(a)*45,S.az+Math.cos(a)*45,1,ST.Z_IDLE,false,false);if(!S.zgr[g]){S.zgr[g]=1;S.ngr++}_T.g=g;
  for(let i=0;i<S.nZ;i++)if(i!==g&&S.zgr[i]){S.zgr[i]=0}return 1})()`);
await p.waitForTimeout(1000);
const ficha=()=>ev(`(function(){const S=kS,ST=CampSim.ST,o=[];for(let i=0;i<S.nS;i++){if(S.sdrv[i])continue;
  o.push({chave:[S.snm[i],S.ssn[i],S.sor[i],S.sage[i],S.snac[i]].join('-'),nome:kNome(i),k:S.kind[i],s8:S.sec8[i],set:S.sset[i],sinf:S.sinf[i],sinT:Math.round(S.sinT[i]),sinD:Math.round(S.sinD[i]),
    vet:S.svet[i],nick:kNick[i],conta:[kVetS[i],kVetM[i],kVetL[i],kVetE[i]].join(','),abates:S.skl[i],morto:S.ss[i]>=ST.S_DYING?1:0})}
  const Z=[];for(let i=0;i<S.nZ;i++)if(S.zs[i]<ST.Z_DYING&&!S.zin[i]&&S.zgr[i]&&!S.zgD[i])Z.push([Math.round(S.zx[i]+kOx),Math.round(S.zz[i]+kOz)]);
  return JSON.stringify({o:o,band:S.band.map(function(b){return [b.k,Math.round(b.x+kOx),Math.round(b.z+kOz)]}),bperd:S.bperd,livro:kLivro.map(function(e){return e.bp?'bandeira '+e.bp:e.n+' '+e.c}),gr:Z})})()`);
const A=JSON.parse(await ficha());
console.log('antes: bandeiras no chão',JSON.stringify(A.band),'perdidas',A.bperd,'livro',JSON.stringify(A.livro),'berradores',JSON.stringify(A.gr));
console.log('salvo:',await ev(`(function(){const ok=kSalva(kS,'Teste');const G=kSalvoLe();return JSON.stringify({ok:ok,s:G&&G.s,kb:Math.round(JSON.stringify(G).length/1024)})})()`));
await p.close();p=await ctx.newPage();ouve(p);await abre();await p.evaluate(()=>{document.querySelector('#mn-main [data-a="continuar"]').click()});await ready();await p.waitForTimeout(1500);
const B=JSON.parse(await ficha());
console.log('depois: bandeiras no chão',JSON.stringify(B.band),'perdidas',B.bperd,'livro',JSON.stringify(B.livro),'berradores',JSON.stringify(B.gr));
const campos=['k','s8','set','sinf','sinT','sinD','vet','nick','conta','abates','morto'],dif={};let ex=[];const porK={};B.o.forEach(function(b){(porK[b.chave]=porK[b.chave]||[]).push(b)});
A.o.forEach(function(a){const L=porK[a.chave];if(!L||!L.length){dif.sumiu=(dif.sumiu||0)+1;if(ex.length<10)ex.push('sumiu: '+a.nome);return}const b=L.shift();
  campos.forEach(function(c){if(String(a[c])!==String(b[c])&&!(c==='sinT'&&Math.abs(a[c]-b[c])<=2)){dif[c]=(dif[c]||0)+1;if(ex.length<10)ex.push(a.nome+' '+c+': '+a[c]+' -> '+b[c])}})});
console.log('homens antes',A.o.length,'depois',B.o.length,'| diferenças por campo:',JSON.stringify(dif));if(ex.length)console.log(ex.join('\n'));
const espec=A.o.filter(function(o){return o.sinf||o.vet||o.k===6||o.k===7}).map(function(o){const b=B.o.find(function(q){return q.chave===o.chave});return o.nome+' k'+o.k+' s8 '+o.s8+' inf'+o.sinf+' vet'+o.vet+' nick'+o.nick+' -> '+(b?'k'+b.k+' s8 '+b.s8+' inf'+b.sinf+' vet'+b.vet+' nick'+b.nick:'?')});
console.log(espec.join('\n'));
await p.waitForTimeout(6000);console.log('6 s depois de voltar: bandeiras no chão',await ev('kS.band.length'),'| porta-bandeiras',await ev('(function(){const S=kS,L=[];for(let i=0;i<S.nS;i++)if((S.kind[i]===6||S.kind[i]===7)&&S.ss[i]<CampSim.ST.S_DYING)L.push(S.kind[i]+":"+i);return L.join(" ")})()'),'| panos no mapa',await ev('kBandM.size'));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
