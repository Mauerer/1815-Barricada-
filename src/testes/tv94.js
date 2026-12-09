// v94 (navegador, como no celular deitado): AS FALAS DE HOUGOUMONT E OS CONHECIDOS DOS ALIADOS.
// estrada: junta franceses e prussianos à companhia; um francês perto de um infectado francês, um prussiano perto de um prussiano e um
// escocês perto de um de casaca vermelha: quem fala, em que língua, e o medo em volta.
// hg: Hougoumont sozinho. A conversa calma (deve ser a de Hougoumont, nunca a de marcha nem a dos corpos), um infectado de casaca
// vermelha perto de um escocês (não deve haver conhecido), um infectado pulando o muro, a barricada estalando, um infectado no pátio e
// o fim de uma luta (deve ser "mais uma… quantas ainda?" e não "acabou").
// Uso: node rel/tv94.js [estrada,hg] [pasta das fotos]
const {chromium}=require('playwright');const fs=require('fs');
const PARTES=(process.argv[2]||'estrada,hg').split(','),OUT=process.argv[3]||'entrega94';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const errs=[];
for(const parte of PARTES){
  const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});if(parte==='hg')await ctx.addInitScript(()=>{window.FSQ_HG=1});
  const p=await ctx.newPage();p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(parte+' ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
  const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}},
    ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
  const espera=async(seg,cond)=>{const t0=+await ev('kS.time');for(let k=0;k<600;k++){await p.waitForTimeout(300);if(cond&&await ev(cond)===true)return true;const t=+await ev('kS.time');if(t-t0>=seg)break}return false};
  const foto=async(nome)=>{await p.screenshot({path:OUT+'/'+nome+'.png'});console.log('  foto',OUT+'/'+nome+'.png')};
  const anota=()=>ev(`(function(){window._F=[];const kb=kBark;kBark=function(S,cat,x,z,q){const r=kb(S,cat,x,z,q);if(r)_F.push([+(kS.time||0).toFixed(1),cat,kBk.ult[cat],kBk.i,kS.snac[kBk.i]|0]);return r};return 1})()`);
  const falas=async(t0)=>(await evj('_F')).filter(q=>q[0]>=t0).map(q=>q[0]+'s '+q[1]+':'+q[2]+' (homem '+q[3]+', '+['escocês','francês','prussiano'][q[4]]+')');
  const pula=()=>ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);if(typeof kTutFim==="function")kTutFim();kIntroDone=true;kAvOff=false;kPause=false;kDlgPause=false;return 1})()');
  if(parte==='estrada'){console.log('== estrada (campanha, 2,6 km)');
    await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
    await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
    await ready();await p.waitForTimeout(2500);await pula();await ev('kStart({s:2600});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(4000);await pula();await ev('kEvs=[];1');await p.waitForTimeout(1500);await anota();
    console.log('  aliados:',await ev(`(function(){const S=kS;[[22,1],[23,1],[24,1],[27,2],[28,2]].forEach(function(r){S.recruit(S.ax+3,S.az+3,S.gf,r[0],r[1],0)});let f=0,pr=0;for(let i=0;i<S.nS;i++){if(S.snac[i]===1)f++;if(S.snac[i]===2)pr++}return f+' franceses, '+pr+' prussianos'})()`));
    await espera(4);await ev('kS.fire=false;kS.halt();1');
    for(const [tz,nome] of [[1,'francês'],[2,'prussiano'],[0,'escocês']]){await ev('kS.zLimpa();kBarkReset();kBk.t=0;kConZ.clear();1');await espera(1.5);const t0=+await ev('kS.time');
      const j=+await ev(`(function(){const S=kS;for(let i=0;i<S.nS;i++)if((S.snac[i]|0)===${tz}&&S.ss[i]<CampSim.ST.S_PIN&&!S.sdrv[i]&&!S.sin[i]&&i!==S.cap)return i;return -1})()`);
      await ev(`(function(){const S=kS,j=${j};window._Z=S.addZombie(S.sx[j]+6,S.sz[j]+3,${tz},CampSim.ST.Z_IDLE,false,false);return 1})()`);
      const m0=+await ev(`(function(){const S=kS;let m=0,n=0;for(let i=0;i<S.nS;i++)if(Math.hypot(S.sx[i]-S.sx[${j}],S.sz[i]-S.sz[${j}])<10){m+=S.sme[i];n++}return m/n})()`);
      let ok=false;for(let k=0;k<50&&!ok;k++){ok=await ev('(function(){kConZ.clear();kBk.t=0;kBk.c={};return kConStep(kS)})()')===true;if(!ok)await p.waitForTimeout(120)}
      const m1=+await ev(`(function(){const S=kS;let m=0,n=0;for(let i=0;i<S.nS;i++)if(Math.hypot(S.sx[i]-S.sx[${j}],S.sz[i]-S.sz[${j}])<10){m+=S.sme[i];n++}return m/n})()`);
      console.log('  '+nome+' (homem '+j+') perto de um infectado do tipo '+tz+': reconheceu',ok,'|',(await falas(t0)).join(', '),'| medo perto',m0.toFixed(2),'->',m1.toFixed(2));
      if(tz===1){await ev(`kTx=kS.sx[${j}]+3;kTz=kS.sz[${j}]+1.5;1`);await p.waitForTimeout(900);await foto('conhecido_frances')}}
    await ctx.close()}
  else if(parte==='hg'){console.log('== hg (Hougoumont sozinho)');
    await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
    await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kCap2&&kCap2.fase>=1'),null,{timeout:300000});for(let k=0;k<6;k++){await pula();await p.waitForTimeout(700)}await anota();
    console.log('  em Hougoumont:',await ev('kNoHG()'),'| fase',await ev('kCap2.fase'),'| chuva',await ev('kChuva'));
    // 1) a conversa calma, cinco vezes
    for(let k=0;k<5;k++){await ev('kBk.mar=.05;kBk.t=0;1');await espera(3)}
    // 2) um infectado de casaca vermelha perto de um escocês: em Hougoumont não deve haver conhecido
    const j=+await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)if(!S.snac[i]&&S.sec8[i]>=0&&S.ss[i]<CampSim.ST.S_PIN&&!S.sin[i])return i;return -1})()');
    await ev(`(function(){const S=kS;S.fire=false;window._Z=S.addZombie(S.sx[${j}]+6,S.sz[${j}]+3,0,CampSim.ST.Z_IDLE,false,false);return 1})()`);
    let con=0;for(let k=0;k<25;k++){if(await ev('(function(){kConZ.clear();kBk.t=0;kBk.c={};return kConStep(kS)})()')===true)con++;await p.waitForTimeout(80)}
    console.log('  conhecido em Hougoumont (25 tentativas):',con);await ev('kS.zLimpa();kS.fire=true;1');
    // 3) um infectado pula o muro (o acontecimento 51) e 4) a barricada estala (48), perto da companhia
    await ev('kBk.t=0;kBk.c={};kS.events.push([51,kS.ax+8,kS.az+4,-1]);1');await espera(1.5);
    await ev('kBk.t=0;kS.events.push([48,kS.ax+6,kS.az-3,2]);1');await espera(1.5);
    // 5) um infectado no pátio
    await pula();await ev('kBk.t=0;kBk.c.hgd=0;kS.fire=false;1');const dz=await evj('(function(){const C=kCap2,S=kS;let q=null;for(let u=40;u<100&&!q;u+=6)for(let v=8;v<60&&!q;v+=6){if(!kHgFora(u,v)){const P=kHgM(C.V,u,v);if(S.navEm(P[0],P[1])>=0)q=P}}if(!q)return null;for(let k=0;k<4;k++)window._Z=S.addZombie(q[0]+k*.8,q[1]+(k%2)*.8,1,CampSim.ST.Z_IDLE,false,false);return q})()');
    console.log('  infectado posto no pátio em',JSON.stringify(dz&&dz.map(v=>+v.toFixed(1))),'| contados dentro logo depois:',await ev('(kHgDentro(kS)||[0])[0]'),'| em casa?',await ev('kS.zin[_Z]'));await ev(`kTx=${dz?dz[0]:0};kTz=${dz?dz[1]:0};1`);
    const tp=+await ev('kS.time');const okp=await espera(12,'_F.some(function(f){return f[1]==="hgd"})');console.log('  "estão no pátio":',okp,'aos',(+await ev('kS.time')-tp).toFixed(1),'s; dentro agora',await ev('(kHgDentro(kS)||[0])[0]'));await p.waitForTimeout(250);await foto('hg_patio');await ev('kS.zLimpa();kS.fire=true;1');
    // 6) o fim de uma luta de 20 s
    await espera(2);await ev('kBk.luta=true;kBk.lt=20;kBk.calmo=0;kBk.t=0;kBk.c.hgo=0;1');await espera(10,'_F.some(function(f){return f[1]==="hgo"||f[1]==="fim"})');
    const F=await evj('_F');const cats={};F.forEach(function(f){cats[f[1]]=(cats[f[1]]||0)+1});
    console.log('  falas por ocasião:',JSON.stringify(cats));console.log('  sequência:',F.map(f=>f[0]+'s '+f[1]+':'+f[2]).join(', '));
    console.log('  conversa de marcha, corpos ou "acabou" em Hougoumont:',F.filter(f=>f[1]==='mar'||f[1]==='cor'||f[1]==='fim'||f[1]==='con').length);
    await ctx.close()}}
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
