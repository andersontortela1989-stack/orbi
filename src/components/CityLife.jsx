import { useMemo, useRef } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETA3D, TINTAS } from '../brand/paleta3d.js';
import { useCeuId } from '../ceu.js';
import { useGame } from '../store/useGame.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';

const LUZES = [
  [-9, 4], [9, 5], [-10, 28], [12, 28], [-8, 62], [10, 62],
  [-44, 28], [44, 28], [-12, 92], [12, 92], [-10, 118], [10, 118],
];

const NUVENS_CHAO = [
  { x: -95, z: -45, sx: 26, sz: 16, vel: 1.6 },
  { x: -20, z: -10, sx: 32, sz: 19, vel: 1.35 },
  { x: 65, z: -55, sx: 24, sz: 15, vel: 1.5 },
  { x: -70, z: 50, sx: 30, sz: 18, vel: 1.4 },
  { x: 25, z: 42, sx: 28, sz: 17, vel: 1.55 },
  { x: 105, z: 25, sx: 25, sz: 15, vel: 1.3 },
  { x: -10, z: 108, sx: 34, sz: 20, vel: 1.45 },
];

const PASSAROS = [
  { cx: -25, cz: 20, raio: 26, y: 15.2, vel: 0.16, fase: 0.0 },
  { cx: -21, cz: 24, raio: 24, y: 15.8, vel: 0.16, fase: 0.35 },
  { cx: 52, cz: -18, raio: 28, y: 16.4, vel: 0.13, fase: 1.8 },
  { cx: 56, cz: -15, raio: 26, y: 16.9, vel: 0.13, fase: 2.1 },
  { cx: 12, cz: 82, raio: 30, y: 15.6, vel: 0.14, fase: 4.1 },
  { cx: -68, cz: -28, raio: 22, y: 16.1, vel: 0.15, fase: 5.2 },
];

const DEITADO = [-Math.PI / 2, 0, 0];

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

function PostesMagicos() {
  const ceuId = useCeuId();
  const tranquilo = useGame((s) => s.preferencias.modoTranquilo);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo });
  const texLuz = useMemo(texturaLuzRadial, []);

  return (
    <>
      <Instances limit={LUZES.length}>
        <cylinderGeometry args={[0.11, 0.16, 3.1, 10]} />
        <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.72} />
        {LUZES.map(([x, z], i) => (
          <Instance key={i} position={[x, 1.55, z]} />
        ))}
      </Instances>
      <Instances limit={LUZES.length}>
        <sphereGeometry args={[0.38, 12, 10]} />
        <meshStandardMaterial
          color={PALETA3D.luminaria}
          emissive={PALETA3D.luminaria}
          emissiveIntensity={luzNoite.emissivePoste}
          roughness={0.25}
        />
        {LUZES.map(([x, z], i) => (
          <Instance key={i} position={[x, 3.35, z]} />
        ))}
      </Instances>
      {luzNoite.ativa && (
        <Instances limit={LUZES.length}>
          <circleGeometry args={[5.4, 24]} />
          <meshBasicMaterial
            map={texLuz}
            transparent
            opacity={Math.min(1, luzNoite.opacidadePoste * 2.1)}
            depthWrite={false}
          />
          {LUZES.map(([x, z], i) => (
            <Instance key={i} position={[x, 0.036, z]} rotation={DEITADO} />
          ))}
        </Instances>
      )}
    </>
  );
}

function DroneAmigo({ animar }) {
  const grupo = useRef(null);
  useFrame((estado) => {
    if (!grupo.current) return;
    const t = estado.clock.elapsedTime;
    grupo.current.position.set(
      11 + (animar ? Math.cos(t * 0.35) * 2.2 : 0),
      4.8 + (animar ? Math.sin(t * 0.9) * 0.25 : 0),
      33 + (animar ? Math.sin(t * 0.35) * 2.2 : 0)
    );
    if (animar) grupo.current.rotation.y = -t * 0.35;
  });
  return (
    <group ref={grupo} position={[11, 4.8, 33]} scale={0.9}>
      <mesh>
        <sphereGeometry args={[0.95, 16, 12]} />
        <meshStandardMaterial color={TINTAS.white} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0, 0.83]}>
        <boxGeometry args={[1.15, 0.56, 0.14]} />
        <meshStandardMaterial
          color={TINTAS.ink}
          emissive={TINTAS.blue}
          emissiveIntensity={0.28}
        />
      </mesh>
      <mesh position={[-0.23, 0.04, 0.94]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial color={TINTAS.blueSoft} />
      </mesh>
      <mesh position={[0.23, 0.04, 0.94]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial color={TINTAS.blueSoft} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.62, 8]} />
        <meshBasicMaterial color={TINTAS.violetDeep} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.13, 8, 8]} />
        <meshBasicMaterial color={TINTAS.sun} />
      </mesh>
    </group>
  );
}

function Brilhos({ animar }) {
  const pontos = useRef(null);
  const posicoes = useMemo(() => {
    const dados = [];
    for (let i = 0; i < 30; i += 1) {
      const angulo = (i / 30) * Math.PI * 2;
      const raio = 8 + (i % 5) * 3.2;
      dados.push(Math.cos(angulo) * raio, 1.2 + (i % 4) * 0.6, 54 + Math.sin(angulo) * raio);
    }
    return new Float32Array(dados);
  }, []);
  useFrame((_, delta) => {
    if (animar && pontos.current) pontos.current.rotation.y += delta * 0.025;
  });
  return (
    <points ref={pontos}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[posicoes, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={TINTAS.glow}
        size={0.3}
        sizeAttenuation
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </points>
  );
}

/** Sombras suaves de nuvens deslizando devagar sobre a cidade (zero colisão). */
function SombrasNuvens({ animar }) {
  const refs = useRef([]);
  useFrame((_, rawDt) => {
    if (!animar) return;
    const dt = Math.min(rawDt, 0.05);
    for (let i = 0; i < NUVENS_CHAO.length; i += 1) {
      const mesh = refs.current[i];
      if (!mesh) continue;
      const n = NUVENS_CHAO[i];
      mesh.position.x += n.vel * dt;
      mesh.position.z += n.vel * 0.32 * dt;
      if (mesh.position.x > 165) mesh.position.x = -165;
      if (mesh.position.z > 155) mesh.position.z = -125;
    }
  });
  if (!animar) return null;
  return (
    <group>
      {NUVENS_CHAO.map((n, i) => (
        <mesh
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          position={[n.x, 0.015, n.z]}
          rotation={DEITADO}
          scale={[n.sx, n.sz, 1]}
          renderOrder={1}
        >
          <circleGeometry args={[1, 20]} />
          <meshBasicMaterial
            color={TINTAS.ink}
            transparent
            opacity={0.045}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Pássaros minimalistas planando alto em arcos calmos acima dos telhados. */
function PassarosNoCeu({ animar }) {
  const refs = useRef([]);
  const asasEsq = useRef([]);
  const asasDir = useRef([]);

  useFrame((estado) => {
    if (!animar) return;
    const t = estado.clock.elapsedTime;
    for (let i = 0; i < PASSAROS.length; i += 1) {
      const g = refs.current[i];
      if (!g) continue;
      const p = PASSAROS[i];
      const ang = t * p.vel + p.fase;
      g.position.set(
        p.cx + Math.cos(ang) * p.raio,
        p.y + Math.sin(t * 0.9 + p.fase) * 0.35,
        p.cz + Math.sin(ang) * p.raio
      );
      g.rotation.y = -ang;
      const bater = Math.sin(t * 4.2 + p.fase * 2) * 0.28;
      if (asasEsq.current[i]) asasEsq.current[i].rotation.z = 0.2 + bater;
      if (asasDir.current[i]) asasDir.current[i].rotation.z = -0.2 - bater;
    }
  });

  if (!animar) return null;
  return (
    <group>
      {PASSAROS.map((p, i) => (
        <group key={i} ref={(el) => { refs.current[i] = el; }} position={[p.cx, p.y, p.cz]}>
          <mesh ref={(el) => { asasEsq.current[i] = el; }} position={[-0.32, 0, 0]}>
            <boxGeometry args={[0.64, 0.05, 0.22]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
          <mesh ref={(el) => { asasDir.current[i] = el; }} position={[0.32, 0, 0]}>
            <boxGeometry args={[0.64, 0.05, 0.22]} />
            <meshBasicMaterial color={TINTAS.white} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CityLife({ animar = true }) {
  return (
    <>
      <PostesMagicos />
      <DroneAmigo animar={animar} />
      <Brilhos animar={animar} />
      <SombrasNuvens animar={animar} />
      <PassarosNoCeu animar={animar} />
    </>
  );
}
