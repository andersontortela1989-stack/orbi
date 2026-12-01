import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { CALCADA_EXTRA } from '../city/geometria.js';
import { AEROPORTO_LAYOUT } from '../city/fase2-open.js';
import { useGame } from '../store/useGame.js';
import { perfilVisual } from '../visual/world-style.js';
import { useCeuId } from '../ceu.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { obterTexturaLuzRadial } from '../visual/luz-radial.js';
import { FASE2_LUZES, RECOMPENSAS_FASE2_MUNDO } from '../city/detalhes-lugares.js';

const TRACO = 0.2;

function AviaoPatio({ x, z }) {
  return (
    <group position={[x, 0.02, z]} rotation={[0, -0.35, 0]}>
      <mesh position={[0.35, 0.02, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.4, 20]} />
        <meshBasicMaterial color={SOMBRA_SOLIDA.cor} transparent opacity={SOMBRA_SOLIDA.opacidade} depthWrite={false} />
      </mesh>
      {/* Fuselagem + contorno */}
      <mesh position={[0, 1.28, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.84, 0.74, 6.4, 14]} />
        <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 1.28, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.74, 0.64, 6.2, 14]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.45} />
      </mesh>
      {/* Faixa lateral azul */}
      <mesh position={[0, 1.32, 0]}>
        <boxGeometry args={[5.2, 0.22, 1.42]} />
        <meshStandardMaterial color={TINTAS.blue} roughness={0.45} />
      </mesh>
      {/* Nariz e para-brisa da cabine */}
      <mesh position={[3.1, 1.28, 0]}>
        <sphereGeometry args={[0.74, 12, 10]} />
        <meshStandardMaterial color={TINTAS.blue} roughness={0.45} />
      </mesh>
      <mesh position={[2.65, 1.62, 0]}>
        <boxGeometry args={[0.65, 0.36, 0.92]} />
        <meshStandardMaterial color={TINTAS.ink} roughness={0.35} />
      </mesh>
      {/* Asas + 2 motores */}
      <mesh position={[0.2, 1.15, 0]}>
        <boxGeometry args={[1.95, 0.2, 6.6]} />
        <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.5} />
      </mesh>
      {[-1.75, 1.75].map((mz) => (
        <mesh key={mz} position={[0.65, 0.92, mz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.28, 1.15, 10]} />
          <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.6} />
        </mesh>
      ))}
      {/* Cauda vertical e estabilizador */}
      <mesh position={[-2.6, 2.35, 0]}>
        <boxGeometry args={[1.2, 1.75, 0.24]} />
        <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
      </mesh>
      <mesh position={[-2.6, 1.48, 0]}>
        <boxGeometry args={[0.95, 0.16, 2.6]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
      </mesh>
    </group>
  );
}


function CarrinhoMalaEntregue({ luzNoite, texLuz }) {
  const [mx, mz] = RECOMPENSAS_FASE2_MUNDO.AEROPORTO.pos;
  return (
    <group position={[mx, 0.02, mz]} rotation={[0, -0.35, 0]}>
      <mesh position={[SOMBRA_SOLIDA.dx * 0.6, 0.02, SOMBRA_SOLIDA.dz * 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.65, 16]} />
        <meshBasicMaterial color={SOMBRA_SOLIDA.cor} transparent opacity={SOMBRA_SOLIDA.opacidade} depthWrite={false} />
      </mesh>
      {/* Base do carrinho de bagagem + rodinhas */}
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[2.2, 0.16, 1.35]} />
        <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.6} />
      </mesh>
      {[-0.8, 0.8].flatMap((rx) => [-0.48, 0.48].map((rz) => (
        <mesh key={rx + ':' + rz} position={[rx, 0.16, rz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.12, 10]} />
          <meshBasicMaterial color={PALETA3D.contorno} />
        </mesh>
      )))}
      {/* Alça metálica do carrinho */}
      <mesh position={[-1.02, 0.95, 0]}>
        <boxGeometry args={[0.1, 1.2, 1.1]} />
        <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
      </mesh>
      {/* Mala azul da viagem + contorno + etiqueta dourada */}
      <group position={[0.12, 1.02, 0]}>
        <mesh>
          <boxGeometry args={[1.56, 1.18, 0.92]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.4, 1.02, 0.78]} />
          <meshStandardMaterial color={TINTAS.blue} roughness={0.45} />
        </mesh>
        {/* Faixas e alça da mala */}
        {[-0.36, 0.36].map((fx) => (
          <mesh key={fx} position={[fx, 0, 0]}>
            <boxGeometry args={[0.14, 1.05, 0.82]} />
            <meshStandardMaterial color={TINTAS.sun} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[0.52, 0.22, 0.16]} />
          <meshStandardMaterial color={TINTAS.ink} roughness={0.5} />
        </mesh>
        {/* Etiqueta bilhete dourado */}
        <mesh position={[0.58, 0.22, 0.42]} rotation={[0, 0, -0.2]}>
          <boxGeometry args={[0.32, 0.42, 0.06]} />
          <meshStandardMaterial
            color={TINTAS.sun}
            emissive={TINTAS.glow}
            emissiveIntensity={luzNoite.ativa ? 0.65 : 0.15}
          />
        </mesh>
      </group>
      {/* Ponto de luz radial suave à noite */}
      {luzNoite.ativa && texLuz && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.6, 20]} />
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

export function OpenAeroporto({ floorPos }) {
  const preferencias = useGame((s) => s.preferencias);
  const malaEntregue = useGame((s) => !!s.worldFlags?.[RECOMPENSAS_FASE2_MUNDO.AEROPORTO.flag]);
  const ceuId = useCeuId();
  const texLuz = useMemo(() => obterTexturaLuzRadial('quente'), []);
  const visual = perfilVisual(preferencias);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo: visual.tranquilo });
  const [x, z] = floorPos;
  const [w, h, l] = AEROPORTO_LAYOUT.size;
  const { torre, pista, aviao, biruta } = AEROPORTO_LAYOUT;

  const faixasPista = [-15, -9, -3, 3, 9, 15];
  const cabeceiras = [-1.5, -0.5, 0.5, 1.5];
  const faixasPedestre = [-2.2, -1.1, 0, 1.1, 2.2];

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

        {/* Faixa de pedestres em frente ao terminal (+Z) */}
        {faixasPedestre.map((fx) => (
          <mesh key={fx} position={[fx, 0.04, l / 2 + 2.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.55, 2.2]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
        ))}

        {/* Corpo do terminal + contorno */}
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + TRACO * 2, h + TRACO * 2, l + TRACO * 2]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w, h, l]} />
          <meshStandardMaterial color={PALETA3D.predios.AEROPORTO} roughness={0.58} />
        </mesh>

        {/* Cobertura + claraboia gradeada (mesmo acabamento do Shopping) */}
        <mesh position={[0, h + 0.26, 0]}>
          <boxGeometry args={[w + 0.8 + TRACO, 0.52 + TRACO, l + 0.8 + TRACO]} />
          <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, h + 0.26, 0]}>
          <boxGeometry args={[w + 0.8, 0.52, l + 0.8]} />
          <meshStandardMaterial color={TINTAS.blueDeep} roughness={0.6} />
        </mesh>
        <mesh position={[0, h + 0.65, 0]}>
          <boxGeometry args={[w - 4.2, 0.36, l - 4.2]} />
          <meshStandardMaterial color="#E6F4FA" roughness={0.35} />
        </mesh>
        {[-6, -2, 2, 6].map((nx) => (
          <mesh key={nx} position={[nx, h + 0.85, 0]}>
            <boxGeometry args={[0.24, 0.08, l - 4.1]} />
            <meshStandardMaterial color={TINTAS.ink} roughness={0.6} />
          </mesh>
        ))}
        {[-2.2, 2.2].map((nz) => (
          <mesh key={nz} position={[0, h + 0.85, nz]}>
            <boxGeometry args={[w - 4.1, 0.08, 0.24]} />
            <meshStandardMaterial color={TINTAS.ink} roughness={0.6} />
          </mesh>
        ))}

        {/* Fachada envidraçada e marquise (+Z) */}
        <mesh position={[0, 3.6, l / 2 + 0.06]}>
          <boxGeometry args={[w - 2.4, 3.2, 0.1]} />
          <meshStandardMaterial color="#E6F4FA" emissive="#FFF1C2" emissiveIntensity={luzNoite.ativa ? 0.65 : 0.06} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.6, l / 2 + 0.9]}>
          <boxGeometry args={[8.4, 0.28, 1.7]} />
          <meshStandardMaterial color={TINTAS.blueDeep} roughness={0.55} />
        </mesh>

        {/* Placa AEROPORTO */}
        <group position={[0, h - 0.95, l / 2 + 0.18]}>
          <mesh>
            <boxGeometry args={[10.2, 1.65, 0.18]} />
            <meshStandardMaterial color={PALETA3D.placa} roughness={0.5} />
          </mesh>
          <Text position={[0, 0, 0.12]} fontSize={1.08} color={PALETA3D.letreiro} anchorX="center" anchorY="middle" fontWeight={700}>
            AEROPORTO
          </Text>
        </group>

        {/* Torre de controle com contorno */}
        <group position={[torre.x, 0, torre.z]}>
          <mesh position={[0, (torre.h - 3) / 2, 0]}>
            <cylinderGeometry args={[1.48, 1.88, torre.h - 3 + 0.16, 12]} />
            <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
          </mesh>
          <mesh position={[0, (torre.h - 3) / 2, 0]}>
            <cylinderGeometry args={[1.35, 1.75, torre.h - 3, 12]} />
            <meshStandardMaterial color={TINTAS.white} roughness={0.6} />
          </mesh>
          <mesh position={[0, torre.h - 1.6, 0]}>
            <cylinderGeometry args={[2.1, 1.75, 2.2, 12]} />
            <meshStandardMaterial color="#E6F4FA" emissive="#FFF1C2" emissiveIntensity={luzNoite.ativa ? 0.75 : 0.08} roughness={0.35} />
          </mesh>
          <mesh position={[0, torre.h - 0.35, 0]}>
            <cylinderGeometry args={[2.35, 2.35, 0.38, 12]} />
            <meshStandardMaterial color={TINTAS.blueDeep} roughness={0.6} />
          </mesh>
          <mesh position={[0, torre.h + 0.45, 0]}>
            <boxGeometry args={[1.9, 0.45, 0.38]} />
            <meshStandardMaterial color={TINTAS.sun} emissive={TINTAS.glow} emissiveIntensity={luzNoite.ativa ? 1.0 : 0.12} roughness={0.35} />
          </mesh>
        </group>

        {/* Pista de pouso com bordas e cabeceiras zebradas */}
        <group position={[pista.x, 0.03, pista.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[pista.w, pista.l]} />
            <meshStandardMaterial color={TINTAS.roadDeep} roughness={0.9} />
          </mesh>
          {[-pista.l / 2 + 0.25, pista.l / 2 - 0.25].map((bz) => (
            <mesh key={bz} position={[0, 0.02, bz]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[pista.w - 1.0, 0.18]} />
              <meshBasicMaterial color={TINTAS.white} />
            </mesh>
          ))}
          {faixasPista.map((fx) => (
            <mesh key={fx} position={[fx, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[3.0, 0.42]} />
              <meshBasicMaterial color={TINTAS.white} />
            </mesh>
          ))}
          {[-22, 22].map((cx) =>
            cabeceiras.map((cz) => (
              <mesh key={`${cx}-${cz}`} position={[cx, 0.02, cz]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[2.6, 0.45]} />
                <meshBasicMaterial color={TINTAS.white} />
              </mesh>
            ))
          )}
        </group>

        {/* Balizadores noturnos ao longo da pista */}
        {FASE2_LUZES.AEROPORTO.balizadoresPista.map((bx) =>
          [-pista.l / 2 - 0.35, pista.l / 2 + 0.35].map((bz, j) => (
            <mesh key={'bal-' + bx + '-' + j} position={[pista.x + bx, 0.18, pista.z + bz]}>
              <sphereGeometry args={[0.18, 8, 8]} />
              <meshStandardMaterial color={PALETA3D.luminaria} emissive={PALETA3D.luminaria} emissiveIntensity={luzNoite.emissivePoste} />
            </mesh>
          ))
        )}

        {/* Postes radiais no pátio do terminal */}
        {FASE2_LUZES.AEROPORTO.postes.map(([px, pz], i) => (
          <group key={'poste-aero-' + i} position={[px, 0, pz]}>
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

        <AviaoPatio x={aviao.x} z={aviao.z} />
        {malaEntregue && <CarrinhoMalaEntregue luzNoite={luzNoite} texLuz={texLuz} />}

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
