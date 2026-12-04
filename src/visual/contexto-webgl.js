/**
 * Proteção contra perda de contexto WebGL no <Canvas> (comum em celulares
 * ao alternar abas ou sob pressão de memória).
 *
 * Sem React e sem Three.js: testável diretamente em node:test e fora do
 * pacote inicial (importado apenas por GameExperience.jsx).
 */
export function instalarProtecaoWebGL(alvo, aoPerder) {
  if (
    !alvo ||
    typeof alvo.addEventListener !== 'function' ||
    typeof alvo.removeEventListener !== 'function'
  ) {
    return () => {};
  }

  let disparado = false;
  const aoPerderContexto = (evento) => {
    if (evento && typeof evento.preventDefault === 'function') {
      evento.preventDefault();
    }
    if (disparado) return;
    disparado = true;
    if (typeof aoPerder === 'function') {
      aoPerder(evento);
    }
  };

  alvo.addEventListener('webglcontextlost', aoPerderContexto, false);
  return () => {
    alvo.removeEventListener('webglcontextlost', aoPerderContexto, false);
  };
}
