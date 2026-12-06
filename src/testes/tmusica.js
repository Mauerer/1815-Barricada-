// v73: a música do menu é a gravação (sons/musica_menu.mp3) em laço: depois do primeiro toque ela toca, e o rodapé dá o crédito.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:915,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file://'+process.cwd()+'/real.html#menu');await p.waitForTimeout(3000);await p.mouse.click(450,60);
let r=null;for(let k=0;k<40;k++){await p.waitForTimeout(500);r=await p.evaluate(()=>__ev('JSON.stringify({tem:SND.has("musica_menu"),chuva:SND.has("amb_chuva"),trovao:SND.has("trovao1"),corvo:SND.has("corvo1"),tocando:SND.playing(),pronto:SND.ready()})'));if(JSON.parse(r).tem&&JSON.parse(r).tocando&&JSON.parse(r).corvo)break}
console.log('música:',r,'· rodapé:',await p.evaluate(()=>document.getElementById('mn-foot').textContent));
await p.evaluate(()=>{location.hash='#campanha'});await p.waitForTimeout(1500);console.log('na campanha, tocando:',await p.evaluate(()=>__ev('SND.playing()')));
console.log(errs.join('\n')||'sem erros');await b.close()})();
