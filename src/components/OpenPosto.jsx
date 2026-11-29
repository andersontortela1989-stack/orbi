import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { POSTO_LAYOUT } from '../city/posto.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';

const TRACO = 0.18;

function BombaCombustivel({ x, cor }) {
  return (
    <group position={[x, 0.18, 0]}>
      {/* Corpo da bomba mais alto e contrastado */}
      <mesh position={[0, 0.88, 0]}>
        <boxGeometry args={[0.68, 1.76, 0.56]} />
        <meshStandardMaterial color={cor} roughness={0.45} />
      </mesh>
      {/* Topo escuro */}
      <mesh position={[0, 1.82, 0]}>
        <boxGeometry args={[0.74, 0.14, 0.62]} />
        <meshStandardMaterial color={TINTAS.ink} roughness={0.55} />
      </mesh>
      {/* Visor escuro com moldura branca frontal e traseira */}
      <mesh position={[0, 1.24, 0.29]}>
        <boxGeometry args={[0.48, 0.42, 0.04]} />
        <meshBasicMaterial color={TINTAS.white} />
      </mesh>
      <mesh position={[0, 1.24, 0.315]}>
        <boxGeometry args={[0.36, 0.28, 0.03]} />
        <meshBasicMaterial color={TINTAS.ink} />
      </mesh>
      <mesh position={[0, 1.24, -0.29]}>
        <boxGeometry args={[0.48, 0.42, 0.04]} />
        <meshBasicMaterial color={TINTAS.white} />
      </mesh>
      {/* Mangueira lateral */}
      <mesh position={[0.38, 0.92, 0]}>
        <boxGeometry args={[0.1, 0.88, 0.12]} />
        <meshStandardMaterial color={TINTAS.ink} roughness={0.75} />
      </mesh>
    </group>
  );
}

function LojaConveniencia({ brilho }) {
  const { x, z, w, h, l } = POSTO_LAYOUT.loja;
  const corParede = PALETA3D.predios.POSTO;

  return (
    <group position={[x, 0, z]}>
      {/* Corpo da loja com contorno */}
      <group position={[0, h / 2, 0]}>
        <mesh scale={[(w + 2 * TRACO) / w, (h + 2 * TRACO) / h, (l + 2 * TRACO) / l]}>
          <boxGeometry args={[w, h, l]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={corParede} roughness={0.68} />
        </mesh>
      </group>

      {/* Telhado coral contrastando com a cobertura azul das bombas */}
      <mesh position={[0, h + 0.18, 0]}>
        <boxGeometry args={[w + 0.5, 0.36, l + 0.5]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.55} />
      </mesh>
      <mesh position={[0, h + 0.38, 0]}>
        <boxGeometry args={[w - 0.5, 0.12, l - 0.5]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
      </mesh>

      {/* Rodapé azul */}
      <mesh position={[0, 0.32, l / 2 + 0.05]}>
        <boxGeometry args={[w * 0.96, 0.44, 0.1]} />
        <meshStandardMaterial color={TINTAS.blue} roughness={0.65} />
      </mesh>

      {/* Porta central */}
      <mesh position={[0, 1.25, l / 2 + 0.08]}>
        <boxGeometry args={[2.1, 2.25, 0.12]} />
        <meshStandardMaterial color={TINTAS.ink} roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.22, l / 2 + 0.15]}>
        <boxGeometry args={[1.65, 1.9, 0.06]} />
        <meshStandardMaterial color={TINTAS.sky} roughness={0.25} />
      </mesh>

      {/* Vitrines laterais da conveniência */}
      {[-3.4, 3.4].map((vx) => (
        <group key={vx} position={[vx, 1.75, l / 2 + 0.07]}>
          <mesh>
            <boxGeometry args={[3.1, 1.55, 0.1]} />
            <meshBasicMaterial color={TINTAS.inkSoft} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[2.82, 1.28, 0.08]} />
            <meshStandardMaterial
              color={TINTAS.blueSoft}
              emissive={TINTAS.sun}
              emissiveIntensity={brilho}
              roughness={0.26}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CoberturaEIlhas({ w, l, detalhes }) {
  const cobW = w + 0.6;
  const cobL = 7.4;
  const cobZ = 2.4;
  const cobY = 5.65; // Pé-direito elevado para ver as bombas e dar passagem livre ao carro

  return (
    <group>
      {/* Pista asfaltada sob a cobertura */}
      <mesh position={[0, 0.18, cobZ]}>
        <boxGeometry args={[w + 0.4, 0.06, cobL + 0.4]} />
        <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.88} />
      </mesh>

      {/* Faixa guia amarela no corredor central para o carro estacionar */}
      <mesh position={[0, 0.22, cobZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.24, cobL - 1.2]} />
        <meshBasicMaterial color={TINTAS.sun} />
      </mesh>
      {[-3.2, 3.2].map((fx) => (
        <mesh key={fx} position={[fx, 0.22, 5.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.4, 0.16]} />
          <meshBasicMaterial color={TINTAS.sun} />
        </mesh>
      ))}

      {/* 4 pilares sustentando a cobertura */}
      {POSTO_LAYOUT.pilares.map((p) => (
        <group key={p.id} position={[p.x, 0.18, p.z]}>
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[0.68, 0.72, 0.68]} />
            <meshStandardMaterial color={TINTAS.coral} roughness={0.55} />
          </mesh>
          <mesh position={[0, (cobY - 0.35) / 2, 0]}>
            <boxGeometry args={[0.44, cobY - 0.35, 0.44]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.52} />
          </mesh>
        </group>
      ))}

      {/* 2 ilhas com bombas de combustível (sem colisor para não travar a direção) */}
      {POSTO_LAYOUT.ilhas.map((ilha) => (
        <group key={ilha.id} position={[ilha.x, 0.18, ilha.z]}>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[ilha.w, 0.2, ilha.l]} />
            <meshStandardMaterial color={PALETA3D.calcada} roughness={0.85} />
          </mesh>
          <BombaCombustivel x={-0.55} cor={TINTAS.coral} />
          <BombaCombustivel x={0.55} cor={TINTAS.sun} />
        </group>
      ))}

      {/* Cobertura principal (marquise aberta) */}
      <group position={[0, cobY, cobZ]}>
        <mesh scale={[(cobW + 2 * TRACO) / cobW, (0.86 + 2 * TRACO) / 0.86, (cobL + 2 * TRACO) / cobL]}>
          <boxGeometry args={[cobW, 0.86, cobL]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh>
          <boxGeometry args={[cobW, 0.86, cobL]} />
          <meshStandardMaterial color={TINTAS.blue} roughness={0.52} />
        </mesh>
        {/* Faixa amarela inferior e coral superior */}
        <mesh position={[0, -0.28, 0]}>
          <boxGeometry args={[cobW + 0.08, 0.22, cobL + 0.08]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[cobW + 0.08, 0.22, cobL + 0.08]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.48} />
        </mesh>

        {/* Faixas e emblema de combustível no topo da marquise para leitura aérea */}
        <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[cobW - 1.4, 1.3]} />
          <meshBasicMaterial color={TINTAS.sun} />
        </mesh>
        <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.25, 20]} />
          <meshBasicMaterial color={TINTAS.coral} />
        </mesh>
        <mesh position={[0, 0.47, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.72, 16]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>

        {/* Letreiro POSTO frontal (+Z) em alto contraste (coral + texto branco) */}
        <group position={[0, 0.12, cobL / 2 + 0.24]}>
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[6.2, 1.72, 0.2]} />
            <meshBasicMaterial color={TINTAS.ink} />
          </mesh>
          <mesh>
            <boxGeometry args={[5.85, 1.4, 0.2]} />
            <meshStandardMaterial color={TINTAS.coral} roughness={0.45} />
          </mesh>
          <Text
            position={[0, 0, 0.14]}
            fontSize={0.94}
            color={TINTAS.white}
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.07}
            fontWeight={700}
          >
            POSTO
          </Text>
        </group>

        {/* Letreiro POSTO na lateral leste (+X) em alto contraste */}
        {detalhes && (
          <group position={[cobW / 2 + 0.22, 0.12, 0]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 0, -0.06]}>
              <boxGeometry args={[4.8, 1.42, 0.18]} />
              <meshBasicMaterial color={TINTAS.ink} />
            </mesh>
            <mesh>
              <boxGeometry args={[4.48, 1.14, 0.18]} />
              <meshStandardMaterial color={TINTAS.coral} roughness={0.45} />
            </mesh>
            <Text
              position={[0, 0, 0.12]}
              fontSize={0.76}
              color={TINTAS.white}
              anchorX="center"
              anchorY="middle"
              letterSpacing={0.06}
              fontWeight={700}
            >
              POSTO
            </Text>
          </group>
        )}
      </group>
    </group>
  );
}

function PatioPosto({ detalhes }) {
  const { totem, calibrador } = POSTO_LAYOUT.patio;

  return (
    <group>
      {/* Totem vertical de preços afastado da quina da cobertura */}
      <group position={[totem.x, 0.18, totem.z]}>
        <mesh position={[0, 2.3, 0]}>
          <boxGeometry args={[1.25, 4.6, 0.48]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.55} />
        </mesh>
        <mesh position={[0, 3.8, 0.26]}>
          <boxGeometry args={[1.0, 0.96, 0.06]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.45} />
        </mesh>
        <mesh position={[0, 2.68, 0.26]}>
          <boxGeometry args={[1.0, 0.78, 0.06]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.72, 0.26]}>
          <boxGeometry args={[1.0, 0.78, 0.06]} />
          <meshStandardMaterial color={TINTAS.blue} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.42, 0.7, 0.64]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
        </mesh>
      </group>

      {/* Calibrador de pneus + cone no canto esquerdo */}
      {detalhes && (
        <group position={[calibrador.x, 0.18, calibrador.z]}>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[0.56, 1.44, 0.44]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.08, 0.24]}>
            <boxGeometry args={[0.38, 0.34, 0.04]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
          <mesh position={[0.75, 0.32, 0.3]}>
            <coneGeometry args={[0.24, 0.64, 8]} />
            <meshStandardMaterial color={TINTAS.coral} roughness={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * POSTO aberto com pista transitável sob a cobertura (colisor físico apenas na
 * loja de conveniência nos fundos), 2 ilhas de bombas contrastadas, letreiros
 * coral/branco e totem afastado da quina.
 */
export function OpenPosto({ floorPos }) {
  const [x, z] = floorPos;
  const [w, , l] = POSTO_LAYOUT.size;
  const loja = POSTO_LAYOUT.loja;
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);

  return (
    <group position={[x, 0, z]}>
      {/* Calçada padrão */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[w + CALCADA_EXTRA, 0.16, l + CALCADA_EXTRA]} />
        <meshStandardMaterial color={PALETA3D.calcada} roughness={0.9} />
      </mesh>

      {/* Sombra sólida */}
      <mesh position={[SOMBRA_SOLIDA.dx, 0.175, SOMBRA_SOLIDA.dz]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w + 0.5, l + 0.5]} />
        <meshBasicMaterial
          color={SOMBRA_SOLIDA.cor}
          transparent
          opacity={SOMBRA_SOLIDA.opacidade + 0.03}
          depthWrite={false}
        />
      </mesh>

      {/* Colisor apenas na loja nos fundos — libera a entrada do carro sob a cobertura */}
      <RigidBody type="fixed" colliders={false} position={[loja.x, loja.h / 2, loja.z]}>
        <CuboidCollider args={[loja.w / 2, loja.h / 2, loja.l / 2]} />
      </RigidBody>

      <LojaConveniencia brilho={visual.brilhoJanela} />
      <CoberturaEIlhas w={w} l={l} detalhes={visual.detalhes} />
      <PatioPosto detalhes={visual.detalhes} />
    </group>
  );
}
