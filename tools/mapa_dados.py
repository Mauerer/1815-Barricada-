# Marco A da campanha em escala real: junta os dados de base da região (Bois-Seigneur-Isaac, Ophain, Braine-l'Alleud,
# Merbe-Braine, Hougoumont) para a reconstrução do mapa. Nada aqui é ainda o mapa de 1815: são as fontes para traçá-lo.
#  1) OpenStreetMap (Overpass): lugares, vias, edifícios, água, bosques, igrejas e marcos da janela de estudo
#  2) catálogo dos serviços do Géoportail de la Wallonie (cartas antigas e relevo), para saber os nomes exatos das camadas
#  3) carta de Ferraris (1770-1778) em mosaico, se o serviço responder
#  4) relevo: Copernicus DEM de 30 m (aberto) recortado na janela
import json,gzip,os,sys,urllib.request,urllib.parse,subprocess,time
UA={"User-Agent":"barricada-1815-mapa/0.1 (projeto de jogo; contato pelo repositório GitHub)"}
BB=dict(s=50.615,w=4.265,n=50.705,e=4.425)   # janela de estudo: cerca de 11,3 km x 10 km
os.makedirs('dados',exist_ok=True);LOG=[]
def log(*a):
    s=' '.join(str(x) for x in a);print(s);LOG.append(s)
def get(u,data=None,t=180):
    r=urllib.request.Request(u,data=data,headers=UA);return urllib.request.urlopen(r,timeout=t).read()
# ---- 1) OSM
Q='[out:json][timeout:170];(node["place"](%(s)s,%(w)s,%(n)s,%(e)s);way["highway"](%(s)s,%(w)s,%(n)s,%(e)s);way["building"](%(s)s,%(w)s,%(n)s,%(e)s);way["waterway"](%(s)s,%(w)s,%(n)s,%(e)s);way["natural"~"wood|water|scrub"](%(s)s,%(w)s,%(n)s,%(e)s);way["landuse"~"forest|farmland|meadow|orchard|farmyard|residential"](%(s)s,%(w)s,%(n)s,%(e)s);nwr["historic"](%(s)s,%(w)s,%(n)s,%(e)s);nwr["amenity"="place_of_worship"](%(s)s,%(w)s,%(n)s,%(e)s);way["railway"](%(s)s,%(w)s,%(n)s,%(e)s););out body;>;out skel qt;'%BB
osm=None
for srv in ['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter']:
    try:
        raw=get(srv,urllib.parse.urlencode({'data':Q}).encode(),240);osm=json.loads(raw);log('OSM de',srv,len(raw)//1024,'KB',len(osm.get('elements',[])),'elementos');break
    except Exception as e:log('OSM falhou em',srv,str(e)[:160]);time.sleep(5)
if osm:
    N={e['id']:(round(e['lat'],6),round(e['lon'],6)) for e in osm['elements'] if e['type']=='node'}
    out={'bbox':BB,'lugares':[],'vias':[],'edificios':[],'agua':[],'mato':[],'uso':[],'historico':[],'igrejas':[],'ferrovia':[]}
    for e in osm['elements']:
        t=e.get('tags') or {}
        if e['type']=='node':
            if 'place' in t:out['lugares'].append({'nome':t.get('name'),'tipo':t['place'],'p':N[e['id']]})
            if 'historic' in t:out['historico'].append({'nome':t.get('name'),'tipo':t['historic'],'p':N[e['id']],'tags':t})
            if t.get('amenity')=='place_of_worship':out['igrejas'].append({'nome':t.get('name'),'p':N[e['id']],'tags':t})
            continue
        if e['type']!='way':continue
        g=[N[n] for n in e.get('nodes',[]) if n in N]
        if len(g)<2:continue
        if 'highway' in t:out['vias'].append({'t':t['highway'],'n':t.get('name'),'s':t.get('surface'),'g':g})
        elif 'building' in t:
            out['edificios'].append({'t':t['building'],'n':t.get('name'),'h':t.get('historic') or t.get('heritage'),'ano':t.get('start_date'),'g':g})
            if t.get('amenity')=='place_of_worship':out['igrejas'].append({'nome':t.get('name'),'p':g[0],'tags':t})
        elif 'waterway' in t or t.get('natural')=='water':out['agua'].append({'t':t.get('waterway') or 'water','n':t.get('name'),'g':g})
        elif t.get('natural') in('wood','scrub') or t.get('landuse')=='forest':out['mato'].append({'t':t.get('natural') or 'forest','n':t.get('name'),'g':g})
        elif 'landuse' in t:out['uso'].append({'t':t['landuse'],'g':g})
        elif 'railway' in t:out['ferrovia'].append({'t':t['railway'],'g':g})
        if 'historic' in t:out['historico'].append({'nome':t.get('name'),'tipo':t['historic'],'p':g[0],'tags':t})
    gzip.open('dados/osm_regiao.json.gz','wt',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,separators=(',',':')))
    log('OSM resumido:',{k:len(v) for k,v in out.items() if isinstance(v,list)},os.path.getsize('dados/osm_regiao.json.gz')//1024,'KB')
    alvo=['Bois-Seigneur-Isaac','Ophain','Braine-l\'Alleud','Merbe-Braine','Hougoumont','Goumont','Mont-Saint-Jean','Lillois','Witterzée']
    for L in out['lugares']:
        if L['nome'] and any(a.lower() in L['nome'].lower() for a in alvo):log('lugar',L['nome'],L['tipo'],L['p'])
    for H in out['historico'][:400]:
        if H['nome']:log('histórico',H['tipo'],'|',H['nome'],H['p'])
    for I in out['igrejas']:
        if I['nome']:log('igreja',I['nome'],I['p'],(I['tags'].get('start_date') or ''))
# ---- 2) catálogo do Géoportail
cat={}
for pasta in ['','CARTES_ANCIENNES','RELIEF','IMAGERIE','PLAN_REGLEMENT','TOPOGRAPHIE','SOL_SOUS_SOL','CARTO_FOND']:
    u='https://geoservices.wallonie.be/arcgis/rest/services'+('/'+pasta if pasta else '')+'?f=json'
    try:
        j=json.loads(get(u,None,60));cat[pasta or 'raiz']={'pastas':j.get('folders'),'servicos':[(s['name'],s['type']) for s in j.get('services',[])]};log('catálogo',pasta or 'raiz',cat[pasta or 'raiz'])
    except Exception as e:log('catálogo falhou',pasta,str(e)[:160])
json.dump(cat,open('dados/geoportail_catalogo.json','w'),ensure_ascii=False,indent=1)
# ---- 3) Ferraris: tenta os serviços de cartas antigas cujo nome contenha FERRARIS
ferr=[n for p in cat.values() for n,t in (p.get('servicos') or []) if 'FERRARIS' in n.upper()]
log('serviços Ferraris:',ferr)
for nome in ferr[:2]:
    base='https://geoservices.wallonie.be/arcgis/rest/services/%s/MapServer'%nome
    try:
        info=json.loads(get(base+'?f=json',None,60));log('Ferraris',nome,'SR',info.get('spatialReference'),'camadas',[(l['id'],l['name']) for l in info.get('layers',[])][:12],'maxSize',info.get('maxImageWidth'),info.get('maxImageHeight'))
        # mosaico 2 x 2, cerca de 2,8 m por pixel
        k=0
        for iy in range(2):
            for ix in range(2):
                w0=BB['w']+(BB['e']-BB['w'])*ix/2;e0=BB['w']+(BB['e']-BB['w'])*(ix+1)/2;s0=BB['s']+(BB['n']-BB['s'])*iy/2;n0=BB['s']+(BB['n']-BB['s'])*(iy+1)/2
                u=base+'/export?'+urllib.parse.urlencode({'bbox':'%f,%f,%f,%f'%(w0,s0,e0,n0),'bboxSR':4326,'imageSR':4326,'size':'2000,1780','format':'jpg','f':'image'})
                b=get(u,None,120);fn='dados/ferraris_%d_%d.jpg'%(ix,iy);open(fn,'wb').write(b);log('Ferraris pedaço',fn,len(b)//1024,'KB','bbox',(w0,s0,e0,n0));k+=1
        break
    except Exception as e:log('Ferraris falhou',nome,str(e)[:200])
# ---- 4) relevo: Copernicus DEM 30 m (N50 E004), recortado com o gdal
try:
    u='https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N50_00_E004_00_DEM/Copernicus_DSM_COG_10_N50_00_E004_00_DEM.tif'
    src='/tmp/cop.tif'
    if not os.path.exists(src):open(src,'wb').write(get(u,None,300))
    log('Copernicus',os.path.getsize(src)//1024,'KB')
    r=subprocess.run(['gdal_translate','-q','-projwin',str(BB['w']),str(BB['n']),str(BB['e']),str(BB['s']),'-of','AAIGrid','-co','DECIMAL_PRECISION=1',src,'/tmp/dem.asc'],capture_output=True,text=True)
    if r.returncode:raise Exception(r.stderr[-200:])
    L=open('/tmp/dem.asc').read().split('\n');hdr={};rows=[]
    for l in L:
        p=l.split()
        if not p:continue
        if p[0][0].isalpha():hdr[p[0].lower()]=float(p[1])
        else:rows.append([round(float(v),1) for v in p])
    flat=[v for r_ in rows for v in r_];json.dump({'bbox':BB,'ncols':int(hdr['ncols']),'nrows':int(hdr['nrows']),'cell':hdr.get('cellsize') or hdr.get('dx'),'min':min(flat),'max':max(flat),'z':rows},gzip.open('dados/relevo_30m.json.gz','wt'),separators=(',',':'))
    log('relevo',int(hdr['ncols']),'x',int(hdr['nrows']),'altitudes',min(flat),'a',max(flat),'m')
except Exception as e:log('relevo falhou',str(e)[:200])
open('dados/LEIAME.md','w').write('# Dados de base da campanha em escala real (marco A)\n\nGerados por `tools/mapa_dados.py` no GitHub Actions. Fontes: OpenStreetMap (ODbL), Géoportail de la Wallonie, Copernicus DEM.\nSão dados modernos e cartas antigas para **traçar** o mapa de 1815; nada aqui é ainda a reconstrução.\n\n## Registro da última execução\n\n```\n'+'\n'.join(LOG)+'\n```\n')
