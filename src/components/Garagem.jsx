import { useEffect } from 'react';
import { Building } from './Building.jsx';
import { ZoneSensor } from './ZoneSensor.jsx';
import { useGame } from '../store/useGame.js';
import { PALETA3D, TINTAS } from '../brand/paleta3d.js';
import { GARAGEM_POS, GARAGEM_SIZE } from '../city/garagem.js';

const LATAS_TELHADO = [
  { x: -3.2, cor: TINTAS.coral },
  { x: -1.6, cor: TINTAS.sun },
  { x:  0.0, cor: TINTAS.magenta },
  { x:  1.6, cor: TINTAS.blue },
  { x:  3.2, cor: TINTAS.grass },
];

/**
 * Garagem (frente "Garagem") — oficina de pintura do carro.
 * Reaproveita <Building> e <ZoneSensor> com adereços 3D temáticos
 * (latas de tinta no telhado, faixa colorida, marquise e cones).
 */
export function Garagem() {
  const setGaragemPerto = useGame((s) => s.setGaragemPerto);
  const [gx, gz] = GARAGEM_POS;
  const [w, h, l] = GARAGEM_SIZE;

  useEffect(() => () => setGaragemPerto(false), [setGaragemPerto]);

  return (
    <>
      <Building
        floorPos={GARAGEM_POS}
        size={GARAGEM_SIZE}
        color={PALETA3D.predios.GARAGEM}
        label="GARAGEM"
      />

      {/* Adereços 3D de oficina de pintura (puramente visuais, sem colisores extras) */}
      <group position={[gx, 0, gz]}>
        {/* Latas de tinta gigantes no telhado */}
        {LATAS_TELHADO.map(({ x, cor }) => (
          <group key={x} position={[x, h + 0.55, -1.6]}>
            <mesh>
              <cylinderGeometry args={[0.52, 0.52, 0.9, 14]} />
              <meshStandardMaterial color={TINTAS.white} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <cylinderGeometry args={[0.46, 0.46, 0.08, 14]} />
              <meshStandardMaterial color={cor} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.54, 0.54, 0.34, 14]} />
              <meshStandardMaterial color={cor} roughness={0.45} />
            </mesh>
          </group>
        ))}

        {/* Marquise colorida sobre o portão frontal (+Z) */}
        <group position={[0, 2.55, l / 2 + 0.72]}>
          <mesh>
            <boxGeometry args={[7.2, 0.24, 1.35]} />
            <meshStandardMaterial color={TINTAS.violet} roughness={0.55} />
          </mesh>
          {[-2.4, -0.8, 0.8, 2.4].map((sx, idx) => (
            <mesh key={sx} position={[sx, 0.13, 0]}>
              <boxGeometry args={[1.2, 0.06, 1.38]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? TINTAS.magenta : TINTAS.sun}
                roughness={0.5}
              />
            </mesh>
          ))}
        </group>

        {/* Dois cones de oficina nas laterais da entrada */}
        {[-4.6, 4.6].map((cx) => (
          <group key={cx} position={[cx, 0.16, l / 2 + 1.05]}>
            <mesh position={[0, 0.06, 0]}>
              <boxGeometry args={[0.7, 0.12, 0.7]} />
              <meshStandardMaterial color={TINTAS.inkSoft} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.45, 0]}>
              <coneGeometry args={[0.28, 0.72, 10]} />
              <meshStandardMaterial color={TINTAS.coral} roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Faixas amarelas de entrada no piso */}
        {[-2.1, -0.7, 0.7, 2.1].map((fx) => (
          <mesh key={fx} position={[fx, 0.04, l / 2 + 2.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.5, 1.7]} />
            <meshBasicMaterial color={TINTAS.sun} />
          </mesh>
        ))}
      </group>

      <ZoneSensor
        floorPos={GARAGEM_POS}
        size={GARAGEM_SIZE}
        onEnter={() => setGaragemPerto(true)}
        onExit={() => setGaragemPerto(false)}
      />
    </>
  );
}
