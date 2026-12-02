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

const ULTIMO_POR_BANCO = {};

function sortearDeBancoFaixa({ chave, banco, lugar, faixa, idLugar, habilidadePadrao, dicaPadrao }) {
  const ultimo = ULTIMO_POR_BANCO[chave] ?? null;
  const q = sortearItem(banco.filter((x) => x.id !== ultimo)) ?? banco[0];
  ULTIMO_POR_BANCO[chave] = q.id;

  const opcoes = q.opcoesNums
    ? embaralhar(q.opcoesNums).map((v) => ({ valor: String(v), emoji: null, rotulo: String(v) }))
    : embaralhar(q.opcoes);

  return {
    lugar,
    faixa,
    habilidade: q.habilidade ?? habilidadePadrao,
    resposta: q.resposta,
    tituloAntes: q.tituloAntes,
    tituloDestaque: q.tituloDestaque ?? '',
    tituloDepois: q.tituloDepois ?? (q.tituloDestaque ? '?' : ''),
    destaqueNeutro: q.destaqueNeutro ?? Boolean(q.tituloDestaque),
    mostra: q.mostra ?? null,
    opcoes,
    dica: q.dica ?? dicaPadrao,
    descoberta: { categoria: 'lugares', id: idLugar },
    frasePergunta: q.frasePergunta,
    fraseAcerto: q.fraseAcerto,
    fraseTenteDeNovo: q.fraseTenteDeNovo,
    fraseRevela: q.fraseRevela,
  };
}

const SHOPPING_6_7 = Object.freeze([
  {
    id: 'shop-67-frio',
    resposta: 'CASACO',
    tituloAntes: 'PARA UM DIA BEM FRIO, QUAL ROUPA',
    tituloDestaque: 'ESCOLHER',
    opcoes: [
      { valor: 'CASACO',  emoji: '🧥', rotulo: 'CASACO' },
      { valor: 'CHINELO', emoji: '🩴', rotulo: 'CHINELO' },
      { valor: 'REGATA',  emoji: '👕', rotulo: 'REGATA' },
    ],
    frasePergunta: 'Se lá fora está bem frio, qual roupa a gente escolhe na loja?',
    fraseAcerto: 'Isso! O casaco esquenta a gente nos dias frios!',
    fraseTenteDeNovo: 'Qual dessas roupas esquenta mais quando faz frio?',
    fraseRevela: 'É o casaco! Ele protege do frio.',
  },
  {
    id: 'shop-67-chuva',
    resposta: 'GUARDA-CHUVA',
    tituloAntes: 'PARA SAIR NA CHUVA SEM SE MOLHAR,',
    tituloDestaque: 'O QUE LEVAR',
    opcoes: [
      { valor: 'GUARDA-CHUVA', emoji: '☂️', rotulo: 'GUARDA-CHUVA' },
      { valor: 'ÓCULOS DE SOL', emoji: '🕶️', rotulo: 'ÓCULOS DE SOL' },
      { valor: 'BOLA',          emoji: '⚽', rotulo: 'BOLA' },
    ],
    frasePergunta: 'Começou a chover! O que a gente compra para não se molhar?',
    fraseAcerto: 'Muito bem! O guarda-chuva protege a gente da chuva!',
    fraseTenteDeNovo: 'O que a gente abre em cima da cabeça quando chove?',
    fraseRevela: 'É o guarda-chuva! Ele protege da chuva.',
  },
  {
    id: 'shop-67-escola',
    resposta: 'MOCHILA',
    tituloAntes: 'PARA CARREGAR OS CADERNOS,',
    tituloDestaque: 'O QUE COMPRAR',
    opcoes: [
      { valor: 'MOCHILA', emoji: '🎒', rotulo: 'MOCHILA' },
      { valor: 'PATINS',  emoji: '🛼', rotulo: 'PATINS' },
      { valor: 'BONÉ',    emoji: '🧢', rotulo: 'BONÉ' },
    ],
    frasePergunta: 'O que a gente escolhe no shopping para carregar os cadernos da escola?',
    fraseAcerto: 'Isso! Na mochila cabem os cadernos e o estojo!',
    fraseTenteDeNovo: 'Onde a gente guarda os cadernos para levar nas costas?',
    fraseRevela: 'É a mochila! Ela leva os cadernos com facilidade.',
  },
]);

const SHOPPING_8_10 = Object.freeze([
  {
    id: 'shop-810-troco-10-7',
    habilidade: 'adicao',
    resposta: '3',
    opcoesNums: [2, 3, 4],
    tituloAntes: 'VOCÊ TEM 10 MOEDAS E GASTA 7. QUANTO SOBRA DE TROCO?',
    dica: 'CONTE DE SETE ATÉ DEZ!',
    frasePergunta: 'Você tem dez moedas e compra um livro por sete moedas. Quantas moedas sobram de troco?',
    fraseAcerto: 'Acertou! Dez menos sete são três moedas de troco!',
    fraseTenteDeNovo: 'Vamos contar juntos? De sete até chegar em dez, faltam quantas moedas?',
    fraseRevela: 'Sobram três moedas de troco.',
  },
  {
    id: 'shop-810-troco-10-4',
    habilidade: 'adicao',
    resposta: '6',
    opcoesNums: [5, 6, 7],
    tituloAntes: 'VOCÊ TEM 10 MOEDAS E GASTA 4. QUANTO SOBRA DE TROCO?',
    dica: 'TIRE QUATRO DE DEZ!',
    frasePergunta: 'Você tem dez moedas e paga quatro moedas num suco. Quantas moedas sobram de troco?',
    fraseAcerto: 'Muito bem! Dez menos quatro são seis moedas de troco!',
    fraseTenteDeNovo: 'Se tirarmos quatro de dez moedas, quantas ainda ficam com você?',
    fraseRevela: 'Sobram seis moedas de troco.',
  },
  {
    id: 'shop-810-soma-3-5',
    habilidade: 'adicao',
    resposta: '8',
    opcoesNums: [7, 8, 9],
    tituloAntes: 'UM SUCO CUSTA 3 MOEDAS E UM LIVRO 5. QUANTO DÁ AO TODO?',
    dica: 'SOME OS DOIS PREÇOS!',
    frasePergunta: 'Um suco custa três moedas e um livrinho custa cinco moedas. Quanto você paga pelos dois juntos?',
    fraseAcerto: 'Isso! Três mais cinco são oito moedas ao todo!',
    fraseTenteDeNovo: 'Vamos somar os dois preços? Três moedas mais cinco moedas.',
    fraseRevela: 'Os dois juntos custam oito moedas.',
  },
]);

let ultimaEstacaoShopping = null;

/** Pergunta do Shopping calibrada por faixa etária (Bloco 8). */
function sortearPerguntaShopping(lugar, faixa = '3-5') {
  const faixaAtiva = normalizarFaixaEtaria(faixa);

  if (faixaAtiva === '6-7') {
    return sortearDeBancoFaixa({
      chave: 'SHOPPING:6-7',
      banco: SHOPPING_6_7,
      lugar,
      faixa: '6-7',
      idLugar: 'SHOPPING',
      habilidadePadrao: 'leituraGlobal',
      dicaPadrao: 'PENSE NO USO DE CADA ITEM!',
    });
  }

  if (faixaAtiva === '8-10') {
    return sortearDeBancoFaixa({
      chave: 'SHOPPING:8-10',
      banco: SHOPPING_8_10,
      lugar,
      faixa: '8-10',
      idLugar: 'SHOPPING',
      habilidadePadrao: 'adicao',
      dicaPadrao: 'FAÇA A CONTA DO TROCO!',
    });
  }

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
    faixa: '3-5',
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

const SITIO_6_7 = Object.freeze([
  {
    id: 'sitio-67-leite',
    resposta: 'VACA',
    tituloAntes: 'DE QUAL ANIMAL VEM O',
    tituloDestaque: 'LEITE',
    opcoes: [
      { valor: 'VACA',    emoji: '🐄', rotulo: 'VACA' },
      { valor: 'GALINHA', emoji: '🐔', rotulo: 'GALINHA' },
      { valor: 'PEIXE',   emoji: '🐟', rotulo: 'PEIXE' },
    ],
    frasePergunta: 'De qual animal do sítio vem o leite que a gente bebe?',
    fraseAcerto: 'Isso! O leite vem da vaca lá do pasto!',
    fraseTenteDeNovo: 'Qual animal do sítio dá leite?',
    fraseRevela: 'É a vaca! Dela vem o leite.',
  },
  {
    id: 'sitio-67-mel',
    resposta: 'ABELHA',
    tituloAntes: 'QUEM PRODUZ O',
    tituloDestaque: 'MEL',
    opcoes: [
      { valor: 'ABELHA', emoji: '🐝', rotulo: 'ABELHA' },
      { valor: 'CAVALO', emoji: '🐴', rotulo: 'CAVALO' },
      { valor: 'PATO',   emoji: '🦆', rotulo: 'PATO' },
    ],
    frasePergunta: 'Quem produz o mel docinho usando o néctar das flores?',
    fraseAcerto: 'Muito bem! A abelha produz o mel na colmeia!',
    fraseTenteDeNovo: 'Quem visita as flores do sítio pra fazer mel?',
    fraseRevela: 'É a abelha! Ela produz o mel.',
  },
  {
    id: 'sitio-67-cenoura',
    resposta: 'EMBAIXO DA TERRA',
    tituloAntes: 'ONDE A CENOURA',
    tituloDestaque: 'CRESCE',
    opcoes: [
      { valor: 'EMBAIXO DA TERRA', emoji: '🥕', rotulo: 'EMBAIXO DA TERRA' },
      { valor: 'NO ALTO DA ÁRVORE', emoji: '🌳', rotulo: 'NO ALTO DA ÁRVORE' },
      { valor: 'NO FUNDO DO RIO',   emoji: '🌊', rotulo: 'NO FUNDO DO RIO' },
    ],
    frasePergunta: 'Onde a cenoura cresce na horta do sítio?',
    fraseAcerto: 'Isso! A cenoura é uma raiz e cresce embaixo da terra!',
    fraseTenteDeNovo: 'A cenoura fica escondidinha onde na horta?',
    fraseRevela: 'Ela cresce embaixo da terra.',
  },
]);

const SITIO_8_10 = Object.freeze([
  {
    id: 'sitio-810-verdura',
    resposta: 'ALFACE',
    tituloAntes: 'QUAL DESTES ALIMENTOS É UMA',
    tituloDestaque: 'VERDURA DE FOLHA',
    opcoes: [
      { valor: 'ALFACE',  emoji: '🥬', rotulo: 'ALFACE' },
      { valor: 'MAÇÃ',    emoji: '🍎', rotulo: 'MAÇÃ' },
      { valor: 'CENOURA', emoji: '🥕', rotulo: 'CENOURA' },
    ],
    frasePergunta: 'Na colheita do sítio, qual destes alimentos é uma verdura de folha?',
    fraseAcerto: 'Acertou! A alface é uma verdura cheia de folhas verdes!',
    fraseTenteDeNovo: 'Qual desses a gente come as folhas verdes?',
    fraseRevela: 'É a alface! Ela é uma verdura de folha.',
  },
  {
    id: 'sitio-810-trigo',
    resposta: 'TRIGO',
    tituloAntes: 'QUAL PLANTA DO CAMPO VIRA FARINHA PRO',
    tituloDestaque: 'PÃO',
    opcoes: [
      { valor: 'TRIGO',   emoji: '🌾', rotulo: 'TRIGO' },
      { valor: 'LARANJA', emoji: '🍊', rotulo: 'LARANJA' },
      { valor: 'TOMATE',  emoji: '🍅', rotulo: 'TOMATE' },
    ],
    frasePergunta: 'Qual grão plantado no campo vira farinha para fazer pão na cidade?',
    fraseAcerto: 'Muito bem! O trigo é moído e vira farinha de trigo pro pão!',
    fraseTenteDeNovo: 'Qual desses é um grão dourado usado para fazer farinha?',
    fraseRevela: 'É o trigo! Dele vem a farinha pro pão.',
  },
  {
    id: 'sitio-810-raiz',
    resposta: 'BATATA',
    tituloAntes: 'QUAL DESTES CRESCE COMO',
    tituloDestaque: 'CAULE SUBTERRÂNEO',
    opcoes: [
      { valor: 'BATATA', emoji: '🥔', rotulo: 'BATATA' },
      { valor: 'BANANA', emoji: '🍌', rotulo: 'BANANA' },
      { valor: 'UVA',    emoji: '🍇', rotulo: 'UVA' },
    ],
    frasePergunta: 'Qual destes alimentos nasce debaixo da terra no sítio?',
    fraseAcerto: 'Isso! A batata cresce debaixo da terra e alimenta o mundo inteiro!',
    fraseTenteDeNovo: 'Qual desses a gente precisa cavar a terra para colher?',
    fraseRevela: 'É a batata! Ela nasce debaixo da terra.',
  },
]);

let ultimoElementoSitio = null;

/** Pergunta do Sítio calibrada por faixa etária (Bloco 8). */
function sortearPerguntaSitio(lugar, faixa = '3-5') {
  const faixaAtiva = normalizarFaixaEtaria(faixa);

  if (faixaAtiva === '6-7') {
    return sortearDeBancoFaixa({
      chave: 'SITIO:6-7',
      banco: SITIO_6_7,
      lugar,
      faixa: '6-7',
      idLugar: 'SÍTIO',
      habilidadePadrao: 'cienciasVida',
      dicaPadrao: 'DE ONDE VEM ESSE ALIMENTO?',
    });
  }

  if (faixaAtiva === '8-10') {
    return sortearDeBancoFaixa({
      chave: 'SITIO:8-10',
      banco: SITIO_8_10,
      lugar,
      faixa: '8-10',
      idLugar: 'SÍTIO',
      habilidadePadrao: 'cienciasVida',
      dicaPadrao: 'CONECTE O CAMPO À CIDADE!',
    });
  }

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
    faixa: '3-5',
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

const BANCOS_FASE2_FAIXA = Object.freeze({
  BOMBEIROS: {
    '6-7': [
      {
        id: 'bomb-67-tomada',
        resposta: 'FICAR LONGE',
        tituloAntes: 'PERTO DE TOMADA E FOGÃO, O MAIS SEGURO É',
        tituloDestaque: 'FAZER O QUÊ',
        opcoes: [
          { valor: 'FICAR LONGE', emoji: '🛡️', rotulo: 'FICAR LONGE' },
          { valor: 'MEXER SOZINHO', emoji: '⚡', rotulo: 'MEXER SOZINHO' },
          { valor: 'JOGAR ÁGUA', emoji: '💧', rotulo: 'JOGAR ÁGUA' },
        ],
        frasePergunta: 'Para evitar acidentes em casa, o que é mais seguro fazer perto de tomadas e do fogão?',
        fraseAcerto: 'Isso! Ficar longe e chamar um adulto mantém todo mundo seguro!',
        fraseTenteDeNovo: 'Qual atitude protege a gente de choque e queimadura?',
        fraseRevela: 'O mais seguro é ficar longe e chamar um adulto.',
      },
      {
        id: 'bomb-67-sirene',
        resposta: 'DAR PASSAGEM',
        tituloAntes: 'QUANDO A SIRENE TOCA NA RUA, OS CARROS DEVEM',
        tituloDestaque: 'FAZER O QUÊ',
        opcoes: [
          { valor: 'DAR PASSAGEM', emoji: '🚒', rotulo: 'DAR PASSAGEM' },
          { valor: 'PARAR NA FRENTE', emoji: '🛑', rotulo: 'PARAR NA FRENTE' },
          { valor: 'CORRER JUNTO', emoji: '🏁', rotulo: 'CORRER JUNTO' },
        ],
        frasePergunta: 'Quando o caminhão dos bombeiros passa com a sirene ligada, o que os carros devem fazer?',
        fraseAcerto: 'Muito bem! Dar passagem ajuda os bombeiros a chegar rápido!',
        fraseTenteDeNovo: 'Como os motoristas ajudam o caminhão de emergência a passar?',
        fraseRevela: 'Os carros devem dar passagem para os bombeiros.',
      },
      {
        id: 'bomb-67-fogo',
        resposta: 'CHAMAR UM ADULTO',
        tituloAntes: 'SE VIR FUMAÇA OU FOGO, O PRIMEIRO PASSO É',
        tituloDestaque: 'QUAL ATITUDE',
        opcoes: [
          { valor: 'CHAMAR UM ADULTO', emoji: '📣', rotulo: 'CHAMAR UM ADULTO' },
          { valor: 'SE ESCONDER', emoji: '🙈', rotulo: 'SE ESCONDER' },
          { valor: 'CHEGAR PERTO', emoji: '🔥', rotulo: 'CHEGAR PERTO' },
        ],
        frasePergunta: 'Se a gente perceber fumaça ou fogo em algum lugar, qual é a primeira coisa a fazer?',
        fraseAcerto: 'Isso mesmo! Ir para um lugar seguro e chamar um adulto na hora!',
        fraseTenteDeNovo: 'Quem pode pedir ajuda e resolver com segurança?',
        fraseRevela: 'É chamar um adulto imediatamente.',
      },
    ],
    '8-10': [
      {
        id: 'bomb-810-193',
        resposta: '193',
        tituloAntes: 'NO BRASIL, QUAL É O TELEFONE DE EMERGÊNCIA DOS',
        tituloDestaque: 'BOMBEIROS',
        opcoes: [
          { valor: '193', emoji: '📞', rotulo: '193' },
          { valor: '100', emoji: '☎️', rotulo: '100' },
          { valor: '555', emoji: '📱', rotulo: '555' },
        ],
        frasePergunta: 'No Brasil, qual número ligamos em caso de emergência para chamar os bombeiros?',
        fraseAcerto: 'Acertou! Cento e noventa e três é o telefone dos bombeiros no Brasil!',
        fraseTenteDeNovo: 'Lembra do número de emergência dos bombeiros no Brasil?',
        fraseRevela: 'É cento e noventa e três, o número dos bombeiros.',
      },
      {
        id: 'bomb-810-extintor',
        resposta: 'EXTINTOR',
        tituloAntes: 'QUAL EQUIPAMENTO APAGA PRINCÍPIO DE INCÊNDIO EM',
        tituloDestaque: 'PRÉDIOS',
        opcoes: [
          { valor: 'EXTINTOR', emoji: '🧯', rotulo: 'EXTINTOR' },
          { valor: 'VENTILADOR', emoji: '🌀', rotulo: 'VENTILADOR' },
          { valor: 'LANTERNA', emoji: '🔦', rotulo: 'LANTERNA' },
        ],
        frasePergunta: 'Qual equipamento vermelho fica nos prédios para apagar um princípio de incêndio?',
        fraseAcerto: 'Muito bem! O extintor ajuda a conter o fogo logo no comecinho!',
        fraseTenteDeNovo: 'Qual cilindro vermelho fica preso na parede para combater fogo?',
        fraseRevela: 'É o extintor de incêndio.',
      },
      {
        id: 'bomb-810-saida',
        resposta: 'SAÍDA DE EMERGÊNCIA',
        tituloAntes: 'EM CASO DE EVACUAÇÃO, QUAL PLACA VERDE',
        tituloDestaque: 'DEVEMOS SEGUIR',
        opcoes: [
          { valor: 'SAÍDA DE EMERGÊNCIA', emoji: '🚪', rotulo: 'SAÍDA DE EMERGÊNCIA' },
          { valor: 'ELEVADOR', emoji: '🛗', rotulo: 'ELEVADOR' },
          { valor: 'ESTACIONAMENTO', emoji: '🅿️', rotulo: 'ESTACIONAMENTO' },
        ],
        frasePergunta: 'Num prédio, qual placa verde indica o caminho seguro para sair com calma numa emergência?',
        fraseAcerto: 'Isso! Seguimos sempre a placa de saída de emergência, nunca o elevador!',
        fraseTenteDeNovo: 'Qual placa verde mostra o caminho seguro para sair do prédio?',
        fraseRevela: 'É a placa de saída de emergência.',
      },
    ],
  },
  TREM: {
    '6-7': [
      {
        id: 'trem-67-antes',
        resposta: 'COMPRAR BILHETE',
        tituloAntes: 'ANTES DE ENTRAR NO VAGÃO, O PASSAGEIRO PRECISA',
        tituloDestaque: 'FAZER O QUÊ',
        opcoes: [
          { valor: 'COMPRAR BILHETE', emoji: '🎫', rotulo: 'COMPRAR BILHETE' },
          { valor: 'DESEMBARCAR', emoji: '🚶', rotulo: 'DESEMBARCAR' },
          { valor: 'APAGAR A LUZ', emoji: '💡', rotulo: 'APAGAR A LUZ' },
        ],
        frasePergunta: 'Na estação de trem, o que a gente precisa fazer antes de embarcar no vagão?',
        fraseAcerto: 'Isso! Primeiro garantimos o bilhete, depois embarcamos no vagão!',
        fraseTenteDeNovo: 'O que garante a entrada na plataforma antes de subir no trem?',
        fraseRevela: 'Precisamos comprar o bilhete antes de embarcar.',
      },
      {
        id: 'trem-67-faixa',
        resposta: 'ATRÁS DA FAIXA',
        tituloAntes: 'ENQUANTO O TREM CHEGA, ONDE É SEGURO',
        tituloDestaque: 'ESPERAR',
        opcoes: [
          { valor: 'ATRÁS DA FAIXA', emoji: '🟨', rotulo: 'ATRÁS DA FAIXA' },
          { valor: 'NO TRILHO', emoji: '🛤️', rotulo: 'NO TRILHO' },
          { valor: 'NA BORDA', emoji: '⚠️', rotulo: 'NA BORDA' },
        ],
        frasePergunta: 'Onde o passageiro deve esperar com segurança enquanto o trem chega na estação?',
        fraseAcerto: 'Muito bem! Esperar atrás da faixa amarela é a regra de ouro na estação!',
        fraseTenteDeNovo: 'Qual lugar da plataforma mantém a gente longe do trilho?',
        fraseRevela: 'É sempre atrás da faixa amarela.',
      },
      {
        id: 'trem-67-carga',
        resposta: 'VAGÕES',
        tituloAntes: 'COMO SE CHAMAM AS PARTES LIGADAS ATRÁS DA',
        tituloDestaque: 'LOCOMOTIVA',
        opcoes: [
          { valor: 'VAGÕES', emoji: '🚃', rotulo: 'VAGÕES' },
          { valor: 'ASAS', emoji: '🪽', rotulo: 'ASAS' },
          { valor: 'VELAS', emoji: '⛵', rotulo: 'VELAS' },
        ],
        frasePergunta: 'Como se chamam os carros ligados um no outro que a locomotiva puxa nos trilhos?',
        fraseAcerto: 'Isso! A locomotiva puxa os vagões de passageiros ou de carga!',
        fraseTenteDeNovo: 'Qual parte do trem leva os passageiros atrás da locomotiva?',
        fraseRevela: 'São os vagões do trem.',
      },
    ],
    '8-10': [
      {
        id: 'trem-810-8-2',
        habilidade: 'adicao',
        resposta: '10',
        opcoesNums: [9, 10, 11],
        tituloAntes: 'O TREM SAI ÀS 8 HORAS E VIAJA 2 HORAS. QUE HORAS CHEGA?',
        dica: 'SOME DUAS HORAS AO HORÁRIO DE SAÍDA!',
        frasePergunta: 'O trem sai às oito horas e a viagem dura duas horas. Que horas ele chega na próxima cidade?',
        fraseAcerto: 'Acertou! Oito mais duas são dez horas!',
        fraseTenteDeNovo: 'Se sai às oito horas e anda duas horas, que horas marca o relógio?',
        fraseRevela: 'O trem chega às dez horas.',
      },
      {
        id: 'trem-810-9-3',
        habilidade: 'adicao',
        resposta: '12',
        opcoesNums: [11, 12, 13],
        tituloAntes: 'O TREM SAI ÀS 9 HORAS E VIAJA 3 HORAS. QUE HORAS CHEGA?',
        dica: 'CONTE TRÊS HORAS A PARTIR DAS NOVE!',
        frasePergunta: 'O trem sai às nove horas e a viagem dura três horas. Que horas ele chega?',
        fraseAcerto: 'Muito bem! Nove mais três são doze horas, bem ao meio-dia!',
        fraseTenteDeNovo: 'Vamos contar três horas depois das nove?',
        fraseRevela: 'Ele chega às doze horas.',
      },
      {
        id: 'trem-810-vagoes',
        habilidade: 'adicao',
        resposta: '9',
        opcoesNums: [8, 9, 10],
        tituloAntes: 'UM TREM TEM 3 VAGÕES COM 3 JANELAS CADA. QUANTAS JANELAS?',
        dica: 'CONTE DE TRÊS EM TRÊS!',
        frasePergunta: 'Um trenzinho tem três vagões e cada vagão tem três janelas. Quantas janelas são ao todo?',
        fraseAcerto: 'Isso! Três mais três mais três são nove janelas!',
        fraseTenteDeNovo: 'Vamos somar três janelas para cada um dos três vagões?',
        fraseRevela: 'São nove janelas ao todo.',
      },
    ],
  },
  MUSEU: {
    '6-7': [
      {
        id: 'museu-67-fossil',
        resposta: 'FÓSSIL',
        tituloAntes: 'COMO SE CHAMA A MARCA ANTIGA DE DINOSSAURO NA',
        tituloDestaque: 'ROCHA',
        opcoes: [
          { valor: 'FÓSSIL', emoji: '🦴', rotulo: 'FÓSSIL' },
          { valor: 'NUVEM', emoji: '☁️', rotulo: 'NUVEM' },
          { valor: 'MOEDA', emoji: '🪙', rotulo: 'MOEDA' },
        ],
        frasePergunta: 'Como se chama o resto ou marca muito antiga de um dinossauro preservada na rocha?',
        fraseAcerto: 'Isso! O fóssil ajuda os cientistas a estudar animais de milhões de anos atrás!',
        fraseTenteDeNovo: 'Qual é o nome do registro antigo preservado em pedra?',
        fraseRevela: 'É o fóssil!',
      },
      {
        id: 'museu-67-herbivoro',
        resposta: 'PLANTAS',
        tituloAntes: 'OS DINOSSAUROS HERBÍVOROS COMIAM',
        tituloDestaque: 'O QUÊ',
        opcoes: [
          { valor: 'PLANTAS', emoji: '🌿', rotulo: 'PLANTAS' },
          { valor: 'PEDRAS', emoji: '🪨', rotulo: 'PEDRAS' },
          { valor: 'FERRO', emoji: '⚙️', rotulo: 'FERRO' },
        ],
        frasePergunta: 'No museu descobrimos dinossauros herbívoros. O que eles comiam?',
        fraseAcerto: 'Muito bem! Animais herbívoros se alimentam de plantas e folhas!',
        fraseTenteDeNovo: 'O que um animal herbívoro come na natureza?',
        fraseRevela: 'Os herbívoros comiam plantas.',
      },
      {
        id: 'museu-67-cuidado',
        resposta: 'OLHAR SEM TOCAR',
        tituloAntes: 'PARA PROTEGER AS OBRAS DO MUSEU, A GENTE DEVE',
        tituloDestaque: 'FAZER O QUÊ',
        opcoes: [
          { valor: 'OLHAR SEM TOCAR', emoji: '👀', rotulo: 'OLHAR SEM TOCAR' },
          { valor: 'RISCAR O QUADRO', emoji: '🖍️', rotulo: 'RISCAR O QUADRO' },
          { valor: 'SUBIR NA VITRINE', emoji: '🪜', rotulo: 'SUBIR NA VITRINE' },
        ],
        frasePergunta: 'Como a gente ajuda a cuidar dos quadros e objetos antigos durante a visita ao museu?',
        fraseAcerto: 'Isso! Olhar sem tocar preserva as obras para muitas crianças verem também!',
        fraseTenteDeNovo: 'Qual atitude mantém os quadros e fósseis protegidos?',
        fraseRevela: 'A gente olha com atenção sem tocar nas obras.',
      },
    ],
    '8-10': [
      {
        id: 'museu-810-verde',
        habilidade: 'cores',
        resposta: 'VERDE',
        tituloAntes: 'MISTURANDO TINTA AZUL COM AMARELA, QUAL COR',
        tituloDestaque: 'APARECE',
        opcoes: [
          { valor: 'VERDE', emoji: '🟢', rotulo: 'VERDE' },
          { valor: 'ROXO', emoji: '🟣', rotulo: 'ROXO' },
          { valor: 'LARANJA', emoji: '🟠', rotulo: 'LARANJA' },
        ],
        frasePergunta: 'Na oficina de artes do museu, quando misturamos tinta azul com amarela, qual cor nasce?',
        fraseAcerto: 'Acertou! Azul mais amarelo forma a cor secundária verde!',
        fraseTenteDeNovo: 'Pensa nas tintas: azul com amarelo vira qual cor?',
        fraseRevela: 'Misturando azul e amarelo nasce o verde.',
      },
      {
        id: 'museu-810-tempo',
        resposta: 'DINOSSAUROS',
        tituloAntes: 'NA LINHA DO TEMPO, O QUE EXISTIU',
        tituloDestaque: 'PRIMEIRO',
        opcoes: [
          { valor: 'DINOSSAUROS', emoji: '🦕', rotulo: 'DINOSSAUROS' },
          { valor: 'AVIÕES', emoji: '✈️', rotulo: 'AVIÕES' },
          { valor: 'COMPUTADORES', emoji: '💻', rotulo: 'COMPUTADORES' },
        ],
        frasePergunta: 'Na linha do tempo da história da Terra, o que existiu primeiro?',
        fraseAcerto: 'Muito bem! Os dinossauros viveram há milhões de anos, muito antes das invenções modernas!',
        fraseTenteDeNovo: 'Qual destes existiu há milhões de anos atrás?',
        fraseRevela: 'Os dinossauros existiram primeiro.',
      },
      {
        id: 'museu-810-roxo',
        habilidade: 'cores',
        resposta: 'ROXO',
        tituloAntes: 'MISTURANDO TINTA VERMELHA COM AZUL, QUAL COR',
        tituloDestaque: 'APARECE',
        opcoes: [
          { valor: 'ROXO', emoji: '🟣', rotulo: 'ROXO' },
          { valor: 'VERDE', emoji: '🟢', rotulo: 'VERDE' },
          { valor: 'AMARELO', emoji: '🟡', rotulo: 'AMARELO' },
        ],
        frasePergunta: 'Na oficina de pintura do museu, qual cor aparece quando misturamos vermelho com azul?',
        fraseAcerto: 'Isso! Vermelho com azul forma roxo!',
        fraseTenteDeNovo: 'Pensa na mistura de cores primárias: vermelho mais azul.',
        fraseRevela: 'Vermelho com azul forma roxo.',
      },
    ],
  },
  AEROPORTO: {
    '6-7': [
      {
        id: 'aero-67-cinto',
        resposta: 'APERTAR O CINTO',
        tituloAntes: 'NA HORA DA DECOLAGEM DO AVIÃO, O PASSAGEIRO DEVE',
        tituloDestaque: 'FAZER O QUÊ',
        opcoes: [
          { valor: 'APERTAR O CINTO', emoji: '💺', rotulo: 'APERTAR O CINTO' },
          { valor: 'CORRER NO CORREDOR', emoji: '🏃', rotulo: 'CORRER NO CORREDOR' },
          { valor: 'ABRIR A MALA', emoji: '🧳', rotulo: 'ABRIR A MALA' },
        ],
        frasePergunta: 'Quando o avião vai decolar da pista, o que todo passageiro faz na poltrona?',
        fraseAcerto: 'Isso! Ficar sentado e apertar o cinto deixa o voo super seguro!',
        fraseTenteDeNovo: 'O que protege a gente na poltrona durante a decolagem?',
        fraseRevela: 'É apertar o cinto de segurança.',
      },
      {
        id: 'aero-67-pista',
        resposta: 'POUSAR E DECOLAR',
        tituloAntes: 'PARA QUE SERVE A PISTA LONGA DO',
        tituloDestaque: 'AEROPORTO',
        opcoes: [
          { valor: 'POUSAR E DECOLAR', emoji: '🛫', rotulo: 'POUSAR E DECOLAR' },
          { valor: 'PLANTAR FLORES', emoji: '🌸', rotulo: 'PLANTAR FLORES' },
          { valor: 'NADAR', emoji: '🏊', rotulo: 'NADAR' },
        ],
        frasePergunta: 'Para que serve aquela pista bem comprida e iluminada do aeroporto?',
        fraseAcerto: 'Muito bem! É na pista que os aviões ganham velocidade para decolar e pousar!',
        fraseTenteDeNovo: 'O que o avião faz naquela pista comprida?',
        fraseRevela: 'Ela serve para os aviões pousarem e decolarem.',
      },
      {
        id: 'aero-67-bagagem',
        resposta: 'ESTEIRA DE MALAS',
        tituloAntes: 'QUANDO O VOO TERMINA, ONDE PEGAMOS A',
        tituloDestaque: 'BAGAGEM',
        opcoes: [
          { valor: 'ESTEIRA DE MALAS', emoji: '🧳', rotulo: 'ESTEIRA DE MALAS' },
          { valor: 'TORRE DE CONTROLE', emoji: '🗼', rotulo: 'TORRE DE CONTROLE' },
          { valor: 'CABINE DO PILOTO', emoji: '✈️', rotulo: 'CABINE DO PILOTO' },
        ],
        frasePergunta: 'Quando o avião pousa e a viagem termina, onde os passageiros buscam suas malas?',
        fraseAcerto: 'Isso! As malas chegam girando na esteira de bagagens!',
        fraseTenteDeNovo: 'Onde as malas aparecem para os passageiros depois do voo?',
        fraseRevela: 'É na esteira de malas.',
      },
    ],
    '8-10': [
      {
        id: 'aero-810-voo-7-2',
        habilidade: 'adicao',
        resposta: '9',
        opcoesNums: [8, 9, 10],
        tituloAntes: 'O VOO SAI ÀS 7 HORAS E DURA 2 HORAS. QUE HORAS POUSA?',
        dica: 'SOME A DURAÇÃO AO HORÁRIO DA DECOLAGEM!',
        frasePergunta: 'Um avião decola às sete horas e o voo dura duas horas. Que horas ele pousa?',
        fraseAcerto: 'Acertou! Sete mais duas são nove horas!',
        fraseTenteDeNovo: 'Se decola às sete horas e voa por duas horas, que horas chega?',
        fraseRevela: 'O avião pousa às nove horas.',
      },
      {
        id: 'aero-810-voo-10-3',
        habilidade: 'adicao',
        resposta: '13',
        opcoesNums: [12, 13, 14],
        tituloAntes: 'O VOO SAI ÀS 10 HORAS E DURA 3 HORAS. QUE HORAS POUSA?',
        dica: 'CONTE TRÊS HORAS DEPOIS DAS DEZ!',
        frasePergunta: 'Um avião decola às dez horas e o voo dura três horas. Que horas ele pousa?',
        fraseAcerto: 'Muito bem! Dez mais três são treze horas, uma hora da tarde!',
        fraseTenteDeNovo: 'Vamos contar três horas a partir das dez?',
        fraseRevela: 'Ele pousa às treze horas.',
      },
      {
        id: 'aero-810-bussola',
        habilidade: 'navegacao',
        resposta: 'BÚSSOLA',
        tituloAntes: 'QUAL INSTRUMENTO APONTA O NORTE PARA AJUDAR NA',
        tituloDestaque: 'NAVEGAÇÃO',
        opcoes: [
          { valor: 'BÚSSOLA', emoji: '🧭', rotulo: 'BÚSSOLA' },
          { valor: 'TERMÔMETRO', emoji: '🌡️', rotulo: 'TERMÔMETRO' },
          { valor: 'BALANÇA', emoji: '⚖️', rotulo: 'BALANÇA' },
        ],
        frasePergunta: 'Qual instrumento clássico aponta para o norte e ajuda viajantes e pilotos a se orientarem?',
        fraseAcerto: 'Isso! A bússola mostra os pontos cardeais e guia a navegação!',
        fraseTenteDeNovo: 'Qual instrumento tem uma agulha que sempre aponta para o norte?',
        fraseRevela: 'É a bússola!',
      },
    ],
  },
});

function criarGeradorFase2(idLugar, elementos, habilidade, bancosPorFaixa = null) {
  return function sortearPerguntaFase2(lugar, faixa = '3-5') {
    const faixaAtiva = normalizarFaixaEtaria(faixa);

    if (bancosPorFaixa && bancosPorFaixa[faixaAtiva]) {
      return sortearDeBancoFaixa({
        chave: `${idLugar}:${faixaAtiva}`,
        banco: bancosPorFaixa[faixaAtiva],
        lugar,
        faixa: faixaAtiva,
        idLugar,
        habilidadePadrao: habilidade,
        dicaPadrao: 'MOSTRA PRO ÓRBI!',
      });
    }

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
      faixa: faixaAtiva,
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

const sortearPerguntaBombeiros = criarGeradorFase2('BOMBEIROS', ELEMENTOS_BOMBEIROS, 'leituraGlobal', BANCOS_FASE2_FAIXA.BOMBEIROS);
const sortearPerguntaTrem = criarGeradorFase2('TREM', ELEMENTOS_TREM, 'leituraGlobal', BANCOS_FASE2_FAIXA.TREM);
const sortearPerguntaMuseu = criarGeradorFase2('MUSEU', ELEMENTOS_MUSEU, 'cienciasVida', BANCOS_FASE2_FAIXA.MUSEU);
const sortearPerguntaAeroporto = criarGeradorFase2('AEROPORTO', ELEMENTOS_AEROPORTO, 'leituraGlobal', BANCOS_FASE2_FAIXA.AEROPORTO);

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


// ==================== HOSPITAL · PORTO · FAROL =========================
// Bloco 9 — fecha 100% dos prédios exploráveis da cidade em 3 faixas.

const BANCOS_BLOCO9 = Object.freeze({
  HOSPITAL: {
    '3-5': [
      {
        id: 'hosp-35-esteto',
        resposta: 'ESTETOSCÓPIO',
        tituloAntes: 'O QUE O MÉDICO USA PRA OUVIR O',
        tituloDestaque: 'CORAÇÃO',
        opcoes: [
          { valor: 'ESTETOSCÓPIO', emoji: '🩺', rotulo: 'ESTETOSCÓPIO' },
          { valor: 'MARTELO',      emoji: '🔨', rotulo: 'MARTELO' },
          { valor: 'COLHER',       emoji: '🥄', rotulo: 'COLHER' },
        ],
        frasePergunta: 'O que o médico usa no hospital para ouvir o coração batendo?',
        fraseAcerto: 'Isso! Com o estetoscópio o médico ouve o coração tum-tum!',
        fraseTenteDeNovo: 'Qual objeto o médico coloca no peito pra ouvir o coração?',
        fraseRevela: 'É o estetoscópio! Ele ajuda a ouvir o coração.',
      },
      {
        id: 'hosp-35-curativo',
        resposta: 'CURATIVO',
        tituloAntes: 'QUANDO A GENTE RALA O JOELHO, O QUE',
        tituloDestaque: 'PROTEGE',
        opcoes: [
          { valor: 'CURATIVO', emoji: '🩹', rotulo: 'CURATIVO' },
          { valor: 'LÁPIS',    emoji: '✏️', rotulo: 'LÁPIS' },
          { valor: 'CHAVE',    emoji: '🔑', rotulo: 'CHAVE' },
        ],
        frasePergunta: 'Quando a gente rala o joelho, o que a gente coloca depois de limpar para proteger?',
        fraseAcerto: 'Muito bem! O curativo protege o machucado enquanto ele sara!',
        fraseTenteDeNovo: 'O que gruda direitinho pra proteger um ralado?',
        fraseRevela: 'É o curativo! Ele protege o machucado.',
      },
      {
        id: 'hosp-35-escova',
        resposta: 'ESCOVA DE DENTES',
        tituloAntes: 'O QUE DEIXA OS DENTES BEM',
        tituloDestaque: 'LIMPINHOS',
        opcoes: [
          { valor: 'ESCOVA DE DENTES', emoji: '🪥', rotulo: 'ESCOVA DE DENTES' },
          { valor: 'PENTE',            emoji: '🪮', rotulo: 'PENTE' },
          { valor: 'SAPATO',           emoji: '👟', rotulo: 'SAPATO' },
        ],
        frasePergunta: 'O que a gente usa depois de comer para deixar os dentes bem limpinhos?',
        fraseAcerto: 'Isso! A escova de dentes deixa o sorriso saudável e brilhando!',
        fraseTenteDeNovo: 'O que a gente usa pra cuidar dos dentes todo dia?',
        fraseRevela: 'É a escova de dentes!',
      },
    ],
    '6-7': [
      {
        id: 'hosp-67-maos',
        resposta: 'LAVAR AS MÃOS',
        tituloAntes: 'ANTES DE COMER, QUAL HÁBITO ESPANTA OS',
        tituloDestaque: 'BICHINHOS INVISÍVEIS',
        opcoes: [
          { valor: 'LAVAR AS MÃOS', emoji: '🧼', rotulo: 'LAVAR AS MÃOS' },
          { valor: 'PULAR CORDA',   emoji: '🤸', rotulo: 'PULAR CORDA' },
          { valor: 'ASSISTIR TV',   emoji: '📺', rotulo: 'ASSISTIR TV' },
        ],
        frasePergunta: 'Antes de comer e depois de brincar, qual hábito com água e sabão protege nossa saúde?',
        fraseAcerto: 'Isso! Lavar as mãos com água e sabão espanta os germes!',
        fraseTenteDeNovo: 'O que fazemos na pia com sabonete antes de comer?',
        fraseRevela: 'É lavar as mãos com água e sabão.',
      },
      {
        id: 'hosp-67-agua',
        resposta: 'BEBER ÁGUA',
        tituloAntes: 'PARA MANTER O CORPO HIDRATADO, A GENTE PRECISA',
        tituloDestaque: 'FAZER O QUÊ',
        opcoes: [
          { valor: 'BEBER ÁGUA',    emoji: '💧', rotulo: 'BEBER ÁGUA' },
          { valor: 'COMER BALA',    emoji: '🍬', rotulo: 'COMER BALA' },
          { valor: 'FICAR SEM DORMIR', emoji: '🦉', rotulo: 'FICAR SEM DORMIR' },
        ],
        frasePergunta: 'Para o corpo funcionar bem e ficar hidratado o dia inteiro, o que precisamos fazer sempre?',
        fraseAcerto: 'Muito bem! Beber água ao longo do dia dá energia e cuida do corpo!',
        fraseTenteDeNovo: 'O que mata a sede e hidrata o corpo de verdade?',
        fraseRevela: 'Precisamos beber água todos os dias.',
      },
      {
        id: 'hosp-67-sono',
        resposta: 'DORMIR BEM',
        tituloAntes: 'O QUE RECARREGA A ENERGIA DO CORPO À',
        tituloDestaque: 'NOITE',
        opcoes: [
          { valor: 'DORMIR BEM',     emoji: '😴', rotulo: 'DORMIR BEM' },
          { valor: 'CORRER NA SALA', emoji: '🏃', rotulo: 'CORRER NA SALA' },
          { valor: 'VER TELAS',      emoji: '📱', rotulo: 'VER TELAS' },
        ],
        frasePergunta: 'À noite, o que ajuda o corpo a crescer e recarregar toda a energia para o dia seguinte?',
        fraseAcerto: 'Isso mesmo! Uma boa noite de sono recarrega o corpo e a mente!',
        fraseTenteDeNovo: 'O que a gente faz na cama à noite para descansar?',
        fraseRevela: 'É dormir bem todas as noites.',
      },
    ],
    '8-10': [
      {
        id: 'hosp-810-pulmoes',
        resposta: 'PULMÕES',
        tituloAntes: 'QUAIS ÓRGÃOS ENCHEM DE AR QUANDO A GENTE',
        tituloDestaque: 'RESPIRA',
        opcoes: [
          { valor: 'PULMÕES',  emoji: '🫁', rotulo: 'PULMÕES' },
          { valor: 'ESTÔMAGO', emoji: '🍽️', rotulo: 'ESTÔMAGO' },
          { valor: 'OSSOS',    emoji: '🦴', rotulo: 'OSSOS' },
        ],
        frasePergunta: 'Quais órgãos dentro do peito se enchem de ar toda vez que a gente respira?',
        fraseAcerto: 'Acertou! Os pulmões levam oxigênio pro corpo a cada respiração!',
        fraseTenteDeNovo: 'Quais órgãos trabalham quando puxamos e soltamos o ar?',
        fraseRevela: 'São os pulmões!',
      },
      {
        id: 'hosp-810-coracao',
        resposta: 'CORAÇÃO',
        tituloAntes: 'QUAL ÓRGÃO BOMBEIA O SANGUE PRO',
        tituloDestaque: 'CORPO TODO',
        opcoes: [
          { valor: 'CORAÇÃO', emoji: '❤️', rotulo: 'CORAÇÃO' },
          { valor: 'ORELHA',  emoji: '👂', rotulo: 'ORELHA' },
          { valor: 'PELE',    emoji: '✋', rotulo: 'PELE' },
        ],
        frasePergunta: 'Qual órgão funciona como uma bomba levando sangue para todas as partes do corpo?',
        fraseAcerto: 'Muito bem! O coração bate sem parar bombeando sangue pro corpo inteiro!',
        fraseTenteDeNovo: 'Qual órgão bate forte no peito levando sangue pro corpo?',
        fraseRevela: 'É o coração!',
      },
      {
        id: 'hosp-810-ossos',
        resposta: 'ESQUELETO',
        tituloAntes: 'O CONJUNTO DE OSSOS QUE SUSTENTA O CORPO É O',
        tituloDestaque: 'QUAL NOME',
        opcoes: [
          { valor: 'ESQUELETO', emoji: '🦴', rotulo: 'ESQUELETO' },
          { valor: 'CABELO',    emoji: '💇', rotulo: 'CABELO' },
          { valor: 'UNHA',      emoji: '💅', rotulo: 'UNHA' },
        ],
        frasePergunta: 'Como se chama o conjunto de ossos que sustenta o corpo e protege nossos órgãos?',
        fraseAcerto: 'Isso! O esqueleto dá firmeza ao corpo e protege órgãos importantes!',
        fraseTenteDeNovo: 'Como chamamos a estrutura de ossos do corpo humano?',
        fraseRevela: 'É o esqueleto!',
      },
    ],
  },
  PORTO: {
    '3-5': [
      {
        id: 'porto-35-navio',
        resposta: 'NAVIO',
        tituloAntes: 'QUAL TRANSPORTE VIAJA PELO',
        tituloDestaque: 'MAR',
        opcoes: [
          { valor: 'NAVIO', emoji: '🚢', rotulo: 'NAVIO' },
          { valor: 'ÔNIBUS', emoji: '🚌', rotulo: 'ÔNIBUS' },
          { valor: 'BICICLETA', emoji: '🚲', rotulo: 'BICICLETA' },
        ],
        frasePergunta: 'Qual desses transportes chega no porto viajando pela água do mar?',
        fraseAcerto: 'Isso! O navio navega pelas águas e atraca no porto!',
        fraseTenteDeNovo: 'Qual transporte grande anda na água?',
        fraseRevela: 'É o navio! Ele viaja pelo mar.',
      },
      {
        id: 'porto-35-ancora',
        resposta: 'ÂNCORA',
        tituloAntes: 'O QUE SEGURA O BARCO PARADO NA',
        tituloDestaque: 'ÁGUA',
        opcoes: [
          { valor: 'ÂNCORA', emoji: '⚓', rotulo: 'ÂNCORA' },
          { valor: 'BALÃO',  emoji: '🎈', rotulo: 'BALÃO' },
          { valor: 'PIPA',   emoji: '🪁', rotulo: 'PIPA' },
        ],
        frasePergunta: 'O que o barco desce até o fundo da água para ficar paradinho sem sair do lugar?',
        fraseAcerto: 'Muito bem! A âncora pesada segura o barco parado!',
        fraseTenteDeNovo: 'Qual objeto pesado segura o barco no mar?',
        fraseRevela: 'É a âncora!',
      },
      {
        id: 'porto-35-colete',
        resposta: 'COLETE',
        tituloAntes: 'PARA PASSEAR DE BARCO COM SEGURANÇA, O QUE',
        tituloDestaque: 'VESTIR',
        opcoes: [
          { valor: 'COLETE', emoji: '🦺', rotulo: 'COLETE' },
          { valor: 'PATINS', emoji: '🛼', rotulo: 'PATINS' },
          { valor: 'CACHECOL', emoji: '🧣', rotulo: 'CACHECOL' },
        ],
        frasePergunta: 'O que vestimos ao entrar num barco para boiar e ficar bem seguros na água?',
        fraseAcerto: 'Isso! O colete salva-vidas ajuda a boiar e protege no barco!',
        fraseTenteDeNovo: 'Qual equipamento a gente veste no corpo quando vai andar de barco?',
        fraseRevela: 'É o colete salva-vidas.',
      },
    ],
    '6-7': [
      {
        id: 'porto-67-flutua',
        habilidade: 'cienciasVida',
        resposta: 'BARQUINHO DE MADEIRA',
        tituloAntes: 'NA ÁGUA DO PORTO, QUAL DESSES',
        tituloDestaque: 'FLUTUA',
        opcoes: [
          { valor: 'BARQUINHO DE MADEIRA', emoji: '⛵', rotulo: 'BARQUINHO DE MADEIRA' },
          { valor: 'PEDRA PESADA',         emoji: '🪨', rotulo: 'PEDRA PESADA' },
          { valor: 'MOEDA DE FERRO',       emoji: '🪙', rotulo: 'MOEDA DE FERRO' },
        ],
        frasePergunta: 'Se colocarmos na água do porto, qual destes objetos flutua em vez de afundar?',
        fraseAcerto: 'Isso! A madeira é leve na água e faz o barquinho flutuar!',
        fraseTenteDeNovo: 'Qual desses fica boiando por cima da água?',
        fraseRevela: 'É o barquinho de madeira! Ele flutua.',
      },
      {
        id: 'porto-67-conteiner',
        resposta: 'CONTÊINER',
        tituloAntes: 'ONDE AS CARGAS VIAJAM PROTEGIDAS NO',
        tituloDestaque: 'NAVIO',
        opcoes: [
          { valor: 'CONTÊINER', emoji: '📦', rotulo: 'CONTÊINER' },
          { valor: 'CESTA',     emoji: '🧺', rotulo: 'CESTA' },
          { valor: 'ENVELOPE',  emoji: '✉️', rotulo: 'ENVELOPE' },
        ],
        frasePergunta: 'Como se chama aquela caixa gigante de metal colorida que leva cargas nos navios do porto?',
        fraseAcerto: 'Muito bem! O contêiner protege as mercadorias durante toda a viagem pelo mar!',
        fraseTenteDeNovo: 'Qual caixa gigante e colorida o guindaste empilha no porto?',
        fraseRevela: 'É o contêiner!',
      },
      {
        id: 'porto-67-guindaste',
        resposta: 'GUINDASTE',
        tituloAntes: 'QUAL MÁQUINA ALTA LEVANTA AS CAIXAS PESADAS DO',
        tituloDestaque: 'PORTO',
        opcoes: [
          { valor: 'GUINDASTE', emoji: '🏗️', rotulo: 'GUINDASTE' },
          { valor: 'VASSOURA',  emoji: '🧹', rotulo: 'VASSOURA' },
          { valor: 'TESOURA',   emoji: '✂️', rotulo: 'TESOURA' },
        ],
        frasePergunta: 'Qual máquina bem alta ergue os contêineres pesados do navio até o caminhão?',
        fraseAcerto: 'Isso! O guindaste tem força para levantar toneladas no porto!',
        fraseTenteDeNovo: 'Qual máquina gigante ergue cargas pesadas no cais?',
        fraseRevela: 'É o guindaste!',
      },
    ],
    '8-10': [
      {
        id: 'porto-810-oposto-norte',
        habilidade: 'navegacao',
        resposta: 'SUL',
        tituloAntes: 'NOS PONTOS CARDEAIS, QUAL DIREÇÃO É OPOSTA AO',
        tituloDestaque: 'NORTE',
        opcoes: [
          { valor: 'SUL',   emoji: '⬇️', rotulo: 'SUL' },
          { valor: 'LESTE', emoji: '➡️', rotulo: 'LESTE' },
          { valor: 'OESTE', emoji: '⬅️', rotulo: 'OESTE' },
        ],
        frasePergunta: 'Nos pontos cardeais usados pelos navegadores, qual direção fica exatamente oposta ao norte?',
        fraseAcerto: 'Acertou! O sul fica exatamente na direção oposta ao norte!',
        fraseTenteDeNovo: 'Pensa na rosa dos ventos: se o norte está em cima, quem está embaixo?',
        fraseRevela: 'É o sul!',
      },
      {
        id: 'porto-810-sol-nasce',
        habilidade: 'navegacao',
        resposta: 'LESTE',
        tituloAntes: 'EM QUAL PONTO CARDEAL O SOL',
        tituloDestaque: 'NASCE',
        opcoes: [
          { valor: 'LESTE', emoji: '🌅', rotulo: 'LESTE' },
          { valor: 'NORTE', emoji: '⬆️', rotulo: 'NORTE' },
          { valor: 'SUL',   emoji: '⬇️', rotulo: 'SUL' },
        ],
        frasePergunta: 'Para se orientar no mar pela manhã, em qual ponto cardeal vemos o sol nascer?',
        fraseAcerto: 'Muito bem! O sol nasce no leste e se põe no oeste!',
        fraseTenteDeNovo: 'Lembra da orientação pelo sol: qual direção marca o nascer do sol?',
        fraseRevela: 'O sol nasce no leste.',
      },
      {
        id: 'porto-810-cargueiro',
        habilidade: 'leituraGlobal',
        resposta: 'IMPORTAÇÃO E EXPORTAÇÃO',
        tituloAntes: 'OS NAVIOS DO PORTO LEVAM E TRAZEM PRODUTOS ENTRE',
        tituloDestaque: 'PAÍSES',
        opcoes: [
          { valor: 'IMPORTAÇÃO E EXPORTAÇÃO', emoji: '🌍', rotulo: 'IMPORTAÇÃO E EXPORTAÇÃO' },
          { valor: 'APENAS PASSEIO',          emoji: '🎡', rotulo: 'APENAS PASSEIO' },
          { valor: 'SÓ PESCA DE RIO',         emoji: '🎣', rotulo: 'SÓ PESCA DE RIO' },
        ],
        frasePergunta: 'Como chamamos essa troca de produtos que entram e saem pelos portos entre países?',
        fraseAcerto: 'Isso! Pelos portos acontecem a importação e a exportação no mundo todo!',
        fraseTenteDeNovo: 'Qual nome define trazer produtos de fora e enviar produtos para outros países?',
        fraseRevela: 'É a importação e exportação.',
      },
    ],
  },
  FAROL: {
    '3-5': [
      {
        id: 'farol-35-noite',
        resposta: 'À NOITE',
        tituloAntes: 'QUANDO A LUZ DO FAROL BRILHA MAIS',
        tituloDestaque: 'FORTE',
        opcoes: [
          { valor: 'À NOITE',    emoji: '🌙', rotulo: 'À NOITE' },
          { valor: 'NO ALMOÇO',  emoji: '🍽️', rotulo: 'NO ALMOÇO' },
          { valor: 'DE MANHÃ',   emoji: '🌅', rotulo: 'DE MANHÃ' },
        ],
        frasePergunta: 'Quando a luz lá no alto do farol brilha forte para ajudar quem está no mar?',
        fraseAcerto: 'Isso! À noite, quando fica escuro, o farol ilumina o caminho!',
        fraseTenteDeNovo: 'Em que hora do dia o céu fica escuro e a gente precisa de luz?',
        fraseRevela: 'É à noite!',
      },
      {
        id: 'farol-35-luz',
        resposta: 'LUZ',
        tituloAntes: 'O QUE GIRA LÁ NO ALTO DO',
        tituloDestaque: 'FAROL',
        opcoes: [
          { valor: 'LUZ',    emoji: '💡', rotulo: 'LUZ' },
          { valor: 'BOLA',   emoji: '⚽', rotulo: 'BOLA' },
          { valor: 'ÁRVORE', emoji: '🌳', rotulo: 'ÁRVORE' },
        ],
        frasePergunta: 'O que gira lá no topo da torre do farol para os barcos enxergarem de longe?',
        fraseAcerto: 'Muito bem! Uma luz bem forte gira lá no alto do farol!',
        fraseTenteDeNovo: 'O que brilha no escuro lá em cima do farol?',
        fraseRevela: 'É a luz do farol!',
      },
      {
        id: 'farol-35-beira',
        resposta: 'PERTO DO MAR',
        tituloAntes: 'ONDE FICA CONSTRUÍDO O',
        tituloDestaque: 'FAROL',
        opcoes: [
          { valor: 'PERTO DO MAR', emoji: '🌊', rotulo: 'PERTO DO MAR' },
          { valor: 'NO DESERTO',   emoji: '🏜️', rotulo: 'NO DESERTO' },
          { valor: 'NA FLORESTA',  emoji: '🌲', rotulo: 'NA FLORESTA' },
        ],
        frasePergunta: 'Onde o farol fica construído para ajudar os marinheiros?',
        fraseAcerto: 'Isso! O farol fica bem pertinho do mar, na costa!',
        fraseTenteDeNovo: 'Onde navegam os barcos que o farol ajuda?',
        fraseRevela: 'O farol fica perto do mar.',
      },
    ],
    '6-7': [
      {
        id: 'farol-67-guiar',
        habilidade: 'navegacao',
        resposta: 'GUIAR OS BARCOS',
        tituloAntes: 'PARA QUE SERVE A LUZ DO',
        tituloDestaque: 'FAROL',
        opcoes: [
          { valor: 'GUIAR OS BARCOS', emoji: '⛵', rotulo: 'GUIAR OS BARCOS' },
          { valor: 'SECAGEM DE ROUPA', emoji: '👕', rotulo: 'SECAGEM DE ROUPA' },
          { valor: 'ESQUENTAR A ÁGUA', emoji: '♨️', rotulo: 'ESQUENTAR A ÁGUA' },
        ],
        frasePergunta: 'Para que serve o feixe de luz que gira no alto do farol?',
        fraseAcerto: 'Isso! Ele guia os barcos no escuro e avisa onde há pedras na costa!',
        fraseTenteDeNovo: 'Como a luz do farol ajuda os marinheiros à noite?',
        fraseRevela: 'Ela serve para guiar os barcos com segurança.',
      },
      {
        id: 'farol-67-alto',
        resposta: 'VER DE BEM LONGE',
        tituloAntes: 'POR QUE O FAROL É UMA TORRE TÃO',
        tituloDestaque: 'ALTA',
        opcoes: [
          { valor: 'VER DE BEM LONGE', emoji: '🔭', rotulo: 'VER DE BEM LONGE' },
          { valor: 'ESCONDER A LUZ',   emoji: '🙈', rotulo: 'ESCONDER A LUZ' },
          { valor: 'GUARDAR CARROS',   emoji: '🚗', rotulo: 'GUARDAR CARROS' },
        ],
        frasePergunta: 'Por que o farol é construído como uma torre bem alta na beira do mar?',
        fraseAcerto: 'Muito bem! Quanto mais alto o farol, mais longe os barcos conseguem ver a luz!',
        fraseTenteDeNovo: 'O que fica mais fácil quando a luz está lá no alto?',
        fraseRevela: 'Para os barcos verem a luz de bem longe.',
      },
      {
        id: 'farol-67-pedras',
        resposta: 'PEDRAS NA COSTA',
        tituloAntes: 'NO ESCURO, O FAROL AVISA OS NAVIOS SOBRE',
        tituloDestaque: 'QUAL PERIGO',
        opcoes: [
          { valor: 'PEDRAS NA COSTA', emoji: '🪨', rotulo: 'PEDRAS NA COSTA' },
          { valor: 'NUVENS NO CÉU',   emoji: '☁️', rotulo: 'NUVENS NO CÉU' },
          { valor: 'BORBOLETAS',      emoji: '🦋', rotulo: 'BORBOLETAS' },
        ],
        frasePergunta: 'Além de mostrar o caminho do porto, de qual perigo na beira do mar o farol avisa os navios?',
        fraseAcerto: 'Isso! Ele avisa sobre pedras e recifes para os barcos passarem longe!',
        fraseTenteDeNovo: 'O que pode bater no casco de um barco perto da praia?',
        fraseRevela: 'Ele avisa sobre as pedras na costa.',
      },
    ],
    '8-10': [
      {
        id: 'farol-810-sombra',
        resposta: 'BLOQUEAR A LUZ',
        tituloAntes: 'COMO SE FORMA UMA SOMBRA QUANDO A LUZ DO FAROL',
        tituloDestaque: 'BRILHA',
        opcoes: [
          { valor: 'BLOQUEAR A LUZ', emoji: '🔦', rotulo: 'BLOQUEAR A LUZ' },
          { valor: 'SOPRAR O VENTO', emoji: '💨', rotulo: 'SOPRAR O VENTO' },
          { valor: 'FAZER BARULHO',  emoji: '🔊', rotulo: 'FAZER BARULHO' },
        ],
        frasePergunta: 'Na ciência da luz, como se forma uma sombra atrás de um objeto?',
        fraseAcerto: 'Acertou! A sombra aparece quando um objeto bloqueia a passagem da luz!',
        fraseTenteDeNovo: 'O que acontece com o raio de luz quando um objeto fica na frente dele?',
        fraseRevela: 'A sombra se forma quando um objeto bloqueia a luz.',
      },
      {
        id: 'farol-810-lente',
        resposta: 'LENTE',
        tituloAntes: 'QUAL PEÇA DE VIDRO CONCENTRA A LUZ DO FAROL PRA IR',
        tituloDestaque: 'MAIS LONGE',
        opcoes: [
          { valor: 'LENTE',   emoji: '🔍', rotulo: 'LENTE' },
          { valor: 'MADEIRA', emoji: '🪵', rotulo: 'MADEIRA' },
          { valor: 'TECIDO',  emoji: '🧵', rotulo: 'TECIDO' },
        ],
        frasePergunta: 'Nos faróis, qual peça de vidro especial concentra a luz em um feixe forte que viaja quilômetros?',
        fraseAcerto: 'Muito bem! A lente concentra a luz para ela alcançar navios bem distantes!',
        fraseTenteDeNovo: 'Qual peça transparente de vidro direciona e amplia a luz?',
        fraseRevela: 'É a lente de vidro do farol.',
      },
      {
        id: 'farol-810-rotacao',
        habilidade: 'navegacao',
        resposta: 'ROTAÇÃO DA TERRA',
        tituloAntes: 'O QUE FAZ EXISTIR O DIA E A',
        tituloDestaque: 'NOITE',
        opcoes: [
          { valor: 'ROTAÇÃO DA TERRA', emoji: '🌍', rotulo: 'ROTAÇÃO DA TERRA' },
          { valor: 'ONDAS DO MAR',     emoji: '🌊', rotulo: 'ONDAS DO MAR' },
          { valor: 'CHUVA FORTE',      emoji: '🌧️', rotulo: 'CHUVA FORTE' },
        ],
        frasePergunta: 'O que faz o planeta alternar entre o dia iluminado pelo sol e a noite em que o farol acende?',
        fraseAcerto: 'Isso! O movimento de rotação da Terra em torno de si mesma cria o dia e a noite!',
        fraseTenteDeNovo: 'Qual movimento do nosso planeta faz o sol aparecer e desaparecer no céu?',
        fraseRevela: 'É o movimento de rotação da Terra.',
      },
    ],
  },
});

function criarGeradorBloco9(idLugar, habilidadePadrao) {
  return function sortearPerguntaBloco9(lugar, faixa = '3-5') {
    const faixaAtiva = normalizarFaixaEtaria(faixa);
    return sortearDeBancoFaixa({
      chave: `${idLugar}:${faixaAtiva}`,
      banco: BANCOS_BLOCO9[idLugar][faixaAtiva],
      lugar,
      faixa: faixaAtiva,
      idLugar,
      habilidadePadrao,
      dicaPadrao: 'MOSTRA PRO ÓRBI!',
    });
  };
}

const sortearPerguntaHospital = criarGeradorBloco9('HOSPITAL', 'cienciasVida');
const sortearPerguntaPorto = criarGeradorBloco9('PORTO', 'leituraGlobal');
const sortearPerguntaFarol = criarGeradorBloco9('FAROL', 'cienciasVida');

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
  HOSPITAL: sortearPerguntaHospital,
  PORTO: sortearPerguntaPorto,
  FAROL: sortearPerguntaFarol,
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