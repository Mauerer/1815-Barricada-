# v89 (uma vez só): no menu, a campanha escolhe o capítulo de partida: I, a marcha; II, direto em Hougoumont (a batalha sozinha, que
# no APK de Hougoumont é a única). Mexe no molde (barricada.html) e em i18n/ui_en.py
import sys
f='barricada.html';s=open(f,encoding='utf-8').read()
if 'id="mn-cap"' in s: sys.exit('p89_hud: já aplicado')
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('p89_hud: esperava %d, achei %d: %s'%(n,c,a[:90]))
    s=s.replace(a,b)
rep('<p class="mn-dt">Nova marcha</p>','<p class="mn-dt">Nova campanha</p><div class="mn-cap" id="mn-cap"><button data-c="0" aria-pressed="true">I · A marcha</button><button data-c="1" aria-pressed="false">II · Hougoumont</button></div>')
rep(".mn-col>button:hover,.mn-col>button:focus-visible{border-color:#e0bf78;color:#fff}",
    ".mn-col>button:hover,.mn-col>button:focus-visible{border-color:#e0bf78;color:#fff}\n.mn-cap{display:flex;gap:8px}.mn-cap[hidden]{display:none}.mn-cap button{font:400 17px var(--display);letter-spacing:.04em;padding:7px 16px;color:#efe3c8;background:linear-gradient(180deg,#3a2b1ce6,#1f170fe6);border:1px solid #7a6030;border-radius:4px;box-shadow:inset 0 0 0 1px #000a,0 2px 6px #0008}.mn-cap button[aria-pressed=\"true\"]{background:radial-gradient(circle at 35% 28%,#b9362e,#7c1a16 72%);border-color:#e0bf78;color:#fff}")
rep("foot=document.getElementById('mn-foot'),dif=document.getElementById('mn-dif');",
    "foot=document.getElementById('mn-foot'),dif=document.getElementById('mn-dif');\n  // v89: uma campanha só, com dois capítulos de partida. HGAPK = o APK de Hougoumont (só a batalha)\n  const HGAPK=!!window.FSQ_HG;let capSel=0;{const ce=document.getElementById('mn-cap');if(ce&&HGAPK)ce.hidden=true}")
rep("dif.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;dif.hidden=true;",
    "dif.addEventListener('click',function(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.c!==undefined){capSel=+b.dataset.c;dif.querySelectorAll('[data-c]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});return}dif.hidden=true;")
rep("const G=window.kSalvoLe&&kSalvoLe();if(G){CFG.dif=G.dif;cfgSave();kCarga=G;irCampanha(true)}return}CFG.dif=+b.dataset.d;cfgSave();kCarga=null;kS0=0;irCampanha(true)});",
    "const G=window.kSalvoLe&&kSalvoLe();if(G){if(!HGAPK)window.FSQ_HG=0;CFG.dif=G.dif;cfgSave();kCarga=G;irCampanha(true)}return}if(!HGAPK)window.FSQ_HG=capSel?1:0;CFG.dif=+b.dataset.d;cfgSave();kCarga=null;kS0=0;irCampanha(true)});")
rep("G=!vivo&&window.kSalvoLe&&!window.FSQ_HG?kSalvoLe():null;bc.hidden=!vivo&&!G;\n    if(window.FSQ_HG){const b=bc.querySelector('b')",
    "G=!vivo&&window.kSalvoLe&&!HGAPK?kSalvoLe():null;bc.hidden=!vivo&&!G;\n    if(HGAPK){const b=bc.querySelector('b')")
rep("sm.textContent=vivo?trL('Marcha em andamento','March in progress'):","sm.textContent=vivo?(window.FSQ_HG?trL('Batalha em andamento','Battle in progress'):trL('Marcha em andamento','March in progress')):")
rep("function continuar(){if(kS&&!kS.over){irCampanha(false);return true}const G=window.kSalvoLe&&kSalvoLe();if(G){CFG.dif=G.dif;",
    "function continuar(){if(kS&&!kS.over){irCampanha(false);return true}const G=window.kSalvoLe&&kSalvoLe();if(G){if(!HGAPK)window.FSQ_HG=0;CFG.dif=G.dif;")
open(f,'w',encoding='utf-8').write(s)
f='i18n/ui_en.py';t=open(f,encoding='utf-8').read()
a="('Nova marcha', 'New march'),"
if a not in t: sys.exit('p89_hud: ui_en sem a âncora')
t=t.replace(a,a+" ('Nova campanha', 'New campaign'), ('I · A marcha', 'I · The march'),")
open(f,'w',encoding='utf-8').write(t);print('hud v89 ok')
