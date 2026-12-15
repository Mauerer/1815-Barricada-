# Vozes pela ElevenLabs (plano Starter, com licença comercial). Roda na ação "Vozes ElevenLabs" com o segredo ELEVENLABS_API_KEY.
#
#   python tools/vozes_eleven.py amostras2          (ou outra rodada: tools/eleven/<rodada>.json)
#     Vozes candidatas por papel, fixas ou buscadas na biblioteca da ElevenLabs, gravando as falas de teste da rodada.
#     Guarda em src/vozpag/eleven/<rodada>/ (fora do jogo, não gera APK) com eleven.json: quem é cada voz e o custo em créditos.
#
#   python tools/vozes_eleven.py falas [ids ou papéis]
#     Grava as falas do jogo (src/i18n/falas.json) com o elenco escolhido (tools/eleven/elenco.json) em game/sons/vozes/, no
#     Eleven v4, com a marca de atuação de cada fala entre colchetes na frente (em inglês; o modelo não a lê em voz alta).
#     Não regrava o que já está gravado com o mesmo texto, a mesma voz e o mesmo modelo. Depois confere cada arquivo pela
#     transcrição automática (faster-whisper, se estiver instalado) e anota no manifesto game/sons/vozes/vozes.json.
#     v97: um arquivo com ! na frente (ex.: !fr/SOL_CAI_1_1.mp3) é regravado mesmo que já exista (a fala saiu errada).
#     v97: cada arquivo novo sai com a mesma sonoridade de todos (EBU R128, -17 LUFS; ganho fixo e um limitador só nos picos),
#     para nenhuma voz sair baixa demais no jogo (precisa do ffmpeg).
#
# Só a biblioteca padrão do Python (o faster-whisper e o ffprobe são opcionais).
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


# ---- as falas do jogo
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
VOZES = os.path.join(RAIZ, 'game', 'sons', 'vozes')
# o que a voz leria errado: números e sinais (os nomes de lugar a ElevenLabs lê bem como estão)
FALADO = {'pt': [('45º', 'quadragésimo quinto'), ('cartões I e II', 'cartões um e dois'), ('botão 2×', 'botão dois vezes'), ('…', '...')],
          'en': [('cards I and II', 'cards one and two'), ('2× button', 'two times button'), ('…', '...')],
          'de': [], 'fr': []}


def falado(t, lg):
    for a, b in FALADO.get(lg, []):
        t = t.replace(a, b)
    return t


def iguala(p, alvo=-17.0):
    """v97: a mesma sonoridade para todas as vozes (EBU R128): mede, aplica o ganho que falta até o alvo e um limitador que
    segura só os picos (-1,5 dB). Os gritos curtíssimos (sem medida integrada) vão pelo pico (-2 dB). Devolve a medida antiga"""
    import subprocess, re
    try:
        r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True, timeout=60)
        m = re.search(r'"input_i"\s*:\s*"(-?inf|-?[\d.]+)"', r.stderr)
        if m and 'inf' not in m.group(1) and float(m.group(1)) > -70:
            lu = float(m.group(1))
            af = 'volume=%.2fdB,alimiter=limit=0.84:attack=3:release=60:level=false:latency=true' % (alvo - lu)
        else:
            r2 = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True, timeout=60)
            lu = None
            af = 'volume=%.2fdB' % (-2.0 - float(re.search(r'max_volume: (-?[\d.]+) dB', r2.stderr).group(1)))
        tmp = p + '.tmp.mp3'
        r3 = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', '-i', p, '-af', af, '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '128k', tmp],
                            capture_output=True, text=True, timeout=120)
        if r3.returncode == 0:
            os.replace(tmp, p)
            return lu if lu is not None else 'pico'
        log('  sem igualar o volume:', p, r3.stderr[-200:])
    except Exception as e:
        log('  sem igualar o volume:', p, repr(e))
    return None


def dur(p):
    try:
        import subprocess
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, timeout=30)
        return round(float(r.stdout.strip()), 2)
    except Exception:
        return None


def pedidos(F, E, filtro):
    """(id, chave do manifesto, arquivo, língua, voz, texto) de tudo o que o elenco cobre"""
    P = []
    for f in F:
        if filtro and f['id'] not in filtro and f['quem'] not in filtro:
            continue
        tag = f.get('tag')
        tx = lambda lg, t: ('[%s] ' % tag if tag else '') + falado(t, lg)
        q = f['quem']
        if f.get('orig') and f.get('g'):
            # v75: os civis falam francês: uma voz de homem e outra de mulher (o jogo escolhe pela figura)
            lg = f['orig']
            for sx in ('m', 'f'):
                v = (E.get('civ_' + sx) or {}).get(lg)
                if v: P.append((f['id'], '%s_%s' % (lg, sx), '%s/%s_%s.mp3' % (lg, f['id'], sx), lg, v, tx(lg, f[lg])))
            continue
        if f.get('orig'):
            lg = f['orig']
            v = (E.get(q) or {}).get(lg) or (E.get(q) or {}).get('voz')
            if v: P.append((f['id'], lg, '%s/%s.mp3' % (lg, f['id']), lg, v, tx(lg, f[lg])))
            continue
        if f.get('cat'):
            # os soldados falam a própria língua: escoceses inglês, prussianos alemão, franceses francês
            for lg in ('en', 'de', 'fr'):
                if not f.get(lg):
                    continue
                # v94: o comentário que só um francês ou só um prussiano diz (BARK_SO) é gravado só nessa língua
                if f.get('so') and lg != f['so']:
                    continue
                for k, v in enumerate((E.get('sol') or {}).get(lg, []), 1):
                    P.append((f['id'], '%s_%d' % (lg, k), '%s/%s_%d.mp3' % (lg, f['id'], k), lg, v, tx(lg, f[lg])))
            continue
        for lg in ('pt', 'en'):
            if f.get('g'):
                for sx in ('m', 'f'):
                    v = (E.get('civ_' + sx) or {}).get(lg)
                    if v: P.append((f['id'], '%s_%s' % (lg, sx), '%s/%s_%s.mp3' % (lg, f['id'], sx), lg, v, tx(lg, f[lg])))
            else:
                v = (E.get(q) or {}).get(lg) or (E.get(q) or {}).get('voz')
                if v: P.append((f['id'], lg, '%s/%s.mp3' % (lg, f['id']), lg, v, tx(lg, f[lg])))
    return P


# v97: as interjeições (aaargh, ugh, hhkk…) não contam na nota: cada gravação as solta do seu jeito
_INTER = r'^(a+h*|a+r+g+h*|u+g+h*|n+g+h*|h+k+|h+a+h*|h+y+a+h*|r+a+g+h*|o+h+|g+r+|e+h+|u+h+|m+h*|pff+t*|hmm+)$'


def confere(itens, modelo=None):
    """transcrição automática de cada arquivo: nota de 0 a 1 contra o texto, e se alguma palavra da marca foi lida.
    v97: o modelo grande (large-v3, busca com 5 caminhos) por padrão: o pequeno errava muito nos gritos em francês"""
    try:
        from faster_whisper import WhisperModel
        import difflib, re, unicodedata
    except Exception as e:
        log('sem conferência pela transcrição:', repr(e))
        return
    modelo = modelo or os.environ.get('CONFERE_MODELO') or 'large-v3'
    log('conferência pela transcrição:', modelo, '·', len(itens), 'arquivos')
    m = WhisperModel(modelo, device='cpu', compute_type='int8')
    nrm = lambda t: [w for w in re.sub(r"[^a-z0-9 ]", ' ', unicodedata.normalize('NFKD', t.lower().replace("'", ' ').replace('’', ' ')).encode('ascii', 'ignore').decode()).split() if not re.match(_INTER, w)]
    for d in itens:
        try:
            segs, _ = m.transcribe(os.path.join(VOZES, d['arq']), language=d['lingua'], beam_size=5, condition_on_previous_text=False)
            asr = ' '.join(x.text.strip() for x in segs)
        except Exception as e:
            d['asr'] = 'erro: %r' % e
            continue
        corpo = d['texto'].split('] ', 1)[-1] if d['texto'].startswith('[') else d['texto']
        a, b = nrm(corpo), nrm(asr)
        d['asr'] = asr
        d['nota'] = round(difflib.SequenceMatcher(None, a, b).ratio(), 3)
        if d['texto'].startswith('['):
            marca = set(nrm(d['texto'][1:d['texto'].index(']')])) - set(a)
            lidas = sorted(marca & set(b))
            if lidas:
                d['marca_lida'] = lidas


def conferir(filtro):
    """v97: modo confere: transcreve de novo, sem gravar nada (não gasta créditos), os arquivos pedidos (lg/ARQ.mp3) ou as falas
    pedidas (ids), e grava o resultado em src/vozpag/eleven/confere.json (o manifesto do jogo fica como está)"""
    mp = os.path.join(VOZES, 'vozes.json')
    MAN = json.load(open(mp))
    quer = set(filtro)
    itens = []
    for fid, reg in MAN.get('falas', {}).items():
        for k, d in reg.items():
            if d.get('arq') in quer or fid in quer:
                itens.append(dict(d, fid=fid, chave=k, asr_antes=d.get('asr'), nota_antes=d.get('nota')))
    confere(itens)
    os.makedirs(OUT, exist_ok=True)
    json.dump({'gerado': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'itens': itens}, open(os.path.join(OUT, 'confere.json'), 'w'), ensure_ascii=False, indent=1)
    for d in sorted(itens, key=lambda d: d.get('nota', 0)):
        log('  %.2f (antes %.2f) %s | %s | ouvido: %s' % (d.get('nota', 0), d.get('nota_antes') or 0, d['arq'], d['texto'], d.get('asr')))


def falas(filtro):
    E = json.load(open(os.path.join(CFG, 'elenco.json')))
    modelo = E.get('modelo', 'eleven_v4')
    F = json.load(open(os.path.join(RAIZ, 'src', 'i18n', 'falas.json')))
    mp = os.path.join(VOZES, 'vozes.json')
    MAN = json.load(open(mp)) if os.path.exists(mp) else {'falas': {}}
    MAN.setdefault('falas', {})
    # v97: '!lg/ID_n.mp3' regrava esse arquivo mesmo que já exista (e a fala dele entra no filtro)
    import re
    forca = {f[1:] for f in filtro if f.startswith('!')}
    filtro = [f for f in filtro if not f.startswith('!')] + [re.sub(r'_(\d+|m|f)$', '', os.path.basename(a)[:-4]) for a in forca]
    P = pedidos(F, E, set(filtro))
    falta = []
    for fid, chave, arq, lg, v, texto in P:
        old = MAN['falas'].get(fid, {}).get(chave, {})
        if arq not in forca and old.get('motor') == 'eleven' and old.get('voz') == v and old.get('texto') == texto and old.get('modelo') == modelo and os.path.exists(os.path.join(VOZES, arq)):
            continue
        falta.append((fid, chave, arq, lg, v, texto))
    nchar = sum(len(x[5]) for x in falta)
    c0 = creditos()
    log('a gravar: %d arquivos, %d caracteres (de %d que o elenco cobre) · créditos:' % (len(falta), nchar, len(P)), c0)
    if c0 and c0.get('limite') and c0.get('usados') is not None and nchar > (c0['limite'] - c0['usados']):
        log('PAROU: os caracteres passam do que resta de créditos')
        sys.exit(1)
    # o que o elenco não cobre mais (o capitão em português, os franceses em português e inglês…) sai do manifesto e do disco
    plano = {}
    for x in P:
        plano.setdefault(x[0], set()).add(x[1])
    tirados = 0
    for fid, ks in plano.items():
        reg = MAN['falas'].get(fid, {})
        for k in [k for k in reg if k not in ks]:
            arq = reg[k].get('arq')
            if arq and os.path.exists(os.path.join(VOZES, arq)):
                os.remove(os.path.join(VOZES, arq))
            del reg[k]
            tirados += 1
    log('tirados do manifesto (não são mais desta voz ou desta língua):', tirados)
    novos, erros = [], []
    for n, (fid, chave, arq, lg, v, texto) in enumerate(falta, 1):
        dest = os.path.join(VOZES, arq)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        e = fala(v, lg, modelo, texto, dest)
        if e:
            erros.append((arq, e))
            log('  ERRO', arq, e)
            continue
        lu = iguala(dest)
        d = {'motor': 'eleven', 'modelo': modelo, 'voz': v, 'texto': texto, 'arq': arq, 'lingua': lg, 'dur': dur(dest), 'kb': round(os.path.getsize(dest) / 1024, 1)}
        if lu is not None:
            d['lufs_orig'] = lu
        MAN['falas'].setdefault(fid, {})[chave] = d
        novos.append(d)
        if n % 10 == 0:
            log('  %d/%d' % (n, len(falta)))
    confere(novos)
    c1 = creditos()
    MAN['gerado'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    MAN.setdefault('motores', {})['eleven'] = modelo
    MAN['elenco_eleven'] = E
    if c0 and c1 and c0.get('usados') is not None and c1.get('usados') is not None:
        MAN['eleven_gastos'] = c1['usados'] - c0['usados']
        log('créditos gastos:', MAN['eleven_gastos'], '· restam', c1['limite'] - c1['usados'], 'de', c1['limite'])
    json.dump(MAN, open(mp, 'w'), ensure_ascii=False, indent=1)
    ruins = sorted([d for d in novos if d.get('nota') is not None and (d['nota'] < .8 or d.get('marca_lida'))], key=lambda d: d['nota'])
    log('gravados %d, erros %d; conferência: %d abaixo de 0,8 ou com a marca lida' % (len(novos), len(erros), len(ruins)))
    for d in ruins[:25]:
        log('  %.2f %s | %s | ouvido: %s%s' % (d['nota'], d['arq'], d['texto'], d.get('asr'), ' | MARCA LIDA: ' + ','.join(d['marca_lida']) if d.get('marca_lida') else ''))
    if erros:
        sys.exit(1)


# ---- música (Eleven Music): python tools/vozes_eleven.py musica  (tools/eleven/musica.json -> src/vozpag/eleven/musica/)
def musica(nomecfg='musica'):
    # nomecfg: outro arquivo de faixas em tools/eleven/ (ex.: musica_ww2); os mp3 saem com o prefixo dele, sem apagar os do menu
    cfg = json.load(open(os.path.join(CFG, nomecfg + '.json')))
    pre = cfg.get('prefixo', 'menu')
    out = os.path.join(RAIZ, 'src', 'vozpag', 'eleven', 'musica')
    os.makedirs(out, exist_ok=True)
    c0 = creditos()
    log('créditos antes:', c0)
    man = {'gerado': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'faixas': []}
    for k, f in enumerate(cfg['faixas'], 1):
        corpo = {'prompt': f['prompt'], 'music_length_ms': int(f.get('ms', 90000)), 'force_instrumental': bool(f.get('instrumental', True))}
        erro = None
        for modelo in ([cfg['modelo']] if cfg.get('modelo') else []) + [None]:
            if modelo:
                corpo['model_id'] = modelo
            else:
                corpo.pop('model_id', None)
            st, b = req('POST', '/v1/music', corpo, q={'output_format': 'mp3_44100_128'}, bruto=True)
            if st == 200 and isinstance(b, bytes) and len(b) > 20000:
                nome = '%s_%d.mp3' % (pre, k)
                open(os.path.join(out, nome), 'wb').write(b)
                man['faixas'].append({'arq': nome, 'nome': f['nome'], 'prompt': f['prompt'], 'modelo': modelo, 'dur': dur(os.path.join(out, nome))})
                log('  ok', nome, f['nome'], modelo, len(b) // 1024, 'kB')
                erro = None
                break
            erro = '%s %s' % (st, b if isinstance(b, str) else len(b))
            log('  erro', f['nome'], modelo, erro)
            if st in (401, 403):
                break
        if erro:
            man['faixas'].append({'nome': f['nome'], 'erro': erro})
        c = creditos()
        if c and c0 and c.get('usados') is not None:
            log('  créditos gastos até aqui:', c['usados'] - c0['usados'], '· restam', c['limite'] - c['usados'])
    man['depois'] = creditos()
    man['log'] = LOG
    json.dump(man, open(os.path.join(out, nomecfg + '.json'), 'w'), ensure_ascii=False, indent=1)
    if not any('arq' in f for f in man['faixas']):
        sys.exit(1)


if __name__ == '__main__':
    if not KEY:
        print('falta o segredo ELEVENLABS_API_KEY')
        sys.exit(1)
    modo = (sys.argv[1:] or ['amostras'])[0]
    if modo.startswith('amostras'):
        amostras(modo)
    elif modo == 'falas':
        falas(sys.argv[2:])
    elif modo == 'musica':
        musica((sys.argv[2:] or ['musica'])[0])
    elif modo == 'confere':
        conferir(sys.argv[2:])
    else:
        print('modo desconhecido:', modo)
        sys.exit(1)
