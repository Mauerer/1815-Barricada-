# As falas do jogo (fonte única): id, quem fala, quando toca, português, inglês, direção para a voz.
# Gera: i18n/falas.json (para o jogo: tradução e id de voz por fala) e i18n/roteiro.csv (para a planilha de gravação).
import json, csv, os
D = os.path.dirname(os.path.abspath(__file__))
CAP = 'Capitão William Buckley'
FER = 'Soldado francês ferido (45º de Linha)'
SGT = 'Sargento francês (45º de Linha)'
PRU = 'Soldado prussiano (batalhão de Lützow)'
CIV = 'Civil salvo (homem ou mulher)'
SOB = 'Sobrevivente achado numa casa (homem ou mulher)'
TEN = 'Tenente Edward Hale (95º Rifles)'
ART = 'Capitão Robert Gray (Royal Regiment of Artillery)'
# (id, quem, quando toca, PT, EN, direção)
F = [
 ('CAP_ABRE_1', CAP, 'Abertura: saindo do acampamento', 'Quatre-Bras foi um desastre. O front inteiro colapsou.',
  'Quatre-Bras was a disaster. The whole front collapsed.', 'Grave, cansado, contido. Quem já viu tudo dar errado.'),
 ('CAP_ABRE_2', CAP, 'Abertura', 'Nossa única esperança é Hougoumont. Vamos por Ophain e Braine-l’Alleud.',
  "Our only hope is Hougoumont. We go by Ophain and Braine-l'Alleud.", 'Decidido, sem pressa. "Braine-l’Alleud": brén-lalê.'),
 ('CAP_ABRE_3', CAP, 'Abertura', 'Protejam as carroças. Precisamos dos suprimentos inteiros se não quisermos ser fuzilados por traição.',
  "Guard the wagons. We need those supplies intact if we don't want to be shot for treason.", 'Ordem firme; a última frase mais baixa, sombria.'),
 ('CAP_C1', CAP, 'Chegada a Ophain (capítulo II)', 'Ophain. Os canibais já passaram por aqui. Fiquem de olho nas casas.',
  'Ophain. The cannibals have already been through here. Keep an eye on the houses.', 'Atento, voz de comando baixa.'),
 ('CAP_C2', CAP, "Chegada a Braine-l'Alleud (capítulo III)", 'Braine-l’Alleud. Se ainda tem alguém vivo, está escondido. Revistem as casas rápido e sigam.',
  "Braine-l'Alleud. If anyone's still alive, they're hiding. Search the houses quickly and move on.", 'Seco, prático.'),
 ('CAP_C3', CAP, 'Chegada a Merbe-Braine (capítulo IV)', 'Gente de outros regimentos, o que sobrou deles. Quem ainda anda vem com a gente.',
  "Men from other regiments, what's left of them. Anyone who can still walk comes with us.", 'Pesaroso, mas firme.'),
 ('CAP_C4', CAP, 'Chegada a Hougoumont (capítulo V)', 'Hougoumont ainda está de pé. Fechem a coluna e levem as carroças até o portão.',
  'Hougoumont still stands. Close up the column and bring the wagons to the gate.', 'Alívio contido; logo volta ao comando.'),
 ('CAP_VE', CAP, 'Os primeiros infectados aparecem', 'Canibais à frente! Esperem que cheguem perto e atirem.',
  "Cannibals ahead! Wait till they're close, then fire.", 'Gritado para a linha, controlado.'),
 ('CAP_VIR', CAP, 'Um infectado rápido corre para a companhia', 'Um dos rápidos vem correndo! Derrubem antes que ele salte na linha.',
  'One of the fast ones is coming! Bring him down before he leaps on the line.', 'Urgente.'),
 ('CAP_PIN', CAP, 'Um infectado derruba um soldado', 'Um canibal derrubou um homem! Matem a criatura antes que seja tarde.',
  "A cannibal's got a man down! Kill the thing before it's too late.", 'Urgente, quase desesperado.'),
 ('CAP_FER', CAP, 'O primeiro ferido', 'Homem ferido! Cirurgião, aqui!', 'Man wounded! Surgeon, here!', 'Gritado.'),
 ('CAP_MOR', CAP, 'O primeiro morto', 'Perdemos um homem. Fechem a fileira e continuem.',
  "We've lost a man. Close the rank and carry on.", 'Frio por fora; uma pausa curta depois de "homem".'),
 ('CAP_MUN', CAP, 'A munição está acabando', 'Pouca munição! Revistem as casas e só atirem com alvo certo.',
  "Ammunition's low! Search the houses, and only fire at a sure target.", 'Preocupado, firme.'),
 ('CAP_CAV', CAP, 'Um cavalo do comboio morre', 'Mataram um cavalo! Protejam as outras carroças.',
  "They've killed a horse! Guard the other wagons.", 'Irritado, urgente.'),
 ('CAP_CARRO', CAP, 'Infectados em cima de uma carroça', 'Canibais em cima da carroça! Tirem eles de lá antes que matem os cavalos!',
  'Cannibals on the wagon! Get them off before they kill the horses!', 'Gritado.'),
 ('CAP_RODA', CAP, 'Uma carroça quebra a roda', 'Uma carroça quebrou a roda! Pioneiro, conserte. O resto, protejam a carroça até ela andar.',
  "A wagon's broken a wheel! Pioneer, fix it. The rest of you, guard that wagon till it's moving.", 'Comando rápido, em duas partes.'),
 ('CAP_RODAOK', CAP, 'A roda foi consertada', 'A roda está consertada. Em frente.', "The wheel's mended. Forward.", 'Curto.'),
 ('CAP_CIVIS', CAP, 'Civis fogem de um bando em direção à companhia', 'Civis fugindo para cá com um bando atrás! Atirem nos canibais, não neles.',
  'Civilians running this way with a pack behind them! Shoot the cannibals, not them.', 'Urgente; ênfase em "não neles".'),
 ('CAP_FRANCESES', CAP, 'Soldados franceses caídos à beira do caminho', 'Soldados franceses caídos ali. Mandem alguém ver se algum ainda respira.',
  'French soldiers down over there. Send someone to see if any of them still breathe.', 'Calmo.'),
 ('CAP_MILICIA', CAP, 'Emboscada: camponeses atiram de trás de uma sebe', 'Emboscada! Camponeses armados atrás da sebe! Alto! Fogo neles!',
  'Ambush! Armed peasants behind the hedge! Halt! Fire on them!', 'Gritado, surpresa.'),
 ('CAP_MILICIA2', CAP, 'Emboscada: camponeses atiram deitados no campo', 'Emboscada! Camponeses armados no campo! Alto! Fogo neles!',
  'Ambush! Armed peasants in the field! Halt! Fire on them!', 'Gritado, surpresa.'),
 ('CAP_MILFIM', CAP, 'A emboscada acabou', 'Acabou a emboscada. Contem os feridos e voltem a marchar.',
  'The ambush is over. Count the wounded and march on.', 'Ofegante, retomando o controle.'),
 ('CAP_PRUS', CAP, 'Prussianos cercados numa casa', 'Prussianos cercados naquela casa! Matem os canibais em volta e eles saem para se juntar a nós.',
  "Prussians trapped in that house! Kill the cannibals around it and they'll come out and join us.", 'Comando, apontando.'),
 ('CAP_RESGATE', CAP, 'Franceses cercados num campo', 'Franceses cercados no campo! Matem o bando antes que chegue neles e eles vêm conosco.',
  "Frenchmen surrounded in the field! Kill the pack before it reaches them and they'll come with us.", 'Comando, apontando.'),
 ('CAP_TARDE', CAP, 'Os aliados morreram antes de a companhia chegar', 'Chegamos tarde.', 'We came too late.', 'Baixo, amargo.'),
 ('CAP_PORTA', CAP, 'Os infectados arrombam a porta da casa ocupada', 'A porta cedeu! Baionetas na escada!',
  "The door's given way! Bayonets on the stairs!", 'Gritado.'),
 ('CAP_FIM', CAP, 'A companhia chega a Hougoumont com as carroças', 'Chegamos com os suprimentos. Ninguém vai poder nos chamar de desertores.',
  'We made it with the supplies. No one can call us deserters now.', 'Exausto, orgulho seco.'),
  # v70: a tempestade e a pólvora molhada
 ('CAP_CHUVA', CAP, 'Começa a chover (antes de Braine-l\'Alleud)', 'Chuva! Cubram as caçoletas e guardem os cartuchos debaixo da casaca.',
  'Rain! Cover your pans and keep the cartridges under your coats.', 'Gritado contra o vento e a chuva; urgente.'),
 ('CAP_FALHA', CAP, 'O primeiro tiro que falha na chuva', 'Pólvora molhada! Escorvem de novo e continuem atirando.',
  'Wet powder! Prime again and keep firing.', 'Irritado, mas no controle.'),
 # v70: o tutorial, no acampamento, depois da abertura (cada fala espera o jogador fazer o que ela pede)
 ('TUT_MARCHA', CAP, 'Tutorial: marchar', 'Antes de sairmos: toque no chão para onde a companhia deve ir.',
  'Before we set off: tap the ground where the company should go.', 'Calmo, didático, voz de oficial.'),
 ('TUT_FRENTE', CAP, 'Tutorial: virar a frente', 'Bom. Agora toque e segure no chão, e arraste para onde a frente deve olhar.',
  'Good. Now tap and hold the ground, and drag towards where the front should face.', 'Aprovando; depois explica devagar.'),
 ('TUT_PELOTAO', CAP, 'Tutorial: comandar um pelotão', 'Embaixo, à esquerda, os cartões I e II são os pelotões, com quantos homens cada um tem de pé. Toque num para mandar só nele.',
  'Bottom left, cards I and II are the platoons, with how many men each has standing. Tap one to command it alone.', 'Didático. "I e II": um e dois.'),
 ('TUT_HOMEM', CAP, 'Tutorial: comandar um homem', 'Para mandar num homem só, toque nele.',
  'To command a single man, tap him.', 'Curto.'),
 ('TUT_ESCOLHER', CAP, 'Tutorial: escolher um grupo', 'Para pegar um grupo, toque em Escolher, no alto, e arraste um quadro em volta dos homens.',
  'To take a group, tap Select at the top and drag a box around the men.', 'Didático.'),
 ('TUT_CIA', CAP, 'Tutorial: voltar à companhia', 'O cartão da bandeira, antes dos pelotões, chama a companhia inteira de volta. Toque nele.',
  'The colour card, before the platoons, calls the whole company back. Tap it.', 'Didático.'),
 ('TUT_CASA', CAP, 'Tutorial: revistar uma casa', 'As casas escondem cartuchos e suprimentos, às vezes canibais. Toque numa para revistá-la.',
  'Houses hide cartridges and supplies, sometimes cannibals. Tap one to search it.', 'Didático; "às vezes canibais" mais baixo, sério.'),
 ('TUT_ORDENS', CAP, 'Tutorial: os botões de ordem', 'Embaixo, à direita, ficam as ordens: Fogo, Correr, Parar, Reunir e Ocupar; e, em cima delas, a formação.',
  'Bottom right are the orders: Fire, Run, Halt, Rally and Occupy; and above them, the formation.', 'Enumerando, com pausa curta entre as ordens.'),
 ('TUT_OBRAS', CAP, 'Tutorial: as obras do pioneiro', 'O cartão do machado chama um pioneiro. Na ficha dele estão as obras: barricada, parapeito e estacas. Escolha uma, segure o dedo no lugar e arraste para a direção.',
  'The axe card calls a pioneer. His card holds the works: barricade, breastwork and stakes. Pick one, hold your finger on the spot and drag towards its facing.', 'Didático, devagar.'),
 ('TUT_TABUAS', CAP, 'Tutorial: tábuas nas janelas', 'Com Tábuas escolhida, toque numa casa: o pioneiro prega as janelas, e quem está dentro continua atirando pelas frestas.',
  'With Boards picked, tap a house: the pioneer nails up the windows, and the men inside keep firing through the gaps.', 'Prático.'),
 ('TUT_MAPA', CAP, 'Tutorial: o minimapa e a velocidade', 'No canto de cima, o mapa: toque nele para olhar lá. E o botão 2× acelera o tempo quando a estrada estiver calma.',
  'Top corner, the map: tap it to look there. And the 2× button speeds things up when the road is quiet.', 'Prático; "2×" se lê "dois vezes".'),
 ('TUT_CARROCA', CAP, 'Tutorial: as carroças', 'Se a munição acabar, toque numa carroça para tirar mais. Sem as carroças, nada disso vale.',
  'If ammunition runs out, tap a wagon to take more. Without the wagons, none of this matters.', 'Prático; a última frase mais grave.'),
 ('TUT_AJUDA', CAP, 'Tutorial: a ajuda', 'Se esquecer alguma ordem, o botão Ajuda, no alto, mostra todas.',
  'If you forget an order, the Help button at the top shows them all.', 'Curto.'),
 ('TUT_FIM', CAP, 'Tutorial: fim', 'É isso. Em marcha, e ninguém fica para trás.',
  "That's all. Forward march, and no one gets left behind.", 'Decidido, ordem de partida.'),
 # o francês ferido (a companhia manda alguém até ele)
 ('FER_1', FER, 'Um soldado chega perto do francês ferido', 'Inglês… não atire. Sou do 45º de Linha. Desde 1813 não há guerra entre nós.',
  "Englishman… don't shoot. I'm from the 45th of the Line. There's been no war between us since 1813.", 'Fraco, ferido, desconfiado; sotaque francês leve.'),
 ('FER_2', FER, 'Continuação', 'Ney nos pôs ao lado de vocês em Quatre-Bras. Eles vieram antes de clarear… o flanco de vocês correu, e ficamos sozinhos com eles.',
  'Ney put us beside you at Quatre-Bras. They came before dawn… your flank ran, and we were left alone with them.', 'Amargo, lembrando; pausa nas reticências.'),
 ('FER_3', FER, 'Continuação', 'Os camponeses viram as casacas vermelhas fugindo. É por isso que atiram em vocês agora.',
  "The peasants saw the red coats running. That's why they shoot at you now.", 'Acusando, sem gritar.'),
 ('FER_4A', FER, 'Aviso: há uma emboscada adiante', 'Tem camponeses armados de tocaia mais adiante, perto da estrada. Cuidado quando passarem.',
  'There are armed peasants lying in wait further on, near the road. Careful when you pass.', 'Aviso sincero.'),
 ('FER_4B_OPHAIN', FER, 'Aviso: um bando grande no próximo lugar', 'Em Ophain há centenas de canibais. Não entrem pelas ruas.',
  "In Ophain there are hundreds of cannibals. Don't go through the streets.", 'Aviso sincero.'),
 ('FER_4B_BRAINE', FER, 'Aviso: um bando grande no próximo lugar', 'Em Braine-l’Alleud há centenas de canibais. Não entrem pelas ruas.',
  "In Braine-l'Alleud there are hundreds of cannibals. Don't go through the streets.", 'Aviso sincero.'),
 ('FER_4B_MERBE', FER, 'Aviso: um bando grande no próximo lugar', 'Em Merbe-Braine há centenas de canibais. Não entrem pelas ruas.',
  "In Merbe-Braine there are hundreds of cannibals. Don't go through the streets.", 'Aviso sincero.'),
 ('FER_4B_HOUGOUMONT', FER, 'Aviso: um bando grande no próximo lugar', 'Em Hougoumont há centenas de canibais. Não entrem pelas ruas.',
  "In Hougoumont there are hundreds of cannibals. Don't go through the streets.", 'Aviso sincero.'),
 ('CAP_R_FERIDO', CAP, 'Resposta ao francês ferido', 'Não fomos os únicos a fugir. Descanse, soldado.',
  "We weren't the only ones who ran. Rest, soldier.", 'Sem raiva; quase gentil.'),
 # v83: objetivo secundário — o ferido conta da munição guardada
 ('FER_P1', FER, 'Objetivo secundário: o ferido conta da munição guardada', 'Inglês… espere. Antes de fugir, escondemos caixotes de cartuchos numa casa aqui perto.',
  'Englishman… wait. Before we ran, we hid crates of cartridges in a house near here.', 'Fraco, urgente; quer ajudar.'),
 ('FER_P2', FER, 'Continuação', 'Os canibais ficaram em volta dela. São poucos. Vocês dão conta.',
  'The cannibals stayed around it. Only a few. You can handle them.', 'Cansado; um fio de esperança.'),
 ('CAP_R_PAIOL', CAP, 'Resposta ao ferido que contou da munição', 'Marquem a casa. Vamos buscar essa munição.',
  "Mark the house. We're going for that ammunition.", 'Prático, decidido.'),
 # os franceses cercados no campo
 ('SGT_GRITO', SGT, 'Os franceses cercados pedem socorro (em francês, nas duas versões)', 'À moi! Par ici, les Anglais! (Socorro! Aqui, ingleses!)',
  'À moi! Par ici, les Anglais! (Help! Over here, English!)', 'Gritado em francês: "À moi ! Par ici, les Anglais !". O que está entre parênteses é só legenda.'),
 ('SGT_1', SGT, 'Depois do resgate', '45º de Linha. O que sobrou dele.', "45th of the Line. What's left of it.", 'Cansado, digno, sotaque francês.'),
 ('SGT_2', SGT, 'Continuação', 'Em Quatre-Bras ficamos ao lado de vocês. Até o flanco de vocês correr.',
  'At Quatre-Bras we stood beside you. Until your flank ran.', 'Frio, cansado; ressentido sem gritar.'),
 ('SGT_3', SGT, 'Continuação', 'Mesmo assim, temos pólvora e pernas. Levem-nos a Hougoumont.', 'Even so, we have powder and legs. Take us to Hougoumont.', 'Firme, quase um pedido; "mesmo assim" engolindo o orgulho.'),
 ('CAP_R_FRANCESES', CAP, 'Resposta aos franceses', 'Não vim pedir perdão pelos que correram. Vim buscar quem ainda atira. Para a coluna.',
  "I didn't come to apologise for the men who ran. I came for anyone who can still shoot. Into the column.", 'Seco, firme; sem pedir desculpa.'),
 # os prussianos da casa cercada
 ('PRU_1', PRU, 'Os prussianos saem da casa', 'Danke, Engländer. Mais uma hora e entravam pelo telhado.',
  "Danke, Engländer. Another hour and they'd have come through the roof.", 'Em alemão (a caixa de fala mostra a tradução). Aliviado, ofegante.'),
 ('PRU_2', PRU, 'Continuação', 'Somos do batalhão de Lützow. O resto ficou em Ligny, ou no que Ligny virou.',
  "We are Lützow's battalion. The rest stayed at Ligny, or what Ligny became.", 'Em alemão. Sombrio.'),
 ('PRU_3', PRU, 'Continuação', 'Se vão a Hougoumont, vamos junto. Sozinhos não chegamos.',
  "If you're going to Hougoumont, we go with you. Alone, we won't make it.", 'Em alemão. Prático.'),
 ('CAP_R_PRUS', CAP, 'Resposta aos prussianos', 'Entrem na coluna. Atirem quando eu mandar.', 'Fall into the column. Fire when I give the word.', 'Comando.'),
 # os civis salvos do bando
 ('CIV_1', CIV, 'Os civis chegam à companhia', 'Deus lhe pague, capitão. Os canibais entraram de noite, pela igreja. Ninguém tocou o sino.',
  'God bless you, captain. The cannibals came in at night, through the church. Nobody rang the bell.', 'Ofegante, em choque.'),
 ('CIV_2', CIV, 'Continuação', 'Leve isto. Para os seus homens.', 'Take this. For your men.', 'Oferecendo.'),
 ('CAP_R_CIVIS', CAP, 'Resposta aos civis', 'Subam nas carroças e segurem-se.', 'Up on the wagons, and hold on tight.', 'Firme, protetor.'),
 # sobreviventes achados quando os soldados revistam uma casa (cada vez, um destes pares)
 ('SOB_1', SOB, 'Sobrevivente sai de uma casa revistada', 'Fiquei dois dias no sótão. Eles arranhavam a porta de noite e de dia iam embora.',
  'I spent two days in the attic. They scratched at the door all night, and by day they went away.', 'Exausto, voz rouca.'),
 ('CAP_R_SOB_1', CAP, 'Resposta', 'Fique atrás da coluna. Não pare.', "Stay behind the column. Don't stop.", 'Curto.'),
 ('SOB_2', SOB, 'Sobrevivente sai de uma casa revistada', 'Os meus foram para a igreja quando o sino tocou. O sino parou primeiro.',
  'My family went to the church when the bell rang. The bell stopped first.', 'Luto contido.'),
 ('CAP_R_SOB_2', CAP, 'Resposta', 'Venha conosco. Ninguém fica aqui.', 'Come with us. No one stays here.', 'Firme.'),
 ('SOB_3', SOB, 'Sobrevivente sai de uma casa revistada', 'Vi soldados ingleses passarem a correr, sem armas. Achei que vocês também corriam.',
  'I saw English soldiers run past, without their muskets. I thought you were running too.', 'Desconfiado.'),
 ('CAP_R_SOB_3', CAP, 'Resposta', 'Nós não. Para trás da coluna.', 'Not us. Get behind the column.', 'Ofendido, seco.'),
 ('SOB_4', SOB, 'Sobrevivente sai de uma casa revistada', 'A adega tem pão e um pouco de vinho. Levem. Eu vou com vocês.',
  "There's bread in the cellar and a little wine. Take it. I'm coming with you.", 'Esperançoso.'),
 ('CAP_R_SOB_4', CAP, 'Resposta', 'Rações para os homens. Fique perto das carroças.', 'Rations for the men. Stay close to the wagons.', 'Prático.'),
 ('SOB_5', SOB, 'Sobrevivente sai de uma casa revistada', 'Ouvi tiros para os lados de Hougoumont. Ainda há gente lá.',
  "I heard shots over Hougoumont way. There are still people there.", 'Esperança.'),
 ('CAP_R_SOB_5', CAP, 'Resposta', 'É para lá que vamos.', "That's where we're going.", 'Decidido.'),
  # v78/v79: a casa sitiada; Hougoumont (o tenente do 95º, o capitão de artilharia e as ordens da defesa)
 ('CAP_CASA', CAP, 'Uma casa sitiada perto do caminho', 'Tem gente presa naquela casa. Tirem os infectados da porta antes que ela ceda!',
  'There are people trapped in that house. Clear that door before it gives way!', 'Urgente, apontando.'),
 ('CIV_CASA', CIV, 'Gente trancada numa casa grita por socorro (em francês)', 'Au secours! Ils sont à la porte! (Socorro! Estão na porta!)',
  'Au secours! Ils sont à la porte! (Help! They are at the door!)', 'Gritado de dentro da casa, em pânico.'),
 ('CAP_HG0', CAP, 'Chegada a Hougoumont', 'Tenente! Onde estão todos os outros?',
  "Lieutenant! Where is everyone else?", 'Seco, cansado da marcha; quer saber já.'),
 ('TEN_1', TEN, 'Chegada a Hougoumont', 'Royal Scots! Achei que não sobrava ninguém do lado de lá.',
  "Royal Scots! I thought there was no one left out there.", 'Aliviado, surpreso; oficial jovem.'),
 ('TEN_2', TEN, 'Chegada a Hougoumont', 'Seguramos esta fazenda desde ontem. À noite eles vêm do bosque, ao sul.',
  "We've held this farm since yesterday. At night they come out of the wood, to the south.", 'Cansado, sério.'),
 ('ART_1', ART, 'Chegada a Hougoumont: as duas entradas', 'Temos duas peças e metralha para poucas descargas. Uma guarda o portão norte; a outra, a brecha na sebe do jardim.',
  'We have two guns, and canister for only a few rounds. One covers the north gate; the other, the gap in the garden hedge.', 'Calmo, educado, preciso; um oficial de carreira que expõe os fatos, sem bravata.'),
 ('TEN_3', TEN, 'Chegada a Hougoumont: as duas entradas', 'Os muros aguentam. Eles dão a volta na fazenda e entram por esses dois lugares.',
  'The walls hold. They go round the farm and come in at those two places.', 'Sério, prático; aponta.'),
 ('CAP_H_ORD', CAP, 'Chegada a Hougoumont: as ordens', 'Carroças no pátio do castelo. Pioneiros: barricadas no portão e na brecha, enquanto há tempo.',
  "Wagons into the château yard. Pioneers: barricade the gate and the gap, while there's time.", 'Comando firme, metódico.'),
 ('CAP_H_O1', CAP, 'Hougoumont: primeira onda', 'Lá vêm eles, do bosque. Esperem que cheguem perto!',
  'Here they come, out of the wood. Let them come close!', 'Gritado para a linha.'),
 ('CAP_H_O2', CAP, 'Hougoumont: segunda onda', 'Mais do bosque! Estão dando a volta. Olho no portão norte e na brecha!',
  "More from the wood! They're working round us. Watch the north gate and the gap!", 'Urgente.'),
 ('CAP_H_BAR', CAP, 'Hougoumont: uma barricada cede', 'A barricada cedeu! Baionetas ali, já!',
  "The barricade's down! Bayonets there, now!", 'Gritado, urgente.'),
 ('CAP_H_O3', CAP, 'Hougoumont: terceira onda', 'Pelo pomar e por oeste também! Fuzileiros, cubram o jardim!',
  'Through the orchard and from the west as well! Riflemen, cover the garden!', 'Urgente, apontando.'),
 ('CAP_H_O4', CAP, 'Hougoumont: última onda', 'Esta é a última. Aguentem, rapazes. Aguentem!',
  'This is the last of them. Hold, lads. Hold!', 'Rouco, resoluto.'),
 ('TEN_FIM', TEN, 'Hougoumont resistiu', 'O bosque está quieto.', 'The wood is quiet.', 'Baixo, exausto.'),
 ('CAP_H_FIM', CAP, 'Hougoumont resistiu', 'Hougoumont ainda é nossa.', 'Hougoumont is still ours.', 'Baixo, com orgulho contido.'),
 # v80: Hougoumont sozinho (o APK da batalha): por que a guarnição ficou
 ('TEN_HG1', TEN, 'Hougoumont sozinho: a história', 'O duque levou o exército para Bruxelas. Ficamos de retaguarda, para cobrir a estrada.',
  'The Duke took the army back to Brussels. We stayed behind as the rearguard, to cover the road.', 'Sério, cansado; conta sem drama.'),
 ('TEN_HG2', TEN, 'Hougoumont sozinho: a história', 'Quando veio a ordem de recuar, o celeiro estava cheio de feridos. Ninguém aqui quis deixá-los.',
  'When the order to fall back came, the barn was full of wounded. No one here would leave them.', 'Baixo, firme; um pouco de orgulho.'),
 ('CAP_HG', CAP, 'Hougoumont sozinho: a história', 'Então ficamos também. Pioneiros: barricadas no portão e na brecha, enquanto há tempo.',
  "Then we stay too. Pioneers: barricade the gate and the gap, while there's time.", 'Decidido, sem hesitar; ordem calma.'),
]
# v73: as marcas de atuação para a ElevenLabs (Eleven v4), em inglês, que é o que o modelo entende; vão na frente da fala, entre
# colchetes, e não são lidas em voz alta
TAG = {
 'CAP_HG0': 'dry, tired from the march, wants to know now', 'TUT_ESCOLHER': 'instructive', 'TUT_OBRAS': 'instructive, slowly', 'TUT_TABUAS': 'practical', 'TUT_AJUDA': 'curt',
 'CAP_ABRE_1': 'tired, grave', 'CAP_ABRE_2': 'determined, unhurried', 'CAP_ABRE_3': 'firm, then darker and lower',
 'CAP_C1': 'alert, low voice', 'CAP_C2': 'dry, practical', 'CAP_C3': 'sorrowful but firm', 'CAP_C4': 'restrained relief',
 'CAP_VE': 'shouting to the line, controlled', 'CAP_VIR': 'urgent', 'CAP_PIN': 'urgent, almost desperate', 'CAP_FER': 'shouting',
 'CAP_MOR': 'cold, short pause', 'CAP_MUN': 'worried, firm', 'CAP_CAV': 'angry, urgent', 'CAP_CARRO': 'shouting',
 'CAP_RODA': 'quick commands', 'CAP_RODAOK': 'curt', 'CAP_CIVIS': 'urgent', 'CAP_FRANCESES': 'calm', 'CAP_MILICIA': 'shouting, surprised',
 'CAP_MILICIA2': 'shouting, surprised', 'CAP_MILFIM': 'out of breath, regaining control', 'CAP_PRUS': 'commanding',
 'CAP_RESGATE': 'commanding', 'CAP_TARDE': 'low, bitter', 'CAP_PORTA': 'shouting', 'CAP_FIM': 'exhausted, quiet pride',
 'CAP_CHUVA': 'shouting over wind and rain', 'CAP_FALHA': 'irritated but in control',
 'TUT_MARCHA': 'calm, instructive', 'TUT_FRENTE': 'approving, then explaining slowly', 'TUT_PELOTAO': 'instructive', 'TUT_HOMEM': 'curt',
 'TUT_CIA': 'instructive', 'TUT_CASA': 'instructive, serious', 'TUT_ORDENS': 'listing, short pauses',
 'TUT_MAPA': 'practical', 'TUT_CARROCA': 'practical, the last sentence graver', 'TUT_FIM': 'decisive',
 'FER_P1': 'weak, urgent', 'FER_P2': 'tired, a thread of hope', 'CAP_R_PAIOL': 'practical, decided',
 'FER_1': 'weak, wary', 'FER_2': 'bitter, remembering', 'FER_3': 'accusing, quiet', 'FER_4A': 'sincere warning',
 'FER_4B_OPHAIN': 'sincere warning', 'FER_4B_BRAINE': 'sincere warning', 'FER_4B_MERBE': 'sincere warning', 'FER_4B_HOUGOUMONT': 'sincere warning',
 'CAP_R_FERIDO': 'without anger, almost gentle', 'SGT_GRITO': 'shouting', 'SGT_1': 'tired, dignified', 'SGT_2': 'cold, tired',
 'SGT_3': 'firm, swallowing his pride', 'CAP_R_FRANCESES': 'dry, firm', 'PRU_1': 'relieved, out of breath', 'PRU_2': 'grim',
 'PRU_3': 'practical', 'CAP_R_PRUS': 'commanding', 'CIV_1': 'out of breath, in shock', 'CIV_2': 'offering, grateful',
 'CAP_R_CIVIS': 'firm, protective', 'SOB_1': 'exhausted, hoarse', 'CAP_R_SOB_1': 'curt', 'SOB_2': 'restrained grief',
 'CAP_R_SOB_2': 'firm', 'SOB_3': 'suspicious', 'CAP_R_SOB_3': 'offended, dry', 'SOB_4': 'hopeful', 'CAP_R_SOB_4': 'practical',
 'SOB_5': 'hopeful', 'CAP_R_SOB_5': 'decisive',
 'CAP_CASA': 'urgent, pointing', 'CIV_CASA': 'panicked shouting from inside a house', 'TEN_1': 'relieved, surprised', 'TEN_2': 'tired, serious',
 'ART_1': 'calm, courteous, measured, matter-of-fact', 'TEN_3': 'serious, practical', 'CAP_H_BAR': 'shouting, urgent', 'CAP_H_ORD': 'firm, methodical command', 'CAP_H_O1': 'shouting to the line', 'CAP_H_O2': 'urgent',
 'CAP_H_O3': 'urgent, pointing', 'CAP_H_O4': 'hoarse, resolute', 'TEN_FIM': 'low, exhausted', 'CAP_H_FIM': 'low, with restrained pride',
 'TEN_HG1': 'serious, tired, matter-of-fact', 'TEN_HG2': 'low, firm, quiet pride', 'CAP_HG': 'decided, calm order',
}
# v73: os comentários dos soldados (curtos, cada um gravado por três vozes de soldado em cada língua; o jogo escolhe a voz pelo
# soldado que fala, e ele fala de onde está): (id, quando, português, inglês, marca)
BARK = [
 ('SOL_VE_1', 've', 'Lá vêm eles!', 'Here they come!', 'shouting'),
 ('SOL_VE_2', 've', 'Firmes, rapazes. Esperem a ordem.', 'Steady, lads. Wait for the word.', 'tense'),
 ('SOL_VE_3', 've', 'Deus do céu, são dezenas…', "God above, there's dozens of them…", 'afraid'),
 ('SOL_VE_4', 've', 'Olhem os olhos deles. Não tem mais ninguém lá dentro.', "Look at their eyes. There's nobody left in there.", 'quiet, horrified'),
 ('SOL_CAI_1', 'cai', 'Homem no chão!', 'Man down!', 'shouting'),
 ('SOL_CAI_2', 'cai', 'Levanta ele, levanta!', 'Get him up, get him up!', 'urgent'),
 ('SOL_CAI_3', 'cai', 'Tirem essa coisa de cima dele!', 'Get that thing off him!', 'desperate shout'),
 ('SOL_FIM_1', 'fim', 'Acabou… acho que acabou.', "That's… that's the last of them, I think.", 'out of breath'),
 ('SOL_FIM_2', 'fim', 'Alguém tem um gole de rum?', 'Anyone got a drop of rum?', 'shaky laugh'),
 ('SOL_FIM_3', 'fim', 'Minhas mãos não param de tremer.', "My hands won't stop shaking.", 'quiet'),
 ('SOL_MAR_1', 'mar', 'Meus pés estão em carne viva.', 'My feet are raw.', 'grumbling'),
 ('SOL_MAR_2', 'mar', 'Lembra do porto de Leith? Do cheiro do mar?', 'Remember Leith harbour? The smell of the sea?', 'wistful'),
 ('SOL_MAR_3', 'mar', 'Dizem que em Hougoumont ainda tem pão.', "They say there's still bread at Hougoumont.", 'hopeful'),
 ('SOL_MAR_4', 'mar', 'Eu vi o flanco correr em Quatre-Bras. Eu vi.', 'I saw the flank break at Quatre-Bras. I saw it.', 'haunted'),
 ('SOL_MAR_5', 'mar', 'Silêncio demais. Não gosto disso.', "Too quiet. I don't like it.", 'uneasy'),
 ('SOL_MAR_6', 'mar', 'Se eu virar uma daquelas coisas, você atira em mim. Combinado?', 'If I turn into one of those things, you shoot me. Aye?', 'quiet, grim'),
 ('SOL_CHU_1', 'chu', 'Essa chuva vai encharcar a pólvora toda.', "This rain'll soak every grain of powder.", 'grumbling'),
 ('SOL_CHU_2', 'chu', 'Pelo menos a chuva lava o cheiro.', 'At least the rain washes the smell off.', 'dry humour'),
 ('SOL_CAR_1', 'car', 'Estão nas carroças!', "They're at the wagons!", 'shouting'),
 ('SOL_CAR_2', 'car', 'Os cavalos! Protejam os cavalos!', 'The horses! Mind the horses!', 'urgent shout'),
 # v84: respostas (outro soldado ali perto responde à fala de um colega)
 ('SOL_R_MAR_1', 'rsp', 'Os meus pararam de doer ontem. Isso é pior.', "Mine stopped hurting yesterday. That's worse.", 'dry, tired'),
 ('SOL_R_MAR_2', 'rsp', 'Lembro do peixe. O cheiro eu prefiro esquecer.', "I remember the fish. The smell I'd sooner forget.", 'dry humour'),
 ('SOL_R_MAR_3', 'rsp', 'Dizem muita coisa. Eu acredito quando estiver mastigando.', "They say a lot of things. I'll believe it when I'm chewing.", 'sceptical'),
 ('SOL_R_MAR_4', 'rsp', 'Todos nós vimos. Agora anda.', 'We all saw it. Now walk.', 'firm, low'),
 ('SOL_R_MAR_5', 'rsp', 'Prefiro o silêncio ao que vem depois dele.', "I'll take the quiet over what comes after it.", 'quiet, grim'),
 ('SOL_R_MAR_6', 'rsp', 'Combinado. E você faz o mesmo por mim.', "Aye. And you'll do the same for me.", 'quiet, steady'),
 ('SOL_R_FIM_2', 'rsp', 'Se eu tivesse, já tinha bebido.', "If I had any, I'd have drunk it already.", 'weary laugh'),
 ('SOL_R_FIM_3', 'rsp', 'As minhas também. Passa.', 'Mine too. It passes.', 'gentle, low'),
 ('SOL_R_REC_1', 'rsp', 'Estou com você! Carrega!', "I've got you! Load!", 'shouting'),
 ('SOL_R_MUN_2', 'rsp', 'Toma, divide comigo.', 'Here, share mine.', 'quick, kind'),
 # v75: comentários contextuais: quem fala é quem está na situação (o que recarrega, o que falhou o tiro, o que arrasta o ferido…)
 ('SOL_REC_1', 'rec', 'Recarregando! Me cubram!', 'Loading! Cover me!', 'urgent shout'),
 ('SOL_REC_2', 'rec', 'Vamos, vamos… maldita vareta!', 'Come on, come on… blasted ramrod!', 'frantic, under breath'),
 ('SOL_FAL_1', 'fal', 'Falhou! A pólvora está molhada!', "Misfire! The powder's wet!", 'angry shout'),
 ('SOL_FAL_2', 'fal', 'Só um clarão na caçoleta. Maldição!', 'Flash in the pan! Damn it!', 'frustrated'),
 ('SOL_MOR_1', 'mor', 'Não… ele se foi.', "No… he's gone.", 'shocked, quiet'),
 ('SOL_MOR_2', 'mor', 'Deus o tenha. Continuem atirando!', 'God rest him. Keep firing!', 'grim, shouting'),
 ('SOL_PER_1', 'per', 'Muito perto! Baionetas!', 'Too close! Bayonets!', 'shouting'),
 ('SOL_PER_2', 'per', 'Para trás, demônio!', 'Get back, you devil!', 'snarling'),
 ('SOL_MUN_1', 'mun', 'Estou quase sem cartuchos!', "I'm nearly out of cartridges!", 'worried'),
 ('SOL_MUN_2', 'mun', 'Alguém tem pólvora sobrando?', 'Anyone got powder to spare?', 'anxious'),
 ('SOL_CMU_1', 'cmu', 'Cartuchos! Uma caixa inteira!', 'Cartridges! A whole box of them!', 'excited'),
 ('SOL_CRA_1', 'cra', 'Pão e queijo, rapazes! Pão de verdade!', 'Bread and cheese, lads! Real bread!', 'delighted'),
 ('SOL_CNA_1', 'cna', 'Nada. Levaram tudo.', "Nothing. They've taken everything.", 'disappointed'),
 ('SOL_CIV_1', 'civ', 'Fiquem atrás de nós. Agora estão seguros.', "Stay behind us. You're safe now.", 'kind, firm'),
 ('SOL_MAT_1', 'mat', 'Peguei um!', 'Got one!', 'fierce'),
 ('SOL_MAT_2', 'mat', 'Fica no chão!', 'Stay down!', 'snarling'),
 ('SOL_ARR_1', 'arr', 'Aguenta firme, eu te tiro daqui!', "Hold on, I've got you!", 'straining, urgent'),
 ('SOL_FER_1', 'fer', 'Não me deixem aqui… por favor…', "Don't leave me here… please…", 'weak, pleading'),
 ('SOL_COR_1', 'cor', 'Coitados. Nem enterrar dá.', "Poor devils. Can't even bury them.", 'sombre'),
 ('SOL_COR_2', 'cor', 'Não olhe, rapaz. Continue andando.', "Don't look, lad. Keep walking.", 'quiet, gruff'),
]
# v73: os soldados falam a própria língua: os escoceses inglês (as falas em inglês acima), e os prussianos e os franceses do
# pelotão misto alemão e francês (estes; o 'Leith' e o flanco de Quatre-Bras são coisa de escocês e ficam só em inglês)
BARK_DE = {'SOL_VE_1': 'Da kommen sie!',
 'SOL_VE_2': 'Ruhig, Jungs. Wartet auf den Befehl.',
 'SOL_VE_3': 'Herrgott, das sind Dutzende…',
 'SOL_VE_4': 'Seht euch ihre Augen an. Da ist keiner mehr drin.',
 'SOL_CAI_1': 'Mann am Boden!',
 'SOL_CAI_2': 'Hoch mit ihm, hoch!',
 'SOL_CAI_3': 'Holt das Ding von ihm runter!',
 'SOL_FIM_1': 'Das… das waren die letzten, glaube ich.',
 'SOL_FIM_2': 'Hat einer noch einen Schluck Rum?',
 'SOL_FIM_3': 'Meine Hände hören nicht auf zu zittern.',
 'SOL_MAR_1': 'Meine Füße sind wund gelaufen.',
 'SOL_MAR_3': 'Es heißt, in Hougoumont gibt es noch Brot.',
 'SOL_MAR_5': 'Zu still. Das gefällt mir nicht.',
 'SOL_MAR_6': 'Wenn ich zu so einem Ding werde, erschießt du mich. Abgemacht?',
 'SOL_CHU_1': 'Der Regen weicht das ganze Pulver auf.',
 'SOL_CHU_2': 'Wenigstens wäscht der Regen den Gestank weg.',
 'SOL_CAR_1': 'Sie sind an den Wagen!',
 'SOL_CAR_2': 'Die Pferde! Passt auf die Pferde auf!',
 'SOL_REC_1': 'Lade! Deckt mich!',
 'SOL_REC_2': 'Komm schon, komm schon… verfluchter Ladestock!',
 'SOL_FAL_1': 'Versager! Das Pulver ist nass!',
 'SOL_FAL_2': 'Nur ein Blitz auf der Pfanne! Verdammt!',
 'SOL_MOR_1': 'Nein… er ist tot.',
 'SOL_MOR_2': 'Gott hab ihn selig. Weiter feuern!',
 'SOL_PER_1': 'Zu nah! Bajonette!',
 'SOL_PER_2': 'Zurück, du Teufel!',
 'SOL_MUN_1': 'Ich hab kaum noch Patronen!',
 'SOL_MUN_2': 'Hat jemand Pulver übrig?',
 'SOL_CMU_1': 'Patronen! Eine ganze Kiste!',
 'SOL_CRA_1': 'Brot und Käse, Jungs! Richtiges Brot!',
 'SOL_CNA_1': 'Nichts. Die haben alles mitgenommen.',
 'SOL_CIV_1': 'Bleibt hinter uns. Jetzt seid ihr sicher.',
 'SOL_MAT_1': 'Einen erwischt!',
 'SOL_MAT_2': 'Bleib liegen!',
 'SOL_ARR_1': 'Halt durch, ich hab dich!',
 'SOL_FER_1': 'Lasst mich nicht hier liegen… bitte…',
 'SOL_COR_1': 'Arme Teufel. Nicht mal begraben kann man sie.',
 'SOL_COR_2': 'Schau nicht hin, Junge. Weitergehen.'}
BARK_FR = {'SOL_VE_1': 'Les voilà !',
 'SOL_VE_2': 'Du calme, les gars. Attendez l’ordre.',
 'SOL_VE_3': 'Mon Dieu, ils sont des dizaines…',
 'SOL_VE_4': 'Regardez leurs yeux. Il n’y a plus personne là-dedans.',
 'SOL_CAI_1': 'Un homme à terre !',
 'SOL_CAI_2': 'Relevez-le, relevez-le !',
 'SOL_CAI_3': 'Enlevez-lui cette chose de dessus !',
 'SOL_FIM_1': 'C’est… c’est les derniers, je crois.',
 'SOL_FIM_2': 'Quelqu’un a une goutte de rhum ?',
 'SOL_FIM_3': 'Mes mains n’arrêtent pas de trembler.',
 'SOL_MAR_1': 'J’ai les pieds en sang.',
 'SOL_MAR_3': 'On dit qu’il reste du pain à Hougoumont.',
 'SOL_MAR_5': 'Trop calme. Ça ne me plaît pas.',
 'SOL_MAR_6': 'Si je deviens une de ces choses, tu me tires dessus. D’accord ?',
 'SOL_CHU_1': 'Cette pluie va tremper toute la poudre.',
 'SOL_CHU_2': 'Au moins, la pluie lave l’odeur.',
 'SOL_CAR_1': 'Ils sont aux chariots !',
 'SOL_CAR_2': 'Les chevaux ! Protégez les chevaux !',
 'SOL_REC_1': 'Je recharge ! Couvrez-moi !',
 'SOL_REC_2': 'Allez, allez… maudite baguette !',
 'SOL_FAL_1': 'Raté ! La poudre est mouillée !',
 'SOL_FAL_2': 'Un éclair dans le bassinet ! Bon sang !',
 'SOL_MOR_1': 'Non… il est mort.',
 'SOL_MOR_2': 'Dieu ait son âme. Continuez à tirer !',
 'SOL_PER_1': 'Trop près ! Baïonnettes !',
 'SOL_PER_2': 'Arrière, démon !',
 'SOL_MUN_1': 'Je n’ai presque plus de cartouches !',
 'SOL_MUN_2': 'Quelqu’un a de la poudre en trop ?',
 'SOL_CMU_1': 'Des cartouches ! Une caisse entière !',
 'SOL_CRA_1': 'Du pain et du fromage, les gars ! Du vrai pain !',
 'SOL_CNA_1': 'Rien. Ils ont tout pris.',
 'SOL_CIV_1': 'Restez derrière nous. Vous êtes en sécurité maintenant.',
 'SOL_MAT_1': 'J’en ai eu un !',
 'SOL_MAT_2': 'Reste à terre !',
 'SOL_ARR_1': 'Tiens bon, je te tiens !',
 'SOL_FER_1': 'Ne me laissez pas ici… je vous en prie…',
 'SOL_COR_1': 'Pauvres diables. On ne peut même pas les enterrer.',
 'SOL_COR_2': 'Ne regarde pas, petit. Continue d’avancer.'}
# v71: o prussiano fala alemão e o grito do sargento é em francês, nas duas versões do jogo (a caixa de fala mostra a tradução
# em português ou inglês); a voz destas é só a do idioma original
ORIG = {
 'PRU_1': ('de', 'Danke, Engländer. Noch eine Stunde, und sie wären durchs Dach gekommen.'),
 'PRU_2': ('de', 'Wir sind vom Bataillon Lützow. Der Rest ist bei Ligny geblieben, oder bei dem, was aus Ligny geworden ist.'),
 'PRU_3': ('de', 'Wenn ihr nach Hougoumont geht, kommen wir mit. Allein schaffen wir es nicht.'),
 'SGT_GRITO': ('fr', 'À moi ! Par ici, les Anglais !'),
 # v73: os franceses falam francês, como o prussiano fala alemão
 'FER_P1': ('fr', 'Anglais… attendez. Avant de fuir, nous avons caché des caisses de cartouches dans une maison près d’ici.'),
 'FER_P2': ('fr', 'Les cannibales sont restés autour. Ils sont peu nombreux. Vous en viendrez à bout.'),
 'FER_1': ('fr', 'Anglais… ne tirez pas. Je suis du 45e de Ligne. Il n’y a plus de guerre entre nous depuis 1813.'),
 'FER_2': ('fr', 'Ney nous a mis à côté de vous à Quatre-Bras. Ils sont venus avant l’aube… votre flanc s’est enfui, et nous sommes restés seuls avec eux.'),
 'FER_3': ('fr', 'Les paysans ont vu les habits rouges s’enfuir. C’est pour ça qu’ils vous tirent dessus maintenant.'),
 'FER_4A': ('fr', 'Il y a des paysans armés en embuscade plus loin, près de la route. Faites attention en passant.'),
 'FER_4B_OPHAIN': ('fr', 'À Ophain, il y a des centaines de cannibales. N’entrez pas dans les rues.'),
 'FER_4B_BRAINE': ('fr', 'À Braine-l’Alleud, il y a des centaines de cannibales. N’entrez pas dans les rues.'),
 'FER_4B_MERBE': ('fr', 'À Merbe-Braine, il y a des centaines de cannibales. N’entrez pas dans les rues.'),
 'FER_4B_HOUGOUMONT': ('fr', 'À Hougoumont, il y a des centaines de cannibales. N’entrez pas dans les rues.'),
 'SGT_1': ('fr', '45e de Ligne. Ce qu’il en reste.'),
 'SGT_2': ('fr', 'À Quatre-Bras, nous étions à vos côtés. Jusqu’à ce que votre flanc s’enfuie.'),
 'SGT_3': ('fr', 'Malgré tout, nous avons de la poudre et des jambes. Emmenez-nous à Hougoumont.'),
}
# v75: os civis e os sobreviventes falam francês (Brabante valão), homem ou mulher conforme a figura; a caixa mostra a tradução
ORIG.update({
 'CIV_1': ('fr', 'Que Dieu vous le rende, capitaine. Les cannibales sont entrés cette nuit, par l’église. Personne n’a sonné la cloche.'),
 'CIV_2': ('fr', 'Prenez ceci. Pour vos hommes.'),
 'SOB_1': ('fr', 'Je suis resté deux jours au grenier. La nuit, ils grattaient à la porte ; le jour, ils s’en allaient.'),
 'SOB_2': ('fr', 'Les miens sont allés à l’église quand la cloche a sonné. La cloche s’est tue la première.'),
 'SOB_3': ('fr', 'J’ai vu des soldats anglais passer en courant, sans armes. Je croyais que vous fuyiez, vous aussi.'),
 'SOB_4': ('fr', 'Il y a du pain à la cave, et un peu de vin. Prenez-les. Je viens avec vous.'),
 'SOB_5': ('fr', 'J’ai entendu des coups de feu du côté d’Hougoumont. Il y a encore du monde là-bas.'),
 'CIV_CASA': ('fr', 'Au secours ! Ils sont à la porte !')})
# v73: o capitão é escocês e fala inglês nas duas versões do jogo, como os soldados (a caixa mostra a tradução)
for _f in F:
    if _f[1] in (CAP, TEN, ART):
        ORIG[_f[0]] = ('en', _f[4])
# quem pode ser homem ou mulher: uma voz de cada (arquivos ID_m e ID_f); o jogo escolhe pela figura de quem fala
GEN = {'CIV_1', 'CIV_2', 'SOB_1', 'SOB_2', 'SOB_3', 'SOB_4', 'SOB_5', 'CIV_CASA'}
# o texto que vai para a voz sintética: os nomes de lugar franceses e o que a máquina leria errado, escritos como se falam
PRON = {
 'pt': [('Quatre-Bras', 'Cátre-Brá'), ('Hougoumont', 'Ugumôn'), ('Braine-l’Alleud', 'Brén-lalê'), ("Braine-l'Alleud", 'Brén-lalê'),
        ('Merbe-Braine', 'Mérbe-Brén'), ('Ophain', 'Ofém'), ('Ligny', 'Linhí'), ('Lützow', 'Lútsov'), ('Ney ', 'Nêi '),
        ('45º', 'quadragésimo quinto'), ('cartões I e II', 'cartões um e dois'), ('botão 2×', 'botão dois vezes'), ('…', '...'), ('’', "'")],
 'en': [('Quatre-Bras', 'Katra-Brah'), ('Hougoumont', 'Hoogoomon'), ("Braine-l'Alleud", 'Bren-la-Ler'), ('Braine-l’Alleud', 'Bren-la-Ler'),
        ('Merbe-Braine', 'Merb-Bren'), ('Ophain', 'Offan'), ('Ligny', 'Leenyee'), ('cards I and II', 'cards one and two'), ('2× button', 'two times button'),
        ('…', '...'), ('’', "'")],
 'de': [('Hougoumont', 'Hugumong'), ('Ligny', 'Linnji'), ('Bataillon', 'Battaljon'), ('Lützow', 'Lützo')],
 'fr': [],
}
def falado(t, lg):
    for a, b in PRON[lg]:
        t = t.replace(a, b)
    return t[:1].upper() + t[1:]
QUEM = {CAP: 'cap', FER: 'fer', SGT: 'sgt', PRU: 'pru', CIV: 'civ', SOB: 'civ', TEN: 'ten', ART: 'art'}
ids = [f[0] for f in F]
assert len(ids) == len(set(ids)), 'id repetido'
assert set(ORIG) <= set(ids) and GEN <= set(ids)
assert set(TAG) == set(ids), sorted(set(ids) ^ set(TAG))
assert len({b[0] for b in BARK}) == len(BARK) and set(BARK_DE) <= {b[0] for b in BARK} and set(BARK_FR) <= {b[0] for b in BARK}
# v75: gritos (sem balão nem legenda), na voz e na língua de cada soldado: golpe (gr_dor), cai ferido (gr_cai), morre (gr_mor),
# agarrado ou devorado (gr_mord). No lugar do grito de cinema de sempre
GRITO = [
 ('GR_DOR_1', 'gr_dor', 'Ugh!', 'Ugh!', 'Ugh !', 'pained grunt'),
 ('GR_DOR_2', 'gr_dor', 'Agh!', 'Agh!', 'Agh !', 'sharp cry of pain'),
 ('GR_DOR_3', 'gr_dor', 'Ahh, it bit me!', 'Ahh, er hat mich gebissen!', 'Ahh, il m’a mordu !', 'hissing through teeth, in pain'),
 ('GR_DOR_4', 'gr_dor', 'Nngh… bastard!', 'Nngh… Mistkerl!', 'Nngh… salaud !', 'growling in pain'),
 ('GR_CAI_1', 'gr_cai', 'Aaaargh!', 'Aaaargh!', 'Aaaargh !', 'screams in agony'),
 ('GR_CAI_2', 'gr_cai', 'Ahh! My leg!', 'Ahh! Mein Bein!', 'Ahh ! Ma jambe !', 'cries out, falling'),
 ('GR_CAI_3', 'gr_cai', 'Help me! Help!', 'Helft mir! Hilfe!', 'Aidez-moi ! À l’aide !', 'howling in pain'),
 ('GR_MOR_1', 'gr_mor', 'Hhkk… mother…', 'Hhkk… Mutter…', 'Hhkk… maman…', 'choking, gurgling'),
 ('GR_MOR_2', 'gr_mor', 'Ohh… no…', 'Ohh… nein…', 'Ohh… non…', 'weak dying groan'),
 ('GR_MOR_3', 'gr_mor', 'Hhhaaah…', 'Hhhaaah…', 'Hhhaaah…', 'last rattling breath'),
 ('GR_MORD_1', 'gr_mord', 'No! No! Get it off!', 'Nein! Nein! Weg mit ihm!', 'Non ! Non ! Enlevez-le !', 'terrified scream'),
 ('GR_MORD_2', 'gr_mord', 'Aaah! It’s eating me!', 'Aaah! Er frisst mich!', 'Aaah ! Il me dévore !', 'screaming in panic'),
 ('GR_MORD_3', 'gr_mord', 'Aaaaaah!', 'Aaaaaah!', 'Aaaaaah !', 'shrieking in terror'),
]
J = []
for f in F:
    j = {'id': f[0], 'pt': f[3], 'en': f[4], 'quem': QUEM[f[1]], 'nome': f[1], 'quando': f[2], 'dir': f[5]}
    if f[0] in ORIG:
        lg, t = ORIG[f[0]]; j['orig'] = lg; j[lg] = t; j['voz'] = {lg: falado(t, lg)}
    else:
        j['voz'] = {'pt': falado(f[3], 'pt'), 'en': falado(f[4], 'en')}
    if f[0] in GEN: j['g'] = 1
    j['tag'] = TAG[f[0]]
    J.append(j)
for b in BARK:
    j = {'id': b[0], 'pt': b[2], 'en': b[3], 'quem': 'sol', 'nome': 'Soldado', 'quando': 'Comentário (' + b[1] + ')', 'cat': b[1], 'tag': b[4]}
    if b[0] in BARK_DE: j['de'] = BARK_DE[b[0]]
    if b[0] in BARK_FR: j['fr'] = BARK_FR[b[0]]
    J.append(j)
for g in GRITO:
    J.append({'id': g[0], 'pt': g[2], 'en': g[2], 'de': g[3], 'fr': g[4], 'quem': 'sol', 'nome': 'Soldado', 'quando': 'Grito (' + g[1] + ')', 'cat': g[1], 'tag': g[5]})
json.dump(J, open(os.path.join(D, 'falas.json'), 'w'), ensure_ascii=False, indent=0)
with open(os.path.join(D, 'roteiro.csv'), 'w', newline='') as fh:
    w = csv.writer(fh)
    w.writerow(['Arquivo', 'Personagem', 'Quando toca no jogo', 'Fala (português)', 'Fala (inglês)', 'Fala no idioma original (alemão, francês)', 'Direção', 'Gravado PT', 'Gravado EN'])
    for f in F:
        w.writerow([f[0], f[1], f[2], f[3], f[4], ORIG.get(f[0], ('', ''))[1], f[5], '', ''])
    for b in BARK:
        w.writerow([b[0], 'Soldado (escocês, prussiano ou francês)', 'Comentário (' + b[1] + ')', b[2], b[3], ' / '.join(x for x in (BARK_DE.get(b[0]), BARK_FR.get(b[0])) if x), b[4], '', ''])
print(len(F), 'falas;', sum(1 for f in F if f[1] == CAP), 'do capitão;', len(BARK), 'comentários dos soldados')
