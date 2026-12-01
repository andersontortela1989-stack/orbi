import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useKeyboard } from '../hooks/useKeyboard.js';
import { PALETA3D, TINTAS } from '../brand/paleta3d.js';
import { useCeuId } from '../ceu.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { useGame } from '../store/useGame.js';
import { tintaDoCarro } from '../city/garagem.js';
import { coordenadorAtividade } from '../activity/index.js';
import { pontoDeMedicao } from '../perf/medidor.js';
import { geometriaDe } from '../visual/geometria-mesclada.js';
import {
  anguloRodasDianteiras,
  estadoLanternas,
  fatorEsterco,
  suspensaoVisual,
} from '../visual/carro-dinamica.js';
import {
  ORDEM_CARRO,
  ORDEM_SILHUETA,
  criarMateriaisSilhueta,
  malhasDaSilhueta,
} from '../visual/silhueta.js';

// Ponto de medição fixo (V1): só com ?medir=1&ponto=...; senão, null e o
// carro nasce onde sempre nasceu. Lido uma vez, na carga.
const PONTO = typeof location !== 'undefined' ? pontoDeMedicao(location.search) : null;
const POSICAO_INICIAL = PONTO?.posicao ?? [0, 1, 0];
const RUMO_INICIAL = PONTO?.rumo ?? 0;

// =====================================================================
//  PARÂMETROS DE GAME FEEL  —  AJUSTE AQUI, SENTINDO.
//  Tudo que define "como é dirigir" mora neste bloco.
// =====================================================================
const ACEL            = 18;    // força de aceleração (m/s² alvo)
const V_MAX           = 14;    // velocidade máxima frente (m/s) — ré usa metade
const GIRO            = 2.4;   // rad/s de rotação em velocidade plena
const GRIP            = 0.90;  // aderência lateral normal: 1 = sobre trilhos, ~0.85 = drift gostoso
const ATRITO          = 0.98;  // rolamento ao soltar o acelerador (fração mantida por 1/60s)
const FREIO_MAO_GRIP  = 0.6;   // grip reduzido com ESPAÇO (handbrake = derrapa mais)
// =====================================================================

// Dimensões do carro (visual + colisão)
const CAR_W = 1.8;
const CAR_H = 0.8;
const CAR_L = 3.5;
const WHEEL_R = 0.36;
const WHEEL_T = 0.30;
const TRACO = 0.08;

// Objetos reutilizados (evita alocação no useFrame)
const _q = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);

const POS_RODAS = [
  { pos: [+CAR_W / 2 + WHEEL_T * 0.42, -CAR_H / 2 + WHEEL_R * 0.52, +CAR_L * 0.31], dianteira: true, lado: 1 },
  { pos: [-CAR_W / 2 - WHEEL_T * 0.42, -CAR_H / 2 + WHEEL_R * 0.52, +CAR_L * 0.31], dianteira: true, lado: -1 },
  { pos: [+CAR_W / 2 + WHEEL_T * 0.42, -CAR_H / 2 + WHEEL_R * 0.52, -CAR_L * 0.31], dianteira: false, lado: 1 },
  { pos: [-CAR_W / 2 - WHEEL_T * 0.42, -CAR_H / 2 + WHEEL_R * 0.52, -CAR_L * 0.31], dianteira: false, lado: -1 },
];

export function Car({ rigidBodyRef }) {
  const heading = useRef(RUMO_INICIAL); // ângulo Y em radianos
  const input = useKeyboard();
  const localRef = useRef(null);
  const ref = rigidBodyRef ?? localRef;

  // Refs visuais (animados no useFrame sem re-render React)
  const bodyRef = useRef(null);
  const steerRefs = useRef([null, null]);
  const spinRefs = useRef([null, null, null, null]);
  const freioMatRefs = useRef([null, null]);
  const reMatRefs = useRef([null, null]);
  const steerAtual = useRef(0);
  const spinAtual = useRef(0);
  const rollAtual = useRef(0);
  const pitchAtual = useRef(0);

  // Cor do chassi via store (frente "Garagem") — edição VISUAL apenas.
  const corCorpo = useGame((s) => tintaDoCarro(s.corPreview ?? s.corCarro));
  const temRegador = useGame((s) => s.recompensas.includes('regador-no-teto'));
  const ceuId = useCeuId();
  const tranquilo = useGame((s) => s.preferencias.modoTranquilo);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo });

  // S1 — silhueta atrás de obstáculos (visual/silhueta.js)
  const geoSilhueta = useMemo(() => {
    const m = malhasDaSilhueta({ largura: CAR_W, altura: CAR_H, comprimento: CAR_L });
    return { preenchimento: geometriaDe(m.preenchimento), contorno: geometriaDe(m.contorno) };
  }, []);
  const matSilhueta = useMemo(() => criarMateriaisSilhueta(corCorpo), [corCorpo]);
  useEffect(() => () => {
    geoSilhueta.preenchimento.dispose();
    geoSilhueta.contorno.dispose();
  }, [geoSilhueta]);
  useEffect(() => () => {
    matSilhueta.preenchimento.dispose();
    matSilhueta.contorno.dispose();
  }, [matSilhueta]);

  useFrame((_, deltaRaw) => {
    const rb = ref.current;
    if (!rb) return;

    // Painel bloqueante congela o corpo imediatamente
    if (!coordenadorAtividade.estado().mundo) {
      const v = rb.linvel();
      rb.setLinvel({ x: 0, y: Math.min(0, v.y), z: 0 }, true);
      rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    const dt = Math.min(deltaRaw, 1 / 30);
    const v = rb.linvel();
    const h = heading.current;

    // Eixos locais do carro no plano XZ
    const fwdX   = Math.sin(h);
    const fwdZ   = Math.cos(h);
    const rightX = fwdZ;
    const rightZ = -fwdX;

    // Decompõe velocidade em componente "para frente" e "lateral"
    let vF = v.x * fwdX   + v.z * fwdZ;
    let vL = v.x * rightX + v.z * rightZ;

    // Aceleração / ré
    if (input.current.up)   vF += ACEL * dt;
    if (input.current.down) vF -= ACEL * dt;

    // Sem input longitudinal → rolamento (frame-rate independente)
    if (!input.current.up && !input.current.down) {
      vF *= Math.pow(ATRITO, dt * 60);
    }

    // Limites de velocidade (ré mais lenta que frente)
    vF = Math.max(-V_MAX * 0.5, Math.min(V_MAX, vF));

    // Direção progressiva: ágil em manobra lenta, firme em velocidade alta
    const fator = fatorEsterco(vF, V_MAX);
    const sgn = Math.sign(vF) || 1;
    if (input.current.left)  heading.current += GIRO * dt * fator * sgn;
    if (input.current.right) heading.current -= GIRO * dt * fator * sgn;

    // Grip lateral (ESPAÇO = freio de mão / drift)
    const grip = input.current.space ? FREIO_MAO_GRIP : GRIP;
    vL *= Math.pow(grip, dt * 60);

    // Chassi anti-capotamento: impede impulsos verticais positivos bruscos e
    // zera qualquer velocidade angular parasita de raspões em quinas
    const vySeguro = Math.min(0.4, v.y);
    rb.setLinvel(
      {
        x: fwdX * vF + rightX * vL,
        y: vySeguro,
        z: fwdZ * vF + rightZ * vL,
      },
      true
    );
    rb.setAngvel({ x: 0, y: 0, z: 0 }, true);

    // Rotação aplicada como quaternion apenas no eixo Y
    _q.setFromAxisAngle(_yAxis, heading.current);
    rb.setRotation(_q, true);

    // --- Animações puramente visuais (rodas, suspensão e lanternas) ---
    const lerp = Math.min(1, dt * 10);

    // 1. Esterço suave das rodas dianteiras
    const steerAlvo = anguloRodasDianteiras(input.current);
    steerAtual.current += (steerAlvo - steerAtual.current) * lerp;
    for (let i = 0; i < 2; i++) {
      if (steerRefs.current[i]) {
        steerRefs.current[i].rotation.y = steerAtual.current;
      }
    }

    // 2. Giro das 4 rodas proporcional à velocidade
    spinAtual.current += (vF * dt) / WHEEL_R;
    for (let i = 0; i < 4; i++) {
      if (spinRefs.current[i]) {
        spinRefs.current[i].rotation.x = spinAtual.current;
      }
    }

    // 3. Suspensão visual da carroceria (desligada no Modo Tranquilo)
    const susp = suspensaoVisual({
      vF,
      vMax: V_MAX,
      left: input.current.left,
      right: input.current.right,
      up: input.current.up,
      down: input.current.down,
      space: input.current.space,
      tranquilo,
    });
    rollAtual.current += (susp.roll - rollAtual.current) * lerp;
    pitchAtual.current += (susp.pitch - pitchAtual.current) * lerp;
    if (bodyRef.current) {
      bodyRef.current.rotation.z = rollAtual.current;
      bodyRef.current.rotation.x = pitchAtual.current;
    }

    // 4. Lanternas traseiras de freio e ré
    const lant = estadoLanternas({
      down: input.current.down,
      space: input.current.space,
      vF,
      luzNoiteAtiva: luzNoite.ativa,
    });
    for (let i = 0; i < 2; i++) {
      if (freioMatRefs.current[i]) {
        freioMatRefs.current[i].emissiveIntensity = lant.emissiveFreio;
      }
      if (reMatRefs.current[i]) {
        reMatRefs.current[i].emissiveIntensity = lant.emissiveRe;
      }
    }
  });

  return (
    <RigidBody
      ref={ref}
      type="dynamic"
      colliders={false}
      enabledRotations={[false, true, false]}
      position={POSICAO_INICIAL}
      linearDamping={0}
      angularDamping={0}
      mass={1}
    >
      {/* Um único collider com atrito baixo: desliza suavemente ao raspar em quinas */}
      <CuboidCollider args={[CAR_W / 2, CAR_H / 2, CAR_L / 2]} friction={0.08} />

      {/* S1 — silhueta atrás de obstáculos */}
      <group renderOrder={ORDEM_SILHUETA}>
        <mesh geometry={geoSilhueta.contorno} material={matSilhueta.contorno} />
        <mesh geometry={geoSilhueta.preenchimento} material={matSilhueta.preenchimento} renderOrder={1} />
      </group>

      {/* Carro 2.0 por último: cobre a silhueta onde aparece */}
      <group renderOrder={ORDEM_CARRO}>
        {/* Carroceria com suspensão puramente visual */}
        <group ref={bodyRef}>
          {/* Chassi principal + contorno adesivo */}
          <mesh>
            <boxGeometry args={[CAR_W + TRACO * 2, CAR_H + TRACO * 2, CAR_L + TRACO * 2]} />
            <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
          </mesh>
          <mesh>
            <boxGeometry args={[CAR_W, CAR_H, CAR_L]} />
            <meshStandardMaterial color={corCorpo} roughness={0.52} />
          </mesh>

          {/* Capô levemente ressaltado à frente */}
          <mesh position={[0, CAR_H * 0.48, CAR_L * 0.25]}>
            <boxGeometry args={[CAR_W * 0.86, 0.14, CAR_L * 0.34]} />
            <meshStandardMaterial color={corCorpo} roughness={0.48} />
          </mesh>

          {/* Para-choques dianteiro e traseiro */}
          <mesh position={[0, -CAR_H * 0.24, CAR_L / 2 + 0.06]}>
            <boxGeometry args={[CAR_W * 0.96, 0.24, 0.16]} />
            <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.65} />
          </mesh>
          <mesh position={[0, -CAR_H * 0.24, -CAR_L / 2 - 0.06]}>
            <boxGeometry args={[CAR_W * 0.96, 0.24, 0.16]} />
            <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.65} />
          </mesh>

          {/* Grade frontal */}
          <mesh position={[0, -0.02, CAR_L / 2 + 0.04]}>
            <boxGeometry args={[0.66, 0.22, 0.06]} />
            <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.55} />
          </mesh>

          {/* Cabine em segundo volume + contorno adesivo */}
          <group position={[0, CAR_H * 0.68, -0.22]}>
            <mesh>
              <boxGeometry args={[CAR_W * 0.86 + TRACO * 2, CAR_H * 0.72 + TRACO * 2, CAR_L * 0.48 + TRACO * 2]} />
              <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
            </mesh>
            <mesh>
              <boxGeometry args={[CAR_W * 0.86, CAR_H * 0.72, CAR_L * 0.48]} />
              <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.45} />
            </mesh>
            {/* Teto claro de brinquedo */}
            <mesh position={[0, CAR_H * 0.37, 0]}>
              <boxGeometry args={[CAR_W * 0.82, 0.08, CAR_L * 0.44]} />
              <meshStandardMaterial color={TINTAS.white} roughness={0.5} />
            </mesh>
            {/* Para-brisa frontal e vidro traseiro */}
            <mesh position={[0, 0.02, CAR_L * 0.242]}>
              <boxGeometry args={[CAR_W * 0.72, CAR_H * 0.48, 0.04]} />
              <meshStandardMaterial color="#D9F1FC" roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.02, -CAR_L * 0.242]}>
              <boxGeometry args={[CAR_W * 0.68, CAR_H * 0.44, 0.04]} />
              <meshStandardMaterial color="#D9F1FC" roughness={0.25} />
            </mesh>
            {/* Janelas laterais */}
            {[-1, 1].map((lado) => (
              <mesh key={'jan-' + lado} position={[lado * (CAR_W * 0.432), 0.02, 0]}>
                <boxGeometry args={[0.04, CAR_H * 0.44, CAR_L * 0.36]} />
                <meshStandardMaterial color="#D9F1FC" roughness={0.25} />
              </mesh>
            ))}

            {/* Presença sutil do Órbi no volante (capacete + anteninha amarela) */}
            <group position={[0, 0.08, 0.14]}>
              <mesh>
                <sphereGeometry args={[0.22, 10, 10]} />
                <meshStandardMaterial color={TINTAS.white} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.02, 0.16]}>
                <boxGeometry args={[0.24, 0.14, 0.1]} />
                <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.3, 0]}>
                <sphereGeometry args={[0.06, 8, 8]} />
                <meshStandardMaterial
                  color={TINTAS.sun}
                  emissive={TINTAS.sun}
                  emissiveIntensity={luzNoite.ativa ? 0.85 : 0.2}
                />
              </mesh>
            </group>
          </group>

          {/* Recompensa permanente da aventura do parque — no teto */}
          {temRegador && (
            <group position={[0, CAR_H * 1.24, -0.22]} scale={0.55}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.42, 0.42, 1.1, 14]} />
                <meshLambertMaterial color={PALETA3D.predios.VET} />
              </mesh>
              <mesh position={[0.8, 0.12, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.22, 0.8, 12]} />
                <meshLambertMaterial color={PALETA3D.predios.VET} />
              </mesh>
              <mesh position={[-0.15, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.42, 0.09, 8, 14, Math.PI]} />
                <meshBasicMaterial color={PALETA3D.contorno} />
              </mesh>
            </group>
          )}

          {/* Faróis dianteiros modelados (par esquerdo e direito) */}
          {[-0.58, 0.58].map((fx) => (
            <group key={'farol-' + fx} position={[fx, 0.04, CAR_L / 2 + 0.03]}>
              <mesh>
                <boxGeometry args={[0.38, 0.24, 0.08]} />
                <meshStandardMaterial
                  color={PALETA3D.carro.farol}
                  emissive={PALETA3D.carro.farol}
                  emissiveIntensity={luzNoite.emissiveFarol}
                />
              </mesh>
            </group>
          ))}

          {/* Lanternas traseiras (freio vermelho + luzinha branca de ré) */}
          {[-0.6, 0.6].map((lx, idx) => (
            <group key={'lant-' + lx} position={[lx, 0.06, -CAR_L / 2 - 0.03]}>
              <mesh>
                <boxGeometry args={[0.36, 0.2, 0.08]} />
                <meshStandardMaterial
                  ref={(el) => { freioMatRefs.current[idx] = el; }}
                  color={TINTAS.coralDeep}
                  emissive={TINTAS.coralDeep}
                  emissiveIntensity={luzNoite.ativa ? 0.75 : 0.12}
                />
              </mesh>
              <mesh position={[idx === 0 ? 0.24 : -0.24, 0, 0]}>
                <boxGeometry args={[0.14, 0.16, 0.08]} />
                <meshStandardMaterial
                  ref={(el) => { reMatRefs.current[idx] = el; }}
                  color={TINTAS.white}
                  emissive={TINTAS.white}
                  emissiveIntensity={0.05}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Feixes suaves dos faróis no asfalto durante entardecer e noite */}
        {luzNoite.ativa && (
          <group position={[0, -CAR_H / 2 + 0.08, CAR_L / 2 + 2.7]}>
            <mesh position={[-0.52, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[1.15, 5.4, 3]} />
              <meshBasicMaterial
                color={PALETA3D.carro.farol}
                transparent
                opacity={luzNoite.opacidadeFarol}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0.52, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[1.15, 5.4, 3]} />
              <meshBasicMaterial
                color={PALETA3D.carro.farol}
                transparent
                opacity={luzNoite.opacidadeFarol}
                depthWrite={false}
              />
            </mesh>
          </group>
        )}

        {/* Rodas vivas: dianteiras esterçam, todas giram com calota contrastante */}
        {POS_RODAS.map((r, i) => (
          <group
            key={i}
            position={r.pos}
            ref={r.dianteira ? (el) => { steerRefs.current[i] = el; } : undefined}
          >
            <group ref={(el) => { spinRefs.current[i] = el; }}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[WHEEL_R, WHEEL_R, WHEEL_T, 16]} />
                <meshStandardMaterial color={PALETA3D.carro.roda} roughness={0.82} />
              </mesh>
              <mesh position={[r.lado * (WHEEL_T * 0.52), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[WHEEL_R * 0.54, WHEEL_R * 0.54, 0.04, 12]} />
                <meshStandardMaterial color={TINTAS.white} roughness={0.45} />
              </mesh>
              {/* Raio sutil na calota para evidenciar o giro da roda */}
              <mesh position={[r.lado * (WHEEL_T * 0.55), 0, 0]}>
                <boxGeometry args={[0.03, WHEEL_R * 0.85, 0.08]} />
                <meshStandardMaterial color={PALETA3D.contorno} roughness={0.6} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </RigidBody>
  );
}
