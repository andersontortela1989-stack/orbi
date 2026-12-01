/**
 * Calcula intensidades leves de iluminação para postes e faróis conforme o céu
 * escolhido pela criança (dia / entardecer / noite) e o Modo Tranquilo.
 */
export function iluminacaoNoturna(ceuId = 'dia', { tranquilo = false } = {}) {
  const base = ceuId === 'noite' ? 1 : ceuId === 'entardecer' ? 0.48 : 0;
  const fator = tranquilo ? base * 0.65 : base;

  return Object.freeze({
    ativa: fator > 0,
    fator,
    opacidadePoste: Number((0.26 * fator).toFixed(3)),
    opacidadeFarol: Number((0.30 * fator).toFixed(3)),
    emissiveFarol: Number((0.4 + 1.15 * fator).toFixed(2)),
    emissivePoste: Number((1.1 + 0.9 * fator).toFixed(2)),
  });
}
