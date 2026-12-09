# v97 (uma vez só, no boneco/menu_page.js, de onde o SND vai para a página): AS VOZES
# 1) um canal só das vozes (vzG), ao lado do dos efeitos: enquanto alguém fala, os efeitos (tiros, gritos dos infectados) baixam
#    um pouco, além da música e dos ambientes, para a fala se ouvir no meio da luta
# 2) os pacotes de vozes da versão da web: lá cabem no máximo 511 arquivos, e as vozes são mais de mil; os comentários e os
#    gritos vão juntos, num arquivo por fala e língua (as variantes em fila, com silêncio entre elas), e sons/vozes/pacotes.json
#    diz onde cada uma começa e quanto dura. No APK não há esse índice e cada voz é o próprio arquivo, como antes
# 3) as vozes já abertas ficam guardadas até um limite (uns 4 minutos de áudio); passando dele, sai a usada há mais tempo
#    (antes ficavam todas, e numa campanha longa isso pesa na memória do celular)
import os,sys
D=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(D,'..'))
def troca(arq,a,b,marca):
    s=open(arq,encoding='utf-8').read()
    if marca in s: print('já feito:',arq,marca[:40]);return
    if s.count(a)!=1: sys.exit('p97_hud: %s: esperava 1, achei %d: %s'%(arq,s.count(a),a[:80]))
    s=s.replace(a,b);open(arq,'w',encoding='utf-8').write(s);print('ok:',arq,marca[:40])
H='boneco/menu_page.js'
troca(H,"const SND=(function(){let musEl=null,musF=null,ac=null,mus=null,sfx=null,ambG=null,nbuf=null,on=false,unl=false,loading=false;",
  "const SND=(function(){let musEl=null,musF=null,ac=null,mus=null,sfx=null,ambG=null,vzG=null,nbuf=null,on=false,unl=false,loading=false;","vzG=null,nbuf")
troca(H,"mus=ac.createGain();sfx=ac.createGain();ambG=ac.createGain();const cp=ac.createDynamicsCompressor();mus.connect(cp);sfx.connect(cp);ambG.connect(cp);cp.connect(ac.destination);",
  "mus=ac.createGain();sfx=ac.createGain();ambG=ac.createGain();vzG=ac.createGain();const cp=ac.createDynamicsCompressor();mus.connect(cp);sfx.connect(cp);ambG.connect(cp);vzG.connect(cp);cp.connect(ac.destination);","vzG.connect(cp)")
troca(H,"function vol(){if(mus){mus.gain.value=CFG.musica*.55;sfx.gain.value=CFG.efeitos*.9;ambG.gain.value=CFG.efeitos*.5}",
  "function vol(){if(mus){mus.gain.value=CFG.musica*.55;sfx.gain.value=CFG.efeitos*.9;ambG.gain.value=CFG.efeitos*.5;vzG.gain.value=CFG.efeitos>0?Math.max(.6,CFG.efeitos)*.95:0}","vzG.gain.value=")
troca(H,"ambG.gain.setTargetAtTime(CFG.efeitos*.5*(k?.5:1),t,.25)}",
  "ambG.gain.setTargetAtTime(CFG.efeitos*.5*(k?.5:1),t,.25);sfx.gain.setTargetAtTime(CFG.efeitos*.9*(k?.62:1),t,.12)}","sfx.gain.setTargetAtTime(CFG.efeitos*.9*(k?.62")
# o carregador das vozes: pacotes (web) e o limite da memória
s=open(H,encoding='utf-8').read()
a=s.find("  const VZ={};let duckN=0,grN=0;");b=s.find("  function duck(d){",a)
if "VPK" in s: print('já feito: pacotes de vozes')
else:
  if a<0 or b<0: sys.exit('p97_hud: não achei o carregador das vozes')
  s=s[:a]+r"""  const VZ=new Map();let duckN=0,grN=0,vzSeg=0;
  // v97: VZ guarda, por arquivo, o áudio já aberto ({b, done, cb}); a ordem do Map é a do uso (o mais antigo primeiro), e passando
  // de K_VZMAX segundos guardados sai o usado há mais tempo
  const K_VZMAX=240;
  function vzUsa(k,q){VZ.delete(k);VZ.set(k,q);if(vzSeg<=K_VZMAX)return;for(const [kk,qq] of VZ){if(vzSeg<=K_VZMAX*.8)break;if(!qq.done||kk===k)continue;if(qq.b)vzSeg-=qq.b.duration;VZ.delete(kk)}}
  function vzAbre(p,cb){let q=VZ.get(p);if(q){vzUsa(p,q);if(q.done){if(cb)cb(q.b)}else if(cb)q.cb.push(cb);return}
    q={b:null,done:false,cb:cb?[cb]:[]};VZ.set(p,q);const fim=function(b){q.b=b||null;q.done=true;if(q.b)vzSeg+=q.b.duration;vzUsa(p,q);const L=q.cb;q.cb=[];L.forEach(function(f){try{f(q.b)}catch(e){}})};
    if(!ac){fim(null);return}const x=new XMLHttpRequest();x.open('GET',p);x.responseType='arraybuffer';
    x.onload=function(){if(x.response&&x.response.byteLength>500){try{ac.decodeAudioData(x.response,fim,function(){fim(null)})}catch(e){fim(null)}}else fim(null)};x.onerror=function(){fim(null)};try{x.send()}catch(e){fim(null)}}
  // v97: o índice dos pacotes (só existe na versão da web): {arquivo da voz: [pacote, início (s), duração (s)]}
  let VPK;const VPKQ=[];
  function vpkCarrega(){if(VPK!==undefined||vpkCarrega.on)return;vpkCarrega.on=1;const fim=function(v){VPK=v&&v.p?v.p:null;VPKQ.splice(0).forEach(function(f){try{f()}catch(e){}})};
    const x=new XMLHttpRequest();x.open('GET','sons/vozes/pacotes.json');x.onload=function(){let v=null;if(x.status<400)try{v=JSON.parse(x.responseText)}catch(e){}fim(v)};x.onerror=function(){fim(null)};try{x.send()}catch(e){fim(null)}}
  // a voz p: cb({b: o áudio, o: onde começa, d: quanto dura}) ou cb(null)
  function vozCarrega(p,cb){if(VPK===undefined){VPKQ.push(function(){vozCarrega(p,cb)});vpkCarrega();return}
    const k=VPK&&VPK[p];if(k){vzAbre(k[0],function(b){if(cb)cb(b?{b:b,o:k[1],d:k[2]}:null)});return}
    vzAbre(p,function(b){if(cb)cb(b?{b:b,o:0,d:0}:null)})}
"""+s[b:]
  # quem usa: a voz e o grito tocam o trecho certo do arquivo
  for a1,b1 in [("vozCarrega(p,function(b){if(h.ended)return;if(!b||!ac||ac.state==='closed'){h.ended=true;return}const s=ac.createBufferSource(),a=ac.createGain();s.buffer=b;a.gain.value=g||1;s.connect(a);a.connect(sfx);",
                 "vozCarrega(p,function(e){if(h.ended)return;if(!e||!ac||ac.state==='closed'){h.ended=true;return}const s=ac.createBufferSource(),a=ac.createGain();s.buffer=e.b;a.gain.value=g||1;s.connect(a);a.connect(vzG||sfx);"),
                ("h.src=s;duck(1);s.start()});return h}","h.src=s;duck(1);if(e.d)s.start(0,e.o,e.d);else s.start()});return h}"),
                ("grN++;vozCarrega(p,function(b){if(!b||!ac||ac.state==='closed'){grN--;return}const s=ac.createBufferSource(),a=ac.createGain();s.buffer=b;",
                 "grN++;vozCarrega(p,function(e){if(!e||!ac||ac.state==='closed'){grN--;return}const s=ac.createBufferSource(),a=ac.createGain();s.buffer=e.b;"),
                ("s.onended=function(){grN--};s.start()});return true},","s.onended=function(){grN--};if(e.d)s.start(0,e.o,e.d);else s.start()});return true},")]:
    if s.count(a1)!=1: sys.exit('p97_hud: esperava 1: '+a1[:80])
    s=s.replace(a1,b1)
  open(H,'w',encoding='utf-8').write(s);print('ok: pacotes de vozes e limite da memória')
