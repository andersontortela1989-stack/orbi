import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { CORES_AMARELINHA, ESCOLA_LAYOUT } from '../city/escola.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';

const TRACO = 0.2;

function TelhadoERelogio({ w, h, l }) {
  return (
    <group>
      <mesh position={[0, h + 0.22, 0]}>
        <boxGeometry args={[w + 0.7, 0.4, l + 0.7]} />
        <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.65} />
      </mesh>
      <mesh position={[0, h + 0.7, 0]}>
        <boxGeometry args={[w - 1.0, 0.65, l - 1.2]} />
        <meshStandardMaterial color={TINTAS.violet} roughness={0.68} />
      </mesh>
      <mesh position={[0, h + 1.18, 0]}>
        <boxGeometry args={[w - 3.6, 0.42, l - 3.6]} />
        <meshStandardMaterial color={TINTAS.violetSoft} roughness={0.72} />
      </mesh>

      <group position={[0, h + 1.35, 1.4]}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[3.1, 2.1, 2.7]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.45, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[2.55, 1.25, 4]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.55} />
        </mesh>
        <mesh position={[0, 3.22, 0]}>
          <cylinderGeometry args={[0.16, 0.34, 0.42, 10]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.15, 1.38]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.78, 0.78, 0.08, 18]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.15, 1.43]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.66, 0.66, 0.06, 18]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.34, 1.48]}>
          <boxGeometry args={[0.09, 0.42, 0.04]} />
          <meshBasicMaterial color={TINTAS.ink} />
        </mesh>
        <mesh position={[-0.18, 1.15, 1.48]}>
          <boxGeometry args={[0.36, 0.09, 0.04]} />
          <meshBasicMaterial color={TINTAS.coral} />
        </mesh>
      </group>
    </group>
  );
}

function FachadaEscolar({ w, h, l, brilho }) {
  return (
    <group>
      {[-7.5, -3.9, 3.9, 7.5].map((px) => (
        <mesh key={'pil_' + px} position={[px, h / 2, l / 2 + 0.06]}>
          <boxGeometry args={[0.36, h - 0.3, 0.18]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.7} />
        </mesh>
      ))}

      {ESCOLA_LAYOUT.janelasFrente.map((j) => (
        <group key={j.id} position={[j.x, j.y, l / 2 + 0.06]}>
          <mesh>
            <boxGeometry args={[j.w + 0.24, j.h + 0.24, 0.12]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <boxGeometry args={[j.w, j.h, 0.08]} />
            <meshStandardMaterial
              color={TINTAS.blueSoft}
              emissive={TINTAS.sky}
              emissiveIntensity={brilho}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0, 0.12]}>
            <boxGeometry args={[0.08, j.h, 0.04]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
        </group>
      ))}

      {[1, -1].map((lado) =>
        ESCOLA_LAYOUT.janelasLaterais.map((j) => (
          <group key={lado + '_' + j.id} position={[lado * (w / 2 + 0.06), j.y, j.z]}>
            <mesh>
              <boxGeometry args={[0.12, j.h + 0.24, j.l + 0.24]} />
              <meshBasicMaterial color={TINTAS.white} />
            </mesh>
            <mesh position={[lado * 0.07, 0, 0]}>
              <boxGeometry args={[0.08, j.h, j.l]} />
              <meshStandardMaterial
                color={TINTAS.blueSoft}
                emissive={TINTAS.sky}
                emissiveIntensity={brilho}
                roughness={0.28}
              />
            </mesh>
          </group>
        ))
      )}

      <group position={[0, 0, l / 2]}>
        <mesh position={[0, 1.45, 0.1]}>
          <boxGeometry args={[3.5, 2.7, 0.2]} />
          <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.4, 0.22]}>
          <boxGeometry args={[2.9, 2.35, 0.08]} />
          <meshStandardMaterial color={TINTAS.blue} roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.4, 0.28]}>
          <boxGeometry args={[0.12, 2.35, 0.06]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>

        <mesh position={[0, 3.05, 0.85]}>
          <boxGeometry args={[4.4, 0.28, 1.65]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.55} />
        </mesh>
        {[-1.85, 1.85].map((cx) => (
          <mesh key={'col_' + cx} position={[cx, 1.55, 1.45]}>
            <cylinderGeometry args={[0.13, 0.15, 2.9, 10]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
          </mesh>
        ))}

        {/* Placa ESCOLA elevada para dar respiro sobre as janelas centrais */}
        <group position={[0, 6.72, 0.34]}>
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[6.4, 1.62, 0.2]} />
            <meshBasicMaterial color={TINTAS.ink} />
          </mesh>
          <mesh>
            <boxGeometry args={[6.05, 1.32, 0.2]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
          </mesh>
          <Text
            position={[0, 0, 0.14]}
            fontSize={0.92}
            color={TINTAS.ink}
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.05}
            fontWeight={700}
          >
            ESCOLA
          </Text>
        </group>
      </group>
    </group>
  );
}

function OnibusEscolar({ x, z, w, l }) {
  return (
    <group position={[x, 0.22, z]}>
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[w, 1.05, l]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.5} />
      </mesh>
      <mesh position={[-0.1, 1.24, 0]}>
        <boxGeometry args={[w - 0.45, 0.14, l - 0.12]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[w + 0.04, 0.16, l + 0.04]} />
        <meshStandardMaterial color={TINTAS.ink} roughness={0.6} />
      </mesh>
      <mesh position={[-0.15, 0.88, 0]}>
        <boxGeometry args={[w - 0.9, 0.42, l + 0.06]} />
        <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.28} />
      </mesh>
      <mesh position={[w / 2 - 0.04, 0.84, 0]}>
        <boxGeometry args={[0.12, 0.44, l - 0.28]} />
        <meshStandardMaterial color={TINTAS.sky} roughness={0.28} />
      </mesh>
      {[-1.15, 1.05].map((rx) =>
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

function PatioFrontal({ detalhes }) {
  const { onibus, mastro, amarelinha, banco, floreiras } = ESCOLA_LAYOUT.patio;

  return (
    <group>
      <OnibusEscolar {...onibus} />

      <group position={[mastro.x, 0.22, mastro.z]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.32, 0.42, 0.36, 8]} />
          <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.55, 0]}>
          <cylinderGeometry args={[0.06, 0.07, 4.6, 8]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
        </mesh>
        <mesh position={[0.68, 4.35, 0]}>
          <boxGeometry args={[1.3, 0.72, 0.06]} />
          <meshStandardMaterial color={TINTAS.grass} roughness={0.55} />
        </mesh>
        <mesh position={[0.68, 4.35, 0.04]}>
          <boxGeometry args={[0.52, 0.34, 0.04]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.5} />
        </mesh>
      </group>

      <group position={[amarelinha.x, 0.225, amarelinha.z]}>
        {CORES_AMARELINHA.map((cor, i) => (
          <mesh key={i} position={[-1.4 + i * 0.7, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.58, 0.58]} />
            <meshBasicMaterial color={cor} />
          </mesh>
        ))}
      </group>

      {floreiras.map((fl) => (
        <group key={fl.id} position={[fl.x, 0.22, fl.z]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.4, 0.4, 0.72]} />
            <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.75} />
          </mesh>
          <mesh position={[-0.32, 0.52, 0]}>
            <icosahedronGeometry args={[0.32, 1]} />
            <meshStandardMaterial color={PALETA3D.copa} roughness={0.8} />
          </mesh>
          <mesh position={[0.32, 0.5, 0]}>
            <icosahedronGeometry args={[0.3, 1]} />
            <meshStandardMaterial color={PALETA3D.copaEscura} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {detalhes && (
        <group position={[banco.x, 0.22, banco.z]}>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[1.8, 0.14, 0.52]} />
            <meshStandardMaterial color={TINTAS.coral} roughness={0.65} />
          </mesh>
          <mesh position={[-0.7, 0.16, 0]}>
            <boxGeometry args={[0.14, 0.32, 0.44]} />
            <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
          </mesh>
          <mesh position={[0.7, 0.16, 0]}>
            <boxGeometry args={[0.14, 0.32, 0.44]} />
            <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function TraveFutsal({ x, lado, detalhes }) {
  const recuo = lado * 0.45;
  return (
    <group position={[x, 0.22, 0.4]}>
      {/* Postes verticais */}
      {[-1.25, 1.25].map((tz) => (
        <mesh key={tz} position={[0, 0.85, tz]}>
          <cylinderGeometry args={[0.07, 0.07, 1.7, 8]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.45} />
        </mesh>
      ))}
      {/* Travessão */}
      <mesh position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 2.58, 8]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.45} />
      </mesh>
      {/* Fundo/rede translúcida */}
      {detalhes && (
        <>
          <mesh position={[recuo, 0.82, 0]}>
            <boxGeometry args={[0.06, 1.55, 2.45]} />
            <meshBasicMaterial color={TINTAS.white} transparent opacity={0.32} />
          </mesh>
          <mesh position={[recuo / 2, 1.62, 0]}>
            <boxGeometry args={[Math.abs(recuo) * 2, 0.05, 2.45]} />
            <meshBasicMaterial color={TINTAS.white} transparent opacity={0.28} />
          </mesh>
        </>
      )}
    </group>
  );
}

function PatioEducacaoFisica({ detalhes }) {
  const { x, z, w, l, pisoW, pisoL, traveX, arquibancadaZ } = ESCOLA_LAYOUT.quadra;
  const quadraZ = 0.4;

  return (
    <group position={[x, 0, z]}>
      {/* Passarela de ligação até a calçada oeste da Escola */}
      <mesh position={[w / 2 + 1.0, 0.09, 0.4]}>
        <boxGeometry args={[2.6, 0.14, 4.4]} />
        <meshStandardMaterial color={PALETA3D.calcada} roughness={0.9} />
      </mesh>

      {/* Moldura externa e piso do pátio esportivo */}
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[w + 0.5, 0.14, l + 0.5]} />
        <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[w, 0.08, l]} />
        <meshStandardMaterial color={PALETA3D.calcada} roughness={0.88} />
      </mesh>

      {/* Piso poliesportivo azul */}
      <mesh position={[0, 0.2, quadraZ]}>
        <boxGeometry args={[pisoW, 0.04, pisoL]} />
        <meshStandardMaterial color={TINTAS.blue} roughness={0.72} />
      </mesh>

      {/* Áreas de gol em coral */}
      {[-pisoW / 2 + 1.45, pisoW / 2 - 1.45].map((ax, i) => (
        <mesh key={i} position={[ax, 0.225, quadraZ]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.5, 4.4]} />
          <meshBasicMaterial color={TINTAS.coral} />
        </mesh>
      ))}

      {/* Linhas brancas da quadra */}
      <mesh position={[0, 0.23, quadraZ - pisoL / 2 + 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[pisoW - 0.36, 0.12]} />
        <meshBasicMaterial color={TINTAS.white} />
      </mesh>
      <mesh position={[0, 0.23, quadraZ + pisoL / 2 - 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[pisoW - 0.36, 0.12]} />
        <meshBasicMaterial color={TINTAS.white} />
      </mesh>
      {[-pisoW / 2 + 0.18, 0, pisoW / 2 - 0.18].map((lx, i) => (
        <mesh key={i} position={[lx, 0.23, quadraZ]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.12, pisoL - 0.36]} />
          <meshBasicMaterial color={TINTAS.white} />
        </mesh>
      ))}
      <mesh position={[0, 0.232, quadraZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.25, 1.38, 24]} />
        <meshBasicMaterial color={TINTAS.white} />
      </mesh>

      {/* 2 traves de futsal */}
      <TraveFutsal x={-traveX} lado={-1} detalhes={detalhes} />
      <TraveFutsal x={traveX} lado={1} detalhes={detalhes} />

      {/* Rede de vôlei cruzando o centro */}
      <group position={[0, 0.22, quadraZ]}>
        {[-pisoL / 2 + 0.25, pisoL / 2 - 0.25].map((vz, i) => (
          <mesh key={i} position={[0, 1.25, vz]}>
            <cylinderGeometry args={[0.075, 0.075, 2.5, 8]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.5} />
          </mesh>
        ))}
        {/* Faixa branca superior da rede */}
        <mesh position={[0, 2.38, 0]}>
          <boxGeometry args={[0.08, 0.14, pisoL - 0.5]} />
          <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
        </mesh>
        {detalhes && (
          <mesh position={[0, 1.82, 0]}>
            <boxGeometry args={[0.04, 1.0, pisoL - 0.6]} />
            <meshBasicMaterial color={TINTAS.white} transparent opacity={0.34} />
          </mesh>
        )}
      </group>

      {/* Bolinhas na quadra (futebol e vôlei) */}
      <mesh position={[-3.2, 0.42, quadraZ + 1.1]}>
        <sphereGeometry args={[0.24, 10, 10]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.45} />
      </mesh>
      <mesh position={[2.6, 0.42, quadraZ - 1.2]}>
        <sphereGeometry args={[0.24, 10, 10]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
      </mesh>

      {/* Arquibancadinha de 2 degraus na borda norte (-Z) */}
      <group position={[0, 0.19, arquibancadaZ]}>
        <mesh position={[0, 0.24, 0.3]}>
          <boxGeometry args={[10.4, 0.48, 0.7]} />
          <meshStandardMaterial color={TINTAS.sun} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.52, -0.3]}>
          <boxGeometry args={[10.4, 1.04, 0.7]} />
          <meshStandardMaterial color={TINTAS.coral} roughness={0.6} />
        </mesh>
      </group>

      {/* Cercadinho/alambrado estilizado na borda oeste (-X) */}
      <group position={[-w / 2 + 0.16, 0.19, quadraZ]}>
        {[-4.2, -1.4, 1.4, 4.2].map((pz, i) => (
          <mesh key={i} position={[0, 1.05, pz]}>
            <cylinderGeometry args={[0.06, 0.06, 2.1, 6]} />
            <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 2.05, 0]}>
          <boxGeometry args={[0.09, 0.09, 8.6]} />
          <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.6} />
        </mesh>
        {detalhes && (
          <mesh position={[0, 1.08, 0]}>
            <boxGeometry args={[0.04, 1.85, 8.4]} />
            <meshBasicMaterial color={TINTAS.white} transparent opacity={0.18} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/**
 * ESCOLA detalhada com torre do relógio, sineta, janelas escolares, marquise,
 * ônibus escolar amarelo, mastro com bandeira, amarelinha e Pátio de Educação
 * Física (quadra de futsal e vôlei) a oeste — preservando exatamente o colisor
 * [16, 7, 12] e o espaço livre da Horta na lateral leste.
 */
export function OpenEscola({ floorPos }) {
  const [x, z] = floorPos;
  const [w, h, l] = ESCOLA_LAYOUT.size;
  const preferencias = useGame((s) => s.preferencias);
  const visual = perfilVisual(preferencias);
  const corParede = PALETA3D.predios.ESCOLA;

  return (
    <group position={[x, 0, z]}>
      {/* Calçada padrão com topo da camada violeta em y = 0.215 (BASE_HORTA) */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[w + CALCADA_EXTRA, 0.16, l + CALCADA_EXTRA]} />
        <meshStandardMaterial color={PALETA3D.calcada} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.175, 0]}>
        <boxGeometry args={[w + 3.2, 0.08, l + 3.2]} />
        <meshStandardMaterial color={TINTAS.violetSoft} roughness={0.88} />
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

      {/* Corpo principal da escola */}
      <group position={[0, h / 2, 0]}>
        <mesh scale={[(w + 2 * TRACO) / w, (h + 2 * TRACO) / h, (l + 2 * TRACO) / l]}>
          <boxGeometry args={[w, h, l]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={corParede} roughness={0.68} />
        </mesh>
        <mesh position={[0, -h / 2 + 0.36, l / 2 + 0.05]}>
          <boxGeometry args={[w * 0.96, 0.54, 0.12]} />
          <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.7} />
        </mesh>
        <mesh position={[w / 2 + 0.05, -h / 2 + 0.36, 0]}>
          <boxGeometry args={[0.12, 0.54, l * 0.94]} />
          <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.7} />
        </mesh>
      </group>

      <TelhadoERelogio w={w} h={h} l={l} />
      <FachadaEscolar w={w} h={h} l={l} brilho={visual.brilhoJanela} />
      <PatioFrontal detalhes={visual.detalhes} />
      <PatioEducacaoFisica detalhes={visual.detalhes} />
    </group>
  );
}
