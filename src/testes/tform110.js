// v110 (navegador, campanha): O BOTÃO DA FORMAÇÃO E A VELOCIDADE, COM TOQUES DE VERDADE. Abre o leque, escolhe Quadrado (a companhia
// muda, o leque fecha, o botão passa a dizer Quadrado), troca as fileiras (o leque fica aberto), fecha tocando no jogo, e troca a
// velocidade no botão do alto. Depois repete a leitura dos nomes em inglês. Uso: node rel/tform110.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});let falhas=0;const ok=(n,c,x)=>{if(!c)falhas++;console.log((c?'ok   ':'FALHA ')+n+(x!==undefined?' → '+x:''))};
for(const lang of [0,1]){const ctx=await b.newContext({viewport:{width:859,height:386},hasTouch:true,isMobile:true,deviceScaleFactor:3});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
  await p.addInitScript(l=>{try{const c=JSON.parse(localStorage.getItem('barricada-cfg2')||'{}');c.lang=l;c.tut=0;localStorage.setItem('barricada-cfg2',JSON.stringify(c))}catch(e){}},lang);
  const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
  await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'real.html')+'?intro#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{if(!document.body.classList.contains('kfull'))document.getElementById('k-full').click()});
  await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!!kS'),null,{timeout:300000});
  for(let k=0;k<8;k++){await ev('kDlgNext(false);kDlgNext(false);1');await p.waitForTimeout(400)}await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim&&kTutFim();kTutAlvo(null);1');await p.waitForTimeout(800);
  const lb=id=>p.evaluate(id=>{const e=document.getElementById(id);return e?(e.querySelector('.lb')||e).textContent:null},id),leq=()=>p.evaluate(()=>document.body.classList.contains('kleq')),vis=sel=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&r.width>10&&r.height>10},sel);
  console.log('--- '+(lang?'inglês':'português'));
  if(lang){ok('nome do botão da formação',/Column|Line|Square|March/.test(await lb('k-form')),await lb('k-form'));ok('botões do alto',true,[await lb('k-pz'),await lb('k-velc'),await lb('k-esc'),await lb('k-menu'),await lb('k-ajuda')].join(' | '));await ctx.close();continue}
  const f0=await ev('kS.form');ok('formação no começo e nome do botão',true,f0+' / '+await lb('k-form'));
  ok('leque fechado no começo; Quadrado escondido',!(await leq())&&!(await vis('#kform button[data-f="quadrado"]')));
  await p.tap('#k-form');await p.waitForTimeout(300);ok('toque no botão abre o leque; Quadrado à vista',(await leq())&&(await vis('#kform button[data-f="quadrado"]')));
  await p.tap('#kform button[data-f="quadrado"]');await p.waitForTimeout(400);ok('Quadrado: a companhia muda',(await ev('kS.form'))==='quadrado',await ev('kS.form'));ok('o leque fecha',!(await leq()));ok('o botão diz Quadrado',(await lb('k-form'))==='Quadrado',await lb('k-form'));
  await p.tap('#k-form');await p.waitForTimeout(300);const r0=await ev('kS.ranks');await p.tap('#kfil button[data-n="3"]');await p.waitForTimeout(300);ok('três fileiras',(await ev('kS.ranks'))===3,r0+' → '+await ev('kS.ranks'));ok('o leque continua aberto para as fileiras',await leq());
  await p.tap('#kform button[data-f="linha"]');await p.waitForTimeout(300);ok('Linha de volta; leque fechado',(await ev('kS.form'))==='linha'&&!(await leq()));await p.tap('#kfil button[data-n="2"]').catch(()=>{});
  await p.tap('#k-form');await p.waitForTimeout(300);await p.touchscreen.tap(430,200);await p.waitForTimeout(400);ok('toque no jogo fecha o leque',!(await leq()));
  await ev('kS.setRanks(2);kUi();1');
  const v0=await ev('kVel');await p.tap('#k-velc');await p.waitForTimeout(300);ok('a velocidade troca no botão do alto',(await ev('kVel'))!==v0,v0+' → '+await ev('kVel')+' ('+await lb('k-velc')+')');await ev('kVel=1;kUi();1');
  ok('Fogo e Correr ainda trocam',await (async()=>{const a=await ev('kS.run');await p.tap('#k-correr');await p.waitForTimeout(200);const c=await ev('kS.run');await p.tap('#k-correr');return a!==c})());
  await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await p.waitForTimeout(600);await ev('kDlgQ.length=0;if(kDlgC)kDlgNext(true);1');await p.waitForTimeout(300);await p.tap('#k-pz');await p.waitForTimeout(1200);ok('a pausa abre e conta os abates',/abates/.test(await p.evaluate(()=>document.getElementById('kp-s').textContent)),await p.evaluate(()=>document.getElementById('kp-s').textContent)+' | '+await ev('[kPause,kDlgPause,kRotaOn,kReady,kLoadOn,document.getElementById("kpausa").hidden].join()'));
  console.log(errs.slice(0,4).join('\n')||'sem erros de página');await ctx.close()}
console.log(falhas?('FALHAS: '+falhas):'tudo certo');await b.close();process.exit(falhas?1:0)})();
