export const RAIO_COLETA = 2.6;
export const RESPAWN_SEGUNDOS = 60;
export const FOLGA_RESPAWN = 1.5;

const PASSO_FILEIRA = 4;
const fileira = ([cx, cz], [dx, dz]) =>
  [-1, 0, 1].map((k) => [
    cx + k * PASSO_FILEIRA * dx,
    cz + k * PASSO_FILEIRA * dz,
  ]);

export const MOEDAS = [
  // reta inicial ao norte do spawn (entre PIZZA [-18,20] e HOSPITAL [24,20])
  ...fileira([3, 18], [0, 1]),

  // alameda oeste do centro (entre POSTO e PIZZA, sem cruzar outras fileiras)
  ...fileira([-34, 16], [0, 1]),

  // reta sul do centro (fora de lotes, sensores e da avenida sudoeste)
  ...fileira([-30, 0], [1, 0]),
  ...fileira([24, -2], [1, 0]),

  // corredor oeste (PORTO / POSTO)
  ...fileira([-54, 12], [0, 1]),
  ...fileira([-54, 54], [0, 1]),

  // aproximação do MERCADO
  ...fileira([43, 14], [1, 0]),

  // aproximação do PARQUE (sobre a curva leste em x = 17)
  ...fileira([17, 56], [0, 1]),

  // avenidas externas sul / oeste
  ...fileira([76, -16], [1, 0]),
  ...fileira([-76, -18], [1, 0]),
];
