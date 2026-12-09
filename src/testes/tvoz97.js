// v97: QUAIS COMENTÁRIOS DOS SOLDADOS SAEM SEM VOZ. Na campanha, com três franceses e três prussianos na companhia, força cada
// ocasião (K_BARK) na boca de um escocês, de um francês e de um prussiano, e anota o texto do balão e o arquivo de voz pedido
// (e se o arquivo existe). Também as respostas (K_BARKR).
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});await p.waitForTimeout(3000);
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kIntroDone=true;kAvOff=false;kPause=true;kS.zLimpa();CFG.voz=1;return 1})()');
// três franceses e três prussianos perto do meio da companhia
const nac=await evj(`(function(){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){x+=S.sx[i];z+=S.sz[i];n++}x/=n;z/=n;const L={0:[],1:[],2:[]};
  for(const nc of [1,2])for(let k=0;k<3;k++){const i=S.recruit(x+k*1.5,z+nc*2,S.gf,true,nc,0,{});if(i>=0)L[nc].push(i)}
  for(let i=0;i<S.nS&&L[0].length<3;i++)if(!S.snac[i]&&S.kind[i]===0&&i!==S.cap)L[0].push(i);return L})()`);
const R=await evj(`(function(){const S=kS,out=[];window._VZ=[];const o=SND.voz;SND.voz=function(pth,g){_VZ.push(pth);return {ended:true,stop:function(){}}};
  const NAC=${JSON.stringify(nac)};for(const cat in K_BARK){for(const nc of [0,1,2]){for(const who of NAC[nc]){kBk.t=0;kBk.c={};kBk.i=-1;if(kBk.el)kBk.el.hidden=true;_VZ.length=0;
      const ok=kBark(S,cat,S.sx[who],S.sz[who],who);if(!ok){out.push([cat,nc,'(não falou)','',S.snac[kBk.i]]);continue}
      out.push([cat,nc,kBk.el.firstChild.textContent,_VZ[0]||'',S.snac[kBk.i]]);break}}}
  // as respostas: o escocês que responde (kBarkResp)
  for(const id in K_BARKR){kBk.t=0;kBk.c={};kBk.i=-1;_VZ.length=0;kBk.rsp={id:K_BARKR[id],de:NAC[0][0]};kBarkResp(S);out.push(['resp:'+K_BARKR[id],0,kBk.i>=0?kBk.el.firstChild.textContent:'(não falou)',_VZ[0]||'',0])}
  SND.voz=o;return out})()`);
let semVoz=0,falta=0;const linhas=[];
for(const [cat,nc,txt,vz,quem] of R){const ex=vz?fs.existsSync(vz):false;const nome=['escocês','francês','prussiano'][nc];
  if(txt==='(não falou)'){linhas.push(`  ${cat} | ${nome}: não falou`);continue}
  if(!vz){semVoz++;linhas.push(`  SEM VOZ: ${cat} | ${nome} (quem falou: ${['escocês','francês','prussiano'][quem|0]}) | ${txt}`)}
  else if(!ex){falta++;linhas.push(`  ARQUIVO FALTA: ${cat} | ${nome} | ${vz}`)}}
console.log('ocasiões testadas:',R.length,'| sem voz:',semVoz,'| arquivo que falta:',falta);console.log(linhas.join('\n'));
console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
