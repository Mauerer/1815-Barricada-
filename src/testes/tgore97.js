// v97: O SANGUE NAS FINALIZAÇÕES. Na campanha (navegador como no celular deitado), põe um soldado de cada classe numa
// finalização (o fuzileiro na "Perna e nuca", o pioneiro na "Rasteira e finalização" e no "Crava e arranca", o sargento na
// "Perna e nuca" do espontão, o oficial no corte que degola) com um infectado na frente, e grava quadro a quadro (relógio falso,
// 1/30 s por quadro). Conta as gotas e as manchas de sangue em cada instante e grava um vídeo curto de cada uma.
// Uso: node rel/tgore97.js [cenas separadas por vírgula]  -> rel/gore97/<cena>/ (quadros), rel/gore97/<cena>.mp4
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const CENAS={fuzileiro:[0,1],pioneiro_rasteira:[3,0],pioneiro_crava:[3,2],sargento:[2,2],degola:[-1,0],pioneiro_braco:[3,1]};
const IDS=(process.argv[2]||Object.keys(CENAS).join(',')).split(','),W=916,H=412,FPS=30;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}};
await p.clock.install();
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading&&!kLoadOn'),null,{timeout:300000});await p.waitForTimeout(3000);
const limpa=`(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kIntroDone=true;kPause=false;kDicaArr=true;kFortDica=2;kTabDica=1;const S=kS;S.zLimpa();S.man=-1;S.sel=-1;kGrpLimpa();kSelM=false;kArm=null;kMaoDemo=null;kMaoDS=null;S.fire=false;kUi();kAvOff=true;kBarkLivre=function(){return false};kDica93=function(){};return 1})()`;
await ev(limpa);
await p.clock.pauseAt(await p.evaluate(()=>Date.now())+500);
await ev('(function(){window._NR=0;const r=kRender;kRender=function(){if(window._NR)return;return r.apply(this,arguments)};return 1})()');
let QT=0;
async function passo(grava,arq){const ms=Math.round((QT+1)*1000/FPS)-Math.round(QT*1000/FPS);QT++;if(grava){await ev('_NR=1;1');await p.clock.runFor(ms-16);await ev('_NR=0;1');await p.clock.runFor(16);await p.screenshot({path:arq,type:'jpeg',quality:90})}else{await ev('_NR=1;1');await p.clock.runFor(ms)}}
fs.mkdirSync('rel/gore97',{recursive:true});const R={};
let NC=0;for(const id of IDS){const [K,f]=CENAS[id];const off=(NC++)*9-18;const dir='rel/gore97/'+id;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
  await ev(limpa);for(let q=0;q<20;q++)await passo(false);
  // o soldado da classe K, 7 m à frente da companhia, olhando para a frente; o infectado no lugar do golpe
  const KK=K>=0?K:await evj(`(function(){const S=kS;for(const k of [1,4,5])for(let j=0;j<S.nS;j++)if(S.sfc[j]===k&&j!==S.cap)return k;return 1})()`);
  const ini=await evj(`(function(){const S=kS,ST=CampSim.ST;let i=-1;for(let j=0;j<S.nS;j++)if(S.sfc[j]===${KK}&&j!==S.cap&&S.ss[j]<ST.S_PIN&&!S.sdrv[j]&&!S.sin[j]){i=j;break}if(i<0)return {erro:'sem soldado da classe ${KK}'};
    const FL=CampSim.FIN[${KK}],F0=FL[${f}],g=S.gf,ox=S.ax+Math.sin(g)*7+Math.cos(g)*${off},oz=S.az+Math.cos(g)*7-Math.sin(g)*${off};S.sx[i]=ox;S.sz[i]=oz;S.sf[i]=g;S.smv[i]=0;
    const zi=S.addZombie(ox+Math.sin(g)*3,oz+Math.cos(g)*3,0,ST.Z_IDLE,0,0);if(zi<0)return {erro:'sem infectado'};
    const D=F0[4],X=F0[5]||0,Fw=[Math.sin(g),Math.cos(g)];S.ss[i]=ST.S_MELEE;S.st[i]=0;S.stg[i]=zi;S.sfin[i]=${f}+1;S.zs[zi]=ST.Z_FIN;S.zt[zi]=0;S.ztg[zi]=i;
    S.zx[zi]=ox+Fw[0]*D+Fw[1]*X;S.zz[zi]=oz+Fw[1]*D-Fw[0]*X;S.zf[zi]=g+Math.PI;kPan=null;kTx=(ox+S.zx[zi])/2;kTz=(oz+S.zz[zi])/2;kHalfT=3.4;kHalf=3.4;
    window._GI=i;window._GZ=zi;return {i:i,zi:zi,TE:F0[1],HT:F0[2],dk:F0[3],nome:kFinScene(kUnit(${KK},false).u,F0[0]).nome}})()`);
  if(!ini||ini.erro){console.log(id,'ERRO',JSON.stringify(ini));continue}
  const n=Math.round((ini.TE+1.6)*FPS),L=[];
  for(let k=0;k<n;k++){await passo(true,dir+'/f'+String(k).padStart(4,'0')+'.jpg');
    const st=await evj(`(function(){const S=kS,G=kG;return [+(S.st[_GI]||0).toFixed(2),S.ss[_GI],S.sfin[_GI],S.zs[_GZ],G?G.n:-1,G?G.sn:-1,G?G.pool.length:-1,kBloodN]})()`);L.push(st)}
  // quando houve sangue novo (gotas no ar)
  const picos=[];for(let k=1;k<L.length;k++){if(L[k][4]>L[k-1][4]+2)picos.push((k/FPS).toFixed(2)+'s:+'+(L[k][4]-L[k-1][4]))}
  R[id]={nome:ini.nome,HT:ini.HT,TE:ini.TE,dk:ini.dk,manchas:L[L.length-1][5],pocas:L[L.length-1][6],jorros:picos.join(' ')};
  console.log(id,'|',ini.nome,'| HT',ini.HT.toFixed(2),'TE',ini.TE.toFixed(2),'| manchas',L[L.length-1][5],'| jorros',picos.join(' '));
  try{execFileSync('ffmpeg',['-y','-v','error','-framerate',String(FPS),'-i',dir+'/f%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-vf','scale=916:412:flags=lanczos,pad=ceil(iw/2)*2:ceil(ih/2)*2','rel/gore97/'+id+'.mp4'])}catch(e){console.log('ffmpeg',e.message)}
  await ev(`(function(){const S=kS;S.zLimpa();S.ss[_GI]=CampSim.ST.S_FORM;S.sfin[_GI]=0;return 1})()`)}
fs.writeFileSync('rel/gore97/resumo.json',JSON.stringify(R,null,1));
console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
