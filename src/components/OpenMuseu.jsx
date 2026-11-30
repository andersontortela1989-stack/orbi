import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { MUSEU_LAYOUT } from '../city/fase2-open.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';

const TRACO = 0.2;

export function OpenMuseu({ floorPos }) {
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const [x, z] = floorPos;
  const [w, h, l] = MUSEU_LAYOUT.size;
  const { cupula, esculturaOeste, fossilLeste } = MUSEU_LAYOUT;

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

        {/* Calçada */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[w + CALCADA_EXTRA, 0.16, l + CALCADA_EXTRA]} />
          <meshStandardMaterial color={PALETA3D.calcada} roughness={0.85} />
        </mesh>

        {/* Corpo principal + contorno */}
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + TRACO * 2, h + TRACO * 2, l + TRACO * 2]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={PALETA3D.predios.MUSEU} roughness={0.68} />
        </mesh>

        {/* Cornija e cúpula central */}
        <mesh position={[0, h + 0.28, 0]}>
          <boxGeometry args={[w + 0.7, 0.56, l + 0.7]} />
          <meshStandardMaterial color={TINTAS.violet} roughness={0.62} />
        </mesh>
        <mesh position={[cupula.x, h + 0.55, cupula.z]}>
          <sphereGeometry args={[cupula.raio, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={TINTAS.violetSoft} roughness={0.55} />
        </mesh>
        <mesh position={[cupula.x, h + 0.55 + cupula.raio + 0.25, cupula.z]}>
          <sphereGeometry args={[0.45, 12, 10]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
        </mesh>

        {/* Colunata clássica na frente (+Z) */}
        {[-7.2, -4.4, -1.6, 1.6, 4.4, 7.2].map((cx) => (
          <mesh key={cx} position={[cx, 3.2, l / 2 + 0.22]}>
            <cylinderGeometry args={[0.42, 0.48, 6.0, 12]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.55} />
          </mesh>
        ))}

        {/* Estandartes coloridos entre colunas */}
        {visual.detalhes &&
          [
            [-5.8, TINTAS.coral],
            [0, TINTAS.violet],
            [5.8, TINTAS.blue],
          ].map(([bx, cor]) => (
            <mesh key={bx} position={[bx, 4.1, l / 2 + 0.1]}>
              <boxGeometry args={[1.35, 3.2, 0.08]} />
              <meshStandardMaterial color={cor} roughness={0.6} />
            </mesh>
          ))}

        {/* Placa MUSEU */}
        <group position={[0, h - 0.9, l / 2 + 0.36]}>
          <mesh>
            <boxGeometry args={[7.0, 1.5, 0.16]} />
            <meshStandardMaterial color={PALETA3D.placa} roughness={0.5} />
          </mesh>
          <Text position={[0, 0, 0.11]} fontSize={0.95} color={PALETA3D.letreiro} anchorX="center" anchorY="middle" fontWeight={700}>
            MUSEU
          </Text>
        </group>

        {/* Jardim de esculturas (oeste) */}
        <group position={[esculturaOeste.x, 0.02, esculturaOeste.z]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[2.6, 0.9, 2.6]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.9, 0]} rotation={[0.4, 0.6, 0.2]}>
            <dodecahedronGeometry args={[0.95, 0]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
          </mesh>
        </group>

        {/* Pátio do fóssil / dinossauro (leste) */}
        <group position={[fossilLeste.x, 0.02, fossilLeste.z]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[3.0, 0.9, 2.6]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[1.8, 0.85, 0.8]} />
            <meshStandardMaterial color={TINTAS.grass} roughness={0.55} />
          </mesh>
          <mesh position={[0.95, 2.15, 0]}>
            <boxGeometry args={[0.7, 1.0, 0.65]} />
            <meshStandardMaterial color={TINTAS.grassDeep} roughness={0.55} />
          </mesh>
          <mesh position={[-1.1, 1.35, 0]} rotation={[0, 0, 0.35]}>
            <boxGeometry args={[0.9, 0.35, 0.4]} />
            <meshStandardMaterial color={TINTAS.grassDeep} roughness={0.55} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
