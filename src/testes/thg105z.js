// v105: + escalador, encostado num muro e paciência. v104 (navegador): ONDE ESTÃO OS INFECTADOS E OS SOLDADOS EM HOUGOUMONT. Pula a conversa e a preparação, solta uma onda e grava,
// de tantos em tantos segundos, a posição (nas coordenadas da fazenda), o estado e o alvo de cada um, mais os obstáculos e as casas,
// num JSON para desenhar o mapa visto de cima (rel/hgmapa104.py). Uso: OUT=exp104/z.json ONDA=2 T=90 node rel/thg104z.js
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.env.OUT||'exp104/z.json',ONDA=+(process.env.ONDA||2),T=+(process.env.T||90),CADA=+(process.env.CADA||15);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47){kBarCede(S,e[1],e[2],e[4])}});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(5);
const M=await evj(`(function(){const V=kCap2.V,uv=function(x,z){const dx=x-V[0],dz=z-V[1];return [+(dx*HG_C-dz*HG_S).toFixed(2),+(-dx*HG_S-dz*HG_C).toFixed(2)]};window.__uv=uv;
  const ob=kMap.obst.map(function(o){const q=uv(o.x,o.z);return o.r!==undefined?{u:q[0],v:q[1],r:o.r}:{u:q[0],v:q[1],hx:o.hx,hz:o.hz,ry:o.ry,h:o.h}});
  const cs=kMap.casas.map(function(c){const q=uv(c.x,c.z);return {u:q[0],v:q[1],L:c.L,D:c.D,ry:c.ry,nome:c.nome,portas:(c.portas||[]).map(function(d){return uv(d.x,d.z)})}});
  return {V:V,C:HG_C,S:HG_S,ob:ob,casas:cs,anel:K_ANEL,entradas:K_ANEL_IN,guns:kS.guns.map(function(g){return uv(g.x,g.z).concat([g.f])})}})()`);
await ev(`kCap2.onda=${ONDA-1};kCap2.fase=2;kCap2.t=.1;1`);
const snaps=[];let t=0;
while(t<T){await bloco(5);t+=5;if(t%CADA===0){snaps.push(await evj(`(function(){const S=kS,ST=CampSim.ST,NZ=Object.keys(ST).filter(function(k){return k.slice(0,2)==='Z_'}).reduce(function(o,k){o[ST[k]]=k.slice(2);return o},{}),NS=Object.keys(ST).filter(function(k){return k.slice(0,2)==='S_'}).reduce(function(o,k){o[ST[k]]=k.slice(2);return o},{}),Z=[],So=[];
    for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;const j=S.ztg[i],q=__uv(S.zx[i],S.zz[i]);let tg=null;if(j>=0)tg=__uv(S.sx[j],S.sz[j]);Z.push([q[0],q[1],NZ[S.zs[i]]||S.zs[i],S.zin[i]?1:0,tg,j>=0&&S.muroEntre(S.zx[i],S.zz[i],S.sx[j],S.sz[j])?1:0,S.zsur[i]?1:0,S.zrt?+S.zrt[i].toFixed(1):0,S.zpn?S.zpn[i]:0,Math.round(S.zCampo(S.zx[i],S.zz[i])),j>=0?S.sin[j]:-1,S.zpl?+S.zpl[i].toFixed(2):0,S.zass?S.zass[i]:0,S.zmb?(S.zmb[i]>=0?1:0):0,S.zpt?+S.zpt[i].toFixed(1):0])}
    for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING)continue;const q=__uv(S.sx[i],S.sz[i]);So.push([q[0],q[1],NS[S.ss[i]]||S.ss[i],S.sec[i],S.shs[i],S.sin[i]?1:0])}
    return {t:Math.round(S.time),onda:kCap2.onda,Z:Z,So:So,guns:S.guns.map(function(g){return [g.tiros,g.mortos]})}})()`));
    const s=snaps[snaps.length-1];const hist={};s.Z.forEach(z=>{const k=z[2]+(z[3]?'(casa)':'');hist[k]=(hist[k]||0)+1});console.log('t',s.t,'onda',s.onda,'infectados',s.Z.length,JSON.stringify(hist),'| alvo atrás de muro:',s.Z.filter(z=>z[5]).length,'| canhões',JSON.stringify(s.guns))}}
fs.writeFileSync(OUT,JSON.stringify({mapa:M,snaps:snaps}));console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
