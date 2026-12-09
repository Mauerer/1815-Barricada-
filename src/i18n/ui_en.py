# Interface do jogo em inglês: cada texto exato em português e a tradução. As falas ficam em falas.py; os textos montados
# com números e nomes (avisos, contadores, ficha) são traduzidos pelas regras de boneco/i18n.js.
UI = [
 # menu e configurações
 ('Barricada 1815', 'Barricada 1815'),
 ('3º Batalhão dos Royal Scots · Flandres, junho de 1815', '3rd Battalion, Royal Scots · Flanders, June 1815'),
 ('Campanha', 'Campaign'), ('Mapa da campanha', 'Campaign map'), ('Oficina de modelos', 'Model workshop'), ('Configurações', 'Settings'),
 ('Música', 'Music'), ('Desligada', 'Off'), ('Baixa', 'Low'), ('Média', 'Medium'), ('Alta', 'High'),
 ('Efeitos', 'Effects'), ('Desligados', 'Off'), ('Baixos', 'Low'), ('Médios', 'Medium'), ('Altos', 'High'),
 ('Resolução', 'Resolution'), ('Acabamento', 'Post-processing'), ('Ligado', 'On'), ('Desligado', 'Off'),
 ('Cenário', 'Scenery'), ('Pixelado', 'Pixelated'), ('Liso', 'Smooth'), ('Figuras', 'Figures'), ('Leves', 'Light'), ('Nítidas', 'Sharp'),
 ('Idioma', 'Language'), ('Voltar', 'Back'),
 ('Toque na tela para ligar o som', 'Tap the screen to turn on the sound'),
 ('Música: “Luto”, feita no Eleven Music · sons gravados: BigSoundBank.com (CC0)',
  'Music: “Mourning”, made with Eleven Music · recorded sounds: BigSoundBank.com (CC0)'),
 ('Royal Scots contra os infectados · 3D renderizado em pixel art', 'Royal Scots against the infected · 3D rendered as pixel art'),
 ('Menu', 'Menu'), ('Modelos', 'Models'), ('Gameplay', 'Gameplay'), ('Mapa', 'Map'),
 # campanha: abertura, avisos, carregamento
 ('Novo objetivo', 'New objective'), ('Capitão William Buckley', 'Captain William Buckley'), ('Pular', 'Skip'),
 ('1º de Infantaria, Royal Scots · 3º Batalhão', '1st Foot, Royal Scots · 3rd Battalion'),
 ('Esculpindo os modelos…', 'Sculpting the models…'), ('Restaurando os gráficos…', 'Restoring the graphics…'),
 ('A companhia está formada.', 'The company is formed up.'), ('Desdobrando o mapa do Brabante…', 'Unfolding the map of Brabant…'),
 ('Erguendo as casas, as sebes e os bosques…', 'Raising the houses, the hedges and the woods…'), ('Formando a companhia…', 'Forming the company…'),
 ('A Manhã Seguinte', 'The Morning After'), ('A Aldeia Silenciosa', 'The Silent Village'), ('Ninguém Fica para Trás', 'No One Left Behind'),
 ('Os Remanescentes', 'The Remnants'), ('A Última Linha', 'The Last Line'),
 ('aldeia', 'village'), ('lugarejo', 'hamlet'), ('vila', 'town'), ('lugar', 'locality'), ('arrabalde', 'suburb'), ('bairro', 'neighbourhood'),
 ('igreja', 'church'), ('capela', 'chapel'),
 ('Chegar a Hougoumont com as carroças', 'Reach Hougoumont with the wagons'),
 ('Revistar as casas: cartuchos e suprimentos', 'Search the houses: cartridges and supplies'),
 ('A companhia caiu', 'The company has fallen'), ('Hougoumont: esperando as carroças', 'Hougoumont: waiting for the wagons'),
 # dicas da tela de carregamento
 ('Toque no chão para mandar a companhia marchar; toque e segure para escolher para onde ela olha.',
  'Tap the ground to march the company; tap and hold to choose which way it faces.'),
 ('Toque num cartão de baixo para dar ordens só àquele pelotão, ou ao comboio.', 'Tap a card at the bottom to give orders to that platoon alone, or to the convoy.'),
 ('Toque num homem para mandar só nele; num infectado, para atacá-lo.', 'Tap a man to command him alone; tap an infected to attack it.'),
 ('Os virais correm e saltam em cima de um homem: se ninguém matar a criatura em 10 segundos, ele morre.',
  'The virals run and leap on a man: if no one kills the creature within 10 seconds, he dies.'),
 ('Toque numa carroça para tirar dela cartuchos ou suprimentos. A vitória pede que as carroças cheguem.',
  'Tap a wagon to take cartridges or supplies from it. Victory needs the wagons to arrive.'),
 ('Toque numa casa para revistá-la: rende cartuchos e suprimentos, mas pode haver infectados lá dentro.',
  'Tap a house to search it: it yields cartridges and supplies, but there may be infected inside.'),
 ('O pioneiro ergue barricadas e parapeitos; o cirurgião trata os feridos que levarem até ele.',
  'The pioneer raises barricades and breastworks; the surgeon treats the wounded brought to him.'),
 ('A seta com o nome do próximo lugar aponta o rumo; a névoa esconde o que a companhia ainda não viu.',
  'The arrow with the name of the next place points the way; the fog hides what the company has not yet seen.'),
 ('Milicianos atiram de longe e recarregam devagar: chegue perto e eles fogem.', 'Militiamen fire from afar and reload slowly: close in and they run.'),
 ('Um francês ferido pode saber o que vem adiante. Mande alguém até ele antes dos infectados.',
  'A wounded Frenchman may know what lies ahead. Send someone to him before the infected get there.'),
 ('Roda quebrada: o pioneiro conserta. Proteja a carroça até ele terminar.', 'Broken wheel: the pioneer mends it. Guard the wagon until he is done.'),
 # ficha do soldado
 ('×', '×'), ('Ver mais', 'More'), ('Ver menos', 'Less'), ('Nome', 'Name'), ('Idade', 'Age'), ('Patente', 'Rank'), ('Função', 'Duty'),
 ('Natural de', 'Born in'), ('Soltar o homem', 'Deselect this man'), ('Vida', 'Health'),
 ('Fuzileiro de linha: atira em fileira e defende-se à baioneta', 'Line infantryman: fires in the ranks and defends himself with the bayonet'),
 ('Comanda a companhia; é dele a ordem de marcha', 'Commands the company; the order to march is his'),
 ('Chefe de seção: espontão, pistola e a fileira alinhada', 'Section leader: spontoon, pistol and a straight rank'),
 ('Pioneiro: abre portas a machado, ergue barricadas e cava trincheiras', 'Pioneer: breaks doors with his axe, raises barricades and digs trenches'),
 ('Tambor: marca o passo, a recarga e o combate', 'Drummer: beats the pace, the reload and the fight'),
 ('Cirurgião: trata os feridos que os companheiros arrastam até ele', 'Surgeon: treats the wounded his comrades drag to him'),
 ('Alferes: leva a bandeira do regimento', 'Ensign: carries the Regimental Colour'),
 ('Alferes: leva a bandeira do rei', 'Ensign: carries the King’s Colour'),
 ('Achado no caminho, entrou na companhia. Atira e marcha como os outros', 'Found on the road, he joined the company. Fires and marches like the rest'),
 ('Cabo da seção: segura a fileira e substitui o sargento', 'Section corporal: holds the rank and stands in for the sergeant'),
 ('em forma', 'in formation'), ('apontando', 'aiming'), ('atirando', 'firing'), ('recarregando', 'reloading'), ('no corpo a corpo', 'in melee'),
 ('agarrado por um infectado!', 'seized by an infected!'), ('em guarda', 'on guard'), ('arrastando um ferido', 'dragging a wounded man'),
 ('tratando um ferido', 'treating a wounded man'), ('levantando-se', 'getting up'), ('trabalhando na obra', 'working on the defences'),
 ('abrindo a porta', 'breaking the door'), ('ferido, no chão', 'wounded, down'), ('morrendo', 'dying'), ('morto', 'dead'), ('marchando', 'marching'),
 ('janela de cima', 'upstairs window'), ('na janela', 'at the window'), ('saindo da casa', 'leaving the house'), ('indo para a casa', 'heading to the house'),
 ('a machado', 'with the axe'), ('recém-alistado', 'new recruit'), ('não consta', 'not recorded'),
 ('Francês', 'French'), ('Prussiano', 'Prussian'), ('condutor', 'driver'), ('estado-maior', 'staff'), ('1 abate', '1 kill'),
 ('França', 'France'), ('Prússia', 'Prussia'), ('45º de Linha', '45th of the Line'), ('25º de Infantaria (Lützow)', '25th Infantry (Lützow)'),
 ('Comboio de carroças', 'Wagon convoy'), ('Companhia inteira, com o comboio', 'Whole company, with the convoy'),
 # patentes e classes
 ('Soldado', 'Private'), ('Cabo', 'Corporal'), ('Sargento', 'Sergeant'), ('Alferes', 'Ensign'), ('Capitão', 'Captain'), ('Tambor', 'Drummer'),
 ('Cirurgião-ajudante', 'Assistant Surgeon'), ('Fuzileiro', 'Infantryman'), ('Pioneiro', 'Pioneer'), ('Tamborista', 'Drummer'),
 ('Cirurgião', 'Surgeon'), ('Porta-bandeira', 'Colour-bearer'), ('Mosqueteiro', 'Musketeer'), ('Infectado', 'Infected'),
 # terras de origem
 ('Edimburgo', 'Edinburgh'), ('Normandia', 'Normandy'), ('Bretanha', 'Brittany'), ('Picardia', 'Picardy'), ('Champanhe', 'Champagne'),
 ('Borgonha', 'Burgundy'), ('Lorena', 'Lorraine'), ('Alsácia', 'Alsace'), ('Auvérnia', 'Auvergne'), ('Gasconha', 'Gascony'),
 ('Provença', 'Provence'), ('Flandres francesa', 'French Flanders'), ('Limusino', 'Limousin'), ('Franco-Condado', 'Franche-Comté'),
 ('Delfinado', 'Dauphiné'), ('Berlim', 'Berlin'), ('Brandemburgo', 'Brandenburg'), ('Pomerânia', 'Pomerania'), ('Silésia', 'Silesia'),
 ('Vestfália', 'Westphalia'), ('Turíngia', 'Thuringia'), ('Saxônia', 'Saxony'), ('Magdeburgo', 'Magdeburg'), ('Mecklemburgo', 'Mecklenburg'),
 ('Hamburgo', 'Hamburg'), ('Hanôver', 'Hanover'), ('Prússia Oriental', 'East Prussia'),
 # comandos da campanha
 ('Ordens', 'Orders'), ('toque no chão: ir · num infectado: atacar · num ferido: socorrer · numa casa: revistar',
  'tap the ground: go · an infected: attack · a wounded man: aid · a house: search'),
 ('Gire o celular', 'Turn your phone'), ('Progresso salvo', 'Progress saved'), ('Último ponto salvo', 'Last saved point'), ('Carregando', 'Loading'), ('Form Square! se joga deitado.', 'Form Square! is played in landscape.'), ('Mais', 'More'), ('Menos', 'Less'), ('Tela cheia', 'Full screen'), ('Sair', 'Exit'), ('Continuar', 'Resume'), ('Pausar', 'Pause'),
    ('Toque para começar', 'Tap to begin'),
    ('Salvar', 'Save'), ('A formação de marcha só vale na estrada da campanha', 'The march formation only works on the campaign road'),
    ('Monte a formação (pelotões e carroças onde quiser) e toque em Salvar', 'Set up the formation (platoons and wagons where you want them) and tap Save'),
    ('Comboio: marchar na formação salva', 'Convoy: march in the saved formation'), ('Salvar a formação de marcha (onde estão os pelotões e as carroças)', 'Save the march formation (where the platoons and wagons are)'),
    ('Civis sobem nas carroças', 'Civilians climb onto the wagons'),
 ('Formação', 'Formation'), ('Linha', 'Line'), ('Coluna', 'Column'), ('Quadrado', 'Square'), ('Fileiras', 'Ranks'),
 ('Uma', 'One'), ('Duas', 'Two'), ('Três', 'Three'), ('Pelotões', 'Platoons'), ('Um', 'One'), ('Dois', 'Two'),
 ('Fogo', 'Fire'), ('Correr', 'Run'), ('Parar', 'Halt'), ('Reunir', 'Rally'), ('Ocupar', 'Occupy'), ('Esquerda', 'Left'), ('Direita', 'Right'),
 ('Fogo à vontade', 'Fire at will'), ('Ocupar uma casa (toque nela depois)', 'Occupy a house (tap it next)'),
 ('Mostrar ou esconder as outras ordens', 'Show or hide the other orders'),
 ('Quem', 'Who'), ('Companhia', 'Company'), ('Especialistas', 'Specialists'), ('Bandeira', 'Colours'), ('Comboio', 'Convoy'),
 ('Ver', 'View'), ('Voltar à fila', 'Back to the ranks'), ('Barricada', 'Barricade'), ('Parapeito', 'Breastwork'),
 ('Tempo e câmera', 'Time and camera'), ('Câmera lenta', 'Slow motion'), ('Girar', 'Rotate'), ('Ir ao capitão', 'Go to the captain'),
 ('Recomeçar', 'Restart'), ('Companhia inteira', 'Whole company'),
 # avisos curtos (os com números ficam nas regras)
 ('Civis na companhia: +2 suprimentos', 'Civilians with the company: +2 supplies'),
 ('Comboio: toque na estrada para mandar as carroças até lá; Reunir faz voltarem a seguir',
  'Convoy: tap the road to send the wagons there; Rally makes them follow again'),
 ('Ocupar: toque numa casa', 'Occupy: tap a house'), ('A guarnição sai da casa', 'The garrison leaves the house'),
 ('Esta casa não tem janelas para atirar', 'This house has no windows to fire from'),
 ('Ninguém livre para ocupar a casa', 'No one free to occupy the house'),
 ('Comboio: as carroças só andam pela estrada; vão até o ponto mais perto', 'Convoy: the wagons only travel on the road; they will go to the nearest point'),
 ('Comboio: as carroças vão até ali e esperam', 'Convoy: the wagons will go there and wait'),
 ('Ninguém livre para revistar a casa', 'No one free to search the house'), ('Casa já revistada', 'House already searched'),
 ('Casa revistada: nada de útil', 'House searched: nothing useful'),
 ('O comboio volta a seguir a companhia', 'The convoy follows the company again'), ('Comboio parado', 'Convoy halted'),
 ('Toque numa casa para ocupá-la', 'Tap a house to occupy it'),
 # oficina de modelos
 ('Figura', 'Figure'), ('Regimental', 'Regimental'), ('Do Rei', 'King’s'), ('Ação', 'Action'), ('Parado', 'Standing'),
 ('Atirar e recarregar', 'Fire and reload'), ('Recarga lenta', 'Slow reload'), ('Morte', 'Death'), ('Baioneta', 'Bayonet'),
 ('Repouso', 'At ease'), ('Pistola', 'Pistol'), ('Sacar sabre', 'Draw sabre'), ('Golpes', 'Strikes'), ('Sabre ao alto', 'Sabre raised'),
 ('Socorrer ferido', 'Aid the wounded'), ('Ferido', 'Wounded'), ('Caído', 'Fallen'), ('De costas', 'On his back'), ('De bruços', 'Face down'),
 ('De lado', 'On his side'), ('Ações', 'Actions'), ('Movimento', 'Movement'), ('Marcha', 'March'), ('Corrida', 'Run'),
 ('Dano 1', 'Hit 1'), ('Dano 2', 'Hit 2'), ('Morte 1', 'Death 1'), ('Morte 2', 'Death 2'), ('Morte 3', 'Death 3'),
 ('Corpo a corpo', 'Melee'), ('Golpe 1', 'Strike 1'), ('Golpe 2', 'Strike 2'), ('Golpe 3', 'Strike 3'), ('Golpe 4', 'Strike 4'), ('Golpe 5', 'Strike 5'),
 ('Chute 1', 'Kick 1'), ('Chute 2', 'Kick 2'), ('Bloquear', 'Block'), ('Agarrão: 1 infectado', 'Grabbed: 1 infected'),
 ('Agarrão: 2', 'Grabbed: 2'), ('Agarrão: 3', 'Grabbed: 3'), ('Casaca vermelha', 'Red coat'),
 ('Infectado: morte por tiro', 'Infected: death by shot'), ('Infectado: morte por golpe', 'Infected: death by blow'),
 ('Infectado: dano sem morrer', 'Infected: hit, not killed'), ('Sozinho', 'Alone'), ('Pé', 'Foot'), ('Barretina', 'Shako'),
 ('Alongar', 'Stretch'), ('Pederneira', 'Flint'), ('Apoiar', 'Brace'), ('Cabelo', 'Hair'), ('Curto', 'Short'), ('Brutus', 'Brutus'),
 ('Repartido', 'Parted'), ('Comprido', 'Long'), ('Sem barretina', 'No shako'), ('Sem bicorne', 'No bicorne'), ('Capa oleada', 'Oilskin cover'),
 ('Cor', 'Colour'), ('Camadas', 'Layers'), ('Corpo', 'Body'), ('Roupa', 'Clothes'), ('Equipado', 'Equipped'), ('Render', 'Render'),
 ('Câmera', 'Camera'), ('Perfil', 'Profile'), ('Perto', 'Close'), ('Longe', 'Far'), ('Ângulo', 'Angle'), ('Padrão', 'Default'),
 ('Frente', 'Front'), ('Lado', 'Side'), ('Trás', 'Back'), ('Cima', 'Top'), ('Opções', 'Options'), ('Sombras', 'Shadows'),
 ('Peça', 'Piece'), ('Telhado', 'Roof'), ('Apontar', 'Aim'), ('Correndo', 'Running'), ('Marchando', 'Marching'), ('Campo do jogo', 'Game field'),
 ('Preto', 'Black'), ('Castanho', 'Brown'), ('Loiro', 'Blond'), ('Loiro escuro', 'Dark blond'), ('Ruivo laranja', 'Ginger'), ('Ruivo escuro', 'Auburn'),
 ('Camponesa', 'Peasant woman'), ('Carroceiro', 'Carter'), ('Cavalheiro', 'Gentleman'), ('Criada', 'Maid'), ('Dama', 'Lady'),
 ('Ferreiro', 'Blacksmith'), ('Freira', 'Nun'), ('Homem de camisolão', 'Man in a smock'), ('Lavadeira', 'Washerwoman'), ('Lavrador', 'Farmer'),
 ('Mosqueteiro prussiano', 'Prussian musketeer'), ('Padre', 'Priest'), ('Sargento francês', 'French sergeant'),
 ('Unteroffizier prussiano', 'Prussian Unteroffizier'), ('Vivandeira', 'Vivandière'),
 # oficina: gestos parados, golpes e mortes (nome e descrição)
 ('Alonga o pescoço', 'Stretches his neck'), ('Apoia-se no mosquete', 'Leans on his musket'), ('Bate o pé', 'Stamps his foot'),
 ('Confere a pederneira', 'Checks the flint'), ('Tira a barretina', 'Takes off his shako'),
 ('Tiro no peito', 'Shot in the chest'), ('Tiro na cabeça', 'Shot in the head'), ('Tiro no ombro', 'Shot in the shoulder'),
 ('Tiro no pescoço', 'Shot in the neck'), ('Tomba para trás', 'Topples backwards'), ('De joelhos', 'To his knees'), ('Arremessado', 'Thrown back'),
 ('Dois tiros', 'Two shots'), ('Arrasta-se', 'Crawls'), ('Pancada de lado', 'Side blow'), ('Degolado', 'Beheaded'), ('Braço decepado', 'Arm severed'),
 ('Machado no peito', 'Axe in the chest'), ('Estocada', 'Thrust'), ('Perna decepada', 'Leg severed'), ('Perna furada', 'Leg pierced'),
 ('Golpe no tronco', 'Blow to the body'), ('Pancada na cabeça', 'Blow to the head'), ('Chute no peito', 'Kick to the chest'), ('Chute no joelho', 'Kick to the knee'),
 ('cai de costas', 'falls on his back'), ('de joelhos e de bruços', 'to his knees, then face down'), ('gira e cai de lado', 'spins and falls on his side'),
 ('a cabeça pende, gira e desaba', 'head lolls, he spins and collapses'), ('recua sem força, senta e tomba', 'staggers back, sits and topples'),
 ('tomba para trás', 'topples backwards'), ('voa para trás', 'flies backwards'), ('estremece e desaba num monte', 'shudders and drops in a heap'),
 ('cai e ainda se arrasta', 'falls and still crawls'), ('rodopia e cai de bruços', 'whirls and falls face down'),
 ('a cabeça voa, o corpo ajoelha e tomba', 'the head flies, the body kneels and topples'),
 ('perde o braço, cai num joelho e desaba', 'loses the arm, drops to one knee and collapses'), ('preso no ferro, sai com um chute', 'stuck on the blade, kicked off it'),
 ('dobra-se sobre a arma e tomba', 'doubles over the blade and topples'), ('perde a perna, rasteja e é finalizado', 'loses the leg, crawls and is finished off'),
 ('cai, rasteja e é finalizado na nuca', 'falls, crawls and is finished at the nape'), ('um passo para trás e segue', 'a step back, then comes on'),
 ('perde o passo e volta', 'stumbles, then comes back'), ('jogado para trás, recua aos tropeços', 'knocked back, stumbling away'),
 ('cai num joelho e nas mãos, e se levanta', 'drops to a knee and hands, then gets up'),
 ('Soldado francês', 'French soldier'), ('Soldado prussiano', 'Prussian soldier'),
 # lugares com nome em português
 ('Acampamento do 3º Batalhão', '3rd Battalion camp'), ('Quinta', 'Farm'),
 # v70: dificuldade, tutorial e nome
 ('Nova marcha', 'New march'), ('Toque no chão: a companhia marcha para lá (ou só o pelotão ou o homem escolhido).', 'Tap the ground: the company marches there (or only the chosen platoon or man).'), ('Segure e arraste: para onde a formação olha. A seta mostra a largura dela.', 'Hold and drag: where the formation faces. The arrow shows its width.'), ('Cartões embaixo, à esquerda: a companhia, os pelotões, as carroças e o machado (os pioneiros).', 'Cards at the bottom left: the company, the platoons, the wagons and the axe (the pioneers).'), ('Escolher, no alto: arraste um quadro em volta de um grupo para mandar só nele.', 'Select, at the top: drag a box around a group to command only them.'), ('Embaixo, à direita: a formação (linha, coluna, quadrado, fileiras) e as ordens (fogo, correr, parar, reunir, ocupar).', 'Bottom right: the formation (line, column, square, ranks) and the orders (fire, run, halt, rally, occupy).'), ('Obras: na ficha do pioneiro, escolha barricada, parapeito ou estacas; segure o dedo no lugar e arraste para a direção. Gastam suprimentos.', "Works: on the pioneer's card, pick barricade, breastwork or stakes; hold your finger on the spot and drag to its facing. They cost supplies."), ('Tábuas: escolha Tábuas e toque na casa. Quem está dentro atira pelas frestas.', 'Boards: pick Boards and tap the house. The men inside fire through the gaps.'), ('Muro alto: ninguém atira por cima, só por seteiras, portões e janelas.', 'High wall: nobody fires over it, only through loopholes, gates and windows.'), ('Ferido: toque num soldado e depois no ferido; ele o leva ao cirurgião.', 'Wounded: tap a soldier, then the wounded man; he takes him to the surgeon.'), ('Carroças: toque numa para tirar cartuchos.', 'Wagons: tap one to take cartridges.'), ('Hougoumont: feche com barricadas o portão norte e a brecha da sebe antes da horda. À noite vê-se menos.', 'Hougoumont: barricade the north gate and the hedge gap before the horde. At night you see less.'), ('Machado (pioneiro): a barricada fecha uma passagem, o parapeito protege quem atira e as estacas ferem quem empurra. Escolha a obra, segure o dedo no lugar e arraste para a direção. Cada obra gasta suprimentos.', 'Axe (pioneer): a barricade closes a passage, a breastwork shelters the men firing and stakes wound whoever pushes. Pick the work, hold your finger on the spot and drag towards its facing. Every work costs supplies.'), ('Tábuas: com o machado, escolha Tábuas e toque na casa. O pioneiro reforça as janelas (1 suprimento cada); quem está dentro continua a atirar pelas frestas.', 'Boards: with the axe, pick Boards and tap the house. The pioneer boards up the windows (1 supply each); the men inside keep firing through the gaps.'), ('Muros: ninguém atira por cima de um muro alto, só pelas seteiras, pelos portões e das janelas. Os infectados sobem um muro quando se amontoam.', 'Walls: nobody fires over a high wall, only through loopholes, gates and windows. The infected climb a wall when they pile up.'), ('Em Hougoumont só há duas entradas: o portão norte e a brecha da sebe do jardim. Feche-as com barricadas antes da horda. Chamar a horda acaba a preparação.', 'At Hougoumont there are only two ways in: the north gate and the gap in the garden hedge. Close them with barricades before the horde. Calling the horde ends the preparation.'), ('A batalha atravessa a noite: no escuro vê-se menos longe. As fogueiras e os clarões dos tiros iluminam em volta.', 'The battle goes through the night: in the dark you see less far. Campfires and muzzle flashes light up what is around them.'), ('Feridos: toque num soldado e depois no ferido para o arrastar até o cirurgião. Carroças: toque numa para repartir os cartuchos.', 'Wounded: tap a soldier, then the wounded man, to drag him to the surgeon. Wagons: tap one to share out cartridges.'), ('Nova campanha', 'New campaign'), ('I · A marcha', 'I · The march'), ('Continuar a marcha', 'Continue the march'), ('Dificuldade', 'Difficulty'),
 ('Recruta', 'Recruit'), ('Veterano', 'Veteran'), ('Desesperado', 'Desperate'), ('Tutorial', 'Tutorial'),
 # v71: as vozes
 ('Vozes', 'Voices'), ('Ligadas', 'On'), ('Desligadas', 'Off'),
 # v72: o HUD novo
 ('Velocidade', 'Speed'), ('0,5×', '0.5×'), ('Pelotão misto', 'Mixed platoon'), ('Misto', 'Mixed'), ('Metade da velocidade', 'Half speed'), ('Velocidade normal', 'Normal speed'), ('Velocidade dobrada', 'Double speed'),
 ('Minimapa: toque para levar a câmera ao ponto', 'Minimap: tap to move the camera there'),
 ('Para aprender: menos infectados e mais munição', 'For learning: fewer infected and more ammunition'),
 ('O jogo como foi pensado: difícil, mas não impossível', 'The game as intended: hard, but not impossible'),
 ('Mais infectados, mais rápidos e pouca munição', 'More infected, faster, and little ammunition'),
 # fim da marcha
 ('Toque de novo em Recomeçar para começar a marcha do zero', 'Tap Restart again to start the march over'),
 ('Fim da marcha', 'End of the march'),
 # aba cenário: as peças
 ('Chão', 'Ground'), ('Casa de fazenda', 'Farmhouse'), ('Casebre', 'Cottage'), ('Casa de tijolo', 'Brick house'), ('Estalagem', 'Inn'),
 ('Casa queimada', 'Burnt house'), ('Celeiro', 'Barn'), ('Capela', 'Chapel'), ('Igreja de aldeia', 'Village church'), ('Muro e portão', 'Wall and gate'),
 ('Poço e bebedouro', 'Well and trough'), ('Cercas e muros', 'Fences and walls'), ('Carroção de víveres', 'Provision wagon'),
 ('Carro de munição', 'Ammunition cart'), ('Canhão de 9 libras', '9-pounder cannon'), ('Carroça das armas', 'Arms cart'),
 ('Carroça flamenga', 'Flemish cart'), ('Depósito de munição', 'Ammunition dump'), ('Destroços', 'Wreckage'), ('Obras do pioneiro', 'Pioneer’s works'),
 ('Acampamento e miudezas', 'Camp and odds and ends'), ('Tendas da companhia', 'Company tents'), ('Cavalo de tiro', 'Draught horse'),
 ('Carroça de suprimentos', 'Supply wagon'), ('Árvores de mata', 'Woodland trees'), ('Carvalho', 'Oak'), ('Olmo', 'Elm'), ('Choupo', 'Poplar'),
 ('Salgueiro podado', 'Pollarded willow'), ('Macieira', 'Apple tree'), ('Centeio alto', 'Tall rye'), ('Árvore partida', 'Broken tree'),
 ('Arbustos', 'Shrubs'), ('Meda e lenha', 'Haystack and firewood'),
 # aba mapa
 ('Brabante, junho de 1815', 'Brabant, June 1815'), ('a marcha até Hougoumont · escala real', 'the march to Hougoumont · real scale'),
 ('Ferraris 1777', 'Ferraris 1777'), ('Relevo', 'Relief'), ('Vias de hoje', 'Today’s roads'), ('Edifícios de hoje', 'Today’s buildings'),
 ('Enquadrar', 'Fit'), ('Carregando o mapa…', 'Loading the map…'), ('Cena 3D', '3D scene'), ('a companhia', 'the company'),
 ('Não consegui ler os dados do mapa.', 'Could not read the map data.'),
 ('Não consegui carregar os dados do mapa (mapa/mundo.json).', 'Could not load the map data (mapa/mundo.json).'),
 ('Não consegui carregar os dados do mapa.', 'Could not load the map data.'),
 ('Marchar a partir de: ', 'March from: '),
    # v77: formação por pelotão, formação de marcha, pausa, percurso, menu
    ('Formação de marcha (a que foi salva)', 'March formation (the saved one)'), ('Salvar a formação de marcha', 'Save the march formation'),
    ('Para criar a formação de marcha: posicione os pelotões e as carroças e toque em Salvar', 'To create the march formation: place the platoons and wagons, then tap Save'),
    ('A companhia volta à formação de marcha', 'The company returns to the march formation'), ('Formação de marcha', 'March formation'),
    ('Pausa', 'Pause'), ('Menu principal', 'Main menu'), ('Percurso', 'Route'), ('Voltar à marcha', 'Back to the march'), ('Continuar campanha', 'Continue campaign'),
    ('Minimapa: toque para ver o percurso', 'Minimap: tap to see the route'), ('Aqui não dá para salvar', 'Cannot save here'), ('Marcha em andamento', 'March in progress'),
    # v79: Hougoumont
    ('Tenente', 'Lieutenant'), ('Corneteiro', 'Bugler'), ('Oficial', 'Officer'), ('95º Rifles', '95th Rifles'),
    # v83: estacas e suprimentos
    ('Estacas', 'Stakes'), ('Estacas: ferem quem as empurra; gastam 2 suprimentos', 'Stakes: they wound whoever pushes on them; cost 2 supplies'),
    # v83: o sino e o objetivo secundário
    ('Tocar o sino', 'Ring the bell'), ('Tocar o sino da igreja: atrai os infectados para lá', 'Ring the church bell: it draws the infected there'),
    # v83: tábuas nas janelas
    ('Tábuas', 'Boards'), ('Tábuas nas janelas de uma casa ocupada (toque nela depois)', 'Board up the windows of an occupied house (tap it next)'), ('Tábuas: toque numa casa', 'Boards: tap a house'),
    ('Esta casa não tem janelas no térreo', 'This house has no ground-floor windows'), ('As janelas já estão com tábuas', 'The windows are already boarded'), ('Sem suprimentos para as tábuas', 'No supplies for the boards'),
    ('Ponha homens dentro da casa primeiro (Ocupar)', 'Put men inside the house first (Occupy)'), ('Toque numa casa ocupada: tábuas nas janelas, 1 suprimento cada', 'Tap an occupied house: boards on the windows, 1 supply each'),
    # v84: tábuas pelo pioneiro
    ('Tábuas: o pioneiro prega tábuas nas janelas da casa tocada', 'Boards: the pioneer boards up the windows of the house you tap'),
    # v85: HUD enxuto
    ('Fileiras', 'Ranks'), ('Fileiras: uma, duas ou três (toque para alternar)', 'Ranks: one, two or three (tap to cycle)'), ('Velocidade do jogo: 1×, 2× ou 0,5× (toque para alternar)', 'Game speed: 1×, 2× or 0.5× (tap to cycle)'),
    # v83: escolher por quadro
    ('Escolher', 'Select'), ('Escolher homens com um quadro', 'Select men with a box'), ('Devolver os homens escolhidos aos pelotões', 'Send the selected men back to their platoons'),
    # v82: a preparação de Hougoumont
    ('Começar', 'Begin'), ('Começar a batalha agora', 'Begin the battle now'), ('Chamar a horda', 'Call the horde'), ('Ajuda', 'Help'), ('Como jogar', 'How to play'), ('Entendi', 'Got it'), ('Toque no chão: a companhia marcha para lá. Com um pelotão ou um homem escolhido, só ele vai.', 'Tap the ground: the company marches there. With a platoon or a man picked, only he goes.'), ('Segure o dedo e arraste: escolhe para onde a formação fica virada. A seta mostra a largura dela.', 'Hold and drag: sets which way the formation faces. The arrow shows how wide it is.'), ('Embaixo, à esquerda: toque num estandarte para escolher o pelotão. Escolher abre um quadro para pegar um grupo.', 'Bottom left: tap a banner to pick that platoon. Select opens a box to grab a group.'), ('Embaixo, à direita: linha, coluna ou quadrado; fogo, correr, parar, reunir e ocupar casas.', 'Bottom right: line, column or square; fire, run, halt, rally and occupy houses.'), ('Machado: o pioneiro ergue barricada, parapeito, estacas e tábuas. Escolha a obra, segure o dedo no lugar e arraste para a direção.', 'Axe: the pioneer builds barricades, breastworks, stakes and boards. Pick the work, hold your finger on the spot and drag for the direction.'), ('Dois dedos aproximam e afastam a vista. De perto, os prédios ficam transparentes.', 'Two fingers zoom the view in and out. Up close, buildings turn see-through.'), ('Em Hougoumont: feche os portões com barricadas antes da horda. Chamar a horda acaba a preparação.', 'At Hougoumont: close the gates with barricades before the horde. Call the horde ends the preparation.'), ('A marcha acaba se o capitão cair.', 'The march ends if the captain falls.'), ('Chamar a primeira onda agora (acaba a preparação)', 'Call the first wave now (ends the preparation)'), ('Barricada: toque no chão onde erguer', 'Barricade: tap the ground where to build it'),
    ('Parapeito: toque no chão onde erguer', 'Breastwork: tap the ground where to build it'),
    # v93: a mordida, o Livro da Companhia
    ('Dar fim', 'End it'), ('Cirurgião: o mordido se deita e espera o cirurgião cauterizar a mordida', 'Surgeon: the bitten man lies down and waits for the surgeon to cauterise the bite'),
    ('Dar fim: um companheiro poupa o mordido de virar (toque duas vezes)', 'End it: a comrade spares the bitten man from turning (tap twice)'),
    ('Livro da Companhia', 'Company Roll'), ('Livro', 'Roll'), ('Fechar', 'Close'), ('3º Batalhão · Royal Scots', '3rd Battalion · Royal Scots'),
    # v96: o tutorial que mostra
    ('Ver como', 'Show me'), ('Assuntos', 'Topics'), ('Vídeo indisponível nesta versão', 'Video not available in this version'),
]

# as notas compridas de baixo das abas
NOTA_CAMP_PT = None   # lidas de i18n/nota_pt.txt (o texto exato do jogo)
NOTA_CAMP_EN = ('The march to Hougoumont, at real scale, on the true map of Brabant (OpenStreetMap data and today’s terrain; the Ferraris map '
 'is in the Map tab). The company leaves the camp at Bois-Seigneur-Isaac with three supply wagons, driven by infantrymen, and goes by Ophain, '
 'Braine-l’Alleud and Merbe-Braine to the north gate of Hougoumont, 9.8 km away; victory needs the wagons to arrive. The arrow with the '
 'name of the next place points the way, and the fog hides what the company has not yet seen. The ground has the real relief: the gentle '
 'hills and valleys of Brabant. Anything can happen on the road: a wheel that breaks (the pioneer mends it, and a pack comes after the horse), '
 'civilians fleeing the infected (those who reach the company leave rations), dead Frenchmen with one wounded man who can still talk (he '
 'warns of what lies ahead) and the militia ambush, peasants and deserters who blame the English for Quatre-Bras and fire from behind the '
 'hedges. Beware the virals: they run, leap on a man and bring him down; if no one kills the creature within 10 seconds, he dies. Tap the '
 'ground to march; tap and hold to choose the front; tap a man to command him alone; an infected, to attack; a house, to search it (one man '
 'breaks the door and the others wait to go in). Captain William Buckley explains the situation as the company leaves camp and comments on '
 'the march; the name of each place appears when the company arrives, and each new objective comes on a ribbon.')
NOTA_GAME_EN = ('Six infantrymen behind the sandbags against waves of infected. After each shot they go through the full reload before '
 'aiming again. The captain, behind the line, now and then draws his pistol, shoots an infected in front and reloads before putting it away, '
 'and every 12 kills raises his sabre to cheer the men. Behind him, the two ensigns hold the battalion’s colours (the King’s and the '
 'Regimental) flying in the wind. The ground is the scenery’s: the Brussels road that runs past the barricade, mud and puddles, pasture, '
 'the farm, the barn and the chapel; whatever comes between the camera and the line turns transparent. In “Angle”, view the scene from the '
 'front, the side, behind or above, or leave it rotating; drag on the scene to rotate (horizontal) and tilt (vertical).')
