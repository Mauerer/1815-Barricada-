# procura no bigsoundbank.com (sons em CC0) e grava uma lista de candidatos para cada tipo de som do jogo
import re,urllib.request,urllib.parse,html
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36","Accept-Language":"en"}
Q=["campfire","fireplace","countryside","meadow","birds morning","wind","crickets","night countryside","crow","gunshot","rifle shot","musket","flintlock","pistol","door","door slam","wood break","knock","footsteps grass","march","punch","stab","sword","scream","groan","growl","monster","zombie","drum","church bell","eating","bite","body fall","impact","axe","snare",
   "storm","thunder","rain","strong wind","wind howling","gust","flies","raven","owl","wolf","dog howling","dog barking","horse","creak","wood creaking","bell toll","breath","whisper","heartbeat","chain","mud","footsteps gravel","footsteps","crowd","moan","pain","cough","flesh","bone","crunch","squelch","burning","clock","rooster","cow","sheep","cart","anvil","flag","cannon","explosion","reload","metal","knife","gate","fence","dripping","cave","horror","ghost","wind door","shutter","rustle","vulture","magpie","jackdaw"]
out=[]
def get(u):
    try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read().decode('utf-8','replace')
    except Exception as e:return 'ERRO '+str(e)
cl=lambda t:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',t))).strip()
for q in Q:
    h=get("https://bigsoundbank.com/search?q="+urllib.parse.quote(q));out.append("== "+q)
    for m in list(re.finditer(r"<h2[^>]*><a href='/([^']*?)-s(\d{3,5})\.html'>(.*?)</a>.*?</h2>.*?</div></div><div>(.*?)</div>",h,re.S))[:14]:
        d=cl(m.group(4));L=re.search(r'Length: ([\d:]+)',d);out.append(m.group(2)+" | "+cl(m.group(3))+" | "+(L.group(1) if L else '?')+" | "+d.split('UCS Category')[0][:90])
open('tools/sons_busca.txt','w').write('\n'.join(out));print(len(out),'linhas')
