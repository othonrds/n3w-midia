/* Mandala das Deusas · perguntas (texto próprio). Cada tema tem 6 frases, uma por deusa. */
window.DEUSAS = {
  AT:{n:"Atena",  t:"Mente, estratégia e conquista", cor:"#8fa8d6"},
  AF:{n:"Afrodite",t:"Prazer, beleza e paixão", cor:"#d98a8a"},
  PE:{n:"Perséfone",t:"Intuição e mundo interno", cor:"#a68ac4"},
  AR:{n:"Ártemis", t:"Liberdade e independência", cor:"#9fb88f"},
  DE:{n:"Deméter", t:"Cuidado e nutrição", cor:"#c99a5b"},
  HE:{n:"Hera",    t:"Compromisso e parceria", cor:"#c9a24a"}
};
window.TEMAS = [
 {t:"Estilo e aparência", a:"id", q:[
  ["AR","Prefiro roupas que me deixam livre para me mexer o dia inteiro, mesmo que não sejam as mais bonitas."],
  ["AF","Escolher a roupa e me arrumar é um momento de prazer para mim."],
  ["AT","Gosto de um visual sóbrio e bem pensado, que passe seriedade."],
  ["PE","Meu jeito de me vestir costuma ser diferente do que as pessoas ao meu redor usam."],
  ["HE","Me sinto mais segura quando estou bem-vestida e alinhada para a ocasião."],
  ["DE","Na correria de cuidar de tudo, minha aparência costuma ficar para depois."]]},
 {t:"Corpo e energia", a:"id", q:[
  ["AR","Fico de bem comigo quando faço atividade física, de preferência ao ar livre."],
  ["AF","Toque, abraço e carinho físico fazem muita falta quando não tenho."],
  ["AT","Muitas vezes vivo tão na cabeça que esqueço que tenho um corpo."],
  ["PE","Sinto no corpo, antes de entender com a cabeça, quando algo não está certo."],
  ["DE","Gerar, gestar ou cuidar de uma vida pequena mexe muito comigo."],
  ["HE","Tenho certo pudor e reserva em relação ao meu corpo."]]},
 {t:"Casa e cantinho", a:"id", q:[
  ["DE","Casa boa, para mim, é casa cheia, com comida no fogo e gente querida em volta."],
  ["HE","Gosto que a minha casa esteja impecável quando recebo visitas."],
  ["AT","Uma casa prática, organizada e funcional me deixa muito mais produtiva."],
  ["PE","Preciso de um cantinho só meu, quieto, para ler, sentir e pensar."],
  ["AR","Me imagino feliz morando perto da natureza, longe do barulho."],
  ["AF","Gosto de casa com cheiro bom, luz baixa, tecidos macios e coisas bonitas."]]},
 {t:"Comida e mesa", a:"id", q:[
  ["DE","Cozinhar para quem eu amo é uma das minhas formas de demonstrar carinho."],
  ["AF","Comer bem é um prazer que eu não abro mão, gosto de sabores e de mesa bonita."],
  ["AT","Penso na alimentação como estratégia: o que me dá mais energia e foco."],
  ["AR","Como de forma simples e rápida, sem muita cerimônia."],
  ["HE","Gosto de refeições em família, com horário certo e todo mundo à mesa."],
  ["PE","Meu apetite muda muito conforme as minhas emoções."]]},
 {t:"Quando eu era menina", a:"id", q:[
  ["AT","Era a menina que tirava boas notas e gostava de entender como as coisas funcionam."],
  ["AR","Era a menina que subia em árvore, corria e preferia brincar na rua."],
  ["PE","Era a menina sonhadora, que vivia no próprio mundo de imaginação."],
  ["DE","Era a menina que cuidava das bonecas, dos irmãos e dos bichinhos."],
  ["AF","Era a menina vaidosa, que adorava se fantasiar e chamar atenção."],
  ["HE","Era a menina responsável, que organizava o grupo e cobrava as regras."]]},
 {t:"O que eu busco num parceiro", a:"amor", q:[
  ["HE","Quero alguém sério, que assuma a relação para todo mundo ver."],
  ["AF","Preciso de química, desejo e paixão; sem isso, não engato."],
  ["AT","Admiro quem é inteligente e me desafia numa boa conversa."],
  ["AR","Preciso de alguém que respeite o meu espaço e a minha liberdade."],
  ["DE","Me encanto por quem precisa de mim e que eu posso cuidar."],
  ["PE","Busco uma conexão de alma, alguém que me entenda sem eu precisar explicar."]]},
 {t:"Amor e compromisso", a:"amor", q:[
  ["HE","Casamento e fidelidade são valores muito importantes para mim."],
  ["AF","Já me apaixonei rápido e intensamente mais de uma vez."],
  ["DE","No relacionamento, costumo me doar mais do que recebo."],
  ["AR","Me sinto sufocada quando a relação fica cheia de cobranças."],
  ["AT","Penso bastante antes de me envolver; uso mais a razão do que o coração."],
  ["PE","Tendo a me moldar ao que o outro espera de mim."]]},
 {t:"Intimidade", a:"amor", q:[
  ["AF","A sensualidade é uma parte importante de quem eu sou."],
  ["HE","Intimidade, para mim, só faz sentido com compromisso."],
  ["PE","Preciso de muita confiança e tempo para me entregar de verdade."],
  ["AR","Às vezes a intimidade fica em segundo plano diante de outras prioridades minhas."],
  ["DE","Carinho e cuidado são, para mim, a parte mais importante da intimidade."],
  ["AT","Tenho dificuldade de desligar a cabeça nos momentos de intimidade."]]},
 {t:"Filhos e cuidado", a:"id", q:[
  ["DE","Ser mãe (ou cuidar como mãe) é, ou seria, uma das coisas mais importantes da minha vida."],
  ["HE","Família, para mim, é a base de tudo."],
  ["AR","Me imagino feliz mesmo sem filhos."],
  ["AT","Quando penso em filhos, penso primeiro no planejamento e na educação."],
  ["AF","Não quero deixar de ser mulher por ser mãe: prazer, beleza e vida própria continuam."],
  ["PE","Sinto uma ligação profunda e quase intuitiva com as crianças da minha vida."]]},
 {t:"Tempo livre", a:"din", q:[
  ["AT","Aproveito o tempo livre para aprender algo novo ou adiantar projetos."],
  ["AR","Meu descanso ideal é trilha, praia, viagem ou esporte."],
  ["AF","Gosto de spa, salão, música, dança e de tudo que dá prazer."],
  ["PE","Gosto de ficar sozinha, com livros, filmes, astrologia ou espiritualidade."],
  ["DE","Mesmo no tempo livre acabo cuidando de alguém ou da casa."],
  ["HE","Prefiro programas a dois ou em família, com tudo combinado."]]},
 {t:"Festas e encontros", a:"id", q:[
  ["AF","Numa festa, gosto de dançar, conversar com todo mundo e ser notada."],
  ["HE","Ligo muito para como eu e o meu par somos vistos pelos outros."],
  ["DE","Sou a que oferece comida, cuida de quem chega e se preocupa se todos estão bem."],
  ["AT","Prefiro conversas inteligentes com poucas pessoas a uma festa cheia."],
  ["PE","Ambientes cheios me cansam e eu sinto a energia das pessoas."],
  ["AR","Só vou se eu realmente quiser; não vou por obrigação social."]]},
 {t:"Amizades", a:"id", q:[
  ["AR","Tenho amigas parceiras de aventura e gosto de fazer coisas em grupo."],
  ["PE","Tenho poucas amigas, mas são vínculos profundos."],
  ["DE","Sou a amiga que todo mundo procura quando precisa de colo."],
  ["AT","Gosto de amizades em que a gente troca ideias, planos e projetos."],
  ["AF","Minhas amizades são leves, divertidas, cheias de risada e confidência."],
  ["HE","Minhas amizades giram muito em torno da fase da vida que eu e meu par vivemos."]]},
 {t:"Trabalho e dinheiro", a:"din", q:[
  ["AT","Gosto de metas claras e de ser reconhecida pela minha competência."],
  ["AR","Prefiro trabalho com autonomia, sem chefe me dizendo como fazer."],
  ["DE","Trabalho com o que ajuda pessoas me realiza mais do que ganhar muito."],
  ["AF","Preciso de trabalho criativo, bonito ou com gente; rotina me apaga."],
  ["HE","Estabilidade e posição contam muito na minha escolha de trabalho."],
  ["PE","Tenho dificuldade de cobrar pelo que faço e de me posicionar."]]},
 {t:"Eu e o mundo", a:"din", q:[
  ["AT","Acompanho notícias e gosto de entender o que está acontecendo no mundo."],
  ["AR","Causas como natureza, animais e direitos das mulheres me movem."],
  ["PE","Me interesso por sonhos, símbolos, intuição e o que não se vê."],
  ["DE","Me preocupo com quem passa necessidade e gosto de ajudar de forma prática."],
  ["HE","Valorizo tradições, instituições e o papel de cada um na sociedade."],
  ["AF","Arte, música e beleza me fazem sentir viva."]]}
];
var HF="https://d8j0ntlcm91z4.cloudfront.net/user_38lL1t3zHzVQDjU5qT29V8iXM0u/";
window.FOTO={AT:HF+"hf_20261212_024114_e8cb29e1-1dfa-44ce-a304-9e4635a7375a.png",AF:HF+"hf_20261212_024109_3c4a9817-4088-4ce5-855b-2ff30a0562e3.png",PE:HF+"hf_20261212_024112_d62d6b81-80a8-4e9c-b704-3238f74f2d65.png",AR:HF+"hf_20261212_024111_42d65f39-af8a-46e4-ba0b-c8bed927da23.png",DE:HF+"hf_20261212_024113_a8acbd7f-4356-4efb-85bb-f5a88c39e0e2.png",HE:HF+"hf_20261212_024112_de1a1baa-fbec-4dd8-9f82-fb0ebc088b72.png"};
/* textos do diagnóstico grátis (próprios) */
window.PERFIL={
 AT:{sub:"Mente afiada, metas e conquista",dom:"Você funciona melhor quando tem um plano. Gosta de entender, resolver e ser reconhecida pela sua competência, e costuma ser a pessoa que pensa no próximo passo antes de todo mundo.",exc:["Viver na cabeça e se desligar do corpo","Controlar tudo para não se frustrar","Dificuldade de se entregar no amor"],esq:"A sua Atena está quieta. Planejar, dizer não e defender o que é seu pode estar custando caro, e muita coisa fica no improviso ou nas mãos dos outros.",apar:["Projetos que começam e não terminam","Dificuldade de se posicionar e cobrar","Decisões tomadas no impulso ou pela opinião dos outros"],faz:"Resolver tudo com a cabeça",falta:"sem planejar a própria vida",amor:"Você escolhe com a razão e demora a baixar a guarda.",din:"Você rende muito, mas pode trabalhar mais do que precisa para provar valor.",id:"Você se reconhece pelo que faz, e pode se perder quando para."},
 AF:{sub:"Prazer, beleza e paixão",dom:"Você sente a vida pelo corpo e pelos sentidos. Ama a beleza, o encontro, a paixão e tudo que faz você se sentir viva e desejada.",exc:["Se apaixonar rápido e se perder no outro","Buscar fora a validação que falta dentro","Largar o que começa quando a paixão esfria"],esq:"A sua Afrodite está apagada. Prazer, vaidade e leveza ficaram em segundo plano, e a vida pode estar parecendo só obrigação.",apar:["Cansaço e sensação de vida sem cor","Dificuldade de receber elogio e carinho","Distância do próprio corpo e do desejo"],faz:"Viver pela paixão",falta:"sem se sentir desejada",amor:"Você se entrega rápido e por inteiro, e percebe tarde o que deixou de lado.",din:"Você brilha em trabalho criativo e com gente, e a rotina te apaga.",id:"Você se encontra no prazer e na beleza, e se perde quando eles somem."},
 PE:{sub:"Intuição e mundo interno",dom:"Você sente antes de entender. Tem um mundo interno rico, capta o que não é dito e precisa de silêncio e profundidade para se reconectar.",exc:["Se moldar ao que o outro espera","Adiar escolhas esperando a hora certa","Se fechar no próprio mundo"],esq:"A sua Perséfone está pouco acessada. A intuição e a vida interior podem estar abafadas pelo ritmo do dia, deixando pouco espaço para a escuta de si.",apar:["Desconexão do que você sente de verdade","Dificuldade de confiar na intuição","Vida guiada quase só pelo que vem de fora"],faz:"Sentir tudo por dentro",falta:"sem escutar a própria intuição",amor:"Você busca conexão de alma e pode se moldar para não perder a pessoa.",din:"Você tem talento sensível, mas tende a cobrar pouco pelo que faz.",id:"Você se conhece por dentro, mas nem sempre se mostra por fora."},
 AR:{sub:"Liberdade e independência",dom:"Você precisa de espaço, movimento e autonomia. Vai atrás do que quer, defende as suas causas e não se dobra fácil.",exc:["Afastar quem chega perto demais","Fazer tudo sozinha e não pedir ajuda","Fugir quando a relação cobra entrega"],esq:"A sua Ártemis está presa. Liberdade, aventura e tempo só seu ficaram para depois, e você pode estar vivendo mais para os outros do que para si.",apar:["Sensação de estar sufocada pela rotina","Falta de tempo e espaço só seus","Desistir de planos pessoais para caber na vida dos outros"],faz:"Fazer tudo do seu jeito",falta:"sem espaço para ser livre",amor:"Você precisa de liberdade e se afasta quando sente cobrança.",din:"Você rende com autonomia e sofre com chefe e regras rígidas.",id:"Você se reconhece livre, e se perde quando precisa ceder."},
 DE:{sub:"Cuidado, constância e nutrição",dom:"Você se sente plena quando cuida. Nutre a casa, as pessoas e os projetos de coração, e é a quem todo mundo recorre quando precisa de colo.",exc:["Doação excessiva ao outro","Dificuldade de pedir ajuda","Falta de individualidade e amor-próprio"],esq:"A sua Deméter está quieta. Cuidar e ser cuidada, nutrir e se nutrir, pode estar em falta, e a vida fica sem chão e sem aconchego.",apar:["Dificuldade de cuidar de si mesma","Sensação de falta de acolhimento","Relações sem raiz e sem constância"],faz:"Cuidar de todos",falta:"menos de você",amor:"Você se doa demais e pode virar mãe do parceiro.",din:"Você se realiza ajudando, e pode cobrar menos do que vale.",id:"Você se reconhece no cuidado, e some quando ninguém precisa de você."},
 HE:{sub:"Compromisso, parceria e lealdade",dom:"Você valoriza compromisso, lealdade e o seu lugar no mundo. Gosta de relações sérias, de tudo no lugar e de ser vista como alguém de palavra.",exc:["Colocar a relação acima de si","Sofrer muito com traição e rejeição","Cobrar demais de si e do outro"],esq:"A sua Hera está pouco presente. Compromisso, parceria e o seu lugar de respeito podem estar em falta, e as relações ficam sem chão.",apar:["Dificuldade de assumir e sustentar relações","Sensação de não ter o seu lugar","Medo de depender de alguém"],faz:"Segurar tudo pela relação",falta:"sem parceria de verdade",amor:"Você quer compromisso sério e sofre quando o outro não assume.",din:"Você busca estabilidade e reconhecimento, e teme arriscar.",id:"Você se reconhece no seu papel, e se perde quando ele muda."}
};
window.AREAS={id:{n:"identidade",mapa:"Mapa da Identidade",cur:"Quem você é, por que age como age e como destravar."},amor:{n:"vida amorosa",mapa:"Mapa do Amor",cur:"Por que a história se repete no amor, e como sair dela."},din:{n:"vida financeira e carreira",mapa:"Mapa do Dinheiro e Carreira",cur:"O que trava o seu dinheiro e qual trabalho combina com você."}};
window.MAPA_DET={
 id:{pq:["A sua personalidade completa: o que cada uma das 6 deusas diz sobre você","De onde vêm os seus comportamentos e por que você reage como reage","O que está te travando hoje","As áreas da vida que pedem atenção"],cam:["Como destravar o que está te prendendo","O seu propósito e o que recarrega a sua energia","Um plano com os primeiros passos"]},
 amor:{pq:["O padrão que se repete nas suas relações","Como você ama e o que precisa receber de volta","O tipo de parceiro que conversa com a sua mandala","Sinais verdes e sinais de alerta"],cam:["O que a sua deusa esquecida pede no amor","Passos práticos para amar de olhos abertos","Como atrair e sustentar o amor que combina com você"]},
 din:{pq:["A sua personalidade com dinheiro","Seus talentos e os trabalhos que combinam com você","As travas que não te deixam prosperar","O que a sua deusa esquecida pede na carreira"],cam:["Como organizar rotina e energia a seu favor","Um plano para os próximos 30 dias","Onde investir o seu esforço primeiro"]}
};
