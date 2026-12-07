// v75: a música do menu toca por um elemento de áudio (sons/musica_menu.mp3) depois do primeiro toque; sem créditos no rodapé;
// os sons da cena (chuva, corvos, trovões) carregam; na campanha a música para
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#menu');await p.waitForFunction(()=>window.__ev&&__ev('mnReady&&!kBootOn'),null,{timeout:300000});await p.waitForTimeout(800);await p.mouse.click(450,60);
let r=null;for(let k=0;k<40;k++){await p.waitForTimeout(500);r=JSON.parse(await p.evaluate(()=>__ev('JSON.stringify({musica:SND.musica(),tocando:SND.playing(),chuva:SND.has("amb_chuva"),corvo:SND.has("corvo1"),trovao:SND.has("trovao1")})')));if(r.musica&&!r.musica.pausa&&r.musica.t>1&&r.trovao)break}
console.log('música:',JSON.stringify(r),'· rodapé:',JSON.stringify(await p.evaluate(()=>{const f=document.getElementById('mn-foot');return f.hidden?'(escondido)':f.textContent})));
await p.evaluate(()=>{location.hash='#campanha'});await p.waitForTimeout(2500);console.log('na campanha:',await p.evaluate(()=>__ev('JSON.stringify({tocando:SND.playing(),musica:SND.musica()})')));
console.log(errs.join('\n')||'sem erros');await b.close()})();
