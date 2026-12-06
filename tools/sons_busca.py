# procura no bigsoundbank.com (sons em CC0) e grava uma lista de candidatos para cada tipo de som do jogo
import re,urllib.request,urllib.parse,html
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36","Accept-Language":"en"}
Q=["campfire","fireplace","countryside","meadow","birds morning","wind","crickets","night countryside","crow","gunshot","rifle shot","musket","flintlock","pistol","door","door slam","wood break","knock","footsteps grass","march","punch","stab","sword","scream","groan","growl","monster","zombie","drum","church bell","eating","bite","body fall","impact","axe","snare",
   "storm","thunder","rain","strong wind","wind howling","gust","flies","raven","owl","wolf","dog howling","dog barking","horse","creak","wood creaking","bell toll","breath","whisper","heartbeat","chain","mud","footsteps gravel","footsteps","crowd","moan","pain","cough","flesh","bone","crunch","squelch","burning","clock","rooster","cow","sheep","cart","anvil","flag","cannon","explosion","reload","metal","knife","gate","fence","dripping","cave","horror","ghost","wind door","shutter","rustle","vulture","magpie","jackdaw",
   "english","man shouting","shout","order","command","soldier","army","military","hurrah","cheer","crowd shouting","battle","war","sergeant","hey","attention","fire !","march","men","voice man","man talking","yes sir","laugh man","cough man","groan man","hooray"]
# v70: chuva, falha do mosquete (clarão na caçoleta) e lama
Q+=["match","lighter","click","gun click","trigger","hammer","dry fire","heavy rain","downpour","rain on grass","rain forest","rain field","rain leaves","rain roof","lightning","thunderclap","splash","puddle","footsteps mud","wet","fuse","sizzle","hiss","flint","spark"]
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

# ---- vozes: procura no Wikimedia Commons gravações de ordens e gritos em inglês (cada arquivo traz a sua licença)
import json
VQ=["British Army drill command","God Save the King","Rule Britannia","The British Grenadiers","fife and drum","bagpipes Scotland the Brave","Scottish accent","English accent speech","hip hip hooray","English shout","drill sergeant command English","present arms command","fix bayonets","make ready present fire","Napoleonic reenactment musket drill","redcoat reenactment","huzzah","three cheers hip hip","soldiers shouting","parade ground commands","quick march halt command","battle reenactment shouting","military command voice English","sergeant major shouting","Waterloo reenactment"]
vo=[]
for q in VQ:
    u="https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch="+urllib.parse.quote(q+" filetype:audio")+"&prop=imageinfo&iiprop=url|size|mime|extmetadata"
    vo.append("== "+q)
    try:
        raw=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Barricada1815/0.1 (https://github.com/Mauerer/1815-Barricada-; projeto de jogo) python-urllib','Accept':'application/json'}),timeout=40).read().decode('utf-8','replace');j=json.loads(raw);
        for pg in (j.get("query",{}).get("pages",{}) or {}).values():
            ii=(pg.get("imageinfo") or [{}])[0];em=ii.get("extmetadata") or {};lic=(em.get("LicenseShortName") or {}).get("value","?");art=cl((em.get("Artist") or {}).get("value",""))[:40];ds=cl((em.get("ImageDescription") or {}).get("value",""))[:110]
            vo.append("%s | %s | %s KB | %s | %s | %s"%(pg.get("title","")[5:80],lic,(ii.get("size") or 0)//1024,art,ds,ii.get("url","")))
    except Exception as e:vo.append("ERRO "+str(e)[:120])
open('tools/vozes_commons.txt','w').write('\n'.join(vo));print(len(vo),'linhas de vozes')
