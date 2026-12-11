# -*- coding: utf-8 -*-
# Conteúdo próprio da Agenda da Bruxa 2027 (texto original nosso).

SIGNOS = ["Áries","Touro","Gêmeos","Câncer","Leão","Virgem","Libra","Escorpião","Sagitário","Capricórnio","Aquário","Peixes"]
SIMB = ["✦"]*12
ELEM = ["Fogo","Terra","Ar","Água"]*3
SLUG = ["aries","touro","gemeos","cancer","leao","virgem","libra","escorpiao","sagitario","capricornio","aquario","peixes"]
MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"]
DIAS = ["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"]

# Casas solares: tema de cada casa contada a partir do signo da leitora
CASA_TEMA = {
 1: "você mesma, sua imagem e novos começos",
 2: "dinheiro, segurança e o que você valoriza",
 3: "conversas, estudos curtos, irmãos e vizinhança",
 4: "casa, família, raízes e memória",
 5: "amor, prazer, filhos e criatividade",
 6: "rotina, saúde, trabalho do dia a dia e cuidados",
 7: "parcerias, casamento e relações de compromisso",
 8: "transformação, intimidade e dinheiro dividido",
 9: "fé, viagens, estudos longos e sentido da vida",
 10: "carreira, reconhecimento e metas públicas",
 11: "amizades, grupos, sonhos e projetos coletivos",
 12: "descanso, espiritualidade, sonhos e encerramentos",
}
SOL_CASA = {
 1: "O Sol passa pela sua casa 1. É o seu mês de recomeço: cuide da aparência, da energia e de como você se apresenta. Bom para começar algo que é só seu.",
 2: "O Sol ilumina sua casa 2, das finanças. Revise gastos, cobre o que lhe devem e pense no que realmente tem valor para você.",
 3: "O Sol passa pela sua casa 3. Mês de conversas, recados, pequenas viagens e aprendizados rápidos. Escreva, ligue, resolva pendências de papel.",
 4: "O Sol chega à sua casa 4, do lar. Arrume a casa, limpe energeticamente os cômodos e dedique tempo à família e às suas raízes.",
 5: "O Sol aquece sua casa 5, do prazer. Permita-se diversão, romance e criatividade. Um bom mês para fazer algo só porque gosta.",
 6: "O Sol entra na sua casa 6, da rotina. Organize horários, exames, alimentação e o trabalho de todo dia. Pequenos hábitos rendem muito agora.",
 7: "O Sol ilumina sua casa 7, das parcerias. Relações pedem atenção: conversas a dois, acordos e equilíbrio entre dar e receber.",
 8: "O Sol passa pela sua casa 8, da transformação. Mês para soltar o que pesa, rever dívidas e dinheiro dividido e aprofundar a intimidade.",
 9: "O Sol chega à sua casa 9, da fé e dos horizontes. Estudos, viagens, cursos e práticas espirituais ganham força. Pense grande.",
 10: "O Sol brilha na sua casa 10, da carreira. Você fica mais visível: mostre seu trabalho, peça o que merece e defina metas.",
 11: "O Sol passa pela sua casa 11, dos amigos e projetos. Grupos, redes e sonhos coletivos ajudam. Reveja as metas do ano.",
 12: "O Sol está na sua casa 12, do recolhimento. Antes do seu aniversário, o corpo pede pausa. Descanse, medite, feche ciclos e escute os sonhos.",
}
LUA_NOVA_CASA = {
 1: "plante uma intenção sobre você: um novo hábito, um corte de cabelo, um recomeço pessoal",
 2: "plante uma intenção de prosperidade: uma meta de dinheiro clara, com valor e prazo",
 3: "plante uma intenção sobre comunicação: uma conversa que você vem adiando, um curso curto",
 4: "plante uma intenção para o lar: um cômodo para renovar, uma paz para trazer para a família",
 5: "plante uma intenção de amor e alegria: um encontro, um hobby, um projeto criativo",
 6: "plante uma intenção de saúde e rotina: um hábito simples que você vai sustentar",
 7: "plante uma intenção para as relações: o tipo de parceria que você quer cultivar",
 8: "plante uma intenção de transformação: o que você está pronta para deixar morrer",
 9: "plante uma intenção de expansão: um estudo, uma viagem, uma prática espiritual",
 10: "plante uma intenção de carreira: um passo concreto rumo ao reconhecimento",
 11: "plante uma intenção para os sonhos: um projeto com amigas, uma meta coletiva",
 12: "plante uma intenção de cura: mais descanso, perdão e silêncio",
}
LUA_CHEIA_CASA = {
 1: "algo sobre você chega ao auge. Celebre quanto você mudou e solte a velha imagem",
 2: "questões de dinheiro aparecem com clareza. Agradeça o que entrou e solte gastos que drenam",
 3: "uma conversa ou notícia se revela. Diga o que precisa ser dito, com calma",
 4: "assuntos da casa e da família vêm à tona. Bom para limpar e perdoar",
 5: "o coração fala alto. Celebre o amor e solte expectativas que não são suas",
 6: "o corpo dá sinais. Escute, ajuste a rotina e solte o excesso de cobrança",
 7: "uma relação mostra a verdade. Equilibre, combine e solte o que é desigual",
 8: "algo profundo se revela. Ótimo para um ritual de desapego e limpeza",
 9: "uma resposta ou visão se abre. Agradeça a fé que trouxe você até aqui",
 10: "o trabalho mostra resultados. Reconheça suas conquistas e reveja o rumo",
 11: "amizades e projetos culminam. Veja quem soma e solte o que só consome",
 12: "emoções escondidas sobem. Medite, chore se precisar e solte o que já passou",
}
JUPITER = "Júpiter, o planeta da sorte e da expansão, passa por Leão até o fim de julho e depois por Virgem."
SATURNO = "Saturno, o professor, fica em Áries o ano inteiro e pede disciplina no setor que ele toca."

# Sabbats do Hemisfério Sul em 2027 (datas daqui)
SABBATS = [
 dict(n="Lammas", d="2027-02-01", t="Festa da primeira colheita", txt="O verão começa a amadurecer. É hora de agradecer o que já deu fruto e repartir o pão.", rit=["Asse ou compre um pão e reparta com quem você ama.","Escreva três coisas que você colheu desde a virada do ano.","Ofereça um pedaço do pão à terra (um vaso ou jardim), agradecendo.","Acenda uma vela amarela e diga em voz alta: eu reconheço o que já conquistei."]),
 dict(n="Mabon", d="2027-03-20", t="Equinócio de outono", txt="Dia e noite do mesmo tamanho. Equilíbrio, gratidão pela segunda colheita e preparo para dias mais curtos.", rit=["Monte um pequeno altar com frutas da estação (maçã, uva, abóbora).","Liste o que você quer equilibrar: trabalho e descanso, dar e receber.","Faça um chá de canela e beba devagar, pensando no que agradece.","Doe algo que não usa mais: roupa, livro ou alimento."]),
 dict(n="Samhain", d="2027-04-30", t="Ano novo das bruxas", txt="O véu entre os mundos fica fino. Honramos as ancestrais e encerramos o que já morreu.", rit=["Coloque fotos das suas ancestrais num cantinho e acenda uma vela branca.","Escreva uma carta para quem já partiu e guarde-a ou queime com cuidado.","Sirva um prato a mais no jantar em homenagem a elas.","Anote o que precisa terminar na sua vida para algo novo nascer."]),
 dict(n="Yule", d="2027-06-21", t="Solstício de inverno", txt="A noite mais longa do ano. A partir daqui a luz volta a crescer: renascimento e esperança.", rit=["Apague as luzes da casa e fique alguns minutos no escuro, em silêncio.","Acenda uma vela dourada: é o Sol renascendo.","Escreva um desejo para a volta da luz e guarde dentro de uma laranja seca ou caixinha.","Faça uma comida quente e compartilhe."]),
 dict(n="Imbolc", d="2027-08-01", t="Despertar da terra", txt="O inverno começa a ceder. Limpeza, purificação e as primeiras sementes de intenção.", rit=["Faça uma faxina energética: abra janelas, varra de dentro para fora.","Acenda uma vela branca e uma de leite (ou um copo de leite ao lado).","Escolha uma semente de intenção e plante num vaso de verdade.","Tome um banho de alecrim para renovar."]),
 dict(n="Ostara", d="2027-09-23", t="Equinócio de primavera", txt="Luz e escuridão se equilibram de novo e a vida floresce. Fertilidade, novos projetos e alegria.", rit=["Pinte ou decore um ovo com símbolos do que você quer fazer crescer.","Plante flores ou ervas.","Faça uma caminhada observando os brotos e flores da rua.","Escreva o plano do seu projeto da primavera."]),
 dict(n="Beltane", d="2027-10-31", t="Festa do fogo e do amor", txt="A natureza em plena fertilidade. Paixão, sensualidade, criatividade e celebração da vida.", rit=["Faça uma coroa ou um arranjo com flores.","Acenda uma vela vermelha e escreva o que faz seu coração acender.","Dance uma música que você ama, sozinha ou acompanhada.","Ofereça mel e flores à natureza."]),
 dict(n="Litha", d="2027-12-21", t="Solstício de verão", txt="O dia mais longo do ano. O Sol no auge: força, abundância e celebração da luz.", rit=["Acorde cedo e receba o Sol com uma oração ou intenção.","Monte um altar com girassóis ou flores amarelas.","Faça um banho de ervas solares (camomila, louro, calêndula).","Escreva tudo o que brilhou em você neste ano."]),
]

ECLIPSES = [
 ("2027-02-06","Eclipse solar anular","Anel de fogo, visível como anular no extremo sul da América do Sul e parcial em boa parte do Brasil. Eclipses de Lua Nova abrem portas: escreva um recomeço."),
 ("2027-02-20","Eclipse lunar penumbral","A Lua Cheia escurece levemente. Bom para soltar algo que já deu o que tinha que dar."),
 ("2027-07-18","Eclipse lunar penumbral","Lua Cheia sutilmente sombreada. Observe emoções que voltam e libere com gentileza."),
 ("2027-08-02","Eclipse solar total","Um dos eclipses totais mais longos do século, visível no norte da África e no Oriente Médio (não visível no Brasil). Energia forte de virada de página."),
 ("2027-08-17","Eclipse lunar penumbral","Último eclipse do ano. Feche o ciclo aberto em fevereiro."),
]

FASE_NOME = {"nova":"Lua Nova","crescente":"Lua Crescente","cheia":"Lua Cheia","minguante":"Lua Minguante"}
FASE_RITUAL = {
 "nova": ("Plantar intenções", ["Escreva à mão uma intenção no presente: \"Eu tenho\", \"Eu sou\".","Acenda uma vela branca ou prata e leia em voz alta.","Guarde o papel dentro da agenda, na página do mês.","Durante a lunação, faça uma pequena ação por semana na direção dela."]),
 "crescente": ("Agir e atrair", ["Revise a intenção da Lua Nova e escolha um passo concreto.","Banho de canela e louro para atrair oportunidades.","Coloque uma moeda no vaso de uma planta pedindo crescimento.","Bom momento para começar dietas, cursos e projetos."]),
 "cheia": ("Celebrar e carregar", ["Deixe seus cristais e um copo de água sob a luz da Lua.","Agradeça em voz alta três coisas que se realizaram.","Faça um ritual de beleza: a Lua Cheia favorece cabelo e pele.","Beba a água lunar no dia seguinte, com uma intenção."]),
 "minguante": ("Soltar e limpar", ["Escreva o que quer tirar da vida e queime o papel com segurança (ou rasgue e jogue fora).","Faça uma faxina: gavetas, armário, celular.","Banho de sal grosso do pescoço para baixo, seguido de um banho de ervas.","Corte o que drena: hábito, compromisso, gasto."]),
}

TIRAGENS = [
 ("Janeiro","Portal do ano",["O que deixo em 2026","O que levo para 2027","Minha maior força este ano","O que pede coragem","O presente que me espera"]),
 ("Fevereiro","Eclipse de recomeço",["O que se encerra","O que nasce","Como me preparar","O que o eclipse ilumina"]),
 ("Março","Balança de Mabon",["O que já colhi","O que ainda falta","Onde estou em desequilíbrio","Como voltar ao centro"]),
 ("Abril","Conversa com as ancestrais",["A mensagem das que vieram antes","O dom que herdei","O padrão que posso encerrar","Uma bênção para mim"]),
 ("Maio","Raízes da casa",["A energia do meu lar","O que pede limpeza","O que traz aconchego","Como proteger minha casa"]),
 ("Junho","Luz no escuro de Yule",["Minha sombra do momento","A luz que nasce","O que preciso aquecer","Meu desejo para a volta do Sol"]),
 ("Julho","Meio do ano",["Como cheguei até aqui","O que mudou em mim","O que ajustar","O que me espera no segundo semestre"]),
 ("Agosto","Sementes de Imbolc",["A semente que quero plantar","O solo que preciso preparar","O que pode atrapalhar","O que vai florescer"]),
 ("Setembro","Florescer de Ostara",["Onde estou brotando","O que precisa de sol","O que precisa de água","A flor que vai abrir"]),
 ("Outubro","Fogo de Beltane",["O que acende meu coração","Como está meu amor-próprio","O que a relação pede","Como trazer mais prazer"]),
 ("Novembro","Prosperidade",["Minha relação com o dinheiro","Por onde a abundância chega","O que bloqueia","Uma ação para prosperar"]),
 ("Dezembro","Balanço do ano",["Minha maior lição de 2027","Minha maior vitória","O que agradeço","O que levo para 2028"]),
]

FECHAMENTO = [
 ("Ritual da gratidão de 2026","Escreva 12 coisas boas que aconteceram, uma por mês. Leia em voz alta e diga: eu agradeço e sigo."),
 ("Ritual do desapego","Escreva num papel o que não vai com você para 2027. Rasgue em pedacinhos e jogue fora, ou queime com cuidado."),
 ("Limpeza da casa para a virada","Varra de dentro para fora, abra as janelas, passe um pano com água, sal e um pouco de vinagre nas maçanetas."),
 ("Banho da virada","Ferva água com arruda, alecrim e louro. Deixe amornar, coe e jogue do pescoço para baixo pensando no ano novo."),
 ("Carta para a mulher de dezembro de 2027","Escreva o que você deseja ser e sentir daqui a um ano. Guarde no fim desta agenda e só leia em dezembro."),
 ("As 12 uvas e os 12 desejos","À meia-noite, para cada uva, um desejo para um mês do ano. Anote todos na página de intenções."),
]

ERVAS = [
 ("Arruda","Proteção e corte de inveja","Galho atrás da porta ou banho de descarrego (do pescoço para baixo)."),
 ("Alecrim","Alegria, memória e limpeza","Banho de renovação, defumação, chá pela manhã."),
 ("Guiné","Proteção forte e afastar energias pesadas","Banho de descarrego, vaso na entrada da casa."),
 ("Manjericão","Prosperidade e harmonia do lar","Banho de atração, vaso na cozinha."),
 ("Louro","Vitória, dinheiro e conquistas","Folha na carteira, banho de prosperidade, escrever desejos na folha."),
 ("Canela","Atração, dinheiro e calor","Sopro de canela na porta no dia 1º de cada mês, banho de atração."),
 ("Camomila","Calma, sono e paz","Chá à noite, banho para ansiedade."),
 ("Lavanda","Tranquilidade e amor-próprio","Saquinho no travesseiro, banho relaxante."),
 ("Espada-de-São-Jorge","Proteção da casa","Vaso na entrada ou perto da janela."),
 ("Comigo-ninguém-pode","Escudo contra inveja","Vaso na entrada (cuidado: é tóxica para pets e crianças)."),
 ("Boldo","Limpeza e clareza","Banho de limpeza energética (não ingerir em excesso)."),
 ("Hortelã","Frescor, comunicação e dinheiro rápido","Chá, banho para destravar caminhos."),
 ("Erva-doce","Doçura e harmonia","Chá para acalmar a casa, banho de harmonia."),
 ("Rosa branca","Paz e pureza","Pétalas no banho, altar de Lua Nova."),
 ("Rosa vermelha","Amor e paixão","Pétalas no banho de Beltane, altar do amor."),
 ("Girassol","Alegria, Sol e sucesso","Altar de Litha, flores na sala."),
 ("Calêndula","Cura e luz solar","Banho de Litha, chá suave."),
 ("Cravo-da-índia","Proteção e prosperidade","Defumação, saquinho na bolsa."),
 ("Sálvia","Limpeza e sabedoria","Defumação dos cômodos."),
 ("Capim-limão","Leveza e corte de negatividade","Chá e banho de limpeza."),
 ("Anis-estrelado","Intuição e sorte","Na carteira, no altar de Lua Cheia."),
 ("Pitanga (folha)","Alegria e brasilidade","Banho de alegria no verão."),
 ("Aroeira","Proteção e quebra de demandas","Banho de descarrego."),
 ("Alfazema","Calma e boas energias","Borrifar no ambiente, banho de paz."),
]

ARCANOS = [
 ("0","O Louco","Começo, liberdade, salto de fé.","Imprudência, fuga.","Confie no novo, mas olhe onde pisa."),
 ("I","O Mago","Iniciativa, habilidade, poder pessoal.","Manipulação, talento parado.","Você já tem as ferramentas. Comece."),
 ("II","A Sacerdotisa","Intuição, segredo, sabedoria interior.","Desconexão, silêncio que pesa.","Escute a voz de dentro antes de agir."),
 ("III","A Imperatriz","Fertilidade, abundância, beleza.","Descuido consigo, bloqueio criativo.","Nutra o que você quer ver crescer."),
 ("IV","O Imperador","Estrutura, liderança, estabilidade.","Rigidez, controle.","Coloque ordem e limites."),
 ("V","O Hierofante","Tradição, ensino, fé.","Dogma, rebeldia sem rumo.","Busque um mestre ou um ritual que ancore."),
 ("VI","Os Enamorados","Amor, escolha, união.","Indecisão, desalinhamento.","Escolha com o coração e os valores."),
 ("VII","O Carro","Vitória, direção, força de vontade.","Falta de rumo, pressa.","Segure as rédeas e siga."),
 ("VIII","A Força","Coragem gentil, paciência, domínio.","Insegurança, raiva.","Doçura vence a fera."),
 ("IX","O Eremita","Recolhimento, busca, sabedoria.","Isolamento, solidão.","Recolha-se para encontrar a resposta."),
 ("X","A Roda da Fortuna","Ciclos, sorte, mudança.","Resistência à mudança.","A roda gira: aproveite a subida."),
 ("XI","A Justiça","Verdade, equilíbrio, decisões.","Injustiça, desonestidade.","Seja justa com você e com os outros."),
 ("XII","O Enforcado","Pausa, novo ponto de vista, entrega.","Estagnação, sacrifício inútil.","Mude o olhar antes de mudar a ação."),
 ("XIII","A Morte","Fim de ciclo, transformação.","Apego, medo do novo.","Deixe ir para renascer."),
 ("XIV","A Temperança","Equilíbrio, cura, paciência.","Excesso, pressa.","Misture com calma: o tempo cura."),
 ("XV","O Diabo","Desejo, apego, sombra.","Libertação, quebra de vício.","Olhe para o que te prende."),
 ("XVI","A Torre","Ruptura, revelação súbita.","Medo da mudança, adiar o inevitável.","O que é falso cai. Reconstrua com verdade."),
 ("XVII","A Estrela","Esperança, cura, inspiração.","Desânimo, falta de fé.","Volte a acreditar: há luz."),
 ("XVIII","A Lua","Intuição, sonhos, ilusões.","Confusão, medo.","Nem tudo é o que parece: siga a intuição."),
 ("XIX","O Sol","Alegria, sucesso, clareza.","Vaidade, atraso de boa notícia.","Brilhe sem medo."),
 ("XX","O Julgamento","Despertar, chamado, renascimento.","Autocrítica, dúvida.","Atenda ao chamado da sua alma."),
 ("XXI","O Mundo","Conclusão, realização, viagem.","Ciclo inacabado.","Celebre: um ciclo se completa."),
]
NAIPES = [
 ("Copas","Água","emoções, amor e relações"),
 ("Paus","Fogo","ação, paixão e projetos"),
 ("Espadas","Ar","pensamentos, decisões e conflitos"),
 ("Ouros","Terra","dinheiro, trabalho, corpo e casa"),
]
NUM = [
 ("Ás","início puro, uma semente nova em {t}"),
 ("Dois","escolha, parceria ou equilíbrio em {t}"),
 ("Três","crescimento e primeiros resultados em {t}"),
 ("Quatro","estabilidade, pausa ou estagnação em {t}"),
 ("Cinco","perda, conflito ou desafio em {t}"),
 ("Seis","harmonia, ajuda e recuperação em {t}"),
 ("Sete","dúvida, avaliação e persistência em {t}"),
 ("Oito","movimento, esforço e mudança em {t}"),
 ("Nove","quase lá: maturidade e conquista em {t}"),
 ("Dez","fim de ciclo e plenitude em {t}"),
]
CORTE = [
 ("Valete","mensageira: notícias e aprendizado sobre {t}"),
 ("Cavaleiro","movimento e busca intensa em {t}"),
 ("Rainha","maturidade e cuidado acolhedor em {t}"),
 ("Rei","domínio, liderança e responsabilidade em {t}"),
]
