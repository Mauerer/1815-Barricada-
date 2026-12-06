# Form Square!

RTS de companhia para celular, nas guerras napoleônicas, contra hordas de infectados. Primeira campanha: o 3º Batalhão dos Royal Scots abre caminho por Flandres (junho de 1815) até Hougoumont.

- `game/index.html` - o jogo (página única, three.js r128), em português e inglês.
- `src/i18n/` - as falas (`falas.py`, com o nome do arquivo de voz de cada uma) e a interface em inglês (`ui_en.py`); `gera_i18n.py` monta o dicionário do jogo.
- A cada push em `main`, o GitHub Actions gera o APK e publica em **Releases**.
