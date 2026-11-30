/**
 * CIDADE 2.0 — malha viária limpa: eixo norte-sul contínuo sem faixa dupla,
 * contorno leste da Escola, alameda oeste sem V no Posto e pontas arredondadas.
 */
export const CAMINHOS = Object.freeze([
  // 0: eixo sul -> centro (Estádio -> spawn -> cruzamento central)
  [[-10, -44], [-4, -18], [0, -8], [3, 8], [3, 34]],
  // 1: avenida leste-oeste (Porto -> Posto -> Centro -> corredor entre Mercado e Padaria em z = 36.5)
  [[-108, 36], [-72, 36], [-54, 34], [-28, 34], [0, 34], [44, 34], [66, 36.5], [76, 36.5], [86, 36.5]],
  // 2: continuação norte para PARQUE / ZOO (contornando a Escola pelo leste em x = 17)
  [[3, 34], [17, 44], [17, 66], [8, 86], [2, 102]],
  // 3: saída leste-sul para a GARAGEM
  [[0, -8], [14, -12], [24, -17], [48, -24]],
  // 4: alameda oeste do CENTRO (conexão em T limpa entre Posto e Pizza, sem atravessar lotes)
  [[-34, 34], [-34, 16], [-34, 0], [-18, -8], [0, -8]],
  // 5: avenida sudeste para o SHOPPING (contornando abaixo da GARAGEM e chegando à frente do SHOPPING)
  [[14, -14], [24, -40], [50, -42], [76, -38], [94, -32], [106, -32]],
  // 6: avenida sudoeste para o SÍTIO (com folga > 8u do poste [-14,-18])
  [[0, -6], [-18, -10], [-42, -24], [-72, -32], [-102, -34]],
]);

export const LARGURA_RUA = 8.5;
export const LARGURA_RUA_BORDA = 9.8;
export const TENSAO_RUA = 0.25;

export const TAMPAS_ARREDONDADAS = Object.freeze([
  Object.freeze({ caminho: 1, centro: Object.freeze(CAMINHOS[1][0]), raio: LARGURA_RUA_BORDA / 2 }),
  Object.freeze({ caminho: 1, centro: Object.freeze(CAMINHOS[1][CAMINHOS[1].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
  Object.freeze({ caminho: 2, centro: Object.freeze(CAMINHOS[2][CAMINHOS[2].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
  Object.freeze({ caminho: 5, centro: Object.freeze(CAMINHOS[5][CAMINHOS[5].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
  Object.freeze({ caminho: 6, centro: Object.freeze(CAMINHOS[6][CAMINHOS[6].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
]);
