/**
 * Limites físicos do mundo e rede de resgate do carro.
 * Mantém o carro sempre dentro do terreno 400×400 (evita queda no vazio)
 * e garante recuperação imediata caso escape por qualquer motivo.
 */

export const TAMANHO_CHAO = 400;
export const MEIO_CHAO = TAMANHO_CHAO / 2; // 200
export const LIMITE_DIRIGIVEL = 192;       // 8u de margem antes da borda visual
export const ALTURA_PAREDE = 12;
export const ESPESSURA_PAREDE = 2;

export const Y_RESGATE = -2.5;
export const POSICAO_RESGATE = Object.freeze([0, 1.2, 0]);

/**
 * 4 barreiras invisíveis (Norte, Sul, Oeste, Leste) para CuboidCollider do Rapier.
 * args = [meiaLargura, meiaAltura, meiaProfundidade].
 */
export const PAREDES_LIMITE = Object.freeze([
  Object.freeze({
    id: 'norte',
    pos: Object.freeze([0, ALTURA_PAREDE / 2, -(LIMITE_DIRIGIVEL + ESPESSURA_PAREDE / 2)]),
    args: Object.freeze([LIMITE_DIRIGIVEL + ESPESSURA_PAREDE, ALTURA_PAREDE / 2, ESPESSURA_PAREDE / 2]),
  }),
  Object.freeze({
    id: 'sul',
    pos: Object.freeze([0, ALTURA_PAREDE / 2, LIMITE_DIRIGIVEL + ESPESSURA_PAREDE / 2]),
    args: Object.freeze([LIMITE_DIRIGIVEL + ESPESSURA_PAREDE, ALTURA_PAREDE / 2, ESPESSURA_PAREDE / 2]),
  }),
  Object.freeze({
    id: 'oeste',
    pos: Object.freeze([-(LIMITE_DIRIGIVEL + ESPESSURA_PAREDE / 2), ALTURA_PAREDE / 2, 0]),
    args: Object.freeze([ESPESSURA_PAREDE / 2, ALTURA_PAREDE / 2, LIMITE_DIRIGIVEL + ESPESSURA_PAREDE]),
  }),
  Object.freeze({
    id: 'leste',
    pos: Object.freeze([LIMITE_DIRIGIVEL + ESPESSURA_PAREDE / 2, ALTURA_PAREDE / 2, 0]),
    args: Object.freeze([ESPESSURA_PAREDE / 2, ALTURA_PAREDE / 2, LIMITE_DIRIGIVEL + ESPESSURA_PAREDE]),
  }),
]);

/**
 * Retorna true se o carro caiu abaixo do chão ou escapou da área do terreno.
 */
export function precisaResgate(x = 0, y = 0, z = 0) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return true;
  if (y < Y_RESGATE) return true;
  const margem = MEIO_CHAO + 5;
  return Math.abs(x) > margem || Math.abs(z) > margem;
}

/**
 * Gera posições determinísticas de árvores e arbustos ao longo das 4 bordas
 * do terreno (entre LIMITE_DIRIGIVEL=192 e MEIO_CHAO=200), para renderização
 * leve via <Instances> em Landscape.jsx.
 */
export function gerarBordaVisualMundo({ passo = 14 } = {}) {
  const arvores = [];
  const arbustos = [];
  const passoSeguro = Math.max(6, Number(passo) || 14);
  const faixa = LIMITE_DIRIGIVEL;

  const adicionarLado = (lado, coordFixa, eixoFixo) => {
    let idx = 0;
    for (let c = -faixa; c <= faixa; c += passoSeguro) {
      const variacao = ((idx * 37) % 10) / 10; // 0.0 .. 0.9 determinístico
      const raioArvore = Math.sign(coordFixa) * (LIMITE_DIRIGIVEL + 3.4 + variacao * 1.4);
      const escalaArvore = 0.85 + variacao * 0.45;
      const xA = eixoFixo === 'x' ? raioArvore : c;
      const zA = eixoFixo === 'z' ? raioArvore : c;
      arvores.push({ lado, x: Number(xA.toFixed(2)), z: Number(zA.toFixed(2)), escala: Number(escalaArvore.toFixed(2)) });

      if (c + passoSeguro / 2 <= faixa) {
        const cMeio = c + passoSeguro / 2;
        const raioArbusto = Math.sign(coordFixa) * (LIMITE_DIRIGIVEL + 2.1 + (1 - variacao) * 0.9);
        const escalaArbusto = 0.75 + (1 - variacao) * 0.4;
        const xB = eixoFixo === 'x' ? raioArbusto : cMeio;
        const zB = eixoFixo === 'z' ? raioArbusto : cMeio;
        arbustos.push({ lado, x: Number(xB.toFixed(2)), z: Number(zB.toFixed(2)), escala: Number(escalaArbusto.toFixed(2)) });
      }
      idx++;
    }
  };

  adicionarLado('norte', -LIMITE_DIRIGIVEL, 'z');
  adicionarLado('sul', LIMITE_DIRIGIVEL, 'z');
  adicionarLado('oeste', -LIMITE_DIRIGIVEL, 'x');
  adicionarLado('leste', LIMITE_DIRIGIVEL, 'x');

  return { arvores, arbustos };
}
