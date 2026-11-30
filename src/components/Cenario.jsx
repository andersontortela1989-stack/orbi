import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instances, Instance } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA } from '../brand/paleta3d.js';
import { Arvores } from './Arvores.jsx';

const ARVORES = [
  [-32, 94], [-32, 108], [-32, 122], [-20, 128], [-8, 126],
  [6, 128], [18, 126], [28, 128], [32, 120], [-33, 100],
];
const TRACO = 0.22;

// Postes nas bordas das avenidas (sem poste colado na porta da PIZZA)
const POSTES = [
  [-58, 18], [-58, 50], [-14, -18], [14, -18], [72, -18], [40, 88],
];
const HASTE_H = 3.4;

const PASSOS = [-2.6, -1.3, 0, 1.3, 2.6];
const FAIXAS = [
  ...PASSOS.map((off) => ({ pos: [-66 + off, 36], escala: [0.8, 5.5] })),
  ...PASSOS.map((off) => ({ pos: [78 + off, 44.6], escala: [0.8, 6.5] })),
  ...PASSOS.map((off) => ({ pos: [6, 83 + off], escala: [6.5, 0.8] })),
];

const DEITADO = [-Math.PI / 2, 0, 0];

function MaterialSombra() {
  return (
    <meshBasicMaterial
      color={SOMBRA_SOLIDA.cor}
      transparent
      opacity={SOMBRA_SOLIDA.opacidade}
      depthWrite={false}
    />
  );
}

export function Cenario() {
  return (
    <>
      <Arvores posicoes={ARVORES} />

      <Instances limit={POSTES.length}>
        <cylinderGeometry args={[0.12, 0.16, HASTE_H, 8]} />
        <meshLambertMaterial color={PALETA3D.poste} />
        {POSTES.map(([x, z], i) => (
          <Instance key={i} position={[x, HASTE_H / 2, z]} />
        ))}
      </Instances>
      <Instances limit={POSTES.length}>
        <sphereGeometry args={[0.45 + TRACO * 0.7, 12, 12]} />
        <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
        {POSTES.map(([x, z], i) => (
          <Instance key={i} position={[x, HASTE_H + 0.3, z]} />
        ))}
      </Instances>
      <Instances limit={POSTES.length}>
        <sphereGeometry args={[0.45, 12, 12]} />
        <meshBasicMaterial color={PALETA3D.luminaria} />
        {POSTES.map(([x, z], i) => (
          <Instance key={i} position={[x, HASTE_H + 0.3, z]} />
        ))}
      </Instances>
      <Instances limit={POSTES.length}>
        <circleGeometry args={[0.5, 16]} />
        <MaterialSombra />
        {POSTES.map(([x, z], i) => (
          <Instance
            key={i}
            position={[x + SOMBRA_SOLIDA.dx, 0.03, z + SOMBRA_SOLIDA.dz]}
            rotation={DEITADO}
          />
        ))}
      </Instances>

      <Instances limit={FAIXAS.length}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color={PALETA3D.faixa} />
        {FAIXAS.map((f, i) => (
          <Instance
            key={i}
            position={[f.pos[0], 0.016, f.pos[1]]}
            rotation={DEITADO}
            scale={[f.escala[0], f.escala[1], 1]}
          />
        ))}
      </Instances>
    </>
  );
}

const BLOB_Y = 0.045;

export function BlobShadow({ targetRef }) {
  const ref = useRef(null);

  useFrame(() => {
    const rb = targetRef.current;
    if (!rb || !ref.current) return;
    const t = rb.translation();
    ref.current.position.set(
      t.x + SOMBRA_SOLIDA.dx,
      BLOB_Y,
      t.z + SOMBRA_SOLIDA.dz
    );
  });

  return (
    <mesh ref={ref} rotation={DEITADO} scale={1.7}>
      <circleGeometry args={[1, 24]} />
      <meshBasicMaterial
        color={SOMBRA_SOLIDA.cor}
        transparent
        opacity={SOMBRA_SOLIDA.opacidade}
        depthWrite={false}
      />
    </mesh>
  );
}
