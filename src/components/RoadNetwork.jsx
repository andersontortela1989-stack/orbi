import { useMemo } from 'react';
import { Instance, Instances } from '@react-three/drei';
import * as THREE from 'three';
import { PALETA3D } from '../brand/paleta3d.js';
import {
  CAMINHOS,
  LARGURA_RUA,
  LARGURA_RUA_BORDA,
  TAMPAS_ARREDONDADAS,
  TENSAO_RUA,
} from '../city/ruas.js';

/**
 * Ruas curvas do Órbi 2,5D. São uma pele visual sobre o Ground físico:
 * dirigir continua livre e todas as posições de sensores permanecem intactas.
 * O traçado é dado puro em city/ruas.js (o teste do estilo real o lê).
 */
function curvaDe(caminho) {
  return new THREE.CatmullRomCurve3(
    caminho.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    TENSAO_RUA
  );
}

function geometriaFaixa(caminho, largura) {
  const curva = curvaDe(caminho);
  const comprimento = curva.getLength();
  const passos = Math.max(48, Math.ceil(comprimento * 1.5));
  const pontos = curva.getSpacedPoints(passos);
  const posicoes = [];
  const indices = [];

  pontos.forEach((ponto, i) => {
    const anterior = pontos[Math.max(0, i - 1)];
    const proximo = pontos[Math.min(pontos.length - 1, i + 1)];
    const dx = proximo.x - anterior.x;
    const dz = proximo.z - anterior.z;
    const tamanho = Math.hypot(dx, dz) || 1;
    const nx = -dz / tamanho;
    const nz = dx / tamanho;
    const metade = largura / 2;
    posicoes.push(
      ponto.x + nx * metade, 0, ponto.z + nz * metade,
      ponto.x - nx * metade, 0, ponto.z - nz * metade
    );
    if (i < pontos.length - 1) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
    }
  });

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

function dadosDasFaixas() {
  return CAMINHOS.flatMap((caminho, caminhoId) => {
    const curva = curvaDe(caminho);
    const comprimento = curva.getLength();
    const quantidade = Math.max(2, Math.floor(comprimento / 7.5));
    return Array.from({ length: quantidade }, (_, i) => {
      const t = (i + 0.5) / quantidade;
      const clamped = Math.min(0.96, Math.max(0.04, t));
      const ponto = curva.getPointAt(clamped);
      const tangente = curva.getTangentAt(clamped);
      return {
        id: `${caminhoId}:${i}`,
        pos: [ponto.x, 0.044, ponto.z],
        rot: [0, Math.atan2(tangente.x, tangente.z), 0],
      };
    });
  });
}

export function RoadNetwork({ tranquilo = false }) {
  const geometrias = useMemo(
    () => CAMINHOS.map((caminho) => ({
      borda: geometriaFaixa(caminho, LARGURA_RUA_BORDA),
      rua: geometriaFaixa(caminho, LARGURA_RUA),
    })),
    []
  );
  const faixas = useMemo(dadosDasFaixas, []);

  return (
    <>
      {geometrias.map((geometria, i) => (
        <group key={i}>
          <mesh geometry={geometria.borda} position={[0, 0.027, 0]}>
            <meshBasicMaterial color={PALETA3D.ruaBorda} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={geometria.rua} position={[0, 0.032, 0]}>
            <meshStandardMaterial
              color={PALETA3D.rua}
              roughness={0.92}
              metalness={0}
              side={THREE.DoubleSide}
            />
          </mesh>
          {TAMPAS_ARREDONDADAS.filter((tampa) => tampa.caminho === i).map((tampa, ti) => (
            <group key={`ponta-arredondada-${i}-${ti}`}>
              <mesh
                position={[tampa.centro[0], 0.027, tampa.centro[1]]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <circleGeometry args={[tampa.raio, 48]} />
                <meshBasicMaterial color={PALETA3D.ruaBorda} side={THREE.DoubleSide} />
              </mesh>
              <mesh
                position={[tampa.centro[0], 0.032, tampa.centro[1]]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <circleGeometry args={[LARGURA_RUA / 2, 48]} />
                <meshStandardMaterial
                  color={PALETA3D.rua}
                  roughness={0.92}
                  metalness={0}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {!tranquilo && (
        <Instances limit={faixas.length}>
          <boxGeometry args={[0.18, 0.035, 1.2]} />
          <meshStandardMaterial
            color={PALETA3D.linhaRua}
            emissive={PALETA3D.linhaRua}
            emissiveIntensity={0.22}
            roughness={0.8}
          />
          {faixas.map((faixa) => (
            <Instance
              key={faixa.id}
              position={faixa.pos}
              rotation={faixa.rot}
            />
          ))}
        </Instances>
      )}
    </>
  );
}
