import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { MUSEU_LAYOUT } from '../city/fase2-open.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';
import { useCeuId } from '../ceu.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { obterTexturaLuzRadial } from '../visual/luz-radial.js';
import { FASE2_LUZES, RECOMPENSAS_FASE2_MUNDO } from '../city/detalhes-lugares.js';

const TRACO = 0.2;


function ExposicaoFossilPerdido({ luzNoite, texLuz }) {
  const [fx, fz] = RECOMPENSAS_FASE2_MUNDO.MUSEU.pos;
  return (
    <group position={[fx, 0.02, fz]}>
      <mesh position={[SOMBRA_SOLIDA.dx * 0.7, 0.02, SOMBRA_SOLIDA.dz * 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9, 18]} />
        <meshBasicMaterial color={SOMBRA_SOLIDA.cor} transparent opacity={SOMBRA_SOLIDA.opacidade} depthWrite={false} />
      </mesh>
      {/* Pedestal de exposição */}
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[2.6, 0.96, 2.2]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <boxGeometry args={[2.8, 0.14, 2.4]} />
        <meshStandardMaterial color={TINTAS.violetSoft} roughness={0.6} />
      </mesh>
      {/* Placa dourada frontal */}
      <mesh position={[0, 0.52, 1.14]}>
        <boxGeometry args={[1.15, 0.36, 0.08]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.4} />
      </mesh>
      {/* Pedra fóssil inclinada para a câmera com pegada em relevo */}
      <group position={[0, 1.72, 0]} rotation={[-0.25, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.82, 1.38, 0.56]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.64, 1.2, 0.44]} />
          <meshStandardMaterial color={TINTAS.sunSoft} roughness={0.78} />
        </mesh>
        {/* Pegada de dinossauro (almofada + 3 dedos) */}
        <mesh position={[0, -0.14, 0.25]}>
          <cylinderGeometry args={[0.26, 0.3, 0.08, 12]} />
          <meshStandardMaterial color={PALETA3D.sitio.madeira} roughness={0.7} />
        </mesh>
        {[-0.3, 0, 0.3].map((dx, i) => (
          <mesh key={dx} position={[dx, i === 1 ? 0.28 : 0.2, 0.25]} rotation={[Math.PI / 2, 0, (i - 1) * -0.25]}>
            <cylinderGeometry args={[0.09, 0.12, 0.1, 10]} />
            <meshStandardMaterial color={PALETA3D.sitio.madeira} roughness={0.7} />
          </mesh>
        ))}
      </group>
      {/* Holofote suave no chão à noite */}
      {luzNoite.ativa && texLuz && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.8, 22]} />
          <meshBasicMaterial
            map={texLuz}
            transparent
            opacity={Math.min(0.9, luzNoite.opacidadePoste * 2.0)}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function OpenMuseu({ floorPos }) {
  const preferencias = useGame((s) => s.preferencias);
  const fossilExposto = useGame((s) => !!s.worldFlags?.[RECOMPENSAS_FASE2_MUNDO.MUSEU.flag]);
  const ceuId = useCeuId();
  const texLuz = useMemo(() => obterTexturaLuzRadial('quente'), []);
  const visual = perfilVisual(preferencias);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo: visual.tranquilo });
  const [x, z] = floorPos;
  const [w, h, l] = MUSEU_LAYOUT.size;
  const { cupula, esculturaOeste, fossilLeste } = MUSEU_LAYOUT;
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

        {/* Escadaria frontal e faixa de pedestres (+Z) */}
        <mesh position={[0, 0.24, l / 2 + 0.65]}>
          <boxGeometry args={[9.2, 0.32, 1.2]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.44, l / 2 + 0.35]}>
          <boxGeometry args={[7.8, 0.26, 0.65]} />
          <meshStandardMaterial color={TINTAS.paper} roughness={0.75} />
        </mesh>
        {faixas.map((fx) => (
          <mesh key={fx} position={[fx, 0.04, l / 2 + 2.8]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.55, 2.1]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
        ))}

        {/* Corpo principal + contorno */}
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + TRACO * 2, h + TRACO * 2, l + TRACO * 2]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={PALETA3D.predios.MUSEU} roughness={0.68} />
        </mesh>

        {/* Cornija e cúpula central com contorno adesivo */}
        <mesh position={[0, h + 0.28, 0]}>
          <boxGeometry args={[w + 0.7 + TRACO, 0.56 + TRACO, l + 0.7 + TRACO]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h + 0.28, 0]}>
          <boxGeometry args={[w + 0.7, 0.56, l + 0.7]} />
          <meshStandardMaterial color={TINTAS.violet} roughness={0.62} />
        </mesh>
        <mesh position={[cupula.x, h + 0.55, cupula.z]}>
          <sphereGeometry args={[cupula.raio + 0.16, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[cupula.x, h + 0.55, cupula.z]}>
          <sphereGeometry args={[cupula.raio, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={TINTAS.violetSoft} roughness={0.55} />
        </mesh>
        <mesh position={[cupula.x, h + 0.55 + cupula.raio + 0.25, cupula.z]}>
          <sphereGeometry args={[0.48, 12, 10]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
        </mesh>

        {/* Colunata clássica na frente (+Z) */}
        {[-7.2, -4.4, -1.6, 1.6, 4.4, 7.2].map((cx) => (
          <mesh key={cx} position={[cx, 3.2, l / 2 + 0.28]}>
            <cylinderGeometry args={[0.42, 0.48, 6.0, 12]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.55} />
          </mesh>
        ))}

        {/* Estandartes coloridos */}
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

        {/* Placa MUSEU ampliada */}
        <group position={[0, h - 0.85, l / 2 + 0.42]}>
          <mesh>
            <boxGeometry args={[8.2, 1.7, 0.18]} />
            <meshStandardMaterial color={PALETA3D.placa} roughness={0.5} />
          </mesh>
          <Text position={[0, 0, 0.12]} fontSize={1.15} color={PALETA3D.letreiro} anchorX="center" anchorY="middle" fontWeight={700}>
            MUSEU
          </Text>
        </group>

        {fossilExposto && <ExposicaoFossilPerdido luzNoite={luzNoite} texLuz={texLuz} />}

        {FASE2_LUZES.MUSEU.map(([px, pz], i) => (
          <group key={'poste-museu-' + i} position={[px, 0, pz]}>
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

        {/* Jardim de esculturas (frente-oeste, 100% visível) */}
        <group position={[esculturaOeste.x, 0.02, esculturaOeste.z]}>
          {luzNoite.ativa && texLuz && (
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[3.6, 20]} />
              <meshBasicMaterial map={texLuz} transparent opacity={Math.min(0.85, luzNoite.opacidadePoste * 1.85)} depthWrite={false} />
            </mesh>
          )}
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[2.8, 0.96, 2.8]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.7} />
          </mesh>
          <mesh position={[0, 2.0, 0]} rotation={[0.4, 0.6, 0.2]}>
            <dodecahedronGeometry args={[1.18, 0]} />
            <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
          </mesh>
          <mesh position={[0, 2.0, 0]} rotation={[0.4, 0.6, 0.2]}>
            <dodecahedronGeometry args={[1.05, 0]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
          </mesh>
        </group>

        {/* Pátio do dinossauro (leste, mais detalhado) */}
        <group position={[fossilLeste.x, 0.02, fossilLeste.z]}>
          {luzNoite.ativa && texLuz && (
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[3.8, 20]} />
              <meshBasicMaterial map={texLuz} transparent opacity={Math.min(0.85, luzNoite.opacidadePoste * 1.85)} depthWrite={false} />
            </mesh>
          )}
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[3.2, 0.96, 2.8]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.7} />
          </mesh>
          {/* Corpo + pernas */}
          <mesh position={[0, 1.65, 0]}>
            <boxGeometry args={[1.9, 0.95, 0.9]} />
            <meshStandardMaterial color={TINTAS.grass} roughness={0.55} />
          </mesh>
          {[-0.55, 0.55].map((lx) => (
            <mesh key={lx} position={[lx, 1.12, 0]}>
              <boxGeometry args={[0.42, 0.6, 0.72]} />
              <meshStandardMaterial color={TINTAS.grassDeep} roughness={0.55} />
            </mesh>
          ))}
          {/* Pescoço e cabeça */}
          <mesh position={[0.95, 2.55, 0]}>
            <boxGeometry args={[0.55, 1.4, 0.55]} />
            <meshStandardMaterial color={TINTAS.grass} roughness={0.55} />
          </mesh>
          <mesh position={[1.3, 3.15, 0]}>
            <boxGeometry args={[0.95, 0.55, 0.62]} />
            <meshStandardMaterial color={TINTAS.grassDeep} roughness={0.55} />
          </mesh>
          {/* Cauda */}
          <mesh position={[-1.25, 1.55, 0]} rotation={[0, 0, 0.35]}>
            <boxGeometry args={[1.2, 0.38, 0.42]} />
            <meshStandardMaterial color={TINTAS.grassDeep} roughness={0.55} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
