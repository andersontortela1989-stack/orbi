/**
 * CHEGADAS VIVAS — mini-interação de aprendizado na chegada.
 * (Fatias extras, fora da numeração do roadmap do adendo curricular.)
 *
 * Em vez de a chegada ser só uma frase, lugares "vivos" abrem uma pergunta
 * de ~10s: o Órbi pergunta de verdade e a criança responde tocando numa
 * carta. Estreou no ZOO (sons de animais); MERCADO (cores das frutas — artes)
 * e PADARIA (contagem de pães — matemática) entraram na fatia seguinte.
 *
 * GENERALIZÁVEL: cada lugar é uma entrada em GERADORES (slug do prédio →
 * função que sorteia a pergunta). Lugar novo = um gerador aqui — sem tocar
 * no painel, no controlador nem na store.
 *
 * A pergunta sai PRONTA e GENÉRICA daqui; o painel só exibe e fala, sem
 * saber de animais/frutas/números:
 *   habilidade      — chave registrada na store (dado honesto por toque)
 *   resposta        — `valor` da carta certa
 *   tituloAntes / tituloDestaque / tituloDepois — título CAIXA ALTA do
 *     painel (o destaque acende em Sol-deep; pode ser vazio)
 *   mostra          — (opcional) fileira de itens pra contar na tela
 *                     ({ emoji, quantidade }; só a PADARIA usa)
 *   opcoes          — 3 cartas { valor, emoji|null, rotulo } embaralhadas
 *                     (sem emoji, o rótulo vira número grande)
 *   dica            — instrução curta embaixo das cartas
 *   descoberta      — { categoria, id } do item pro Caderninho do Órbi
 *                     (registrado no acerto E na revelação: o Órbi aprendeu
 *                     o fato de qualquer jeito — narrativa generosa; a régua
 *                     honesta continua sendo `habilidades`)
 *   frasePergunta / fraseAcerto / fraseTenteDeNovo / fraseRevela — as 4
 *     falas do Órbi, em minúsculas (lição do TTS — CAIXA ALTA é soletrada)
 */
import { ANIMAIS } from './missoes-ciencias.js';
import { CANTEIRO } from '../city/canteiro.js';
import { PAISES } from './paises.js';
import { CLUBES_BRASIL } from './clubes.js';
import { FEMININO, porExtenso } from './por-extenso.js';
import { lerFaixaEtaria, normalizarFaixaEtaria } from '../faixa-etaria.js';

/** Lugar tem chegada viva? (MissionController decide abrir o painel.) */
export function temChegadaViva(slug) {
  return !!GERADORES[slug];
}

/** Sorteia a pergunta do lugar, ou null se ele não tem chegada viva. */
export function sortearChegadaViva(slug, faixa) {
  const gerar = GERADORES[slug];
  const faixaAtiva = normalizarFaixaEtaria(faixa ?? lerFaixaEtaria());
  return gerar ? gerar(slug, faixaAtiva) : null;
}

const capitalizar = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Fisher-Yates — embaralha sem viciar (cópia; não muda o original). */
function embaralhar(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sortearItem(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

// ============================== ZOO ====================================
// Sons de animais (ciências) — reusa o banco de missoes-ciencias.js.

// Evita repetir o alvo da última visita — o mesmo lugar rende pergunta nova
// (estado de sessão, de propósito: não persiste nem precisa).
let ultimoAnimalPerguntado = null;

/** Pergunta de som de animal: 1 certa + 2 distratoras, embaralhadas. */
const PISTAS_ZOO_6_7 = Object.freeze({
  CACHORRO: { titulo: 'PASSEIA DE COLEIRA',           voz: 'adora passear de coleira e abana o rabo' },
  GATO:     { titulo: 'RONRONA E ESCALA',             voz: 'ronrona e adora escalar lugares altos' },
  GALINHA:  { titulo: 'CISCA NO GALINHEIRO',          voz: 'cisca no galinheiro e bota ovos' },
  PATO:     { titulo: 'NADA NA LAGOA COM BICO LARGO', voz: 'tem bico largo e nada na lagoa' },
  VACA:     { titulo: 'DÁ LEITE NO PASTO',            voz: 'dá leite e pasta no campo' },
});

const PISTAS_ZOO_8_10 = Object.freeze({
  CACHORRO: { titulo: 'MAMÍFERO QUE FAREJA PISTAS',       voz: 'é um mamífero doméstico com ótimo faro' },
  GATO:     { titulo: 'FELINO QUE ENXERGA NO ESCURO',     voz: 'é um mamífero felino que enxerga bem no escuro' },
  GALINHA:  { titulo: 'AVE TERRESTRE DO GALINHEIRO',      voz: 'é uma ave terrestre que vive no galinheiro' },
  PATO:     { titulo: 'AVE AQUÁTICA COM PATAS PRA NADAR', voz: 'é uma ave aquática com patas feitas pra nadar' },
  VACA:     { titulo: 'MAMÍFERO HERBÍVORO QUE DÁ LEITE',  voz: 'é um mamífero herbívoro que produz leite' },
});

/** Pergunta do ZOO calibrada por faixa etária (Bloco 6). */
function sortearPerguntaAnimal(lugar, faixa = '3-5') {
  const certo =
    sortearItem(ANIMAIS.filter((a) => a.slug !== ultimoAnimalPerguntado)) ??
    ANIMAIS[0];
  ultimoAnimalPerguntado = certo.slug;

  const distratoras = embaralhar(
    ANIMAIS.filter((a) => a.slug !== certo.slug)
  ).slice(0, 2);
  const opcoes = embaralhar([certo, ...distratoras]).map((a) => ({
    valor: a.slug,
    emoji: a.emoji,
    rotulo: a.slug,
  }));

  const nome = certo.slug.toLowerCase();
  const { artigo, som } = certo;
  const faixaAtiva = normalizarFaixaEtaria(faixa);

  if (faixaAtiva === '6-7' && PISTAS_ZOO_6_7[certo.slug]) {
    const pista = PISTAS_ZOO_6_7[certo.slug];
    return {
      lugar,
      faixa: '6-7',
      habilidade: 'cienciasVida',
      resposta: certo.slug,
      tituloAntes: 'QUAL BICHO',
      tituloDestaque: pista.titulo,
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'MOSTRA PRO ÓRBI!',
      descoberta: { categoria: 'animais', id: certo.slug },
      frasePergunta: `Qual desses bichos ${pista.voz}?`,
      fraseAcerto: `Isso! ${capitalizar(artigo)} ${nome} ${pista.voz}!`,
      fraseTenteDeNovo: `Vamos pensar juntos? Qual deles ${pista.voz}?`,
      fraseRevela: `É ${artigo} ${nome}! ${capitalizar(artigo)} ${nome} ${pista.voz}!`,
    };
  }

  if (faixaAtiva === '8-10' && PISTAS_ZOO_8_10[certo.slug]) {
    const pista = PISTAS_ZOO_8_10[certo.slug];
    return {
      lugar,
      faixa: '8-10',
      habilidade: 'cienciasVida',
      resposta: certo.slug,
      tituloAntes: 'QUEM É:',
      tituloDestaque: pista.titulo,
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'USE A PISTA DE CIÊNCIAS!',
      descoberta: { categoria: 'animais', id: certo.slug },
      frasePergunta: `Qual animal ${pista.voz}?`,
      fraseAcerto: `Acertou! ${capitalizar(artigo)} ${nome} ${pista.voz}!`,
      fraseTenteDeNovo: `Vamos ler a pista de novo? Qual animal ${pista.voz}?`,
      fraseRevela: `É ${artigo} ${nome}! ${capitalizar(artigo)} ${nome} ${pista.voz}!`,
    };
  }

  return {
    lugar,
    faixa: '3-5',
    habilidade: 'cienciasVida',
    resposta: certo.slug,
    tituloAntes: 'QUAL DESSES FAZ',
    tituloDestaque: som.toUpperCase(),
    tituloDepois: '?',
    mostra: null,
    opcoes,
    dica: 'MOSTRA PRO ÓRBI!',
    descoberta: { categoria: 'animais', id: certo.slug },
    frasePergunta: `Qual desses faz ${som}?`,
    fraseAcerto: `Isso! ${capitalizar(artigo)} ${nome} faz ${som}! Você sabe demais!`,
    fraseTenteDeNovo: `Hmm, vamos ouvir de novo? ${capitalizar(som)}!`,
    fraseRevela: `É ${artigo} ${nome}! ${capitalizar(artigo)} ${nome} faz ${som}!`,
  };
}

// ============================ MERCADO ==================================
// Cores das frutas (artes). Banco próprio da mecânica — cores todas
// DISTINTAS de propósito: quaisquer 2 distratoras já têm cor diferente
// da certa (nunca há duas respostas plausíveis). Exportado: o Caderninho
// do Órbi (descobertas.js) deriva os adesivos daqui, sem duplicar banco.

export const FRUTAS = [
  { slug: 'MAÇÃ',    emoji: '🍎', artigo: 'a', cor: 'vermelha' },
  { slug: 'BANANA',  emoji: '🍌', artigo: 'a', cor: 'amarela' },
  { slug: 'UVA',     emoji: '🍇', artigo: 'a', cor: 'roxa' },
  { slug: 'LARANJA', emoji: '🍊', artigo: 'a', cor: 'laranja' },
  { slug: 'PERA',    emoji: '🍐', artigo: 'a', cor: 'verde' },
];

let ultimaFrutaPerguntada = null;

/** Pergunta de cor de fruta: "qual fruta é vermelha?" → toca na maçã. */
const PISTAS_MERCADO_8_10 = Object.freeze({
  'MAÇÃ':    { titulo: 'VERMELHA E CROCANTE',       voz: 'vermelha e crocante' },
  BANANA:    { titulo: 'AMARELA E DE DESCASCAR',    voz: 'amarela e fácil de descascar' },
  UVA:       { titulo: 'ROXA E VEM EM CACHOS',      voz: 'roxa e vem em cachos' },
  LARANJA:   { titulo: 'REDONDA E ÓTIMA PRA SUCO',  voz: 'redonda e ótima pra fazer suco' },
  PERA:      { titulo: 'VERDE EM FORMATO DE GOTA',  voz: 'verde e tem formato de gota' },
});

/**
 * Pergunta do MERCADO calibrada por faixa etária (Bloco 5):
 *  - 3-5: cor da fruta (artes / visual)
 *  - 6-7: letra inicial da fruta (leitura / alfabetização)
 *  - 8-10: lista de compras por duas pistas lógicas (leitura / dedução)
 */
function sortearPerguntaCorFruta(lugar, faixa = '3-5') {
  const certa =
    sortearItem(FRUTAS.filter((f) => f.slug !== ultimaFrutaPerguntada)) ??
    FRUTAS[0];
  ultimaFrutaPerguntada = certa.slug;

  const distratoras = embaralhar(
    FRUTAS.filter((f) => f.slug !== certa.slug)
  ).slice(0, 2);
  const opcoes = embaralhar([certa, ...distratoras]).map((f) => ({
    valor: f.slug,
    emoji: f.emoji,
    rotulo: f.slug,
  }));

  const nome = certa.slug.toLowerCase();
  const { artigo, cor } = certa;
  const faixaAtiva = normalizarFaixaEtaria(faixa);

  if (faixaAtiva === '6-7') {
    const letra = certa.slug.charAt(0).toUpperCase();
    return {
      lugar,
      faixa: '6-7',
      habilidade: 'leituraGlobal',
      resposta: certa.slug,
      tituloAntes: 'QUAL FRUTA COMEÇA COM',
      tituloDestaque: letra,
      tituloDepois: '?',
      mostra: null,
      opcoes,
      dica: 'OLHA A PRIMEIRA LETRA E MOSTRA PRO ÓRBI!',
      descoberta: { categoria: 'frutas', id: certa.slug },
      frasePergunta: `Qual fruta começa com a letra ${letra}?`,
      fraseAcerto: `Isso! ${capitalizar(nome)} começa com a letra ${letra}! Você manda muito bem na leitura!`,
      fraseTenteDeNovo: `Hmm, olha a primeira letra de cada fruta! Qual começa com ${letra}?`,
      fraseRevela: `É ${artigo} ${nome}! ${capitalizar(nome)} começa com a letra ${letra}!`,
    };
  }

  if (faixaAtiva === '8-10') {
    const pista = PISTAS_MERCADO_8_10[certa.slug] ?? {
      titulo: cor.toUpperCase(),
      voz: cor,
    };
    return {
      lugar,
      faixa: '8-10',
      habilidade: 'leituraGlobal',
      resposta: certa.slug,
      tituloAntes: 'LISTA DO ÓRBI:',
      tituloDestaque: pista.titulo,
      tituloDepois: '',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'QUAL ITEM DA LISTA É ESSE?',
      descoberta: { categoria: 'frutas', id: certa.slug },
      frasePergunta: `Na minha lista de compras tem uma fruta que é ${pista.voz}. Qual é?`,
      fraseAcerto: `Acertou em cheio! ${capitalizar(artigo)} ${nome} é ${pista.voz}!`,
      fraseTenteDeNovo: `Vamos ler a pista de novo? É ${pista.voz}!`,
      fraseRevela: `É ${artigo} ${nome}! Ela é ${pista.voz}!`,
    };
  }

  return {
    lugar,
    faixa: '3-5',
    habilidade: 'cores',
    resposta: certa.slug,
    tituloAntes: 'QUAL FRUTA É',
    tituloDestaque: cor.toUpperCase(),
    tituloDepois: '?',
    destaqueNeutro: true,
    mostra: null,
    opcoes,
    dica: 'MOSTRA PRO ÓRBI!',
    descoberta: { categoria: 'frutas', id: certa.slug },
    frasePergunta: `Qual fruta é ${cor}?`,
    fraseAcerto: `Isso! ${capitalizar(artigo)} ${nome} é ${cor}! Você sabe as cores!`,
    fraseTenteDeNovo: `Hmm, vamos ver de novo? ${capitalizar(cor)}!`,
    fraseRevela: `É ${artigo} ${nome}! ${capitalizar(artigo)} ${nome} é ${cor}!`,
  };
}

// ============================ PADARIA ==================================
// Contagem de pães (matemática). Sem banco: o conteúdo é o N sorteado.

// N pequeno (2–5): cabe na tela em pães grandes, contáveis no dedo.
// Exportado: o Caderninho deriva os slots de números daqui.
export const QUANTIDADES = [2, 3, 4, 5];

let ultimaQuantidade = null;

/** Pergunta de contagem: mostra N pães; cartas N-1 / N / N+1 (nunca zero). */
const FORNADAS_PADARIA_6_7 = Object.freeze([
  { id: '2+2', a: 2, b: 2, total: 4, aVoz: 'dois',   bVoz: 'dois',   totalVoz: 'quatro', descobertaId: '4' },
  { id: '3+2', a: 3, b: 2, total: 5, aVoz: 'três',   bVoz: 'dois',   totalVoz: 'cinco',  descobertaId: '5' },
  { id: '4+2', a: 4, b: 2, total: 6, aVoz: 'quatro', bVoz: 'dois',   totalVoz: 'seis',   descobertaId: '4' },
  { id: '3+4', a: 3, b: 4, total: 7, aVoz: 'três',   bVoz: 'quatro', totalVoz: 'sete',   descobertaId: '3' },
]);

const COMPRAS_PADARIA_8_10 = Object.freeze([
  { id: '2x2', qtd: 2, preco: 2, total: 4,  qtdVoz: 'dois',   precoVoz: 'duas', totalVoz: 'quatro', descobertaId: '2' },
  { id: '3x2', qtd: 3, preco: 2, total: 6,  qtdVoz: 'três',   precoVoz: 'duas', totalVoz: 'seis',   descobertaId: '3' },
  { id: '4x2', qtd: 4, preco: 2, total: 8,  qtdVoz: 'quatro', precoVoz: 'duas', totalVoz: 'oito',   descobertaId: '4' },
  { id: '5x2', qtd: 5, preco: 2, total: 10, qtdVoz: 'cinco',  precoVoz: 'duas', totalVoz: 'dez',    descobertaId: '5' },
]);

let ultimaFornada = null;
let ultimaCompraPadaria = null;

/** Pergunta da PADARIA calibrada por faixa etária (Bloco 6). */
function sortearPerguntaPaes(lugar, faixa = '3-5') {
  const faixaAtiva = normalizarFaixaEtaria(faixa);

  if (faixaAtiva === '6-7') {
    const f =
      sortearItem(FORNADAS_PADARIA_6_7.filter((x) => x.id !== ultimaFornada)) ??
      FORNADAS_PADARIA_6_7[0];
    ultimaFornada = f.id;

    const opcoes = embaralhar([f.total - 1, f.total, f.total + 1]).map((v) => ({
      valor: String(v),
      emoji: null,
      rotulo: String(v),
    }));

    return {
      lugar,
      faixa: '6-7',
      habilidade: 'adicao',
      resposta: String(f.total),
      tituloAntes: `SAÍRAM ${f.a} PÃES E MAIS ${f.b}. QUANTOS FICARAM?`,
      tituloDestaque: '',
      tituloDepois: '',
      mostra: { emoji: '🍞', grupos: [f.a, f.b] },
      opcoes,
      dica: 'JUNTE AS DUAS FORNADAS!',
      descoberta: { categoria: 'contagens', id: f.descobertaId },
      frasePergunta: `Saíram ${f.aVoz} pães do forno e depois mais ${f.bVoz}. Quantos pães ficaram ao todo?`,
      fraseAcerto: `Isso! ${capitalizar(f.aVoz)} mais ${f.bVoz} são ${f.totalVoz} pães!`,
      fraseTenteDeNovo: 'Hmm, vamos juntar as duas fornadas e contar de novo?',
      fraseRevela: `${capitalizar(f.aVoz)} mais ${f.bVoz} são ${f.totalVoz} pães.`,
    };
  }

  if (faixaAtiva === '8-10') {
    const c =
      sortearItem(COMPRAS_PADARIA_8_10.filter((x) => x.id !== ultimaCompraPadaria)) ??
      COMPRAS_PADARIA_8_10[0];
    ultimaCompraPadaria = c.id;

    const opcoes = embaralhar([c.total - 2, c.total, c.total + 2]).map((v) => ({
      valor: String(v),
      emoji: null,
      rotulo: String(v),
    }));

    return {
      lugar,
      faixa: '8-10',
      habilidade: 'adicao',
      resposta: String(c.total),
      tituloAntes: `CADA PÃO CUSTA ${c.preco} MOEDAS. QUANTO CUSTAM ${c.qtd} PÃES?`,
      tituloDestaque: '',
      tituloDepois: '',
      mostra: { emoji: '🍞', quantidade: c.qtd },
      opcoes,
      dica: 'CONTE DE DOIS EM DOIS PARA CADA PÃO!',
      descoberta: { categoria: 'contagens', id: c.descobertaId },
      frasePergunta: `Cada pão custa ${c.precoVoz} moedas. Quanto custam ${c.qtdVoz} pães?`,
      fraseAcerto: `Acertou! ${capitalizar(c.qtdVoz)} pães custam ${c.totalVoz} moedas!`,
      fraseTenteDeNovo: 'Vamos contar de dois em dois para cada pão?',
      fraseRevela: `${capitalizar(c.qtdVoz)} pães custam ${c.totalVoz} moedas.`,
    };
  }

  const n = sortearItem(QUANTIDADES.filter((q) => q !== ultimaQuantidade));
  ultimaQuantidade = n;

  const opcoes = embaralhar([n - 1, n, n + 1]).map((v) => ({
    valor: String(v),
    emoji: null, // sem emoji → o painel mostra o rótulo como NÚMERO grande
    rotulo: String(v),
  }));

  return {
    lugar,
    faixa: '3-5',
    habilidade: 'contagem',
    resposta: String(n),
    tituloAntes: 'QUANTOS PÃES TEM AQUI?',
    tituloDestaque: '',
    tituloDepois: '',
    mostra: { emoji: '🍞', quantidade: n },
    opcoes,
    dica: 'MOSTRA PRO ÓRBI!',
    descoberta: { categoria: 'contagens', id: String(n) },
    frasePergunta: 'Quantos pães tem aqui?',
    // número por extenso: a voz recebe "três", não "3" (20/11/2026)
    fraseAcerto: `Isso! São ${porExtenso(n)} pães!`,
    // não vaza a resposta: a dica é contar de novo, não a cor/som do alvo
    fraseTenteDeNovo: 'Hmm, vamos contar de novo?',
    // a resposta uma vez só, sem repetir o número em "pãezinhos"
    fraseRevela: `São ${porExtenso(n)} pães.`,
  };
}

// ============================ PARQUE ===================================
// Contagem de ÁRVORES REAIS (Frente 5 — fusão mundo/conteúdo): o "mostra"
// é o MUNDO — as árvores do canteiro ficam visíveis ACIMA do painel na
// chegada (mostra: null de propósito). N fixo derivado de city/canteiro.js
// (mexeu no canteiro, o quiz acompanha). Resposta sempre igual de
// propósito: previsibilidade é feature (TEA); a contagem VARIÁVEL
// continua na PADARIA.

/** Pergunta de contagem real: conte as árvores do canteiro do parque. */
const ECOLOGIA_PARQUE_6_7 = Object.freeze([
  {
    id: 'parque-sol-agua',
    resposta: 'SOL E ÁGUA',
    tituloAntes: 'O QUE A PLANTA PRECISA PRA',
    tituloDestaque: 'CRESCER',
    opcoes: [
      { valor: 'SOL E ÁGUA', emoji: '☀️', rotulo: 'SOL E ÁGUA' },
      { valor: 'PEDRA',      emoji: '🪨', rotulo: 'PEDRA' },
      { valor: 'PNEU',       emoji: '🛞', rotulo: 'PNEU' },
    ],
    frasePergunta: 'O que a plantinha do parque precisa para crescer forte?',
    fraseAcerto: 'Isso! Com sol e água a plantinha cresce forte e verdinha!',
    fraseTenteDeNovo: 'Hmm, o que ajuda a planta a crescer no jardim?',
    fraseRevela: 'É sol e água! Eles fazem a planta crescer forte.',
  },
  {
    id: 'parque-semente',
    resposta: 'SEMENTE',
    tituloAntes: 'ONDE COMEÇA A VIDA DE',
    tituloDestaque: 'UMA ÁRVORE',
    opcoes: [
      { valor: 'SEMENTE', emoji: '🌱', rotulo: 'SEMENTE' },
      { valor: 'TIJOLO',  emoji: '🧱', rotulo: 'TIJOLO' },
      { valor: 'CHAVE',   emoji: '🔑', rotulo: 'CHAVE' },
    ],
    frasePergunta: 'Antes de virar uma árvore grande, o que a gente planta na terra?',
    fraseAcerto: 'Muito bem! Toda árvore começa pequenininha numa semente!',
    fraseTenteDeNovo: 'O que a gente coloca na terra pra nascer uma planta?',
    fraseRevela: 'É a semente! Dela nasce o broto e depois a árvore.',
  },
  {
    id: 'parque-abelha',
    resposta: 'ABELHA',
    tituloAntes: 'QUEM AJUDA AS FLORES A',
    tituloDestaque: 'DAR FRUTOS',
    opcoes: [
      { valor: 'ABELHA', emoji: '🐝', rotulo: 'ABELHA' },
      { valor: 'PEIXE',  emoji: '🐟', rotulo: 'PEIXE' },
      { valor: 'TARTARUGA', emoji: '🐢', rotulo: 'TARTARUGA' },
    ],
    frasePergunta: 'Quem voa de flor em flor levando pólen para ajudar as plantas?',
    fraseAcerto: 'Isso! A abelha leva o pólen de flor em flor!',
    fraseTenteDeNovo: 'Quem voa pertinho das flores do parque?',
    fraseRevela: 'É a abelha! Ela ajuda as flores a virarem frutos.',
  },
]);

const RECICLAGEM_PARQUE_8_10 = Object.freeze([
  {
    id: 'parque-lixeira-azul',
    resposta: 'PAPEL',
    tituloAntes: 'NA LIXEIRA AZUL A GENTE RECICLA',
    tituloDestaque: 'QUAL MATERIAL',
    opcoes: [
      { valor: 'PAPEL',    emoji: '📄', rotulo: 'PAPEL' },
      { valor: 'VIDRO',    emoji: '🫙', rotulo: 'VIDRO' },
      { valor: 'ORGÂNICO', emoji: '🍌', rotulo: 'ORGÂNICO' },
    ],
    frasePergunta: 'Na coleta seletiva do parque, qual material vai na lixeira azul?',
    fraseAcerto: 'Acertou! Na lixeira azul a gente coloca papel e papelão!',
    fraseTenteDeNovo: 'Vamos lembrar das cores da reciclagem? O que vai na azul?',
    fraseRevela: 'É o papel! A lixeira azul é para reciclar papel.',
  },
  {
    id: 'parque-lixeira-vermelha',
    resposta: 'PLÁSTICO',
    tituloAntes: 'NA LIXEIRA VERMELHA A GENTE RECICLA',
    tituloDestaque: 'QUAL MATERIAL',
    opcoes: [
      { valor: 'PLÁSTICO', emoji: '🧴', rotulo: 'PLÁSTICO' },
      { valor: 'PAPEL',    emoji: '📄', rotulo: 'PAPEL' },
      { valor: 'METAL',    emoji: '🥫', rotulo: 'METAL' },
    ],
    frasePergunta: 'Na coleta seletiva do parque, qual material vai na lixeira vermelha?',
    fraseAcerto: 'Isso! Garrafas e embalagens de plástico vão na lixeira vermelha!',
    fraseTenteDeNovo: 'Vamos pensar na coleta seletiva? O que vai na lixeira vermelha?',
    fraseRevela: 'É o plástico! A lixeira vermelha é para reciclar plástico.',
  },
  {
    id: 'parque-lixeira-verde',
    resposta: 'VIDRO',
    tituloAntes: 'NA LIXEIRA VERDE A GENTE RECICLA',
    tituloDestaque: 'QUAL MATERIAL',
    opcoes: [
      { valor: 'VIDRO',    emoji: '🫙', rotulo: 'VIDRO' },
      { valor: 'PLÁSTICO', emoji: '🧴', rotulo: 'PLÁSTICO' },
      { valor: 'PAPEL',    emoji: '📄', rotulo: 'PAPEL' },
    ],
    frasePergunta: 'Na coleta seletiva do parque, qual material vai na lixeira verde?',
    fraseAcerto: 'Muito bem! Potes e garrafas de vidro vão na lixeira verde!',
    fraseTenteDeNovo: 'Vamos lembrar das cores da reciclagem? O que vai na verde?',
    fraseRevela: 'É o vidro! A lixeira verde é para reciclar vidro.',
  },
]);

let ultimoParque67 = null;
let ultimoParque810 = null;

/** Pergunta do PARQUE calibrada por faixa etária (Bloco 7). */
function sortearPerguntaArvores(lugar, faixa = '3-5') {
  const faixaAtiva = normalizarFaixaEtaria(faixa);

  if (faixaAtiva === '6-7') {
    const q =
      sortearItem(ECOLOGIA_PARQUE_6_7.filter((x) => x.id !== ultimoParque67)) ??
      ECOLOGIA_PARQUE_6_7[0];
    ultimoParque67 = q.id;
    return {
      lugar,
      faixa: '6-7',
      habilidade: 'cienciasVida',
      resposta: q.resposta,
      tituloAntes: q.tituloAntes,
      tituloDestaque: q.tituloDestaque,
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes: embaralhar(q.opcoes),
      dica: 'MOSTRA PRO ÓRBI!',
      descoberta: { categoria: 'lugares', id: 'PARQUE' },
      frasePergunta: q.frasePergunta,
      fraseAcerto: q.fraseAcerto,
      fraseTenteDeNovo: q.fraseTenteDeNovo,
      fraseRevela: q.fraseRevela,
    };
  }

  if (faixaAtiva === '8-10') {
    const q =
      sortearItem(RECICLAGEM_PARQUE_8_10.filter((x) => x.id !== ultimoParque810)) ??
      RECICLAGEM_PARQUE_8_10[0];
    ultimoParque810 = q.id;
    return {
      lugar,
      faixa: '8-10',
      habilidade: 'cienciasVida',
      resposta: q.resposta,
      tituloAntes: q.tituloAntes,
      tituloDestaque: q.tituloDestaque,
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes: embaralhar(q.opcoes),
      dica: 'CUIDANDO DO MEIO AMBIENTE!',
      descoberta: { categoria: 'lugares', id: 'PARQUE' },
      frasePergunta: q.frasePergunta,
      fraseAcerto: q.fraseAcerto,
      fraseTenteDeNovo: q.fraseTenteDeNovo,
      fraseRevela: q.fraseRevela,
    };
  }

  const n = CANTEIRO.arvores.length;
  const opcoes = embaralhar([n - 1, n, n + 1]).map((v) => ({
    valor: String(v),
    emoji: null, // sem emoji → número grande (padrão PADARIA)
    rotulo: String(v),
  }));

  return {
    lugar,
    faixa: '3-5',
    habilidade: 'contagem',
    resposta: String(n),
    tituloAntes: 'QUANTAS ÁRVORES TEM NO CANTEIRO?',
    tituloDestaque: '',
    tituloDepois: '',
    mostra: null, // o mostra é o MUNDO: o canteiro na tela
    opcoes,
    dica: 'CONTE AS ÁRVORES DO CANTEIRO!',
    descoberta: { categoria: 'contagens', id: String(n) },
    frasePergunta: 'Quantas árvores tem no canteiro do parque? Vamos contar?',
    // número por extenso (árvore é feminino: "duas", se um dia forem duas);
    // no formato da PADARIA: sem elogio e sem repetir o número
    fraseAcerto: `Isso! São ${porExtenso(n, FEMININO)} árvores!`,
    // não vaza a resposta: a dica é contar de novo
    fraseTenteDeNovo: 'Hmm, vamos contar de novo?',
    fraseRevela: `São ${porExtenso(n, FEMININO)} árvores.`,
  };
}

// ============================ ESTÁDIO ==================================
// Bandeiras dos PAÍSES DO MUNDO (geografia — Frente 6). Banco e curadoria
// em paises.js; desenhos em components/Bandeira.jsx (cartas usam o campo
// `bandeira` — emoji de bandeira não renderiza no Windows, conferido
// empiricamente). GUARD-RAIL DE IP: bandeiras e nomes de países SOMENTE;
// "Copa" não aparece em nenhuma string (tema: países do mundo).

let ultimoPaisPerguntado = null;

// Duas bandeiras são confundíveis se colidem em QUALQUER eixo: mesmo GRUPO
// de COR ou mesma ESTRUTURA (esqueleto). estrutura null = forma única, não
// colide com ninguém. Eixos ortogonais de propósito (ver paises.js): um rótulo
// só não capturava cor E forma — França/México (tricolores verticais) escapavam.
const colide = (a, b) =>
  a.cor === b.cor || (a.estrutura != null && a.estrutura === b.estrutura);

/** Pergunta de bandeira: 1 certa + 2 distratoras de cor E estrutura distintas. */
const CONTINENTE_POR_PAIS = Object.freeze({
  BRASIL:    { titulo: 'AMÉRICA DO SUL',   em: 'na América do Sul' },
  ARGENTINA: { titulo: 'AMÉRICA DO SUL',   em: 'na América do Sul' },
  'FRANÇA':  { titulo: 'EUROPA',           em: 'na Europa' },
  ESPANHA:   { titulo: 'EUROPA',           em: 'na Europa' },
  'JAPÃO':   { titulo: 'ÁSIA',             em: 'na Ásia' },
  SENEGAL:   { titulo: 'ÁFRICA',           em: 'na África' },
  GANA:      { titulo: 'ÁFRICA',           em: 'na África' },
  'MÉXICO':  { titulo: 'AMÉRICA DO NORTE', em: 'na América do Norte' },
  'CANADÁ':  { titulo: 'AMÉRICA DO NORTE', em: 'na América do Norte' },
  EUA:       { titulo: 'AMÉRICA DO NORTE', em: 'na América do Norte' },
  ALEMANHA:  { titulo: 'EUROPA',           em: 'na Europa' },
  PORTUGAL:  { titulo: 'EUROPA',           em: 'na Europa' },
});

function escolherDistratorasSemColisao(pool) {
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      if (!colide(pool[i], pool[j])) {
        return [pool[i], pool[j]];
      }
    }
  }
  return pool.slice(0, 2);
}

/** Pergunta de bandeira calibrada por faixa etária (Bloco 6). */
function sortearPerguntaBandeira(lugar, faixa = '3-5') {
  const certo =
    sortearItem(PAISES.filter((p) => p.slug !== ultimoPaisPerguntado)) ??
    PAISES[0];
  ultimoPaisPerguntado = certo.slug;

  const faixaAtiva = normalizarFaixaEtaria(faixa);
  const contCerto = CONTINENTE_POR_PAIS[certo.slug];

  if (faixaAtiva === '8-10' && contCerto) {
    const poolOutrosContinentes = embaralhar(
      PAISES.filter(
        (p) =>
          p.slug !== certo.slug &&
          !colide(p, certo) &&
          CONTINENTE_POR_PAIS[p.slug]?.titulo !== contCerto.titulo
      )
    );
    const distratoras = escolherDistratorasSemColisao(poolOutrosContinentes);
    const opcoes = embaralhar([certo, ...distratoras]).map((p) => ({
      valor: p.slug,
      emoji: null,
      bandeira: p.slug,
      rotulo: p.slug,
      ariaLabel: p.slug,
    }));

    return {
      lugar,
      faixa: '8-10',
      habilidade: 'geografia',
      resposta: certo.slug,
      tituloAntes: 'QUAL DESTES PAÍSES FICA EM',
      tituloDestaque: contCerto.titulo,
      tituloDepois: '?',
      mostra: null,
      opcoes,
      dica: 'CONECTE O PAÍS AO SEU CONTINENTE!',
      descoberta: { categoria: 'paises', id: certo.slug },
      frasePergunta: `Qual destes países fica ${contCerto.em}?`,
      fraseAcerto: `Acertou! ${capitalizar(certo.nomeVoz)} fica ${contCerto.em}!`,
      fraseTenteDeNovo: `Vamos pensar no mapa? Qual país fica ${contCerto.em}?`,
      fraseRevela: `É ${certo.nomeVoz}! Fica ${contCerto.em}!`,
    };
  }

  const candidatas = embaralhar(
    PAISES.filter((p) => p.slug !== certo.slug && !colide(p, certo))
  );
  const distratoras = escolherDistratorasSemColisao(candidatas);

  const opcoes = embaralhar([certo, ...distratoras]).map((p) => ({
    valor: p.slug,
    emoji: null,
    bandeira: p.slug,
    rotulo: null,
    ariaLabel: p.slug,
  }));

  if (faixaAtiva === '3-5') {
    return {
      lugar,
      faixa: '3-5',
      habilidade: 'geografia',
      resposta: certo.slug,
      tituloAntes: `QUAL BANDEIRA É ${certo.de.toUpperCase()}`,
      tituloDestaque: certo.slug,
      tituloDepois: '?',
      mostra: null,
      opcoes,
      dica: `DICA: ${certo.cores.toUpperCase()}`,
      descoberta: { categoria: 'paises', id: certo.slug },
      frasePergunta: `Qual bandeira é ${certo.de} ${certo.nomeVoz}? Dica: ela é ${certo.cores}!`,
      fraseAcerto: `Isso! A bandeira ${certo.de} ${certo.nomeVoz} é ${certo.cores}! Você conhece o mundo!`,
      fraseTenteDeNovo: `Hmm, olha as cores! ${capitalizar(certo.cores)}!`,
      fraseRevela: `É essa! A bandeira ${certo.de} ${certo.nomeVoz} é ${certo.cores}!`,
    };
  }

  return {
    lugar,
    faixa: '6-7',
    habilidade: 'geografia',
    resposta: certo.slug,
    tituloAntes: `QUAL BANDEIRA É ${certo.de.toUpperCase()}`,
    tituloDestaque: certo.slug,
    tituloDepois: '?',
    mostra: null,
    opcoes,
    dica: 'MOSTRA PRO ÓRBI!',
    descoberta: { categoria: 'paises', id: certo.slug },
    frasePergunta: `Qual bandeira é ${certo.de} ${certo.nomeVoz}?`,
    fraseAcerto: `Isso! A bandeira ${certo.de} ${certo.nomeVoz} é ${certo.cores}! Você conhece o mundo!`,
    fraseTenteDeNovo: `Hmm, vamos ver de novo? ${capitalizar(certo.nomeVoz)}!`,
    fraseRevela: `É essa! A bandeira ${certo.de} ${certo.nomeVoz} é ${certo.cores}!`,
  };
}

let ultimoClubePerguntado = null;
let proximoEstadioClube = false;

/** Pergunta de clube e região do Brasil calibrada por faixa etária (Bloco 6). */
export function sortearPerguntaClube(lugar = 'ESTÁDIO', faixa = '3-5') {
  const certo =
    sortearItem(CLUBES_BRASIL.filter((c) => c.slug !== ultimoClubePerguntado)) ??
    CLUBES_BRASIL[0];
  ultimoClubePerguntado = certo.slug;

  const faixaAtiva = normalizarFaixaEtaria(faixa);

  if (faixaAtiva === '8-10') {
    const poolOutrasRegioes = embaralhar(
      CLUBES_BRASIL.filter(
        (c) =>
          c.slug !== certo.slug &&
          !colide(c, certo) &&
          c.regiao !== certo.regiao
      )
    );
    const distratoras = escolherDistratorasSemColisao(poolOutrasRegioes);
    const opcoes = embaralhar([certo, ...distratoras]).map((c) => ({
      valor: c.slug,
      emoji: null,
      bandeira: c.slug,
      rotulo: c.slug,
      ariaLabel: c.slug,
    }));

    return {
      lugar,
      faixa: '8-10',
      habilidade: 'geografia',
      resposta: certo.slug,
      tituloAntes: 'QUAL CLUBE É DA REGIÃO',
      tituloDestaque: certo.regiao.toUpperCase(),
      tituloDepois: '?',
      mostra: null,
      opcoes,
      dica: `ESTADO: ${certo.estado.toUpperCase()}`,
      descoberta: { categoria: 'clubes', id: certo.slug },
      frasePergunta: `Qual destes clubes é da região ${certo.regiaoVoz}, ${certo.doEstado}?`,
      fraseAcerto: `Acertou! ${capitalizar(certo.artigo)} ${certo.nomeVoz} é ${certo.doEstado}, na região ${certo.regiaoVoz}!`,
      fraseTenteDeNovo: `Vamos pensar no mapa do Brasil? Qual clube é ${certo.doEstado}, na região ${certo.regiaoVoz}?`,
      fraseRevela: `É ${certo.artigo} ${certo.nomeVoz}! Fica ${certo.doEstado}, na região ${certo.regiaoVoz}!`,
    };
  }

  const candidatas = embaralhar(
    CLUBES_BRASIL.filter((c) => c.slug !== certo.slug && !colide(c, certo))
  );
  const distratoras = escolherDistratorasSemColisao(candidatas);

  const opcoes = embaralhar([certo, ...distratoras]).map((c) => ({
    valor: c.slug,
    emoji: null,
    bandeira: c.slug,
    rotulo: null,
    ariaLabel: c.slug,
  }));

  if (faixaAtiva === '3-5') {
    return {
      lugar,
      faixa: '3-5',
      habilidade: 'geografia',
      resposta: certo.slug,
      tituloAntes: `QUAL BANDEIRA É ${certo.de.toUpperCase()}`,
      tituloDestaque: certo.slug,
      tituloDepois: '?',
      mostra: null,
      opcoes,
      dica: `DICA: ${certo.cores.toUpperCase()} · ${certo.estado.toUpperCase()} · REGIÃO ${certo.regiao.toUpperCase()}`,
      descoberta: { categoria: 'clubes', id: certo.slug },
      frasePergunta: `Qual bandeira é ${certo.de} ${certo.nomeVoz}? Dica: é ${certo.cores}!`,
      fraseAcerto: `Isso! ${capitalizar(certo.artigo)} ${certo.nomeVoz} é ${certo.cores}, ${certo.doEstado}, na região ${certo.regiaoVoz}!`,
      fraseTenteDeNovo: `Hmm, olha as cores! ${capitalizar(certo.cores)}!`,
      fraseRevela: `É essa! ${capitalizar(certo.artigo)} ${certo.nomeVoz} é ${certo.cores}, ${certo.doEstado}, na região ${certo.regiaoVoz}!`,
    };
  }

  return {
    lugar,
    faixa: '6-7',
    habilidade: 'geografia',
    resposta: certo.slug,
    tituloAntes: `QUAL BANDEIRA É ${certo.de.toUpperCase()}`,
    tituloDestaque: certo.slug,
    tituloDepois: '?',
    mostra: null,
    opcoes,
    dica: `${certo.estado.toUpperCase()} · REGIÃO ${certo.regiao.toUpperCase()}`,
    descoberta: { categoria: 'clubes', id: certo.slug },
    frasePergunta: `Qual bandeira é ${certo.de} ${certo.nomeVoz}? Esse time é ${certo.doEstado}, na região ${certo.regiaoVoz}!`,
    fraseAcerto: `Isso! ${capitalizar(certo.artigo)} ${certo.nomeVoz} é ${certo.cores}, ${certo.doEstado}, na região ${certo.regiaoVoz}!`,
    fraseTenteDeNovo: `Hmm, vamos ver de novo? ${capitalizar(certo.nomeVoz)}, ${certo.doEstado}!`,
    fraseRevela: `É essa! ${capitalizar(certo.artigo)} ${certo.nomeVoz} é ${certo.cores}, ${certo.doEstado}, na região ${certo.regiaoVoz}!`,
  };
}

/** Alterna o ESTÁDIO entre Países do Mundo e Clubes e Regiões do Brasil. */
function sortearPerguntaEstadio(lugar, faixa = '3-5') {
  const vezDoClube = proximoEstadioClube;
  proximoEstadioClube = !proximoEstadioClube;
  return vezDoClube
    ? sortearPerguntaClube(lugar, faixa)
    : sortearPerguntaBandeira(lugar, faixa);
}

// ============================ ESCOLA ===================================
// Pergunta de referência das maçãs (2 + 3 = 5): dois agrupamentos separados
// (2 de um lado, 3 do outro), cartas 4, 5 e 6, pista e revelação por extenso
// (sem algarismos nas falas). Ativa apenas esta pergunta na ESCOLA.

export const ATIVIDADES_ESCOLA = Object.freeze([
  function atividadeMacas(lugar) {
    const opcoes = embaralhar([4, 5, 6]).map((v) => ({
      valor: String(v),
      emoji: null,
      rotulo: String(v),
    }));
    return {
      idAtividade: 'escola-macas',
      lugar,
      habilidade: 'contagem',
      resposta: '5',
      tituloAntes: 'HAVIA 2 MAÇÃS E CHEGARAM MAIS 3. QUANTAS FICARAM?',
      tituloDestaque: '',
      tituloDepois: '',
      mostra: { emoji: '🍎', grupos: [2, 3] },
      opcoes,
      dica: 'CONTE AS DUAS E CONTINUE CONTANDO AS QUE CHEGARAM.',
      descoberta: { categoria: 'contagens', id: '5' },
      frasePergunta: 'Havia duas maçãs. Chegaram mais três. Quantas ficaram?',
      fraseAcerto: 'Isso! Duas e mais três são cinco maçãs!',
      fraseTenteDeNovo: 'Conte as duas e continue contando as que chegaram.',
      fraseRevela: 'Duas e mais três são cinco maçãs.',
    };
  },
  function atividadeQuadra(lugar) {
    const opcoes = embaralhar([3, 4, 5]).map((v) => ({
      valor: String(v),
      emoji: null,
      rotulo: String(v),
    }));
    return {
      idAtividade: 'escola-quadra',
      lugar,
      habilidade: 'contagem',
      resposta: '4',
      tituloAntes: 'NA QUADRA HAVIA 3 BOLAS E CHEGOU MAIS 1. QUANTAS FICARAM?',
      tituloDestaque: '',
      tituloDepois: '',
      mostra: { emoji: '⚽', grupos: [3, 1] },
      opcoes,
      dica: 'CONTE AS TRÊS BOLAS E SOME A QUE CHEGOU.',
      descoberta: { categoria: 'contagens', id: '4' },
      frasePergunta: 'Na quadra havia três bolas e chegou mais uma. Quantas ficaram?',
      fraseAcerto: 'Isso! Três e mais uma são quatro bolas!',
      fraseTenteDeNovo: 'Conte as três bolas e continue contando a que chegou.',
      fraseRevela: 'Três e mais uma são quatro bolas.',
    };
  },
  function atividadeArtes(lugar) {
    const opcoes = embaralhar([
      { valor: 'SOL', emoji: '☀️', rotulo: 'SOL' },
      { valor: 'LIVRO', emoji: '📘', rotulo: 'LIVRO' },
      { valor: 'RÉGUA', emoji: '📏', rotulo: 'RÉGUA' },
    ]);
    return {
      idAtividade: 'escola-artes',
      lugar,
      habilidade: 'cores',
      resposta: 'SOL',
      tituloAntes: 'NA AULA DE ARTES, QUAL DESSES É',
      tituloDestaque: 'REDONDO',
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'OLHE BEM A FORMA DE CADA DESENHO!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Na aula de artes, qual desses desenhos é redondo?',
      fraseAcerto: 'Isso! O sol é redondo!',
      fraseTenteDeNovo: 'Olhe bem a forma de cada desenho. Qual é redondinho?',
      fraseRevela: 'O sol é redondo.',
    };
  },
  function atividadeLetras(lugar) {
    const opcoes = embaralhar([
      { valor: 'LÁPIS', emoji: '✏️', rotulo: 'LÁPIS' },
      { valor: 'MOCHILA', emoji: '🎒', rotulo: 'MOCHILA' },
      { valor: 'CADERNO', emoji: '📓', rotulo: 'CADERNO' },
    ]);
    return {
      idAtividade: 'escola-letras',
      lugar,
      habilidade: 'leituraGlobal',
      resposta: 'LÁPIS',
      tituloAntes: 'QUAL MATERIAL COMEÇA COM A LETRA',
      tituloDestaque: 'L',
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'FALE O NOME BEM DEVAGAR!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Qual material da escola começa com a letra l?',
      fraseAcerto: 'Isso! Lápis começa com a letra l!',
      fraseTenteDeNovo: 'Fale o nome de cada um bem devagar. Qual começa com l?',
      fraseRevela: 'Lápis começa com a letra l.',
    };
  },
]);

export const ATIVIDADES_ESCOLA_6_7 = Object.freeze([
  function atividadeSoma67A(lugar) {
    const opcoes = embaralhar([6, 7, 8]).map((v) => ({ valor: String(v), emoji: null, rotulo: String(v) }));
    return {
      idAtividade: 'escola-67-soma-lapis',
      lugar,
      faixa: '6-7',
      habilidade: 'adicao',
      resposta: '7',
      tituloAntes: 'NO ESTOJO HAVIA 4 LÁPIS E CHEGARAM MAIS 3. QUANTOS FICARAM?',
      tituloDestaque: '',
      tituloDepois: '',
      mostra: { emoji: '✏️', grupos: [4, 3] },
      opcoes,
      dica: 'JUNTE OS DOIS GRUPOS DE LÁPIS!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'No estojo havia quatro lápis e chegaram mais três. Quantos ficaram?',
      fraseAcerto: 'Isso! Quatro mais três são sete lápis!',
      fraseTenteDeNovo: 'Vamos contar os quatro e continuar contando os três que chegaram?',
      fraseRevela: 'Quatro mais três são sete lápis.',
    };
  },
  function atividadeSoma67B(lugar) {
    const opcoes = embaralhar([7, 8, 9]).map((v) => ({ valor: String(v), emoji: null, rotulo: String(v) }));
    return {
      idAtividade: 'escola-67-soma-livros',
      lugar,
      faixa: '6-7',
      habilidade: 'adicao',
      resposta: '8',
      tituloAntes: 'NA ESTANTE HAVIA 5 LIVROS E CHEGARAM MAIS 3. QUANTOS FICARAM?',
      tituloDestaque: '',
      tituloDepois: '',
      mostra: { emoji: '📘', grupos: [5, 3] },
      opcoes,
      dica: 'COMECE NO CINCO E CONTE MAIS TRÊS!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Na estante havia cinco livros e chegaram mais três. Quantos ficaram?',
      fraseAcerto: 'Muito bem! Cinco mais três são oito livros!',
      fraseTenteDeNovo: 'Comece no cinco e conte mais três livros.',
      fraseRevela: 'Cinco mais três são oito livros.',
    };
  },
  function atividadeLetra67(lugar) {
    const opcoes = embaralhar([
      { valor: 'CADERNO', emoji: '📓', rotulo: 'CADERNO' },
      { valor: 'RÉGUA',   emoji: '📏', rotulo: 'RÉGUA' },
      { valor: 'MOCHILA', emoji: '🎒', rotulo: 'MOCHILA' },
    ]);
    return {
      idAtividade: 'escola-67-letra-c',
      lugar,
      faixa: '6-7',
      habilidade: 'leituraGlobal',
      resposta: 'CADERNO',
      tituloAntes: 'QUAL MATERIAL COMEÇA COM A LETRA',
      tituloDestaque: 'C',
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'OLHE A PRIMEIRA LETRA DE CADA PALAVRA!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Qual material da escola começa com a letra c?',
      fraseAcerto: 'Isso! Caderno começa com a letra c!',
      fraseTenteDeNovo: 'Olhe a primeira letra de cada palavra. Qual começa com c?',
      fraseRevela: 'Caderno começa com a letra c.',
    };
  },
  function atividadeForma67(lugar) {
    const opcoes = embaralhar([
      { valor: 'LIVRO', emoji: '📘', rotulo: 'LIVRO' },
      { valor: 'BOLA',  emoji: '⚽', rotulo: 'BOLA' },
      { valor: 'SOL',   emoji: '☀️', rotulo: 'SOL' },
    ]);
    return {
      idAtividade: 'escola-67-retangulo',
      lugar,
      faixa: '6-7',
      habilidade: 'cores',
      resposta: 'LIVRO',
      tituloAntes: 'QUAL DESSES TEM FORMATO DE',
      tituloDestaque: 'RETÂNGULO',
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'PROCURE OS QUATRO CANTINHOS!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Qual desses objetos tem formato de retângulo?',
      fraseAcerto: 'Isso! O livro tem formato de retângulo!',
      fraseTenteDeNovo: 'Olhe bem os cantinhos de cada desenho. Qual é um retângulo?',
      fraseRevela: 'O livro tem formato de retângulo.',
    };
  },
]);

export const ATIVIDADES_ESCOLA_8_10 = Object.freeze([
  function atividadeSub810A(lugar) {
    const opcoes = embaralhar([4, 5, 6]).map((v) => ({ valor: String(v), emoji: null, rotulo: String(v) }));
    return {
      idAtividade: 'escola-810-sub-lapis',
      lugar,
      faixa: '8-10',
      habilidade: 'adicao',
      resposta: '5',
      tituloAntes: 'TINHA 9 LÁPIS E EMPRESTOU 4. QUANTOS FICARAM?',
      tituloDestaque: '',
      tituloDepois: '',
      mostra: null,
      opcoes,
      dica: 'TIRE QUATRO DE NOVE!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Você tinha nove lápis e emprestou quatro para um amigo. Quantos ficaram?',
      fraseAcerto: 'Acertou! Nove menos quatro são cinco lápis!',
      fraseTenteDeNovo: 'Vamos pensar juntos? Se tirarmos quatro de nove, quanto sobra?',
      fraseRevela: 'Nove menos quatro são cinco lápis.',
    };
  },
  function atividadeDobro810(lugar) {
    const opcoes = embaralhar([6, 8, 10]).map((v) => ({ valor: String(v), emoji: null, rotulo: String(v) }));
    return {
      idAtividade: 'escola-810-dobro',
      lugar,
      faixa: '8-10',
      habilidade: 'adicao',
      resposta: '8',
      tituloAntes: 'QUAL É O DOBRO DE 4 CADERNOS?',
      tituloDestaque: '',
      tituloDepois: '',
      mostra: { emoji: '📓', grupos: [4, 4] },
      opcoes,
      dica: 'DOBRO É SOMAR O NÚMERO COM ELE MESMO!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Qual é o dobro de quatro cadernos?',
      fraseAcerto: 'Isso! Quatro mais quatro são oito cadernos!',
      fraseTenteDeNovo: 'O dobro de quatro é quatro mais quatro. Quanto dá?',
      fraseRevela: 'O dobro de quatro são oito cadernos.',
    };
  },
  function atividadeSub810B(lugar) {
    const opcoes = embaralhar([6, 7, 8]).map((v) => ({ valor: String(v), emoji: null, rotulo: String(v) }));
    return {
      idAtividade: 'escola-810-sub-giz',
      lugar,
      faixa: '8-10',
      habilidade: 'adicao',
      resposta: '7',
      tituloAntes: 'NA CAIXA HAVIA 10 GIZES E USARAM 3. QUANTOS SOBRARAM?',
      tituloDestaque: '',
      tituloDepois: '',
      mostra: null,
      opcoes,
      dica: 'CONTE DE TRÊS ATÉ CHEGAR NO DEZ!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Na caixa havia dez gizes e usaram três na lousa. Quantos sobraram?',
      fraseAcerto: 'Muito bem! Dez menos três são sete gizes!',
      fraseTenteDeNovo: 'Se tínhamos dez e usamos três, quantos ainda ficam na caixa?',
      fraseRevela: 'Dez menos três são sete gizes.',
    };
  },
  function atividadeDicionario810(lugar) {
    const opcoes = embaralhar([
      { valor: 'DICIONÁRIO', emoji: '📖', rotulo: 'DICIONÁRIO' },
      { valor: 'COMPASSO',   emoji: '🧭', rotulo: 'COMPASSO' },
      { valor: 'APONTADOR',  emoji: '✏️', rotulo: 'APONTADOR' },
    ]);
    return {
      idAtividade: 'escola-810-dicionario',
      lugar,
      faixa: '8-10',
      habilidade: 'leituraGlobal',
      resposta: 'DICIONÁRIO',
      tituloAntes: 'ONDE PROCURAMOS O',
      tituloDestaque: 'SIGNIFICADO DAS PALAVRAS',
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'ELE ORGANIZA AS PALAVRAS DE A A Z!',
      descoberta: { categoria: 'lugares', id: 'ESCOLA' },
      frasePergunta: 'Onde procuramos o significado de uma palavra nova na escola?',
      fraseAcerto: 'Acertou! No dicionário encontramos o significado das palavras!',
      fraseTenteDeNovo: 'Qual livro organiza as palavras em ordem alfabética para explicar o que significam?',
      fraseRevela: 'É no dicionário! Ele explica o significado das palavras.',
    };
  },
]);

const INDICE_ESCOLA = { '3-5': 0, '6-7': 0, '8-10': 0 };

function sortearPerguntaEscola(lugar, faixa = '3-5') {
  const faixaAtiva = normalizarFaixaEtaria(faixa);
  const banco =
    faixaAtiva === '8-10'
      ? ATIVIDADES_ESCOLA_8_10
      : faixaAtiva === '6-7'
        ? ATIVIDADES_ESCOLA_6_7
        : ATIVIDADES_ESCOLA;
  const idx = INDICE_ESCOLA[faixaAtiva];
  INDICE_ESCOLA[faixaAtiva] = (idx + 1) % banco.length;
  const q = banco[idx](lugar);
  return q.faixa ? q : { ...q, faixa: faixaAtiva };
}

// ============================= PIZZA ===================================
// Formas (3-5), divisão intuitiva de fatias (6-7) e metade/sobra (8-10).
const PIZZA_3_5 = Object.freeze([
  {
    id: 'pizza-redonda',
    habilidade: 'cores',
    resposta: 'REDONDA',
    tituloAntes: 'A PIZZA INTEIRA TEM FORMA',
    tituloDestaque: 'DE QUAL DESENHO',
    opcoes: [
      { valor: 'REDONDA',   emoji: '⭕', rotulo: 'REDONDA' },
      { valor: 'QUADRADA',  emoji: '🟦', rotulo: 'QUADRADA' },
      { valor: 'ESTRELA',   emoji: '⭐', rotulo: 'ESTRELA' },
    ],
    frasePergunta: 'Quando a pizza sai inteirinha do forno, qual é a forma dela?',
    fraseAcerto: 'Isso! A pizza inteira é redonda!',
    fraseTenteDeNovo: 'Olha o formato da pizza inteira. Ela parece um círculo!',
    fraseRevela: 'A pizza inteira é redonda.',
  },
  {
    id: 'pizza-fatia',
    habilidade: 'cores',
    resposta: 'TRIÂNGULO',
    tituloAntes: 'A FATIA DE PIZZA PARECE UM',
    tituloDestaque: 'QUAL FORMATO',
    opcoes: [
      { valor: 'TRIÂNGULO', emoji: '🔺', rotulo: 'TRIÂNGULO' },
      { valor: 'CÍRCULO',   emoji: '⚪', rotulo: 'CÍRCULO' },
      { valor: 'QUADRADO',  emoji: '🟩', rotulo: 'QUADRADO' },
    ],
    frasePergunta: 'Quando cortamos uma fatia de pizza, ela parece qual formato?',
    fraseAcerto: 'Muito bem! A fatia de pizza parece um triângulo!',
    fraseTenteDeNovo: 'Olha a pontinha da fatia de pizza. Qual forma tem três pontas?',
    fraseRevela: 'A fatia de pizza parece um triângulo.',
  },
  {
    id: 'pizza-tomate',
    habilidade: 'cores',
    resposta: 'TOMATE',
    tituloAntes: 'O MOLHO VERMELHO DA PIZZA É FEITO DE',
    tituloDestaque: 'QUAL INGREDIENTE',
    opcoes: [
      { valor: 'TOMATE',  emoji: '🍅', rotulo: 'TOMATE' },
      { valor: 'BANANA',  emoji: '🍌', rotulo: 'BANANA' },
      { valor: 'ALFACE',  emoji: '🥬', rotulo: 'ALFACE' },
    ],
    frasePergunta: 'De qual ingrediente vermelho é feito o molho da pizza?',
    fraseAcerto: 'Isso! O molho vermelho da pizza é feito de tomate!',
    fraseTenteDeNovo: 'Qual ingrediente vermelhinho a gente usa pra fazer molho?',
    fraseRevela: 'É o tomate! Ele faz o molho vermelho da pizza.',
  },
]);

const PIZZA_6_7 = Object.freeze([
  {
    id: 'pizza-67-4-2',
    resposta: '2',
    mostra: { emoji: '🍕', quantidade: 4 },
    opcoesNums: [1, 2, 3],
    tituloAntes: '4 FATIAS PARA 2 AMIGOS. QUANTAS PRA CADA UM?',
    frasePergunta: 'Temos quatro fatias de pizza para dividir igualmente entre dois amigos. Quantas fatias cada um ganha?',
    fraseAcerto: 'Isso! Cada amigo ganha duas fatias!',
    fraseTenteDeNovo: 'Vamos dividir as quatro fatias em duas partes iguais?',
    fraseRevela: 'Cada amigo ganha duas fatias.',
  },
  {
    id: 'pizza-67-6-2',
    resposta: '3',
    mostra: { emoji: '🍕', quantidade: 6 },
    opcoesNums: [2, 3, 4],
    tituloAntes: '6 FATIAS PARA 2 AMIGOS. QUANTAS PRA CADA UM?',
    frasePergunta: 'Temos seis fatias de pizza para dividir igualmente entre dois amigos. Quantas fatias cada um ganha?',
    fraseAcerto: 'Muito bem! Cada amigo ganha três fatias!',
    fraseTenteDeNovo: 'Se dividirmos seis fatias para duas pessoas, quantas ficam para cada?',
    fraseRevela: 'Cada amigo ganha três fatias.',
  },
  {
    id: 'pizza-67-6-3',
    resposta: '2',
    mostra: { emoji: '🍕', quantidade: 6 },
    opcoesNums: [1, 2, 3],
    tituloAntes: '6 FATIAS PARA 3 AMIGOS. QUANTAS PRA CADA UM?',
    frasePergunta: 'Temos seis fatias de pizza para dividir igualmente entre três amigos. Quantas fatias cada um ganha?',
    fraseAcerto: 'Isso! Cada um dos três amigos ganha duas fatias!',
    fraseTenteDeNovo: 'Vamos repartir seis fatias em três partes iguais?',
    fraseRevela: 'Cada amigo ganha duas fatias.',
  },
]);

const PIZZA_8_10 = Object.freeze([
  {
    id: 'pizza-810-metade-8',
    resposta: '4',
    mostra: { emoji: '🍕', quantidade: 8 },
    opcoesNums: [3, 4, 5],
    tituloAntes: 'A PIZZA TEM 8 FATIAS. QUANTAS FATIAS SÃO A METADE?',
    frasePergunta: 'Uma pizza inteira tem oito fatias. Quantas fatias formam a metade da pizza?',
    fraseAcerto: 'Acertou! A metade de oito são quatro fatias!',
    fraseTenteDeNovo: 'Metade é dividir em duas partes iguais. Quanto é a metade de oito?',
    fraseRevela: 'A metade de oito são quatro fatias.',
  },
  {
    id: 'pizza-810-sobra-8-3',
    resposta: '5',
    mostra: { emoji: '🍕', quantidade: 8 },
    opcoesNums: [4, 5, 6],
    tituloAntes: 'A PIZZA TINHA 8 FATIAS E COMEMOS 3. QUANTAS SOBRARAM?',
    frasePergunta: 'A pizza tinha oito fatias e comemos três. Quantas fatias sobraram na caixa?',
    fraseAcerto: 'Muito bem! Oito menos três são cinco fatias!',
    fraseTenteDeNovo: 'Se tinha oito fatias e tiramos três, quantas ficaram?',
    fraseRevela: 'Sobraram cinco fatias na caixa.',
  },
  {
    id: 'pizza-810-metade-6',
    resposta: '3',
    mostra: { emoji: '🍕', quantidade: 6 },
    opcoesNums: [2, 3, 4],
    tituloAntes: 'A PIZZA TEM 6 FATIAS. QUANTAS FATIAS SÃO A METADE?',
    frasePergunta: 'Uma pizza pequena tem seis fatias. Quantas fatias são a metade dela?',
    fraseAcerto: 'Isso! A metade de seis são três fatias!',
    fraseTenteDeNovo: 'Vamos dividir seis ao meio? Quanto dá?',
    fraseRevela: 'A metade de seis são três fatias.',
  },
]);

const ULTIMA_PIZZA = { '3-5': null, '6-7': null, '8-10': null };

function sortearPerguntaPizza(lugar, faixa = '3-5') {
  const faixaAtiva = normalizarFaixaEtaria(faixa);

  if (faixaAtiva === '6-7' || faixaAtiva === '8-10') {
    const banco = faixaAtiva === '8-10' ? PIZZA_8_10 : PIZZA_6_7;
    const q = sortearItem(banco.filter((x) => x.id !== ULTIMA_PIZZA[faixaAtiva])) ?? banco[0];
    ULTIMA_PIZZA[faixaAtiva] = q.id;
    const opcoes = embaralhar(q.opcoesNums).map((v) => ({
      valor: String(v),
      emoji: null,
      rotulo: String(v),
    }));
    return {
      lugar,
      faixa: faixaAtiva,
      habilidade: 'adicao',
      resposta: q.resposta,
      tituloAntes: q.tituloAntes,
      tituloDestaque: '',
      tituloDepois: '',
      mostra: q.mostra,
      opcoes,
      dica: faixaAtiva === '8-10' ? 'PENSE NAS FATIAS DA PIZZA!' : 'DIVIDA EM PARTES IGUAIS!',
      descoberta: { categoria: 'lugares', id: 'PIZZA' },
      frasePergunta: q.frasePergunta,
      fraseAcerto: q.fraseAcerto,
      fraseTenteDeNovo: q.fraseTenteDeNovo,
      fraseRevela: q.fraseRevela,
    };
  }

  const q = sortearItem(PIZZA_3_5.filter((x) => x.id !== ULTIMA_PIZZA['3-5'])) ?? PIZZA_3_5[0];
  ULTIMA_PIZZA['3-5'] = q.id;
  return {
    lugar,
    faixa: '3-5',
    habilidade: q.habilidade,
    resposta: q.resposta,
    tituloAntes: q.tituloAntes,
    tituloDestaque: q.tituloDestaque,
    tituloDepois: '?',
    destaqueNeutro: true,
    mostra: null,
    opcoes: embaralhar(q.opcoes),
    dica: 'MOSTRA PRO ÓRBI!',
    descoberta: { categoria: 'lugares', id: 'PIZZA' },
    frasePergunta: q.frasePergunta,
    fraseAcerto: q.fraseAcerto,
    fraseTenteDeNovo: q.fraseTenteDeNovo,
    fraseRevela: q.fraseRevela,
  };
}

// ============================ SHOPPING =================================
// Associação funcional no cotidiano (leitura global + rotina): 4 estações
// bem distintas do shopping, sem excesso visual nem algarismos nas falas.

export const ESTACOES_SHOPPING = Object.freeze([
  Object.freeze({
    slug: 'LIVRARIA',
    emoji: '📚',
    itemFala: 'um livro',
    itemTitulo: 'UM LIVRO',
    fraseAcerto: 'Isso! Na livraria tem livros para ler!',
    fraseRevela: 'É na livraria! Na livraria tem livros para ler!',
  }),
  Object.freeze({
    slug: 'CAFETERIA',
    emoji: '🧃',
    itemFala: 'um suco',
    itemTitulo: 'UM SUCO',
    fraseAcerto: 'Isso! Na cafeteria a gente pede suco e lanche!',
    fraseRevela: 'É na cafeteria! Na cafeteria a gente pede suco e lanche!',
  }),
  Object.freeze({
    slug: 'ROUPAS',
    emoji: '👕',
    itemFala: 'uma camiseta',
    itemTitulo: 'UMA CAMISETA',
    fraseAcerto: 'Isso! Na loja de roupas a gente escolhe camisetas!',
    fraseRevela: 'É na loja de roupas! Lá a gente escolhe camisetas!',
  }),
  Object.freeze({
    slug: 'BRINQUEDOS',
    emoji: '🧸',
    itemFala: 'um ursinho',
    itemTitulo: 'UM URSINHO',
    fraseAcerto: 'Isso! Na loja de brinquedos tem ursinhos e jogos!',
    fraseRevela: 'É na loja de brinquedos! Lá tem ursinhos e jogos!',
  }),
]);

let ultimaEstacaoShopping = null;

/** Pergunta do Shopping: associa um item do dia a dia à sua estação. */
function sortearPerguntaShopping(lugar) {
  const certa =
    sortearItem(ESTACOES_SHOPPING.filter((e) => e.slug !== ultimaEstacaoShopping)) ??
    ESTACOES_SHOPPING[0];
  ultimaEstacaoShopping = certa.slug;

  const distratoras = embaralhar(
    ESTACOES_SHOPPING.filter((e) => e.slug !== certa.slug)
  ).slice(0, 2);

  const opcoes = embaralhar([certa, ...distratoras]).map((e) => ({
    valor: e.slug,
    emoji: e.emoji,
    rotulo: e.slug,
  }));

  return {
    lugar,
    habilidade: 'leituraGlobal',
    resposta: certa.slug,
    tituloAntes: 'ONDE TEM',
    tituloDestaque: certa.itemTitulo,
    tituloDepois: '?',
    destaqueNeutro: true,
    mostra: null,
    opcoes,
    dica: 'MOSTRA PRO ÓRBI!',
    descoberta: { categoria: 'lugares', id: 'SHOPPING' },
    frasePergunta: `Onde a gente encontra ${certa.itemFala} no shopping?`,
    fraseAcerto: certa.fraseAcerto,
    fraseTenteDeNovo: `Hmm, vamos pensar de novo? Onde fica ${certa.itemFala}?`,
    fraseRevela: certa.fraseRevela,
  };
}

// ============================= SÍTIO ===================================
// Associação rural (ciências da vida): 4 elementos claros do campo —
// incluindo o cavalo do pasto e o peixe do rio visíveis em OpenSitio.

export const ELEMENTOS_SITIO = Object.freeze([
  Object.freeze({
    slug: 'CAVALO',
    emoji: '🐴',
    tituloAntes: 'QUEM VIVE',
    tituloDestaque: 'NO PASTO',
    frasePergunta: 'Quem vive no pasto do sítio?',
    fraseAcerto: 'Isso! O cavalo vive no pasto do sítio!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Quem vive no pasto?',
    fraseRevela: 'É o cavalo! O cavalo vive no pasto do sítio!',
  }),
  Object.freeze({
    slug: 'PEIXE',
    emoji: '🐟',
    tituloAntes: 'QUEM NADA',
    tituloDestaque: 'NO RIO',
    frasePergunta: 'Quem nada no rio do sítio?',
    fraseAcerto: 'Isso! O peixe nada na água do rio!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Quem nada no rio?',
    fraseRevela: 'É o peixe! O peixe nada na água do rio!',
  }),
  Object.freeze({
    slug: 'ABELHA',
    emoji: '🐝',
    tituloAntes: 'QUEM FAZ',
    tituloDestaque: 'MEL',
    frasePergunta: 'Quem faz mel nas flores do sítio?',
    fraseAcerto: 'Isso! A abelha faz mel pertinho das flores!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Quem faz mel?',
    fraseRevela: 'É a abelha! A abelha faz mel pertinho das flores!',
  }),
  Object.freeze({
    slug: 'GALINHA',
    emoji: '🐔',
    tituloAntes: 'QUEM BOTA',
    tituloDestaque: 'OVO',
    frasePergunta: 'Quem bota ovo no sítio?',
    fraseAcerto: 'Isso! A galinha bota ovo no sítio!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Quem bota ovo?',
    fraseRevela: 'É a galinha! A galinha bota ovo no sítio!',
  }),
]);

let ultimoElementoSitio = null;

/** Pergunta do Sítio: associa cada animal ao seu lugar ou papel no campo. */
function sortearPerguntaSitio(lugar) {
  const certo =
    sortearItem(ELEMENTOS_SITIO.filter((e) => e.slug !== ultimoElementoSitio)) ??
    ELEMENTOS_SITIO[0];
  ultimoElementoSitio = certo.slug;

  const distratoras = embaralhar(
    ELEMENTOS_SITIO.filter((e) => e.slug !== certo.slug)
  ).slice(0, 2);

  const opcoes = embaralhar([certo, ...distratoras]).map((e) => ({
    valor: e.slug,
    emoji: e.emoji,
    rotulo: e.slug,
  }));

  return {
    lugar,
    habilidade: 'cienciasVida',
    resposta: certo.slug,
    tituloAntes: certo.tituloAntes,
    tituloDestaque: certo.tituloDestaque,
    tituloDepois: '?',
    destaqueNeutro: true,
    mostra: null,
    opcoes,
    dica: 'MOSTRA PRO ÓRBI!',
    descoberta: { categoria: 'lugares', id: 'SÍTIO' },
    frasePergunta: certo.frasePergunta,
    fraseAcerto: certo.fraseAcerto,
    fraseTenteDeNovo: certo.fraseTenteDeNovo,
    fraseRevela: certo.fraseRevela,
  };
}

// =========================== BOMBEIROS =================================
export const ELEMENTOS_BOMBEIROS = Object.freeze([
  Object.freeze({
    slug: 'CAMINHÃO',
    emoji: '🚒',
    tituloAntes: 'QUEM LEVA',
    tituloDestaque: 'OS BOMBEIROS',
    frasePergunta: 'Qual veículo vermelho leva os bombeiros bem rápido?',
    fraseAcerto: 'Isso! O caminhão vermelho leva os bombeiros com sirene e escada!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Qual veículo leva os bombeiros?',
    fraseRevela: 'É o caminhão! O caminhão vermelho leva os bombeiros bem rápido!',
  }),
  Object.freeze({
    slug: 'MANGUEIRA',
    emoji: '💦',
    tituloAntes: 'O QUE JOGA',
    tituloDestaque: 'ÁGUA NO FOGO',
    frasePergunta: 'O que os bombeiros usam para jogar água e apagar o fogo?',
    fraseAcerto: 'Muito bem! A mangueira joga água forte para apagar o fogo!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? O que joga água no fogo?',
    fraseRevela: 'É a mangueira! Ela joga água para apagar o fogo!',
  }),
  Object.freeze({
    slug: 'CAPACETE',
    emoji: '⛑️',
    tituloAntes: 'O QUE PROTEGE',
    tituloDestaque: 'A CABEÇA',
    frasePergunta: 'O que o bombeiro coloca na cabeça para se proteger?',
    fraseAcerto: 'Isso mesmo! O capacete protege a cabeça do bombeiro!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? O que protege a cabeça?',
    fraseRevela: 'É o capacete! Ele protege a cabeça do bombeiro!',
  }),
  Object.freeze({
    slug: 'ESCADA',
    emoji: '🪜',
    tituloAntes: 'O QUE AJUDA',
    tituloDestaque: 'A SUBIR ALTO',
    frasePergunta: 'O que ajuda os bombeiros a alcançar lugares bem altos?',
    fraseAcerto: 'Boa! A escada comprida ajuda os bombeiros a subir bem alto!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? O que ajuda a subir alto?',
    fraseRevela: 'É a escada! Ela ajuda os bombeiros a subir bem alto!',
  }),
]);

// ============================== TREM ===================================
export const ELEMENTOS_TREM = Object.freeze([
  Object.freeze({
    slug: 'TRILHO',
    emoji: '🛤️',
    tituloAntes: 'ONDE O TREM',
    tituloDestaque: 'DESLIZA',
    frasePergunta: 'Por onde o trem desliza quando sai da estação?',
    fraseAcerto: 'Isso! O trem desliza certinho sobre os trilhos de ferro!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Onde o trem anda?',
    fraseRevela: 'É no trilho! O trem desliza pelos trilhos de ferro!',
  }),
  Object.freeze({
    slug: 'RELÓGIO',
    emoji: '🕒',
    tituloAntes: 'O QUE MOSTRA',
    tituloDestaque: 'A HORA',
    frasePergunta: 'O que fica na estação mostrando a hora do trem chegar?',
    fraseAcerto: 'Acertou! O relógio da estação mostra a hora certinha da viagem!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? O que mostra a hora?',
    fraseRevela: 'É o relógio! Ele mostra a hora do trem chegar!',
  }),
  Object.freeze({
    slug: 'BILHETE',
    emoji: '🎫',
    tituloAntes: 'O QUE MOSTRA',
    tituloDestaque: 'PRA EMBARCAR',
    frasePergunta: 'O que o passageiro mostra para embarcar no trem?',
    fraseAcerto: 'Muito bem! O bilhete garante o lugar no vagão do trem!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? O que a gente mostra pra entrar no trem?',
    fraseRevela: 'É o bilhete! O passageiro mostra o bilhete para embarcar!',
  }),
  Object.freeze({
    slug: 'MALA',
    emoji: '🧳',
    tituloAntes: 'ONDE LEVA',
    tituloDestaque: 'AS ROUPAS',
    frasePergunta: 'Onde a gente guarda as roupas para viajar de trem?',
    fraseAcerto: 'Isso mesmo! Na mala a gente guarda roupas e objetos da viagem!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Onde guardamos as roupas da viagem?',
    fraseRevela: 'É a mala! Na mala a gente leva as roupas da viagem!',
  }),
]);

// ============================== MUSEU ==================================
export const ELEMENTOS_MUSEU = Object.freeze([
  Object.freeze({
    slug: 'DINOSSAURO',
    emoji: '🦕',
    tituloAntes: 'QUAL GIGANTE',
    tituloDestaque: 'ANTIGO TEM AQUI',
    frasePergunta: 'Qual animal gigante de muito tempo atrás aparece nos fósseis do museu?',
    fraseAcerto: 'Uau! Os fósseis de dinossauro contam histórias de muito tempo atrás!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Qual animal gigante aparece nos fósseis?',
    fraseRevela: 'É o dinossauro! Os fósseis dele ficam guardados no museu!',
  }),
  Object.freeze({
    slug: 'QUADRO',
    emoji: '🖼️',
    tituloAntes: 'O QUE FICA',
    tituloDestaque: 'NA PAREDE',
    frasePergunta: 'O que o artista pinta para ficar pendurado na parede do museu?',
    fraseAcerto: 'Isso! Os quadros mostram cores, paisagens e histórias pintadas à mão!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? O que fica pendurado na parede?',
    fraseRevela: 'É o quadro! Os quadros ficam em exposição nas paredes do museu!',
  }),
  Object.freeze({
    slug: 'ESCULTURA',
    emoji: '🗿',
    tituloAntes: 'QUAL OBRA FICA',
    tituloDestaque: 'NO PEDESTAL',
    frasePergunta: 'Qual obra de arte moldada em pedra fica em cima do pedestal?',
    fraseAcerto: 'Muito bem! A escultura pode ser vista de todos os lados no museu!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Qual obra de arte fica no pedestal?',
    fraseRevela: 'É a escultura! Ela fica em cima do pedestal no museu!',
  }),
  Object.freeze({
    slug: 'COROA',
    emoji: '👑',
    tituloAntes: 'O QUE OS REIS',
    tituloDestaque: 'USAVAM',
    frasePergunta: 'Qual objeto antigo e brilhante os reis usavam na cabeça?',
    fraseAcerto: 'Acertou! A coroa antiga conta histórias de reinos bem distantes!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? O que os reis usavam na cabeça?',
    fraseRevela: 'É a coroa! Ela fica protegida nas vitrines do museu!',
  }),
]);

// ============================ AEROPORTO ================================
export const ELEMENTOS_AEROPORTO = Object.freeze([
  Object.freeze({
    slug: 'AVIÃO',
    emoji: '✈️',
    tituloAntes: 'O QUE DECOLA',
    tituloDestaque: 'PRO CÉU',
    frasePergunta: 'O que corre pela pista do aeroporto e voa lá no céu?',
    fraseAcerto: 'Isso! O avião corre pela pista e levanta voo entre as nuvens!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? O que decola da pista pro céu?',
    fraseRevela: 'É o avião! Ele corre pela pista e voa pelo céu!',
  }),
  Object.freeze({
    slug: 'TORRE',
    emoji: '🗼',
    tituloAntes: 'DE ONDE GUIAM',
    tituloDestaque: 'OS VOOS',
    frasePergunta: 'Qual prédio bem alto ajuda a guiar os aviões no aeroporto?',
    fraseAcerto: 'Boa! A torre de controle observa a pista e guia cada avião!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Qual prédio alto guia os aviões?',
    fraseRevela: 'É a torre! A torre de controle guia os pousos e decolagens!',
  }),
  Object.freeze({
    slug: 'PASSAPORTE',
    emoji: '📘',
    tituloAntes: 'QUAL LIVRINHO',
    tituloDestaque: 'LEVA NO VOO',
    frasePergunta: 'Qual livrinho de viagem a gente mostra para voar para outro país?',
    fraseAcerto: 'Isso mesmo! O passaporte guarda os carimbos de cada viagem!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Qual livrinho a gente leva pra viajar longe?',
    fraseRevela: 'É o passaporte! Ele identifica quem viaja para outros países!',
  }),
  Object.freeze({
    slug: 'PILOTO',
    emoji: '🧑‍✈️',
    tituloAntes: 'QUEM COMANDA',
    tituloDestaque: 'O AVIÃO',
    frasePergunta: 'Quem comanda o avião lá na cabine para a viagem ser segura?',
    fraseAcerto: 'Muito bem! O piloto comanda o avião do início ao fim do voo!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Quem comanda o avião na cabine?',
    fraseRevela: 'É o piloto! Ele comanda o avião com muita atenção!',
  }),
]);

const ULTIMO_FASE2 = { BOMBEIROS: null, TREM: null, MUSEU: null, AEROPORTO: null };

function criarGeradorFase2(idLugar, elementos, habilidade) {
  return function sortearPerguntaFase2(lugar) {
    const certo =
      sortearItem(elementos.filter((e) => e.slug !== ULTIMO_FASE2[idLugar])) ??
      elementos[0];
    ULTIMO_FASE2[idLugar] = certo.slug;

    const distratoras = embaralhar(
      elementos.filter((e) => e.slug !== certo.slug)
    ).slice(0, 2);

    const opcoes = embaralhar([certo, ...distratoras]).map((e) => ({
      valor: e.slug,
      emoji: e.emoji,
      rotulo: e.slug,
    }));

    return {
      lugar,
      habilidade,
      resposta: certo.slug,
      tituloAntes: certo.tituloAntes,
      tituloDestaque: certo.tituloDestaque,
      tituloDepois: '?',
      destaqueNeutro: true,
      mostra: null,
      opcoes,
      dica: 'MOSTRA PRO ÓRBI!',
      descoberta: { categoria: 'lugares', id: idLugar },
      frasePergunta: certo.frasePergunta,
      fraseAcerto: certo.fraseAcerto,
      fraseTenteDeNovo: certo.fraseTenteDeNovo,
      fraseRevela: certo.fraseRevela,
    };
  };
}

const sortearPerguntaBombeiros = criarGeradorFase2('BOMBEIROS', ELEMENTOS_BOMBEIROS, 'leituraGlobal');
const sortearPerguntaTrem = criarGeradorFase2('TREM', ELEMENTOS_TREM, 'leituraGlobal');
const sortearPerguntaMuseu = criarGeradorFase2('MUSEU', ELEMENTOS_MUSEU, 'cienciasVida');
const sortearPerguntaAeroporto = criarGeradorFase2('AEROPORTO', ELEMENTOS_AEROPORTO, 'leituraGlobal');

// ============================ ÁREA KIDS ================================
export const ELEMENTOS_AREA_KIDS = Object.freeze([
  Object.freeze({
    slug: 'PULA-PULA',
    emoji: '🤸',
    tituloAntes: 'ONDE A GENTE',
    tituloDestaque: 'PULA BEM ALTO',
    frasePergunta: 'Em qual brinquedo da área kids a gente pula bem alto?',
    fraseAcerto: 'Isso! No pula-pula a gente salta e dá muita risada!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Onde a gente pula bem alto?',
    fraseRevela: 'É o pula-pula! Nele a gente pula bem alto com segurança!',
  }),
  Object.freeze({
    slug: 'BOLINHAS',
    emoji: '🎈',
    tituloAntes: 'ONDE MERGULHA',
    tituloDestaque: 'NAS CORES',
    frasePergunta: 'Qual brinquedo cheio de bolinhas coloridas a gente mergulha para brincar?',
    fraseAcerto: 'Boa! A piscina de bolinhas é cheia de cores para mergulhar!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Qual brinquedo tem um monte de bolinhas?',
    fraseRevela: 'É a piscina de bolinhas! Cheia de bolinhas coloridas para brincar!',
  }),
  Object.freeze({
    slug: 'ESCORREGADOR',
    emoji: '🛝',
    tituloAntes: 'ONDE A GENTE',
    tituloDestaque: 'ESCORREGA',
    frasePergunta: 'Por qual brinquedo a gente sobe a escadinha e desce bem rapidinho?',
    fraseAcerto: 'Isso mesmo! No escorregador a gente sobe e desliza até lá embaixo!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Onde a gente desliza bem rapidinho?',
    fraseRevela: 'É o escorregador! A gente sobe a escadinha e desce deslizando!',
  }),
  Object.freeze({
    slug: 'CASTELINHO',
    emoji: '🏰',
    tituloAntes: 'ONDE INVENTA',
    tituloDestaque: 'HISTÓRIAS',
    frasePergunta: 'Qual brinquedo com torres coloridas parece um reino de faz de conta?',
    fraseAcerto: 'Uau! No castelinho a gente inventa histórias e aventuras incríveis!',
    fraseTenteDeNovo: 'Hmm, vamos pensar de novo? Qual brinquedo tem torres coloridas?',
    fraseRevela: 'É o castelinho! Nele a gente brinca de faz de conta!',
  }),
]);

const sortearPerguntaAreaKids = criarGeradorFase2('SHOPPING', ELEMENTOS_AREA_KIDS, 'leituraGlobal');

// slug do prédio → gerador de pergunta.
const GERADORES = {
  ZOO: sortearPerguntaAnimal,
  MERCADO: sortearPerguntaCorFruta,
  PADARIA: sortearPerguntaPaes,
  PARQUE: sortearPerguntaArvores,
  'ESTÁDIO': sortearPerguntaEstadio,
  ESCOLA: sortearPerguntaEscola,
  PIZZA: sortearPerguntaPizza,
  SHOPPING: sortearPerguntaShopping,
  'SÍTIO': sortearPerguntaSitio,
  BOMBEIROS: sortearPerguntaBombeiros,
  TREM: sortearPerguntaTrem,
  MUSEU: sortearPerguntaMuseu,
  AEROPORTO: sortearPerguntaAeroporto,
  AREA_KIDS: sortearPerguntaAreaKids,
};

// Invariante de montabilidade do quiz de bandeiras (mesmo espírito do contrato
// banco↔desenho do Bandeira.jsx): todo país, como alvo, precisa de ≥2 distratoras
// não confundíveis (cor E estrutura distintas) — senão o quiz não fecha 3 cartas.
// País novo que estoure isso avisa no load do dev, nunca vira quiz degradado
// silencioso. (Checa alvo↔distratora; a compatibilidade mútua do par é garantida
// em runtime pela busca exaustiva + fallback de sortearPerguntaBandeira.)
if (import.meta.env?.DEV) {
  for (const alvo of PAISES) {
    const ok = PAISES.filter((p) => p.slug !== alvo.slug && !colide(p, alvo));
    if (ok.length < 2) {
      console.warn(
        `[chegadas-vivas] ${alvo.slug}: só ${ok.length} distratora(s) não confundível(is) — quiz de bandeira não fecha 3 cartas`
      );
    }
  }
}