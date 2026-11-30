import { useMemo, useRef } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETA3D, TINTAS } from '../brand/paleta3d.js';

const LUZES = [
  [-9, 4], [9, 5], [-10, 28], [12, 28], [-8, 62], [10, 62],
  [-44, 28], [44, 28], [-12, 92], [12, 92], [-10, 118], [10, 118],
];

function PostesMagicos() {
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
          emissiveIntensity={1.25}
          roughness={0.25}
        />
        {LUZES.map(([x, z], i) => (
          <Instance key={i} position={[x, 3.35, z]} />
        ))}
      </Instances>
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

export function CityLife({ animar = true }) {
  return (
    <>
      <PostesMagicos />
      <DroneAmigo animar={animar} />
      <Brilhos animar={animar} />
    </>
  );
}
