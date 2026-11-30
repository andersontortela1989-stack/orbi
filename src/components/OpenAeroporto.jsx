import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { AEROPORTO_LAYOUT } from '../city/fase2-open.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';

const TRACO = 0.2;

function AviaoPatio({ x, z }) {
  return (
    <group position={[x, 0.02, z]} rotation={[0, -0.35, 0]}>
      {/* Sombra */}
      <mesh position={[0.35, 0.02, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 20]} />
        <meshBasicMaterial color={SOMBRA_SOLIDA.cor} transparent opacity={SOMBRA_SOLIDA.opacidade} depthWrite={false} />
      </mesh>
      {/* Fuselagem */}
      <mesh position={[0, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.72, 0.62, 6.2, 14]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.45} />
      </mesh>
      {/* Nariz */}
      <mesh position={[3.1, 1.25, 0]}>
        <sphereGeometry args={[0.72, 12, 10]} />
        <meshStandardMaterial color={TINTAS.blue} roughness={0.45} />
      </mesh>
      {/* Asas */}
      <mesh position={[0.2, 1.12, 0]}>
        <boxGeometry args={[1.8, 0.16, 6.4]} />
        <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.5} />
      </mesh>
      {/* Cauda vertical */}
      <mesh position={[-2.6, 2.25, 0]}>
        <boxGeometry args={[1.1, 1.6, 0.2]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
      </mesh>
      {/* Estabilizador horizontal */}
      <mesh position={[-2.6, 1.45, 0]}>
        <boxGeometry args={[0.9, 0.14, 2.4]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
      </mesh>
    </group>
  );
}

export function OpenAeroporto({ floorPos }) {
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const [x, z] = floorPos;
  const [w, h, l] = AEROPORTO_LAYOUT.size;
  const { torre, pista, aviao, biruta } = AEROPORTO_LAYOUT;

  const faixasPista = [-18, -12, -6, 0, 6, 12, 18];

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

        {/* Corpo do terminal + contorno */}
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + TRACO * 2, h + TRACO * 2, l + TRACO * 2]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={PALETA3D.predios.AEROPORTO} roughness={0.58} />
        </mesh>

        {/* Cobertura azul profunda em dois níveis */}
        <mesh position={[0, h + 0.26, 0]}>
          <boxGeometry args={[w + 0.8, 0.52, l + 0.8]} />
          <meshStandardMaterial color={TINTAS.blueDeep} roughness={0.6} />
        </mesh>
        <mesh position={[0, h + 0.72, 0]}>
          <boxGeometry args={[w - 4.0, 0.45, l - 4.0]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.55} />
        </mesh>

        {/* Faixa panorâmica envidraçada (+Z) */}
        <mesh position={[0, 3.6, l / 2 + 0.06]}>
          <boxGeometry args={[w - 2.4, 3.2, 0.1]} />
          <meshStandardMaterial color="#E6F4FA" roughness={0.3} />
        </mesh>

        {/* Placa AEROPORTO */}
        <group position={[0, h - 1.0, l / 2 + 0.18]}>
          <mesh>
            <boxGeometry args={[9.2, 1.5, 0.16]} />
            <meshStandardMaterial color={PALETA3D.placa} roughness={0.5} />
          </mesh>
          <Text position={[0, 0, 0.11]} fontSize={0.95} color={PALETA3D.letreiro} anchorX="center" anchorY="middle" fontWeight={700}>
            AEROPORTO
          </Text>
        </group>

        {/* Torre de controle ao oeste */}
        <group position={[torre.x, 0, torre.z]}>
          <mesh position={[0, (torre.h - 3) / 2, 0]}>
            <cylinderGeometry args={[1.35, 1.75, torre.h - 3, 12]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
          </mesh>
          {/* Cabine envidraçada */}
          <mesh position={[0, torre.h - 1.6, 0]}>
            <cylinderGeometry args={[2.1, 1.75, 2.2, 12]} />
            <meshStandardMaterial color="#E6F4FA" roughness={0.35} />
          </mesh>
          {/* Teto da torre e radar */}
          <mesh position={[0, torre.h - 0.35, 0]}>
            <cylinderGeometry args={[2.3, 2.3, 0.35, 12]} />
            <meshStandardMaterial color={TINTAS.blueDeep} roughness={0.6} />
          </mesh>
          <mesh position={[0, torre.h + 0.45, 0]}>
            <boxGeometry args={[1.8, 0.45, 0.35]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
          </mesh>
        </group>

        {/* Pista de pouso ao norte (-Z) */}
        <group position={[pista.x, 0.03, pista.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[pista.w, pista.l]} />
            <meshStandardMaterial color={TINTAS.roadDeep} roughness={0.9} />
          </mesh>
          {faixasPista.map((fx) => (
            <mesh key={fx} position={[fx, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[3.2, 0.45]} />
              <meshBasicMaterial color={TINTAS.white} />
            </mesh>
          ))}
        </group>

        {/* Avião estacionado no pátio leste */}
        <AviaoPatio x={aviao.x} z={aviao.z} />

        {/* Biruta */}
        {visual.detalhes && (
          <group position={[biruta.x, 0.02, biruta.z]}>
            <mesh position={[0, 1.8, 0]}>
              <cylinderGeometry args={[0.1, 0.12, 3.6, 8]} />
              <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
            </mesh>
            <mesh position={[0.7, 3.4, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.18, 0.36, 1.2, 10]} />
              <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
