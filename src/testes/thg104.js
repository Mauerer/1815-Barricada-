// v104 (navegador): DIAGNÓSTICO DA DEFESA DE HOUGOUMONT. Hougoumont sozinho (FSQ_HG), a conversa pulada. Mede:
//  - a posição inicial: pelotões, canhões (distância à entrada mais perto), casas (janelas, quem guarda);
//  - ocupar as casas: cada pelotão manda gente para a casa mais perto; quantos chegam à janela em 25 s e quantos travam;
//  - nas ondas, a cada 10 s: tiros com muro entre o atirador e o alvo, infectados parados sem conseguir andar (e onde),
//    soldados travados longe da vaga, ataques aos artilheiros.
// Grava prints em OUT. Uso: OUT=exp104/diag ONDAS=3 node rel/thg104.js
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.env.OUT||'exp104/diag',ONDAS=+(process.env.ONDAS||3),BLOCOS=+(process.env.BLOCOS||40),SEMOCUPA=!!process.env.SEMOCUPA;
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(700)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
// funções de apoio na página: coordenadas da fazenda (u ao longo, v através) e o registro do que acontece a cada passo
await ev(`(function(){window.__uv=function(x,z){const V=kCap2.V,dx=x-V[0],dz=z-V[1];return [+(dx*HG_C-dz*HG_S).toFixed(1),+(-dx*HG_S-dz*HG_C).toFixed(1)]};
  const S=kS,ST=CampSim.ST;window.__D={tiros:0,tirosMuro:0,tirosCasa:0,pos:[],zp:new Float32Array(2*S.zx.length),zt:new Float32Array(S.zx.length),sp:new Float32Array(2*S.sx.length),stt:new Float32Array(S.sx.length),zPresos:[],sPresos:[],artAtac:0};
  const st0=S.step;S.step=function(dt){st0.call(S,dt);const D=__D;
    for(let i=0;i<S.nS;i++)if(S.ss[i]===ST.S_FIRE&&S.st[i]===0&&S.stg[i]>=0){const z=S.stg[i];D.tiros++;if(S.muroEntre(S.sx[i],S.sz[i],S.zx[z],S.zz[z]))D.tirosMuro++;if(S.fogoBarrado(S.sx[i],S.sz[i],S.zx[z],S.zz[z]))D.tirosCasa++}
    for(const e of S.events){if(e[0]===8||e[0]===10){for(const g of S.guns){if(Math.hypot(g.x-e[1],g.z-e[2])<5){D.artAtac++;break}}}}};
  return 1})()`);
console.log('posição inicial:',JSON.stringify(await evj(`(function(){const S=kS,ST=CampSim.ST,R={secoes:[],canhoes:[],casas:[]};
  for(let k=0;k<S.nSec;k++){let n=0;for(let i=0;i<S.nS;i++)if(S.sec[i]===k&&S.ss[i]<ST.S_DYING)n++;R.secoes.push({k:k,nome:(typeof kSecNome==='function'?kSecNome(k):k),n:n,uv:__uv(S.sax[k],S.saz[k]),form:S.secForm?S.secForm[k]:'',dono:S.secOwn[k]})}
  for(const g of S.guns)R.canhoes.push({uv:__uv(g.x,g.z),f:+(g.f*57.3).toFixed(0)});
  S.H.forEach(function(h,hi){R.casas.push({hi:hi,nome:h.nome||'',uv:__uv(h.x,h.z),janelas:h.posts.length,cima:h.posts.filter(function(p){return p.alto}).length,portas:h.d.length,guarda:S.garrisonN(hi)})});
  return R})()`)));
async function foto(nome,u,v,half,espera){await ev(`(function(){const q=kHg(kCap2.V,${u},${v});kPan=null;kTx=q[0];kTz=q[1];kHalfT=kHalf=${half};return 1})()`);await p.waitForTimeout(espera||3500);await p.screenshot({path:OUT+'/'+nome+'.png'})}
await foto('inicio_geral',45,34,62);await foto('inicio_portao_norte',6,60,14);await foto('inicio_brecha',60,60,16);await foto('inicio_patio',14,40,18);
const bloco=T=>ev('(function(){const S=kS,dt=.05,t0=performance.now();let n=0;for(let q=0;q<'+T+'/dt;q++){S.step(dt);n++;kGuide(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47){kBarCede(S,e[1],e[2],e[4])}});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return Math.round((performance.now()-t0)/n*100)/100})()');
// quem não anda: compara a posição de agora com a de 6 s atrás (infectados andando ou perseguindo; soldados longe da vaga)
const presos=()=>evj(`(function(){const S=kS,ST=CampSim.ST,D=__D,zp=[],sp=[];
  for(let i=0;i<S.nZ;i++){const z=S.zs[i];const vivo=z<ST.Z_DYING&&!S.zin[i]&&(z===ST.Z_WALK||z===ST.Z_CHASE);const ox=D.zp[2*i],oz=D.zp[2*i+1];
    if(vivo&&D.zt[i]>0&&Math.hypot(S.zx[i]-ox,S.zz[i]-oz)<.6)zp.push(__uv(S.zx[i],S.zz[i]).concat([z===ST.Z_CHASE?'c':'a']));D.zp[2*i]=S.zx[i];D.zp[2*i+1]=S.zz[i];D.zt[i]=vivo?1:0}
  for(let i=0;i<S.nS;i++){const s=S.ss[i],ok=s<ST.S_PIN&&!S.sdrv[i]&&!S.sbrd[i]&&s!==ST.S_MELEE,ox=D.sp[2*i],oz=D.sp[2*i+1];let alvo=-1;
    if(S.shs[i]>=0&&S.sgar[i]){const h=S.H[S.shs[i]],q=h.posts[S.spost[i]];if(q)alvo=Math.hypot(S.sx[i]-q.x,S.sz[i]-q.z)}else alvo=Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]);
    if(ok&&D.stt[i]>0&&alvo>1.5&&Math.hypot(S.sx[i]-ox,S.sz[i]-oz)<.3)sp.push(__uv(S.sx[i],S.sz[i]).concat([S.shs[i]>=0?'casa'+S.shs[i]:'s'+S.sec[i],+alvo.toFixed(1)]));D.sp[2*i]=S.sx[i];D.sp[2*i+1]=S.sz[i];D.stt[i]=ok?1:0}
  return {z:zp,s:sp}})()`);
// ocupar as casas: cada casa recebe gente do pelotão com ordem própria mais perto (ou da companhia)
if(!SEMOCUPA){console.log('ocupar:',JSON.stringify(await evj(`(function(){const S=kS,R=[];S.H.forEach(function(h,hi){if(!h.posts.length){R.push([hi,'sem janelas']);return}let bk=-1,bd=1e9;for(let k=0;k<S.nSec;k++){const d=Math.hypot(S.sax[k]-h.x,S.saz[k]-h.z);if(d<bd){bd=d;bk=k}}
    const o=S.sel,om=S.man;S.sel=bk;S.man=-1;const n=S.garrison(hi);S.sel=o;S.man=om;R.push([hi,h.nome||'',bk,n,+bd.toFixed(0)])});return R})()`)));
  await presos();for(let k=0;k<5;k++){await bloco(5);const pr=await presos();if(k>=1)console.log('  ocupando +'+(5*k+5)+'s: soldados travados',pr.s.length,JSON.stringify(pr.s.slice(0,8)))}
  console.log('casas depois de 25 s:',JSON.stringify(await evj(`(function(){const S=kS,R=[];S.H.forEach(function(h,hi){let ja=0,dentro=0,ind=0;for(let i=0;i<S.nS;i++){if(S.shs[i]!==hi||!S.sgar[i])continue;ind++;if(S.sin[i])dentro++;const q=h.posts[S.spost[i]];if(q&&Math.hypot(S.sx[i]-q.x,S.sz[i]-q.z)<.5)ja++}R.push({hi:hi,nome:h.nome||'',mandados:ind,dentro:dentro,naJanela:ja,janelas:h.posts.length})});return R})()`)));
  const H=await evj('kS.H.map(function(h){return __uv(h.x,h.z)})');for(let k=0;k<H.length;k++)await foto('casa'+k,H[k][0],H[k][1],9,4000)}
await ev('if(kCap2.fase===2)kCap2.t=.1;1');
let ondaMax=0;
for(let k=0;k<BLOCOS;k++){await ev('__D.tiros=0;__D.tirosMuro=0;__D.tirosCasa=0;__D.artAtac=0;1');await bloco(10);const pr=await presos();
  const r=await evj(`(function(){const S=kS,ST=CampSim.ST,C=kCap2,D=__D;let viv=0,dentro=0;for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;viv++;const q=__uv(S.zx[i],S.zz[i]);if(!kHgFora(q[0],q[1]))dentro++}
    return {t:Math.round(S.time),onda:C.onda,fase:C.fase,zumbis:viv,noPatio:dentro,homens:S.alive,tiros:D.tiros,comMuro:D.tirosMuro,casaNoMeio:D.tirosCasa,artilheirosAtacados:D.artAtac,canhoes:S.guns.map(function(g){return g.tiros+'/'+g.mortos}).join(' '),over:S.over}})()`);
  console.log(JSON.stringify(r),'| infectados parados:',pr.z.length,JSON.stringify(pr.z.slice(0,6)),'| soldados travados:',pr.s.length,JSON.stringify(pr.s.slice(0,6)));
  if(r.onda>ondaMax){ondaMax=r.onda}
  if(r.onda>=2&&!globalThis.__f2&&r.zumbis>25){globalThis.__f2=1;await foto('onda2_portao_norte',6,60,16);await foto('onda2_brecha',60,60,18);await foto('onda2_patio',14,40,20);await foto('onda2_geral',45,34,62)}
  if(r.over||r.onda>ONDAS)break}
console.log(errs.slice(0,8).join('\n')||'sem erros de página');console.log('pose:',await ev('JSON.stringify(kPoseErr.slice(0,5))'));await b.close()})();
