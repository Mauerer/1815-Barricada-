// o mundo real na página: começo no acampamento, marcha com trocas de janela, marcador no mapa e partida de outro ponto
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,2).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push('CON '+m.text().slice(0,200))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await ready();
console.log('começo:',await ev('JSON.stringify(kDbg())'),'| lugar:',await ev('document.getElementById("kh-place").textContent'),'| infectados a menos de 120 m do acampamento:',await ev('(function(){let n=0;for(let i=0;i<kS.nZ;i++)if(kS.zs[i]<CampSim.ST.Z_DYING&&Math.hypot(kS.zx[i]-kS.ax,kS.zz[i]-kS.az)<120)n++;return n})()'));
await p.waitForTimeout(1500);await p.screenshot({path:'fig/treal_0.png'});
await ev('window.__iv=setInterval(()=>{if(kS.over||!kReady)return;const q=kWP.rotaEm(kProg+25);kS.order(q[0]-kOx,q[1]-kOz);for(let i=0;i<160;i++)kS.step(.05);kTx=kS.ax;kTz=kS.az},1000);1');
await p.waitForTimeout(32000);await ev('clearInterval(__iv);1');const d=JSON.parse(await ev('JSON.stringify(kDbg())'));console.log('marcha:',JSON.stringify(d),d.wins>=2&&d.prog>200?'(andou e trocou de janela)':'(FALHOU)','vivos',await ev('kS.alive'),'longe da vaga',await ev('(function(){let n=0;for(let i=0;i<kS.nS;i++)if(kS.ss[i]<11&&Math.hypot(kS.sx[i]-kS.slx[i],kS.sz[i]-kS.slz[i])>12)n++;return n})()'));
await p.screenshot({path:'fig/treal_1.png'});
// o mapa mostra a companhia; "Marchar a partir de II" recomeça em Ophain
await ev('location.hash="#mapa";1');await p.waitForFunction(()=>window.mapaDbg&&mapaDbg()&&mapaDbg().img,null,{timeout:30000});console.log('no mapa: kPos',await ev('JSON.stringify(kPos().map(Math.round))'));await p.waitForTimeout(500);await p.screenshot({path:'fig/treal_2.png'});
const bt=await p.$$('#mp-info .mp-go button');console.log('botões de partida:',bt.length,await p.evaluate(()=>[...document.querySelectorAll('#mp-info .mp-go button')].map(b=>b.textContent+'@'+b.dataset.s).join(' | ')));
await bt[1].tap();await p.waitForTimeout(800);await ready();await p.waitForTimeout(2500);const d2=JSON.parse(await ev('JSON.stringify(kDbg())'));console.log('de II:',await ev('location.hash'),JSON.stringify(d2),'| lugar:',await ev('document.getElementById("kh-place").textContent'),'| homens',await ev('kS.alive'),Math.abs(d2.prog-3100)<60?'(certo)':'(ERRADO)');
await p.screenshot({path:'fig/treal_3.png'});
// recomeçar ("novo") volta ao mesmo ponto com o mundo no lugar
await ev('kS.kills=5;kStart();1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1200);console.log('recomeço:',await ev('JSON.stringify([kS.kills,kS.alive,Math.round(kProg),kDbg().casas])'));
console.log('fora da tela:',await p.evaluate(()=>document.documentElement.scrollWidth+' de '+innerWidth));
console.log([...new Set(errs)].slice(0,6).join('\n')||'sem erros');await b.close()})();
