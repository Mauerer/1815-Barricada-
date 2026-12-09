// v97: todas as vozes decodificam no navegador? (o jogo usa decodeAudioData; um arquivo que falha aqui fica mudo no balão)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage();
await p.goto('file://'+process.cwd()+'/real.html'.replace('real.html','rel/vazio.html'));
const L=[];for(const lg of ['en','de','fr'])for(const f of fs.readdirSync('sons/vozes/'+lg))if(f.endsWith('.mp3'))L.push('sons/vozes/'+lg+'/'+f);
const res=await p.evaluate(async L=>{const ac=new (window.AudioContext||window.webkitAudioContext)();const ruins=[];let ok=0,curtos=[];
  for(const f of L){try{const r=await fetch('../'+f);const buf=await r.arrayBuffer();if(buf.byteLength<=500){ruins.push(f+' (pequeno '+buf.byteLength+')');continue}
      const a=await ac.decodeAudioData(buf);if(a.duration<.3)curtos.push(f+' '+a.duration.toFixed(2));
      // silêncio? o pico do sinal
      const d=a.getChannelData(0);let pk=0;for(let i=0;i<d.length;i+=7){const v=Math.abs(d[i]);if(v>pk)pk=v}if(pk<.02)ruins.push(f+' (quase mudo, pico '+pk.toFixed(3)+')');else ok++}
    catch(e){ruins.push(f+' ('+e.message+')')}}return {ok,ruins,curtos}},L);
console.log('vozes:',L.length,'| decodificam e soam:',res.ok);console.log('com problema:',res.ruins.length);res.ruins.slice(0,40).forEach(x=>console.log('  '+x));if(res.curtos.length)console.log('curtas:',res.curtos.slice(0,20).join(', '));await b.close()})();
