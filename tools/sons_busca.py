# procura no bigsoundbank.com (sons em CC0) e grava uma lista de candidatos para cada tipo de som do jogo
import re,urllib.request,urllib.parse,html,sys
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36","Accept-Language":"en"}
Q=["campfire"]
Q0=["campfire","fireplace","crackling","countryside","meadow","birds","wind","crickets","night","crow","gunshot","rifle","musket","flintlock","pistol","cannon","door","wood break","crash","knock","footsteps","march","punch","stab","sword","scream","groan","growl","monster","zombie","drum","horse","church bell","eating","bite","body fall","reload"]
out=[]
def get(u):
    try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read().decode('utf-8','replace')
    except Exception as e:return 'ERRO '+str(e)
for q in Q:
    h=get("https://bigsoundbank.com/search?q="+urllib.parse.quote(q));out.append("== "+q+" ("+str(len(h))+" bytes)")
    seen=set()
    for m in re.finditer(r'href="([^"]*?-s(\d{3,5})\.html)"[^>]*>(.{0,400}?)</a>',h,re.S):
        i=m.group(2)
        if i in seen:continue
        seen.add(i);t=re.sub(r'<[^>]+>',' ',m.group(3));t=re.sub(r'\s+',' ',html.unescape(t)).strip();out.append(i+" | "+m.group(1).split('/')[-1]+" | "+t[:120])
        if len(seen)>=40:break
    if not seen:out.append(re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',h))[:600])
# a página de um som, para ver como são os endereços de download
p=get("https://bigsoundbank.com/foret-s0100.html");out.append("== página 0100");out+=sorted(set(re.findall(r'(?:href|src)="([^"]*(?:mp3|ogg|wav|flac|UPLOAD|download)[^"]*)"',p)))[:40]
h=get('https://bigsoundbank.com/search?q=campfire');out.append('== hrefs campfire');out+=sorted(set(re.findall(r'href="([^"]+)"',h)))[:120];k=h.find('<main');out.append('== trecho');out.append(h[k:k+5000] if k>=0 else h[20000:25000])
open('tools/sons_busca.txt','w').write('\n'.join(out));print('\n'.join(out)[:3000])
