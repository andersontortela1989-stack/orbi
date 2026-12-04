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
import {
  RAIO_CRUZAMENTO_BORDA,
  RAIO_CRUZAMENTO_FAIXA,
  filtrarFaixasForaDeCruzamento,
  pontoEmOutraRua,
} from '../city/sinalizacao-ruas.js';
import { Y_ASFALTO, Y_BORDA_RUA, Y_LINHAS } from '../city/alturas.js';

function curvaDe(caminho) {
  return new THREE.CatmullRomCurve3(
    caminho.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    TENSAO_RUA
  );
}

function normalDoPonto(pontos, i) {
  const anterior = pontos[Math.max(0, i - 1)];
  const proximo = pontos[Math.min(pontos.length - 1, i + 1)];
  const dx = proximo.x - anterior.x;
  const dz = proximo.z - anterior.z;
  const tamanho = Math.hypot(dx, dz) || 1;
  return [-dz / tamanho, dx / tamanho];
}

function geometriaFaixa(curva, largura) {
  const comprimento = curva.getLength();
  const passos = Math.max(72, Math.ceil(comprimento * 2.2));
  const pontos = curva.getSpacedPoints(passos);
  const posicoes = [];
  const indices = [];
  const metade = largura / 2;

  for (let i = 0; i < pontos.length; i += 1) {
    const ponto = pontos[i];
    const [nx, nz] = normalDoPonto(pontos, i);
    posicoes.push(
      ponto.x + nx * metade, 0, ponto.z + nz * metade,
      ponto.x - nx * metade, 0, ponto.z - nz * metade
    );
    if (i < pontos.length - 1) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

/**
 * Linhas brancas finas nas duas bordas do asfalto.
 * Cada segmento que cai dentro de outra via é omitido para manter cruzamentos limpos.
 */
function geometriaLinhasBorda(curva, caminhoId, amostrasPorCaminho) {
  const comprimento = curva.getLength();
  const passos = Math.max(64, Math.ceil(comprimento * 1.8));
  const pontos = curva.getSpacedPoints(passos);
  const normais = pontos.map((_, i) => normalDoPonto(pontos, i));

  const deslocamento = LARGURA_RUA / 2 - 0.42;
  const meiaLinha = 0.075;
  const posicoes = [];
  const indices = [];
  let vert = 0;

  for (const lado of [-1, 1]) {
    const offIn = lado * (deslocamento - meiaLinha);
    const offOut = lado * (deslocamento + meiaLinha);

    for (let i = 0; i < pontos.length - 1; i += 1) {
      const p0 = pontos[i];
      const p1 = pontos[i + 1];
      const [nx0, nz0] = normais[i];
      const [nx1, nz1] = normais[i + 1];

      const mx = (p0.x + p1.x) * 0.5 + ((nx0 + nx1) * 0.5) * (lado * deslocamento);
      const mz = (p0.z + p1.z) * 0.5 + ((nz0 + nz1) * 0.5) * (lado * deslocamento);

      if (pontoEmOutraRua(mx, mz, caminhoId, amostrasPorCaminho, RAIO_CRUZAMENTO_BORDA)) {
        continue;
      }

      posicoes.push(
        p0.x + nx0 * offIn, 0, p0.z + nz0 * offIn,
        p0.x + nx0 * offOut, 0, p0.z + nz0 * offOut,
        p1.x + nx1 * offIn, 0, p1.z + nz1 * offIn,
        p1.x + nx1 * offOut, 0, p1.z + nz1 * offOut
      );
      indices.push(vert, vert + 2, vert + 1, vert + 2, vert + 3, vert + 1);
      vert += 4;
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return geometria;
}

function construirMalhaViaria() {
  const curvas = CAMINHOS.map(curvaDe);
  const amostrasPorCaminho = curvas.map((curva) => {
    const passos = Math.max(24, Math.ceil(curva.getLength() / 1.5));
    return curva.getSpacedPoints(passos).map((p) => ({ x: p.x, z: p.z }));
  });

  const geometrias = curvas.map((curva, i) => ({
    borda: geometriaFaixa(curva, LARGURA_RUA_BORDA),
    rua: geometriaFaixa(curva, LARGURA_RUA),
    linhasBorda: geometriaLinhasBorda(curva, i, amostrasPorCaminho),
  }));

  const candidatas = curvas.flatMap((curva, caminhoId) => {
    const comprimento = curva.getLength();
    const quantidade = Math.max(2, Math.floor(comprimento / 6.8));
    return Array.from({ length: quantidade }, (_, i) => {
      const t = (i + 0.5) / quantidade;
      const clamped = Math.min(0.95, Math.max(0.05, t));
      const ponto = curva.getPointAt(clamped);
      const tangente = curva.getTangentAt(clamped);
      return {
        id: `${caminhoId}:${i}`,
        caminhoId,
        pos: [ponto.x, 0.044, ponto.z],
        rot: [0, Math.atan2(tangente.x, tangente.z), 0],
      };
    });
  });

  const faixas = filtrarFaixasForaDeCruzamento(
    candidatas,
    amostrasPorCaminho,
    RAIO_CRUZAMENTO_FAIXA
  );

  return { geometrias, faixas };
}

export function RoadNetwork({ tranquilo = false }) {
  const { geometrias, faixas } = useMemo(construirMalhaViaria, []);

  return (
    <>
      {geometrias.map((geometria, i) => (
        <group key={i}>
          <mesh geometry={geometria.borda} position={[0, Y_BORDA_RUA, 0]}>
            <meshBasicMaterial color={PALETA3D.ruaBorda} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={geometria.rua} position={[0, Y_ASFALTO, 0]}>
            <meshStandardMaterial
              color={PALETA3D.rua}
              roughness={0.92}
              metalness={0}
              side={THREE.DoubleSide}
            />
          </mesh>
          {!tranquilo && (
            <mesh geometry={geometria.linhasBorda} position={[0, Y_LINHAS, 0]}>
              <meshBasicMaterial
                color={PALETA3D.faixa}
                transparent
                opacity={0.28}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
          {TAMPAS_ARREDONDADAS.filter((tampa) => tampa.caminho === i).map((tampa, ti) => (
            <group key={`ponta-arredondada-${i}-${ti}`}>
              <mesh
                position={[tampa.centro[0], Y_BORDA_RUA, tampa.centro[1]]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <circleGeometry args={[tampa.raio, 48]} />
                <meshBasicMaterial color={PALETA3D.ruaBorda} side={THREE.DoubleSide} />
              </mesh>
              <mesh
                position={[tampa.centro[0], Y_ASFALTO, tampa.centro[1]]}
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

      {!tranquilo && faixas.length > 0 && (
        <Instances limit={faixas.length}>
          <boxGeometry args={[0.16, 0.025, 1.45]} />
          <meshStandardMaterial
            color={PALETA3D.linhaRua}
            emissive={PALETA3D.linhaRua}
            emissiveIntensity={0.24}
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
