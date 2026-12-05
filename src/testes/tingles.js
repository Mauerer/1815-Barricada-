// v69: o jogo em inglês. Fotografa o menu, as configurações, a abertura (capítulo e fala do capitão), o HUD e a ficha;
// confere textos montados (avisos, contadores, nomes) e lista o que ainda sobrou em português na página. No fim troca o
// idioma pelas configurações e confere que a página volta em português, nas configurações
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:2});
await ctx.addInitScript(()=>{try{if(!sessionStorage.getItem('t-lang')){sessionStorage.setItem('t-lang','1');localStorage.setItem('barricada-cfg2',JSON.stringify({lang:1}))}}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_FILE_NOT_FOUND/.test(m.text()))errs.push('CON '+m.text().slice(0,200))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
const sobra=()=>p.evaluate(()=>{const R=new Set(),PT=/[ãõçáíóúâêôÃÕÇÁÍÓÚÂÊÔ]|\b(de|da|do|dos|das|para|uma|não|os|em|no|na|ao|que|homens|casa|carroça|Toque|Vitória)\b/;
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const e=n.parentElement;if(!e||/SCRIPT|STYLE/.test(e.nodeName))continue;const t=n.data.trim();if(t&&PT.test(t))R.add(t.slice(0,140))}
  document.querySelectorAll('[aria-label],[title]').forEach(e=>{const t=e.getAttribute('aria-label')||e.getAttribute('title');if(t&&PT.test(t))R.add('@'+t.slice(0,140))});return [...R]});
await p.goto('file://'+process.cwd()+'/real.html#menu');await p.waitForTimeout(2500);await p.screenshot({path:'fig/en_menu.png'});
await p.evaluate(()=>{const x=[...document.querySelectorAll('#mn-main button')].find(b=>/Settings/.test(b.textContent));if(x)x.click()});await p.waitForTimeout(700);
await p.screenshot({path:'fig/en_cfg.png'});console.log('menu:',await p.evaluate(()=>[...document.querySelectorAll('#mn-main button,#mn-cfg .grp>span,#mn-cfg button')].map(b=>b.textContent).join(' | ')));
// a campanha com a abertura
await p.goto('file://'+process.cwd()+'/real.html?intro#campanha');await p.waitForTimeout(1500);
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
let cap=0,fala=0;for(let t=0;t<90&&!(cap&&fala>=2);t++){await p.waitForTimeout(500);
  const st=JSON.parse(await ev('JSON.stringify({av:!document.getElementById("kav").hidden&&document.getElementById("kav").classList.contains("on"),dl:!!kDlgC,fim:!!(kDlgC&&kDlgN>=(kDlgC.tt||kDlgC.t).length),a:document.getElementById("kav-a").textContent,c:document.getElementById("kav-c").textContent,n:document.getElementById("kd-name").textContent,t:document.getElementById("kd-txt").textContent})'));
  if(st.av&&!cap){cap=1;await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/en_capitulo.png'});await ev('window.kAvHold=0;1');console.log('capítulo:',st.a,'·',st.c)}
  if(st.dl&&st.fim){fala++;if(fala===1){await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/en_fala.png'});await ev('window.kAvHold=0;1')}console.log('fala:',st.n,'—',st.t);await ev('kDlgNext(false);1')}}
await p.waitForTimeout(1500);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await p.waitForTimeout(800);
// o HUD e a ficha de um soldado
await ev('(function(){const S=kS;let i=-1;for(let k=0;k<S.nS;k++)if(S.kind[k]===0&&S.alive){i=k;break}S.man=i;kMore=true;kUi();return i})()');await p.waitForTimeout(900);
await ev('window.kAvHold=1;1');await p.screenshot({path:'fig/en_ficha.png'});await ev('window.kAvHold=0;1');
console.log('ficha:',await p.evaluate(()=>['kc-rank','kc-name','kc-role','kc-kills','kc-state','kc-d-idade','kc-d-pat','kc-d-func','kc-d-terra'].map(id=>{const e=document.getElementById(id);return e?e.textContent:'-'}).join(' | ')));
// textos montados: avisos e nomes, pela tradução e pelo que o observador escreve na página
const amostras=['Carroça 2: +100 cartuchos (restam 300)','Carroça 1: ninguém perto para descarregar (400 cartuchos, 20 rações)','Ocupar a casa: 3 homens (dois andares)','Revistar a casa: 1 homem','Casa revistada: +12 cartuchos',
  'Prussianos na companhia: +4','Socorrer Angus Fraser','Angus Fraser: atacar','Vitória: Hougoumont · 2 de 3 carroças','A caminho de Ophain','Ophain · 1,2 km','Fuzileiro · vida 2/3','Sargento · 3 anos de serviço','Normandia · 45º de Linha',
  '2º pelotão','III seção','Vitória: a companhia chegou a Hougoumont. Homens 30/32 · Feridos 2 · Cartuchos 900 · Rações 20 · Infectados 120 · 60 qps','Marchar até Merbe-Braine','CAPÍTULO IV','igreja · Braine-l’Alleud',
  'Em Merbe-Braine há centenas de canibais. Não entrem pelas ruas.','À moi! Par ici, les Anglais! (Socorro! Aqui, ingleses!)','45º de Linha. O que sobrou dele.','Altitudes: I 128 m · II 133 m · V 110 m. A campanha já corre sobre este mapa, em escala real: as vias, os bosques e a água são os de hoje (as autoestradas ficam de fora); o traçado de 1815 sai da carta de Ferraris.'];
console.log(await ev('JSON.stringify('+JSON.stringify(amostras)+'.map(tr),null,0)'));
console.log('nomes:',await ev('kNomeP(kS,0,true)+" / "+kNomeP(kS,0,false)'));
await ev('kToast("Carroça 3: +10 rações (restam 40)");1');await p.waitForTimeout(100);console.log('aviso na tela:',await p.evaluate(()=>document.getElementById('phase').textContent));
const S1=await sobra();console.log('sobrou em português ('+S1.length+'):\n  '+S1.join('\n  '));
// as outras abas: cada uma monta os seus botões quando é aberta
for(const ab of ['modelos','gameplay','cenario','mapa']){await p.evaluate(h=>{location.hash='#'+h},ab);await p.waitForTimeout(ab==='mapa'?6000:9000);await p.screenshot({path:'fig/en_'+ab+'.png'});const S2=(await sobra()).filter(t=>S1.indexOf(t)<0);console.log('aba '+ab+', a mais em português ('+S2.length+'):\n  '+S2.join('\n  '))}
// trocar o idioma: volta em português, com as configurações abertas
await p.goto('file://'+process.cwd()+'/real.html#menu');await p.waitForFunction(()=>{try{return __ev('typeof CFG')==='object'&&!!document.querySelector('#mn-main button')}catch(e){return false}},null,{timeout:120000});await p.waitForTimeout(1500);
await p.evaluate(()=>{const x=[...document.querySelectorAll('#mn-main button')].find(b=>/Settings/.test(b.textContent));if(x)x.click()});await p.waitForTimeout(400);
await Promise.all([p.waitForNavigation({timeout:60000}).catch(()=>{}),p.evaluate(()=>{const x=document.querySelector('#mn-cfg [data-k="lang"] button[data-v="0"]');if(x)x.click()})]);
await p.waitForFunction(()=>{try{return __ev('typeof CFG')==='object'&&!!document.querySelector('#mn-cfg .grp>span')}catch(e){return false}},null,{timeout:120000});await p.waitForTimeout(2000);
console.log('depois de trocar:',await p.evaluate(()=>({cfgAberta:!document.getElementById('mn-cfg').hidden,lang:__ev('CFG.lang'),rotulos:[...document.querySelectorAll('#mn-cfg .grp>span')].map(e=>e.textContent).join(',')})).then(JSON.stringify));
await p.screenshot({path:'fig/en_volta_pt.png'});
console.log(errs.join('\n')||'sem erros');await b.close()})();
