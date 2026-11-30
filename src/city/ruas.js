/**
 * CIDADE 2.0 (Fase 1 + Fase 2) — malha viária limpa com ramais dedicados
 * para Bombeiros, Trem, Museu e Aeroporto, todos com pontas arredondadas.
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
  // 7: ramal norte-oeste para os BOMBEIROS [-56, -56] (chegando na frente +Z em z = -42)
  [[-56, -28], [-56, -35], [-56, -42]],
  // 8: ramal norte-leste para a estação de TREM [46, -66] (chegando na frente +Z em z = -52)
  [[46, -42], [46, -47], [46, -52]],
  // 9: ramal sul-oeste para o MUSEU [-78, 96] (corredor z = 74 entre Centro e Parque até z = 112)
  [[14, 74], [-30, 74], [-50, 86], [-56, 112], [-78, 112]],
  // 10: ramal sul-leste para o AEROPORTO [86, 100] (descendo em x = 50 entre Centro e Mercado até z = 116)
  [[50, 34.5], [50, 72], [52, 98], [60, 112], [74, 116], [86, 116]],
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
  Object.freeze({ caminho: 7, centro: Object.freeze(CAMINHOS[7][CAMINHOS[7].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
  Object.freeze({ caminho: 8, centro: Object.freeze(CAMINHOS[8][CAMINHOS[8].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
  Object.freeze({ caminho: 9, centro: Object.freeze(CAMINHOS[9][CAMINHOS[9].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
  Object.freeze({ caminho: 10, centro: Object.freeze(CAMINHOS[10][CAMINHOS[10].length - 1]), raio: LARGURA_RUA_BORDA / 2 }),
]);
