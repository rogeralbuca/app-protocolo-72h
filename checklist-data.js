const checklistData = [
  {
    pillar: "Pilar 1: Água e Purificação",
    icon: "droplet",
    description: "Sem água, o plano falha nas primeiras 24 horas. Garanta reserva de 4L/pessoa/dia, purificação segura e solução sanitária seca para residências urbanas.",
    items: [
      {
        id: "p1_1",
        text: "Adquirir e higienizar recipientes dedicados a estoque de água (galões de qualidade alimentícia, baldes com tampa).",
        tip: "Mantenha-os limpos e prontos para encher imediatamente ao menor sinal de interrupção no fornecimento ou queda de energia."
      },
      {
        id: "p1_2",
        text: "Armazenar água limpa calculando 4 litros por pessoa ao dia (mínimo de 12 litros por pessoa para cobrir 72 horas).",
        tip: "Exemplo: Para uma família de 4 pessoas, garanta no mínimo 48 litros de água estocados."
      },
      {
        id: "p1_3",
        text: "Estocar insumos de purificação química: Pastilhas de Clorin, Hipoclorito de Sódio 2,5% ou Água Sanitária (pura e sem aroma).",
        tip: "Utilize 2 gotas de Hipoclorito de Sódio ou Água Sanitária pura (2,5%) por litro de água e aguarde 30 minutos antes de consumir."
      },
      {
        id: "p1_4",
        text: "Adquirir filtros de água portáteis de alta eficiência (ex: Sawyer Squeeze, LifeStraw) e guardá-los em local de fácil acesso.",
        tip: "Filtros mecânicos são excelentes para purificar água coletada de chuva ou fontes alternativas sem depender apenas de químicos."
      },
      {
        id: "p1_5",
        text: "Estocar pastilhas de Clorin ou solução de Iodo 2% como redundância (5 gotas por litro, aguardar 30 minutos).",
        tip: "Atenção: A purificação com Iodo não é recomendada para gestantes ou pessoas com problemas de tireoide."
      },
      {
        id: "p1_6",
        text: "Preparar e manter um local de armazenamento de água escuro, fresco e longe do chão direto para preservar os galões.",
        tip: "A luz solar e o calor degradam recipientes plásticos e favorecem a proliferação de micro-organismos."
      },
      {
        id: "p1_7",
        text: "Preparar kit de sanitário seco residencial (balde ou vaso forrado com saco duplo reforçado + areia higiênica ou serragem).",
        tip: "Quando a energia ou o abastecimento falham, a caixa d'água seca em horas e a descarga para. O sanitário seco evita odores e contaminação dentro de casa."
      }
    ]
  },
  {
    pillar: "Pilar 2: Alimentação e Energia",
    icon: "bolt",
    description: "Mantenha a caloria pronta sem depender de geladeira ou fogão elétrico e garanta iluminação e comunicação offline.",
    items: [
      {
        id: "p2_1",
        text: "Montar um estoque de alimentos de pronto consumo que não exigem cozimento (barras de proteína, castanhas, enlatados).",
        tip: "Mantenha alimentos ricos em calorias que sustentam a família por 72h sem necessidade de fogo ou consumo excessivo de água no preparo."
      },
      {
        id: "p2_2",
        text: "Manter fontes de energia portátil carregadas: Power Banks de alta capacidade ou Power Stations portáteis.",
        tip: "Esses dispositivos mantêm celulares, lanternas recarregáveis e pequenos rádios funcionando nas primeiras 72h."
      },
      {
        id: "p2_3",
        text: "Estocar pilhas extras nos tamanhos compatíveis com suas lanternas e rádios, guardadas em sacos impermeáveis (estanques).",
        tip: "A umidade reduz a vida útil de pilhas guardadas soltas. Sacos tipo ziploc garantem proteção simples."
      },
      {
        id: "p2_4",
        text: "Providenciar lanternas de cabeça (headlamps) para cada membro da família para manter as mãos livres em tarefas no escuro.",
        tip: "Lanternas de cabeça facilitam cozinhar, organizar a casa ou cuidar das crianças com segurança durante um apagão."
      },
      {
        id: "p2_5",
        text: "Providenciar modo de luz vermelha ou fita adesiva escura para reduzir o brilho excessivo das lanternas à noite.",
        tip: "A luz vermelha preserva a visão noturna dentro de casa, evita ofuscar as crianças e reduz a exposição pelas janelas."
      },
      {
        id: "p2_6",
        text: "Adquirir e manter pronto um rádio portátil a pilha ou manivela (recepção FM/AM).",
        tip: "Em apagões prolongados com queda de internet e torres de celular, o rádio continua sendo uma fonte confiável de avisos oficiais."
      }
    ]
  },
  {
    pillar: "Pilar 3: Segurança e Discrição (Base Segura)",
    icon: "eye-slash",
    description: "Discrição é a sua melhor proteção. Torne sua residência urbana (casa ou apartamento) uma base segura sem chamar atenção.",
    items: [
      {
        id: "p3_1",
        text: "Preparar material para controle de luz (Blackout): cortinas grossas, mantas escuras ou anteparos sob medida para as janelas.",
        tip: "À noite, controlar o vazamento de luz evita sinalizar para a rua que sua residência mantém recursos ou energia ativa."
      },
      {
        id: "p3_2",
        text: "Providenciar fones de ouvido para todos os aparelhos eletrônicos e rádios da casa.",
        tip: "Em bairros silenciosos e sem energia, controlar o ruído interno mantém a privacidade e a tranquilidade da família."
      },
      {
        id: "p3_3",
        text: "Revisar fechaduras, trincos auxiliares e adquirir calços de porta reforçados para os acessos principais.",
        tip: "Medidas simples e discretas de reforço físico aumentam muito a segurança noturna da família em casa."
      },
      {
        id: "p3_4",
        text: "Mapear e alinhar com a família saídas alternativas e rota de descida pelas escadas (sem depender de elevador).",
        tip: "Em apagões, elevadores param. Todos devem saber localizar lanternas e rotas de escada sem pressa ou pânico."
      },
      {
        id: "p3_5",
        text: "Saber como desativar campainha, alarmes sonoros automáticos ou luzes externas de sensor caso entrem em disparo por falta de energia.",
        tip: "Evita disparos falsos de bateria fraca e ruídos desnecessários durante a madrugada."
      }
    ]
  },
  {
    pillar: "Pilar 4: Mochila de Emergência (Bug-Out Bag 72H)",
    icon: "briefcase",
    description: "Itens essenciais reunidos em uma mochila pronta caso a família precise sair de casa rapidamente por algumas horas ou dias.",
    items: [
      {
        id: "p4_1",
        text: "Organizar cópias físicas de documentos importantes (RG, CNH, certidões, cartões do plano) e dinheiro em notas baixas em saco estanque.",
        tip: "Guarde sempre notas pequenas (R$ 5, R$ 10, R$ 20), pois sistemas de pagamento eletrônico e maquininhas param sem energia ou sinal."
      },
      {
        id: "p4_2",
        text: "Equipar a mochila com ferramentas básicas: canivete ou multitool compacto, isqueiro e apito de sinalização.",
        tip: "Ferramentas simples resolvem pequenos reparos, abertura de embalagens e sinalização em caso de necessidade."
      },
      {
        id: "p4_3",
        text: "Incluir fita adesiva resistente (Silver Tape) enrolada em cartão e 10 metros de corda multiuso (Paracord).",
        tip: "Ocupam quase nenhum espaço e ajudam a improvisar reparos rápidos em bagagens, capas de chuva ou fixações."
      },
      {
        id: "p4_4",
        text: "Incluir fogareiro portátil compacto ou espiriteira segura para aquecer água/alimentos em área ventilada, com combustível compatível.",
        tip: "Permite aquecer água para café, mamadeira ou alimentos simples sem depender da rede elétrica ou do gás encanado."
      },
      {
        id: "p4_5",
        text: "Montar proteção contra chuva e frio: capa de chuva resistente, manta térmica aluminizada e muda de roupa seca embalada.",
        tip: "Manter a família seca e aquecida durante um deslocamento chuvoso evita hipotermia e desgaste físico."
      },
      {
        id: "p4_6",
        text: "Separar isolante térmico compacto ou manta leve para descanso temporário caso precisem aguardar em local sem estrutura.",
        tip: "Evita contato direto com piso frio e aumenta muito o conforto de crianças e adultos fora de casa."
      },
      {
        id: "p4_med_1",
        text: "Montar kit urbano de primeiros socorros: curativos adesivos variados, gaze estéril, esparadrapo, soro fisiológico, antisséptico e termômetro.",
        tip: "Cobre cortes leves, bolhas de caminhada, escoriações e cuidados básicos de higiene com segurança doméstica."
      },
      {
        id: "p4_med_2",
        text: "Manter reserva de 7 a 15 dias de medicamentos de uso contínuo da família (com cópia das receitas em saco estanque) e itens de higiene essencial.",
        tip: "Garante que ninguém fique sem medicação diária caso farmácias fechem ou fiquem sem sistema."
      },
      {
        id: "p4_9",
        text: "Incluir luvas descartáveis de nitrilo (mínimo 2 pares), álcool em gel e tesoura pequena de ponta romba no kit.",
        tip: "Mantém a higiene básica no cuidado de ferimentos leves e evita contaminação quando faltar água corrente."
      },
      {
        id: "p4_11",
        text: "Pesar a mochila pronta para garantir que não ultrapasse 20% do peso corporal de quem vai carregá-la.",
        tip: "Se você pesa 80 kg, sua mochila deve ter no máximo 16 kg. Excesso de peso trava a mobilidade da família."
      }
    ]
  },
  {
    pillar: "Pilar 5: Mobilidade e Plano Familiar",
    icon: "car",
    description: "Papéis definidos em casa, comunicação offline, veículo preparado e 3 rotas em mapa físico caso sair seja necessário.",
    items: [
      {
        id: "f0_1",
        text: "Definir o Líder da família (responsável por conduzir decisões calmas sobre permanecer em casa ou sair).",
        tip: "Ter um ponto focal claro evita discussões improdutivas e insegurança em momentos de pressão."
      },
      {
        id: "f0_2",
        text: "Definir o Abastecedor da família (responsável por encher recipientes e checar o estoque de água assim que notar interrupção).",
        tip: "Encher recipientes nos primeiros 30 minutos aproveita a água ainda restante na tubulação ou na caixa antes do corte total."
      },
      {
        id: "f0_3",
        text: "Definir o Sentinela da família (responsável por fechar janelas, controlar luzes, checar portas e desligar aparelhos sensíveis da tomada).",
        tip: "Desligar eletrônicos das tomadas protege a casa contra picos de retorno da rede elétrica."
      },
      {
        id: "f0_4",
        text: "Estabelecer um ponto de encontro interno e uma rotina rápida de reunião familiar para passar instruções com calma.",
        tip: "Explicar o plano em voz calma dá segurança às crianças e alinha todos os moradores em poucos minutos."
      },
      {
        id: "f0_5",
        text: "Alinhar com toda a família os 3 gatilhos para ativar o Plano 72H: Falta de Luz + Falta de Água + Sinal de Celular Instável.",
        tip: "Quando os três sinais acontecem juntos, a família ativa o plano automaticamente sem perder horas esperando."
      },
      {
        id: "p5_1",
        text: "Adotar a regra de manter o tanque de combustível do veículo sempre acima da metade (idealmente entre 50% e 75%).",
        tip: "Postos de combustível não operam sem energia elétrica nem sistema de pagamento. Meio tanque garante autonomia imediata."
      },
      {
        id: "p5_2",
        text: "Manter a manutenção preventiva do veículo em dia (bateria, óleo, fluido de arrefecimento e palhetas).",
        tip: "Evita imprevistos mecânicos caso precise buscar um familiar ou se deslocar em temporal."
      },
      {
        id: "p5_3",
        text: "Revisar quinzenalmente a calibragem dos 4 pneus e também do estepe.",
        tip: "Um estepe vazio inutiliza a troca rápida em caso de emergência."
      },
      {
        id: "p5_4",
        text: "Conferir o kit básico no porta-malas: macaco, chave de roda, triângulo, lanterna e cabo auxiliar de bateria (chupeta).",
        tip: "Itens simples garantem que a família não fique parada na via dependendo de guincho."
      },
      {
        id: "p5_6",
        text: "Manter mapa impresso da cidade/região no carro e anotar 3 rotas distintas (Principal, Alternativa e Emergência) além dos telefones em papel.",
        tip: "Sem bateria ou 4G, o GPS e a agenda do celular ficam indisponíveis. O papel funciona em qualquer cenário."
      },
      {
        id: "p5_7",
        text: "Definir previamente um Ponto de Encontro Externo fora da área imediata de risco (ex.: casa de parentes ou contato de confiança).",
        tip: "Todos devem saber exatamente para onde ir e quem contatar caso o sinal de celular caia enquanto estiverem separados."
      },
      {
        id: "p5_8",
        text: "Separar roupas discretas, calçados fechados confortáveis e mochilas de cores neutras (postura Gray Man / Homem Cinza).",
        tip: "Evite roupas chamativas ou visual militarizado; discrição mantém você e sua família longe de atenção indesejada."
      }
    ]
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = checklistData;
} else {
  window.checklistData = checklistData;
}
