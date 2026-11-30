import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { TREM_LAYOUT } from '../city/fase2-open.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';

const TRACO = 0.2;

function LinhaFerrea({ w, z, detalhes }) {
  const dormentes = [];
  for (let dx = -w / 2 + 1; dx <= w / 2 - 1; dx += 2.1) {
    dormentes.push(dx);
  }
  return (
    <group position={[0, 0.03, z]}>
      {/* Lastro de brita */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, 2.8]} />
        <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.92} />
      </mesh>
      {/* Dormentes */}
      {detalhes &&
        dormentes.map((dx) => (
          <mesh key={dx} position={[dx, 0.05, 0]}>
            <boxGeometry args={[0.45, 0.08, 2.2]} />
            <meshStandardMaterial color={PALETA3D.sitio.madeira} roughness={0.85} />
          </mesh>
        ))}
      {/* Trilhos paralelos */}
      {[-0.7, 0.7].map((rz) => (
        <mesh key={rz} position={[0, 0.12, rz]}>
          <boxGeometry args={[w - 0.6, 0.1, 0.14]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function ComposicaoTrem({ z }) {
  return (
    <group position={[0, 0.18, z]}>
      {/* Locomotiva à esquerda */}
      <group position={[-4.8, 0, 0]}>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[7.2, 1.9, 2.1]} />
          <meshStandardMaterial color={TINTAS.coralDeep} roughness={0.5} />
        </mesh>
        <mesh position={[-2.4, 2.35, 0]}>
          <cylinderGeometry args={[0.42, 0.52, 0.9, 10]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.7} />
        </mesh>
        <mesh position={[1.8, 2.15, 0]}>
          <boxGeometry args={[2.6, 0.7, 2.0]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.55} />
        </mesh>
        <mesh position={[-3.65, 1.1, 0]}>
          <boxGeometry args={[0.14, 0.55, 0.55]} />
          <meshBasicMaterial color={TINTAS.glow} />
        </mesh>
      </group>

      {/* Vagão de passageiros à direita */}
      <group position={[4.6, 0, 0]}>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[8.4, 1.85, 2.1]} />
          <meshStandardMaterial color={TINTAS.blueDeep} roughness={0.52} />
        </mesh>
        {[-2.8, -0.95, 0.95, 2.8].map((wx) => (
          <mesh key={wx} position={[wx, 1.35, 1.07]}>
            <boxGeometry args={[1.2, 0.72, 0.06]} />
            <meshStandardMaterial color="#FFF1C2" roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 2.16, 0]}>
          <boxGeometry args={[8.6, 0.22, 2.2]} />
          <meshStandardMaterial color={TINTAS.paper} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

export function OpenTrem({ floorPos }) {
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const [x, z] = floorPos;
  const [w, h, l] = TREM_LAYOUT.size;

  return (
    <group>
      <RigidBody type="fixed" colliders={false} position={[x, h / 2, z]}>
        <CuboidCollider args={[w / 2, h / 2, l / 2]} />
      </RigidBody>

      <group position={[x, 0, z]}>
        {/* Sombra sólida */}
        <mesh position={[SOMBRA_SOLIDA.dx, 0.03, SOMBRA_SOLIDA.dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w + 0.6, l + 0.6]} />
          <meshBasicMaterial color={SOMBRA_SOLIDA.cor} transparent opacity={SOMBRA_SOLIDA.opacidade} depthWrite={false} />
        </mesh>

        {/* Calçada / plataforma */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[w + CALCADA_EXTRA, 0.16, l + CALCADA_EXTRA]} />
          <meshStandardMaterial color={PALETA3D.calcada} roughness={0.85} />
        </mesh>

        {/* Corpo da estação + contorno */}
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + TRACO * 2, h + TRACO * 2, l + TRACO * 2]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={PALETA3D.predios.TREM} roughness={0.65} />
        </mesh>

        {/* Telhado clássico */}
        <mesh position={[0, h + 0.35, 0]}>
          <boxGeometry args={[w + 0.9, 0.7, l + 0.9]} />
          <meshStandardMaterial color={TINTAS.coralDeep} roughness={0.6} />
        </mesh>
        <mesh position={[0, h + 1.05, 0]}>
          <boxGeometry args={[w - 2.6, 0.75, l - 2.6]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.6} />
        </mesh>

        {/* Janelas em arco e porta na frente (+Z) */}
        {[-6.5, -3.2, 3.2, 6.5].map((jx) => (
          <mesh key={jx} position={[jx, 3.2, l / 2 + 0.06]}>
            <boxGeometry args={[2.0, 2.3, 0.1]} />
            <meshStandardMaterial color="#FFF1C2" roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 2.0, l / 2 + 0.08]}>
          <boxGeometry args={[3.2, 3.8, 0.14]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.7} />
        </mesh>

        {/* Relógio da estação */}
        <group position={[0, h + 1.4, l / 2 - 0.8]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.25, 1.25, 0.3, 18]} />
            <meshStandardMaterial color={TINTAS.ink} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.02, 1.02, 0.06, 18]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
          <mesh position={[0, 0.25, 0.22]}>
            <boxGeometry args={[0.1, 0.55, 0.04]} />
            <meshBasicMaterial color={TINTAS.ink} />
          </mesh>
          <mesh position={[0.22, 0, 0.22]}>
            <boxGeometry args={[0.45, 0.1, 0.04]} />
            <meshBasicMaterial color={TINTAS.ink} />
          </mesh>
        </group>

        {/* Placa TREM */}
        <group position={[0, h - 1.15, l / 2 + 0.16]}>
          <mesh>
            <boxGeometry args={[6.2, 1.45, 0.16]} />
            <meshStandardMaterial color={PALETA3D.placa} roughness={0.5} />
          </mesh>
          <Text position={[0, 0, 0.11]} fontSize={0.95} color={PALETA3D.letreiro} anchorX="center" anchorY="middle" fontWeight={700}>
            TREM
          </Text>
        </group>

        {/* Trilhos e composição ao norte (-Z) */}
        <LinhaFerrea w={TREM_LAYOUT.trilhos.w} z={TREM_LAYOUT.trilhos.z} detalhes={visual.detalhes} />
        <ComposicaoTrem z={TREM_LAYOUT.composicao.z} />
      </group>
    </group>
  );
}
