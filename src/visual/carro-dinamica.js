/**
 * Dinâmica visual e auxiliar de direção do Carro do Órbi (funções puras).
 * Mantém a física do Rapier estável e previsível (régua TEA) enquanto
 * entrega resposta visual viva nas curvas, rodas, lanternas, propulsores e Órbi.
 */

export const ESTERCO_MAX = 0.42;      // rad (~24°) nas rodas dianteiras
export const ROLL_MAX = 0.085;        // inclinação lateral visual nas curvas
export const PITCH_MAX = 0.055;       // mergulho/empinada leve ao frear/acelerar
export const CABECA_CURVA_MAX = 0.36; // rad (~20°) que o Órbi vira o olhar na curva
export const ANTENA_BALANCO_MAX = 0.24;

/**
 * Curva progressiva de esterço: mais ágil em baixa velocidade (manobras
 * no celular) sem perder firmeza em velocidade plena.
 */
export function fatorEsterco(vF, vMax) {
  const vel = Math.abs(vF);
  if (vel < 0.25 || vMax <= 0) return 0;
  const norm = Math.min(1, vel / vMax);
  return Math.min(1, Math.pow(norm, 0.58) * 1.12);
}

/**
 * Ângulo alvo (rad) das rodas dianteiras conforme comando de direção.
 */
export function anguloRodasDianteiras({ left, right }) {
  const dir = (left ? 1 : 0) - (right ? 1 : 0);
  return dir * ESTERCO_MAX;
}

/**
 * Inclinação puramente visual da carroceria (roll lateral + pitch longitudinal).
 * No Modo Tranquilo retorna sempre zero para preservar conforto sensorial.
 */
export function suspensaoVisual({ vF, vMax, left, right, up, down, space, tranquilo, intensidadeBoost = 0 }) {
  if (tranquilo) return { roll: 0, pitch: 0 };

  const dir = (left ? 1 : 0) - (right ? 1 : 0);
  const velFator = vMax > 0 ? Math.min(1, Math.abs(vF) / vMax) : 0;
  const sgn = Math.sign(vF) || 1;

  // Curva inclina suavemente para fora
  const roll = -dir * velFator * sgn * ROLL_MAX * (space ? 1.25 : 1);

  // Acelerar levanta levemente a frente; frear/ré mergulha suavemente
  let pitch = 0;
  if (intensidadeBoost > 0) pitch = -PITCH_MAX * (0.75 + Math.min(1, intensidadeBoost) * 0.45);
  else if (up && !down) pitch = -PITCH_MAX * 0.7;
  else if ((down && vF > 0.5) || (space && velFator > 0.2)) pitch = PITCH_MAX;
  else if (down) pitch = PITCH_MAX * 0.55;

  return { roll, pitch };
}

/**
 * Estado das lanternas traseiras (freio + luz de ré).
 */
export function estadoLanternas({ down, space, vF, luzNoiteAtiva, tranquilo = false }) {
  const re = Boolean(down && vF <= 0.4);
  const freio = Boolean((down && vF > 0.4) || space);
  const emissiveFreio = freio ? 1.55 : luzNoiteAtiva ? 0.75 : 0.12;
  const emissiveRe = re ? 1.35 : 0.05;
  const fatorCalma = tranquilo ? 0.45 : 1;
  const opacidadeHaloFreio = Number(((freio ? 0.46 : luzNoiteAtiva ? 0.14 : 0) * fatorCalma).toFixed(3));
  const opacidadeHaloRe = Number(((re ? 0.36 : 0) * fatorCalma).toFixed(3));
  return { freio, re, emissiveFreio, emissiveRe, opacidadeHaloFreio, opacidadeHaloRe };
}

/**
 * Brilho suave dos mini-propulsores traseiros ao acelerar.
 * No Modo Tranquilo fica sempre baixo para evitar estímulo excessivo.
 */
export function intensidadePropulsor({
  up,
  vF,
  tranquilo,
  luzNoiteAtiva,
  intensidadeBoost = 0,
  driftPronto = false,
}) {
  if (tranquilo) return luzNoiteAtiva ? 0.25 : 0.1;
  const boost = Math.max(0, Math.min(1, Number.isFinite(intensidadeBoost) ? intensidadeBoost : 0));
  if (boost > 0) return Number((1.75 + boost * 1.45).toFixed(2));
  if (driftPronto) return luzNoiteAtiva ? 1.85 : 1.55;
  if (up && vF > 0.3) return luzNoiteAtiva ? 1.45 : 1.15;
  return luzNoiteAtiva ? 0.4 : 0.15;
}

/**
 * Animação sutil do Órbi no volante: vira a cabeça para a curva e balança
 * levemente a anteninha ao acelerar. Desligada no Modo Tranquilo.
 */
export function animacaoOrbiNoVolante({ left, right, up, vF, vMax, tempo, tranquilo }) {
  if (tranquilo) return { cabecaYaw: 0, antenaPitch: 0 };

  const dir = (left ? 1 : 0) - (right ? 1 : 0);
  const velFator = vMax > 0 ? Math.min(1, Math.abs(vF) / vMax) : 0;
  const cabecaYaw = dir * CABECA_CURVA_MAX * Math.max(0.35, velFator);

  const onda = Math.sin((tempo || 0) * 14) * 0.25;
  const acelerando = up && vF > 0.4 ? 1 : 0;
  const antenaPitch = acelerando * (ANTENA_BALANCO_MAX * 0.65 + onda * 0.25);

  return { cabecaYaw, antenaPitch };
}

/**
 * Decide se pequenas nuvenzinhas discretas de curva/drift aparecem atrás das rodas.
 * Sempre desligadas no Modo Tranquilo.
 */
export function mostrarPoeiraCurva({ left, right, space, vF, tranquilo }) {
  if (tranquilo) return false;
  const virando = Boolean(left || right);
  const vel = Math.abs(vF);
  return vel > 3.5 && (space || (virando && vel > 7.5));
}

export const DRIFT_VEL_MIN = 3.2;     // velocidade mínima para iniciar drift controlado
export const DRIFT_ANGULO_MAX = 0.56; // rad (~32°) de ângulo visual estilizado na traseira

function numeroSeguro(valor, padrao = 0) {
  return Number.isFinite(valor) ? valor : padrao;
}

function limitar(valor, min, max) {
  return Math.max(min, Math.min(max, valor));
}

/**
 * Estado puro do drift assistido (estilo arcade amigável para 3 a 10 anos).
 * Mantém aderência mínima controlada para o carro nunca rodar sem controle
 * e realinha suavemente assim que o freio de mão (space) é solto.
 * No Modo Tranquilo fica sempre desligado.
 */
export function estadoDriftCarro({
  vF = 0,
  vMax = 16,
  left = false,
  right = false,
  space = false,
  driftAnterior = 0,
  dt = 1 / 60,
  tranquilo = false,
} = {}) {
  if (tranquilo) {
    return {
      ativo: false,
      intensidade: 0,
      driftAtual: 0,
      anguloVisual: 0,
      fatorAderencia: 1,
      emitirPoeira: false,
    };
  }

  const vFSafe = numeroSeguro(vF, 0);
  const vMaxSafe = Math.max(1, numeroSeguro(vMax, 16));
  const dtSafe = limitar(numeroSeguro(dt, 1 / 60), 0, 0.05);
  const anteriorSafe = limitar(numeroSeguro(driftAnterior, 0), -1, 1);

  const dir = (left ? 1 : 0) - (right ? 1 : 0);
  const vel = Math.abs(vFSafe);

  let alvo = 0;
  if (space && vel >= DRIFT_VEL_MIN && dir !== 0) {
    const faixaVel = Math.max(1, vMaxSafe - DRIFT_VEL_MIN);
    const escalaVel = limitar((vel - DRIFT_VEL_MIN) / faixaVel, 0, 1);
    alvo = dir * (0.35 + escalaVel * 0.65);
  }

  const taxa = alvo !== 0 ? 7.5 : 10.0;
  const alpha = 1 - Math.exp(-taxa * dtSafe);
  let driftAtual = anteriorSafe + (alvo - anteriorSafe) * alpha;

  if (alvo === 0 && Math.abs(driftAtual) < 0.005) {
    driftAtual = 0;
  }
  driftAtual = limitar(driftAtual, -1, 1);

  const intensidade = limitar(Math.abs(driftAtual), 0, 1);
  const ativo = intensidade > 0.08;
  const sgn = vFSafe < -0.1 ? -1 : 1;
  const anguloVisual = driftAtual * sgn * DRIFT_ANGULO_MAX;
  const fatorAderencia = 1 - intensidade * 0.42;
  const emitirPoeira = ativo && vel >= DRIFT_VEL_MIN;

  return {
    ativo,
    intensidade,
    driftAtual,
    anguloVisual,
    fatorAderencia,
    emitirPoeira,
  };
}

/**
 * Parâmetros puros para o sintetizador de motor suave (Web Audio API).
 * Respeita silêncio (som desligado/pausa), reduz volume quando o Órbi fala
 * (ducking) e suaviza ganho e brilho no Modo Tranquilo.
 */
export function parametrosMotorSuave({
  vF = 0,
  vMax = 16,
  acelerando = false,
  intensidadeDrift = 0,
  somLigado = true,
  tranquilo = false,
  pausado = false,
  falando = false,
} = {}) {
  if (!somLigado || pausado) {
    return { ativo: false, frequenciaHz: 68, ganho: 0, filtroHz: 220 };
  }

  const vel = Math.abs(numeroSeguro(vF, 0));
  const vMaxSafe = Math.max(1, numeroSeguro(vMax, 16));
  const normVel = limitar(vel / vMaxSafe, 0, 1);
  const drift = limitar(numeroSeguro(intensidadeDrift, 0), 0, 1);
  const emMovimento = vel > 0.15 || Boolean(acelerando);

  if (!emMovimento) {
    return { ativo: false, frequenciaHz: 68, ganho: 0, filtroHz: 220 };
  }

  const frequenciaHz = Number((68 + normVel * 107 + drift * 18).toFixed(2));
  let filtroHz = 220 + normVel * 240 + drift * 40;
  let ganho = 0.012 + normVel * 0.026 + (acelerando ? 0.014 : 0) + drift * 0.014;

  if (tranquilo) {
    ganho *= 0.35;
    filtroHz = Math.min(filtroHz, 300);
  }
  if (falando) {
    ganho *= 0.15;
  }

  ganho = Number(limitar(ganho, 0, 0.1).toFixed(4));
  filtroHz = Number(limitar(filtroHz, 180, 520).toFixed(2));

  return {
    ativo: ganho > 0.001,
    frequenciaHz,
    ganho,
    filtroHz,
  };
}

export const BOOST_CARGA_MIN_S = 0.75; // tempo de drift para carregar o mini-embalo
export const BOOST_DURACAO_S = 0.70;   // duração suave do mini-embalo ao soltar
export const BOOST_BONUS_VEL = 0.28;   // +28% de velocidade máxima durante o embalo

/**
 * Mini-embalo controlado ao sair de um drift sustentado (estilo arcade amigável).
 * - Carrega enquanto o drift está ativo em movimento para frente;
 * - Ao soltar o drift carregado, entrega embalo previsível e decaimento suave;
 * - Desligado no Modo Tranquilo.
 */
export function estadoBoostDrift({
  driftAtivo = false,
  intensidadeDrift = 0,
  vF = 0,
  cargaAnterior = 0,
  boostRestanteAnterior = 0,
  dt = 1 / 60,
  tranquilo = false,
} = {}) {
  if (tranquilo) {
    return {
      carga: 0,
      pronto: false,
      boostRestante: 0,
      intensidadeBoost: 0,
      disparou: false,
      fatorVelocidade: 1,
    };
  }

  const dtSafe = limitar(numeroSeguro(dt, 1 / 60), 0, 0.05);
  const vFSafe = numeroSeguro(vF, 0);
  const driftInt = limitar(numeroSeguro(intensidadeDrift, 0), 0, 1);

  let carga = limitar(numeroSeguro(cargaAnterior, 0), 0, BOOST_CARGA_MIN_S);
  let boostRestante = Math.max(0, numeroSeguro(boostRestanteAnterior, 0) - dtSafe);
  let disparou = false;

  if (driftAtivo && driftInt > 0.2 && vFSafe > 2.5) {
    carga = Math.min(BOOST_CARGA_MIN_S, carga + dtSafe);
  } else if (carga >= BOOST_CARGA_MIN_S && vFSafe > 2.0) {
    boostRestante = BOOST_DURACAO_S;
    disparou = true;
    carga = 0;
  } else {
    carga = Math.max(0, carga - dtSafe * 2.5);
  }

  const intensidadeBoost =
    boostRestante > 0 ? limitar(boostRestante / BOOST_DURACAO_S, 0, 1) : 0;
  const fatorVelocidade = 1 + intensidadeBoost * BOOST_BONUS_VEL;

  return {
    carga,
    pronto: carga >= BOOST_CARGA_MIN_S,
    boostRestante,
    intensidadeBoost,
    disparou,
    fatorVelocidade,
  };
}

export const COR_PROPULSOR_NORMAL = '#63C5FF';
export const COR_PROPULSOR_PRONTO = '#FFC53D';

/**
 * Sinal visual diegético nos mini-propulsores traseiros para indicar a carga
 * do mini-embalo sem poluir o HUD:
 * - carregando: halo azul suave cresce proporcionalmente;
 * - pronto / boost ativo: vira dourado-sol e expande suavemente;
 * - Modo Tranquilo: sempre desligado.
 */
export function sinalPropulsorBoost({
  carga = 0,
  cargaMin = BOOST_CARGA_MIN_S,
  pronto = false,
  intensidadeBoost = 0,
  tranquilo = false,
} = {}) {
  if (tranquilo) {
    return {
      cor: COR_PROPULSOR_NORMAL,
      opacidadeHalo: 0,
      escalaHalo: 0.7,
    };
  }

  const boost = limitar(numeroSeguro(intensidadeBoost, 0), 0, 1);
  if (boost > 0) {
    return {
      cor: COR_PROPULSOR_PRONTO,
      opacidadeHalo: Number((0.35 + boost * 0.45).toFixed(3)),
      escalaHalo: Number((0.95 + boost * 0.4).toFixed(3)),
    };
  }

  if (pronto) {
    return {
      cor: COR_PROPULSOR_PRONTO,
      opacidadeHalo: 0.58,
      escalaHalo: 1.12,
    };
  }

  const minSafe = Math.max(0.05, numeroSeguro(cargaMin, BOOST_CARGA_MIN_S));
  const progresso = limitar(numeroSeguro(carga, 0) / minSafe, 0, 1);
  if (progresso <= 0.08) {
    return {
      cor: COR_PROPULSOR_NORMAL,
      opacidadeHalo: 0,
      escalaHalo: 0.7,
    };
  }

  return {
    cor: COR_PROPULSOR_NORMAL,
    opacidadeHalo: Number((progresso * 0.34).toFixed(3)),
    escalaHalo: Number((0.7 + progresso * 0.3).toFixed(3)),
  };
}
