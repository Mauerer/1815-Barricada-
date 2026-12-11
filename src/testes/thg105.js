// v105 (navegador, Hougoumont sozinho): A BATALHA EM NÚMEROS, sem fotos. Pula a conversa e a preparação, solta as ondas e, a cada
// 10 s: infectados vivos (virais, berradores), quantos subiram muro/sebe (51) e escorregaram (55) no bloco, montes (trechos com 3+),
// infectados dentro dos muros, homens de pé, baixas, tiros, disparos de canhão e o tempo do passo da simulação (ms por passo de
// 50 ms). Uso: node rel/thg105.js [ONDAS=6] [T=600] [DIF=1] [OUT=arquivo.json]
const {chromium}=require('playwright'),fs=require('fs');
const ONDAS=+(process.env.ONDAS||6),TMAX=+(process.env.T||600),DIF=process.env.DIF;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await (await b.newContext({viewport:{width:915,height:412}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.addInitScript(d=>{window.FSQ_HG=1;if(d!==undefined&&d!==null)try{localStorage.setItem('fsq_cfg',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('fsq_cfg')||'{}'),{dif:+d})))}catch(e){}},DIF===undefined?null:DIF);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});
for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500)}
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');
console.log('dificuldade',await ev('CFG.dif'),'ondas',JSON.stringify(await evj('kOndas()')));
await ev(`(function(){const V=kCap2.V;window.__uv=function(x,z){const dx=x-V[0],dz=z-V[1];return [+(dx*HG_C-dz*HG_S).toFixed(2),+(-dx*HG_S-dz*HG_C).toFixed(2)]};window.__c={51:0,55:0,45:0,60:0};window.__ms=0;window.__n=0;return 1})()`);
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){const t0=performance.now();S.step(dt);__ms+=performance.now()-t0;__n++;for(const e of S.events)if(__c[e[0]]!==undefined)__c[e[0]]++;kGuide(dt,S);if(kCap2)kCap2Step(dt,S);S.events.forEach(function(e){const k=e[0];if(k===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}else if(k===47){kBarCede(S,e[1],e[2],e[4])}});S.events.length=0;kObraStep(dt,S);kDlgQ.length=0;if(S.over)break}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(3);await ev('if(kCap2.fase===2)kCap2.t=.1;1');
const H0=await ev('kS.alive');const R=[];let t=0;
while(t<TMAX){await bloco(10);t+=10;
  const r=await evj(`(function(){const S=kS,ST=CampSim.ST;let z=0,v=0,g=0,den=0,pil=0;const P=new Map();for(let i=0;i<S.nZ;i++){if(S.zs[i]>=ST.Z_DYING)continue;z++;if(S.zv[i])v++;if(S.zgr[i])g++;const q=__uv(S.zx[i],S.zz[i]);if(typeof kHgFora==='function'&&!kHgFora(q[0],q[1]))den++;if(S.zpl[i]>0)pil++}
    let anda=0,caca=0,empurra=0,volta=0,maxPn=0;for(let i=0;i<S.nZ;i++){const st=S.zs[i];if(st>=ST.Z_DYING)continue;if(st===ST.Z_WALK)anda++;else if(st===ST.Z_CHASE){caca++;if(S.zmb[i]>=0)empurra++;if(S.zrt[i]>0)volta++}if(S.zpn[i]>maxPn)maxPn=S.zpn[i]}
    const R={t:Math.round(S.time),onda:kCap2.onda,z:z,anda:anda,caca:caca,empurra:empurra,volta:volta,maxPn:maxPn,virais:v,berr:g,dentro:den,noMonte:pil,subiram:__c[51],escorregaram:__c[55],canhao:__c[45],gritos:__c[60],homens:S.alive,tiros:S.shots,msPasso:+(__ms/Math.max(1,__n)).toFixed(2),fim:S.over,venceu:S.won};__c[51]=__c[55]=__c[45]=__c[60]=0;__ms=0;__n=0;return R})()`);
  R.push(r);console.log(JSON.stringify(r));if(r.fim)break;if(r.onda>=ONDAS&&r.z===0)break}
const sub=R.reduce((a,r)=>a+r.subiram,0),esc=R.reduce((a,r)=>a+r.escorregaram,0);
console.log('RESUMO: subiram',sub,'escorregaram',esc,'homens',H0,'->',R.length?R[R.length-1].homens:'?','maior msPasso',Math.max(...R.map(r=>r.msPasso)));
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(R));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
