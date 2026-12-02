/**
 * BLOCO 3 — A HISTÓRIA DO ÓRBI (fonte única).
 *
 * Centraliza:
 *  - Os 4 quadros da chegada (IntroChegada.jsx)
 *  - Os 3 adesivos de origem falantes no Caderninho (Caderninho.jsx)
 *  - A posição e as falas do marco físico da Navezinha na cidade (NaveOrbi.jsx)
 *
 * Inversão pedagógica: a criança é a guia da Terra; o Órbi é o visitante curioso.
 */

export const NAVE_POS = Object.freeze([-52, -4]); // [x, z] clareira livre fora das pistas e bairros
export const NAVE_RAIO_ZONA = 6.5;

export const QUADROS_HISTORIA = Object.freeze([
  {
    key: 'espaco',
    voz: 'Lá longe, em outro planeta, mora o Órbi.',
    legenda: 'LÁ LONGE, EM OUTRO PLANETA,\nMORA O ÓRBI…',
  },
  {
    key: 'pouso',
    voz: 'Ele viajou de foguete e pousou num lugar novo: a Terra!',
    legenda: 'ELE VIAJOU DE FOGUETE E POUSOU\nNUM LUGAR NOVO: A TERRA!',
  },
  {
    key: 'carro',
    voz: 'Aqui ele ganhou um carrinho conversível pra passear pela cidade!',
    legenda: 'AQUI ELE GANHOU UM CARRINHO\nPRA PASSEAR PELA CIDADE!',
  },
  {
    key: 'encontro',
    voz: 'Oi! Eu sou o Órbi! Como você se chama?',
    legenda: 'OI! EU SOU O ÓRBI!\nCOMO VOCÊ SE CHAMA?',
  },
]);

export const ADESIVOS_ORIGEM = Object.freeze([
  {
    id: 'outro-planeta',
    emoji: '🪐',
    rotulo: 'DE OUTRO PLANETA',
    fato: 'O Órbi veio lá de longe no espaço pra conhecer a Terra!',
  },
  {
    id: 'pouso-na-terra',
    emoji: '🚀',
    rotulo: 'O POUSO',
    fato: 'A navezinha dele ficou estacionada num cantinho calmo da cidade!',
  },
  {
    id: 'guia-da-terra',
    emoji: '🤝',
    rotulo: 'GUIA DA TERRA',
    fato: 'Você está ensinando pro Órbi como o nosso mundo funciona!',
  },
]);

export function falaRespostaGuia(nomeParaVoz) {
  if (nomeParaVoz) {
    return `Que nome bonito, ${nomeParaVoz}! Eu não conheço nada daqui… você pode ser meu guia na Terra?`;
  }
  return 'Eu não conheço nada daqui… você pode ser meu guia na Terra?';
}

export function legendaRespostaGuia(nome) {
  if (nome) {
    return `QUE NOME BONITO, ${nome}!\nEU NÃO CONHEÇO NADA DAQUI…\nVOCÊ PODE SER MEU GUIA NA TERRA?`;
  }
  return 'EU NÃO CONHEÇO NADA DAQUI…\nVOCÊ PODE SER MEU GUIA NA TERRA?';
}

export function falaChegadaNave(jaConhecia) {
  return jaConhecia
    ? 'Minha navezinha tá bem estacionada aqui! Vamos continuar explorando?'
    : 'Olha! Minha navezinha! Foi bem aqui que eu pousei na Terra!';
}
