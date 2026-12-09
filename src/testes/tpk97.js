// v97: A VERSÃO DA WEB COM OS PACOTES DE VOZES. Numa pasta como a do artifact (sem os arquivos soltos dos comentários e dos
// gritos, só os pacotes e o índice), toca vozes de comentários, gritos e diálogos pelo SND.voz e confere: o pacote abriu, o
// trecho pedido tem som e a folga antes e depois é silêncio (o começo e o fim da fala não ficam de fora).
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/setPointerCapture/.test(e.message))errs.push(e.message)});
const ev=x=>p.evaluate(x=>{try{return __ev(x)}catch(e){return 'EXC '+e.message}},x);
await p.goto('file://'+process.cwd()+'/webtest97/index.html');await p.waitForFunction(()=>document.getElementById('kboot').classList.contains('pronto'),null,{timeout:300000});await p.waitForTimeout(500);await p.touchscreen.tap(450,200);await p.waitForTimeout(2500);
const IDX=JSON.parse(fs.readFileSync('webtest97/sons/vozes/pacotes.json','utf8')).p;const todos=Object.keys(IDX);
const amostra=[];for(let k=0;k<40;k++)amostra.push(todos[Math.floor(k*todos.length/40)]);amostra.push('sons/vozes/en/CAP_C1.mp3','sons/vozes/fr/FER_1.mp3','sons/vozes/de/PRU_1.mp3');
await ev('window._SND=SND;1');
const r=await p.evaluate(async L=>{const out=[];for(const path of L){const h=_SND.voz(path,.01);let w=0;while(!h.src&&!h.ended&&w<80){await new Promise(r=>setTimeout(r,50));w++}
    if(!h.src){out.push([path,'SEM SOM']);continue}const B=h.src.buffer,d=B.getChannelData(0),sr=B.sampleRate;h.stop();
    const rms=function(a,z){a=Math.max(0,Math.floor(a*sr));z=Math.min(d.length,Math.floor(z*sr));let s=0;for(let i=a;i<z;i++)s+=d[i]*d[i];return z>a?Math.sqrt(s/(z-a)):0};
    out.push([path,B.duration.toFixed(2)])}return out},amostra);
// o trecho de cada um, conferido no Node com o próprio índice e o pacote decodificado pelo navegador
const chk=await p.evaluate(async L=>{const ac=new OfflineAudioContext(1,44100,44100),out=[];const cache={};
  for(const [path,pk,o,dd] of L){if(!cache[pk]){const ab=await (await fetch(pk)).arrayBuffer().catch(()=>null);cache[pk]=ab?await ac.decodeAudioData(ab):null}const B=cache[pk];if(!B){out.push([path,'pacote não abre']);continue}
    const d=B.getChannelData(0),sr=B.sampleRate,rms=function(a,z){a=Math.max(0,Math.floor(a*sr));z=Math.min(d.length,Math.floor(z*sr));let s=0;for(let i=a;i<z;i++)s+=d[i]*d[i];return z>a?Math.sqrt(s/(z-a)):0};
    out.push([path,+rms(o,o+dd).toFixed(4),+rms(o,o+.035).toFixed(4),+rms(o+dd-.05,o+dd).toFixed(4)])}return out},amostra.filter(x=>IDX[x]).map(x=>[x,'sons/vozes/'+IDX[x][0].slice(11),IDX[x][1],IDX[x][2]]));
let ok=0,ruim=[];for(const q of chk){if(typeof q[1]!=='number'||q[1]<.01||q[2]>.01||q[3]>.01)ruim.push(q.join(' | '));else ok++}
console.log('tocaram:',r.filter(x=>x[1]!=='SEM SOM').length,'de',r.length,'| sem som:',r.filter(x=>x[1]==='SEM SOM').map(x=>x[0]).join(', ')||'nenhuma');
console.log('trechos certos (som dentro, silêncio na folga):',ok,'de',chk.length);ruim.slice(0,8).forEach(x=>console.log('  ',x));
console.log(errs.slice(0,4).join('\n')||'sem erros');await b.close()})();
