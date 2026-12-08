// v90: A MARCHA DE VERDADE COM PILOTO AUTOMÁTICO, à procura de defeitos de comportamento: retardatários (longe da vaga sem tarefa),
// travados (sem andar, longe da vaga), vai-e-volta (o rumo vira mais de 120 graus várias vezes), guarda sem ameaça, infectado
// que chega ao homem sem ninguém atirar nele, e as causas das baixas
const {chromium}=require('playwright');const KM=+(process.argv[2]||1.6);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message+' '+(e.stack||'').split('\n')[1]}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('k-full').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(800);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kPause=true;window.__A={retard:0,trav:0,vaivem:0,guardaVazia:0,semResposta:0,quedas:[],exemplos:[],t:0,abates:0,tiros:0,golpes:0,agarroes:0};window.__H={};return 1})()');
const s0=+await ev('kProg');
for(let perna=0;perna<60;perna++){
  const r=await ev(`(function(){const S=kS,ST=CampSim.ST,A=window.__A,H=window.__H,dt=.05;
    for(let k=0;k<200;k++){
      // o piloto: com infectado a menos de 25 m da companhia, para e deixa atirar; senão, a cada 3 s, manda seguir 60 m pela estrada
      if(k%60===0){let perto=false;for(let q=0;q<S.nZ&&!perto;q++){const zs=S.zs[q];if(zs>=ST.Z_DYING)continue;if(Math.hypot(S.zx[q]-S.ax,S.zz[q]-S.az)<25&&(zs===ST.Z_CHASE||zs===ST.Z_ATK))perto=true}
        if(perto){if(Math.hypot(S.gx-S.ax,S.gz-S.az)>2)S.halt()}else{const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+60));S.sel=-1;S.man=-1;kOrdem(S,q[0]-kOx,q[1]-kOz)}}
      S.step(dt);kGuide(dt,S);kMarchaStep(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}
      S.events.forEach(function(e){const c=e[0];if(c>=24&&c<=29)kEvEvents(S,e);if(c===1||c===9)A.tiros++;if(c===2)A.abates++;if(c===10||c===14){const i=e[4]!==undefined?e[4]:-1;A.quedas.push([Math.round(A.t),c,i>=0?S.kind[i]:-1,i>=0?S.sec[i]:-9,i>=0?S.sown[i]:-1])}});S.events.length=0;kDlgQ.length=0;if(kDlgC)kDlgNext(true);A.t+=dt;
      if(k%10===0){for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st>=ST.S_PIN||S.sdrv[i]||S.sbrd[i])continue;const h=H[i]||(H[i]={lx:S.sx[i],lz:S.sz[i],hd:0,fl:0,tl:0,vv:[]});
          const dS=Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]),livre=!S.sown[i]&&S.shs[i]<0&&st!==ST.S_DRAG&&st!==ST.S_HEAL&&st!==ST.S_BUILD;
          const mx=S.sx[i]-h.lx,mz=S.sz[i]-h.lz,m=Math.hypot(mx,mz);
          if(livre&&dS>12){h.fl+=.5;if(h.fl>10){A.retard+=.5;if(A.exemplos.length<14&&h.fl===10.5)A.exemplos.push('retard i'+i+' k'+S.kind[i]+' st'+st+' dVaga '+dS.toFixed(0)+' t'+Math.round(A.t))}}else h.fl=0;
          if(livre&&dS>3&&m<.2&&st===ST.S_FORM){h.tl+=.5;if(h.tl>4){A.trav+=.5;if(A.exemplos.length<14&&h.tl===4.5)A.exemplos.push('travado i'+i+' st'+st+' dVaga '+dS.toFixed(1)+' t'+Math.round(A.t))}}else h.tl=0;
          if(m>.3){const hd=Math.atan2(mx,mz);if(h.vv.length){const d=Math.abs(((hd-h.vv[h.vv.length-1])%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);if(d>2.1){h.vt=(h.vt||0)+1}}h.vv.push(hd);if(h.vv.length>8)h.vv.shift()}
          h.lx=S.sx[i];h.lz=S.sz[i];
          if(st===ST.S_GUARD){let dm=1e9;for(let q=0;q<S.nZ;q++){if(S.zs[q]>=ST.Z_DYING)continue;const d=Math.hypot(S.zx[q]-S.sx[i],S.zz[q]-S.sz[i]);if(d<dm)dm=d}if(dm>12)A.guardaVazia+=.5}}
        // infectado em cima de alguém (a menos de 2,5 m) sem ninguém apontado para ele nem golpeando
        for(let q=0;q<S.nZ;q++){const zs=S.zs[q];if(zs!==ST.Z_CHASE&&zs!==ST.Z_ATK)continue;let dm=1e9;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DOWN)continue;const d=Math.hypot(S.zx[q]-S.sx[i],S.zz[q]-S.sz[i]);if(d<dm)dm=d}
          if(dm<2.5){let tem=false;for(let i=0;i<S.nS&&!tem;i++)if((S.ss[i]===ST.S_AIM||S.ss[i]===ST.S_MELEE)&&S.stg[i]===q)tem=true;if(!tem)A.semResposta+=.5}}}
      if(S.over)break}
    let vv=0;for(const k in H)if(H[k].vt>=3)vv++;A.vaivem=vv;
    return JSON.stringify({prog:Math.round(kProg),vivos:S.alive,inf:S.zAlive,ev:kEvLog.slice(-2),over:S.over})})()`);
  const o=JSON.parse(r);if(perna%6===0)console.log('perna',perna,r);if(o.over||o.prog>s0+KM*1000)break;
  await p.waitForFunction(()=>__ev('!kGenBusy&&!kBuildQ'),null,{timeout:120000}).catch(()=>{});await p.waitForTimeout(200)}
console.log('RESUMO',await ev('JSON.stringify(window.__A)'));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
