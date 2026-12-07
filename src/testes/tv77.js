// v77: formação por pelotão, formação de marcha que volta ao tocar na companhia, disciplina de fogo, corpo dos soldados,
// pausa, percurso no minimapa e Continuar campanha no menu
const {chromium}=require('playwright');
(async()=>{const S0=+(process.argv[2]||3350);const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(1000);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kEvs=[];kTutOn=false;kPause=false;1');
const limpa=()=>ev('(function(){const S=kS;for(let i=0;i<S.nZ;i++)if(S.zs[i]<CampSim.ST.Z_DYING)S.zs[i]=CampSim.ST.Z_DEAD;return 1})()');await limpa();
const bloco=T=>ev('(function(){const S=kS,dt=.05;for(let q=0;q<'+T+'/dt;q++){S.step(dt);kGuide(dt,S);kMarchaStep(dt,S);if(kWag)kWagStep(dt,S);S.events.length=0;kDlgQ.length=0}if(kDlgC)kDlgNext(true);return 1})()');
await bloco(6);
// (1) formação de um pelotão só
await p.click('#kros button[data-s="0"]').catch(()=>ev('kSelPel(0);1'));await p.waitForTimeout(200);
await p.click('#kform button[data-f="quadrado"]');await p.waitForTimeout(200);await bloco(14);
console.log('(1) pelotão I em quadrado:',await ev(`JSON.stringify((function(){const S=kS,c=S.secAnc(0),fa=[0,0,0,0];let n=0,dm=0;for(let i=0;i<S.nS;i++){if(S.sec[i]!==0||S.ss[i]>=CampSim.ST.S_PIN||S.sown[i])continue;n++;const q=Math.round(((S.srt[i]%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/(Math.PI/2))%4;fa[q]++;dm+=Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])}
  return {sform:[S.sform[0],S.sform[1]],form:S.form,faces:fa,erroMedio:+(dm/n).toFixed(2),botoes:Array.from(document.querySelectorAll('#kform button')).filter(b=>b.offsetParent).map(b=>b.dataset.f+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(' ')}})())`));
await p.screenshot({path:'fig/v77_quadrado_pel.png'});
// pelotão II segue em linha com a companhia; fileiras só no II
await p.click('#kros button[data-s="1"]').catch(()=>ev('kSelPel(1);1'));await p.click('#kfil button[data-n="3"]');await bloco(4);
console.log('    fileiras: companhia',await ev('kS.ranks'),'· II',await ev('kS.sfil[1]'),'· I',await ev('kS.sfil[0]'));
// (2) formação de marcha: monta, salva, um pelotão sai sozinho, tocar na companhia faz voltar
await p.click('#kros button.cia').catch(()=>ev('kSelCia();1'));await ev('kS.rejoin();kS.setForm("coluna");1');await bloco(6);
await ev(`(function(){const S=kS,A=kRotaS(S.ax,S.az),w=kWag.map(function(w){return kWagS(w)});const P=function(s,l){const R=kWP.rotaEm(s);return [R[0]-kOx+R[3]*l,R[1]-kOz-R[2]*l]};
  kWagHold=Math.max.apply(null,w);S.sel=0;let q=P(A[0]+25,0);S.order(q[0],q[1]);S.sel=1;q=P(Math.min.apply(null,w)-14,0);S.order(q[0],q[1]);S.sel=-1;return 1})()`);
await bloco(40);await p.click('#kform button[data-f="salvar"]');await p.waitForTimeout(300);
const F=JSON.parse(await ev('JSON.stringify(kMarcha.F)'));console.log('(2) salva:',JSON.stringify(F.sec),'· carroças',JSON.stringify(F.wag),'· aviso:',await ev('phaseEl.textContent'));
await ev(`(function(){const S=kS;S.sel=0;S.order(S.ax+18,S.az-18);S.sel=-1;return 1})()`);await bloco(12);
const fora=await ev('JSON.stringify({solto:Array.from(kS.secSolto.slice(0,2)),marcha:kMarcha.on,II_preso:kS.secOwn[1]})');
await p.click('#kros button.cia').catch(()=>ev('kSelCia();1'));await p.waitForTimeout(200);console.log('    pelotão I mandado sozinho:',fora,'→ tocar na companhia:',await ev('JSON.stringify({solto:Array.from(kS.secSolto.slice(0,2)),aviso:phaseEl.textContent})'));
await bloco(30);console.log('    de volta à vaga (I):',await ev('(function(){const S=kS,A=kRotaS(S.ax,S.az),c=S.secAnc(0),q=kRotaS(c[0],c[1]);return Math.round(q[0]-A[0])+" m (salvo "+kMarcha.F.sec[0][0]+")"})()'));
await p.click('#kform button[data-f="linha"]');await p.waitForTimeout(200);console.log('    Linha para a companhia: marcha',await ev('kMarcha.on'),'· presos',await ev('Array.from(kS.secOwn.slice(0,2)).join("")'));
await p.click('#kform button[data-f="marcha"]');await bloco(3);console.log('    Marcha de novo: marcha',await ev('kMarcha.on'),'· presos',await ev('Array.from(kS.secOwn.slice(0,2)).join("")'));
await ev('kMarchaLiga(kS,false,true);kS.rejoin();kS.setForm("linha");kS.setRanks(2);1');await bloco(10);
// (3) disciplina de fogo: um infectado só, vindo de frente
await limpa();const zi=await ev(`(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)];const i=S.addZombie(S.ax+F[0]*24,S.az+F[1]*24,0,CampSim.ST.Z_CHASE||3,0,0);S.zsp&&(S.zsp[i]=.9);return i})()`);
console.log('(3) um infectado a 24 m:',await ev(`JSON.stringify((function(){const S=kS,ST=CampSim.ST,zi=${zi};let maxAim=0,tiros0=S.shots,prim=null,t=0;for(let q=0;q<900&&S.zs[zi]<ST.Z_DYING;q++){S.step(.05);t+=.05;S.events.length=0;let a=0;for(let i=0;i<S.nS;i++)if(S.ss[i]===ST.S_AIM&&S.stg[i]===zi)a++;if(a>maxAim)maxAim=a;if(prim===null&&S.shots>tiros0)prim=+Math.hypot(S.zx[zi]-S.ax,S.zz[zi]-S.az).toFixed(1)}
  return {morto:S.zs[zi]>=ST.Z_DYING,tiros:S.shots-tiros0,maxApontando:maxAim,primeiroTiroA:prim,segundos:+t.toFixed(1)}})())`));
// (4) o corpo dos soldados: pares a menos de 45 cm depois de formar
await limpa();await bloco(8);console.log('(4) pares colados (< 0,45 m):',await ev(`(function(){const S=kS;let n=0,m=0;for(let i=0;i<S.nS;i++)for(let j=i+1;j<S.nS;j++){if(S.ss[i]>=CampSim.ST.S_PIN||S.ss[j]>=CampSim.ST.S_PIN||S.sin[i]||S.sin[j]||S.sdrv[i]||S.sdrv[j])continue;m++;if(Math.hypot(S.sx[i]-S.sx[j],S.sz[i]-S.sz[j])<.45)n++}return n+" de "+m})()`));
// (5) pausa
await p.click('#k-pz');await p.waitForTimeout(300);console.log('(5) pausa:',await ev('JSON.stringify({pausa:kPause,quadro:!document.getElementById("kpausa").hidden,t:document.getElementById("kp-t").textContent,s:document.getElementById("kp-s").textContent})'));
await p.screenshot({path:'fig/v77_pausa.png'});
await p.click('#kpausa button[data-o="salvar"]');await p.waitForTimeout(200);console.log('    Salvar:',await ev('document.getElementById("kp-ok").textContent'),'·',await ev('(function(){const G=kSalvoLe();return G?G.lug+" "+G.vivos:"nada"})()'));
await p.click('#kpausa button[data-o="seguir"]');await p.waitForTimeout(200);console.log('    Continuar: pausa',await ev('kPause'),'quadro',await ev('!document.getElementById("kpausa").hidden'));
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(100);
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(400);
console.log('    depois do segundo plano: pausa',await ev('kPause'),'· quadro à vista',await ev('!document.getElementById("kpausa").hidden'));await p.click('#kpausa button[data-o="seguir"]');
// (6) percurso
await p.click('#kmini');await p.waitForTimeout(2500);console.log('(6) percurso:',await ev('JSON.stringify({aberto:!document.getElementById("krota").hidden,pausa:kPause,texto:document.getElementById("kr-s").textContent,img:kRotaImgOk})'));
await p.screenshot({path:'fig/v77_percurso.png'});await p.click('#krota');await p.waitForTimeout(300);console.log('    fechou:',await ev('document.getElementById("krota").hidden'),'· pausa',await ev('kPause'));
// HUD com os nomes da formação
await p.screenshot({path:'fig/v77_hud.png',clip:{x:500,y:290,width:415,height:122}});
// (7) menu
await ev('location.hash="#menu";1');await p.waitForTimeout(2500);console.log('(7) menu:',await ev('JSON.stringify(Array.from(document.querySelectorAll("#mn-main>button")).filter(b=>!b.hidden).map(b=>b.textContent.trim()))'));
await p.screenshot({path:'fig/v77_menu.png'});
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
