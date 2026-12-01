import { useMemo } from 'react';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import {
  MERCADO_DETALHES,
  PADARIA_DETALHES,
  SLUGS_DETALHES_LUGAR,
  VET_DETALHES,
} from '../city/detalhes-lugares.js';
import { useCeuId } from '../ceu.js';
import { useGame } from '../store/useGame.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { obterTexturaLuzRadial } from '../visual/luz-radial.js';
import { perfilVisual } from '../visual/world-style.js';

const DEITADO = [-Math.PI / 2, 0, 0];

function PosteCalcadinha({ pos, luzNoite, texLuz, raio = 4.6, altura = 2.6 }) {
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh position={[0, altura / 2, 0]}>
        <cylinderGeometry args={[0.09, 0.12, altura, 8]} />
        <meshLambertMaterial color={TINTAS.violetDeep} />
      </mesh>
      <mesh position={[0, altura + 0.24, 0]}>
        <sphereGeometry args={[0.32, 10, 10]} />
        <meshStandardMaterial
          color={PALETA3D.luminaria}
          emissive={PALETA3D.luminaria}
          emissiveIntensity={luzNoite.emissivePoste}
          roughness={0.25}
        />
      </mesh>
      {luzNoite.ativa && texLuz && (
        <mesh position={[0, 0.042, 0]} rotation={DEITADO}>
          <circleGeometry args={[raio, 22]} />
          <meshBasicMaterial
            map={texLuz}
            transparent
            opacity={Math.min(1, luzNoite.opacidadePoste * 2.1)}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

function DetalhesMercado({ size, detalhes, luzNoite, texLuz }) {
  const halfZ = size[2] / 2;
  return (
    <group>
      {/* Toldo listrado sobre a entrada */}
      <group position={[0, 3.65, halfZ + 0.75]} rotation={[0.22, 0, 0]}>
        <mesh>
          <boxGeometry args={[6.8, 0.18, 1.5]} />
          <meshLambertMaterial color={TINTAS.grassDeep} />
        </mesh>
        {[-2.2, 0, 2.2].map((fx) => (
          <mesh key={fx} position={[fx, 0.02, 0]}>
            <boxGeometry args={[1.0, 0.19, 1.52]} />
            <meshLambertMaterial color={TINTAS.paper} />
          </mesh>
        ))}
      </group>

      {/* Bancas de frutas na calçada */}
      {detalhes && MERCADO_DETALHES.bancas.map((b, i) => (
        <group key={i} position={[b.pos[0], 0, b.pos[1]]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[2.1, 0.9, 1.15]} />
            <meshLambertMaterial color={PALETA3D.sitio.madeira} />
          </mesh>
          {[-0.55, 0, 0.55].map((fx, j) => (
            <mesh key={j} position={[fx, 1.02, 0]}>
              <sphereGeometry args={[0.24, 10, 8]} />
              <meshLambertMaterial color={j === 1 ? TINTAS.grass : b.corFruta} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Brilho quente na entrada à noite */}
      {luzNoite.ativa && texLuz && (
        <mesh position={[0, 0.044, halfZ + 1.4]} rotation={DEITADO}>
          <circleGeometry args={[3.4, 20]} />
          <meshBasicMaterial
            map={texLuz}
            transparent
            opacity={Math.min(0.85, luzNoite.opacidadePoste * 1.6)}
            depthWrite={false}
          />
        </mesh>
      )}

      {MERCADO_DETALHES.postes.map((p, i) => (
        <PosteCalcadinha key={i} pos={p} luzNoite={luzNoite} texLuz={texLuz} />
      ))}
    </group>
  );
}

function DetalhesPadaria({ size, detalhes, luzNoite, texLuz }) {
  const halfZ = size[2] / 2;
  return (
    <group>
      {/* Toldo acolhedor acima da vitrine */}
      <group position={[0, 3.55, halfZ + 0.65]} rotation={[0.22, 0, 0]}>
        <mesh>
          <boxGeometry args={[5.8, 0.16, 1.35]} />
          <meshLambertMaterial color={TINTAS.coral} />
        </mesh>
        {[-1.7, 0, 1.7].map((fx) => (
          <mesh key={fx} position={[fx, 0.02, 0]}>
            <boxGeometry args={[0.9, 0.17, 1.37]} />
            <meshLambertMaterial color={TINTAS.sunSoft} />
          </mesh>
        ))}
      </group>

      {/* Mesinhas de café no pátio lateral */}
      {detalhes && PADARIA_DETALHES.mesas.map(([mx, mz], i) => (
        <group key={i} position={[mx, 0, mz]}>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.1, 0.16, 0.84, 8]} />
            <meshLambertMaterial color={TINTAS.inkSoft} />
          </mesh>
          <mesh position={[0, 0.88, 0]}>
            <cylinderGeometry args={[0.92, 0.92, 0.12, 16]} />
            <meshLambertMaterial color={TINTAS.paper} />
          </mesh>
          {[-1.15, 1.15].map((bx) => (
            <mesh key={bx} position={[bx, 0.34, 0]}>
              <cylinderGeometry args={[0.32, 0.32, 0.68, 10]} />
              <meshLambertMaterial color={TINTAS.sunDeep} />
            </mesh>
          ))}
          <mesh position={[0, 1.55, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.35, 8]} />
            <meshLambertMaterial color={TINTAS.inkSoft} />
          </mesh>
          <mesh position={[0, 2.25, 0]}>
            <coneGeometry args={[1.45, 0.58, 8]} />
            <meshLambertMaterial color={i === 0 ? TINTAS.coral : TINTAS.sun} />
          </mesh>
        </group>
      ))}

      {PADARIA_DETALHES.postes.map((p, i) => (
        <PosteCalcadinha key={i} pos={p} luzNoite={luzNoite} texLuz={texLuz} />
      ))}
    </group>
  );
}

function DetalhesVet({ size, detalhes, luzNoite, texLuz }) {
  const halfZ = size[2] / 2;
  const [cx, cz] = VET_DETALHES.casinha;
  const [kx, kz] = VET_DETALHES.canteiro;

  return (
    <group>
      {/* Totem da cruz veterinária no topo da fachada (livre do letreiro VET) */}
      <group position={[0, size[1] + 1.15, halfZ - 0.35]}>
        <mesh position={[0, 0, -0.04]}>
          <boxGeometry args={[2.35, 2.35, 0.24]} />
          <meshBasicMaterial color={PALETA3D.contorno} />
        </mesh>
        <mesh>
          <boxGeometry args={[2.08, 2.08, 0.26]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0, 0.16]}>
          <boxGeometry args={[1.32, 0.42, 0.1]} />
          <meshStandardMaterial
            color={TINTAS.white}
            emissive={TINTAS.white}
            emissiveIntensity={luzNoite.ativa ? 0.95 : 0.18}
          />
        </mesh>
        <mesh position={[0, 0, 0.16]}>
          <boxGeometry args={[0.42, 1.32, 0.1]} />
          <meshStandardMaterial
            color={TINTAS.white}
            emissive={TINTAS.white}
            emissiveIntensity={luzNoite.ativa ? 0.95 : 0.18}
          />
        </mesh>
      </group>

      {/* Casinha de pet + tigela na frente */}
      {detalhes && (
        <group position={[cx, 0, cz]}>
          <mesh position={[0, 0.52, 0]}>
            <boxGeometry args={[1.45, 1.04, 1.35]} />
            <meshLambertMaterial color={TINTAS.sunSoft} />
          </mesh>
          <mesh position={[0, 1.24, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.22, 0.72, 4]} />
            <meshLambertMaterial color={TINTAS.coral} />
          </mesh>
          <mesh position={[0, 0.36, 0.69]}>
            <boxGeometry args={[0.52, 0.62, 0.08]} />
            <meshBasicMaterial color={PALETA3D.contorno} />
          </mesh>
          <mesh position={[-1.05, 0.14, 0.4]}>
            <cylinderGeometry args={[0.26, 0.32, 0.22, 12]} />
            <meshLambertMaterial color={TINTAS.blue} />
          </mesh>
          <mesh position={[SOMBRA_SOLIDA.dx * 0.6, 0.03, SOMBRA_SOLIDA.dz * 0.6]} rotation={DEITADO}>
            <circleGeometry args={[0.95, 16]} />
            <meshBasicMaterial
              color={SOMBRA_SOLIDA.cor}
              transparent
              opacity={SOMBRA_SOLIDA.opacidade}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Canteiro verde na lateral */}
      {detalhes && (
        <group position={[kx, 0, kz]}>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[1.4, 0.44, 5.2]} />
            <meshLambertMaterial color={TINTAS.violetSoft} />
          </mesh>
          {[-1.6, 0, 1.6].map((az) => (
            <mesh key={az} position={[0, 0.68, az]}>
              <dodecahedronGeometry args={[0.58, 0]} />
              <meshLambertMaterial color={TINTAS.grass} />
            </mesh>
          ))}
        </group>
      )}

      {VET_DETALHES.postes.map((p, i) => (
        <PosteCalcadinha key={i} pos={p} luzNoite={luzNoite} texLuz={texLuz} raio={4.2} altura={2.2} />
      ))}
    </group>
  );
}

export function DetalhesLugar({ slug, floorPos, size }) {
  const ceuId = useCeuId();
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo: visual.tranquilo });
  const texLuz = useMemo(() => obterTexturaLuzRadial('quente'), []);

  if (!SLUGS_DETALHES_LUGAR.includes(slug)) return null;
  const [x, z] = floorPos;

  return (
    <group position={[x, 0, z]}>
      {slug === 'MERCADO' && (
        <DetalhesMercado size={size} detalhes={visual.detalhes} luzNoite={luzNoite} texLuz={texLuz} />
      )}
      {slug === 'PADARIA' && (
        <DetalhesPadaria size={size} detalhes={visual.detalhes} luzNoite={luzNoite} texLuz={texLuz} />
      )}
      {slug === 'VET' && (
        <DetalhesVet size={size} detalhes={visual.detalhes} luzNoite={luzNoite} texLuz={texLuz} />
      )}
    </group>
  );
}
