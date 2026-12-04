/**
 * Decide se é seguro pré-carregar a experiência 3D em segundo plano
 * sem desperdiçar dados em redes lentas ou modo economia de dados.
 */
export function podePreCarregarEmSegundoPlano(nav = typeof navigator !== 'undefined' ? navigator : null) {
  const conn = nav?.connection || nav?.mozConnection || nav?.webkitConnection;
  if (!conn) return true;
  if (conn.saveData) return false;
  const tipo = String(conn.effectiveType || '').toLowerCase();
  if (tipo === 'slow-2g' || tipo === '2g') return false;
  return true;
}

/**
 * Agenda a pré-carga da experiência 3D após o primeiro respiro do navegador,
 * retornando função de cancelamento.
 */
export function agendarPreCarregarJogo(
  preparar,
  { atrasoMs = 900, nav = undefined, agendador = undefined } = {}
) {
  if (typeof preparar !== 'function') return () => {};
  if (!podePreCarregarEmSegundoPlano(nav)) return () => {};

  const win = typeof window !== 'undefined' ? window : null;
  const usarIdle =
    !agendador && win && typeof win.requestIdleCallback === 'function';

  let cancelado = false;
  let idIdle = null;
  let idTimer = null;

  const disparar = () => {
    if (cancelado) return;
    try {
      const retorno = preparar();
      if (retorno && typeof retorno.catch === 'function') {
        retorno.catch(() => {});
      }
    } catch {
      // Pré-carga especulativa: falhas são ignoradas aqui para não gerar erro solto.
    }
  };

  if (typeof agendador === 'function') {
    const limpar = agendador(disparar, atrasoMs);
    return () => {
      cancelado = true;
      if (typeof limpar === 'function') limpar();
    };
  }

  if (usarIdle) {
    idIdle = win.requestIdleCallback(disparar, { timeout: Math.max(atrasoMs, 1500) });
    return () => {
      cancelado = true;
      if (idIdle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idIdle);
      }
    };
  }

  idTimer = setTimeout(disparar, Math.max(0, atrasoMs));
  return () => {
    cancelado = true;
    if (idTimer !== null) clearTimeout(idTimer);
  };
}
