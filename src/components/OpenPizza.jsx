import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { PIZZA_LAYOUT } from '../city/pizza.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';

const TRACO = 0.2;

const PEPPERONIS = [
  [-1.2, -0.9],
  [ 0.9, -1.3],
  [ 1.4,  0.4],
  [-0.3,  0.2],
  [-1.4,  1.0],
  [ 0.5,  1.35],
];

const MANJERICOES = [
  [-0.4, -1.2],
  [ 1.1, -0.4],
  [-0.9,  0.4],
  [ 0.2,  0.9],
];

function TelhadoPizzaria({ w, h, l, detalhes }) {
  const { x, z, raio, chamine } = PIZZA_LAYOUT.telhado;
  const topo = h + 0.36;

  return (
    <group>
      {/* Platibanda e teto quente */}
      <mesh position={[0, h + 0.18, 0]}>
        <boxGeometry args={[w + 0.55, 0.36, l + 0.55]} />
        <meshStandardMaterial color={TINTAS.sunDeep} roughness={0.62} />
      </mesh>
      <mesh position={[0, h + 0.28, 0]}>
        <boxGeometry args={[w - 0.6, 0.18, l - 0.6]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.68} />
      </mesh>

      {/* Pizza gigante 3D no centro do telhado */}
      <group position={[x, topo, z]}>
        {/* Borda assada */}
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[raio, raio + 0.12, 0.44, 24]} />
          <meshStandardMaterial color={TINTAS.sunDeep} roughness={0.65} />
        </mesh>
        {/* Molho + queijo */}
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[raio - 0.35, raio - 0.35, 0.08, 24]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[raio - 0.52, raio - 0.52, 0.06, 24]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.55} />
        </mesh>
        {/* Fatias de pepperoni */}
        {PEPPERONIS.map(([px, pz], i) => (
          <mesh key={'pep_' + i} position={[px, 0.56, pz]}>
            <cylinderGeometry args={[0.38, 0.38, 0.06, 12]} />
            <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
          </mesh>
        ))}
        {/* Folhinhas de manjericão */}
        {detalhes &&
          MANJERICOES.map(([mx, mz], i) => (
            <mesh key={'man_' + i} position={[mx, 0.58, mz]}>
              <boxGeometry args={[0.34, 0.06, 0.22]} />
              <meshStandardMaterial color={TINTAS.grass} roughness={0.55} />
            </mesh>
          ))}
      </group>

      {/* Chaminé do forno a lenha no canto traseiro esquerdo */}
      <group position={[chamine.x, topo, chamine.z]}>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[1.6, 2.3, 1.6]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.72} />
        </mesh>
        <mesh position={[0, 2.38, 0]}>
          <boxGeometry args={[1.95, 0.24, 1.95]} />
          <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
        </mesh>
        {/* Fumacinha estilizada (estática) */}
        {detalhes && (
          <>
            <mesh position={[0.1, 3.05, 0.1]}>
              <icosahedronGeometry args={[0.45, 1]} />
              <meshStandardMaterial color={TINTAS.white} roughness={0.9} />
            </mesh>
            <mesh position={[0.55, 3.75, 0.35]}>
              <icosahedronGeometry args={[0.62, 1]} />
              <meshStandardMaterial color={TINTAS.white} roughness={0.9} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

function ToldoListrado({ position, rotation = [0, 0, 0], largura = 4.6, faixas = 6 }) {
  const wFaixa = largura / faixas;
  return (
    <group position={position} rotation={rotation}>
      {Array.from({ length: faixas }).map((_, i) => (
        <mesh
          key={i}
          position={[-largura / 2 + wFaixa * (i + 0.5), 0, 0]}
          rotation={[0.28, 0, 0]}
        >
          <boxGeometry args={[wFaixa + 0.01, 0.16, 1.35]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? TINTAS.coral : TINTAS.white}
            roughness={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

function FachadaPizzaria({ w, h, l, brilho }) {
  return (
    <group>
      {/* Faixa tricolor italiana no topo das fachadas visíveis */}
      {[
        { dy: 0.26, cor: TINTAS.grass },
        { dy: 0.0,  cor: TINTAS.white },
        { dy: -0.26, cor: TINTAS.coral },
      ].map((f, i) => (
        <group key={i}>
          <mesh position={[0, h - 0.55 + f.dy, l / 2 + 0.06]}>
            <boxGeometry args={[w + 0.08, 0.24, 0.1]} />
            <meshStandardMaterial color={f.cor} roughness={0.55} />
          </mesh>
          <mesh position={[w / 2 + 0.06, h - 0.55 + f.dy, 0]}>
            <boxGeometry args={[0.1, 0.24, l + 0.08]} />
            <meshStandardMaterial color={f.cor} roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Vitrines frontais (+Z) */}
      {[-3.9, 3.9].map((vx) => (
        <group key={vx} position={[vx, 2.0, l / 2 + 0.06]}>
          <mesh>
            <boxGeometry args={[2.7, 1.8, 0.1]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[2.4, 1.5, 0.08]} />
            <meshStandardMaterial
              color={TINTAS.sun}
              emissive={TINTAS.sun}
              emissiveIntensity={brilho}
              roughness={0.28}
            />
          </mesh>
        </group>
      ))}

      {/* Vitrine ampla lateral leste (+X) + toldo listrado */}
      <group position={[w / 2 + 0.06, 2.0, 0]}>
        <mesh>
          <boxGeometry args={[0.1, 1.9, 6.2]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>
        <mesh position={[0.06, 0, 0]}>
          <boxGeometry args={[0.08, 1.6, 5.85]} />
          <meshStandardMaterial
            color={TINTAS.sun}
            emissive={TINTAS.sun}
            emissiveIntensity={brilho}
            roughness={0.28}
          />
        </mesh>
      </group>
      <ToldoListrado
        position={[w / 2 + 0.65, 3.35, 0]}
        rotation={[0, Math.PI / 2, 0]}
        largura={6.4}
        faixas={8}
      />

      {/* Entrada principal (+Z): porta dupla + toldo listrado + letreiro PIZZA */}
      <group position={[0, 0, l / 2]}>
        <mesh position={[0, 1.45, 0.1]}>
          <boxGeometry args={[3.1, 2.7, 0.2]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.4, 0.22]}>
          <boxGeometry args={[2.5, 2.35, 0.08]} />
          <meshStandardMaterial color={TINTAS.sky} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.4, 0.28]}>
          <boxGeometry args={[0.12, 2.35, 0.06]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>

        <ToldoListrado position={[0, 3.2, 0.7]} largura={4.6} faixas={6} />

        {/* Placa PIZZA destacada no topo da fachada */}
        <group position={[0, 4.95, 0.34]}>
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[5.4, 1.62, 0.2]} />
            <meshBasicMaterial color={TINTAS.ink} />
          </mesh>
          <mesh>
            <boxGeometry args={[5.05, 1.32, 0.2]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.48} />
          </mesh>
          <Text
            position={[0, 0, 0.14]}
            fontSize={0.94}
            color={TINTAS.ink}
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.06}
            fontWeight={700}
          >
            PIZZA
          </Text>
        </group>
      </group>
    </group>
  );
}

function MotinhaEntrega({ x, z }) {
  return (
    <group position={[x, 0.2, z]}>
      {/* Chassi coral */}
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[1.55, 0.34, 0.46]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.45} />
      </mesh>
      {/* Frente + guidão */}
      <mesh position={[0.62, 0.72, 0]}>
        <boxGeometry args={[0.32, 0.56, 0.44]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.45} />
      </mesh>
      <mesh position={[0.62, 1.0, 0]}>
        <boxGeometry args={[0.12, 0.1, 0.88]} />
        <meshStandardMaterial color={TINTAS.ink} roughness={0.6} />
      </mesh>
      {/* Farol */}
      <mesh position={[0.8, 0.76, 0]}>
        <boxGeometry args={[0.08, 0.18, 0.22]} />
        <meshBasicMaterial color={TINTAS.sun} />
      </mesh>
      {/* Baú térmico amarelo de entrega atrás */}
      <mesh position={[-0.48, 0.92, 0]}>
        <boxGeometry args={[0.78, 0.72, 0.72]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
      </mesh>
      <mesh position={[-0.48, 1.28, 0]}>
        <boxGeometry args={[0.82, 0.12, 0.76]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
      </mesh>
      {/* Rodas */}
      {[-0.55, 0.62].map((rx) => (
        <mesh key={rx} position={[rx, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.18, 10]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function MesaComGuardaSol({ x, z, corGuardaSol, detalhes }) {
  const corCopa = corGuardaSol === 'grass' ? TINTAS.grass : TINTAS.coral;

  return (
    <group position={[x, 0.2, z]}>
      {/* Pé e tampo da mesa */}
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.68, 8]} />
        <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.68, 0.68, 0.1, 14]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
      </mesh>
      {/* Banquinhos laterais */}
      {detalhes &&
        [-0.85, 0.85].map((bx) => (
          <mesh key={bx} position={[bx, 0.24, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.44, 8]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.6} />
          </mesh>
        ))}
      {/* Haste e guarda-sol */}
      <mesh position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 1.5, 8]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.25, 0]}>
        <coneGeometry args={[1.18, 0.56, 8]} />
        <meshStandardMaterial color={corCopa} roughness={0.55} />
      </mesh>
    </group>
  );
}

function PatioPizzaria({ detalhes }) {
  const { moto, mesas, floreiras } = PIZZA_LAYOUT.patio;

  return (
    <group>
      <MotinhaEntrega x={moto.x} z={moto.z} />

      {mesas.map((m) => (
        <MesaComGuardaSol
          key={m.id}
          x={m.x}
          z={m.z}
          corGuardaSol={m.corGuardaSol}
          detalhes={detalhes}
        />
      ))}

      {floreiras.map((fl) => (
        <group key={fl.id} position={[fl.x, 0.2, fl.z]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.15, 0.4, 0.65]} />
            <meshStandardMaterial color={TINTAS.sunDeep} roughness={0.75} />
          </mesh>
          <mesh position={[-0.24, 0.48, 0]}>
            <icosahedronGeometry args={[0.28, 1]} />
            <meshStandardMaterial color={PALETA3D.copa} roughness={0.8} />
          </mesh>
          <mesh position={[0.24, 0.46, 0]}>
            <icosahedronGeometry args={[0.26, 1]} />
            <meshStandardMaterial color={PALETA3D.copaEscura} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * PIZZA detalhada com pizza gigante 3D no telhado, chaminé de forno a lenha,
 * toldos listrados, mesinhas com guarda-sóis e motinha de entrega — preservando
 * exatamente a pegada e o colisor [12, 6, 12].
 */
export function OpenPizza({ floorPos }) {
  const [x, z] = floorPos;
  const [w, h, l] = PIZZA_LAYOUT.size;
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const corParede = PALETA3D.predios.PIZZA;

  return (
    <group position={[x, 0, z]}>
      {/* Calçada padrão */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[w + CALCADA_EXTRA, 0.16, l + CALCADA_EXTRA]} />
        <meshStandardMaterial color={PALETA3D.calcada} roughness={0.9} />
      </mesh>

      {/* Sombra sólida */}
      <mesh position={[SOMBRA_SOLIDA.dx, 0.18, SOMBRA_SOLIDA.dz]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w + 0.5, l + 0.5]} />
        <meshBasicMaterial
          color={SOMBRA_SOLIDA.cor}
          transparent
          opacity={SOMBRA_SOLIDA.opacidade + 0.04}
          depthWrite={false}
        />
      </mesh>

      {/* Colisor único idêntico ao Building histórico */}
      <RigidBody type="fixed" colliders={false} position={[0, h / 2, 0]}>
        <CuboidCollider args={[w / 2, h / 2, l / 2]} />
      </RigidBody>

      {/* Corpo principal da pizzaria */}
      <group position={[0, h / 2, 0]}>
        <mesh scale={[(w + 2 * TRACO) / w, (h + 2 * TRACO) / h, (l + 2 * TRACO) / l]}>
          <boxGeometry args={[w, h, l]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={corParede} roughness={0.68} />
        </mesh>
        {/* Rodapé amarelo na base */}
        <mesh position={[0, -h / 2 + 0.36, l / 2 + 0.05]}>
          <boxGeometry args={[w * 0.96, 0.5, 0.12]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.65} />
        </mesh>
        <mesh position={[w / 2 + 0.05, -h / 2 + 0.36, 0]}>
          <boxGeometry args={[0.12, 0.5, l * 0.94]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.65} />
        </mesh>
      </group>

      <TelhadoPizzaria w={w} h={h} l={l} detalhes={visual.detalhes} />
      <FachadaPizzaria w={w} h={h} l={l} brilho={visual.brilhoJanela} />
      <PatioPizzaria detalhes={visual.detalhes} />
    </group>
  );
}
