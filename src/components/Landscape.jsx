import { Instance, Instances } from '@react-three/drei';
import { PALETA3D, TINTAS } from '../brand/paleta3d.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';
import { gerarBordaVisualMundo } from '../city/limites-mundo.js';

const BORDA_VISUAL = gerarBordaVisualMundo();

const DEITADO = [-Math.PI / 2, 0, 0];

const MANCHAS = [
  [-52, -18, 24, 15, '#8B7EB8'], [36, -27, 26, 17, '#8174AE'],
  [-94, 4, 31, 23, '#8074AC'], [93, 8, 28, 21, '#8F7EB8'],
  [-78, 76, 29, 22, '#8074AC'], [75, 82, 31, 24, '#8B7EB8'],
  [2, 112, 38, 19, '#8478B1'],
];

// Rochas nas bordas externas da paisagem — fora dos pisos do SÍTIO e SHOPPING.
export const ROCHAS = [
  [-136, -24], [-134, -58], [-82, -74], [154, -24], [154, -68],
  [-138, 18], [-134, 48], [152, 24], [152, 56], [-88, 128],
  [-68, 136], [68, 136], [88, 128], [-12, 142], [14, 142],
];

/** Paisagem contínua abaixo da cidade; não participa de sensores ou física. */
export function Landscape() {
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);

  return (
    <>
      {MANCHAS.map(([x, z, sx, sz, cor], i) => (
        <mesh key={i} position={[x, 0.006, z]} rotation={DEITADO} scale={[sx, sz, 1]}>
          <circleGeometry args={[1, 32]} />
          <meshStandardMaterial
            color={visual.tranquilo ? PALETA3D.terrenoCalmo : cor}
            roughness={0.96}
          />
        </mesh>
      ))}

      {/* Borda visual natural do mapa (sempre visível para previsibilidade TEA, mais suave no Modo Tranquilo) */}
      <Instances limit={BORDA_VISUAL.arvores.length}>
        <cylinderGeometry args={[0.32, 0.42, 2.2, 8]} />
        <meshStandardMaterial color={visual.tranquilo ? '#6B5E7A' : '#7C5846'} roughness={0.92} />
        {BORDA_VISUAL.arvores.map((a, i) => (
          <Instance key={i} position={[a.x, 1.1 * a.escala, a.z]} scale={[a.escala, a.escala, a.escala]} />
        ))}
      </Instances>
      <Instances limit={BORDA_VISUAL.arvores.length}>
        <dodecahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial color={visual.tranquilo ? '#6D7A96' : '#4E9F6E'} roughness={0.86} />
        {BORDA_VISUAL.arvores.map((a, i) => (
          <Instance
            key={i}
            position={[a.x, 2.65 * a.escala, a.z]}
            rotation={[0, i * 0.5, 0]}
            scale={[a.escala, a.escala * 0.92, a.escala]}
          />
        ))}
      </Instances>
      <Instances limit={BORDA_VISUAL.arbustos.length}>
        <dodecahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial color={visual.tranquilo ? '#78849E' : '#65B57F'} roughness={0.88} />
        {BORDA_VISUAL.arbustos.map((b, i) => (
          <Instance
            key={i}
            position={[b.x, 0.72 * b.escala, b.z]}
            rotation={[0, i * 0.7, 0]}
            scale={[b.escala * 1.15, b.escala * 0.75, b.escala]}
          />
        ))}
      </Instances>

      {visual.detalhes && (
        <>
          <Instances limit={ROCHAS.length}>
            <dodecahedronGeometry args={[1.15, 0]} />
            <meshStandardMaterial color={TINTAS.violetSoft} roughness={0.82} />
            {ROCHAS.map(([x, z], i) => (
              <Instance
                key={i}
                position={[x, 0.72 + (i % 3) * 0.12, z]}
                rotation={[0, i * 0.63, 0]}
                scale={[1 + (i % 2) * 0.35, 0.7 + (i % 3) * 0.12, 0.9]}
              />
            ))}
          </Instances>
          <Instances limit={ROCHAS.length}>
            <sphereGeometry args={[0.55, 10, 8]} />
            <meshStandardMaterial color={TINTAS.magenta} roughness={0.72} />
            {ROCHAS.map(([x, z], i) => (
              <Instance key={i} position={[x + 1.25, 0.48, z - 0.8]} scale={i % 2 ? 0.72 : 1} />
            ))}
          </Instances>
        </>
      )}
    </>
  );
}
