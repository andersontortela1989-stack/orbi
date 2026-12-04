import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instances, Instance } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D, SOMBRA_SOLIDA, TINTAS } from '../brand/paleta3d.js';
import { PLACAS_ESTRADA } from '../city/placas-estrada.js';
import { PASSOS_FAIXA_PEDESTRES, TRAVESSIAS_PEDESTRES } from '../city/sinalizacao-ruas.js';
import { useCeuId } from '../ceu.js';
import { useGame } from '../store/useGame.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { Arvores } from './Arvores.jsx';

const ARVORES = [
  [-32, 94], [-32, 108], [-32, 122], [-20, 128], [-8, 126],
  [6, 128], [18, 126], [28, 128], [32, 120], [-33, 100],
];
const TRACO = 0.22;

const POSTES = [
  [-58, 18], [-58, 50], [-14, -18], [30, -30], [72, -18], [40, 88],
];
const HASTE_H = 3.4;

const FAIXAS = TRAVESSIAS_PEDESTRES.flatMap((t) =>
  PASSOS_FAIXA_PEDESTRES.map((off) => ({
    pos: t.eixo === 'x' ? [t.centro[0] + off, t.centro[1]] : [t.centro[0], t.centro[1] + off],
    escala: t.escalaTira,
  }))
);

const DEITADO = [-Math.PI / 2, 0, 0];
const ROTACAO_PLACA_25D = Math.atan2(28, 30);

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

function texturaLuzRadial() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 224, 140, 1)');
  grad.addColorStop(0.45, 'rgba(255, 217, 120, 0.48)');
  grad.addColorStop(1, 'rgba(255, 217, 120, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function texturaPlaca(texto) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = TINTAS.paper;
  ctx.fillRect(0, 0, 512, 176);

  ctx.fillStyle = TINTAS.sun;
  ctx.fillRect(10, 10, 492, 22);

  ctx.strokeStyle = TINTAS.ink;
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 494, 158);

  ctx.fillStyle = TINTAS.ink;
  ctx.font = '900 56px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 256, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function PlacaDirecional({ texto, pos }) {
  const textura = useMemo(() => texturaPlaca(texto), [texto]);
  if (!textura) return null;

  return (
    <group position={[pos[0], 0, pos[1]]} rotation={[0, ROTACAO_PLACA_25D, 0]}>
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.11, 0.14, 2.7, 8]} />
        <meshLambertMaterial color={TINTAS.inkSoft} />
      </mesh>
      <group position={[0, 2.95, 0]} rotation={[-0.44, 0, 0]}>
        <mesh position={[0, 0, -0.06]}>
          <boxGeometry args={[5.5, 1.92, 0.16]} />
          <meshBasicMaterial color={PALETA3D.contorno} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[5.25, 1.72]} />
          <meshBasicMaterial map={textura} />
        </mesh>
      </group>
      <mesh position={[SOMBRA_SOLIDA.dx * 0.7, 0.03, SOMBRA_SOLIDA.dz * 0.7]} rotation={DEITADO}>
        <circleGeometry args={[0.5, 12]} />
        <MaterialSombra />
      </mesh>
    </group>
  );
}

export function Cenario() {
  const ceuId = useCeuId();
  const tranquilo = useGame((s) => s.preferencias.modoTranquilo);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo });
  const texLuz = useMemo(texturaLuzRadial, []);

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

      {luzNoite.ativa && (
        <Instances limit={POSTES.length}>
          <circleGeometry args={[5.6, 24]} />
          <meshBasicMaterial
            map={texLuz}
            transparent
            opacity={Math.min(1, luzNoite.opacidadePoste * 2.1)}
            depthWrite={false}
          />
          {POSTES.map(([x, z], i) => (
            <Instance key={i} position={[x, 0.036, z]} rotation={DEITADO} />
          ))}
        </Instances>
      )}

      {!tranquilo && PLACAS_ESTRADA.map((placa) => (
        <PlacaDirecional key={placa.id} texto={placa.texto} pos={placa.pos} />
      ))}

      <Instances limit={FAIXAS.length}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color={PALETA3D.faixa} />
        {FAIXAS.map((f, i) => (
          <Instance
            key={i}
            position={[f.pos[0], 0.039, f.pos[1]]}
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
