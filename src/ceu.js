import { useSyncExternalStore } from 'react';

/**
 * CÉU — presets de hora do dia que a CRIANÇA comanda (dia/entardecer/noite).
 *
 * EXCEÇÃO consciente à régua "nada muda sozinho": o céu só muda NO TOQUE do
 * botão, troca INSTANTÂNEA (sem transição animada) — previsível, sob comando.
 *
 * Persistência em localStorage 'orbi-ceu', FORA do zustand/persist (mesmo
 * padrão do antigo 'orbi-som') — o schema do save fica intocado. Estado
 * compartilhado entre App (fundo/fog), <Ceu> (luzes) e HUD (botão) via um
 * mini-store com useSyncExternalStore, sem trazer zustand pra cá.
 *
 * LEGIBILIDADE É RÉGUA: a noite é azul PROFUNDO mas nunca escura a ponto de
 * esconder prédios/placas. As placas de letreiro são meshBasic (ignoram luz),
 * então já ficam legíveis; o ambient da noite (0.6) mantém os CORPOS dos
 * prédios visíveis, e o fundo noturno é bem mais claro que o navy do contorno
 * (senão o contorno dos prédios sumiria no céu).
 */
export const CEUS = {
  dia: {
    ambient: 1.04,
    directional: 1.0,
    hemisphere: 0.74,
    fundo: '#A8E4F7',
    fundoTranquilo: '#CEEAF2',
    neblina: '#CBEAF4',
    ceuLuz: '#FFF2CC',
    soloLuz: '#9E8B78',
    direcionalCor: '#FFE5AD',
    rotulo: '☀️',
    voz: 'olha, é dia de novo!',
  },
  entardecer: {
    ambient: 0.9,
    directional: 1.02,
    hemisphere: 0.65,
    fundo: '#9672D8',
    fundoTranquilo: '#B3A4D6',
    neblina: '#D699C4',
    ceuLuz: '#FFE0A3',
    soloLuz: '#6B5582',
    direcionalCor: '#FFC67D',
    rotulo: '🌆',
    voz: 'olha, o entardecer!',
  },
  noite: {
    ambient: 0.72,
    directional: 0.62,
    hemisphere: 0.52,
    fundo: '#30366F',
    fundoTranquilo: '#535B82',
    neblina: '#4B4380',
    ceuLuz: '#8178DC',
    soloLuz: '#252B55',
    direcionalCor: '#CDBEFF',
    rotulo: '🌙',
    voz: 'olha, anoiteceu!',
  },
};

const ORDEM = ['dia', 'entardecer', 'noite'];
const CHAVE = 'orbi-ceu';

function ler() {
  if (typeof localStorage === 'undefined') return 'dia';
  const v = localStorage.getItem(CHAVE);
  return CEUS[v] ? v : 'dia';
}

let atual = ler();
const ouvintes = new Set();

/** Avança dia → entardecer → noite → dia; grava e notifica. Devolve o novo id. */
export function ciclarCeu() {
  const i = ORDEM.indexOf(atual);
  atual = ORDEM[(i + 1) % ORDEM.length];
  try {
    localStorage.setItem(CHAVE, atual);
  } catch (_) {
    /* localStorage indisponível: segue em memória, sem quebrar */
  }
  ouvintes.forEach((l) => l());
  return atual;
}

function inscrever(l) {
  ouvintes.add(l);
  return () => ouvintes.delete(l);
}
function snapshot() {
  return atual;
}

/** id do preset atual (reativo — App/Ceu/HUD re-renderizam na troca). */
export function useCeuId() {
  return useSyncExternalStore(inscrever, snapshot, snapshot);
}
