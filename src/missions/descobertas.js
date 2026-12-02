/**
 * CADERNINHO DO ÓRBI — conteúdo visual das descobertas.
 *
 * O álbum do que o Órbi aprendeu COM a criança (inversão pedagógica: nunca
 * "o que você aprendeu", sempre "o que o Órbi descobriu graças a você").
 *
 * Tudo aqui é DERIVADO dos bancos existentes (animais, frutas, quantidades,
 * prédios) — nenhum conteúdo duplicado: mexeu no banco, o álbum acompanha.
 *
 * Costura pra Fatia 13 (relatório BNCC): o relatório lerá `habilidades`
 * (números honestos); o caderninho lê `descobertas` (itens) + este módulo
 * (visual). Dois consumidores, zero acoplamento.
 */
import { ANIMAIS, ANIMAL_POR_SLUG } from './missoes-ciencias.js';
import { FRUTAS, QUANTIDADES } from './chegadas-vivas.js';
import { PAISES, PAIS_POR_SLUG } from './paises.js';
import { CLUBES_BRASIL, CLUBE_POR_SLUG } from './clubes.js';
import { TODOS_PREDIOS } from '../city/bairros.js';
import { porExtenso } from './por-extenso.js';

const FRUTA_POR_SLUG = Object.fromEntries(FRUTAS.map((f) => [f.slug, f]));
const PREDIO_POR_SLUG = Object.fromEntries(TODOS_PREDIOS.map((p) => [p.slug, p]));
const OBJETOS = {
  agua: {
    emoji: '💧',
    rotulo: 'ÁGUA',
    fato: 'A água ajuda as plantas a crescer!',
  },
  'flor-do-parque': {
    emoji: '🌼',
    rotulo: 'FLOR DO PARQUE',
    fato: 'Esta flor cresceu quando você levou água ao parque!',
  },
  // Horta da escola (H1)
  semente: {
    emoji: '🌰',
    rotulo: 'SEMENTE',
    fato: 'Da semente nasce uma planta nova!',
  },
  'broto-da-escola': {
    emoji: '🌱',
    rotulo: 'BROTO DA ESCOLA',
    fato: 'Este broto nasceu na horta que você plantou na escola!',
  },
  // Aventuras da Fase 2 (Trem -> Aeroporto e Bombeiros -> Museu)
  'mala-viagem': {
    emoji: '🧳',
    rotulo: 'MALA DE VIAGEM',
    fato: 'A mala guarda as roupas e objetos para viajar!',
  },
  'bilhete-dourado': {
    emoji: '🎫',
    rotulo: 'BILHETE DOURADO',
    fato: 'Você entregou a mala no aeroporto bem a tempo do voo!',
  },
  'pedra-antiga': {
    emoji: '🪨',
    rotulo: 'PEDRA ANTIGA',
    fato: 'Essa pedra guarda marcas de muito tempo atrás!',
  },
  'fossil-do-museu': {
    emoji: '🦕',
    rotulo: 'FÓSSIL DO MUSEU',
    fato: 'Este fóssil foi levado dos bombeiros até o museu por você!',
  },
  // Bloco 3 — A História do Órbi
  'nave-do-orbi': {
    emoji: '🚀',
    rotulo: 'NAVE DO ÓRBI',
    fato: 'Foi nessa navezinha que o Órbi pousou aqui na Terra!',
  },
};

/**
 * Seções do caderninho, na ordem de exibição. LUGARES primeiro: preenche a
 * cada chegada, então a primeira abertura real já tem conteúdo no topo.
 * `possiveis` alimenta os slots-mistério ("?") — itens que o Órbi ainda vai
 * descobrir (curiosidade dele, nunca déficit da criança).
 */
export const CATEGORIAS_CADERNINHO = [
  { id: 'lugares',   titulo: 'LUGARES',  possiveis: TODOS_PREDIOS.map((p) => p.slug) },
  { id: 'animais',   titulo: 'BICHOS',   possiveis: ANIMAIS.map((a) => a.slug) },
  { id: 'frutas',    titulo: 'FRUTAS',   possiveis: FRUTAS.map((f) => f.slug) },
  { id: 'contagens', titulo: 'NÚMEROS',  possiveis: QUANTIDADES.map(String) },
  { id: 'paises',    titulo: 'PAÍSES',   possiveis: PAISES.map((p) => p.slug) },
  { id: 'clubes',    titulo: 'CLUBES DO BRASIL', possiveis: CLUBES_BRASIL.map((c) => c.slug) },
  { id: 'objetos',   titulo: 'OBJETOS',  possiveis: Object.keys(OBJETOS) },
];

/**
 * Conteúdo visual de um adesivo: { emoji? , cor?, rotulo, fato } — emoji
 * quando o banco tem (bicho/fruta/pão), `cor` quando o adesivo é o chip
 * colorido do prédio. `fato` é o que o Órbi aprendeu, na voz dele.
 * Retorna null pra id desconhecido (ex.: item de save de versão futura).
 */
export function conteudoDescoberta(categoria, id) {
  if (categoria === 'animais') {
    const a = ANIMAL_POR_SLUG[id];
    return a ? { emoji: a.emoji, rotulo: a.slug, fato: `faz ${a.som}!` } : null;
  }
  if (categoria === 'frutas') {
    const f = FRUTA_POR_SLUG[id];
    return f ? { emoji: f.emoji, rotulo: f.slug, fato: `é ${f.cor}!` } : null;
  }
  if (categoria === 'contagens') {
    // H3: o número vem da PADARIA, dos baldes do parque ou das sementes da
    // Horta, e o save não guarda a origem — o adesivo mostra só o número
    // (grande, sem emoji). O fato serve para qualquer origem.
    if (!/^\d+$/.test(String(id))) return null;
    const nome = porExtenso(Number(id));
    return {
      numero: String(id),
      rotulo: nome.toUpperCase(),
      fato: `O Órbi conheceu o número ${nome} com você!`,
    };
  }
  if (categoria === 'lugares') {
    const p = PREDIO_POR_SLUG[id];
    return p ? { cor: p.cor, rotulo: p.slug, fato: p.fato ?? p.chegada } : null;
  }
  if (categoria === 'paises') {
    const p = PAIS_POR_SLUG[id];
    // `bandeira` no lugar de emoji/cor: o adesivo renderiza o SVG de
    // components/Bandeira.jsx (emoji de bandeira não existe no Windows).
    // `fato` = fatoVoz bespoke do banco; card E voz leem a MESMA fonte
    // (falaDescoberta deriva daqui), então nunca divergem.
    return p
      ? { bandeira: p.slug, rotulo: p.slug, fato: p.fatoVoz }
      : null;
  }
  if (categoria === 'clubes') {
    const c = CLUBE_POR_SLUG[id];
    return c
      ? { bandeira: c.slug, rotulo: c.slug, fato: c.fatoVoz }
      : null;
  }
  if (categoria === 'objetos') {
    return OBJETOS[id] ?? null;
  }
  return null;
}

/**
 * Fala do adesivo ao TOQUE (frente "Caderninho falante") — derivada do
 * MESMO conteudoDescoberta acima, zero banco novo: mexeu no banco, a fala
 * acompanha. Composição explícita por categoria (a FORMA do `fato` decide):
 *   animais/frutas  — fato é FRAGMENTO ("faz miau!") → rótulo + fato;
 *   contagens       — fato já contém o número por extenso → direto;
 *   lugares         — fato é frase completa do Órbi → direto.
 *
 * REGRA DA VOZ EM MINÚSCULAS: o rótulo é rebaixado na fala ("gato! faz
 * miau!", nunca "GATO!...") — alguns TTS soletram CAIXA ALTA, o mesmo
 * motivo do nomeParaVoz em voz.js. A CAIXA ALTA fica no visual do card.
 * (Os fatos de lugares já vêm minúsculos do banco — conferido.)
 *
 * Retorna null pra id desconhecido: toque vira silêncio, nunca erro.
 */
export function falaDescoberta(categoria, id) {
  const c = conteudoDescoberta(categoria, id);
  if (!c) return null;
  if (categoria === 'animais' || categoria === 'frutas') {
    return `${String(c.rotulo).toLowerCase()}! ${c.fato}`;
  }
  // Países: rótulo + fato, mas pelo nomeVoz do banco — "EUA" minúsculo
  // seria soletrado torto; "estados unidos! a bandeira de listras...".
  if (categoria === 'paises') {
    const p = PAIS_POR_SLUG[id];
    return p ? `${p.nomeVoz}! ${c.fato}` : null;
  }
  if (categoria === 'clubes') {
    const cl = CLUBE_POR_SLUG[id];
    return cl ? `${cl.nomeVoz}! ${c.fato}` : null;
  }
  return c.fato;
}

// Contrato DEV (mesmo espírito do banco↔desenho do Bandeira.jsx): todo país
// precisa de fatoVoz — sem ele, conteudoDescoberta devolve fato undefined e o
// card/voz viram "undefined" (quebra de confiança, pior que bug normal pra
// criança TEA).
if (import.meta.env?.DEV) {
  for (const p of PAISES) {
    if (!p.fatoVoz) console.warn(`[descobertas] país sem fatoVoz: ${p.slug}`);
  }
}
