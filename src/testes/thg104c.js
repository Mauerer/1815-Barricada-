// v104 (navegador): AS CASAS DE HOUGOUMONT POR DENTRO. Para cada casa: as janelas (postos, em cima ou embaixo), os vãos do térreo
// (jw), as portas e a escada, nas coordenadas da fazenda; depois manda guarnecer cada casa com o pelotão mais perto e mede, a cada
// 5 s, onde está cada um dos mandados (estado, andar, distância ao posto). Uso: node rel/thg104c.js [PAGE=real.html] [T=45]
const {chromium}=require('playwright');
const T=+(process.env.T||45);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
await ev(`(function(){const V=kCap2.V;window.__uv=function(x,z){const dx=x-V[0],dz=z-V[1];return [+(dx*HG_C-dz*HG_S).toFixed(2),+(-dx*HG_S-dz*HG_C).toFixed(2)]};return 1})()`);
const H=await evj(`kS.H.map(function(h,hi){return {hi:hi,nome:h.nome,c:__uv(h.x,h.z),posts:h.posts.map(function(q){return __uv(q.x,q.z).concat([q.alto])}),jw:h.jw.map(function(d){return __uv(d.x,d.z)}),portas:h.d.map(function(d){return __uv(d.x,d.z).concat([d.open])}),esc:h.esc?[__uv(h.esc[0],h.esc[1]),__uv(h.esc[2],h.esc[3])]:null,ob:h.ob}})`);
H.forEach(h=>console.log(JSON.stringify(h)));
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
// cada casa recebe gente do pelotão mais perto (como o jogador faria: escolhe o pelotão e toca na casa)
console.log('mandados:',JSON.stringify(await evj(`(function(){const S=kS,R=[];S.H.forEach(function(h,hi){let bk=-1,bd=1e9;for(let k=0;k<S.nSec;k++){if(k===S.rifSec)continue;const d=Math.hypot(S.sax[k]-h.x,S.saz[k]-h.z);if(d<bd){bd=d;bk=k}}
  const o=S.sel,om=S.man;S.sel=bk;S.man=-1;const n=S.garrison(hi);S.sel=o;S.man=om;R.push([hi,bk,n])});return R})()`)));
for(let t=5;t<=T;t+=5){await bloco(5);
  const r=await evj(`(function(){const S=kS,R={};for(let i=0;i<S.nS;i++){if(S.shs[i]<0||!S.sgar[i]||S.ss[i]>=CampSim.ST.S_DYING)continue;const h=S.H[S.shs[i]],q=h.posts[S.spost[i]],k=S.shs[i];(R[k]=R[k]||[]).push([__uv(S.sx[i],S.sz[i]),S.sst[i],+S.sup[i].toFixed(2),q?+Math.hypot(S.sx[i]-q.x,S.sz[i]-q.z).toFixed(2):-1,q?q.alto:-1,S.sin[i]])}return R})()`);
  const res=Object.keys(r).map(k=>{const L=r[k];const ok=L.filter(x=>x[3]>=0&&x[3]<.5).length;return 'casa'+k+': '+ok+'/'+L.length+' no posto'+(t%15===0||t===T?' '+JSON.stringify(L.filter(x=>!(x[3]>=0&&x[3]<.5))):'')});
  console.log('t+'+t,res.join(' | '))}
// a saída: todas as guarnições saem (como o botão Ocupar tocado de novo na casa); quanto demoram a sair e a voltar à fila
await ev('(function(){const S=kS;S.H.forEach(function(h,hi){if(S.garrisonN(hi))S.ungarrison(hi)});return 1})()');
for(let t=5;t<=40;t+=5){await bloco(5);const r=await evj(`(function(){const S=kS;let dentro=0,naCasa=0,longe=0;const L=[];for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_DYING)continue;if(S.sin[i]){dentro++;L.push(__uv(S.sx[i],S.sz[i]).concat([S.sst[i],+S.sup[i].toFixed(2),S.shs[i]]))}if(S.shs[i]>=0)naCasa++;else if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])>2)longe++}return {dentro:dentro,grupoCasa:naCasa,longeDaVaga:longe,quem:L.slice(0,6)}})()`);
  console.log('saída +'+t+'s',JSON.stringify(r))}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
