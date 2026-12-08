// v91 (navegador, campanha): os defeitos de movimento que o testador viu, medidos na estrada de verdade
//  salvar  : tocar em Salvar (formação de marcha) com a companhia parada e marchando: quanto as vagas pulam, onde vai o estado-maior,
//            e depois 40 s de marcha com a formação ligada (travados, longe da vaga, andando de lado)
//  lado    : a companhia mandada 25 m para o lado e 25 m para trás sem virar a frente: quanto tempo os homens andam de lado
//  marcha  : 60 s de marcha comum em coluna pela estrada (referência)
// Métricas: "deLado" = homens-segundo andando (> 0,35 m/s) com o corpo a mais de 45 graus do rumo; "costas" = a mais de 135;
// "travado" = longe da vaga (> 3 m), sem tarefa e sem sair do lugar por mais de 4 s; "longe" = homens-segundo a mais de 6 m da vaga
const {chromium}=require('playwright');const CASO=process.argv[2]||'salvar',FIG=process.argv[3]||'';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push('ERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' '))});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message+' '+(e.stack||'').split('\n')[1]}},x),ready=()=>p.waitForFunction(()=>__ev('kReady&&!kBakeQ&&!kLoading'),null,{timeout:300000});
await p.goto('file://'+process.cwd()+'/real.html#campanha');await p.waitForTimeout(1500);await p.evaluate(()=>{document.body.classList.add('kfull');window.dispatchEvent(new Event('resize'))});await ready();await p.waitForTimeout(600);
await ev(`(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kPause=true;
  window.__M={deLado:0,costas:0,andando:0,travado:0,longe:0,desvio:0,pulos:0,empurrado:0,vagaFora:0,ex:[]};window.__H={};
  // um passo de 0,05 s com o piloto (a cada 3 s, 60 m adiante pela estrada) e as métricas
  window.__passo=function(n,piloto){const S=kS,ST=CampSim.ST,M=window.__M,H=window.__H,dt=.05;
    for(let k=0;k<n;k++){if(piloto&&(window.__pk=(window.__pk||0)+1)%60===1){const q=kWP.rotaEm(Math.min(kWP.total-5,kProg+60));S.sel=-1;S.man=-1;kOrdem(S,q[0]-kOx,q[1]-kOz)}
      const X=Float32Array.from(S.sx),Z=Float32Array.from(S.sz);
      S.step(dt);kGuide(dt,S);kMarchaStep(dt,S);if(kWag){kWagStep(dt,S);kWagPlace(dt)}S.events.forEach(function(e){const c=e[0];if(c>=24&&c<=29)kEvEvents(S,e)});S.events.length=0;kDlgQ.length=0;if(kDlgC)kDlgNext(true);
      for(let i=0;i<S.nS;i++){const st=S.ss[i];if(st>=ST.S_PIN||S.sdrv[i]||S.sbrd[i])continue;const vx=(S.sx[i]-X[i])/dt,vz=(S.sz[i]-Z[i])/dt,v=Math.hypot(vx,vz);
        if(v>.35&&S.svt[i]<=0){M.andando+=dt;const a=Math.abs(((Math.atan2(vx,vz)-S.sf[i])%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);if(a>.785)M.deLado+=dt;if(a>2.36)M.costas+=dt}
        const livre=!S.sown[i]&&S.shs[i]<0&&st!==ST.S_DRAG&&st!==ST.S_HEAL&&st!==ST.S_BUILD,dS=Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]);if(livre&&dS>6)M.longe+=dt;
        if(S.sdt[i]>0)M.desvio+=dt;if(S.svt[i]>0&&!(window.__vt&&window.__vt[i]))M.pulos++;(window.__vt=window.__vt||new Uint8Array(S.nS))[i]=S.svt[i]>0?1:0;if(S.sstk[i]>.5)M.empurrado+=dt;if(window.__fora&&livre&&k%10===0&&kRotaS(S.slx[i],S.slz[i])[1]>4)M.vagaFora+=dt*10;
        const h=H[i]||(H[i]={x:S.sx[i],z:S.sz[i],t:0,tl:0});h.t+=dt;if(h.t>=.5){const m=Math.hypot(S.sx[i]-h.x,S.sz[i]-h.z);if(livre&&dS>3&&m<.2&&st===ST.S_FORM){h.tl+=h.t;if(h.tl>4){M.travado+=h.t;if(M.ex.length<12&&h.tl<4.6)M.ex.push('i'+i+' k'+S.kind[i]+' sec'+S.sec[i]+' vaga a '+dS.toFixed(1)+' m')}}else h.tl=0;h.x=S.sx[i];h.z=S.sz[i];h.t=0}}}
    return 1};
  // onde está cada um ao longo da estrada (metros adiante da âncora da companhia) e de lado
  window.__onde=function(){const S=kS,ST=CampSim.ST,A=kRotaS(S.ax,S.az),o={sec:[],est:[]};for(let k=0;k<S.nSec;k++){let n=0,u=0;for(let i=0;i<S.nS;i++)if(S.sec[i]===k&&S.ss[i]<ST.S_PIN&&!S.sdrv[i]&&!S.sbrd[i]){u+=kRotaS(S.sx[i],S.sz[i])[0];n++}if(n)o.sec.push([k,n,+(u/n-A[0]).toFixed(1)])}
    for(let i=0;i<S.nS;i++)if(S.sec[i]<0&&S.ss[i]<ST.S_PIN&&!S.sdrv[i]&&!S.sbrd[i]){const q=kRotaS(S.sx[i],S.sz[i]);o.est.push([S.kind[i],+(q[0]-A[0]).toFixed(1),+q[1].toFixed(1)])}return o};
  window.__vagas=function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)];const o=[];for(let i=0;i<S.nS;i++){const dx=S.slx[i]-S.ax,dz=S.slz[i]-S.az;o.push([dx*F[1]-dz*F[0],dx*F[0]+dz*F[1],S.slx[i],S.slz[i]])}return o};
  window.__diag=function(){const S=kS,ST=CampSim.ST,o=[];for(let i=0;i<S.nS&&o.length<8;i++){const st=S.ss[i];if(st>=ST.S_PIN||S.sdrv[i]||S.sbrd[i]||S.sown[i]||S.shs[i]>=0)continue;const dS=Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i]);if(dS<3)continue;
      let viz=0;for(let j=0;j<S.nS;j++)if(j!==i&&S.ss[j]<ST.S_PIN&&Math.hypot(S.sx[j]-S.sx[i],S.sz[j]-S.sz[i])<.9)viz++;const sk=S.sec[i],A=kRotaS(S.ax,S.az);
      o.push({i:i,k:S.kind[i],sec:sk,st:st,dS:+dS.toFixed(1),pos:kRotaS(S.sx[i],S.sz[i]).slice(0,2).map(function(v,j){return +(j?v:v-A[0]).toFixed(1)}),vaga:kRotaS(S.slx[i],S.slz[i]).slice(0,2).map(function(v,j){return +(j?v:v-A[0]).toFixed(1)}),
        muro:S.muroEntre(S.sx[i],S.sz[i],S.slx[i],S.slz[i]),spn:S.spn[i],sdt:+S.sdt[i].toFixed(1),sstk:+S.sstk[i].toFixed(1),smt:+S.smt[i].toFixed(1),viz:viz,secOwn:sk>=0?S.secOwn[sk]:-1,samv:sk>=0?S.samv[sk]:-1,anc:sk>=0?kRotaS(S.sax[sk],S.saz[sk]).slice(0,2).map(function(v,j){return +(j?v:v-A[0]).toFixed(1)}):null,alvo:sk>=0?kRotaS(S.secx[sk],S.secz[sk]).slice(0,2).map(function(v,j){return +(j?v:v-A[0]).toFixed(1)}):null})}return o};
  window.__cam=function(h){const S=kS;let x=0,z=0,n=0;for(let i=0;i<S.nS;i++)if(S.ss[i]<CampSim.ST.S_PIN){x+=S.sx[i];z+=S.sz[i];n++}kPan=null;kTx=x/n;kTz=z/n;kHalfT=kHalf=h||24;return 1};
  return 1})()`);
const foto=async(n,h,aviso)=>{if(!FIG)return;await ev('(function(){__cam('+(h||15)+');const e=document.getElementById("kpausa");if(e)e.style.visibility="hidden";'+(aviso?'':'try{phaseEl.hidden=true}catch(er){}')+'kUi();return 1})()');await p.waitForTimeout(900);await p.screenshot({path:FIG+'_'+n+'.png'})};
const zera=()=>ev('(function(){const M=window.__M;for(const k in M)if(typeof M[k]==="number")M[k]=0;M.ex=[];window.__H={};return 1})()');
const mede=async(nome)=>{const r=JSON.parse(await ev('JSON.stringify(window.__M)'));for(const k in r)if(typeof r[k]==='number')r[k]=+r[k].toFixed(1);console.log(nome.padEnd(26),JSON.stringify(r))};
const anda=async(seg,piloto)=>{for(let t=0;t<seg;t+=5){await ev('__passo(100,'+(piloto?1:0)+')')}};
// a marcha até ter a coluna formada na estrada
await anda(30,true);await zera();
if(CASO==='marcha'){const T=+await ev('kWP.total');await ev('window.__fora=1');
  for(const s0 of [150,700,1300,2000,2800,3600]){if(s0>T-300)continue;await ev('kStart({s:'+s0+'});1');await p.waitForTimeout(600);await ready();await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kPause=true;window.__pk=0;return 1})()');
    await anda(20,true);await zera();await anda(90,true);await mede('marcha s'+s0+' 90 s');await foto('marcha_'+s0,18)}}
if(CASO==='salvar'){
  // 1) parada: Salvar não pode mexer em ninguém
  await ev('kS.halt();1');await anda(8,false);await foto('1_antes');
  console.log('antes   ',await ev('JSON.stringify(__onde())'));
  const V0=JSON.parse(await ev('JSON.stringify(__vagas())'));
  console.log('salvar  ',await ev('(function(){const S=kS;S.sel=-1;S.man=-1;kMarchaSalva(S);return kMarcha.on?"marcha ligada":"marcha desligada"})()'));
  await ev('__passo(4,0)');const V1=JSON.parse(await ev('JSON.stringify(__vagas())'));
  let mx=0,soma=0,n=0,pior=-1;for(let i=0;i<V0.length;i++){const d=Math.hypot(V1[i][2]-V0[i][2],V1[i][3]-V0[i][3]);soma+=d;n++;if(d>mx){mx=d;pior=i}}
  console.log('vagas que pularam ao salvar (parada): média',(soma/n).toFixed(2),'m | maior',mx.toFixed(2),'m (homem',pior,'tipo',await ev('kS.kind['+pior+']')+')');
  await anda(6,false);await foto('2_depois');console.log('depois  ',await ev('JSON.stringify(__onde())'));
  await zera();await anda(10,false);await mede('parada depois de salvar');
  // 2) marchando com a formação de marcha ligada
  await zera();await anda(40,true);await mede('marcha com a formação 40 s');console.log('travados:',await ev('JSON.stringify(__diag())'));await foto('3_marcha');console.log('marchando',await ev('JSON.stringify(__onde())'));
  // 3) salvar de novo marchando (o que o testador fez)
  const W0=JSON.parse(await ev('JSON.stringify(__vagas())'));await ev('(function(){kMarchaSalva(kS);return 1})()');await ev('__passo(2,1)');const W1=JSON.parse(await ev('JSON.stringify(__vagas())'));
  mx=0;soma=0;n=0;for(let i=0;i<W0.length;i++){const d=Math.hypot(W1[i][0]-W0[i][0],W1[i][1]-W0[i][1]);soma+=d;n++;if(d>mx)mx=d}console.log('vagas que pularam ao salvar (marchando, no quadro da companhia): média',(soma/n).toFixed(2),'| maior',mx.toFixed(2));
  await zera();await anda(30,true);await mede('marcha depois de salvar de novo');await foto('4_marcha2')}
if(CASO==='lado'){
  await ev('kS.halt();1');await anda(8,false);await zera();
  await ev('(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],f=S.gf;S.sel=-1;S.man=-1;kOrdem(S,S.ax+F[1]*25,S.az-F[0]*25,f);return 1})()');await anda(4,false);await foto('lado');await anda(18,false);await mede('25 m para o lado');
  await zera();await ev('(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],f=S.gf;S.sel=-1;S.man=-1;kOrdem(S,S.ax-F[0]*25,S.az-F[1]*25,f);return 1})()');await anda(4,false);await foto('tras');await anda(18,false);await mede('25 m para trás');
  await zera();await ev('(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)];S.sel=-1;S.man=-1;kOrdem(S,S.ax+F[0]*30+F[1]*30,S.az+F[1]*30-F[0]*30);return 1})()');await anda(22,false);await mede('30 m na diagonal');
}
if(CASO==='campo'||CASO==='formas'){
  // em vários pontos da estrada: a companhia sai 45 m para um lado do campo, atravessa para 45 m do outro e volta à estrada
  // (campo), ou muda de formação ali mesmo (formas); mede travados, longe da vaga e quanto demora a formar
  const T=+await ev('kWP.total');
  for(const s0 of [260,700,1250,1900,2600]){if(s0>T-300)continue;
    await ev('kStart({s:'+s0+'});1');await p.waitForTimeout(600);await ready();await ev('(function(){kDlgQ.length=0;if(kDlgC)kDlgNext(true);kTutFim();kPause=true;window.__pk=0;return 1})()');
    await anda(20,true);await ev('kS.halt();1');await anda(6,false);
    const forma=async(nome,cmd,seg)=>{await zera();await ev(cmd);let t=0,ok=-1;for(;t<seg;t+=2){await ev('__passo(40,0)');const c=+await ev('(function(){const S=kS,ST=CampSim.ST;let n=0,k=0;for(let i=0;i<S.nS;i++){if(S.ss[i]>=ST.S_PIN||S.sown[i]||S.sdrv[i]||S.sbrd[i]||S.shs[i]>=0)continue;n++;if(Math.hypot(S.sx[i]-S.slx[i],S.sz[i]-S.slz[i])<1.2)k++}return k/n})()');if(ok<0&&c>.95&&t>2)ok=t}
      await mede(('s'+s0+' '+nome+(ok<0?' (não formou)':' formou em '+ok+' s')).slice(0,40));const d=JSON.parse(await ev('JSON.stringify(__diag())'));if(d.length)console.log('   longe da vaga:',JSON.stringify(d.slice(0,4)))};
    const lado=(sd,m)=>'(function(){const S=kS,A=kRotaS(S.ax,S.az),R=kWP.rotaEm(A[0]);S.sel=-1;S.man=-1;kOrdem(S,R[0]-kOx+R[3]*'+(sd*m)+',R[1]-kOz-R[2]*'+(sd*m)+');return 1})()';
    if(CASO==='campo'){await forma('45 m à direita',lado(1,45),40);await foto('campo_'+s0+'_d',18);await forma('45 m à esquerda',lado(-1,45),50);await foto('campo_'+s0+'_e',18);
      await forma('volta à estrada',"(function(){const S=kS,q=kWP.rotaEm(Math.min(kWP.total-5,kProg+50));S.sel=-1;S.man=-1;kOrdem(S,q[0]-kOx,q[1]-kOz);return 1})()",50)}
    else{await forma('linha','(function(){kS.setForm("linha");kUi();return 1})()',30);await foto('formas_'+s0+'_linha',18);await forma('quadrado','(function(){kS.setForm("quadrado");kUi();return 1})()',30);await foto('formas_'+s0+'_quadrado',18);
      await forma('coluna','(function(){kS.setForm("coluna");kUi();return 1})()',30);await forma('linha+marcha','(function(){kS.setForm("linha");kUi();return 1})()',20);
      await forma('marcha ligada','(function(){kMarchaSalva(kS);kMarchaLiga(kS,false,true);kS.setForm("linha");return 1})()',20);
      await forma('formação de marcha','(function(){kMarchaLiga(kS,true);return 1})()',40);await ev('(function(){kMarchaLiga(kS,false,true);kS.setForm("coluna");return 1})()')}}}
if(CASO==='prova'){
  // as fotos para o testador: a coluna antes e depois do Salvar, a marcha com a formação salva, e a companhia indo para o lado
  await ev('kS.halt();1');await anda(6,false);await foto('1_antes_salvar',13);await ev('(function(){kMarchaSalva(kS);return 1})()');await anda(3,false);await foto('2_depois_salvar',13,1);
  await zera();await anda(30,true);await mede('marcha com a formação');await foto('3_marcha_salva',13);
  await ev('(function(){kMarchaLiga(kS,false,true);kS.setForm("linha");kUi();return 1})()');await ev('kS.halt();1');await anda(16,false);await foto('4_linha',13);
  await ev('(function(){const S=kS,F=[Math.sin(S.gf),Math.cos(S.gf)],f=S.gf;S.sel=-1;S.man=-1;kOrdem(S,S.ax+F[1]*25,S.az-F[0]*25,f);return 1})()');await anda(5,false);await foto('5_linha_indo_de_lado',5);await anda(16,false);await foto('6_chegou',13)}
console.log(errs.slice(0,5).join('\n')||'sem erros');await b.close()})();
