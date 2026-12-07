// v82: por onde os infectados entram na fazenda? Roda as ondas sem barricadas do jogador e anota onde cada um cruzou os muros
const {chromium}=require('playwright');const fs=require('fs');const T=+(process.argv[2]||260),OUT=process.argv[3]||'fig/v82_entradas.png';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForFunction(()=>__ev('!!kCap2&&kCap2.fase>=2'),null,{timeout:300000});
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kPause=true;kCap2.t=0;window.__in={};window.__e=[];1');
const bloco=T=>ev(`(function(){const S=kS,dt=.05,ST=CampSim.ST;for(let q=0;q<${T}/dt;q++){S.step(dt);kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.length=0;kDlgQ.length=0;if(q%5===0){const V=kCap2.V;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING){delete window.__in[i];continue}const dx=S.zx[i]-V[0],dz=S.zz[i]-V[1],u=dx*HG_C-dz*HG_S,v=-dx*HG_S-dz*HG_C;
    const den=(u>28.6&&u<109.6&&v>-.4&&v<67.6)||(u>-.6&&u<=28.6&&v>6.4&&v<69.2);if(den&&!window.__in[i]){window.__in[i]=1;window.__e.push([Math.round(u*2)/2,Math.round(v*2)/2,Math.round(S.time)])}else if(!den&&window.__in[i]===undefined)window.__in[i]=0}}if(S.over)break}if(kDlgC)kDlgNext(true);return Math.round(S.time)})()`);
for(let k=0;k<T/20;k++){const t=await bloco(20);console.log('t',t,'entradas',await ev('window.__e.length'),'onda',await ev('kCap2.onda'),'vivos',await ev('kS.zAlive'),'homens',await ev('kS.alive'))}
const E=JSON.parse(await ev('JSON.stringify(window.__e)'));const H={};E.forEach(e=>{const k=Math.round(e[0]/3)*3+','+Math.round(e[1]/3)*3;H[k]=(H[k]||0)+1});
console.log('por onde (u,v em passos de 3 m):',Object.entries(H).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x[0]+' ×'+x[1]).join(' | '));console.log('primeiras:',JSON.stringify(E.slice(0,14)));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
