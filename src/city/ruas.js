/**
 * CIDADE 2.0 — malha viária ampliada e limpa, sem cruzamentos diagonais confusos.
 */
export const CAMINHOS = Object.freeze([
  // 0: eixo norte-sul principal (Estádio -> rotatória central -> Centro -> Parque/Zoo)
  [[-10, -44], [-4, -18], [0, -8], [3, 8], [2, 34], [0, 68], [4, 96], [18, 112]],
  // 1: avenida leste-oeste (Porto -> Posto -> Centro -> corredor entre Mercado e Padaria em z = 36.5)
  [[-108, 36], [-72, 36], [-54, 34], [-28, 34], [0, 34], [44, 34], [66, 36.5], [76, 36.5], [86, 36.5]],
  // 2: ramal norte para o bairro PARQUE / ZOO
  [[0, 34], [-6, 56], [-4, 78], [6, 98], [18, 112]],
  // 3: saída leste-sul para a GARAGEM
  [[0, -8], [14, -12], [24, -17], [48, -24]],
  // 4: anel interno de serviços do CENTRO (ligando Posto, Pizza e Hospital)
  [[-54, 34], [-36, 20], [-18, 20], [0, 12], [24, 20], [36, 34]],
  // 5: avenida sudeste para o SHOPPING (passando abaixo da GARAGEM [48,-24] e à frente do SHOPPING [106,-50])
  [[14, -14], [24, -40], [50, -42], [76, -38], [94, -32], [106, -32]],
  // 6: avenida sudoeste para o SÍTIO (passando ao norte do poste [-14,-18] com folga > 8u)
  [[0, -6], [-18, -10], [-42, -24], [-72, -32], [-102, -34]],
]);

export const LARGURA_RUA = 8.5;
export const LARGURA_RUA_BORDA = 9.8;
export const TENSAO_RUA = 0.25;

export const TAMPAS_ARREDONDADAS = Object.freeze([
  Object.freeze({ caminho: 5, centro: Object.freeze(CAMINHOS[5][CAMINHOS[5].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
  Object.freeze({ caminho: 6, centro: Object.freeze(CAMINHOS[6][CAMINHOS[6].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
]);
