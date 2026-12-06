#!/usr/bin/env python3
# As vozes do jogo, geradas pela ação "Vozes" do GitHub (que tem internet), a partir de src/i18n/falas.json:
#  - português e inglês: Kokoro-82M (hexgrad, licença Apache 2.0), uma voz por personagem (ELENCO, abaixo);
#  - o prussiano em alemão e o grito do sargento em francês: Piper (rhasspy/piper-voices). A licença de cada voz vem do
#    cartão do modelo e fica no manifesto; o jogo usa a primeira da lista PIPER com licença livre para uso comercial;
#  - cada arquivo: corta o silêncio das pontas, iguala o volume e vira mp3 mono de 24 kHz;
#  - confere cada um: a transcrição automática (faster-whisper) comparada ao texto, a duração e a altura média da voz;
#  - testes/: a mesma fala em cada voz candidata, para escolher o elenco ouvindo.
# Saída: game/sons/vozes/{pt,en,de,fr}/ID[_m|_f].mp3, game/sons/vozes/testes/*.mp3 e game/sons/vozes/vozes.json
import json, os, re, sys, wave, subprocess, difflib, unicodedata, time, traceback, urllib.request
import numpy as np

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(R, 'game', 'sons', 'vozes')
F = json.load(open(os.path.join(R, 'src', 'i18n', 'falas.json')))
SR = 24000
TMP = '/tmp/vozes'
os.makedirs(TMP, exist_ok=True)

# o elenco: voz do Kokoro (várias separadas por vírgula = a média delas), velocidade e, se houver, o tom em semitons
# (mudado depois, sem mexer no timbre). Em português só há duas vozes de homem (Alex e Santa), quase da mesma altura: o
# francês ferido usa o Alex espanhol (fala o português com sotaque de fora) um pouco mais agudo, e o sargento o Santa
# mais grave, para nenhum dos dois soar como o capitão
ELENCO = {
    'cap':   {'pt': ('pm_alex', .95),          'en': ('bm_george', .95)},
    'fer':   {'pt': ('em_alex', .9, 1.5),       'en': ('bm_lewis', .9)},
    'sgt':   {'pt': ('pm_santa', .93, -2),      'en': ('bm_daniel', .93)},
    'civ_m': {'pt': ('pm_santa,em_santa', 1.0), 'en': ('bm_fable', 1.0)},
    'civ_f': {'pt': ('pf_dora', 1.0),           'en': ('bf_emma', 1.0)},
}
# Piper: as vozes candidatas de cada idioma original, na ordem de preferência (pasta, nome, qualidade, falante)
PIPER = {
    'de': [('de/de_DE', 'thorsten', 'high', None), ('de/de_DE', 'thorsten_emotional', 'medium', 'neutral'),
           ('de/de_DE', 'karlsson', 'low', None), ('de/de_DE', 'pavoque', 'low', None)],
    'fr': [('fr/fr_FR', 'tom', 'medium', None), ('fr/fr_FR', 'gilles', 'low', None), ('fr/fr_FR', 'upmc', 'medium', 'pierre')],
}
PIPER_VEL = {'de': 1.05, 'fr': .95}   # length_scale: >1 mais devagar
# as audições: uma fala em cada voz candidata (homens: a terceira da abertura; mulheres: a primeira sobrevivente)
TESTE = {
    'm': ('CAP_ABRE_3', {'pt': ['pm_alex', 'pm_santa', 'pm_alex,em_alex', 'pm_santa,em_santa', 'pm_alex,pm_santa', 'em_alex'],
                         'en': ['bm_george', 'bm_lewis', 'bm_daniel', 'bm_fable', 'am_michael', 'am_fenrir', 'am_onyx']}),
    'f': ('SOB_1', {'pt': ['pf_dora', 'pf_dora,ef_dora', 'pf_dora,if_sara', 'ff_siwis'],
                    'en': ['bf_emma', 'bf_isabella', 'bf_alice', 'bf_lily', 'af_heart']}),
}
LIVRE = re.compile(r'\b(CC0|CC[- ]?BY(?![- ]?NC)(?:[- ]?SA)?|MIT|Apache|Public Domain|Domínio público|BSD)', re.I)
ERROS = []
MAN = {'gerado': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'motores': {}, 'elenco': ELENCO, 'piper': {}, 'falas': {}, 'testes': []}


def log(*a):
    print(*a, flush=True)


# ---------- áudio: ler e escrever wav, limpar as pontas, igualar o volume, medir a altura, gravar o mp3
def ler_wav(p):
    with wave.open(p, 'rb') as w:
        sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        b = w.readframes(n)
    a = np.frombuffer(b, dtype={2: np.int16, 4: np.int32}[sw]).astype(np.float32) / (32768. if sw == 2 else 2147483648.)
    if ch > 1:
        a = a.reshape(-1, ch).mean(1)
    return a, sr


def grava_wav(p, a, sr):
    a = np.clip(a, -1, 1)
    with wave.open(p, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((a * 32767).astype('<i2').tobytes())


def limpa(a, sr):
    a = np.asarray(a, dtype=np.float32).copy()
    a -= a.mean()
    fr = max(1, int(sr * .01)); n = len(a) // fr
    if n < 5:
        return a
    e = 20 * np.log10(np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)) + 1e-9)
    thr = max(-55., e.max() - 42.)
    idx = np.where(e > thr)[0]
    i0 = max(0, idx[0] - 3) * fr; i1 = min(n, idx[-1] + 8) * fr
    a = a[i0:i1]
    f = min(len(a) // 4, int(sr * .008))
    if f > 1:
        a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    # o volume: a fala (quadros acima do limiar) a -20 dBFS de média, sem passar de -1 dBFS no pico
    n = len(a) // fr
    q = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1)); v = q[20 * np.log10(q + 1e-9) > thr]
    rms = float(np.sqrt((v ** 2).mean())) if len(v) else float(np.sqrt((a ** 2).mean()) + 1e-9)
    g = 10 ** (-20 / 20) / max(rms, 1e-6)
    pk = float(np.abs(a).max()) * g
    if pk > .89:
        g *= .89 / pk
    a = a * g
    return np.concatenate([np.zeros(int(sr * .05), np.float32), a, np.zeros(int(sr * .15), np.float32)])


def altura(a, sr):
    # a altura média da voz (Hz): autocorrelação em janelas de 40 ms, só nos trechos com voz
    fr = int(sr * .04); hop = int(sr * .01); lo, hi = int(sr / 400), int(sr / 60); f0 = []
    lim = .1 * float(np.abs(a).max() or 1)
    for i in range(0, len(a) - fr, hop):
        x = a[i:i + fr] - a[i:i + fr].mean()
        if np.sqrt((x ** 2).mean()) < lim * .5:
            continue
        X = np.fft.rfft(x * np.hanning(fr), 2 * fr); c = np.fft.irfft(np.abs(X) ** 2)[:fr]
        if c[0] <= 0:
            continue
        c = c / c[0]; k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .5:
            f0.append(sr / k)
    return round(float(np.median(f0)), 1) if f0 else 0.


def tom(a, sr, st):
    # muda o tom em st semitons sem mudar a duração nem o timbre (rubberband, com os formantes preservados); sem o
    # rubberband, muda junto o timbre (asetrate), o que em 1 ou 2 semitons ainda soa natural
    w = os.path.join(TMP, 't.wav'); o = os.path.join(TMP, 't2.wav'); grava_wav(w, a, sr); k = 2 ** (st / 12)
    for af in ('rubberband=pitch=%.5f:formant=preserved:pitchq=quality' % k, 'asetrate=%d,aresample=%d,atempo=%.5f' % (round(sr * k), sr, 1 / k)):
        r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-af', af, '-ar', str(sr), o], capture_output=True, text=True)
        if not r.returncode:
            MAN.setdefault('tom', af.split('=')[0]); return ler_wav(o)[0]
        log('tom: %s falhou: %s' % (af.split('=')[0], r.stderr[-200:]))
    raise RuntimeError('ffmpeg não mudou o tom')


def mp3(a, sr, dest):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    w = os.path.join(TMP, 'x.wav'); grava_wav(w, a, sr)
    r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '48k', dest],
                       capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError('ffmpeg: ' + r.stderr[-400:])


# ---------- os motores
PIPE = {}


def kokoro(texto, lg, voz, vel):
    from kokoro import KPipeline
    code = {'pt': 'p', 'en': 'b'}[lg]
    if code not in PIPE:
        PIPE[code] = KPipeline(lang_code=code, repo_id='hexgrad/Kokoro-82M')
    partes = []
    for r in PIPE[code](texto, voice=voz, speed=vel, split_pattern=None):
        a = getattr(r, 'audio', None)
        if a is None and isinstance(r, tuple):
            a = r[2]
        if a is None:
            continue
        partes.append(a.detach().cpu().numpy() if hasattr(a, 'detach') else np.asarray(a))
    if not partes:
        raise RuntimeError('Kokoro não devolveu áudio')
    return np.concatenate(partes).astype(np.float32), 24000


VOZP = {}


def baixa(url, dest):
    if not os.path.exists(dest):
        req = urllib.request.Request(url, headers={'User-Agent': 'form-square-vozes'})
        open(dest, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    return dest


def piper_voz(pasta, nome, q):
    k = '%s-%s-%s' % (pasta.split('/')[-1], nome, q)
    if k in VOZP:
        return VOZP[k]
    base = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/%s/%s/%s/' % (pasta, nome, q)
    onnx = baixa(base + k + '.onnx', os.path.join(TMP, k + '.onnx'))
    cfg = json.load(open(baixa(base + k + '.onnx.json', os.path.join(TMP, k + '.onnx.json'))))
    try:
        card = open(baixa(base + 'MODEL_CARD', os.path.join(TMP, k + '.card'))).read()
    except Exception as e:
        card = ''
    lic = [l.split(':', 1)[1].strip() for l in card.splitlines() if 'license' in l.lower() and ':' in l]
    from piper import PiperVoice
    VOZP[k] = (PiperVoice.load(onnx), cfg, k)
    MAN['piper'][k] = {'licenca': '; '.join(lic) or '?', 'livre': bool(lic) and all(LIVRE.search(x) for x in lic),
                       'falantes': sorted((cfg.get('speaker_id_map') or {}).keys())[:20], 'cartao': card[:1500]}
    log('Piper', k, '· licença:', MAN['piper'][k]['licenca'], '· livre:', MAN['piper'][k]['livre'])
    return VOZP[k]


def piper(texto, pasta, nome, q, spk, ls):
    v, cfg, k = piper_voz(pasta, nome, q)
    sid = (cfg.get('speaker_id_map') or {}).get(spk) if spk else None
    tmp = os.path.join(TMP, 'p.wav')
    try:
        from piper import SynthesisConfig
        sc = SynthesisConfig(speaker_id=sid, length_scale=ls)
        with wave.open(tmp, 'wb') as wf:
            v.synthesize_wav(texto, wf, syn_config=sc)
    except ImportError:
        with wave.open(tmp, 'wb') as wf:
            v.synthesize(texto, wf, speaker_id=sid, length_scale=ls)
    return ler_wav(tmp)


# ---------- a conferência: transcrição automática
ASR = {'m': None, 'falhou': False}


def norm(t):
    t = re.sub(r'\([^)]*\)', ' ', t.lower())
    t = unicodedata.normalize('NFKD', t)
    t = ''.join(c for c in t if not unicodedata.combining(c))
    return ' '.join(re.sub(r"[^a-z0-9ß ]+", ' ', t).split())


def transcreve(path, lg, ref):
    if ASR['falhou']:
        return None, None
    try:
        if ASR['m'] is None:
            from faster_whisper import WhisperModel
            ASR['m'] = WhisperModel('small', device='cpu', compute_type='int8')
        segs, _ = ASR['m'].transcribe(path, language=lg, beam_size=1, condition_on_previous_text=False)
        t = ' '.join(s.text.strip() for s in segs).strip()
        return t, round(difflib.SequenceMatcher(None, norm(t), norm(ref)).ratio(), 3)
    except Exception as e:
        ASR['falhou'] = True; ERROS.append('whisper: %r' % e); log('whisper falhou:', repr(e))
        return None, None


def faz(nome_arq, gera, lg, ref, extra):
    t0 = time.time()
    a, sr = gera()
    if extra.get('tom'):
        a = tom(a, sr, extra['tom'])
    a = limpa(a, sr)
    dest = os.path.join(OUT, nome_arq)
    mp3(a, sr, dest)
    d = dict(extra, arq=nome_arq, dur=round(len(a) / sr, 2), f0=altura(a, sr), kb=round(os.path.getsize(dest) / 1024, 1))
    d['asr'], d['nota'] = transcreve(dest, lg, ref)
    log('%-28s %5.2fs %6.1fHz %s %.1fs' % (nome_arq, d['dur'], d['f0'], d['nota'], time.time() - t0))
    return d


def tenta(nome_arq, *a):
    try:
        return faz(nome_arq, *a)
    except Exception as e:
        ERROS.append('%s: %r' % (nome_arq, e)); log('ERRO', nome_arq, repr(e)); traceback.print_exc()
        return None


def main():
    # sem argumentos, gera tudo; com argumentos (ids de fala ou personagens: cap, fer, sgt, pru, civ), só essas falas, e
    # o resto do manifesto fica como estava
    pedidos = ' '.join(sys.argv[1:]).replace(',', ' ').split()
    so = {f['id'] for f in F if f['id'] in pedidos or f['quem'] in pedidos}
    if pedidos and not so:
        log('nada a gerar para', pedidos); return
    mp = os.path.join(OUT, 'vozes.json')
    if so and os.path.exists(mp):
        velho = json.load(open(mp))
        MAN['falas'] = velho.get('falas', {}); MAN['testes'] = velho.get('testes', []); MAN['piper'] = velho.get('piper', {})
    try:
        import importlib.metadata as md
        MAN['motores'] = {p: md.version(p) for p in ('kokoro', 'misaki', 'piper-tts', 'faster-whisper', 'torch') if _tem(md, p)}
    except Exception:
        pass
    MAN['motores']['licencas'] = {'kokoro': 'Apache-2.0 (hexgrad/Kokoro-82M)', 'piper-tts': 'GPL-3.0 (só o programa; não vai no jogo)'}
    # o idioma original: a primeira voz livre de cada idioma (e as outras, como audição)
    esc = {}
    for lg, L in PIPER.items():
        for (pasta, nome, q, spk) in L:
            try:
                _, _, k = piper_voz(pasta, nome, q)
                if lg not in esc and MAN['piper'][k]['livre']:
                    esc[lg] = (pasta, nome, q, spk)
            except Exception as e:
                ERROS.append('piper %s %s: %r' % (lg, nome, e)); log('ERRO piper', lg, nome, repr(e))
        if lg not in esc and L:
            esc[lg] = L[0]; ERROS.append('%s: nenhuma voz com licença livre conferida; usando %s' % (lg, L[0][1]))
    MAN['original'] = {lg: '%s-%s-%s%s' % (v[0].split('/')[-1], v[1], v[2], ('#' + v[3]) if v[3] else '') for lg, v in esc.items()}
    for f in F:
        if so and f['id'] not in so:
            continue
        reg = MAN['falas'][f['id']] = {}
        if f.get('orig'):
            lg = f['orig']
            if lg not in esc:
                continue
            pasta, nome, q, spk = esc[lg]
            d = tenta('%s/%s.mp3' % (lg, f['id']), lambda: piper(f['voz'][lg], pasta, nome, q, spk, PIPER_VEL[lg]), lg, f[lg],
                      {'motor': 'piper', 'voz': MAN['original'][lg], 'texto': f['voz'][lg]})
            if d:
                reg[lg] = d
            continue
        for lg in ('pt', 'en'):
            for g in (('m', 'f') if f.get('g') else ('',)):
                papel = (f['quem'] + '_' + g) if g else f['quem']
                voz, vel, st = (tuple(ELENCO[papel][lg]) + (0,))[:3]
                arq = '%s/%s%s.mp3' % (lg, f['id'], ('_' + g) if g else '')
                d = tenta(arq, lambda: kokoro(f['voz'][lg], lg, voz, vel), lg, f[lg],
                          dict({'motor': 'kokoro', 'voz': voz, 'vel': vel, 'texto': f['voz'][lg]}, **({'tom': st} if st else {})))
                if d:
                    reg[lg + (('_' + g) if g else '')] = d
    if not so:
        # as audições
        FI = {f['id']: f for f in F}
        for sexo, (fid, C) in TESTE.items():
            f = FI[fid]
            for lg, vozes in C.items():
                papel = 'cap' if sexo == 'm' else 'civ_f'
                for voz in vozes:
                    arq = 'testes/%s_%s_%s.mp3' % (sexo, lg, voz.replace(',', '+'))
                    d = tenta(arq, lambda: kokoro(f['voz'][lg], lg, voz, ELENCO[papel][lg][1]), lg, f[lg],
                              {'motor': 'kokoro', 'voz': voz, 'fala': fid, 'lg': lg, 'sexo': sexo, 'texto': f['voz'][lg]})
                    if d:
                        MAN['testes'].append(d)
        for lg, L in PIPER.items():
            fid = 'PRU_1' if lg == 'de' else 'SGT_GRITO'
            f = FI[fid]
            for (pasta, nome, q, spk) in L:
                k = '%s-%s-%s' % (pasta.split('/')[-1], nome, q)
                if k not in MAN['piper']:
                    continue
                arq = 'testes/%s_%s%s.mp3' % (lg, k, ('_' + spk) if spk else '')
                d = tenta(arq, lambda: piper(f['voz'][lg], pasta, nome, q, spk, PIPER_VEL[lg]), lg, f[lg],
                          {'motor': 'piper', 'voz': k + (('#' + spk) if spk else ''), 'fala': fid, 'lg': lg, 'texto': f['voz'][lg],
                           'licenca': MAN['piper'][k]['licenca'], 'livre': MAN['piper'][k]['livre']})
                if d:
                    MAN['testes'].append(d)
    MAN['erros'] = ERROS
    MAN['parcial'] = sorted(so) if so else []
    os.makedirs(OUT, exist_ok=True)
    json.dump(MAN, open(os.path.join(OUT, 'vozes.json'), 'w'), ensure_ascii=False, indent=1)
    # o resumo
    tudo = [d for r in MAN['falas'].values() for d in r.values()] + MAN['testes']
    notas = sorted((d['nota'], d['arq'], d.get('asr')) for d in tudo if d.get('nota') is not None)
    log('\n%d arquivos, %.1f MB, %.0f s de fala' % (len(tudo), sum(d['kb'] for d in tudo) / 1024, sum(d['dur'] for d in tudo)))
    if notas:
        log('transcrição: mediana %.2f; as 12 piores:' % notas[len(notas) // 2][0])
        for n, a, t in notas[:12]:
            log('  %.2f %s → %s' % (n, a, t))
    for papel in ELENCO:
        for lg in ('pt', 'en'):
            fs = [d['f0'] for r in MAN['falas'].values() for k, d in r.items() if d.get('voz') == ELENCO[papel][lg][0] and k.startswith(lg) and d['f0']]
            if fs:
                log('altura %s %s (%s): mediana %.0f Hz' % (papel, lg, ELENCO[papel][lg][0], float(np.median(fs))))
    log('erros:', len(ERROS)); [log(' ', e) for e in ERROS]


def _tem(md, p):
    try:
        md.version(p); return True
    except Exception:
        return False


if __name__ == '__main__':
    main()
