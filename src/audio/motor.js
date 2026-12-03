/**
 * Motor suave sintetizado via Web Audio API — sem arquivos externos.
 * Conforto acústico (régua TEA+TDAH):
 *   - onda triangle + filtro passa-baixas (som redondo, sem estridência);
 *   - transições apenas com setTargetAtTime (zero cliques/estalos);
 *   - lazy init: só cria o AudioContext quando o carro realmente se move;
 *   - respeita preferencias.sons, preferencias.modoTranquilo, pausas de painel
 *     e faz ducking automático quando o Órbi está falando.
 */

import { useGame } from '../store/useGame.js';
import { parametrosMotorSuave } from '../visual/carro-dinamica.js';

let ctx = null;
let osc = null;
let lfo = null;
let lfoGain = null;
let filtro = null;
let ganho = null;

function estaFalando() {
  return typeof window !== 'undefined' && Boolean(window.speechSynthesis?.speaking);
}

function garantirGrafo() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      osc = ctx.createOscillator();
      lfo = ctx.createOscillator();
      lfoGain = ctx.createGain();
      filtro = ctx.createBiquadFilter();
      ganho = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(68, ctx.currentTime);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(8, ctx.currentTime);
      lfoGain.gain.setValueAtTime(2.0, ctx.currentTime);

      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(220, ctx.currentTime);
      filtro.Q.setValueAtTime(0.7, ctx.currentTime);

      ganho.gain.setValueAtTime(0, ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(filtro);
      filtro.connect(ganho);
      ganho.connect(ctx.destination);
      osc.start();
      lfo.start();
    } catch {
      ctx = null;
      osc = null;
      lfo = null;
      lfoGain = null;
      filtro = null;
      ganho = null;
      return null;
    }
  }

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

/**
 * Atualiza o motor continuamente a partir do useFrame do Car.jsx.
 */
export function atualizarMotorSuave({
  vF = 0,
  vMax = 14,
  acelerando = false,
  intensidadeDrift = 0,
  pausado = false,
} = {}) {
  const prefs = useGame.getState().preferencias || {};
  const somLigado = prefs.sons !== false;
  const tranquilo = Boolean(prefs.modoTranquilo);

  const params = parametrosMotorSuave({
    vF,
    vMax,
    acelerando,
    intensidadeDrift,
    somLigado,
    tranquilo,
    pausado,
    falando: estaFalando(),
  });

  if (!params.ativo) {
    if (ctx && ganho) {
      ganho.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    }
    return;
  }

  const a = garantirGrafo();
  if (!a || !osc || !filtro || !ganho) return;

  const agora = a.currentTime;
  osc.frequency.setTargetAtTime(params.frequenciaHz, agora, 0.06);
  if (lfo && lfoGain) {
    const taxaLfo = 7 + Math.max(0, params.frequenciaHz - 68) * 0.08;
    lfo.frequency.setTargetAtTime(taxaLfo, agora, 0.08);
    lfoGain.gain.setTargetAtTime(tranquilo ? 0.7 : 2.1, agora, 0.08);
  }
  filtro.frequency.setTargetAtTime(params.filtroHz, agora, 0.07);
  ganho.gain.setTargetAtTime(params.ganho, agora, 0.08);
}

/**
 * Silencia suavemente o motor (painel aberto, pausa ou desmontagem do carro).
 */
export function pararMotorSuave() {
  if (ctx && ganho) {
    ganho.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  }
}
