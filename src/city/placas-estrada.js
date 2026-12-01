/**
 * Placas direcionais de bairro nos entroncamentos principais (decoração pura,
 * sem colisor rígido para nunca prender o carro).
 */
export const PLACAS_ESTRADA = Object.freeze([
  Object.freeze({ id: 'garagem-trem', texto: 'GARAGEM · TREM →', pos: Object.freeze([9, -20]) }),
  Object.freeze({ id: 'sitio-bombeiros', texto: '← SÍTIO · BOMBEIROS', pos: Object.freeze([-10, -22]) }),
  Object.freeze({ id: 'parque-zoo', texto: 'PARQUE · ZOO ↑', pos: Object.freeze([25, 42]) }),
  Object.freeze({ id: 'aeroporto', texto: 'AEROPORTO ↓', pos: Object.freeze([58, 44]) }),
  Object.freeze({ id: 'museu', texto: '← MUSEU', pos: Object.freeze([-22, 66]) }),
  Object.freeze({ id: 'shopping', texto: 'SHOPPING →', pos: Object.freeze([64, -48]) }),
]);
