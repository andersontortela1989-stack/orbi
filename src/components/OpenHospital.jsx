import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { HOSPITAL_LAYOUT } from '../city/hospital.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';

const TRACO = 0.2;

function CruzCoral({ position, rotation = [0, 0, 0], escala = 1 }) {
  return (
    <group position={position} rotation={rotation} scale={[escala, escala, escala]}>
      <mesh>
        <boxGeometry args={[0.38, 1.15, 0.14]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.48} />
      </mesh>
      <mesh>
        <boxGeometry args={[1.15, 0.38, 0.14]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.48} />
      </mesh>
    </group>
  );
}

function TelhadoEHeliponto({ w, h, l, detalhes }) {
  const { x, z, raio } = HOSPITAL_LAYOUT.heliponto;
  const topo = h + 0.32;

  return (
    <group>
      {/* Platibanda e laje do telhado */}
      <mesh position={[0, h + 0.18, 0]}>
        <boxGeometry args={[w + 0.55, 0.36, l + 0.55]} />
        <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.65} />
      </mesh>
      <mesh position={[0, h + 0.28, 0]}>
        <boxGeometry args={[w - 0.7, 0.2, l - 0.7]} />
        <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.75} />
      </mesh>

      {/* Casinha de acesso/elevador no fundo (-Z) */}
      <group position={[-3.6, topo, -4.2]}>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[3.4, 1.8, 2.8]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.86, 0]}>
          <boxGeometry args={[3.65, 0.18, 3.05]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.55} />
        </mesh>
      </group>

      {/* Heliponto circular com anel amarelo e letra H */}
      <group position={[x, topo + 0.1, z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[raio, 28]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[raio - 0.42, raio - 0.14, 28]} />
          <meshBasicMaterial color={TINTAS.sun} />
        </mesh>
        {/* Letra H do heliponto */}
        <mesh position={[-0.95, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.52, 2.75]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>
        <mesh position={[0.95, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.52, 2.75]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.1, 0.52]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>

        {/* Balizas nos 4 pontos cardeais */}
        {detalhes &&
          [
            [-raio + 0.1, -raio + 0.1],
            [raio - 0.1, -raio + 0.1],
            [-raio + 0.1, raio - 0.1],
            [raio - 0.1, raio - 0.1],
          ].map(([bx, bz], i) => (
            <mesh key={i} position={[bx * 0.72, 0.16, bz * 0.72]}>
              <cylinderGeometry args={[0.14, 0.18, 0.28, 8]} />
              <meshStandardMaterial color={TINTAS.sun} roughness={0.4} />
            </mesh>
          ))}
      </group>
    </group>
  );
}

function FachadaHospital({ w, h, l, brilho }) {
  return (
    <group>
      {/* Faixas horizontais separando os andares */}
      {[3.35, 6.1].map((fy) => (
        <group key={fy}>
          <mesh position={[0, fy, l / 2 + 0.04]}>
            <boxGeometry args={[w + 0.12, 0.24, 0.12]} />
            <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.65} />
          </mesh>
          <mesh position={[w / 2 + 0.04, fy, 0]}>
            <boxGeometry args={[0.12, 0.24, l + 0.12]} />
            <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Janelas frontais (+Z) */}
      {HOSPITAL_LAYOUT.janelasFrente.map((j) => (
        <group key={j.id} position={[j.x, j.y, l / 2 + 0.06]}>
          <mesh>
            <boxGeometry args={[j.w + 0.22, j.h + 0.22, 0.1]} />
            <meshBasicMaterial color={TINTAS.inkSoft} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[j.w, j.h, 0.08]} />
            <meshStandardMaterial
              color={TINTAS.blueSoft}
              emissive={TINTAS.sky}
              emissiveIntensity={brilho}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}

      {/* Janelas laterais (+X e -X) */}
      {[1, -1].map((lado) =>
        HOSPITAL_LAYOUT.janelasLaterais.map((j) => (
          <group key={lado + '_' + j.id} position={[lado * (w / 2 + 0.06), j.y, j.z]}>
            <mesh>
              <boxGeometry args={[0.1, j.h + 0.22, j.l + 0.22]} />
              <meshBasicMaterial color={TINTAS.inkSoft} />
            </mesh>
            <mesh position={[lado * 0.06, 0, 0]}>
              <boxGeometry args={[0.08, j.h, j.l]} />
              <meshStandardMaterial
                color={TINTAS.blueSoft}
                emissive={TINTAS.sky}
                emissiveIntensity={brilho}
                roughness={0.25}
              />
            </mesh>
          </group>
        ))
      )}

      {/* Cruz coral destacada na lateral leste (+X, visível na câmera 2,5D) */}
      <CruzCoral position={[w / 2 + 0.12, 6.2, 0]} rotation={[0, Math.PI / 2, 0]} escala={1.45} />

      {/* Entrada principal (+Z): porta envidraçada, marquise, cruz e letreiro */}
      <group position={[0, 0, l / 2]}>
        <mesh position={[0, 1.45, 0.1]}>
          <boxGeometry args={[3.4, 2.7, 0.2]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.4, 0.22]}>
          <boxGeometry args={[2.8, 2.35, 0.08]} />
          <meshStandardMaterial color={TINTAS.sky} roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.4, 0.28]}>
          <boxGeometry args={[0.12, 2.35, 0.06]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>

        {/* Marquise de pronto-atendimento */}
        <mesh position={[0, 3.05, 0.9]}>
          <boxGeometry args={[4.4, 0.32, 1.75]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
        </mesh>
        <mesh position={[0, 3.24, 0.9]}>
          <boxGeometry args={[4.1, 0.1, 1.5]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.55} />
        </mesh>
        {[-1.85, 1.85].map((cx) => (
          <mesh key={'col_' + cx} position={[cx, 1.55, 1.55]}>
            <cylinderGeometry args={[0.13, 0.15, 2.9, 10]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
          </mesh>
        ))}

        {/* Cruz coral central no 3º andar */}
        <CruzCoral position={[0, 7.45, 0.14]} escala={1.2} />

        {/* Letreiro HOSPITAL no topo da fachada */}
        <group position={[0, 9.45, 0.34]}>
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[7.2, 1.62, 0.2]} />
            <meshBasicMaterial color={TINTAS.ink} />
          </mesh>
          <mesh>
            <boxGeometry args={[6.85, 1.32, 0.2]} />
            <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
          </mesh>
          <Text
            position={[0, 0, 0.14]}
            fontSize={0.86}
            color={TINTAS.white}
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.05}
            fontWeight={700}
          >
            HOSPITAL
          </Text>
        </group>
      </group>
    </group>
  );
}

function Ambulancia({ x, z, w, l }) {
  return (
    <group position={[x, 0.22, z]}>
      {/* Carroceria branca */}
      <mesh position={[-0.25, 0.68, 0]}>
        <boxGeometry args={[w - 0.65, 1.08, l]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.48} />
      </mesh>
      {/* Cabine frontal */}
      <mesh position={[w / 2 - 0.45, 0.56, 0]}>
        <boxGeometry args={[0.9, 0.84, l - 0.08]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.48} />
      </mesh>
      {/* Para-brisa */}
      <mesh position={[w / 2 - 0.02, 0.72, 0]}>
        <boxGeometry args={[0.1, 0.42, l - 0.28]} />
        <meshStandardMaterial color={TINTAS.sky} roughness={0.25} />
      </mesh>
      {/* Faixa coral lateral */}
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[w + 0.04, 0.18, l + 0.04]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
      </mesh>
      {/* Cruz coral no teto (leitura imediata de cima) */}
      <CruzCoral position={[-0.35, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]} escala={0.62} />
      {/* Giroflex azul e coral */}
      <mesh position={[0.95, 1.06, -0.26]}>
        <boxGeometry args={[0.24, 0.16, 0.34]} />
        <meshStandardMaterial color={TINTAS.blue} roughness={0.35} />
      </mesh>
      <mesh position={[0.95, 1.06, 0.26]}>
        <boxGeometry args={[0.24, 0.16, 0.34]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.35} />
      </mesh>
      {/* Rodas */}
      {[-1.05, 1.05].map((rx) =>
        [-l / 2 - 0.02, l / 2 + 0.02].map((rz) => (
          <mesh key={rx + '_' + rz} position={[rx, 0.22, rz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.14, 10]} />
            <meshStandardMaterial color={TINTAS.ink} roughness={0.8} />
          </mesh>
        ))
      )}
    </group>
  );
}

function PatioHospital({ detalhes }) {
  const { ambulancia, banco, totem, floreiras } = HOSPITAL_LAYOUT.patio;

  return (
    <group>
      <Ambulancia {...ambulancia} />

      {/* Floreiras nos lados da entrada */}
      {floreiras.map((fl) => (
        <group key={fl.id} position={[fl.x, 0.22, fl.z]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.3, 0.4, 0.7]} />
            <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.75} />
          </mesh>
          <mesh position={[-0.28, 0.5, 0]}>
            <icosahedronGeometry args={[0.3, 1]} />
            <meshStandardMaterial color={PALETA3D.copa} roughness={0.8} />
          </mesh>
          <mesh position={[0.28, 0.48, 0]}>
            <icosahedronGeometry args={[0.28, 1]} />
            <meshStandardMaterial color={PALETA3D.copaEscura} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Banquinho de espera */}
      {detalhes && (
        <group position={[banco.x, 0.22, banco.z]}>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[1.7, 0.14, 0.52]} />
            <meshStandardMaterial color={TINTAS.blue} roughness={0.65} />
          </mesh>
          <mesh position={[-0.65, 0.16, 0]}>
            <boxGeometry args={[0.14, 0.32, 0.44]} />
            <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
          </mesh>
          <mesh position={[0.65, 0.16, 0]}>
            <boxGeometry args={[0.14, 0.32, 0.44]} />
            <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Totem de emergência com cruz */}
      <group position={[totem.x, 0.22, totem.z]}>
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[0.82, 2.7, 0.36]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[0.92, 0.56, 0.42]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.55} />
        </mesh>
        <CruzCoral position={[0, 1.95, 0.2]} escala={0.52} />
      </group>
    </group>
  );
}

/**
 * HOSPITAL detalhado com heliponto ("H"), ambulância estacionada, marquise de
 * emergência, 3 andares de janelas e cruzes coral — preservando exatamente a
 * pegada e o colisor [14, 10, 14].
 */
export function OpenHospital({ floorPos }) {
  const [x, z] = floorPos;
  const [w, h, l] = HOSPITAL_LAYOUT.size;
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const corParede = PALETA3D.predios.HOSPITAL;

  return (
    <group position={[x, 0, z]}>
      {/* Calçada padrão */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[w + CALCADA_EXTRA, 0.16, l + CALCADA_EXTRA]} />
        <meshStandardMaterial color={PALETA3D.calcada} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.175, 0]}>
        <boxGeometry args={[w + 3.2, 0.08, l + 3.2]} />
        <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.88} />
      </mesh>

      {/* Sombra sólida */}
      <mesh position={[SOMBRA_SOLIDA.dx, 0.222, SOMBRA_SOLIDA.dz]} rotation={[-Math.PI / 2, 0, 0]}>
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

      {/* Corpo principal */}
      <group position={[0, h / 2, 0]}>
        <mesh scale={[(w + 2 * TRACO) / w, (h + 2 * TRACO) / h, (l + 2 * TRACO) / l]}>
          <boxGeometry args={[w, h, l]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={corParede} roughness={0.62} />
        </mesh>
        {/* Rodapé coral nas fachadas visíveis */}
        <mesh position={[0, -h / 2 + 0.36, l / 2 + 0.05]}>
          <boxGeometry args={[w * 0.96, 0.54, 0.12]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.6} />
        </mesh>
        <mesh position={[w / 2 + 0.05, -h / 2 + 0.36, 0]}>
          <boxGeometry args={[0.12, 0.54, l * 0.94]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.6} />
        </mesh>
      </group>

      <TelhadoEHeliponto w={w} h={h} l={l} detalhes={visual.detalhes} />
      <FachadaHospital w={w} h={h} l={l} brilho={visual.brilhoJanela} />
      <PatioHospital detalhes={visual.detalhes} />
    </group>
  );
}
