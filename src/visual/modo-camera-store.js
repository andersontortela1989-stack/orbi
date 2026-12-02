import { useSyncExternalStore } from 'react';
import { alternarModoCamera, normalizarModoCamera } from './camera-passeio.js';

const CHAVE = 'orbi-modo-camera';

function lerInicial() {
  if (typeof localStorage === 'undefined') return 'cidade';
  try {
    return normalizarModoCamera(localStorage.getItem(CHAVE));
  } catch (_) {
    return 'cidade';
  }
}

let modoAtual = lerInicial();
const ouvintes = new Set();

function notificar() {
  ouvintes.forEach((l) => l());
}

export function obterModoCamera({ tranquilo = false } = {}) {
  return normalizarModoCamera(modoAtual, { tranquilo });
}

export function ciclarModoCamera({ tranquilo = false } = {}) {
  const proximo = alternarModoCamera(modoAtual, { tranquilo });
  modoAtual = proximo;
  if (!tranquilo && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(CHAVE, proximo);
    } catch (_) {
      /* segue em memória se localStorage estiver indisponível */
    }
  }
  notificar();
  return proximo;
}

function inscrever(l) {
  ouvintes.add(l);
  return () => ouvintes.delete(l);
}

function snapshot() {
  return modoAtual;
}

export function useModoCamera({ tranquilo = false } = {}) {
  const bruto = useSyncExternalStore(inscrever, snapshot, snapshot);
  return normalizarModoCamera(bruto, { tranquilo });
}
