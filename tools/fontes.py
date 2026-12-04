# baixa as fontes do jogo (Google Fonts) para dentro do aplicativo, para as letras aparecerem iguais sem internet
import re,urllib.request
URL="https://fonts.googleapis.com/css2?family=IM+Fell+English+SC&family=Inter:wght@400;600&display=swap"
UA={"User-Agent":"Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36"}
css=urllib.request.urlopen(urllib.request.Request(URL,headers=UA),timeout=30).read().decode()
out=[]
for nome,bloco in re.findall(r'/\*\s*([\w-]+)\s*\*/\s*(@font-face\s*{[^}]*})',css):
    if nome not in('latin','latin-ext'):continue
    u=re.search(r'url\((https://[^)]+)\)',bloco).group(1);fn='fonte%d.woff2'%len(out)
    open('www/'+fn,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read());out.append(bloco.replace(u,fn))
assert out,'nenhuma fonte encontrada'
open('www/fonts.css','w').write('\n'.join(out))
h=open('www/index.html',encoding='utf-8').read();h2=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','<link rel="stylesheet" href="fonts.css">',h);assert h2!=h
open('www/index.html','w',encoding='utf-8').write(h2);print('fontes:',len(out))
