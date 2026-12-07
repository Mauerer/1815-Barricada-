# Form Square!

RTS de companhia para celular, nas guerras napoleônicas, contra hordas de infectados. Primeira campanha: o 3º Batalhão dos Royal Scots abre caminho por Flandres (junho de 1815) até Hougoumont.

A campanha se joga de uma vez, com pontos salvos pelo caminho. Capítulo I: a marcha de Bois-Seigneur-Isaac a Hougoumont. Capítulo II (The Last Line): a defesa da fazenda, com um pelotão do 95º de Fuzileiros (rifles) e duas peças da Royal Artillery, contra quatro ondas que saem do bosque.

- `game/index.html` - o jogo (página única, three.js r128), em português e inglês.
- `src/i18n/` - as falas (`falas.py`, com o nome do arquivo de voz de cada uma) e a interface em inglês (`ui_en.py`); `gera_i18n.py` monta o dicionário do jogo.
- `game/sons/vozes/` - as vozes das falas, geradas pela ação **Vozes** (`tools/vozes_gera.py`): português e inglês com o Kokoro-82M (hexgrad, Apache 2.0); o prussiano em alemão com a voz Thorsten e o grito do sargento em francês com a voz Gilles, as duas do Piper (CC0). O manifesto `vozes.json` diz a voz, a duração e a conferência por transcrição de cada arquivo; `testes/` tem as vozes candidatas.
- Os efeitos e ambientes são gravações do BigSoundBank (Joseph Sardin, CC0); a lista está em `game/sons/creditos.json`.
- A cada mudança no jogo em `main`, o GitHub Actions gera o APK e publica em **Releases**.
