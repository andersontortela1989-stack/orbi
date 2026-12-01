import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { BOMBEIROS_LAYOUT } from '../city/fase2-open.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';
import { useCeuId } from '../ceu.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { obterTexturaLuzRadial } from '../visual/luz-radial.js';
import { FASE2_LUZES } from '../city/detalhes-lugares.js';

const TRACO = 0.2;

function CaminhaoBombeiros({ x, z, luzNoite }) {
  return (
    <group position={[x, 0.02, z]}>
      <mesh position={[0.3, 0.02, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.5, 2.7]} />
        <meshBasicMaterial color={SOMBRA_SOLIDA.cor} transparent opacity={SOMBRA_SOLIDA.opacidade} depthWrite={false} />
      </mesh>
      {/* Carroceria + contorno */}
      <mesh position={[-0.4, 1.05, 0]}>
        <boxGeometry args={[3.4 + 0.16, 1.5 + 0.16, 2.1 + 0.16]} />
        <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
      </mesh>
      <mesh position={[-0.4, 1.05, 0]}>
        <boxGeometry args={[3.4, 1.5, 2.1]} />
        <meshStandardMaterial color={TINTAS.coralDeep} roughness={0.5} />
      </mesh>
      {/* Cabine + contorno */}
      <mesh position={[1.85, 1.0, 0]}>
        <boxGeometry args={[1.35 + 0.16, 1.4 + 0.16, 2.05 + 0.16]} />
        <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
      </mesh>
      <mesh position={[1.85, 1.0, 0]}>
        <boxGeometry args={[1.35, 1.4, 2.05]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
      </mesh>
      <mesh position={[2.54, 1.15, 0]}>
        <boxGeometry args={[0.08, 0.6, 1.65]} />
        <meshStandardMaterial color="#E6F4FA" roughness={0.35} />
      </mesh>
      {/* Faróis */}
      {[-0.65, 0.65].map((fz) => (
        <mesh key={fz} position={[2.56, 0.65, fz]}>
          <boxGeometry args={[0.08, 0.24, 0.34]} />
          <meshBasicMaterial color={TINTAS.glow} />
        </mesh>
      ))}
      <mesh position={[-0.3, 1.95, 0]}>
        <boxGeometry args={[3.6, 0.24, 0.72]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.55} />
      </mesh>
      <mesh position={[1.85, 1.82, 0]}>
        <boxGeometry args={[0.35, 0.24, 0.7]} />
        <meshStandardMaterial color={TINTAS.sun} emissive={TINTAS.glow} emissiveIntensity={luzNoite.ativa ? 1.0 : 0.12} roughness={0.35} />
      </mesh>
      {[-1.4, 1.6].map((rx) =>
        [-1.02, 1.02].map((rz) => (
          <mesh key={`${rx}-${rz}`} position={[rx, 0.42, rz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.24, 12]} />
            <meshStandardMaterial color={TINTAS.ink} roughness={0.8} />
          </mesh>
        ))
      )}
    </group>
  );
}

export function OpenBombeiros({ floorPos }) {
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const ceuId = useCeuId();
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo: visual.tranquilo });
  const texLuz = useMemo(() => obterTexturaLuzRadial('quente'), []);
  const [x, z] = floorPos;
  const [w, h, l] = BOMBEIROS_LAYOUT.size;
  const { torre, caminhao, hidrante } = BOMBEIROS_LAYOUT;
  const faixas = [-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3];

  return (
    <group>
      <RigidBody type="fixed" colliders={false} position={[x, h / 2, z]}>
        <CuboidCollider args={[w / 2, h / 2, l / 2]} />
      </RigidBody>

      <group position={[x, 0, z]}>
        <mesh position={[SOMBRA_SOLIDA.dx, 0.03, SOMBRA_SOLIDA.dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w + 0.6, l + 0.6]} />
          <meshBasicMaterial color={SOMBRA_SOLIDA.cor} transparent opacity={SOMBRA_SOLIDA.opacidade} depthWrite={false} />
        </mesh>

        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[w + CALCADA_EXTRA, 0.16, l + CALCADA_EXTRA]} />
          <meshStandardMaterial color={PALETA3D.calcada} roughness={0.85} />
        </mesh>

        {/* Faixa de saída de emergência (+Z) */}
        {faixas.map((fx) => (
          <mesh key={fx} position={[fx, 0.04, l / 2 + 2.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.55, 2.1]} />
            <meshBasicMaterial color={TINTAS.sun} />
          </mesh>
        ))}

        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + TRACO * 2, h + TRACO * 2, l + TRACO * 2]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={PALETA3D.predios.BOMBEIROS} roughness={0.62} />
        </mesh>

        <mesh position={[0, h - 1.1, 0]}>
          <boxGeometry args={[w + 0.12, 1.2, l + 0.12]} />
          <meshStandardMaterial color={TINTAS.paper} roughness={0.65} />
        </mesh>
        <mesh position={[0, h + 0.2, 0]}>
          <boxGeometry args={[w + 0.5, 0.4, l + 0.5]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.7} />
        </mesh>

        {[-3.6, 3.6].map((gx) => (
          <group key={gx} position={[gx, 2.2, l / 2 + 0.06]}>
            <mesh>
              <boxGeometry args={[5.2, 4.2, 0.14]} />
              <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.5, 0.06]}>
              <boxGeometry args={[4.6, 0.75, 0.08]} />
              <meshStandardMaterial color="#FFF1C2" emissive={TINTAS.glow} emissiveIntensity={luzNoite.ativa ? 0.95 : 0.08} roughness={0.4} />
            </mesh>
            <mesh position={[0, -1.85, 0.06]}>
              <boxGeometry args={[5.2, 0.35, 0.08]} />
              <meshStandardMaterial color={TINTAS.sun} roughness={0.5} />
            </mesh>
          </group>
        ))}

        <group position={[0, h - 1.05, l / 2 + 0.16]}>
          <mesh>
            <boxGeometry args={[9.2, 1.6, 0.18]} />
            <meshStandardMaterial color={PALETA3D.placa} roughness={0.5} />
          </mesh>
          <Text position={[0, 0, 0.12]} fontSize={1.05} color={PALETA3D.letreiro} anchorX="center" anchorY="middle" fontWeight={700}>
            BOMBEIROS
          </Text>
        </group>

        <group position={[torre.x, 0, torre.z]}>
          <mesh position={[0, torre.h / 2, 0]}>
            <boxGeometry args={[torre.w + TRACO * 2, torre.h + TRACO * 2, torre.l + TRACO * 2]} />
            <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
          </mesh>
          <mesh position={[0, torre.h / 2, 0]}>
            <boxGeometry args={[torre.w, torre.h, torre.l]} />
            <meshStandardMaterial color={TINTAS.coral} roughness={0.6} />
          </mesh>
          <mesh position={[0, torre.h - 1.2, 0]}>
            <boxGeometry args={[torre.w + 0.12, 1.1, torre.l + 0.12]} />
            <meshStandardMaterial color="#FFF1C2" emissive={TINTAS.glow} emissiveIntensity={luzNoite.ativa ? 0.95 : 0.08} roughness={0.4} />
          </mesh>
          <mesh position={[0, torre.h + 0.25, 0]}>
            <boxGeometry args={[torre.w + 0.5, 0.5, torre.l + 0.5]} />
            <meshStandardMaterial color={TINTAS.ink} roughness={0.7} />
          </mesh>
          <mesh position={[0, torre.h + 0.85, 0]}>
            <cylinderGeometry args={[0.45, 0.55, 0.7, 12]} />
            <meshStandardMaterial color={TINTAS.sun} emissive={TINTAS.glow} emissiveIntensity={luzNoite.ativa ? 1.05 : 0.12} roughness={0.35} />
          </mesh>
        </group>

        <CaminhaoBombeiros x={caminhao.x} z={caminhao.z} luzNoite={luzNoite} />

        {FASE2_LUZES.BOMBEIROS.map(([px, pz], i) => (
          <group key={'poste-bomb-' + i} position={[px, 0, pz]}>
            <mesh position={[0, 1.4, 0]}>
              <cylinderGeometry args={[0.09, 0.12, 2.8, 8]} />
              <meshLambertMaterial color={TINTAS.violetDeep} />
            </mesh>
            <mesh position={[0, 3.04, 0]}>
              <sphereGeometry args={[0.32, 10, 10]} />
              <meshStandardMaterial color={PALETA3D.luminaria} emissive={PALETA3D.luminaria} emissiveIntensity={luzNoite.emissivePoste} roughness={0.25} />
            </mesh>
            {luzNoite.ativa && texLuz && (
              <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[4.8, 22]} />
                <meshBasicMaterial map={texLuz} transparent opacity={Math.min(1, luzNoite.opacidadePoste * 2.1)} depthWrite={false} />
              </mesh>
            )}
          </group>
        ))}

        {visual.detalhes && (
          <group position={[hidrante.x, 0.08, hidrante.z]}>
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.32, 0.36, 1.1, 10]} />
              <meshStandardMaterial color={TINTAS.coralDeep} roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.15, 0]}>
              <sphereGeometry args={[0.34, 10, 8]} />
              <meshStandardMaterial color={TINTAS.sun} roughness={0.5} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
