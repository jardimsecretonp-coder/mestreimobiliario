export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: 'Iniciantes' | 'Espécies' | 'Caixas & Equipamentos' | 'Manejo & Alimentação' | 'Pragas & Saúde' | 'Mel & Renda';
  image: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  date: string;
  readingTime: string;
  tags: string[];
  featured?: boolean;
  content: string;
}

export const blogArticles: BlogArticle[] = [
  {
    id: 'art-1',
    slug: 'como-criar-abelha-jatai-em-casa-guia-iniciante',
    title: 'Como Criar Abelha Jataí em Casa: Guia Completo para Iniciantes',
    excerpt: 'Descubra como começar na meliponicultura com a espécie mais dócil e resistente do Brasil, mesmo em apartamentos ou quintais pequenos.',
    category: 'Iniciantes',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '28 Set 2026',
    readingTime: '7 min de leitura',
    tags: ['jataí', 'iniciantes', 'caixa inpa', 'meliponário urbano'],
    featured: true,
    content: `
A abelha Jataí (*Tetragonisca angustula*) é a grande porta de entrada para quem sonha em criar abelhas sem ferrão no Brasil. Extremamente dócil, higiênica e adaptável, ela não representa perigo algum para crianças ou animais de estimação.

Neste guia prático, você vai aprender os passos exatos para instalar sua primeira colônia com sucesso e colher um mel de altíssimo valor medicinal.

---

### Por que escolher a Jataí para começar?

1. **Segurança total:** Não ferroa. Suas sentinelas apenas vigiam a entrada e, no máximo, podem se enroscar levemente no cabelo se você abrir a caixa bruscamente.
2. **Alta resistência:** Suporta variações de clima do Sul ao Norte do país.
3. **Mel nobre:** O mel de Jataí é valorizado por suas propriedades antibacterianas, alcançando valores superiores a R$ 150 por litro.
4. **Espaço reduzido:** Uma caixa modelo INPA ocupa menos de 20x20 cm na parede ou suporte.

---

### Onde posicionar a caixa de Jataí?

* **Luz Solar:** A caixa deve receber sol da manhã (das 7h às 10h) e ficar protegida do sol forte da tarde. O aquecimento matinal desperta as campeiras mais cedo para o trabalho.
* **Proteção contra chuva e vento:** Nunca deixe a caixa exposta à chuva direta. Instale sob beiral de telhado ou instale uma telha de proteção superior.
* **Altura:** Recomenda-se fixar entre 1,20m e 1,80m do chão para facilitar a observação e dificultar o acesso de sapos e formigas.

---

### Alimentação nos primeiros dias

Após receber o enxame na caixa nova, evite abrir a colmeia por 7 dias. Se for época de frio ou seca intensa, ofereça 10 a 20 ml de xarope energético (proporção 1:1 de água mineral morna com açúcar cristal orgânico) em um alimentador interno ou externo.

> **Dica de Ouro:** Nunca use mel de Apis mellifera (abelha com ferrão) sem esterilização para alimentar suas nativas, pois isso pode transmitir doenças graves às crias.

---

### Quer se aprofundar na prática?
No **Curso Mestre Abelheiro**, temos módulos em vídeo em alta definição mostrando desde a montagem da caixa até a divisão segura de enxames.
    `
  },
  {
    id: 'art-2',
    slug: 'tabela-medidas-caixa-inpa-especies-abelhas-sem-ferrao',
    title: 'Tabela Oficial de Medidas da Caixa INPA para Cada Espécie de Abelha',
    excerpt: 'Consulte as dimensões internas exatas de ninho, sobre-ninho e melgueiras para Jataí, Mandaçaia, Uruçu, Mirim e Marmelada.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '25 Set 2026',
    readingTime: '8 min de leitura',
    tags: ['caixa inpa', 'medidas', 'marcenaria', 'espessura de madeira'],
    content: `
A caixa racional desenvolvida pelo Instituto Nacional de Pesquisas da Amazônia (INPA) é o padrão ouro na meliponicultura moderna. O sistema modular de gavetas permite divisões de enxames rápidas e colheitas higiênicas sem destruir o ninho.

No entanto, cada espécie exige medidas internas rigorosamente calculadas para seu conforto térmico e desenvolvimento da postura.

---

### Tabela de Dimensões Internas (Padrão INPA)

| Espécie | Medida Interna (L x C) | Altura do Ninho | Altura Sobre-Ninho | Altura Melgueira | Espessura Mínima da Madeira |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Jataí** (*T. angustula*) | 12 x 12 cm | 7 cm | 7 cm | 5 cm | 2,0 a 2,5 cm |
| **Mandaçaia** (*M. quadrifasciata*) | 18 x 18 cm ou 20 x 20 cm | 7 cm | 7 cm | 5 cm | 3,0 a 4,0 cm |
| **Uruçu Amarela** (*M. flavolineata*) | 20 x 20 cm | 8 cm | 8 cm | 6 cm | 3,0 cm |
| **Mirim Droryana** (*Plebeia droryana*) | 10 x 10 cm | 6 cm | 6 cm | 4 cm | 2,0 cm |
| **Uruçu Nordestina** (*M. scutellaris*) | 20 x 20 cm | 8 cm | 8 cm | 6 cm | 3,5 a 4,0 cm |

---

### A importância da espessura da madeira

O maior erro do marceneiro iniciante é usar madeira fina (como compensado de 10mm ou tábuas de 1,5cm). 
As abelhas nativas são insetos de sangue frio que dependem da inércia térmica da madeira para manter a temperatura do ninho entre 32°C e 35°C.

* Para espécies do gênero *Melipona* (Mandaçaia, Uruçus), **use sempre madeira com no mínimo 3,0 cm de espessura real**.
* As melhores madeiras: Cedro-rosa, Garapeira, Pinus tratado termicamente (sem químicos), Freijó e Angelim. Nunca use compensados químicos com cola de formol ou madeiras tratadas com autoclave (CCA).
    `
  },
  {
    id: 'art-3',
    slug: 'como-dividir-enxame-mandacaia-passo-a-passo',
    title: 'Como Dividir Enxame de Mandaçaia Passo a Passo sem Erro',
    excerpt: 'Aprenda o método 2 para 1 e o método por módulos da caixa INPA para multiplicar suas colônias de Melipona quadrifasciata com segurança.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '22 Set 2026',
    readingTime: '9 min de leitura',
    tags: ['mandaçaia', 'divisão', 'multiplicação', 'discos de cria'],
    featured: true,
    content: `
Multiplicar suas colônias de Mandaçaia (*Melipona quadrifasciata*) é o momento mais gratificante para um meliponicultor. Um enxame que custa em média R$ 600 a R$ 900 pode ser duplicado anualmente, gerando renda e preservando a biodiversidade.

---

### Requisitos fundamentais antes da divisão

1. **Época do ano:** Primavera ou início do verão (dias quentes, sem vento e com floradas abundantes de pólen e néctar).
2. **Enxame-Mãe Forte:** A colônia deve ter discos maduros (claros/amarelados), grande estoque de potes de pólen e mel lacrados, e população expressiva de campeiras.
3. **Discos Maduros:** Nunca faça a divisão se só houver discos escuros (crias novas ainda em fase de ovo/larva). É preciso ver as pupas já formadas com olhos escuros através dos alvéolos claros.

---

### O Método por Módulos (INPA)

* **Passo 1:** Prepare a caixa-filha limpa, vedada com fita crepe nas frestas e com um pedaço generoso de cera mista alveolada no fundo do ninho.
* **Passo 2:** Abra a colônia-mãe. Retire com cuidado o sobre-ninho (onde costumam estar os discos maduros superiores) com auxílio de uma espátula afiada, descolando sem esmagar potes de mel.
* **Passo 3:** Transfira os discos maduros para a caixa-filha, sustentando-os com pequenos roletes de cera (pelotões) para não asfixiar as crias no fundo.
* **Passo 4:** Feche ambas as caixas e vede todas as frestas com fita para impedir a entrada de forídeos.
* **Passo 5 - Troca de Posição:** Deixe a caixa-filha no lugar onde ficava a mãe para que ela receba as abelhas campeiras adultas que voltam do campo com alimento. A caixa-mãe é levada para uma nova posição (a pelo menos 2 a 3 metros de distância).

---

### Alimentação e Cuidados Críticos
Alimente a caixa-filha no 3º dia com xarope em pequenas doses diárias. Nunca deixe alimento derramar dentro da caixa para não atrair o temido forídeo.
    `
  },
  {
    id: 'art-4',
    slug: 'como-eliminar-forideos-meliponario-armadilhas-vinagre',
    title: 'Como Eliminar e Prevenir Forídeos no Meliponário com Armadilhas Naturais',
    excerpt: 'O guia definitivo para combater a pior praga das abelhas sem ferrão usando armadilhas de vinagre de maçã e isolamento com fita.',
    category: 'Pragas & Saúde',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '19 Set 2026',
    readingTime: '6 min de leitura',
    tags: ['forídeos', 'pragas', 'armadilha vinagre', 'saúde das abelhas'],
    content: `
O forídeo (*Pseudohypocera kerteszi*) é um pequeno mosquitinho cinzento de voo rápido e movimentos em zigue-zague que pode destruir uma colônia forte em menos de 10 dias. Ele deposita centenas de ovos sobre os potes de pólen fermentado, e as larvas devoram o alimento e as crias das abelhas.

Aprenda a blindar seu meliponário contra esse inimigo mortal.

---

### Como fazer a Armadilha de Vinagre Perfeita

A armadilha com vinagre de maçã é o método biológico mais eficiente para capturar forídeos adultos antes da postura:

1. Pegue um pequeno frasco de plástico (tipo tubete ou pote de remédio higienizado).
2. Faça furos de 1,5 mm na tampa ou nas laterais superiores com uma agulha quente (o furo deve ser suficiente para o mosquito entrar, mas estreito o bastante para as abelhas não entrarem).
3. Coloque 5 a 10 ml de **vinagre de maçã puro** misturado com uma gotinha microscópica de detergente neutro (isso quebra a tensão superficial do líquido e faz o mosquito afundar).
4. Posicione a armadilha dentro da caixa atacada (em um canto vazio) e espalhe outras armadilhas pelo meliponário.

---

### Regras de Prevenção Absoluta

* **Fita crepe em todas as frestas:** Nunca deixe folga entre as gavetas da caixa INPA. Vede as junções com fita crepe larga.
* **Nunca rompa potes de pólen durante o manejo:** O cheiro de pólen aberto atrai forídeos a quilômetros de distância.
* **Mantenha alimentadores limpos:** Resíduos de xarope fermentado são verdadeiros ímãs para os forídeos.
    `
  },
  {
    id: 'art-5',
    slug: 'como-fazer-iscas-pet-para-abelha-sem-ferrao',
    title: 'Como Fazer Iscas em Garrafa PET para Capturar Abelha Sem Ferrão',
    excerpt: 'Receita do atrativo forte com própolis de Jataí e passo a passo de montagem com papelão e lona preta para capturas na primavera.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '16 Set 2026',
    readingTime: '8 min de leitura',
    tags: ['isca pet', 'captura', 'atrativo', 'jataí', 'primavera'],
    content: `
A captura com garrafas PET é o método mais ecológico, ético e legalizado para começar na meliponicultura sem retirar enxames da natureza nem desmatar árvores. Na primavera, enxames fortes soltam novas princesas que buscam ocos para fundar novas colônias.

---

### A Receita do Atrativo Potente

O segredo de uma isca bem sucedida está na qualidade do atrativo alcoólico:

* 100g de geoprópolis ou própolis pura de Jataí e Mandaçaia
* 250ml de álcool de cereais ou álcool 70% a 92%
* 1 pedaço de cera mista pura de abelhas nativas

Coloque tudo em uma garrafa de vidro escura e deixe curando por 30 dias em local escuro, agitando diariamente. O líquido ficará marrom escuro e com aroma resinoso inconfundível.

---

### Montagem da Isca Passo a Passo

1. **A Garrafa:** Garrafas de 2 litros são ideais para Jataí e Mirim. Para Mandaçaia e Uruçu, use bombonas de 5 a 10 litros.
2. **Aplicação do Atrativo:** Despeje o atrativo dentro da garrafa, role até cobrir todas as paredes internas e devolva o excesso para o vidro. Deixe secar na sombra por 24 horas.
3. **Isolamento Térmico com Papelão:** Enrole a garrafa com 3 voltas de papelão ondulado ou folhas de jornal. Abelhas rejeitam cavidades frias ou que esquentam demais.
4. **Proteção com Saco Preto:** Cubra o papelão com saco plástico preto resistente (tipo saco de lixo grosso) para garantir escuridão absoluta e impermeabilização contra chuva.
5. **Bico de Entrada:** Coloque um cotovelo de mangueira preta de 1/2 polegada no bico para simular a entrada natural de uma árvore.
    `
  },
  {
    id: 'art-6',
    slug: 'legislacao-ibama-criacao-abelhas-sem-ferrao-resolucao-conama-496',
    title: 'Legislação do IBAMA para Abelhas Sem Ferrão: Resolução CONAMA 496/2020',
    excerpt: 'Tudo o que você precisa saber sobre a legalidade de ter caixas de abelha em casa, no apartamento e o que diz a lei ambiental brasileira.',
    category: 'Iniciantes',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '14 Set 2026',
    readingTime: '6 min de leitura',
    tags: ['ibama', 'lei', 'conama 496', 'legalidade', 'meliponicultura'],
    content: `
Uma das maiores dúvidas de quem deseja iniciar na meliponicultura é: **"Posso ter caixas de abelha no meu quintal sem tomar multa do IBAMA?"**

A resposta direta é: **SIM, a criação de abelhas nativas sem ferrão é legalizada no Brasil**, regulamentada pela **Resolução CONAMA nº 496/2020**.

---

### O que diz a Resolução CONAMA 496/2020?

A norma estabelece regras claras e favoráveis aos criadores:
* **Criador Amador / Hobby:** Aquele que cria até 49 colônias para lazer, polinização de jardim ou consumo próprio da família.
* **Origem Legal:** As abelhas devem ser adquiridas de meliponicultores cadastrados ou capturadas através de **iscas artificiais** (como garrafas PET). 
* **O que é Crime Ambiental:** Derrubar árvores para retirar colmeias da mata ou destruir ninhos naturais continua sendo severamente punido pela Lei de Crimes Ambientais (Lei 9.605/98).

---

### Posso criar abelhas em condomínio ou apartamento?
Sim! Como as abelhas nativas (meliponíneos) não possuem ferrão funcional e são inofensivas ao ser humano, elas não se enquadram nas proibições sanitárias de animais perigosos ou venenosos. Uma caixa de Jataí na sacada não perturba os vizinhos e ainda poliniza todas as flores do prédio.
    `
  },
  {
    id: 'art-7',
    slug: 'receita-xarope-energetico-alimentar-abelhas-sem-ferrao',
    title: 'Receita do Xarope Energético Perfeito para Abelhas Sem Ferrão (1:1 e 2:1)',
    excerpt: 'Como preparar o xarope invertido sem fermentar, a proporção exata para cada estação e como administrar sem atrair formigas.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '11 Set 2026',
    readingTime: '5 min de leitura',
    tags: ['xarope', 'alimentação artificial', 'inverno', 'nutrição'],
    content: `
Em períodos de estiagem severa, geada ou após divisões recentes, as abelhas dependem da intervenção do meliponicultor para manter a colônia viva e aquecida.

O xarope de açúcar é a fonte de energia carboidratada ideal para repor o néctar das flores.

---

### A Receita Básica (Proporção 1:1)

* 500 ml de água filtrada ou mineral
* 500 g de açúcar cristal ou demerara
* 5 gotas de suco de limão ou vinagre de maçã (acidificante para inverter a sacarose)

**Modo de Preparo:**
1. Aqueça a água até quase ferver e desligue o fogo.
2. Adicione o açúcar e mexa vigorosamente até dissolver todos os cristais.
3. Adicione as gotas de limão.
4. Deixe esfriar completamente antes de servir. Nunca sirva quente às abelhas!

---

### Cuidados Indispensáveis

* Sirva apenas ao entardecer (após as 17h30) para evitar saques de abelhas vizinhas ou invasão de formigas.
* Coloque um palito de dente ou palha limpa dentro do potinho para servir de boia e evitar que as abelhas se afoguem.
    `
  },
  {
    id: 'art-8',
    slug: 'mel-de-jatai-propriedades-medicinais-beneficios-saude',
    title: 'Mel de Jataí: Propriedades Medicinais, Benefícios e Valor de Mercado',
    excerpt: 'Conheça o mel mais valioso do Brasil: ação antibiótica natural, uso oftalmológico popular e por que ele custa até 10x mais que o mel comum.',
    category: 'Mel & Renda',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '08 Set 2026',
    readingTime: '7 min de leitura',
    tags: ['mel de jataí', 'saúde', 'antibiótico natural', 'preço do mel'],
    content: `
Enquanto o mel da abelha comum com ferrão (*Apis*) é espesso e muito doce, o mel da abelha Jataí (*Tetragonisca angustula*) é fluido, levemente ácido, refrescante e possui uma das atividades biológicas mais estudadas pela ciência moderna.

---

### Composição Única e Propriedades Científicas

1. **Ação Antibacteriana Potente:** Rico em inibinas e peróxido de hidrogênio gerado enzimaticamente pelas abelhas, combate bactérias resistentes.
2. **Menor Índice Glicêmico:** Possui maior proporção de frutose e água do que glicose pura, sendo de digestão mais leve.
3. **Uso Tradicional:** Utilizado na medicina popular para alívio de irritações nos olhos (catarata inicial e conjuntivite), inflamações na garganta e cicatrização de queimaduras.

---

### Quanto Vale o Mel de Jataí?
Uma caixa de Jataí produz entre 500ml e 1,5 litro de mel por ano. Devido à sua raridade e pureza artesanal, o litro do mel puro atinge entre **R$ 150 e R$ 250** no mercado brasileiro, tornando-se uma excelente fonte de renda extra.
    `
  },
  {
    id: 'art-9',
    slug: 'melhores-plantas-atrair-abelhas-sem-ferrao-jardim',
    title: 'As 10 Melhores Plantas e Flores para Atrair Abelhas Sem Ferrão ao Jardim',
    excerpt: 'Descubra quais espécies botânicas fornecem néctar e pólen o ano todo para turbinar a produção das suas colônias nativas.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '05 Set 2026',
    readingTime: '6 min de leitura',
    tags: ['pasto melífero', 'flores', 'jardim para abelhas', 'plantas'],
    content: `
O pasto melífero ao redor das suas caixas é o coração do sucesso de qualquer criatório. Quanto mais flores nativas e diversificadas você tiver por perto, mais fortes e produtivas serão suas colmeias.

---

### As 10 Campeãs de Forrageamento para Nativas:

1. **Amor-Agarradinho (*Antigonon leptopus*):** Trepadeira perene com floração espetacular em cachos rosas que atrai Jataí e Mandaçaia sem parar.
2. **Manjericão e Manjerona:** Se deixar florir, as abelhas visitam diariamente em busca de néctar aromático.
3. **Assa-Peixe (*Vernonia polysphaera*):** Uma das maiores fontes de néctar silvestre do Brasil, excelente para o final do verão.
4. **Cosmos (*Cosmos bipinnatus*):** Flor anual de crescimento rápido que fornece grande quantidade de pólen amarelo para as crias.
5. **Ora-pro-nóbis (*Pereskia aculeata*):** Arbusto rústico comestível com flores perfumadas brancas que enlouquecem as abelhas nativas.
6. **Mentrasto (*Ageratum conyzoides*)**
7. **Guaçatonga (*Casearia sylvestris*)**
8. **Malvavisco (*Malvaviscus arboreus*)**
9. **Caliandra (*Calliandra tweedii*)**
10. **Pitangueira e Jabuticabeira:** Árvores frutíferas que garantem resina de altíssima qualidade para a confecção do própolis e da cera.
    `
  },
  {
    id: 'art-10',
    slug: 'como-proteger-as-abelhas-no-inverno-e-geada',
    title: 'Como Proteger Abelhas Sem Ferrão no Inverno e Dias de Frio Extremo',
    excerpt: 'Dicas práticas de isolamento térmico, cobertores, alimentação seca e redução de alvado para evitar mortes em massa.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '02 Set 2026',
    readingTime: '6 min de leitura',
    tags: ['inverno', 'frio', 'isolamento térmico', 'geada', 'mandaçaia'],
    content: `
Nas regiões Sul e Sudeste, o inverno é o teste definitivo para as abelhas nativas. Por serem animais ectotérmicos, se a temperatura interna da caixa cair abaixo de 15°C, as operárias ficam letárgicas e as crias morrem congeladas.

---

### Procedimentos para Blindar as Caixas no Frio:

* **Redutor de Alvado:** Instale pequenos redutores na entrada da caixa para diminuir a corrente de vento frio para dentro do ninho.
* **Isolamento Superior com Papelão ou Manta Térmica:** O calor sobe. Colocar uma folha de papelão ondulado ou manta térmica de telhado entre a tampa e o sobre-ninho retém até 4°C a mais dentro da colônia.
* **Alimentação Estratégica:** No inverno rigoroso, prefira alimentar com pasta de açúcar impalpável ou bombom de pólen lacrado em cera pura, pois xarope líquido aumenta a umidade interna e pode provocar mofo.
    `
  },
  // Adding comprehensive catalog spanning species, products, and advanced management
  {
    id: 'art-11',
    slug: 'urucu-amarela-como-criar-caracteristicas-e-manejo',
    title: 'Uruçu Amarela (Melipona flavolineata): Tudo Sobre a Nobreza do Norte',
    excerpt: 'Conheça o comportamento, tipo de caixa e manejo da abelha que é sinônimo de docilidade e farta produção de mel.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '30 Ago 2026',
    readingTime: '7 min de leitura',
    tags: ['uruçu amarela', 'espécies', 'melipona', 'meliponário'],
    content: `A Uruçu Amarela (*Melipona flavolineata*) impressiona pela beleza dourada de suas listras e pelo comportamento calmo. Requer caixas de 20x20 cm com boa ventilação e madeira de no mínimo 3cm.`
  },
  {
    id: 'art-12',
    slug: 'abelha-mirim-droryana-miniatura-de-ouro-da-meliponicultura',
    title: 'Abelha Mirim Droryana: A Miniatura Perfeita para Varandas e Jardins',
    excerpt: 'Pequena, discreta e incrivelmente trabalhadora. Veja por que a Mirim Droryana é a favorita para quem mora na cidade.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '28 Ago 2026',
    readingTime: '5 min de leitura',
    tags: ['mirim droryana', 'plebeia', 'abelhas urbanas'],
    content: `As abelhas do gênero *Plebeia* são campeãs em fechar a entrada da colônia com própolis pegajoso ao anoitecer para evitar predadores. Sua caixa mede apenas 10x10 cm de espaço interno.`
  },
  {
    id: 'art-13',
    slug: 'como-fazer-bombom-de-polen-para-abelha-sem-ferrao',
    title: 'Como Fazer Bombom de Pólen Artificial para Fortalecer o Ninho',
    excerpt: 'Receita balanceada de proteína vegetal para nutrir a rainha e acelerar o nascimento de novas campeiras na primavera.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '26 Ago 2026',
    readingTime: '6 min de leitura',
    tags: ['bombom de pólen', 'proteína', 'cera mista', 'postura'],
    content: `O pólen é o pão da colmeia. Para evitar forídeos, o pólen deve ser envolvido em uma cápsula de cera mista derretida. As abelhas perfuram a cápsula e aproveitam 100% da proteína sem expor o alimento ao ar livre.`
  },
  {
    id: 'art-14',
    slug: 'como-identificar-ataque-abelha-limao-como-defender',
    title: 'Ataque de Abelha Limão (Lestrimelitta limao): Como Salvar o Enxame',
    excerpt: 'Descubra os sinais sonoros e olfativos do ataque pirata e as técnicas de emergência para fechar e evacuar suas colmeias.',
    category: 'Pragas & Saúde',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '24 Ago 2026',
    readingTime: '7 min de leitura',
    tags: ['abelha limão', 'saque', 'lestrimelitta', 'defesa'],
    content: `A abelha-limão não visita flores; ela sobrevive saqueando os ninhos de outras abelhas nativas. O cheiro característico de limão (citral) desorienta as operárias defensoras. Ação rápida com tela metálica salva a colônia.`
  },
  {
    id: 'art-15',
    slug: 'como-fazer-cera-mista-alveolada-para-abelhas-nativas',
    title: 'Como Fazer Cera Mista com Cera de Apis e Cera de Nativas',
    excerpt: 'A proporção ideal para economizar energia do enxame na construção de novos invólucros e alvéolos de postura.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '21 Ago 2026',
    readingTime: '5 min de leitura',
    tags: ['cera mista', 'apicultura', 'cera pura', 'acelerar postura'],
    content: `Uma abelha consome até 8 gramas de mel para produzir 1 grama de cera própria. Ao fornecer lâminas de cera mista laminada, você poupa dias inteiros de esforço da colônia recém-dividida.`
  },
  {
    id: 'art-16',
    slug: 'abelha-manduri-caracteristicas-e-producao-de-mel',
    title: 'Abelha Manduri (Melipona marginata): Robustez e Mel Concentrado',
    excerpt: 'Pequena gigante das matas de altitude. Veja como criar e manejar a famosa Manduri de forma lucrativa.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '19 Ago 2026',
    readingTime: '6 min de leitura',
    tags: ['manduri', 'melipona marginata', 'abelha nativa'],
    content: `A menor das abelhas do gênero Melipona, a Manduri produz um mel muito denso e aromático. Possui comportamento ativo e agressivo contra invasores, defendendo o ninho com bravura.`
  },
  {
    id: 'art-17',
    slug: 'como-colher-mel-de-abelha-sem-ferrao-com-sugarador',
    title: 'Como Colher Mel com Sugador Elétrico ou Manual sem Fermentar',
    excerpt: 'Técnica de extração higiênica pote por pote, filtragem fina e métodos de conservação na geladeira.',
    category: 'Mel & Renda',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '16 Ago 2026',
    readingTime: '8 min de leitura',
    tags: ['colheita de mel', 'sugador', 'higiene', 'pasteurização'],
    content: `Nunca esprema os potes de mel com as mãos! O método correto utiliza um sugador a vácuo com mangueira de silicone de grau alimentício. Isso mantém a colônia intacta e o mel livre de contaminações.`
  },
  {
    id: 'art-18',
    slug: 'propolis-e-geopolis-o-que-e-e-como-fazer-tintura',
    title: 'Própolis e Geoprópolis: O Que É e Como Fazer a Tintura Alcoólica',
    excerpt: 'O poderoso remédio natural feito com a resina das árvores e argila das abelhas nativas. Passo a passo da extração.',
    category: 'Mel & Renda',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '13 Ago 2026',
    readingTime: '7 min de leitura',
    tags: ['geoprópolis', 'própolis verde', 'tintura', 'saúde'],
    content: `O geoprópolis combina resina de plantas nobres com terra rica em minerais. Sua tintura é rica em compostos fenólicos com ação antifúngica, antiviral e fortalecedora do sistema imunológico.`
  },
  {
    id: 'art-19',
    slug: 'diferenca-entre-mandacaia-mqa-e-mqq',
    title: 'Diferença Entre Mandaçaia MQA e MQQ: Qual Escolher para Criar?',
    excerpt: 'Entenda a divisão geográfica entre Melipona quadrifasciata anthidioides e Melipona quadrifasciata quadrifasciata.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '10 Ago 2026',
    readingTime: '6 min de leitura',
    tags: ['mqa', 'mqq', 'mandaçaia', 'genética'],
    content: `A MQQ possui 4 listras amarelas completas e contínuas no abdômen, típica do Sul. A MQA possui listras interrompidas no meio, mais comum em Minas Gerais e no Rio de Janeiro.`
  },
  {
    id: 'art-20',
    slug: 'abelha-lambe-olhos-leurotrigona-muelleri-curiosidades',
    title: 'Abelha Lambe-Olhos: A Menor Abelha do Mundo e Seus Segredos',
    excerpt: 'Com apenas 1,5 a 2 mm de tamanho, a Leurotrigona muelleri constrói ninhos microscópicos e não causa nenhum incômodo.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '07 Ago 2026',
    readingTime: '5 min de leitura',
    tags: ['lambe olhos', 'menor abelha', 'curiosidades'],
    content: `Conhecida popularmente pelo hábito inofensivo de lamber as lágrimas em busca de sais minerais, essa minúscula espécie cabe em caixinhas de madeira de 7x7 cm.`
  },
  {
    id: 'art-21',
    slug: 'formigas-no-meliponario-como-proteger-as-caixas',
    title: 'Como Acabar com Formigas no Meliponário Usando Graxa e Barreiras',
    excerpt: 'Métodos físicos limpos sem uso de veneno para proteger ninhos e alimentadores contra formigas doceiras e cortadeiras.',
    category: 'Pragas & Saúde',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '04 Ago 2026',
    readingTime: '5 min de leitura',
    tags: ['formigas', 'graxa', 'barreira física', 'proteção'],
    content: `Passe uma faixa de graxa automotiva ou vaselina sólida ao redor dos suportes metálicos que sustentam as caixas. Nenhuma formiga consegue ultrapassar a barreira oleosa.`
  },
  {
    id: 'art-22',
    slug: 'como-escolher-a-madeira-certa-para-caixa-de-abelha',
    title: 'Qual a Melhor Madeira para Fazer Caixas de Abelha Sem Ferrão?',
    excerpt: 'Cedro, Pinus, Garapeira ou Freijó? Veja a análise de durabilidade, isolamento térmico e custo-benefício.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '01 Ago 2026',
    readingTime: '7 min de leitura',
    tags: ['madeira', 'marcenaria', 'cedro rosa', 'pinus'],
    content: `O cedro-rosa é a madeira perfeita: leve, excelente isolante térmico, não deforma com a umidade interna e possui odor natural aceito com facilidade por todas as espécies nativas.`
  },
  {
    id: 'art-23',
    slug: 'como-iniciar-um-meliponario-urbano-em-casa-ou-sacada',
    title: 'Meliponário Urbano: Como Criar Abelhas em Muros e Sacadas de Prédio',
    excerpt: 'Organização de suportes suspensos, prateleiras e convivência harmônica com vizinhos e condomínio.',
    category: 'Iniciantes',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '29 Jul 2026',
    readingTime: '6 min de leitura',
    tags: ['meliponário urbano', 'sacada', 'apartamento', 'cidade'],
    content: `Mesmo no 15º andar de um edifício no centro de São Paulo ou Curitiba, abelhas Jataí encontram néctar em praças e jardins das redondezas e prosperam com saúde.`
  },
  {
    id: 'art-24',
    slug: 'abelha-tubuna-scaptotrigona-bipunctata-valente-e-produtiva',
    title: 'Abelha Tubuna: A Guerreira Produtora de Mel e Resina do Brasil',
    excerpt: 'Comportamento defensivo vigoroso, grande porte de colônia e alta capacidade de forrageamento.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '26 Jul 2026',
    readingTime: '6 min de leitura',
    tags: ['tubuna', 'scaptotrigona', 'mel de tubuna'],
    content: `As espécies do gênero Scaptotrigona são conhecidas por defender seu ninho mordiscando levemente quem chega perto. Produzem própolis negro e mel medicinal de sabor forte.`
  },
  {
    id: 'art-25',
    slug: 'quanto-custa-comecar-na-meliponicultura-orcamento-real',
    title: 'Quanto Custa Começar na Meliponicultura? Orçamento Real Passo a Passo',
    excerpt: 'Planilha de custos com caixas, ferramentas, alimentadores e primeiro enxame para começar sem gastar à toa.',
    category: 'Iniciantes',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '23 Jul 2026',
    readingTime: '5 min de leitura',
    tags: ['custos', 'orçamento', 'preço enxame', 'primeiros passos'],
    content: `Com cerca de R$ 250 a R$ 400 você adquire uma caixa INPA padrão com um enxame saudável de Jataí e ferramentas básicas de manejo para começar seu hobby lucrativo.`
  },
  {
    id: 'art-26',
    slug: 'como-fazer-resina-atrativa-de-propolis-para-iscas',
    title: 'Atrativo de Própolis Extra Forte: Como Extrair o Cheiro da Colmeia',
    excerpt: 'Segredos da maceração alcoólica para atrair Mandaçaia e Uruçu em iscas de alta performance.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '20 Jul 2026',
    readingTime: '6 min de leitura',
    tags: ['atrativo', 'resina', 'isca pet', 'feromônio'],
    content: `Misturar própolis de colônias diferentes no mesmo extrato alcoólico cria um coquetel aromático irresistível para as abelhas batedoras que procuram cavidades na primavera.`
  },
  {
    id: 'art-27',
    slug: 'como-transferir-abelha-de-tronco-para-caixa-racional',
    title: 'Transferência de Tronco para Caixa INPA Sem Matar a Rainha',
    excerpt: 'Técnicas cirúrgicas para serrar o tronco e acomodar os discos de postura e potes de alimento intactos.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '17 Jul 2026',
    readingTime: '9 min de leitura',
    tags: ['transferência', 'tronco', 'resgate', 'caixa inpa'],
    content: `Quando uma árvore cai naturalmente ou é podada em área de risco, o resgate do ninho para caixa INPA salva a colônia. O cuidado principal é não inverter a posição vertical dos discos de cria.`
  },
  {
    id: 'art-28',
    slug: 'como-saber-se-o-enxame-esta-orfa-ou-com-rainha',
    title: 'Como Saber se a Colmeia Está Órfã ou com Rainha Fecundada',
    excerpt: 'Observe a presença de postura recente, comportamento das operárias e presença de realeiras ou células reais.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '14 Jul 2026',
    readingTime: '6 min de leitura',
    tags: ['rainha', 'órfã', 'postura', 'células reais'],
    content: `Se após 20 dias da divisão você não encontrar discos novos em formato de espiral ou anel, o enxame pode ter ficado órfão. A introdução de um disco maduro com realeira resolve a situação.`
  },
  {
    id: 'art-29',
    slug: 'abelha-ira-nannotrigona-testaceicornis-docilidade',
    title: 'Abelha Iraí: Mansidão e Facilidade de Multiplicação para Jardins',
    excerpt: 'Com seu tubo de entrada feito de cerume escuro e aspecto poroso, a Iraí é excelente produtora de própolis.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '11 Jul 2026',
    readingTime: '5 min de leitura',
    tags: ['iraí', 'nannotrigona', 'abelhas mansas'],
    content: `A Iraí possui uma entrada inconfundível cheia de furos e cerume rendilhado. Muito resistente a ventos e mudanças bruscas de temperatura.`
  },
  {
    id: 'art-30',
    slug: 'como-vender-mel-de-abelha-sem-ferrao-de-forma-legal',
    title: 'Como Vender Mel de Abelha Sem Ferrão Legalmente no Brasil',
    excerpt: 'Rotulagem, registro no Serviço de Inspeção Municipal (SIM) ou Estadual (SIE) e agregação de valor artesanal.',
    category: 'Mel & Renda',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '08 Jul 2026',
    readingTime: '8 min de leitura',
    tags: ['venda legal', 'sim', 'sie', 'rotulagem', 'renda'],
    content: `Com a regulamentação recente da Resolução RDC da Anvisa para méis de meliponíneos, o produtor pode comercializar frascos elegantes em empórios gourmet e feiras agroecológicas com selo municipal.`
  },
  {
    id: 'art-31',
    slug: 'polinizacao-de-frutiferas-com-abelhas-nativas-em-pomares',
    title: 'Polinização de Frutíferas: Multiplique a Colheita de Frutas com Nativas',
    excerpt: 'Como abelhas sem ferrão aumentam a produtividade do maracujá, tomate, café, morango e jabuticaba.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '05 Jul 2026',
    readingTime: '7 min de leitura',
    tags: ['polinização', 'frutas', 'morangos', 'tomate'],
    content: `Abelhas do gênero Melipona realizam a polinização por vibração (*buzz pollination*), essencial para soltar o pólen das flores de tomate e berinjela, dobrando o peso médio dos frutos.`
  },
  {
    id: 'art-32',
    slug: 'lagartas-e-tracas-da-cera-como-combater-no-ninho',
    title: 'Traça da Cera: Como Salvar Suas Caixas de Abelha Sem Ferrão',
    excerpt: 'Identifique os fios de teia característicos nos potes velhos e como fazer a higienização térmica da madeira.',
    category: 'Pragas & Saúde',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '02 Jul 2026',
    readingTime: '6 min de leitura',
    tags: ['traça da cera', 'pragas', 'limpeza', 'higiene'],
    content: `A traça só ataca caixas fracas com excesso de espaço vazio e acúmulo de cera desprotegida. Manter colônias fortes e dimensionadas ao tamanho correto da caixa impede a proliferação.`
  },
  {
    id: 'art-33',
    slug: 'abelha-marmelada-frieseomelitta-varians-especialista-em-resina',
    title: 'Abelha Marmelada: Arquitetura Incrível e Produção de Própolis Branco',
    excerpt: 'Conheça a Frieseomelitta varia e seu ninho geométrico com potes alongados e cera de coloração clara.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '29 Jun 2026',
    readingTime: '5 min de leitura',
    tags: ['marmelada', 'frieseomelitta', 'cera branca'],
    content: `A abelha Marmelada impressiona pela velocidade com que deposita resina protetora na entrada. Suas crias não se organizam em discos horizontais, mas sim em cachos tridimensionais.`
  },
  {
    id: 'art-34',
    slug: 'alimentador-interno-vs-alimentador-externo-vantagens',
    title: 'Alimentador Interno vs Externo: Qual o Mais Seguro Para Sua Caixa?',
    excerpt: 'Comparativo entre o alimentador tipo Rosal e alimentador tipo bico externo para evitar brigas entre enxames.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '26 Jun 2026',
    readingTime: '6 min de leitura',
    tags: ['alimentador', 'rosal', 'manejo sem abrir'],
    content: `O alimentador com acesso externo rosqueável permite alimentar a colônia sem abrir a tampa superior, mantendo o calor do ninho e impedindo a entrada de moscas e forídeos.`
  },
  {
    id: 'art-35',
    slug: 'como-proteger-as-abelhas-do-calor-extremo-e-sol-forte',
    title: 'Como Proteger Colmeias do Calor Extremo no Verão e Insolação',
    excerpt: 'Técnicas de sombreamento com telhas reflexivas, pintura externa branca e circulação de ar.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '23 Jun 2026',
    readingTime: '6 min de leitura',
    tags: ['calor', 'verão', 'derretimento de cera', 'sombra'],
    content: `Temperaturas internas superiores a 38°C provocam o derretimento dos potes de mel e a asfixia das crias. Telhado duplo com vão de ventilação reduz até 6°C a temperatura interna da caixa.`
  },
  {
    id: 'art-36',
    slug: 'abelha-borra-scaptotrigona-postica-caracteristicas',
    title: 'Abelha Tubiba e Mandaguari: Espécies de Força Extrema e Mel Puro',
    excerpt: 'As abelhas pretas mais resistentes do Brasil Central e seu manejo em caixas racionais.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '20 Jun 2026',
    readingTime: '6 min de leitura',
    tags: ['mandaguari', 'tubiba', 'scaptotrigona'],
    content: `As Mandaguaris constroem entradas monumentais de cerume escuro e voam em temperaturas mais baixas que a maioria das nativas, coletando néctar de eucalipto e flores silvestres.`
  },
  {
    id: 'art-37',
    slug: 'pasteurizacao-ou-maturacao-como-conservar-mel-sem-fermentar',
    title: 'Maturar ou Pasteurizar? Como Conservar o Mel de Nativas sem Azedar',
    excerpt: 'Controle de umidade, pasteurização lenta a 65°C e armazenamento sob refrigeração de alta durabilidade.',
    category: 'Mel & Renda',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '17 Jun 2026',
    readingTime: '7 min de leitura',
    tags: ['conservação', 'pasteurização', 'fermentação', 'mel cru'],
    content: `O mel de abelhas nativas possui entre 25% e 35% de umidade natural. Para manter o mel cru vivo, mantenha os frascos sempre sob refrigeração entre 4°C e 8°C.`
  },
  {
    id: 'art-38',
    slug: 'como-montar-um-suporte-de-parede-antiformiga',
    title: 'Como Fazer um Suporte de Parede Antiformiga para Caixas de Abelha',
    excerpt: 'Passo a passo com barra roscada, copo coletor de óleo e porcas de fixação para muros e paredes.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '14 Jun 2026',
    readingTime: '5 min de leitura',
    tags: ['suporte de parede', 'antiformiga', 'ferragens'],
    content: `Instalar um copinho invertido preenchido com óleo vegetal ou graxa automotiva na barra roscada impede que qualquer formiga chegue à sua colônia, sem riscos de contaminação.`
  },
  {
    id: 'art-39',
    slug: 'arvores-meliferas-nativas-para-reflorestamento-e-abelhas',
    title: '5 Árvores Nativas Essenciais para Plantar Perto do seu Meliponário',
    excerpt: 'Guapuruvu, Paineira, Canafístula, Angico e Pitangueira para criar uma floresta de néctar e resina.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '11 Jun 2026',
    readingTime: '6 min de leitura',
    tags: ['árvores nativas', 'reflorestamento', 'pasto melífero'],
    content: `Uma única árvore nativa adulta de Guapuruvu ou Angico em flor alimenta dezenas de colônias de abelhas por semanas consecutivas com néctar e resinas puras.`
  },
  {
    id: 'art-40',
    slug: 'como-avaliar-a-forca-de-um-enxame-sem-abrir-a-caixa',
    title: 'Como Saber se a Colônia Está Forte Olhando Apenas a Entrada',
    excerpt: 'Fluxo de campeiras por minuto, bolinhas de pólen nas corbículas e trabalho das sentinelas.',
    category: 'Iniciantes',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '08 Jun 2026',
    readingTime: '5 min de leitura',
    tags: ['diagnóstico', 'entrada da colônia', 'campeiras', 'pólen'],
    content: `Conte quantas abelhas entram com pólen em 3 minutos pela manhã. Se o número passar de 20 abelhas carregadas por minuto em uma colônia de Mandaçaia, a rainha está em plena postura.`
  },
  {
    id: 'art-41',
    slug: 'lagartixa-e-sapos-no-meliponario-como-afastar',
    title: 'Lagartixas e Sapos: Predadores Silenciosos de Abelhas na Entrada',
    excerpt: 'Como instalar telas defletoras e manter a altura correta do chão para proteger as campeiras.',
    category: 'Pragas & Saúde',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '05 Jun 2026',
    readingTime: '5 min de leitura',
    tags: ['predadores', 'sapos', 'lagartixas', 'proteção'],
    content: `À noite, sapos e lagartixas ficam de plantão na entrada devorando dezenas de sentinelas. Manter a caixa a pelo menos 1,20m do solo com anteparo liso resolve o problema.`
  },
  {
    id: 'art-42',
    slug: 'abelha-mirim-preguica-friesella-schrottkyi-comportamento',
    title: 'Abelha Mirim Preguiça: Por Que Ela Acorda Tarde e Como Criar',
    excerpt: 'A encantadora Friesella schrottkyi que só sai para o trabalho após o sol esquentar bem o dia.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '02 Jun 2026',
    readingTime: '5 min de leitura',
    tags: ['mirim preguiça', 'friesella', 'espécies mansas'],
    content: `Muito tolerante e pacífica, essa espécie ganha esse apelido porque suas campeiras só começam a voar depois das 9h30 da manhã, fechando a entrada cedo da tarde.`
  },
  {
    id: 'art-43',
    slug: 'como-fazer-resgate-ecologico-de-enxames-em-obras',
    title: 'Resgate Ecológico: Como Salvar Abelhas em Áreas de Construção e Poda',
    excerpt: 'Protocolo de segurança, ferramentas essenciais e contato com órgãos ambientais locais.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '30 Mai 2026',
    readingTime: '7 min de leitura',
    tags: ['resgate ecológico', 'obras', 'salvamento', 'preservação'],
    content: `O resgate profissional de ninhos em muros condenados e árvores de poda urbana preserva matrizes centenárias que alimentam meliponários pedagógicos.`
  },
  {
    id: 'art-44',
    slug: 'qual-o-melhor-tipo-de-caixa-racional-inpa-vs-didatica',
    title: 'Caixa Racional INPA vs Caixa Didática com Visor de Vidro',
    excerpt: 'Qual modelo escolher para ensinar crianças e visitantes sem estressar as abelhas.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '27 Mai 2026',
    readingTime: '6 min de leitura',
    tags: ['caixa didática', 'visor de acrílico', 'educação ambiental'],
    content: `A caixa didática possui uma lâmina de vidro ou acrílico que permite ver o trabalho da rainha e o nascimento das operárias sem romper a câmara térmica da colônia.`
  },
  {
    id: 'art-45',
    slug: 'propriedades-antioxidantes-do-mel-de-melipona',
    title: 'O Poder Antioxidante dos Méis de Abelhas Nativas Brasileiras',
    excerpt: 'Pesquisas da USP e Embrapa comprovam teores de polifenóis superiores aos méis tradicionais.',
    category: 'Mel & Renda',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '24 Mai 2026',
    readingTime: '6 min de leitura',
    tags: ['antioxidantes', 'ciência', 'usp', 'embrapa', 'superalimento'],
    content: `Estudos recentes demonstram que méis de espécies como Uruçu e Mandaçaia possuem até 4 vezes mais compostos bioativos que combatem o envelhecimento celular.`
  },
  {
    id: 'art-46',
    slug: 'como-transportar-caixas-de-abelha-sem-ferrao-em-viagens',
    title: 'Como Transportar Caixas de Abelha Sem Ferrão no Carro com Segurança',
    excerpt: 'Horário ideal, vedação com tela de aeração e cuidados com trepidação nas estradas.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '21 Mai 2026',
    readingTime: '6 min de leitura',
    tags: ['transporte', 'mudança', 'viagem com abelhas', 'tela de aeração'],
    content: `Feche o alvado com tela metálica de mosquiteiro após o pôr do sol, quando todas as campeiras estiverem recolhidas. Nunca tampe hermeticamente para não asfixiar o enxame.`
  },
  {
    id: 'art-47',
    slug: 'abelha-guarupu-melipona-bicolor-duas-rainhas-na-mesma-colmeia',
    title: 'Abelha Guaraipo (Melipona bicolor): O Mistério das Múltiplas Rainhas',
    excerpt: 'A única abelha nativa que aceita duas ou mais rainhas botando ovos pacificamente no mesmo ninho.',
    category: 'Espécies',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '18 Mai 2026',
    readingTime: '6 min de leitura',
    tags: ['guaraipo', 'melipona bicolor', 'poliginia', 'raridade'],
    content: `Enquanto quase todas as abelhas do mundo executam rainhas rivais, a Guaraipo pratica a poliginia facultativa: duas mães convivem e colocam ovos lado a lado harmoniosamente.`
  },
  {
    id: 'art-48',
    slug: 'como-proteger-caixa-de-abelha-contra-chuva-e-mofo',
    title: 'Como Impermeabilizar a Madeira da Caixa Contra Mofo sem Veneno',
    excerpt: 'Uso de cera de abelha com óleo mineral ou óleo de linhaça cozido para proteger a madeira externa.',
    category: 'Caixas & Equipamentos',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '15 Mai 2026',
    readingTime: '5 min de leitura',
    tags: ['impermeabilização', 'óleo de linhaça', 'cera natural', 'madeira'],
    content: `Nunca pinte o interior da caixa! Na parte externa, aplique uma mistura quente de 50% de cera de abelha derretida e 50% de óleo de linhaça para criar uma barreira hidrorrepelente natural.`
  },
  {
    id: 'art-49',
    slug: 'alimentacao-com-agua-limpa-bebedouro-para-abelhas',
    title: 'Bebedouro para Abelhas: Por Que Elas Precisam de Água e Como Montar',
    excerpt: 'Evite afogamentos com pedras e musgos e ajude na regulação térmica da colmeia no calor.',
    category: 'Manejo & Alimentação',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '12 Mai 2026',
    readingTime: '4 min de leitura',
    tags: ['bebedouro', 'água', 'termoregulação', 'jardim'],
    content: `Nos dias quentes, as abelhas coletam gotículas de água para borrifar nas paredes do ninho e ventilar as asas, criando um sistema de ar condicionado evaporativo natural.`
  },
  {
    id: 'art-50',
    slug: 'como-viver-de-meliponicultura-modelo-de-negocio-rentavel',
    title: 'Como Viver de Meliponicultura: As 5 Formas de Lucrar com Abelhas Nativas',
    excerpt: 'Venda de enxames, caixas artesanais, mel nobre, atrativos para isca e cursos práticos.',
    category: 'Mel & Renda',
    image: '/mestre-abelheiro-capa.png',
    author: {
      name: 'Mestre Abelheiro',
      role: 'Especialista em Meliponicultura',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    date: '09 Mai 2026',
    readingTime: '9 min de leitura',
    tags: ['negócio', 'lucro', 'vender enxames', 'renda extra', 'mestre abelheiro'],
    featured: true,
    content: `
A meliponicultura deixou de ser apenas um passatempo ecológico e se tornou uma das atividades rurais e urbanas mais rentáveis por metro quadrado no Brasil.

---

### As 5 Fontes de Receita na Meliponicultura:

1. **Multiplicação e Venda de Enxames:** Um enxame saudável de Mandaçaia é vendido entre R$ 600 e R$ 1.200. Com 20 matrizes, você pode produzir 20 a 30 novos enxames todos os anos.
2. **Mel Nobre de Alta Gastronomia:** O litro é comercializado de R$ 150 a R$ 300 em frascos conta-gotas de 100ml a 250ml.
3. **Produção de Caixas Racionais e Equipamentos:** Marceneiros especializados em caixas INPA com espessura correta não dão conta da demanda nacional.
4. **Kits de Iscas e Atrativos:** Venda de garrafas PET preparadas e extratos alcoólicos de própolis concentrado para quem quer capturar.
5. **Polinização Paga para Agricultores:** Aluguel de caixas para estufas de morango e tomate orgânico.

---

### Quer Começar com Método e Apoio de Especialistas?
O **Curso Mestre Abelheiro** foi desenvolvido para transformar você em um criador de excelência, com passo a passo filmado em alta definição, suporte a dúvidas e certificado oficial.
    `
  }
];
