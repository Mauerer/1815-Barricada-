// v75: (1) os comentários contextuais: quem fala é quem está na situação (tiro falhado, recarga com eles perto, o ferido no
// chão, a casa revistada); (2) os gritos: na voz e na língua de quem grita (arquivo pedido existe), com intervalo mínimo;
// (3) as falas do capitão que perderam o sentido não são ditas; (4) os civis salvos sobem nas carroças (figura sentada)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutOn=false;kAvOff=false;1');await p.mouse.click(450,200);await p.waitForTimeout(800);
await ev('window.__v=[];const v0=SND.voz;SND.voz=function(a,g){__v.push(a);return {ended:true,stop:function(){}}};const g0=SND.grito;SND.grito=function(a,g){__v.push("G:"+a);return true};1');
// (1)
const r1=await ev(`JSON.stringify((function(){const S=kS,ST=CampSim.ST,o={};const fr=[];for(let i=0;i<S.nS;i++)if(i!==S.cap&&S.sec8[i]>=0)fr.push(i);const a=fr[3],c=fr[10];
  kBk.t=0;kBk.c={};__v.length=0;S.events.length=0;S.events.push([40,S.sx[a],S.sz[a],0,a]);kBarkStep(.1,.1,S);o.falha={quem:kBk.i,certo:kBk.i===a,voz:__v[0]||null};
  kBk.t=0;kBk.c={};__v.length=0;S.events.length=0;S.events.push([13,S.sx[c],S.sz[c],1,40]);kBarkStep(.1,.1,S);o.casa_cartuchos={voz:__v[0]||null,balao:document.getElementById("kbark").textContent};
  kBk.t=0;kBk.c={};__v.length=0;S.events.length=0;const st=S.ss[c];S.ss[c]=ST.S_DOWN;kBk.sc=0;const R=Math.random;Math.random=function(){return .01};try{kBarkStep(.1,.1,S)}finally{Math.random=R}o.ferido={quem:kBk.i,certo:kBk.i===c,voz:__v[0]||null};S.ss[c]=st;S.events.length=0;return o})())`);
console.log('(1) contextuais:',r1);
// (2)
const r2=JSON.parse(await ev(`JSON.stringify((function(){const S=kS,o=[];for(const nac of [0,2,1]){let i=-1;for(let k=0;k<S.nS;k++)if(k!==S.cap&&S.sec8[k]>=0){i=k;break}const sv=S.snac[i];S.snac[i]=nac;__v.length=0;for(const k in kGrT)delete kGrT[k];
    const r=kGrito(S,"gr_cai",i,S.sx[i],S.sz[i]);const r2=kGrito(S,"gr_cai",i,S.sx[i],S.sz[i]);o.push({nac:nac,toca:r,logoDepois:r2,arq:__v[0]||null});S.snac[i]=sv}return o})())`));
r2.forEach(q=>{q.existe=q.arq?fs.existsSync(q.arq.replace(/^G:/,'')):false});console.log('(2) gritos:',JSON.stringify(r2));
// (3)
const r3=await ev(`JSON.stringify((function(){const S=kS,ST=CampSim.ST;kDlgQ.length=0;kDlgC=null;delete kSaid.pin;let j=0;while(j<S.nS&&(j===S.cap))j++;kFala("pin",false,[S.sx[j],S.sz[j]],false,function(){return S.ss[j]===ST.S_PIN});const fila=kDlgQ.length;kDlgStep(.05,S);const disse=!!kDlgC;const de_novo=!kSaid.pin;
  kDlgQ.length=0;kDlgC=null;delete kSaid.mor;kFala("mor",false,null);kDlgQ[0].q0-=9000;kDlgStep(.05,S);const velha=!!kDlgC;kDlgQ.length=0;kDlgC=null;kDlgEnd(true);return {pin_na_fila:fila,pin_dito_sem_ninguem_preso:disse,pin_volta_a_valer:de_novo,mor_velha_dita:velha}})())`);
console.log('(3) falas que perderam o sentido:',r3);
// (4)
await ev('kEvs=[{s:kProg-1,t:"civis",on:false}];kDirT=0;1');await p.waitForTimeout(1500);
let emb=null;for(let k=0;k<70;k++){await ev('(function(){const S=kS;for(let i=0;i<20;i++){S.step(.05);kGuide(.05,S);if(kWag)kWagStep(.05,S);S.events.forEach(function(e){if(e[0]===41){window.__e41=(window.__e41||[]).concat([[e[3],e[4],S.pset[e[3]]]]);const w=S.W[e[4]].w;if(w&&w.alive){kSenta(w,S.pset[e[3]]);kCivEmb=true}}});S.events.length=0}return 1})()');
  emb=JSON.parse(await ev('JSON.stringify(kWag.map(function(w){return {vivo:w.alive,lugares:w.pasL,sentados:w.pas.length}}))'));if(emb.reduce((a,w)=>a+w.sentados,0)>=2)break;await p.waitForTimeout(150)}
console.log('    depuração:',await ev(`JSON.stringify((function(){const S=kS,o=[];for(let p=0;p<S.nP;p++)if(S.pk[p]===1&&S.ps[p]<8)o.push({info:S.pinfo[p],ps:S.ps[p],d:Math.round(Math.hypot(S.px[p]-S.ax,S.pz[p]-S.az)),alvo:Math.round(Math.hypot(S.px[p]-S.ptx[p],S.pz[p]-S.ptz[p])),pdt:+S.pdt[p].toFixed(1),pmv:S.pmv[p],nat:S.pnat[p],pos:[Math.round(S.px[p]),Math.round(S.pz[p])],t:[Math.round(S.ptx[p]),Math.round(S.ptz[p])]});return {gente:o,W:S.W.map(function(w){return [w.alive,w.pasL,w.bf===undefined?'sem bf':[Math.round(w.bx),Math.round(w.bz2),+w.bf.toFixed(2)]]})}})())`));
console.log('    e41:',await ev('JSON.stringify([window.__e41||null,kPoseErr.slice(-3)])'));console.log('(4) civis nas carroças:',JSON.stringify(emb),'· civis ainda a pé:',await ev('(function(){let n=0;for(let p=0;p<kS.nP;p++)if(kS.pk[p]===1&&kS.ps[p]<8)n++;return n})()'));
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kDlgEnd(true);const w=kWag.find(function(w){return w.pas.length});if(w){kTx=w.bx-Math.sin(w.bf)*1.5;kTz=w.bz2-Math.cos(w.bf)*1.5;kHalfT=3.2}return 1})()');await p.waitForTimeout(2500);await p.screenshot({path:'fig/civ_carroca.png'});
const sv=await ev('JSON.stringify((function(){kSalva(kS,"teste");const G=kSalvoLe();return G.wag.map(function(q){return q[4]})})())');console.log('    salvo (figuras por carroça):',sv);
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
