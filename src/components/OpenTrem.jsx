import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { TREM_LAYOUT } from '../city/fase2-open.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';
import { useCeuId } from '../ceu.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { obterTexturaLuzRadial } from '../visual/luz-radial.js';
import { FASE2_LUZES } from '../city/detalhes-lugares.js';

const TRACO = 0.2;

function LinhaFerrea({ w, z, detalhes }) {
  const dormentes = [];
  for (let dx = -w / 2 + 1; dx <= w / 2 - 1; dx += 2.0) {
    dormentes.push(dx);
  }
  return (
    <group position={[0, 0.03, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, 2.8]} />
        <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.92} />
      </mesh>
      {detalhes &&
        dormentes.map((dx) => (
          <mesh key={dx} position={[dx, 0.05, 0]}>
            <boxGeometry args={[0.45, 0.08, 2.2]} />
            <meshStandardMaterial color={PALETA3D.sitio.madeira} roughness={0.85} />
          </mesh>
        ))}
      {[-0.7, 0.7].map((rz) => (
        <mesh key={rz} position={[0, 0.12, rz]}>
          <boxGeometry args={[w - 0.6, 0.1, 0.14]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function ComposicaoTrem({ x, z, luzNoite, texLuz }) {
  return (
    <group position={[x, 0.18, z]}>
      {/* Vagão de passageiros à esquerda (próximo à plataforma) */}
      <group position={[-4.2, 0, 0]}>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[7.4 + 0.16, 1.85 + 0.16, 2.1 + 0.16]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[7.4, 1.85, 2.1]} />
          <meshStandardMaterial color={TINTAS.blueDeep} roughness={0.52} />
        </mesh>
        {[-2.4, -0.8, 0.8, 2.4].map((wx) => (
          <mesh key={wx} position={[wx, 1.35, 1.07]}>
            <boxGeometry args={[1.1, 0.72, 0.06]} />
            <meshStandardMaterial color="#FFF1C2" emissive={TINTAS.glow} emissiveIntensity={luzNoite.ativa ? 0.95 : 0.08} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 2.16, 0]}>
          <boxGeometry args={[7.6, 0.24, 2.2]} />
          <meshStandardMaterial color={TINTAS.paper} roughness={0.6} />
        </mesh>
      </group>

      {/* Engate */}
      <mesh position={[-0.1, 0.75, 0]}>
        <boxGeometry args={[1.2, 0.26, 0.45]} />
        <meshStandardMaterial color={TINTAS.ink} roughness={0.7} />
      </mesh>

      {/* Locomotiva à direita (totalmente visível apontando para +X) */}
      <group position={[4.1, 0, 0]}>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[7.2 + 0.16, 1.9 + 0.16, 2.1 + 0.16]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[7.2, 1.9, 2.1]} />
          <meshStandardMaterial color={TINTAS.coralDeep} roughness={0.5} />
        </mesh>
        {/* Cabine amarela traseira */}
        <mesh position={[-1.9, 2.25, 0]}>
          <boxGeometry args={[2.6, 0.9, 2.0]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.55} />
        </mesh>
        {/* Chaminé frontal */}
        <mesh position={[2.2, 2.45, 0]}>
          <cylinderGeometry args={[0.42, 0.52, 0.95, 10]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.7} />
        </mesh>
        {/* Farol dianteiro + poça de luz noturna */}
        <mesh position={[3.65, 1.15, 0]}>
          <boxGeometry args={[0.16, 0.58, 0.58]} />
          <meshBasicMaterial color={TINTAS.glow} />
        </mesh>
        {luzNoite.ativa && texLuz && (
          <mesh position={[5.6, -0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.4, 20]} />
            <meshBasicMaterial map={texLuz} transparent opacity={Math.min(0.9, luzNoite.opacidadePoste * 2.0)} depthWrite={false} />
          </mesh>
        )}
        {/* Para-choque frontal */}
        <mesh position={[3.72, 0.48, 0]}>
          <boxGeometry args={[0.35, 0.42, 1.9]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

export function OpenTrem({ floorPos }) {
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const ceuId = useCeuId();
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo: visual.tranquilo });
  const texLuz = useMemo(() => obterTexturaLuzRadial('quente'), []);
  const [x, z] = floorPos;
  const [w, h, l] = TREM_LAYOUT.size;
  const faixas = [-2.2, -1.1, 0, 1.1, 2.2];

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

        {/* Faixa de pedestres em frente à entrada (+Z) */}
        {faixas.map((fx) => (
          <mesh key={fx} position={[fx, 0.04, l / 2 + 2.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.55, 2.1]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
        ))}

        {/* Corpo da estação + contorno */}
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + TRACO * 2, h + TRACO * 2, l + TRACO * 2]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={PALETA3D.predios.TREM} roughness={0.65} />
        </mesh>

        {/* Telhado clássico com moldura escura e cumeeira */}
        <mesh position={[0, h + 0.35, 0]}>
          <boxGeometry args={[w + 0.9 + TRACO, 0.7 + TRACO, l + 0.9 + TRACO]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h + 0.35, 0]}>
          <boxGeometry args={[w + 0.9, 0.7, l + 0.9]} />
          <meshStandardMaterial color={TINTAS.coralDeep} roughness={0.6} />
        </mesh>
        <mesh position={[0, h + 1.05, 0]}>
          <boxGeometry args={[w - 2.6, 0.75, l - 2.6]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.6} />
        </mesh>
        <mesh position={[0, h + 1.48, 0]}>
          <boxGeometry args={[w - 2.4, 0.22, 0.6]} />
          <meshStandardMaterial color={TINTAS.paper} roughness={0.6} />
        </mesh>

        {/* Marquise sobre a porta */}
        <mesh position={[0, 4.1, l / 2 + 0.85]}>
          <boxGeometry args={[4.6, 0.26, 1.6]} />
          <meshStandardMaterial color={TINTAS.coralDeep} roughness={0.55} />
        </mesh>

        {/* Janelas e porta */}
        {[-6.5, -3.2, 3.2, 6.5].map((jx) => (
          <mesh key={jx} position={[jx, 3.2, l / 2 + 0.06]}>
            <boxGeometry args={[2.0, 2.3, 0.1]} />
            <meshStandardMaterial color="#FFF1C2" emissive={TINTAS.glow} emissiveIntensity={luzNoite.ativa ? 1.0 : 0.08} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 2.0, l / 2 + 0.08]}>
          <boxGeometry args={[3.2, 3.8, 0.14]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.7} />
        </mesh>

        {/* Relógio da estação */}
        <group position={[0, h + 1.45, l / 2 - 0.6]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.35, 1.35, 0.32, 18]} />
            <meshStandardMaterial color={TINTAS.ink} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.08, 1.08, 0.06, 18]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
          <mesh position={[0, 0.26, 0.23]}>
            <boxGeometry args={[0.11, 0.58, 0.04]} />
            <meshBasicMaterial color={TINTAS.ink} />
          </mesh>
          <mesh position={[0.23, 0, 0.23]}>
            <boxGeometry args={[0.48, 0.11, 0.04]} />
            <meshBasicMaterial color={TINTAS.ink} />
          </mesh>
        </group>

        {/* Placa TREM */}
        <group position={[0, h - 1.15, l / 2 + 0.16]}>
          <mesh>
            <boxGeometry args={[6.8, 1.55, 0.16]} />
            <meshStandardMaterial color={PALETA3D.placa} roughness={0.5} />
          </mesh>
          <Text position={[0, 0, 0.11]} fontSize={1.05} color={PALETA3D.letreiro} anchorX="center" anchorY="middle" fontWeight={700}>
            TREM
          </Text>
        </group>

        <LinhaFerrea w={TREM_LAYOUT.trilhos.w} z={TREM_LAYOUT.trilhos.z} detalhes={visual.detalhes} />
        <ComposicaoTrem x={TREM_LAYOUT.composicao.x} z={TREM_LAYOUT.composicao.z} luzNoite={luzNoite} texLuz={texLuz} />

        {FASE2_LUZES.TREM.map(([px, pz], i) => (
          <group key={'poste-trem-' + i} position={[px, 0, pz]}>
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
      </group>
    </group>
  );
}
