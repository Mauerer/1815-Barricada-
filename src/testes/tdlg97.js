// v97: QUAIS FALAS DE DIÁLOGO (caixa com rosto e nome) SAEM SEM VOZ: todas as de K_FALAS, do tutorial e as escritas direto
// nas chamadas kDiz/kConversa; em português e em inglês, e se o arquivo existe
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412}});const p=await ctx.newPage();
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>typeof __ev==='function'&&__ev('typeof kVozArq')==='function',null,{timeout:300000});
const src=fs.readFileSync('boneco/camp_page.js','utf8');const lit=new Set();
src.split('\n').forEach(l=>{if(!/kDiz\(|kConversa\(/.test(l))return;const re=/'((?:[^'\\]|\\.){6,})'/g;let m;while((m=re.exec(l)))lit.add(m[1])});
const R=await evj(`(function(){const out=[],L=${JSON.stringify([...lit])};const arq=function(pt,en){const id=K_VOZ_ID[pt],v=id&&K_VOZ[id];if(!v)return '';const lg=v.indexOf('d')>=0?'de':v.indexOf('f')>=0?'fr':en?(v.indexOf('e')>=0?'en':null):(v.indexOf('p')>=0?'pt':v.indexOf('e')>=0?'en':null);if(!lg)return '';return 'sons/vozes/'+lg+'/'+id+(v.indexOf('g')>=0?'_m':'')+'.mp3'};
  const chk=function(o,t){out.push([o,t,arq(t,false),arq(t,true),K_VOZ_ID[t]||''])};
  for(const k in K_FALAS)(K_FALAS[k]||[]).forEach(function(t){chk('K_FALAS.'+k,t)});(typeof K_TUT!=='undefined'?K_TUT:[]).forEach(function(q){chk('K_TUT',q[0])});
  L.forEach(function(t){if(/[a-zà-ú] [a-zà-ú]/i.test(t)&&!/[{}=;]/.test(t))chk('literal',t)});return out})()`);
if(typeof R==='string'){console.log(R);process.exit(1)}
let n=0;const sem=[];for(const [o,t,pp,pe,id] of R){n++;const okp=pp&&fs.existsSync(pp),oke=pe&&fs.existsSync(pe);if(!okp||!oke)sem.push(`${o} | ${id||'(sem id)'} | pt:${okp?'ok':pp?'FALTA '+pp:'-'} en:${oke?'ok':pe?'FALTA '+pe:'-'} | ${t.slice(0,110)}`)}
console.log('falas conferidas:',n,'| sem voz em alguma língua:',sem.length);console.log(sem.join('\n'));await b.close()})();
