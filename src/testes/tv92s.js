// v92 (navegador, como no celular): O SAVE GUARDA CADA SOLDADO (nome, patente, idade, aparência, atributos, abates).
// (base: v91d SALVAR E CONTINUAR. Joga até um ponto, salva (com a formação de marcha ligada e salva antes
// da v91, e as falas da abertura já ditas), fecha o jogo, abre de novo e toca em "Continuar campanha" no menu: onde a companhia
// aparece, se o jogo anda, se a tropa obedece a um toque no chão. Depois o mesmo com um ponto salvo ainda no acampamento.
// Uso: node rel/tv91s.js [s do ponto salvo, padrão 1500] [prefixo das fotos]
const {chromium}=require('playwright');const S0=+(process.argv[2]||1500),FIG=process.argv[3]||'';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});await ctx.addInitScript(()=>{Object.defineProperty(window,'K_TESTE',{get(){return 0},set(){},configurable:false})});
let p=await ctx.newPage();const errs=[];const ouve=pg=>pg.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});ouve(p);
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const abre=async()=>{await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500)};
// 1) uma marcha nova pelo menu (Veterano), a abertura passa; a marcha anda um pouco e uns homens "matam" infectados
await abre();await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
await ev('kStart({s:'+S0+'});1');await p.waitForTimeout(800);await ready();await p.waitForTimeout(2500);await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();return 1})()');
const ficha=()=>ev(`(function(){const S=kS,ST=CampSim.ST,o=[];for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_DYING||S.sdrv[i])continue;const a=kAppOf(i),t=S.traco(i);
  o.push({i:i,k:S.kind[i],s8:S.sec8[i],nome:kNome(i),pat:kPat(i),idade:S.sage[i],anos:S.syr[i],set:S.sset[i],cabelo:Array.from(a).map(function(v){return +v.toFixed(3)}).join(','),traco:t.map(function(v){return +v.toFixed(3)}).join(','),abates:S.skl[i]})}return JSON.stringify(o)})()`);
await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)S.skl[i]=(i*7)%5;return 1})()');
const A=JSON.parse(await ficha());
console.log('salvo:',await ev(`(function(){const ok=kSalva(kS,'Teste');const G=kSalvoLe();return JSON.stringify({ok:ok,s:G&&G.s,homens:G&&G.vivos})})()`));
// 2) fecha e abre o jogo de novo; "Continuar campanha"
await p.close();p=await ctx.newPage();ouve(p);await abre();await p.evaluate(()=>{document.querySelector('#mn-main [data-a="continuar"]').click()});await ready();await p.waitForTimeout(4000);
const B=JSON.parse(await ficha());
const campos=['k','s8','nome','pat','idade','anos','set','cabelo','traco','abates'],dif={};let ex=[];
const porI={};B.forEach(function(b){porI[b.i]=b});
A.forEach(function(a){const b=porI[a.i];if(!b){dif.sumiu=(dif.sumiu||0)+1;return}campos.forEach(function(c){if(String(a[c])!==String(b[c])){dif[c]=(dif[c]||0)+1;if(ex.length<6)ex.push('i'+a.i+' '+c+': '+a[c]+' -> '+b[c])}})});
console.log('homens antes',A.length,'depois',B.length,'| diferenças por campo:',JSON.stringify(dif));console.log(ex.join('\n'));
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
