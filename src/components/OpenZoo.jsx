import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { ZOO_LAYOUT } from '../city/zoo.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';

const TRACO = 0.2;

function CercaRecinto({ x, z, w, l, cor, piso = TINTAS.grassSoft }) {
  const hCerca = 0.65;
  return (
    <group position={[x, 0.16, z]}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w - 0.28, l - 0.28]} />
        <meshBasicMaterial color={piso} />
      </mesh>
      <mesh position={[0, hCerca, -l / 2 + 0.08]}>
        <boxGeometry args={[w, 0.1, 0.08]} />
        <meshStandardMaterial color={cor} roughness={0.65} />
      </mesh>
      <mesh position={[0, hCerca, l / 2 - 0.08]}>
        <boxGeometry args={[w, 0.1, 0.08]} />
        <meshStandardMaterial color={cor} roughness={0.65} />
      </mesh>
      <mesh position={[-w / 2 + 0.08, hCerca, 0]}>
        <boxGeometry args={[0.08, 0.1, l]} />
        <meshStandardMaterial color={cor} roughness={0.65} />
      </mesh>
      <mesh position={[w / 2 - 0.08, hCerca, 0]}>
        <boxGeometry args={[0.08, 0.1, l]} />
        <meshStandardMaterial color={cor} roughness={0.65} />
      </mesh>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={sx + '_' + sz} position={[sx * (w / 2 - 0.08), hCerca / 2, sz * (l / 2 - 0.08)]}>
            <boxGeometry args={[0.14, hCerca, 0.14]} />
            <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.75} />
          </mesh>
        ))
      )}
    </group>
  );
}

function Girafa({ x, z }) {
  return (
    <group position={[x, 0.18, z]}>
      <mesh position={[0, 0.88, 0]}>
        <boxGeometry args={[1.45, 0.72, 0.66]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.6} />
      </mesh>
      <mesh position={[0.58, 1.65, 0]} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[0.34, 1.25, 0.34]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.6} />
      </mesh>
      <mesh position={[0.84, 2.28, 0]}>
        <boxGeometry args={[0.56, 0.36, 0.38]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.6} />
      </mesh>
      <mesh position={[-0.15, 1.05, 0.34]}>
        <boxGeometry args={[0.3, 0.24, 0.04]} />
        <meshBasicMaterial color={TINTAS.coral} />
      </mesh>
      <mesh position={[0.28, 0.95, 0.34]}>
        <boxGeometry args={[0.26, 0.22, 0.04]} />
        <meshBasicMaterial color={TINTAS.coral} />
      </mesh>
      {[-0.48, 0.48].map((px) =>
        [-0.22, 0.22].map((pz) => (
          <mesh key={px + '_' + pz} position={[px, 0.3, pz]}>
            <boxGeometry args={[0.15, 0.6, 0.15]} />
            <meshStandardMaterial color={TINTAS.sunDeep} roughness={0.7} />
          </mesh>
        ))
      )}
    </group>
  );
}

function Leao({ x, z }) {
  return (
    <group position={[x, 0.18, z]}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[1.38, 0.6, 0.74]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.65} />
      </mesh>
      <mesh position={[0.74, 0.82, 0]}>
        <sphereGeometry args={[0.55, 10, 10]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.7} />
      </mesh>
      <mesh position={[0.96, 0.82, 0]}>
        <sphereGeometry args={[0.35, 10, 10]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.6} />
      </mesh>
      {[-0.46, 0.46].map((px) =>
        [-0.24, 0.24].map((pz) => (
          <mesh key={px + '_' + pz} position={[px, 0.18, pz]}>
            <boxGeometry args={[0.16, 0.36, 0.16]} />
            <meshStandardMaterial color={TINTAS.sunDeep} roughness={0.7} />
          </mesh>
        ))
      )}
    </group>
  );
}

function ElefanteEAguas({ x, z, detalhes }) {
  return (
    <group position={[x, 0.18, z]}>
      {/* Laguinho azul amplo */}
      <mesh position={[1.55, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.65, 18]} />
        <meshBasicMaterial color={TINTAS.blue} />
      </mesh>
      {/* Tartaruguinha/bichinho aquático no lago */}
      {detalhes && (
        <mesh position={[1.55, 0.12, 0.2]}>
          <sphereGeometry args={[0.36, 10, 8]} />
          <meshStandardMaterial color={TINTAS.grassDeep} roughness={0.6} />
        </mesh>
      )}
      {/* Elefante ao lado do lago */}
      <mesh position={[-1.45, 0.82, 0]}>
        <boxGeometry args={[1.55, 0.96, 1.12]} />
        <meshStandardMaterial color={TINTAS.inkFaint} roughness={0.65} />
      </mesh>
      <mesh position={[-0.55, 1.06, 0]}>
        <boxGeometry args={[0.74, 0.82, 0.9]} />
        <meshStandardMaterial color={TINTAS.inkFaint} roughness={0.65} />
      </mesh>
      {[-0.52, 0.52].map((oz) => (
        <mesh key={oz} position={[-0.48, 1.08, oz]}>
          <boxGeometry args={[0.52, 0.64, 0.12]} />
          <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.65} />
        </mesh>
      ))}
      <mesh position={[-0.08, 0.74, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.11, 0.14, 0.72, 8]} />
        <meshStandardMaterial color={TINTAS.inkFaint} roughness={0.65} />
      </mesh>
      {[-1.95, -0.95].map((px) =>
        [-0.36, 0.36].map((pz) => (
          <mesh key={px + '_' + pz} position={[px, 0.22, pz]}>
            <cylinderGeometry args={[0.16, 0.18, 0.44, 8]} />
            <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.75} />
          </mesh>
        ))
      )}
    </group>
  );
}

function FaunaFloresta({ x, z, detalhes }) {
  return (
    <group position={[x, 0.18, z]}>
      {/* Raposinha/coelho coral */}
      <group position={[-2.1, 0, 0]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[1.05, 0.46, 0.56]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.65} />
        </mesh>
        <mesh position={[0.56, 0.58, 0]}>
          <boxGeometry args={[0.44, 0.38, 0.46]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.65} />
        </mesh>
        {[-0.32, 0.32].map((px) =>
          [-0.18, 0.18].map((pz) => (
            <mesh key={px + '_' + pz} position={[px, 0.12, pz]}>
              <boxGeometry args={[0.14, 0.24, 0.14]} />
              <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
            </mesh>
          ))
        )}
      </group>

      {/* Ave colorida (tucano/flamingo estilizado) */}
      {detalhes && (
        <group position={[1.8, 0, -0.2]}>
          <mesh position={[0, 0.58, 0]}>
            <sphereGeometry args={[0.42, 10, 10]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.55} />
          </mesh>
          <mesh position={[0.44, 0.68, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.55, 0.18, 0.16]} />
            <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
          </mesh>
          {[-0.14, 0.14].map((pz) => (
            <mesh key={pz} position={[0, 0.2, pz]}>
              <cylinderGeometry args={[0.04, 0.04, 0.4, 6]} />
              <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function PortalEntrada() {
  const { x, z, w, h } = ZOO_LAYOUT.portal;
  return (
    <group position={[x, 0.16, z]}>
      {[-w / 2 + 0.25, w / 2 - 0.25].map((px) => (
        <mesh key={px} position={[px, h / 2, 0]}>
          <boxGeometry args={[0.45, h, 0.45]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, h + 0.35, 0]}>
        <boxGeometry args={[w + 0.6, 0.85, 0.55]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.5} />
      </mesh>
      <Text
        position={[0, h + 0.35, 0.32]}
        fontSize={0.54}
        color={TINTAS.ink}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.06}
        fontWeight={700}
      >
        ZOO
      </Text>
    </group>
  );
}

/**
 * ZOO educativo ampliado com múltiplos recintos por habitat (Savana, Águas e
 * Floresta) para as crianças conhecerem mais animais — preservando [12, 6, 12],
 * colisor único, rua e o bicho VACA.
 */
export function OpenZoo({ floorPos }) {
  const [x, z] = floorPos;
  const [w, h, l] = ZOO_LAYOUT.size;
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const corParede = PALETA3D.predios.ZOO;
  const [recSavana, recAguas, recFloresta] = ZOO_LAYOUT.recintos;

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[w + CALCADA_EXTRA, 0.16, l + CALCADA_EXTRA]} />
        <meshStandardMaterial color={PALETA3D.calcada} roughness={0.9} />
      </mesh>

      {/* Trilhas de visita conectando os recintos */}
      <mesh position={[7.4, 0.15, -7.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 6.2]} />
        <meshBasicMaterial color={PALETA3D.calcada} />
      </mesh>
      <mesh position={[9.4, 0.15, 2.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 9.2]} />
        <meshBasicMaterial color={PALETA3D.calcada} />
      </mesh>

      <mesh position={[SOMBRA_SOLIDA.dx, 0.2, SOMBRA_SOLIDA.dz]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w + 0.5, l + 0.5]} />
        <meshBasicMaterial
          color={SOMBRA_SOLIDA.cor}
          transparent
          opacity={SOMBRA_SOLIDA.opacidade + 0.04}
          depthWrite={false}
        />
      </mesh>

      <RigidBody type="fixed" colliders={false} position={[0, h / 2, 0]}>
        <CuboidCollider args={[w / 2, h / 2, l / 2]} />
      </RigidBody>

      <group position={[0, h / 2, 0]}>
        <mesh scale={[(w + 2 * TRACO) / w, (h + 2 * TRACO) / h, (l + 2 * TRACO) / l]}>
          <boxGeometry args={[w, h, l]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={corParede} roughness={0.68} />
        </mesh>
        <mesh position={[0, -h / 2 + 0.35, l / 2 + 0.05]}>
          <boxGeometry args={[w * 0.96, 0.5, 0.12]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.6} />
        </mesh>
      </group>

      <mesh position={[0, h + 0.2, 0]}>
        <boxGeometry args={[w + 0.6, 0.38, l + 0.6]} />
        <meshStandardMaterial color={TINTAS.grassSoft} roughness={0.7} />
      </mesh>

      {[-3.4, 3.4].map((jx) => (
        <mesh key={jx} position={[jx, 3.1, l / 2 + 0.08]}>
          <boxGeometry args={[2.2, 1.45, 0.12]} />
          <meshStandardMaterial
            color={TINTAS.blueSoft}
            emissive={TINTAS.sky}
            emissiveIntensity={visual.brilhoJanela}
            roughness={0.28}
          />
        </mesh>
      ))}

      <group position={[0, 4.75, l / 2 + 0.25]}>
        <mesh position={[0, 0, -0.06]}>
          <boxGeometry args={[4.4, 1.4, 0.18]} />
          <meshBasicMaterial color={TINTAS.ink} />
        </mesh>
        <mesh>
          <boxGeometry args={[4.1, 1.12, 0.18]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
        </mesh>
        <Text
          position={[0, 0, 0.13]}
          fontSize={0.78}
          color={TINTAS.ink}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.05}
          fontWeight={700}
        >
          ZOO
        </Text>
      </group>

      <PortalEntrada />

      {/* 1. Savana: Girafa + Leão */}
      <CercaRecinto {...recSavana} piso={PALETA3D.chaoCentro} />
      <Girafa x={recSavana.x - 1.5} z={recSavana.z} />
      {visual.detalhes && <Leao x={recSavana.x + 1.8} z={recSavana.z + 0.3} />}

      {/* 2. Águas: Elefante + Laguinho + Tartaruga */}
      <CercaRecinto {...recAguas} piso={TINTAS.blueSoft} />
      <ElefanteEAguas x={recAguas.x} z={recAguas.z} detalhes={visual.detalhes} />

      {/* 3. Floresta: Raposa/Coelho + Ave */}
      <CercaRecinto {...recFloresta} piso={TINTAS.grassSoft} />
      <FaunaFloresta x={recFloresta.x} z={recFloresta.z} detalhes={visual.detalhes} />
    </group>
  );
}
