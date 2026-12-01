import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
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
  intensidadePropulsor,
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
const CAR_W = 1.85;
const CAR_H = 0.78;
const CAR_L = 3.55;
const WHEEL_R = 0.40;
const WHEEL_T = 0.36;
const TRACO = 0.075;

// Objetos reutilizados (evita alocação no useFrame)
const _q = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);

const POS_RODAS = [
  { pos: [+CAR_W / 2 + WHEEL_T * 0.34, -CAR_H / 2 + WHEEL_R * 0.5, +CAR_L * 0.30], dianteira: true, lado: 1 },
  { pos: [-CAR_W / 2 - WHEEL_T * 0.34, -CAR_H / 2 + WHEEL_R * 0.5, +CAR_L * 0.30], dianteira: true, lado: -1 },
  { pos: [+CAR_W / 2 + WHEEL_T * 0.34, -CAR_H / 2 + WHEEL_R * 0.5, -CAR_L * 0.31], dianteira: false, lado: 1 },
  { pos: [-CAR_W / 2 - WHEEL_T * 0.34, -CAR_H / 2 + WHEEL_R * 0.5, -CAR_L * 0.31], dianteira: false, lado: -1 },
];

export function Car({ rigidBodyRef }) {
  const heading = useRef(RUMO_INICIAL); // ângulo Y em radianos
  const input = useKeyboard();
  const localRef = useRef(null);
  const ref = rigidBodyRef ?? localRef;

  // Refs visuais (animados no useFrame sem re-render React)
  const carroGroupRef = useRef(null);
  const bodyRef = useRef(null);
  const steerRefs = useRef([null, null]);
  const spinRefs = useRef([null, null, null, null]);
  const freioMatRefs = useRef([null, null]);
  const reMatRefs = useRef([null, null]);
  const propulsorMatRefs = useRef([null, null]);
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

  // No Three.js, renderOrder não é herdado de <group> para <mesh>.
  // Propagamos ORDEM_CARRO para cada mesh do carro para que ele sempre
  // desenhe DEPOIS da silhueta (10/11) e cubra o bloco dela.
  useLayoutEffect(() => {
    const g = carroGroupRef.current;
    if (!g) return;
    g.traverse((obj) => {
      if (obj.isMesh) obj.renderOrder = ORDEM_CARRO;
    });
  }, [temRegador, luzNoite.ativa]);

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

    // --- Animações puramente visuais (rodas, suspensão, lanternas e propulsores) ---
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

    // 4. Lanternas traseiras de freio e ré + mini-propulsores
    const lant = estadoLanternas({
      down: input.current.down,
      space: input.current.space,
      vF,
      luzNoiteAtiva: luzNoite.ativa,
    });
    const brilhoProp = intensidadePropulsor({
      up: input.current.up,
      vF,
      tranquilo,
      luzNoiteAtiva: luzNoite.ativa,
    });
    for (let i = 0; i < 2; i++) {
      if (freioMatRefs.current[i]) {
        freioMatRefs.current[i].emissiveIntensity = lant.emissiveFreio;
      }
      if (reMatRefs.current[i]) {
        reMatRefs.current[i].emissiveIntensity = lant.emissiveRe;
      }
      if (propulsorMatRefs.current[i]) {
        propulsorMatRefs.current[i].emissiveIntensity = brilhoProp;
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

      {/* S1 — silhueta atrás de obstáculos (renderOrder direto nos meshes) */}
      <group>
        <mesh geometry={geoSilhueta.contorno} material={matSilhueta.contorno} renderOrder={ORDEM_SILHUETA} />
        <mesh geometry={geoSilhueta.preenchimento} material={matSilhueta.preenchimento} renderOrder={ORDEM_SILHUETA + 1} />
      </group>

      {/* Carro do Órbi (Nível Herói) — conversível pensado para visão de cima */}
      <group ref={carroGroupRef}>
        <group ref={bodyRef}>
          {/* Base principal na cor escolhida na Garagem + contorno adesivo limpo */}
          <mesh>
            <boxGeometry args={[CAR_W + TRACO * 2, CAR_H + TRACO * 2, CAR_L + TRACO * 2]} />
            <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
          </mesh>
          <mesh>
            <boxGeometry args={[CAR_W, CAR_H, CAR_L]} />
            <meshStandardMaterial color={corCorpo} roughness={0.44} />
          </mesh>

          {/* Capô suavemente elevado e inclinado (dá leitura frontal imediata de cima) */}
          <mesh position={[0, CAR_H * 0.48, CAR_L * 0.27]} rotation={[0.09, 0, 0]}>
            <boxGeometry args={[CAR_W * 0.88, 0.2, CAR_L * 0.38]} />
            <meshStandardMaterial color={corCorpo} roughness={0.42} />
          </mesh>

          {/* Deck traseiro (porta-malas) na cor do carro */}
          <mesh position={[0, CAR_H * 0.48, -CAR_L * 0.34]}>
            <boxGeometry args={[CAR_W * 0.88, 0.18, CAR_L * 0.24]} />
            <meshStandardMaterial color={corCorpo} roughness={0.44} />
          </mesh>

          {/* Faixa esportiva central (creme suave no capô e traseira) */}
          <mesh position={[0, CAR_H * 0.59, CAR_L * 0.27]} rotation={[0.09, 0, 0]}>
            <boxGeometry args={[0.38, 0.025, CAR_L * 0.36]} />
            <meshStandardMaterial color={TINTAS.paper} roughness={0.5} />
          </mesh>
          <mesh position={[0, CAR_H * 0.58, -CAR_L * 0.34]}>
            <boxGeometry args={[0.38, 0.025, CAR_L * 0.22]} />
            <meshStandardMaterial color={TINTAS.paper} roughness={0.5} />
          </mesh>

          {/* Emblema de planetinha do Órbi no capô */}
          <group position={[0, CAR_H * 0.62, CAR_L * 0.31]}>
            <mesh>
              <sphereGeometry args={[0.13, 10, 10]} />
              <meshStandardMaterial color={TINTAS.sun} roughness={0.35} />
            </mesh>
            <mesh rotation={[Math.PI / 2 - 0.25, 0, 0.2]}>
              <torusGeometry args={[0.2, 0.026, 6, 16]} />
              <meshBasicMaterial color={PALETA3D.contorno} />
            </mesh>
          </group>

          {/* Para-lamas arredondados emoldurando as 4 rodas (na cor do carro) */}
          {POS_RODAS.map((r, i) => (
            <mesh
              key={'plama-' + i}
              position={[r.lado * (CAR_W * 0.5 + 0.05), 0.06, r.pos[2]]}
            >
              <boxGeometry args={[0.22, 0.26, WHEEL_R * 2.15]} />
              <meshStandardMaterial color={corCorpo} roughness={0.45} />
            </mesh>
          ))}

          {/* Para-choques dianteiro e traseiro limpos (claros com friso) */}
          <mesh position={[0, -CAR_H * 0.26, CAR_L / 2 + 0.08]}>
            <boxGeometry args={[CAR_W * 0.92, 0.22, 0.16]} />
            <meshStandardMaterial color={TINTAS.paper} roughness={0.5} />
          </mesh>
          <mesh position={[0, -CAR_H * 0.26, -CAR_L / 2 - 0.08]}>
            <boxGeometry args={[CAR_W * 0.92, 0.22, 0.16]} />
            <meshStandardMaterial color={TINTAS.paper} roughness={0.5} />
          </mesh>

          {/* Faróis dianteiros redondos (olhinhos amigáveis de brinquedo) */}
          {[-0.6, 0.6].map((fx) => (
            <group key={'farol-' + fx} position={[fx, 0.14, CAR_L / 2 + 0.04]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.23, 0.23, 0.08, 14]} />
                <meshBasicMaterial color={PALETA3D.contorno} />
              </mesh>
              <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 0.06, 14]} />
                <meshStandardMaterial
                  color={PALETA3D.carro.farol}
                  emissive={PALETA3D.carro.farol}
                  emissiveIntensity={luzNoite.emissiveFarol}
                />
              </mesh>
            </group>
          ))}

          {/* Grade frontal simpática (sorriso discreto) */}
          <mesh position={[0, 0.02, CAR_L / 2 + 0.04]}>
            <boxGeometry args={[0.62, 0.14, 0.06]} />
            <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.55} />
          </mesh>

          {/* Cockpit aberto (conversível) */}
          <group position={[0, CAR_H * 0.45, -0.18]}>
            {/* Interior escuro acolhedor */}
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[CAR_W * 0.78, 0.12, CAR_L * 0.40]} />
              <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.75} />
            </mesh>
            {/* Banco / encosto */}
            <mesh position={[0, 0.24, -0.52]}>
              <boxGeometry args={[CAR_W * 0.72, 0.34, 0.2]} />
              <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.65} />
            </mesh>

            {/* Painel + Volante */}
            <mesh position={[0, 0.24, 0.62]}>
              <boxGeometry args={[CAR_W * 0.76, 0.22, 0.24]} />
              <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.38, 0.44]} rotation={[0.6, 0, 0]}>
              <torusGeometry args={[0.18, 0.042, 8, 16]} />
              <meshStandardMaterial color={TINTAS.ink} roughness={0.5} />
            </mesh>

            {/* Para-brisa inclinado com moldura fina e vidro translúcido */}
            <group position={[0, 0.48, 0.64]} rotation={[-0.45, 0, 0]}>
              <mesh>
                <boxGeometry args={[CAR_W * 0.84, 0.46, 0.06]} />
                <meshBasicMaterial color={PALETA3D.contorno} />
              </mesh>
              <mesh position={[0, 0, 0.01]}>
                <boxGeometry args={[CAR_W * 0.74, 0.36, 0.07]} />
                <meshStandardMaterial
                  color="#D9F4FF"
                  transparent
                  opacity={0.62}
                  roughness={0.18}
                />
              </mesh>
            </group>

            {/* Retrovisores laterais redondinhos na cor do carro */}
            {[-1, 1].map((lado) => (
              <group key={'retro-' + lado} position={[lado * (CAR_W * 0.54), 0.36, 0.56]}>
                <mesh>
                  <sphereGeometry args={[0.13, 10, 10]} />
                  <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
                </mesh>
                <mesh>
                  <sphereGeometry args={[0.105, 10, 10]} />
                  <meshStandardMaterial color={corCorpo} roughness={0.45} />
                </mesh>
              </group>
            ))}

            {/* Arco traseiro (santo-antônio) na cor do carro */}
            <mesh position={[0, 0.34, -0.64]}>
              <torusGeometry args={[CAR_W * 0.38, 0.095, 8, 18, Math.PI]} />
              <meshStandardMaterial color={corCorpo} roughness={0.42} />
            </mesh>

            {/* ÓRBI DIRIGINDO — bem visível de cima! */}
            <group position={[0, 0.24, -0.06]}>
              {/* Tronco branco + medalhão amarelo */}
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.24, 0.28, 0.34, 12]} />
                <meshStandardMaterial color={TINTAS.white} roughness={0.4} />
              </mesh>
              {/* Capacete branco com contorno adesivo */}
              <group position={[0, 0.52, 0.02]}>
                <mesh>
                  <sphereGeometry args={[0.37, 14, 12]} />
                  <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
                </mesh>
                <mesh>
                  <sphereGeometry args={[0.33, 14, 12]} />
                  <meshStandardMaterial color={TINTAS.white} roughness={0.35} />
                </mesh>
                {/* Visor azul-céu */}
                <mesh position={[0, 0.02, 0.22]}>
                  <boxGeometry args={[0.42, 0.24, 0.18]} />
                  <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.2} />
                </mesh>
                {/* Olhinhos simpáticos */}
                {[-0.1, 0.1].map((ox) => (
                  <mesh key={'olho-' + ox} position={[ox, 0.03, 0.32]}>
                    <sphereGeometry args={[0.04, 8, 8]} />
                    <meshBasicMaterial color={PALETA3D.contorno} />
                  </mesh>
                ))}
                {/* Haste + bolinha amarela da antena (brilha à noite) */}
                <mesh position={[0, 0.38, 0]}>
                  <cylinderGeometry args={[0.028, 0.028, 0.16, 8]} />
                  <meshBasicMaterial color={PALETA3D.contorno} />
                </mesh>
                <mesh position={[0, 0.49, 0]}>
                  <sphereGeometry args={[0.085, 10, 10]} />
                  <meshStandardMaterial
                    color={TINTAS.sun}
                    emissive={TINTAS.sun}
                    emissiveIntensity={luzNoite.ativa ? 1.15 : 0.25}
                    roughness={0.3}
                  />
                </mesh>
              </group>
            </group>
          </group>

          {/* Recompensa permanente da aventura do parque — encaixada atrás do arco */}
          {temRegador && (
            <group position={[0, CAR_H * 1.15, -0.95]} scale={0.5}>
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

          {/* Lanternas traseiras redondas (freio vermelho + ré branca) */}
          {[-0.64, 0.64].map((lx, idx) => (
            <group key={'lant-' + lx} position={[lx, 0.14, -CAR_L / 2 - 0.03]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.17, 0.17, 0.07, 12]} />
                <meshStandardMaterial
                  ref={(el) => { freioMatRefs.current[idx] = el; }}
                  color={TINTAS.coralDeep}
                  emissive={TINTAS.coralDeep}
                  emissiveIntensity={luzNoite.ativa ? 0.75 : 0.12}
                />
              </mesh>
              <mesh position={[idx === 0 ? 0.24 : -0.24, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.07, 10]} />
                <meshStandardMaterial
                  ref={(el) => { reMatRefs.current[idx] = el; }}
                  color={TINTAS.white}
                  emissive={TINTAS.white}
                  emissiveIntensity={0.05}
                />
              </mesh>
            </group>
          ))}

          {/* Mini-propulsores traseiros espaciais (brilho suave ao acelerar) */}
          {[-0.26, 0.26].map((px, idx) => (
            <group key={'prop-' + px} position={[px, -0.08, -CAR_L / 2 - 0.09]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.13, 0.16, 0.22, 12]} />
                <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.095, 0.095, 0.05, 12]} />
                <meshStandardMaterial
                  ref={(el) => { propulsorMatRefs.current[idx] = el; }}
                  color={TINTAS.sky}
                  emissive={TINTAS.sky}
                  emissiveIntensity={luzNoite.ativa ? 0.4 : 0.15}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Feixes suaves dos faróis no asfalto durante entardecer e noite */}
        {luzNoite.ativa && (
          <group position={[0, -CAR_H / 2 + 0.08, CAR_L / 2 + 2.7]}>
            <mesh position={[-0.54, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[1.15, 5.4, 3]} />
              <meshBasicMaterial
                color={PALETA3D.carro.farol}
                transparent
                opacity={luzNoite.opacidadeFarol}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0.54, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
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

        {/* Rodas encorpadas estilo kart/brinquedo: dianteiras esterçam, todas giram */}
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
              <mesh position={[r.lado * (WHEEL_T * 0.51), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[WHEEL_R * 0.56, WHEEL_R * 0.56, 0.04, 12]} />
                <meshStandardMaterial color={TINTAS.paper} roughness={0.45} />
              </mesh>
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
