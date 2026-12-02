/**
 * Registro do Service Worker (Bloco 4 — PWA + Polimento Mobile).
 * Só registra em produção e após o evento `load`, para nunca competir com
 * o primeiro render ou o download dos chunks 3D.
 */
export function podeRegistrarSW({ prod, temNavigator = typeof navigator !== 'undefined', temSW = typeof navigator !== 'undefined' && 'serviceWorker' in navigator } = {}) {
  return Boolean(prod && temNavigator && temSW);
}

export function registrarServiceWorker() {
  const prod = Boolean(import.meta?.env?.PROD);
  if (!podeRegistrarSW({ prod })) return false;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Falha silenciosa: o jogo continua 100% funcional sem SW.
    });
  });
  return true;
}
