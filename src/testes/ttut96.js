// v96 (navegador, como no celular deitado): O TUTORIAL QUE MOSTRA. Começa a campanha no acampamento, põe o tutorial do capitão e
// faz cada passo com toques de dedo de verdade (eventos de toque do navegador), no lugar que a mãozinha mostra; tira um print por
// passo (com a mãozinha no meio do gesto) e confere se a fala avança. No caminho: o "Ver como" (abre a Ajuda no vídeo do passo),
// a Ajuda com a lista de assuntos e as dicas com a mãozinha na hora do uso (o primeiro ferido, o mordido).
// Uso: node rel/ttut96.js [pasta dos prints, padrão rel/ttut96]
const {chromium}=require('playwright'),fs=require('fs');
const OUT=process.argv[2]||'rel/ttut96';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const cdp=await ctx.newCDPSession(p);
const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x),evj=async x=>{const r=await ev('JSON.stringify('+x+')');try{return JSON.parse(r)}catch(e){return r}},
  ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:Math.round(q[0]),y:Math.round(q[1])}))});
// o toque: começo e fim juntos (com o navegador de teste lento, um quadro demorado no meio faria o jogo ler um toque longo)
const tap=async q=>{await Promise.all([touch('touchStart',[q]),touch('touchEnd',[])]);await p.waitForTimeout(350)};
const drag=async(P,Q,hold)=>{await touch('touchStart',[P]);await p.waitForTimeout(hold?450:80);const n=14;for(let k=1;k<=n;k++){await touch('touchMove',[[P[0]+(Q[0]-P[0])*k/n,P[1]+(Q[1]-P[1])*k/n]]);await p.waitForTimeout(35)}
  await p.waitForTimeout(90);await touch('touchEnd',[]);await p.waitForTimeout(350)};
const centro=async sel=>evj(`(function(){const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return r.width>1?[r.left+r.width/2,r.top+r.height/2]:null})()`);
const mao=async()=>evj(`(function(){const e=document.getElementById('kmao');if(!e||e.hidden)return null;const d=e.querySelector('.km-d').getBoundingClientRect(),t=e.querySelector('.km-t');return {x:Math.round(d.left),y:Math.round(d.top),w:Math.round(d.width),txt:t.style.display==='none'?'':t.textContent,k:kMaoK}})()`);
// espera a mãozinha chegar a um momento do gesto (u segundos dentro do ciclo de c segundos)
const fase=async(u,c)=>{const t=await ev('(performance.now()-kMaoT0)/1000');if(typeof t!=='number')return;let w=(u-(t%c)+c)%c;if(w<.15)w+=c;await p.waitForTimeout(Math.round(w*1000))};
const shot=async n=>{await p.screenshot({path:OUT+'/'+n+'.png'})};
await p.goto('file://'+process.cwd()+'/real.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelector('#mn-main [data-a="campanha"]').click()});await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelector('#mn-dif [data-d="1"]').click()});
await ready();await p.waitForTimeout(3000);
// sem a abertura (o teste começa direto no tutorial), sem infectados por perto, com as falas ligadas
await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kIntroDone=true;kAvOff=false;kPause=false;kS.zLimpa();CFG.tut=1;kUi();return 1})()');await p.waitForTimeout(1500);
await ev('(function(){window._FORA=[];const o=kDlgStep;kDlgStep=function(dt,S){if(kDlgC&&!kDlgC.tut&&_FORA[_FORA.length-1]!==kDlgC.t)_FORA.push(kDlgC.t);return o(dt,S)};return 1})()');await ev('kTutQueue();1');
const N=await ev('K_TUT.length'),res=[];
res.push('corpo: '+await ev('document.body.className')+' | casas a menos de 250 m: '+await ev('(function(){const S=kS;return S.H.filter(function(h){return !h.looted&&Math.hypot(h.x-S.ax,h.z-S.az)<250}).map(function(h){return Math.round(Math.hypot(h.x-S.ax,h.z-S.az))}).sort(function(a,b){return a-b}).slice(0,5).join(",")})()'));
const espera=async(i,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){const r=await evj(`[kDlgC&&kDlgC.t===K_TUT[${i}][0],kDlgC?kDlgN>=(kDlgC.tt||kDlgC.t).length:false]`);if(r[0]&&r[1])return true;await p.waitForTimeout(150)}return false};
const passou=async(i,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){const r=await ev(`!(kDlgC&&kDlgC.t===K_TUT[${i}][0])`);if(r===true)return true;await p.waitForTimeout(150)}return false};
for(let i=0;i<N;i++){
  const q=await evj(`K_TUT[${i}]`),k0=q[4],nome=String(i).padStart(2,'0')+'_'+(q[4]||'fim');
  if(!await espera(i,25000)){res.push(nome+': A FALA NÃO APARECEU (fala atual: '+await ev('kDlgC?kDlgC.t:"nenhuma"')+')');break}
  {const t0=Date.now();while(Date.now()-t0<3000&&q[4]&&!(await ev("!!document.getElementById('kmao')&&!document.getElementById('kmao').hidden")))await p.waitForTimeout(200)}
  await p.waitForTimeout(300);if(i===0)res.push('caixa de fala: '+JSON.stringify(await evj(`(function(){const r=document.getElementById('kdlg').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)})()`)));const a=await evj(`(function(){const a=kMaoAlvo(${JSON.stringify(q[4])});return a&&{g:a.g,p0:a.p0,p1:a.p1||null}})()`);
  if(k0==='carro')res.push('carroça: '+await ev(`(function(){const c=kTutCarro();if(!c)return 'sem carroça';const p=kMaoMundo(c[0],c[1],1);if(!p)return 'fora da tela';const e=document.elementFromPoint(p[0],p[1]);return p.map(Math.round)+' '+(e.id||e.tagName)})()`));
  if(a)await fase(a.g==='toque'?.62:a.g==='aponta'?.4:a.g==='arrasto'?1.95:1.5,a.g==='toque'?1.5:a.g==='aponta'?1.05:2.8);
  const m=await mao(),ver=await ev("!document.getElementById('kd-ver').hidden"),pisca=await ev('document.body.dataset.tut||""');await shot(nome);
  if(k0==='frente')res.push('linha: '+await ev(`(function(){const e=document.getElementById('kmao'),sv=e.querySelector('svg'),ln=e.querySelector('.km-ln'),cs=getComputedStyle(sv),cl=getComputedStyle(ln);return cs.display+' '+cs.width+'x'+cs.height+' | d='+ln.getAttribute('d')+' op='+ln.style.opacity+' stroke='+cl.stroke+' w='+cl.strokeWidth+' | fase '+(((performance.now()-kMaoT0)/1000)%2.8).toFixed(2)})()`));
  let info=nome+': mão '+(m?m.txt+' ('+(a&&a.g)+') em '+m.x+','+m.y:'não aparece')+(ver?' | Ver como':'')+(pisca?' | pisca '+pisca:'');
  // o "Ver como" do primeiro passo: abre a Ajuda no vídeo do passo; a mãozinha some enquanto ela está aberta
  if(i===0&&ver){const vb=await centro('#kd-ver');await tap(vb);await p.waitForTimeout(1200);await p.waitForTimeout(1500);const aj=await evj(`[!document.getElementById('kajuda').hidden,kComoSel,document.getElementById('kaj-v').className,document.getElementById('kmao').hidden]`);await shot('00b_vercomo');
    const vd=await evj(`(function(){const v=document.getElementById('kaj-vid');return {src:v.getAttribute('src'),pronto:v.readyState,t:+v.currentTime.toFixed(2),w:v.videoWidth,h:v.videoHeight,dur:+(v.duration||0).toFixed(1),pausado:v.paused,erro:v.error&&v.error.code}})()`);res.push('vídeo do Ver como: '+JSON.stringify(vd));
    info+=' | Ver como -> Ajuda '+(aj[0]?'aberta em '+aj[1]+' ('+(aj[2]||'vídeo')+')':'NÃO abriu')+(aj[3]?', mão escondida':', MÃO POR CIMA');await tap(await centro('#kajuda-ok'));await p.waitForTimeout(600)}
  const k=q[4],A=await evj(`(function(){const a=kMaoAlvo(${JSON.stringify(q[4])});return a&&{g:a.g,p0:a.p0,p1:a.p1||null}})()`);
  if(A&&(k==='chao'||k==='homem'||k==='casa'))info+=' | debaixo do dedo: '+await ev(`(function(){const e=document.elementFromPoint(${Math.round(A.p0[0])},${Math.round(A.p0[1])});return e.id||e.tagName})()`);
  if(k==='chao'||k==='pel'||k==='homem'||k==='cia'||k==='f_quadrado'||k==='f_coluna'){if(A)await tap(A.p0)}
  else if(k==='frente'){if(A)await drag(A.p0,A.p1,true)}
  else if(k==='esc'){if(A){await tap(A.p0);await p.waitForTimeout(400);const b2=await evj(`(function(){const a=kMaoAlvo('esc');return a&&{g:a.g,p0:a.p0,p1:a.p1||null}})()`);
      if(b2&&b2.g==='quadro'){await fase(1.5,2.8);await shot(nome+'b_quadro');const b3=await evj(`(function(){const a=kMaoAlvo('esc');return a&&a.g==='quadro'&&{p0:a.p0,p1:a.p1}})()`)||b2;await drag(b3.p0,b3.p1,false);await p.waitForTimeout(400);const g=await ev('kGrp.length');info+=' | quadro pegou '+g+' homens';
        const c2=await evj(`(function(){const a=kMaoAlvo('esc');return a&&{g:a.g,p0:a.p0}})()`);if(c2){await fase(.62,1.5);await shot(nome+'c_chao');const c3=await evj(`(function(){const a=kMaoAlvo('esc');return a&&a.p0})()`);await tap(c3||c2.p0)}}else info+=' | depois de Escolher a mão foi para '+(b2&&b2.g)}}
  else if(k==='casa'){info+=' | casas: '+JSON.stringify(await evj(`(function(){const S=kS,L=[];for(let i=0;i<S.H.length;i++){const h=S.H[i];if(h.looted)continue;const d=Math.hypot(h.x-S.ax,h.z-S.az);if(d<250)L.push([Math.round(d),i])}L.sort(function(a,b){return a[0]-b[0]});
      return L.slice(0,3).map(function(q){const h=S.H[q[1]],p=kMaoMundo(h.x,h.z,.4);if(!p)return q[0]+'m fora da tela';const e=document.elementFromPoint(p[0],p[1]),g=kRay(p[0],p[1]);return q[0]+'m '+p.map(Math.round)+' '+(e.id||e.tagName)+' homem '+kPickMan(p[0],p[1])+' casa '+S.houseAt(g[0],g[1])+'/'+q[1]+' | ok '+[1.2,.4,2.4].map(function(hh){const pp=kMaoMundo(h.x,h.z,hh);return hh+':'+(pp?(kMaoLivre(pp)?'L':'-')+(kMaoLivreZ(pp)?'Z':'-')+(kMaoCasaOk(S,[q[1],hh])?'OK':'no'):'fora')}).join(' ')+' | ax '+Math.round(Math.hypot(h.x-S.ax,h.z-S.az))})})()`));
    if(A)await tap(A.p0);else{info+=' | sem casa à vista: avança sozinho';await ev("kTutEv('casa');1")}}
  else{const d=await centro('#kd-txt');await tap(d)}
  const ok=await passou(i,k==='casa'?6000:9000);info+=ok?' -> avançou':' -> NÃO AVANÇOU';res.push(info);
  if(!ok&&q[1]){await ev(`kTutEv(${JSON.stringify(q[1])});1`);await p.waitForTimeout(400)}}
res.push('falas de fora durante o tutorial: '+JSON.stringify(await evj('_FORA')));res.push('tutorial no fim: '+await ev('kTutOn?"ainda ligado":"desligado, CFG.tut="+CFG.tut'));
// a Ajuda pelo botão: a lista de assuntos, o vídeo (ainda não há vídeos neste teste: aparece o aviso) e o texto
await tap(await centro('#k-ajuda'));await p.waitForTimeout(900);await shot('20_ajuda');res.push('Ajuda: fonte '+await ev("getComputedStyle(document.getElementById('kajuda')).fontFamily+' '+getComputedStyle(document.getElementById('kajuda')).fontSize+' | pai '+document.getElementById('kajuda').parentNode.tagName"));
for(const c of ['formacao','dicas']){await tap(await centro('#kaj-l button[data-c="'+c+'"]'));await p.waitForTimeout(1500);await shot('21_ajuda_'+c);res.push('Ajuda '+c+': '+await ev(`kComoSel+" | "+document.getElementById('kaj-v').className+" | "+document.getElementById('kaj-txt').textContent.slice(0,60)`))}
await tap(await centro('#kaj-txt'));await p.waitForTimeout(300);res.push('tocar fora do Entendi '+(await ev("document.getElementById('kajuda').hidden")?'FECHOU':'não fecha'));
await tap(await centro('#kajuda-ok'));await p.waitForTimeout(500);res.push('Entendi '+(await ev("document.getElementById('kajuda').hidden")?'fecha':'NÃO FECHA'));
// as dicas na hora do uso: o primeiro ferido e o mordido (com a vista de volta na companhia)
await ev('(function(){const S=kS;S.man=-1;S.sel=-1;kGrpLimpa();kUi();let x=0,z=0,n=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=CampSim.ST.S_PIN||S.sdrv[i])continue;x+=S.sx[i];z+=S.sz[i];n++}kPan=null;kTx=x/n;kTz=z/n;return 1})()');await p.waitForTimeout(1500);
const w=await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)if(S.kind[i]===0&&i!==S.cap&&S.ss[i]<CampSim.ST.S_PIN&&!S.sdrv[i]&&!S.sin[i]){S.wound(i);return i}return -1})()');
await p.waitForTimeout(2600);{const t0=Date.now();while(Date.now()-t0<4000&&!(await ev("!document.getElementById('kmao').hidden")))await p.waitForTimeout(200)}const mf=await mao();await shot('30_ferido');res.push('ferido '+w+': mão '+(mf?mf.txt+' em '+mf.x+','+mf.y+' ('+mf.k+')':'não aparece'));
await ev('(function(){const S=kS;for(let i=0;i<S.nS;i++)if(S.kind[i]===0&&i!==S.cap&&S.ss[i]<CampSim.ST.S_PIN&&!S.sdrv[i]&&!S.sin[i]&&!S.sinf[i]){S.sinf[i]=1;S.sinT[i]=0;S.sinN[i]=120;S.sinD[i]=240;S.events.push([65,S.sx[i],S.sz[i],i]);window._MORD=i;return i}return -1})()');
await p.waitForTimeout(900);const mm=await mao();await shot('31_mordido');res.push('mordido '+await ev('_MORD')+': mão '+(mm?mm.txt+' em '+mm.x+','+mm.y+' ('+mm.k+')':'não aparece'));
if(mm){const a=await evj(`(function(){const a=kMaoDS&&kMaoDS.alvo();return a&&a.p0})()`);if(a){await tap(a);await p.waitForTimeout(900);const m2=await mao();await shot('32_mordido_cirurgiao');res.push('com o mordido escolhido (man='+await ev('kS.man')+'): mão '+(m2?m2.txt+' em '+m2.x+','+m2.y:'não aparece')+' | Cirurgião '+(await ev("!document.getElementById('k-cirg').hidden")?'à vista':'escondido'))}}
console.log(res.join('\n'));console.log(errs.slice(0,6).join('\n')||'sem erros');await b.close()})();
