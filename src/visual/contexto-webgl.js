/**
 * Proteção contra perda de contexto WebGL no <Canvas> (comum em celulares
 * ao alternar abas ou sob pressão de memória).
 *
 * Aguarda um período de graça antes de notificar perda definitiva, permitindo
 * a restauração automática do contexto pelo navegador/Three.js. O prazo só
 * corre enquanto a página estiver visível.
 *
 * Sem React e sem Three.js: testável diretamente em node:test e fora do
 * pacote inicial (importado apenas por GameExperience.jsx).
 */
export const PERIODO_GRACA_WEBGL_MS = 3000;

const RELOGIO_PADRAO = {
  setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
  clearTimeout: (id) => globalThis.clearTimeout(id),
};

function normalizarPrazo(valor) {
  return Number.isFinite(valor) && valor >= 0 ? valor : PERIODO_GRACA_WEBGL_MS;
}

function resolverDocumento(documento) {
  if (documento !== undefined) return documento;
  return typeof document !== 'undefined' ? document : null;
}

export function instalarProtecaoWebGL(alvo, aoPerder, opcoes = {}) {
  if (
    !alvo ||
    typeof alvo.addEventListener !== 'function' ||
    typeof alvo.removeEventListener !== 'function'
  ) {
    return () => {};
  }

  const cfg = opcoes ?? {};
  const prazoMs = normalizarPrazo(cfg.periodoGracaMs);
  const relogio = {
    setTimeout: cfg.relogio?.setTimeout ?? RELOGIO_PADRAO.setTimeout,
    clearTimeout: cfg.relogio?.clearTimeout ?? RELOGIO_PADRAO.clearTimeout,
  };
  const documento = resolverDocumento(cfg.documento);
  const escutandoDocumento = Boolean(
    documento &&
      typeof documento.addEventListener === 'function' &&
      typeof documento.removeEventListener === 'function'
  );

  let timerId = null;
  let perdido = false;
  let disparado = false;
  let limpo = false;
  let eventoPerda = null;

  const estaOculta = () => documento?.visibilityState === 'hidden';

  const cancelarTimer = () => {
    if (timerId !== null) {
      relogio.clearTimeout(timerId);
      timerId = null;
    }
  };

  const agendarPrazo = () => {
    if (limpo || disparado || !perdido || timerId !== null || estaOculta()) {
      return;
    }
    timerId = relogio.setTimeout(() => {
      timerId = null;
      if (limpo || disparado || !perdido || estaOculta()) {
        return;
      }
      disparado = true;
      if (typeof aoPerder === 'function') {
        aoPerder(eventoPerda);
      }
    }, prazoMs);
  };

  const aoPerderContexto = (evento) => {
    if (evento && typeof evento.preventDefault === 'function') {
      evento.preventDefault();
    }
    if (limpo || disparado) {
      return;
    }
    if (!perdido) {
      eventoPerda = evento;
    }
    perdido = true;
    agendarPrazo();
  };

  const aoRestaurarContexto = () => {
    perdido = false;
    eventoPerda = null;
    cancelarTimer();
  };

  const aoMudarVisibilidade = () => {
    if (estaOculta()) {
      cancelarTimer();
      return;
    }
    if (perdido && !disparado && !limpo) {
      agendarPrazo();
    }
  };

  alvo.addEventListener('webglcontextlost', aoPerderContexto, false);
  alvo.addEventListener('webglcontextrestored', aoRestaurarContexto, false);
  if (escutandoDocumento) {
    documento.addEventListener('visibilitychange', aoMudarVisibilidade, false);
  }

  return () => {
    if (limpo) return;
    limpo = true;
    perdido = false;
    eventoPerda = null;
    cancelarTimer();
    alvo.removeEventListener('webglcontextlost', aoPerderContexto, false);
    alvo.removeEventListener('webglcontextrestored', aoRestaurarContexto, false);
    if (escutandoDocumento) {
      documento.removeEventListener('visibilitychange', aoMudarVisibilidade, false);
    }
  };
}
