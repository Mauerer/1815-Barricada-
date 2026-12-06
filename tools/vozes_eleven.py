# Vozes pela ElevenLabs (plano Starter, com licença comercial). Roda na ação "Vozes ElevenLabs" com o segredo ELEVENLABS_API_KEY.
#
#   python tools/vozes_eleven.py amostras
#     Procura na biblioteca de vozes da ElevenLabs três candidatas para cada papel (capitão em inglês e em português, francês
#     ferido, sargento francês, prussiano) e grava com cada uma as falas de teste abaixo, no Eleven v3 (e o capitão também no
#     Eleven v4, para comparar). Guarda em src/vozpag/eleven/ (fora do jogo, não gera APK) com eleven.json: quem é cada voz,
#     o que custou em créditos e o que deu errado. Gasta uns 2 mil dos 30 mil créditos do mês.
#
# Só a biblioteca padrão do Python: nada a instalar.
import json, os, sys, time, urllib.request, urllib.parse, urllib.error

API = 'https://api.elevenlabs.io'
KEY = os.environ.get('ELEVENLABS_API_KEY', '').strip()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'vozpag', 'eleven')
LOG = []


def log(*a):
    s = ' '.join(str(x) for x in a)
    LOG.append(s)
    print(s, flush=True)


def req(metodo, caminho, corpo=None, q=None, bruto=False):
    url = API + caminho + ('?' + urllib.parse.urlencode(q) if q else '')
    dados = json.dumps(corpo).encode() if corpo is not None else None
    r = urllib.request.Request(url, data=dados, method=metodo, headers={'xi-api-key': KEY, 'Content-Type': 'application/json', 'Accept': '*/*'})
    try:
        with urllib.request.urlopen(r, timeout=180) as resp:
            b = resp.read()
            return (resp.status, b if bruto else (json.loads(b) if b else {}))
    except urllib.error.HTTPError as e:
        txt = e.read().decode('utf-8', 'replace')[:400]
        return (e.code, txt)


def creditos():
    st, s = req('GET', '/v1/user/subscription')
    if st != 200:
        log('assinatura: erro', st, s)
        return None
    return {'plano': s.get('tier'), 'usados': s.get('character_count'), 'limite': s.get('character_limit'),
            'vozes': s.get('voice_slots_used', s.get('voice_count')), 'vozes_max': s.get('voice_limit'), 'renova': s.get('next_character_count_reset_unix')}


POR_PAPEL = 3
PAPEIS = {}
CFG = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'eleven')


def local_ok(v, loc):
    # a biblioteca devolve vozes que "falam" a língua pedida mas são de outro sotaque (pedindo francês, vieram americanos):
    # aqui fica só quem é da língua de verdade
    if not loc:
        return True
    if loc.get('locale') and not str(v.get('locale') or '').startswith(loc['locale']):
        return False
    if v.get('accent') in loc.get('fora', []) or v.get('voice_id') in loc.get('fora_ids', []):
        return False
    return True


def busca(filtros, ja, loc=None, n=None):
    n = n or POR_PAPEL
    for f in filtros:
        for ordem in ('usage_character_count_1y', None):
            q = dict(f, page_size=30)
            if ordem:
                q['sort'] = ordem
            st, r = req('GET', '/v1/shared-voices', q=q)
            if st != 200:
                log('  busca', f, ordem, 'erro', st, r)
                continue
            vs = [v for v in r.get('voices', []) if v.get('voice_id') not in ja and v.get('free_users_allowed', True) is not False and local_ok(v, loc)]
            # vozes de narração e de personagem primeiro; fora as de propaganda, meditação e notícias
            ruim = ('meditation', 'asmr', 'news', 'advertisement', 'conversational', 'social_media')
            vs.sort(key=lambda v: (str(v.get('use_case', '')).lower() in ruim, -(v.get('cloned_by_count') or 0)))
            if len(vs) >= n:
                return vs[:n], f
    return [], None


def fala(voz, lg, modelo, texto, dest):
    corpo = {'text': texto, 'model_id': modelo, 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75}, 'language_code': lg}
    for tentativa in range(3):
        st, b = req('POST', '/v1/text-to-speech/' + voz, corpo, q={'output_format': 'mp3_44100_128'}, bruto=True)
        if st == 200 and isinstance(b, bytes) and len(b) > 2000:
            open(dest, 'wb').write(b)
            return None
        erro = '%s %s' % (st, b if isinstance(b, str) else len(b))
        if st == 400 and 'language' in str(b) and 'language_code' in corpo:
            corpo.pop('language_code')
            continue
        if st in (429, 500, 502, 503):
            time.sleep(8 * (tentativa + 1))
            continue
        return erro
    return erro


def amostras(rodada):
    global OUT, PAPEIS
    cfg = json.load(open(os.path.join(CFG, rodada + '.json')))
    PAPEIS = cfg['papeis']
    OUT = os.path.join(OUT, rodada)
    os.makedirs(OUT, exist_ok=True)
    c0 = creditos()
    log('créditos antes:', c0)
    man = {'gerado': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'antes': c0, 'papeis': {}}
    ja = set()
    for papel, P in PAPEIS.items():
        log('==', papel)
        if P.get('fixas'):
            vs, f = P['fixas'], 'fixas'
        else:
            vs, f = busca(P['filtros'], ja, P.get('local'), P.get('n'))
        if not vs:
            log('  nenhuma voz achada')
            man['papeis'][papel] = {'nome': P['nome'], 'erro': 'nenhuma voz'}
            continue
        lista = []
        for k, v in enumerate(vs, 1):
            ja.add(v['voice_id'])
            info = {k2: v.get(k2) for k2 in ('name', 'voice_id', 'public_owner_id', 'accent', 'gender', 'age', 'descriptive', 'use_case', 'language', 'locale', 'description', 'cloned_by_count')}
            info['description'] = (info.get('description') or '')[:200]
            info['arquivos'] = []
            vid = v['voice_id']
            adicionada = None
            for j, fl in enumerate(P['falas'], 1):
                lg, texto = fl[0], fl[-1]
                modelo = fl[1] if len(fl) > 2 else cfg.get('modelo', 'eleven_v4')
                for mod in [modelo]:
                    nome = '%s_%d_%d_%s%s.mp3' % (papel, k, j, lg, '_v4' if mod == 'eleven_v4' else '')
                    erro = fala(vid, lg, mod, texto, os.path.join(OUT, nome))
                    if erro and adicionada is None and str(erro).startswith(('400', '403', '404', '422')):
                        # voz da biblioteca que precisa estar em "Minhas vozes": adiciona, grava e tira depois
                        st, r = req('POST', '/v1/voices/add/%s/%s' % (v.get('public_owner_id'), v['voice_id']), {'new_name': 'FS %s %d' % (papel, k)})
                        adicionada = r.get('voice_id') if st == 200 and isinstance(r, dict) else False
                        log('  adicionar', v.get('name'), st, '' if st == 200 else r)
                        if adicionada:
                            vid = adicionada
                            erro = fala(vid, lg, mod, texto, os.path.join(OUT, nome))
                    log('  ', nome, v.get('name'), '|', v.get('accent'), v.get('age'), v.get('descriptive'), '|', 'ok' if not erro else 'ERRO ' + str(erro))
                    info['arquivos'].append({'arq': nome, 'lingua': lg, 'modelo': mod, 'texto': texto, 'erro': erro})
            if adicionada:
                st, r = req('DELETE', '/v1/voices/' + adicionada)
                log('  tirada de Minhas vozes:', st)
            lista.append(info)
        man['papeis'][papel] = {'nome': P['nome'], 'filtro': f, 'vozes': lista}
    c1 = creditos()
    man['depois'] = c1
    if c0 and c1 and c0.get('usados') is not None and c1.get('usados') is not None:
        man['gastos'] = c1['usados'] - c0['usados']
        log('créditos gastos:', man['gastos'], '· restam', (c1['limite'] or 0) - c1['usados'], 'de', c1['limite'])
    man['log'] = LOG
    json.dump(man, open(os.path.join(OUT, 'eleven.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    if not KEY:
        print('falta o segredo ELEVENLABS_API_KEY')
        sys.exit(1)
    modo = (sys.argv[1:] or ['amostras'])[0]
    if modo.startswith('amostras'):
        amostras(modo)
    else:
        print('modo desconhecido:', modo)
        sys.exit(1)
