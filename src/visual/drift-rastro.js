/**
 * Rastro visual do drift e curvas fechadas (Fatia 2) — lógica pura de pools
 * circulares para marcas de pneu no asfalto e fumaça solta no espaço do mundo.
 *
 * Sem Three.js e sem React: testável diretamente em node:test.
 * Zero alocação por frame: reutiliza os objetos pré-alocados no pool.
 */

import { Y_MARCA_PNEU } from '../city/alturas.js';

export const CAPACIDADE_MARCAS = 120;
export const CAPACIDADE_FUMACA = 48;

const DIST_MIN_MARCA = 0.32;
const INTERVALO_FUMACA_S = 0.048;
const VIDA_MARCA_S = 2.3;
const VIDA_FUMACA_S = 0.68;

/**
 * Converte um ponto local do carro (lx direita, lz frente) para coordenadas de mundo.
 */
export function pontoLocalParaMundo(carX, carZ, anguloY, lx, lz) {
  const sin = Math.sin(anguloY);
  const cos = Math.cos(anguloY);
  return {
    x: carX + cos * lx + sin * lz,
    z: carZ - sin * lx + cos * lz,
  };
}

/**
 * Pool circular de marcas de pneu no asfalto.
 */
export function criarPoolMarcas(capacidade = CAPACIDADE_MARCAS) {
  const itens = Array.from({ length: capacidade }, () => ({
    ativa: false,
    x: 0,
    y: 0,
    z: 0,
    rotY: 0,
    largura: 1,
    comprimento: 1,
    idade: 0,
    vidaMax: VIDA_MARCA_S,
  }));

  let cursor = 0;
  let ultimoX = NaN;
  let ultimoZ = NaN;

  function emitirUma(x, y, z, rotY, largura, comprimento) {
    const slot = itens[cursor];
    cursor = (cursor + 1) % capacidade;
    slot.ativa = true;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.rotY = rotY;
    slot.largura = largura;
    slot.comprimento = comprimento;
    slot.idade = 0;
    slot.vidaMax = VIDA_MARCA_S;
  }

  return {
    itens,

    limpar() {
      for (let i = 0; i < itens.length; i++) itens[i].ativa = false;
      ultimoX = NaN;
      ultimoZ = NaN;
    },

    /**
     * Atualiza a idade das marcas e emite um par atrás das rodas traseiras
     * quando o drift está ativo e o carro percorreu a distância mínima.
     */
    atualizar({
      dt = 0,
      emitir = false,
      tranquilo = false,
      carX = 0,
      chaoY = 0.03,
      carZ = 0,
      anguloChassi = 0,
      anguloMovimento = 0,
      intensidade = 0,
      offsetLateral = 0.9,
      offsetTraseiro = -0.9,
    } = {}) {
      if (tranquilo) {
        this.limpar();
        return;
      }

      for (let i = 0; i < itens.length; i++) {
        const m = itens[i];
        if (!m.ativa) continue;
        m.idade += dt;
        if (m.idade >= m.vidaMax) {
          m.ativa = false;
        }
      }

      if (!emitir || intensidade <= 0.12) {
        ultimoX = NaN;
        ultimoZ = NaN;
        return;
      }

      const dx = Number.isNaN(ultimoX) ? Infinity : carX - ultimoX;
      const dz = Number.isNaN(ultimoZ) ? Infinity : carZ - ultimoZ;
      if (dx * dx + dz * dz < DIST_MIN_MARCA * DIST_MIN_MARCA) {
        return;
      }

      ultimoX = carX;
      ultimoZ = carZ;

      const largura = 0.85 + Math.min(1, intensidade) * 0.45;
      const comprimento = 1.0 + Math.min(1, intensidade) * 0.35;

      const esq = pontoLocalParaMundo(carX, carZ, anguloChassi, -offsetLateral, offsetTraseiro);
      const dir = pontoLocalParaMundo(carX, carZ, anguloChassi, +offsetLateral, offsetTraseiro);

      emitirUma(esq.x, chaoY, esq.z, anguloMovimento, largura, comprimento);
      emitirUma(dir.x, chaoY, dir.z, anguloMovimento, largura, comprimento);
    },
  };
}

/**
 * Fator de escala (0..1) de uma marca de pneu ao longo da vida:
 * mantém cheia na primeira metade e afina suavemente até desaparecer.
 */
export function escalaMarcaPneu(idade, vidaMax = VIDA_MARCA_S) {
  if (vidaMax <= 0) return 0;
  const t = Math.max(0, Math.min(1, idade / vidaMax));
  if (t <= 0.45) return 1;
  return Math.max(0, 1 - (t - 0.45) / 0.55);
}

/**
 * Pool circular de fumaça solta no espaço do mundo.
 */
export function criarPoolFumaca(capacidade = CAPACIDADE_FUMACA) {
  const itens = Array.from({ length: capacidade }, () => ({
    ativa: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    idade: 0,
    vidaMax: VIDA_FUMACA_S,
    escalaMax: 1,
  }));

  let cursor = 0;
  let acumulador = INTERVALO_FUMACA_S;
  let alternador = 0;

  function emitirUma(x, y, z, vx, vy, vz, escalaMax) {
    const slot = itens[cursor];
    cursor = (cursor + 1) % capacidade;
    slot.ativa = true;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    slot.idade = 0;
    slot.vidaMax = VIDA_FUMACA_S;
    slot.escalaMax = escalaMax;
  }

  return {
    itens,

    limpar() {
      for (let i = 0; i < itens.length; i++) itens[i].ativa = false;
      acumulador = INTERVALO_FUMACA_S;
    },

    atualizar({
      dt = 0,
      emitir = false,
      tranquilo = false,
      carX = 0,
      chaoY = 0.2,
      carZ = 0,
      anguloChassi = 0,
      intensidade = 0,
      offsetLateral = 0.82,
      offsetTraseiro = -1.1,
    } = {}) {
      if (tranquilo) {
        this.limpar();
        return;
      }

      for (let i = 0; i < itens.length; i++) {
        const f = itens[i];
        if (!f.ativa) continue;
        f.idade += dt;
        if (f.idade >= f.vidaMax) {
          f.ativa = false;
          continue;
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.z += f.vz * dt;
      }

      if (!emitir) {
        acumulador = Math.min(acumulador + dt, INTERVALO_FUMACA_S);
        return;
      }

      acumulador += dt;
      if (acumulador < INTERVALO_FUMACA_S) return;
      acumulador = 0;

      const sin = Math.sin(anguloChassi);
      const cos = Math.cos(anguloChassi);
      const escalaMax = 0.8 + Math.min(1, intensidade) * 0.95;

      // Emite atrás das duas rodas traseiras com leve dispersão lateral
      for (const lado of [-1, 1]) {
        alternador = (alternador + 1) % 4;
        const variacao = (alternador - 1.5) * 0.08;
        const p = pontoLocalParaMundo(
          carX,
          carZ,
          anguloChassi,
          lado * offsetLateral,
          offsetTraseiro + variacao
        );
        const vx = cos * lado * 0.42 - sin * 0.35;
        const vz = -sin * lado * 0.42 - cos * 0.35;
        emitirUma(p.x, chaoY, p.z, vx, 0.95 + Math.abs(variacao), vz, escalaMax);
      }
    },
  };
}

/**
 * Curva de escala (0..escalaMax) da fumaça: nasce macia, expande e dissipa até 0.
 */
export function escalaParticulaFumaca(idade, vidaMax = VIDA_FUMACA_S, escalaMax = 1) {
  if (vidaMax <= 0) return 0;
  const t = Math.max(0, Math.min(1, idade / vidaMax));
  if (t >= 1) return 0;
  return Math.sin(Math.pow(t, 0.65) * Math.PI) * escalaMax;
}

/**
 * Calcula a altura Y da marca de pneu acima do asfalto, com piso em Y_MARCA_PNEU.
 */
export function alturaMarca(yCentroCarro, alturaCarro) {
  return Math.max(Y_MARCA_PNEU, yCentroCarro - alturaCarro / 2 + Y_MARCA_PNEU);
}
