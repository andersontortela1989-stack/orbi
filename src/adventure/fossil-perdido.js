/** Aventura da Fase 2: O Fóssil Perdido (BOMBEIROS -> MUSEU). */
export const FOSSIL_PERDIDO = Object.freeze({
  id: 'fossil-perdido',
  titulo: 'O FÓSSIL PERDIDO',
  bairro: 'BOMBEIROS',
  duracao: 6,
  etapas: [
    {
      id: 'chamado',
      tipo: 'fala',
      texto: 'Os bombeiros encontraram uma pedra muito antiga com pegada de dinossauro! Vamos levar para o museu?',
      espera: 'toque',
      botao: 'VAMOS LEVAR!',
    },
    {
      id: 'saber',
      tipo: 'pergunta',
      texto: 'Onde ficam guardados os fósseis de dinossauro para todo mundo conhecer?',
      opcoes: [
        { id: 'museu', rotulo: 'MUSEU', emoji: '🦕', correta: true },
        { id: 'padaria', rotulo: 'PADARIA', emoji: '🥖' },
        { id: 'posto', rotulo: 'POSTO', emoji: '⛽' },
      ],
      reforco: 'Hmm, vamos observar de novo?',
      dica: 'É no museu! Lá ficam guardados fósseis, esculturas e histórias antigas.',
    },
    {
      id: 'levar-ao-museu',
      tipo: 'entregar',
      lugar: 'MUSEU',
      texto: 'Agora leve a pedra antiga com cuidado até o museu!',
      dica: 'O museu fica no sul, com colunas brancas e cúpula roxa.',
    },
    { id: 'fossil-exposto', tipo: 'mundo', flag: 'fossil_museu_exposto' },
    {
      id: 'premio',
      tipo: 'recompensa',
      itens: ['fossil-do-museu'],
      descobertas: [
        { categoria: 'objetos', id: 'pedra-antiga' },
        { categoria: 'objetos', id: 'fossil-do-museu' },
        { categoria: 'lugares', id: 'BOMBEIROS' },
        { categoria: 'lugares', id: 'MUSEU' },
      ],
    },
    {
      id: 'fecho',
      tipo: 'resumo',
      fala: 'O fóssil chegou seguro ao museu! Agora todo mundo pode ver essa descoberta!',
      aprendizados: [
        'O Órbi aprendeu que o museu guarda fósseis e histórias de muito tempo atrás.',
        'Você buscou a pedra antiga nos bombeiros e levou até o museu.',
      ],
      recompensas: ['ADESIVO: FÓSSIL DO MUSEU'],
    },
  ],
});
