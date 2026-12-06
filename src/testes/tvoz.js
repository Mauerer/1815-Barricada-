// v71: as vozes no jogo. Confere que cada fala com voz aponta para um arquivo que existe (a língua certa, o alemão do
// prussiano e o francês do grito nas duas versões, homem ou mulher pela figura), que a fala pede o arquivo ao começar, que a
// caixa espera a voz acabar, que Pular a corta e que Vozes: Desligadas não toca nada. node rel/tvoz.js [en]
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const EN=process.argv.includes('en');const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:1});
if(EN)await ctx.addInitScript(()=>{try{localStorage.setItem('barricada-cfg2',JSON.stringify({lang:1}))}catch(e){}});
const p=await ctx.newPage();const errs=[],pedidos=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
p.on('request',r=>{const u=r.url();if(u.includes('/sons/vozes/'))pedidos.push(u.split('/sons/vozes/')[1])});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();
// 1) a tabela: todo arquivo que o jogo pode pedir existe
const T=JSON.parse(await ev('JSON.stringify((function(){const o={};for(const pt in K_VOZ_ID){const id=K_VOZ_ID[pt];if(!K_VOZ[id])continue;o[id]=[kVozArq(pt,{s:32}),kVozArq(pt,{s:33})]}return o})())'));
let faltam=[];for(const id in T)for(const a of T[id])if(a&&!fs.existsSync(a))faltam.push(a);
const n=Object.keys(T).length;console.log('falas com voz:',n,'de',await ev('Object.values(K_VOZ_ID).filter(id=>!/^SOL_/.test(id)).length'),'(os comentários dos soldados:',await ev('Object.values(K_BARK).reduce((a,L)=>a+L.filter(q=>q[2]&&q[3]&&q[4]||q[2]).length,0)'),'com voz)','· arquivos que faltam:',faltam.length?faltam.join(' '):'nenhum');
const q=id=>T[id]?T[id].join(' | '):'(sem voz)';
for(const id of ['CAP_ABRE_1','TUT_FIM','FER_1','SGT_1','SGT_GRITO','PRU_1','PRU_3','CIV_1','SOB_2','CAP_R_SOB_2'])console.log('  '+id+':',q(id));
// 2) com o áudio ligado: a fala pede o arquivo, a caixa espera a voz, Pular corta
await ev('SND.unlock();1');await p.waitForTimeout(1500);console.log('áudio:',await ev('SND.ready()'),'· Vozes ligadas:',await ev('CFG.voz'));
await p.waitForFunction(()=>__ev('kIntroDone'),null,{timeout:120000}).catch(()=>{});await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await p.waitForTimeout(800);pedidos.length=0;
await ev('kDiz(["Canibais à frente! Esperem que cheguem perto e atirem."]);1');await p.waitForTimeout(400);
console.log('fala começou:',await ev('kDlgC?(kDlgC.tt||kDlgC.t).slice(0,30):null'),'· pediu:',pedidos.join(' ')||'nada');
let t0=Date.now(),vivo=0,maxT=0;while(Date.now()-t0<12000){const r=JSON.parse(await ev('JSON.stringify({c:!!kDlgC,v:!!(kVozA&&!kVozA.ended),t:kDlgT})'));if(r.v)vivo++;maxT=Math.max(maxT,r.t||0);if(!r.c)break;await p.waitForTimeout(250)}
console.log('voz tocando em',vivo,'amostras; a caixa fechou depois de',((Date.now()-t0)/1000).toFixed(1),'s (texto sozinho: ~6,4 s)');
// uma conversa: o prussiano (alemão) e o capitão; e um sobrevivente mulher
pedidos.length=0;await ev('kConversa([[{n:"Unteroffizier Hartmann",s:30},"Danke, Engländer. Mais uma hora e entravam pelo telhado."],[null,"Entrem na coluna. Atirem quando eu mandar."]],false);1');await p.waitForTimeout(500);
await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(500);console.log('prussiano e capitão: pediu',pedidos.join(' ')||'nada','· a voz do capitão tocando:',await ev('!!(kVozA&&!kVozA.ended)'));
await ev('kDlgQ.length=0;kDlgNext(true);1');await p.waitForTimeout(300);console.log('  depois de Pular, voz parada:',await ev('!kVozA'));
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');pedidos.length=0;
await ev('kConversa([[{n:"Marie Maes",s:33},"Os meus foram para a igreja quando o sino tocou. O sino parou primeiro."]],false);1');await p.waitForTimeout(600);console.log('sobrevivente (mulher): pediu',pedidos.join(' ')||'nada');
await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await p.waitForTimeout(300);
// 3) Vozes: Desligadas
pedidos.length=0;await ev('CFG.voz=0;kDiz(["A roda está consertada. Em frente."]);1');await p.waitForTimeout(800);console.log('desligadas: pediu',pedidos.join(' ')||'nada','· caixa:',await ev('kDlgC?(kDlgC.tt||kDlgC.t):null'));
// 4) os nomes dos civis combinam com a figura
console.log('nomes:',await ev('K_NOMES_F.slice(0,3).join(",")+" / "+K_NOMES_M.slice(0,3).join(",")'));
console.log(errs.join('\n')||'sem erros');await b.close()})();
