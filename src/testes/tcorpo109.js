// v109 (navegador, Hougoumont sozinho): O CORPO FICA ONDE CAIU? O pelotão I guarnece o castelo (térreo e andar de cima); N infectados
// nascem diante da porta. No fim conta os corpos por casa e andar, compara a altura em que a página os desenha com o piso, e tira
// fotos do castelo. Também confere os feridos do começo (todos do 95º). Uso: OUT=exp109/corpo N=40 T=120 node rel/tcorpo109.js
const {chromium}=require('playwright'),fs=require('fs');const OUT=process.env.OUT||'exp109/corpo',N=+(process.env.N||40),CASA=process.env.CASA||'castelo de Hougoumont';
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(()=>{window.FSQ_HG=1});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
console.log('feridos no começo:',await ev(`(function(){const S=kS,ST=CampSim.ST,R={};for(let i=0;i<S.nS;i++)if(S.ss[i]===ST.S_DOWN){const k='nação '+S.snac[i]+' pelotão '+S.sec8[i]+' figura '+S.sset[i];R[k]=(R[k]||0)+1}return JSON.stringify(R)+' | total de homens '+S.nS})()`));
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kFortDica=2;1');
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);S.events.length=0;kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(5);await ev('kCap2.t=99999;1');
console.log(await ev(`(function(){const S=kS;let hi=-1;for(let k=0;k<S.H.length;k++)if(S.H[k].nome==='${CASA}')hi=k;window.__hi=hi;const h=S.H[hi];S.man=-1;S.sel=0;const n=S.garrison(hi);S.sel=-1;return 'casa '+h.nome+': mandados '+n})()`));
await bloco(60);await ev('kCap2.fim=true;1');
console.log(await ev(`(function(){const S=kS,hi=window.__hi,h=S.H[hi],d=h.d[0];if(${+(process.env.SO_CIMA||0)})for(let i=0;i<S.nS;i++){if(S.sgar[i]&&S.shs[i]===hi&&S.sup[i]>=1)continue;if(i===S.cap){S.sx[i]+=400;S.slx[i]+=400;continue}S.ss[i]=CampSim.ST.S_DEAD;S.sin[i]=0;S.sgar[i]=0;S.shs[i]=-1}let n=0;for(let k=0;k<${N};k++){const a=k*2.4,r=2.5+(k%6)*.9,zi=S.addZombie(d.x+d.nx*(4+r)+Math.cos(a)*r*.5,d.z+d.nz*(4+r)+Math.sin(a)*r*.5,k%K_ZT.length,CampSim.ST.Z_IDLE,k%3===0,0);if(zi>=0)n++}if(${+(process.env.SEM_MUN||0)})S.ammo=0;window.__c0=S.nC;return 'infectados postos '+n+', corpos antes '+S.nC})()`));
const conta=()=>ev(`(function(){const S=kS,hi=window.__hi,h=S.H[hi],ST=CampSim.ST;let viv=0,hc=0,hb=0;for(let i=0;i<S.nZ;i++)if(S.zs[i]<ST.Z_DYING)viv++;for(let i=0;i<S.nS;i++)if(S.sgar[i]&&S.shs[i]===hi&&S.ss[i]<ST.S_DOWN){if(S.sup[i]>=1)hc++;else hb++}
  const R={inf:{terreo:0,escada:0,cima:0,fora:0},hom:{terreo:0,escada:0,cima:0,fora:0}};let erro=0,dentroSemCasa=0;for(let c=window.__c0;c<S.nC;c++){const q=S.ckind[c]===0?R.inf:R.hom;if(S.cin[c]!==hi+1){q.fora++;const dx=S.cx[c]-h.x,dz=S.cz[c]-h.z;if(Math.abs(dx*h.c-dz*h.s)<h.hx-.4&&Math.abs(dx*h.s+dz*h.c)<h.hz-.4)dentroSemCasa++;continue}const u=S.cup[c];if(u>=.99)q.cima++;else if(u>0)q.escada++;else q.terreo++;
    if(kDeadOn[c]){const y=kDead.P[c*3+1],y0=kHin(hi+1)+u*K_ANDAR;if(Math.abs(y-y0)>.6)erro++}}
  return JSON.stringify({vivos:viv,homensCima:hc,homensBaixo:hb,corpos:R,dentroDaCasaSemMarca:dentroSemCasa,alturaErrada:erro,andarAVista:kCimaV[hi]})})()`);
const foto=async(n,half)=>{await ev(`(function(){const S=kS,h=S.H[window.__hi];kPan=null;kTx=h.x;kTz=h.z;kHalfT=kHalf=${half||7};return 1})()`);await p.waitForTimeout(2600);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);phaseEl.hidden=true;kToastT=0;kMaoDS=null;kMaoDT=0;1');await p.evaluate(()=>{const d=document.getElementById('kdlg');if(d)d.hidden=true});await p.waitForTimeout(300);await p.screenshot({path:OUT+'/'+n+'.jpg',type:'jpeg',quality:90})};
let f=0;for(let t=10;t<=+(process.env.T||120);t+=10){await bloco(10);await p.waitForTimeout(500);const r=await conta();console.log('t',t,r);const j=JSON.parse(r);if(f<2&&(j.corpos.inf.cima+j.corpos.hom.cima>0)){f++;await foto('cima_'+f)}if(!j.vivos)break}
await foto('fim');
// tira os homens do andar de cima da vista: os corpos de cima têm de sumir com o andar
console.log('só o térreo à vista:',await ev(`(function(){const S=kS,hi=window.__hi;for(let i=0;i<S.nS;i++)if(S.sin[i]===hi+1&&S.sup[i]>.5){S.sx[i]+=300;S.slx[i]+=300;S.sin[i]=0;S.shs[i]=-1;S.sgar[i]=0;S.sup[i]=0}return 1})()`));
await bloco(.2);await foto('terreo');console.log(await conta());
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
