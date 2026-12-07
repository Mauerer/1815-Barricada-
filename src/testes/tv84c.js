// v84 (campanha): o cartão do pioneiro, a marcha correndo (fôlego), os avisos da IA e a fala com resposta
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(1500);
console.log('cartão do pioneiro:',await ev('JSON.stringify({existe:!!kRos.pio,n:kRos.pioCt?kRos.pioCt.textContent:null})'));
await p.click('#kros button.pio');await p.waitForTimeout(600);console.log('escolhido:',await ev('JSON.stringify({man:kS.man,pio:kS.man>=0&&kS.kind[kS.man]===3,ia:kEl("kc-ia").textContent,painel:kEl("kprep").hidden})'));
await p.waitForTimeout(2500);await p.screenshot({path:'fig/v84_c1_cartao.png'});
await p.click('#k-barr');console.log('armada na campanha:',await ev('JSON.stringify({fort:kFort,chip:!kEl("kprep-b").hidden,painel:!kEl("kprep").hidden,go:kEl("kprep-go").hidden})'));
console.log('obra na campanha:',await ev(`(function(){const S=kS;kObraPede(S,S.ax+4,S.az+3,0,0);const n=kObras.length;kFort=null;for(let q=0;q<700;q++){S.step(.05);kObraStep(.05,S);S.events.forEach(function(e){if(e[0]===7){kWork(e[1],e[2],e[3],e[4]);kObraFeita(e[1],e[2])}});S.events.length=0}return JSON.stringify({pedidas:n,fila:kObras.length,obras:S.works.length})})()`));
// correr 80 s pela estrada
console.log('corrida:',await ev(`(function(){const S=kS;S.run=true;let w=0,t57=0;for(let q=0;q<80*20;q++){const r=kWP.rotaEm(Math.min(kWP.total-5,kProg+40));if(q%40===0)kOrdem(S,r[0]-kOx,r[1]-kOz,undefined);S.step(.05);kGuide(.05,S);S.events.forEach(function(e){if(e[0]===57){t57++;kIaEv(S,e)}});S.events.length=0}for(let i=0;i<S.nS;i++)if(S.swd[i])w++;S.run=false;return JSON.stringify({semFolego:w,ev57:t57,vivos:S.alive,aviso:phaseEl.textContent.slice(0,60)})})()`));
// a fala com resposta
console.log('fala:',await ev(`(function(){const S=kS;kIntroDone=true;kAvOff=false;kDlgQ.length=0;while(kDlgC)kDlgNext(true);kBarkReset();kBk.t=0;const R=Math.random;Math.random=function(){return .1};const ok=kBark(S,'mar',S.ax,S.az);Math.random=R;const a=kBk.el?kBk.el.firstChild.textContent:'';const rsp=kBk.rsp?kBk.rsp.id:null,de=kBk.i;kBk.vt=0;kBk.a=null;kBarkStep(.1,.1,S);kBk.rw=1;kBarkStep(.1,.5,S);return JSON.stringify({ok:ok,fala:a,resposta:rsp,quem:de,respondeu:kBk.i,texto:kBk.el?kBk.el.firstChild.textContent:''})})()`));
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
