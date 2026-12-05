# Fontes do jogo

O jogo publicado é `game/index.html` (página única). Estes arquivos são as partes que entram nele:

- `lowpoly.js`, `lp_zvar.js` - os modelos (soldados, infectados e as variantes de roupa).
- `acoes.js`, `golpes.js`, `corpo.js`, `mole.js`, `zmorte.js`, `figs*.js`, `porta_*.js`, `bandeira.js`, `avental.js` - poses e animações.
- `cenario.js` - terreno, construções, árvores, veículos e o mapa da campanha (com o chão pintado).
- `camp_sim.js` - a simulação da campanha (sem gráficos; roda também no Node).
- `menu_page.js` - menu, configurações e som (a música é sintetizada).
- `camp_page.js` - a aba Campanha (folha de figuras, desenho, controles).
- `hud/` - o HUD em pixel art feito à mão: `fonte.py` (a fonte Barricada Px, glifo por glifo), `icones.py` (os ícones), `fazhud.py` (molduras, selos, flâmulas, a bandeira do Rei), `fazcss.py` (monta `hud_px.css` com tudo embutido). Para refazer: `python3 fazfonte.py && python3 fazhud.py && python3 fazcss.py`.
- `injeta.py` - cola as partes dentro do HTML (e o `hud/hud_px.css` no fim do estilo).
