import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useKeyboard } from '../hooks/useKeyboard.js';
import { PALETA3D } from '../brand/paleta3d.js';
import { useCeuId } from '../ceu.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { useGame } from '../store/useGame.js';
import { tintaDoCarro } from '../city/garagem.js';
import { coordenadorAtividade } from '../activity/index.js';
import { pontoDeMedicao } from '../perf/medidor.js';
import { geometriaDe } from '../visual/geometria-mesclada.js';
import {
  ORDEM_CARRO,
  ORDEM_SILHUETA,
  criarMateriaisSilhueta,
  malhasDaSilhueta,
} from '../visual/silhueta.js';

// Ponto de medição fixo (V1): só com `?medir=1&ponto=...`; senão, null e o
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
const WHEEL_R = 0.35;
const WHEEL_T = 0.3;

// Objetos reutilizados (evita alocação no useFrame)
const _q = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);

export function Car({ rigidBodyRef }) {
  const heading = useRef(RUMO_INICIAL); // ângulo Y em radianos
  const input = useKeyboard();
  const localRef = useRef(null);
  const ref = rigidBodyRef ?? localRef;

  // Cor do chassi via store (frente "Garagem") — edição VISUAL apenas,
  // precedente da Fatia B: troca de cor re-renderiza só o material; o
  // RigidBody é o mesmo elemento React (não remonta) e a física acima
  // não muda. corPreview (experimentando na garagem) vence corCarro.
  const corCorpo = useGame((s) => tintaDoCarro(s.corPreview ?? s.corCarro));
  const temRegador = useGame((s) => s.recompensas.includes('regador-no-teto'));
  const ceuId = useCeuId();
  const tranquilo = useGame((s) => s.preferencias.modoTranquilo);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo });

  // S1 — silhueta atrás de obstáculos (visual/silhueta.js): geometria fixa,
  // material refeito só quando a pintura muda (inclusive a prévia da garagem).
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

    // Painel bloqueante congela o corpo imediatamente, inclusive a inércia
    // de uma tecla que estava pressionada antes da abertura.
    if (!coordenadorAtividade.estado().mundo) {
      const v = rb.linvel();
      rb.setLinvel({ x: 0, y: v.y, z: 0 }, true);
      rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // Clamp do dt para sobreviver a freezes / tab pausada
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

    // Direção: só vira em movimento; inverte com ré
    const fator = Math.min(1, Math.abs(vF) / V_MAX);
    const sgn = Math.sign(vF) || 1;
    if (input.current.left)  heading.current += GIRO * dt * fator * sgn;
    if (input.current.right) heading.current -= GIRO * dt * fator * sgn;

    // Grip lateral — A DERRAPAGEM MORA AQUI.
    // Espaço pressionado = handbrake = grip menor = drift maior.
    const grip = input.current.space ? FREIO_MAO_GRIP : GRIP;
    vL *= Math.pow(grip, dt * 60);

    // Recompõe a velocidade (preserva Y para a gravidade continuar agindo)
    rb.setLinvel(
      {
        x: fwdX * vF + rightX * vL,
        y: v.y,
        z: fwdZ * vF + rightZ * vL,
      },
      true
    );

    // Rotação aplicada como quaternion apenas no eixo Y
    _q.setFromAxisAngle(_yAxis, heading.current);
    rb.setRotation(_q, true);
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
      {/* Um único collider para o carro inteiro — wheels são visual */}
      <CuboidCollider args={[CAR_W / 2, CAR_H / 2, CAR_L / 2]} friction={0.4} />

      {/* S1 — silhueta: desenhada DEPOIS do mundo e ANTES do carro, com
          profundidade invertida — só aparece onde algo está na frente. */}
      <group renderOrder={ORDEM_SILHUETA}>
        <mesh geometry={geoSilhueta.contorno} material={matSilhueta.contorno} />
        <mesh geometry={geoSilhueta.preenchimento} material={matSilhueta.preenchimento} renderOrder={1} />
      </group>

      {/* O carro de verdade por último: cobre a silhueta onde aparece. */}
      <group renderOrder={ORDEM_CARRO}>

      {/* Chassi — cor escolhida na garagem (coral de fábrica = o coral
          OFICIAL da Fatia B). Cabine/rodas seguem navy FIXO: identidade +
          contraste garantido com qualquer corpo do catálogo. */}
      <mesh>
        <boxGeometry args={[CAR_W, CAR_H, CAR_L]} />
        <meshStandardMaterial color={corCorpo} roughness={0.55} />
      </mesh>

      {/* Cabine (visual, deslocada para trás → indica "frente") */}
      <mesh position={[0, CAR_H * 0.6, -0.25]}>
        <boxGeometry args={[CAR_W * 0.85, CAR_H * 0.55, CAR_L * 0.45]} />
        <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.4} />
      </mesh>

      {/* Recompensa permanente da aventura do parque — visual apenas, sem
          collider e sem alterar o centro de massa ou o feel aprovado. */}
      {temRegador && (
        <group position={[0, CAR_H * 1.18, -0.25]} scale={0.55}>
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

      {/* "Faróis" — referência visual da frente do carro */}
      <mesh position={[0, 0, CAR_L / 2 - 0.05]}>
        <boxGeometry args={[CAR_W * 0.75, CAR_H * 0.25, 0.1]} />
        <meshStandardMaterial
          color={PALETA3D.carro.farol}
          emissive={PALETA3D.carro.farol}
          emissiveIntensity={luzNoite.emissiveFarol}
        />
      </mesh>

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

      {/* Rodas (visual apenas) */}
      {[
        [+CAR_W / 2 + WHEEL_T / 2, -CAR_H / 2 + WHEEL_R * 0.5, +CAR_L / 3],
        [-CAR_W / 2 - WHEEL_T / 2, -CAR_H / 2 + WHEEL_R * 0.5, +CAR_L / 3],
        [+CAR_W / 2 + WHEEL_T / 2, -CAR_H / 2 + WHEEL_R * 0.5, -CAR_L / 3],
        [-CAR_W / 2 - WHEEL_T / 2, -CAR_H / 2 + WHEEL_R * 0.5, -CAR_L / 3],
      ].map((pos, i) => (
        <mesh key={i} position={pos} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[WHEEL_R, WHEEL_R, WHEEL_T, 16]} />
          <meshStandardMaterial color={PALETA3D.carro.roda} roughness={0.8} />
        </mesh>
      ))}
      </group>
    </RigidBody>
  );
}
