# baixa do bigsoundbank.com (CC0, gravações de Joseph Sardin) os sons escolhidos para o jogo e converte para mp3 pequeno
# cada linha: nome no jogo, número do som, início (s), duração (s), tipo ('amb' = ambiente em laço, 'sfx' = efeito curto)
import os,subprocess,urllib.request,json
UA={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"}
S=[("amb_dia","0097",8,56,"amb","Countryside"),("amb_vento","0908",5,40,"amb","Wind in Tall Grass"),("amb_noite","1880",20,58,"amb","Campaign at Night #4"),("amb_fogo","0988",6,40,"amb","Big branching fire #2"),
 ("corvos","0754",0,30,"amb","Crows #1"),("sino","0135",0,17,"sfx","Church Bell"),("passos","1253",1,22,"amb","Steps in the Grass, Slow"),("comer","0720",4,14,"amb","Mouth open"),
 ("tiro1","2853",0,2.2,"sfx","Rifle: Shot #1"),("tiro2","2854",0,2.2,"sfx","Rifle: Shot #2"),("tiro3","0397",0,3,"sfx","Shot of Winchester Magnum XTR"),("pistola","0438",0,2.5,"sfx","Shot in .357 Magnum"),
 ("corte","0127",0,1,"sfx","Sword That Cuts"),("zunido","0128",0,1,"sfx","Sword Through the Air"),("soco1","2460",0,1,"sfx","Punch #5"),("soco2","2461",0,1,"sfx","Punch #6"),("soco3","2468",0,1,"sfx","Punch #13"),
 ("zumbi1","2111",0,2.5,"sfx","Zombie #6"),("zumbi2","2112",0,3,"sfx","Zombie #7"),("zumbi3","2110",0,4,"sfx","Zombie #5"),("zumbi4","2109",0,5,"sfx","Zombie #4"),("zumbi5","2107",0,6,"sfx","Zombie #2"),
 ("porta","0103",0,2.5,"sfx","Door Slamming #1"),("ranger","3205",0,3.5,"sfx","Creaking Door #2"),("madeira","1299",0,3,"sfx","Broken twigs #1"),("queda","2452",0,2,"sfx","Body Fall #1"),
 ("caixa1","2304",0,1,"sfx","Snare drum #1"),("caixa2","2307",0,1,"sfx","Snare drum #4"),("rufo","2400",0,3,"sfx","Drum roll 1 S"),("grito","0477",0,2,"sfx","Wilhelm Scream"),("saque","1988",0,1.2,"sfx","Gun, loading #1"),("bandeira","1633",2,20,"amb","Flag in the Wind #2"),
 # v54: ambiente mais sombrio — vendaval, assobio do vento, trovoada ao longe, moscas, coruja, corvos soltos, ossos, lama, rangidos, canhão distante
 ("amb_vendaval","1450",10,50,"amb","Strong wind and trees #1"),("amb_assobio","0147",8,50,"amb","Whistling of the Wind #1"),("amb_coracao","1929",2,30,"amb","Heart Beat #4"),("moscas","0759",2,30,"amb","Fly and Glass"),("sussurro","3255",2,24,"amb","Whisper #1"),
 ("trovao1","3115",0,16,"sfx","Thunder #4"),("trovao2","2718",0,20,"sfx","Thunder #1"),("trovao3","3114",0,11,"sfx","Thunder #3"),("coruja","0429",0,28,"sfx","Tawny Owls"),("corvo1","2764",0,1.5,"sfx","Crow #1"),("corvo2","2765",0,1.5,"sfx","Crow #2"),("corvo3","2766",0,1.5,"sfx","Crow #3"),
 ("ossos1","1409",0,1.2,"sfx","Bones cracking #3"),("ossos2","1408",0,1.2,"sfx","Bones cracking #2"),("lama","0495",0,9,"sfx","Steps in the Mud"),("rangido","0539",0,12,"sfx","Creaking barn door"),("canhao","1023",0,5,"sfx","Explosion far Away #1"),("dor","2361",0,1.2,"sfx","Cry of Pain")]
# v70: a tempestade — mais dois trovões (mais perto)
S+=[("trovao4","3116",0,16,"sfx","Thunder #5"),("trovao5","3179",0,12,"sfx","Thunder #6")]
# v70: sons feitos de duas gravações misturadas: (nome, tipo, duração, [(número, início, volume, atraso em s, cortar o silêncio do começo)], título)
MIX=[("amb_chuva","amb",50,[("1019",20,1.0,0,False),("1290",10,.55,0,False)],"Summer Rain on Terrace + Rain on Puddle"),
     ("falha","sfx",1.3,[("1992",0,.9,0,True),("0004",0,1.0,.05,True)],"Pistol, cocking hammer #1 + Match #1 (clarão na caçoleta)")]
os.makedirs('game/sons',exist_ok=True);os.makedirs('/tmp/sons',exist_ok=True);cred=[];falhas=[]
for nome,i,ini,dur,tipo,tit in S:
    src='/tmp/sons/%s.mp3'%i
    try:
        if not os.path.exists(src):open(src,'wb').write(urllib.request.urlopen(urllib.request.Request('https://bigsoundbank.com/UPLOAD/mp3/%s.mp3'%i,headers=UA),timeout=60).read())
        if tipo=='amb':af='afade=t=in:st=0:d=1.5,afade=t=out:st=%.2f:d=1.5,loudnorm=I=-20:TP=-2'%(dur-1.5);br='72k'
        else:af='silenceremove=start_periods=1:start_threshold=-40dB,afade=t=out:st=%.2f:d=0.25,loudnorm=I=-15:TP=-1.5'%max(.1,dur-.3);br='80k'
        r=subprocess.run(['ffmpeg','-y','-v','error','-ss',str(ini),'-t',str(dur),'-i',src,'-ac','1','-ar','44100','-af',af,'-b:a',br,'game/sons/%s.mp3'%nome],capture_output=True,text=True)
        if r.returncode:raise Exception(r.stderr[-200:])
        cred.append({"nome":nome,"som":i,"titulo":tit,"bytes":os.path.getsize('game/sons/%s.mp3'%nome)})
    except Exception as e:falhas.append(nome+': '+str(e)[:160])
for nome,tipo,dur,P,tit in MIX:
    try:
        cmd=['ffmpeg','-y','-v','error'];fc=[];lb=''
        for k,(i,ini,vol,atr,corta) in enumerate(P):
            src='/tmp/sons/%s.mp3'%i
            if not os.path.exists(src):open(src,'wb').write(urllib.request.urlopen(urllib.request.Request('https://bigsoundbank.com/UPLOAD/mp3/%s.mp3'%i,headers=UA),timeout=60).read())
            cmd+=['-ss',str(ini),'-i',src]
            f='[%d:a]'%k+('silenceremove=start_periods=1:start_threshold=-40dB,' if corta else '')+'atrim=0:%.2f,asetpts=PTS-STARTPTS,volume=%.2f'%(dur,vol)
            if atr>0:f+=',adelay=%d|%d'%(atr*1000,atr*1000)
            fc.append(f+'[m%d]'%k);lb+='[m%d]'%k
        if tipo=='amb':fim='afade=t=in:st=0:d=1.5,afade=t=out:st=%.2f:d=1.5,loudnorm=I=-20:TP=-2'%(dur-1.5);br='72k'
        else:fim='afade=t=out:st=%.2f:d=0.3,loudnorm=I=-16:TP=-1.5'%max(.1,dur-.35);br='80k'
        fc.append(lb+'amix=inputs=%d:duration=longest:normalize=0,atrim=0:%.2f,%s[o]'%(len(P),dur,fim))
        r=subprocess.run(cmd+['-filter_complex',';'.join(fc),'-map','[o]','-ac','1','-ar','44100','-b:a',br,'game/sons/%s.mp3'%nome],capture_output=True,text=True)
        if r.returncode:raise Exception(r.stderr[-200:])
        cred.append({"nome":nome,"som":'+'.join(q[0] for q in P),"titulo":tit,"bytes":os.path.getsize('game/sons/%s.mp3'%nome)})
    except Exception as e:falhas.append(nome+': '+str(e)[:160])
# v93: o berro do infectado pálido (o berrador): dos rosnados do "Zombie #1", o trecho de 2,4 s mais forte (a média da energia em
# janelas de 0,1 s), um pouco mais agudo (x1,1), com um eco curto, como quem grita num campo aberto
AUTO=[("berro","2106",2.4,1.1,"Zombie #1 (o trecho mais forte, mais agudo, com eco)")]
import array
for nome,i,dur,tom,tit in AUTO:
    try:
        src='/tmp/sons/%s.mp3'%i
        if not os.path.exists(src):open(src,'wb').write(urllib.request.urlopen(urllib.request.Request('https://bigsoundbank.com/UPLOAD/mp3/%s.mp3'%i,headers=UA),timeout=60).read())
        raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout
        a=array.array('h');a.frombytes(raw[:len(raw)//2*2]);B=800
        E=[sum(x*x for x in a[k:k+B]) for k in range(0,len(a)-B,B)];w=int(dur*10)
        best=max(range(max(1,len(E)-w)),key=lambda k:sum(E[k:k+w]));ini=max(0,best/10-.1);sr=int(44100*tom)
        af='aresample=44100,asetrate=%d,aresample=44100,aecho=0.8:0.55:70|140:0.3|0.15,afade=t=in:st=0:d=0.03,afade=t=out:st=%.2f:d=0.35,loudnorm=I=-14:TP=-1.5'%(sr,max(.1,(dur+.2)/tom-.35))
        r=subprocess.run(['ffmpeg','-y','-v','error','-ss','%.2f'%ini,'-t','%.2f'%(dur+.2),'-i',src,'-ac','1','-af',af,'-ar','44100','-b:a','80k','game/sons/%s.mp3'%nome],capture_output=True,text=True)
        if r.returncode:raise Exception(r.stderr[-200:])
        cred.append({"nome":nome,"som":i,"titulo":tit,"inicio":round(ini,2),"bytes":os.path.getsize('game/sons/%s.mp3'%nome)})
    except Exception as e:falhas.append(nome+': '+str(e)[:160])
json.dump({"fonte":"BigSoundBank.com (Joseph Sardin), licença CC0","sons":cred,"falhas":falhas},open('game/sons/creditos.json','w'),ensure_ascii=False,indent=1)
print(len(cred),'sons,',sum(c['bytes'] for c in cred)//1024,'KB; falhas:',falhas)
