/**
 * Configura e valida os modos de câmera do Órbi:
 * - 'cidade': câmera 2,5D elevada padrão (ideal para orientação e crianças 3-5 anos)
 * - 'passeio': enquadramento mais próximo e baixo para sentir o percurso e o horizonte
 *
 * Regra TEA / Modo Tranquilo: no Modo Tranquilo o modo fica travado em 'cidade'
 * e a transição não aplica efeitos bruscos.
 */
export const MODOS_CAMERA = Object.freeze({
  cidade: Object.freeze({
    id: 'cidade',
    rotulo: 'CIDADE',
    fatorZoom: 1,
    deltaY: 0,
    suavizacaoModo: 6.5,
  }),
  passeio: Object.freeze({
    id: 'passeio',
    rotulo: 'PASSEIO',
    fatorZoom: 1.24,
    deltaY: -0.35,
    suavizacaoModo: 4.5,
  }),
});

export function normalizarModoCamera(modo, { tranquilo = false } = {}) {
  if (tranquilo) return 'cidade';
  return modo === 'passeio' ? 'passeio' : 'cidade';
}

export function alternarModoCamera(modoAtual, { tranquilo = false } = {}) {
  if (tranquilo) return 'cidade';
  return normalizarModoCamera(modoAtual) === 'cidade' ? 'passeio' : 'cidade';
}

export function criarEstadoPasseio(modoInicial = 'cidade') {
  const ativo = normalizarModoCamera(modoInicial) === 'passeio' ? 1 : 0;
  return {
    fatorZoomAtual: ativo ? MODOS_CAMERA.passeio.fatorZoom : 1,
    deltaYAtual: ativo ? MODOS_CAMERA.passeio.deltaY : 0,
  };
}

export function avancarEstadoPasseio(estado, modoDesejado, dt, { tranquilo = false } = {}) {
  const modoEfetivo = normalizarModoCamera(modoDesejado, { tranquilo });
  const cfg = MODOS_CAMERA[modoEfetivo];
  const dtSeguro = Math.min(Math.max(Number(dt) || 0, 0), 0.05);
  const alpha = 1 - Math.exp(-cfg.suavizacaoModo * dtSeguro);

  estado.fatorZoomAtual += (cfg.fatorZoom - estado.fatorZoomAtual) * alpha;
  estado.deltaYAtual += (cfg.deltaY - estado.deltaYAtual) * alpha;
  return estado;
}
