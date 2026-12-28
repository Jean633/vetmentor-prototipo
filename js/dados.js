// Dados e textos de EXEMPLO do protótipo VetMentor, copiados do Lovable da Lara ("Pet Pal Health", 12/12/2026).
// Quando a Lara mandar os detalhes, muda aqui. Datas em "dias a partir de hoje" (negativo = passado).

// Espécies do cadastro, na ordem e com o emoji do "Novo animal" dela. Suínos e Outros não aparecem no cadastro dela;
// ficam aqui para anúncios do "Cadê meu dono" e para a conscientização.
export const ESPECIES = [
  { id: 'caes', nome: 'Cães', um: 'Cão', emoji: '🐕', icone: 'dog' },
  { id: 'gatos', nome: 'Gatos', um: 'Gato', emoji: '🐈', icone: 'cat' },
  { id: 'coelhos', nome: 'Coelhos', um: 'Coelho', emoji: '🐇', icone: 'rabbit' },
  { id: 'roedores', nome: 'Roedores', um: 'Roedor', emoji: '🐹', icone: 'rat' },
  { id: 'aves', nome: 'Aves', um: 'Ave', emoji: '🦜', icone: 'bird' },
  { id: 'repteis', nome: 'Répteis', um: 'Réptil', emoji: '🦎', icone: 'paw-print' },
  { id: 'peixes', nome: 'Peixes', um: 'Peixe', emoji: '🐠', icone: 'fish' },
  { id: 'silvestres', nome: 'Animais Silvestres', um: 'Silvestre', emoji: '🦉', icone: 'squirrel' },
  { id: 'equinos', nome: 'Equinos', um: 'Equino', emoji: '🐎', icone: 'paw-print' },
  { id: 'bovinos', nome: 'Bovinos', um: 'Bovino', emoji: '🐄', icone: 'beef' },
  { id: 'caprinos', nome: 'Caprinos', um: 'Caprino', emoji: '🐐', icone: 'paw-print' },
  { id: 'ovinos', nome: 'Ovinos', um: 'Ovino', emoji: '🐑', icone: 'paw-print' },
  { id: 'quelonios', nome: 'Quelônios', um: 'Quelônio', emoji: '🐢', icone: 'turtle' },
  { id: 'suinos', nome: 'Suínos', um: 'Suíno', emoji: '🐖', icone: 'paw-print', foraDoCadastro: true },
  { id: 'outros', nome: 'Outros', um: 'Outro', emoji: '🐾', icone: 'paw-print', foraDoCadastro: true },
];

// "Conscientização por espécie" da tela inicial dela: 9 grupos que abrem (anfíbios saíram: Lara 16/12 13:29) a lista de animais.
// As raças de Cães são as dela; as dos outros grupos são exemplo nosso (a captura dela só abriu Cães).
export const GRUPOS = [
  { id: 'caes', nome: 'Cães', emoji: '🐕', foto: '1633722715463-d30f4f325e24', itens: ['Cães (geral)', 'Vira-lata (SRD)', 'Caramelo', 'Shih Tzu', 'Lhasa Apso', 'Maltês', 'Yorkshire', 'Poodle (toy e miniatura)', 'Lulu da Pomerânia (Spitz Alemão Anão)', 'Pinscher miniatura', 'Dachshund (salsicha)', 'Buldogue Francês', 'Pug', 'Golden Retriever', 'Labrador', 'Pastor Alemão', 'Rottweiler', 'Border Collie', 'Pit Bull'] }, // raças: tarefa 17/12 07:22 (as 5 dela + as do rascunho de raças)
  { id: 'gatos', nome: 'Gatos', emoji: '🐈', foto: '1514888286974-6c03e2ca1dba', itens: ['Gatos (geral)', 'Sem raça definida (SRD)', 'Siamês', 'Persa e Exótico', 'Maine Coon', 'Angorá Turco', 'Ragdoll', 'Sphynx', 'British Shorthair', 'Bengal', 'Scottish Fold'] },
  { id: 'roedores', nome: 'Roedores', emoji: '🐹', foto: '1425082661705-1834bfd09dca', itens: ['Hamster', 'Porquinho-da-índia', 'Chinchila', 'Gerbil', 'Coelho'] }, // Coelho: a Lara pôs no nicho de roedores (14/12)
  { id: 'aves', nome: 'Aves', emoji: '🦜', foto: '1552728089-57bdde30beb3', itens: ['Periquito', 'Calopsita', 'Ring neck', 'Papagaio', 'Cacatua', 'Canário', 'Galinha'] }, // aves da Lara (15/12) + canário-do-reino, doméstico pelo IBAMA, + galinha (Lara 15/12 16:13)
  { id: 'peixes', nome: 'Peixes', emoji: '🐠', foto: '1522069169874-c58ec4b76be5', itens: ['Betta', 'Kinguio', 'Carpa koi', 'Guppy (lebiste)', 'Platy', 'Tetra-neon', 'Acará-bandeira', 'Coridoras'] }, // Lara 16/12: espécies permitidas como pet
  { id: 'repteis', nome: 'Répteis', emoji: '🦎', foto: '1504450874802-0ba2bcd9b5ae', itens: ['Jabuti-piranga', 'Jabuti-tinga', 'Tigre-d\'água', 'Jiboia', 'Jiboia-arco-íris'] }, // Lara 16/12: só répteis permitidos como pet (nativos de criadouro autorizado, IN Ibama 7/2015); exóticos saíram 14:00; jabutis vieram de Quelônios
  { id: 'equinos', nome: 'Equinos', emoji: '🐎', foto: '1553284965-83fd3e82fa5a', itens: ['Cavalo SRD', 'Mangalarga Marchador', 'Crioulo', 'Quarto de Milha', 'Campolina', 'Mangalarga', 'Árabe', 'Paint Horse', 'Pantaneiro', 'Puro-sangue inglês', 'Pônei', 'Jumento', 'Mula'] }, // Lara 16/12: raças mais comuns e usadas (registro do MAPA 2025 e estimativa CNA/ESALQ 2026); Pantaneiro: Lara 16/12 15:09
  { id: 'ruminantes', nome: 'Ruminantes', emoji: '🐄', foto: '1570042225831-d98fa7577f1e', itens: ['Nelore (bovino)', 'Gir Leiteiro (bovino)', 'Girolando (bovino)', 'Holandês (bovino)', 'Jersey (bovino)', 'Bovino SRD (mestiço)', 'Santa Inês (ovino)', 'Dorper (ovino)', 'Morada Nova (ovino)', 'Ovino SRD (mestiço)', 'Saanen (caprino)', 'Alpina (caprino)', 'Anglo-Nubiana (caprino)', 'Boer (caprino)', 'Caprino SRD (mestiço)'] }, // Lara 16/12 (linha 15): bovinos, ovinos e caprinos por raça; rebanho do IBGE (PPM 2025)
  { id: 'suinos', nome: 'Suínos', emoji: '🐖', foto: '1516467508483-a7212febe31a', itens: ['Large White', 'Landrace', 'Duroc', 'Suíno SRD (caipira)', 'Mini pig'] }, // Lara 16/12 (linha 16): só as raças mais comuns de se ter (Embrapa: Landrace, Large White e Duroc são as mais criadas) + caipira e mini pig
];
export const FOTO_COELHO = '1591561582301-7ce6588cc286'; // a mesma do anúncio da Coelha Neve
// Cartão ao lado da lista antes de escolher (o do desenho dela, com o hamster).
export const CARTAO_ESPECIE = { foto: '1425082661705-1834bfd09dca', titulo: 'Informação para prevenir e observar', texto: 'Escolha um animal ao lado para ver sinais de alerta, cuidados e orientações específicas.', nota: 'Conteúdo educativo para todas as espécies, sem substituir a avaliação veterinária.' };

// Dicas educativas gerais, sem diagnóstico. A Lara e os veterinários parceiros revisam.
export const DICAS = {
  caes: [
    'Mau hálito costuma ser tártaro. Escovar 3 vezes por semana, com pasta de pet, evita perder dentes.',
    'Chocolate, uva, uva-passa e cebola fazem mal ao cão. Guarde fora do alcance.',
    'Vacina e antirrábica seguem o calendário que o veterinário montou para o seu cão.',
  ],
  gatos: [
    'Gato esconde dor. Se ficou 1 dia sem comer, leve ao veterinário.',
    'Água fresca longe do pote de comida ajuda o gato a beber mais.',
    'Lírio é tóxico para gato, até o pólen que cai no pelo.',
  ],
  roedores: [
    'O dente do roedor cresce a vida inteira: feno ou objetos próprios para roer todo dia.',
    'Porquinho-da-índia precisa de vitamina C na alimentação, com orientação do veterinário.',
    'Roedor que parou de comer ou de fazer cocô precisa de veterinário no mesmo dia.',
  ],
  aves: [
    'Panela antiaderente esquecida no fogo solta fumaça que pode matar a ave. Cozinhe com a ave longe da cozinha.',
    'Abacate pode ser perigoso para aves: é sugerido não oferecer.',
    'Gaiola longe de corrente de vento e de sol forte o dia todo.',
  ],
  repteis: [
    'Réptil depende do calor do ambiente: o terrário precisa de um lado quente e um lado mais fresco.',
    'Lâmpada UVB ajuda a formar os ossos; ela perde força com o tempo, mesmo acesa.',
    'Réptil de estimação precisa de origem legal, com nota de criadouro autorizado.',
  ],
  quelonios: [
    'Jabuti precisa de sol ou de lâmpada UVB para o casco e os ossos.',
    'Só alface não basta. Varie folhas escuras, legumes e algumas frutas.',
    'Jabuti precisa de origem legal: nota de criadouro autorizado.',
  ],
  equinos: [
    'Casco precisa de limpeza diária e ferrageamento ou casqueamento no prazo.',
    'Cólica em cavalo é urgência: rolar, olhar para a barriga e suar sem motivo pedem veterinário na hora.',
    'Água limpa à vontade e mudança de ração sempre aos poucos.',
  ],
  ruminantes: [
    'Mudança de alimento tem que ser aos poucos para não causar timpanismo (barriga estufada).',
    'Vacinação e vermifugação do rebanho seguem o calendário do veterinário da região.',
    'Sombra e água fresca reduzem o estresse do calor.',
  ],
  suinos: [
    'Porco não transpira: precisa de sombra e água para se refrescar no calor.',
    'Resto de comida com tempero, sal ou carne faz mal; siga a dieta indicada pelo veterinário.',
    'Mini pig cresce mais do que parece: o peso adulto pode passar de 40 kg.',
  ],
};
DICAS.coelhos = ['Feno à vontade todo dia: o dente do coelho cresce a vida inteira.', 'Coelho que passa 12 horas sem comer precisa de veterinário.', 'Nunca pegue o coelho pelas orelhas. Apoie o peito e as patas de trás.'];

// "Curiosidades da semana" dela.
export const CURIOSIDADE = {
  rotulo: 'Curiosidade desta semana',
  titulo: 'Displasia coxofemoral: o que observar?',
  texto: 'Entenda por que piso escorregadio e sobrepeso merecem atenção, especialmente em Golden Retriever, Pastor Alemão e Labrador.',
  completo: [
    'A displasia coxofemoral é uma má formação da articulação do quadril. Ela é mais comum em cães grandes e costuma aparecer enquanto o filhote cresce.',
    'Sinais para observar: dificuldade para levantar, cansaço para subir escada, rebolado ao andar e dor ao tocar no quadril.',
    'Piso escorregadio e sobrepeso forçam a articulação. Tapete onde o cão anda e peso controlado ajudam.',
    'Só o veterinário confirma, com exame e raio-X. Quanto antes, mais opções de tratamento.',
  ],
  foto: '1552053831-71594a27632d',
  especie: 'caes',
};
export const SEMANAS_ANTERIORES = [
  { emoji: '📦', titulo: 'Pão e arroz não devem substituir a refeição do animal', quando: 'Semana anterior' },
];

// Faixa "Publicidade · Novidades da semana" dela. Marcas reais como no desenho dela; textos de exemplo.
export const ANUNCIOS = [
  { id: 'a1', loja: 'Petz', categoria: 'Alimentos e cuidados', titulo: 'Novidades para cães, gatos, aves e exóticos', texto: 'Encontre alimentação, higiene e acessórios para diferentes espécies.', foto: '1552728089-57bdde30beb3' },
  { id: 'a2', loja: 'Petlove', categoria: 'Prevenção e identificação', titulo: 'Vacinação e microchipagem', texto: 'Consulte serviços, unidades participantes e condições diretamente na loja.', foto: '1552053831-71594a27632d' },
  { id: 'a3', loja: 'Cobasi', categoria: 'Bem-estar animal', titulo: 'Brinquedos, habitats e enriquecimento', texto: 'Opções para tornar a rotina de cada animal mais ativa e confortável.', foto: '1437622368342-7a3d73a34c8f' },
];

export const ANIMAIS_EXEMPLO = [
  { id: 'thor', nome: 'Thor', especie: 'caes', raca: 'Sem raça definida', nascimento: -2100, peso: '18,4 kg', foto: '1694185643879-536f8d785fa6',
    vacinas: [
      { nome: 'V10 (polivalente)', aplicada: -340, proxima: 25 },
      { nome: 'Antirrábica', aplicada: -340, proxima: 25 },
      { nome: 'Gripe canina', aplicada: -400, proxima: -35 },
    ] },
  { id: 'mia', nome: 'Mia', especie: 'gatos', raca: 'Sem raça definida', nascimento: -1200, peso: '4,1 kg', foto: '1514888286974-6c03e2ca1dba',
    vacinas: [
      { nome: 'V4 (quádrupla felina)', aplicada: -120, proxima: 245 },
      { nome: 'Antirrábica', aplicada: -120, proxima: 245 },
    ] },
  { id: 'piu', nome: 'Piu', especie: 'aves', raca: 'Calopsita', nascimento: -700, peso: '90 g', foto: '1644319037301-26243bed1485', vacinas: [] },
];

export const CUIDADOS_EXEMPLO = [
  { id: 'c1', animal: 'thor', tipo: 'Antipulgas', dia: 2 },
  { id: 'c2', animal: 'mia', tipo: 'Vermífugo', dia: 6 },
  { id: 'c3', animal: 'piu', tipo: 'Corte de unhas', dia: 11 },
  { id: 'c4', animal: 'thor', tipo: 'Vacina V10 e antirrábica', dia: 25 },
  { id: 'c5', animal: 'thor', tipo: 'Banho', dia: 0 },
];
export const TIPOS_CUIDADO = ['Vacina', 'Vermífugo', 'Antipulgas', 'Banho', 'Consulta', 'Remédio', 'Corte de unhas', 'Outro'];

// "Cadê meu dono": perdidos, encontrados e adoção. Pessoas e telefones são de exemplo.
export const POSTS_EXEMPLO = [
  { id: 'p1', tipo: 'perdido', especie: 'caes', titulo: 'Bob sumiu no Santa Mônica', texto: 'Cão branco e caramelo, coleira azul, atende por Bob. Saiu pelo portão ontem à tarde perto da Av. Segismundo Pereira.', bairro: 'Santa Mônica', dias: 1, foto: '1576684551765-b1c9b13b0733', autor: 'Regina', curtidas: 34, comentarios: 9 },
  { id: 'p2', tipo: 'encontrado', especie: 'gatos', titulo: 'Gato rajado achado no Centro', texto: 'Apareceu na garagem do prédio, manso e bem cuidado. Está comigo até achar o dono.', bairro: 'Centro', dias: 2, foto: '1574144611937-0df059b5ef3e', autor: 'Márcio', curtidas: 21, comentarios: 4 },
  { id: 'p3', tipo: 'adocao', especie: 'caes', titulo: '3 filhotes procurando lar', texto: 'Cerca de 2 meses, vermifugados, primeira vacina tomada. Porte médio quando adultos.', bairro: 'Tibery', dias: 3, foto: '1444212477490-ca407925329e', autor: 'Protetora Ana', curtidas: 58, comentarios: 17 },
  { id: 'p4', tipo: 'perdido', especie: 'caes', titulo: 'Fuga do Luna no Umuarama', texto: 'Cadela tigrada, coleira vermelha, muito dócil. Pode estar assustada com fogos.', bairro: 'Umuarama', dias: 4, foto: '1617149204341-4db5f79f1873', autor: 'Paulo', curtidas: 27, comentarios: 6 },
  { id: 'p5', tipo: 'adocao', especie: 'coelhos', titulo: 'Coelha Neve para adoção responsável', texto: 'Castrada, acostumada com criança. Vai com a gaiola e o feno da semana.', bairro: 'Saraiva', dias: 6, foto: '1591561582301-7ce6588cc286', autor: 'Juliana', curtidas: 15, comentarios: 3 },
];
// Chips do "Cadê meu dono" com os nomes dela.
export const TIPOS_POST = [
  { id: 'todos', nome: 'Todos' },
  { id: 'perdido', nome: 'Animal perdido' },
  { id: 'encontrado', nome: 'Animal encontrado' },
  { id: 'adocao', nome: 'Procurando lar' },
];
export const UFS = ['MG', 'SP', 'GO', 'RJ'];
export const CIDADES = ['Uberlândia', 'Uberaba', 'Araguari'];

// Mensagens entre perfis (exemplo nosso: a tela dela pede conta para mostrar).
export const CONVERSAS_EXEMPLO = [
  { id: 'm1', com: 'Regina', apelido: '@regina.bob', sobre: 'Bob sumiu no Santa Mônica', msgs: [
    { de: 'ele', texto: 'Oi! Vi seu comentário. Você viu o Bob perto da praça?', hora: '18:42' },
    { de: 'eu', texto: 'Vi um cão parecido ontem à noite, perto da padaria.', hora: '18:45' },
    { de: 'ele', texto: 'Obrigada! Vou passar lá agora.', hora: '18:46' }] },
  { id: 'm2', com: 'Protetora Ana', apelido: '@ana.protetora', sobre: '3 filhotes procurando lar', msgs: [
    { de: 'ele', texto: 'Os filhotes já tomaram a primeira vacina. Quer marcar uma visita?', hora: 'Ontem' }] },
];

// Notificações: "Novidades do VetMentor" e "Para você" (exemplo nosso).
export const NOVIDADES = [{ texto: 'Nova curiosidade da semana: displasia coxofemoral.', quando: 'Hoje', rota: '#curiosidade' }];
export const PARA_VOCE = [
  { texto: 'Regina respondeu no anúncio do Bob.', quando: '18:46', rota: '#mensagens/m1' },
  { texto: 'Vacina do Thor vence em 25 dias.', quando: 'Hoje', rota: '#animal/thor' },
];

// Perfil do tutor de exemplo: itens públicos aparecem pelo apelido; os privados só com pedido de acesso.
export const TUTOR = { nome: 'Maria Aparecida', apelido: '@maria.thor', cidade: 'Uberlândia - MG', publicos: ['Nome dos animais', 'Espécie e foto', 'Cidade'], privados: ['Carteira de vacina', 'Telefone', 'Endereço'] };

// Chat IA: respostas de EXEMPLO, educativas, sem usar a IA dela. No app de verdade, revisadas por veterinário responsável (CFMV).
export const PALAVRAS_EMERGENCIA = ['envenen', 'veneno', 'convuls', 'sangr', 'atropel', 'nao respira', 'não respira', 'desmai', 'engasg', 'respir', 'falta de ar', 'sem ar', 'gengiva roxa', 'lingua roxa', 'língua roxa', 'choque', 'queimad', 'mordida de cobra', 'picada'];
export const RESPOSTAS = [
  { chaves: ['vacin'], texto: 'No filhote de cão, a primeira dose da vacina polivalente costuma ser entre 6 e 8 semanas, com reforços a cada 3 ou 4 semanas, e a antirrábica a partir de 12 semanas. Depois, reforço uma vez por ano. Quem fecha o calendário do seu animal é o veterinário, pelo histórico dele.' },
  { chaves: ['vomit', 'vômit', 'vomitando'], texto: 'Um vômito só, com o animal comendo e brincando, dá para observar por algumas horas, com água fresca. Leve ao veterinário hoje se vomitar mais de 2 vezes, tiver sangue, ficar parado e sem ânimo, com a barriga inchada, ou se for filhote ou idoso.' },
  { chaves: ['primeiros socorros', 'kit'], texto: 'Um kit simples: gaze, atadura, esparadrapo, soro fisiológico, luvas, tesoura sem ponta, termômetro e o telefone do veterinário e de uma clínica 24 horas anotados. Remédio de gente, só com orientação do veterinário: vários são tóxicos para animais.' },
  { chaves: ['tártaro', 'tartaro', 'dente', 'hálito', 'halito'], texto: 'Mau hálito costuma ser tártaro. Escovar 3 vezes por semana, com escova e pasta próprias para pet, evita que ele volte. O tártaro que já endureceu só sai na limpeza feita pelo veterinário.' },
  { chaves: ['pulga', 'carrapato'], texto: 'Antipulgas e carrapaticida têm dose pelo peso e pela espécie. Produto de cão pode intoxicar gato. Anote na Agenda a data da próxima dose para não esquecer.' },
  { chaves: ['comer', 'apetite'], texto: 'Animal que para de comer merece atenção: gato com 1 dia sem comer e coelho com 12 horas sem comer devem ir ao veterinário. Cão adulto saudável pode pular uma refeição, mas observe água, ânimo e fezes.' },
];
// As 3 sugestões do Chat IA dela.
export const SUGESTOES = ['Quando começar a vacinação?', 'Meu animal está vomitando, o que observar?', 'Como montar um kit de primeiros socorros?'];
export const VET_EMERGENCIA = { nome: 'Pronto-socorro veterinário 24 h (exemplo)', telefone: '(34) 3200-0000' };
