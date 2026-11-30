/** Aventura da Fase 2: A Mala da Viagem (TREM -> AEROPORTO). */
export const MALA_DA_VIAGEM = Object.freeze({
  id: 'mala-da-viagem',
  titulo: 'A MALA DA VIAGEM',
  bairro: 'TREM',
  duracao: 6,
  etapas: [
    {
      id: 'chamado',
      tipo: 'fala',
      texto: 'O maquinista achou uma mala esquecida na estação de trem! Vamos levar até o aeroporto?',
      espera: 'toque',
      botao: 'VAMOS AJUDAR!',
    },
    {
      id: 'saber',
      tipo: 'pergunta',
      texto: 'Qual livrinho a gente mostra no aeroporto para viajar para outro país?',
      opcoes: [
        { id: 'passaporte', rotulo: 'PASSAPORTE', emoji: '📘', correta: true },
        { id: 'travesseiro', rotulo: 'TRAVESSEIRO', emoji: '🛏️' },
        { id: 'panela', rotulo: 'PANELA', emoji: '🍳' },
      ],
      reforco: 'Quase! Vamos pensar de novo com calma?',
      dica: 'É o passaporte! Ele guarda os carimbos de cada viagem.',
    },
    {
      id: 'levar-ao-aeroporto',
      tipo: 'entregar',
      lugar: 'AEROPORTO',
      texto: 'Agora leve a mala até o aeroporto para alcançar o voo!',
      dica: 'O aeroporto fica lá no sul, com a pista e a torre de controle.',
    },
    { id: 'mala-entregue', tipo: 'mundo', flag: 'mala_viagem_entregue' },
    {
      id: 'premio',
      tipo: 'recompensa',
      itens: ['bilhete-dourado'],
      descobertas: [
        { categoria: 'objetos', id: 'mala-viagem' },
        { categoria: 'objetos', id: 'bilhete-dourado' },
        { categoria: 'lugares', id: 'TREM' },
        { categoria: 'lugares', id: 'AEROPORTO' },
      ],
    },
    {
      id: 'fecho',
      tipo: 'resumo',
      fala: 'Você entregou a mala bem a tempo do voo! Obrigado por ajudar!',
      aprendizados: [
        'O Órbi aprendeu que o passaporte acompanha viagens para outros países.',
        'Você saiu da estação de trem e levou a mala até o aeroporto.',
      ],
      recompensas: ['ADESIVO: BILHETE DOURADO'],
    },
  ],
});
