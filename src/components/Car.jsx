import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useKeyboard } from '../hooks/useKeyboard.js';
import { PALETA3D, TINTAS } from '../brand/paleta3d.js';
import { useCeuId } from '../ceu.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { obterTexturaLuzRadial } from '../visual/luz-radial.js';
import { useGame } from '../store/useGame.js';
import { tintaDoCarro } from '../city/garagem.js';
import { coordenadorAtividade } from '../activity/index.js';
import { pontoDeMedicao } from '../perf/medidor.js';
import { POSICAO_RESGATE, precisaResgate } from '../city/limites-mundo.js';
import { geometriaDe } from '../visual/geometria-mesclada.js';
import { atualizarMotorSuave, pararMotorSuave } from '../audio/motor.js';
import { somBoostDrift } from '../audio/sons.js';
import {
  CAPACIDADE_MARCAS,
  CAPACIDADE_FUMACA,
  criarPoolMarcas,
  criarPoolFumaca,
  escalaMarcaPneu,
  escalaParticulaFumaca,
} from '../visual/drift-rastro.js';
import {
  animacaoOrbiNoVolante,
  anguloRodasDianteiras,
  BOOST_BONUS_VEL,
  BOOST_DURACAO_S,
  estadoBoostDrift,
  estadoDriftCarro,
  estadoLanternas,
  fatorEsterco,
  intensidadePropulsor,
  sinalPropulsorBoost,
  mostrarPoeiraCurva,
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
const WHEEL_R = 0.41;
const WHEEL_T = 0.37;

// Objetos reutilizados (evita alocação no useFrame)
const _q = new THREE.Quaternion();
const _yAxis = new THREE.Vector3(0, 1, 0);

const POS_RODAS = [
  { pos: [+CAR_W / 2 + WHEEL_T * 0.34, -CAR_H / 2 + WHEEL_R * 0.5, +CAR_L * 0.30], dianteira: true, lado: 1 },
  { pos: [-CAR_W / 2 - WHEEL_T * 0.34, -CAR_H / 2 + WHEEL_R * 0.5, +CAR_L * 0.30], dianteira: true, lado: -1 },
  { pos: [+CAR_W / 2 + WHEEL_T * 0.34, -CAR_H / 2 + WHEEL_R * 0.5, -CAR_L * 0.31], dianteira: false, lado: 1 },
  { pos: [-CAR_W / 2 - WHEEL_T * 0.34, -CAR_H / 2 + WHEEL_R * 0.5, -CAR_L * 0.31], dianteira: false, lado: -1 },
];

/**
 * Cria geometria retangular arredondada/chanfrada no plano XY e extrudada em Z,
 * centralizada na origem para dar visual de brinquedo premium com luz suave.
 */
function criarChassiArredondado(largura, altura, comprimento, raio = 0.24, chanfro = 0.06) {
  const w = Math.max(0.2, largura - chanfro * 2);
  const h = Math.max(0.2, altura - chanfro * 2);
  const r = Math.min(raio, w * 0.45, h * 0.45);
  const x0 = -w / 2;
  const y0 = -h / 2;

  const shape = new THREE.Shape();
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x0 + w - r, y0);
  shape.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  shape.lineTo(x0 + w, y0 + h - r);
  shape.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  shape.lineTo(x0 + r, y0 + h);
  shape.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);

  const depth = Math.max(0.2, comprimento - chanfro * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: chanfro,
    bevelThickness: chanfro,
  });
  geo.center();
  return geo;
}

const _dummyRastro = new THREE.Object3D();

export function Car({ rigidBodyRef }) {
  const heading = useRef(RUMO_INICIAL); // ângulo Y em radianos
  const tempoRelogio = useRef(0);
  const input = useKeyboard();
  const localRef = useRef(null);
  const ref = rigidBodyRef ?? localRef;

  // Refs visuais (animados no useFrame sem re-render React)
  const carroGroupRef = useRef(null);
  const bodyRef = useRef(null);
  const cabecaOrbiRef = useRef(null);
  const antenaRef = useRef(null);
  const poeiraRefs = useRef([null, null]);
  const marcasRef = useRef(null);
  const fumacaRef = useRef(null);
  const poolMarcas = useMemo(() => criarPoolMarcas(CAPACIDADE_MARCAS), []);
  const poolFumaca = useMemo(() => criarPoolFumaca(CAPACIDADE_FUMACA), []);
  const geoMarcaPneu = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.32, 0.72);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const geoFumacaDrift = useMemo(() => new THREE.SphereGeometry(0.22, 8, 8), []);
  const steerRefs = useRef([null, null]);
  const spinRefs = useRef([null, null, null, null]);
  const freioMatRefs = useRef([null, null]);
  const haloFreioRefs = useRef([null, null]);
  const haloReRefs = useRef([null, null]);
  const texLuzQuente = obterTexturaLuzRadial('quente');
  const texLuzAgua = obterTexturaLuzRadial('agua');
  const reMatRefs = useRef([null, null]);
  const propulsorMatRefs = useRef([null, null]);
  const haloPropRefs = useRef([null, null]);
  const steerAtual = useRef(0);
  const spinAtual = useRef(0);
  const rollAtual = useRef(0);
  const driftAtual = useRef(0);
  const cargaBoostRef = useRef(0);
  const boostRestanteRef = useRef(0);
  const driftYawAtual = useRef(0);
  const pitchAtual = useRef(0);
  const cabecaYawAtual = useRef(0);
  const antenaPitchAtual = useRef(0);

  // Cor do chassi via store (frente "Garagem") — edição VISUAL apenas.
  const corCorpo = useGame((s) => tintaDoCarro(s.corPreview ?? s.corCarro));
  const temRegador = useGame((s) => s.recompensas.includes('regador-no-teto'));
  const ceuId = useCeuId();
  const tranquilo = useGame((s) => s.preferencias.modoTranquilo);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo });

  // Geometria chanfrada do chassi + material de brinquedo com verniz (clearcoat)
  const geoChassi = useMemo(
    () => criarChassiArredondado(CAR_W, CAR_H, CAR_L, 0.28, 0.065),
    []
  );
  const geoCapo = useMemo(
    () => criarChassiArredondado(CAR_W * 0.86, 0.18, CAR_L * 0.36, 0.14, 0.03),
    []
  );
  useEffect(() => () => {
    geoChassi.dispose();
    geoCapo.dispose();
  }, [geoChassi, geoCapo]);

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

  useEffect(() => () => pararMotorSuave(), []);

  useFrame((_, deltaRaw) => {
    const rb = ref.current;
    if (!rb) return;

    // Painel bloqueante congela o corpo imediatamente
    if (!coordenadorAtividade.estado().mundo) {
      driftAtual.current = 0;
      cargaBoostRef.current = 0;
      boostRestanteRef.current = 0;
      pararMotorSuave();
      const v = rb.linvel();
      rb.setLinvel({ x: 0, y: Math.min(0, v.y), z: 0 }, true);
      rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // Rede de resgate: se o carro cair ou escapar da borda, volta para a praça central
    const posAtual = rb.translation();
    if (precisaResgate(posAtual.x, posAtual.y, posAtual.z)) {
      driftAtual.current = 0;
      cargaBoostRef.current = 0;
      boostRestanteRef.current = 0;
      rb.setTranslation(
        { x: POSICAO_RESGATE[0], y: POSICAO_RESGATE[1], z: POSICAO_RESGATE[2] },
        true
      );
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    const dt = Math.min(deltaRaw, 1 / 30);
    tempoRelogio.current += dt;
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

    // Limites de velocidade (expande suavemente durante o mini-embalo do drift)
    const vMaxEfetivo =
      boostRestanteRef.current > 0
        ? V_MAX * (1 + Math.min(1, boostRestanteRef.current / BOOST_DURACAO_S) * BOOST_BONUS_VEL)
        : V_MAX;
    vF = Math.max(-V_MAX * 0.5, Math.min(vMaxEfetivo, vF));

    // Drift assistido (módulo puro: desligado no Modo Tranquilo e em baixa velocidade)
    const drift = estadoDriftCarro({
      vF,
      vMax: V_MAX,
      left: input.current.left,
      right: input.current.right,
      space: input.current.space,
      driftAnterior: driftAtual.current,
      dt,
      tranquilo,
    });
    driftAtual.current = drift.driftAtual;

    // Mini-embalo suave ao sair de um drift sustentado (desligado no Modo Tranquilo)
    const boost = estadoBoostDrift({
      driftAtivo: drift.ativo,
      intensidadeDrift: drift.intensidade,
      vF,
      cargaAnterior: cargaBoostRef.current,
      boostRestanteAnterior: boostRestanteRef.current,
      dt,
      tranquilo,
    });
    cargaBoostRef.current = boost.carga;
    boostRestanteRef.current = boost.boostRestante;
    if (boost.disparou) {
      somBoostDrift();
      vF = Math.min(V_MAX * boost.fatorVelocidade, Math.max(vF, V_MAX * 0.9) + 2.6);
    } else if (boost.intensidadeBoost > 0) {
      vF = Math.min(
        V_MAX * boost.fatorVelocidade,
        vF + ACEL * 0.55 * boost.intensidadeBoost * dt
      );
    }

    // Direção progressiva: ágil em manobra lenta, firme em velocidade alta
    const fator = fatorEsterco(vF, V_MAX);
    const sgn = Math.sign(vF) || 1;
    const giroDrift = 1 + drift.intensidade * 0.45;
    if (input.current.left)  heading.current += GIRO * dt * fator * sgn * giroDrift;
    if (input.current.right) heading.current -= GIRO * dt * fator * sgn * giroDrift;

    // Retenção lateral + deslize suave para fora da curva durante o drift;
    // em linha reta com ESPAÇO atua como freio suave.
    if (input.current.space && !drift.ativo) {
      vF *= Math.pow(0.95, dt * 60);
    }
    if (drift.ativo) {
      const deslizeAlvo = -drift.driftAtual * Math.min(Math.abs(vF), V_MAX) * 0.42;
      vL += (deslizeAlvo - vL) * Math.min(1, dt * 6.5);
      vL *= Math.pow(0.985, dt * 60);
    } else {
      const retencaoLateral = input.current.space ? FREIO_MAO_GRIP : GRIP;
      vL *= Math.pow(retencaoLateral, dt * 60);
    }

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

    // --- Animações puramente visuais (rodas, suspensão, Órbi, luzes e poeira) ---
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
      intensidadeBoost: boost.intensidadeBoost,
    });
    rollAtual.current += (susp.roll - rollAtual.current) * lerp;
    pitchAtual.current += (susp.pitch - pitchAtual.current) * lerp;
    driftYawAtual.current += (drift.anguloVisual - driftYawAtual.current) * lerp;
    if (bodyRef.current) {
      bodyRef.current.rotation.z = rollAtual.current;
      bodyRef.current.rotation.x = pitchAtual.current;
      bodyRef.current.rotation.y = driftYawAtual.current;
    }

    // 4. Órbi no volante: vira o olhar na curva + balanço suave da antena
    const orbiAnim = animacaoOrbiNoVolante({
      left: input.current.left,
      right: input.current.right,
      up: input.current.up,
      vF,
      vMax: V_MAX,
      tempo: tempoRelogio.current,
      tranquilo,
    });
    cabecaYawAtual.current += (orbiAnim.cabecaYaw - cabecaYawAtual.current) * lerp;
    antenaPitchAtual.current += (orbiAnim.antenaPitch - antenaPitchAtual.current) * lerp;
    if (cabecaOrbiRef.current) {
      cabecaOrbiRef.current.rotation.y = cabecaYawAtual.current;
    }
    if (antenaRef.current) {
      antenaRef.current.rotation.x = antenaPitchAtual.current;
    }

    // 5. Lanternas traseiras de freio e ré + mini-propulsores
    const lant = estadoLanternas({
      down: input.current.down,
      space: input.current.space,
      vF,
      luzNoiteAtiva: luzNoite.ativa,
      tranquilo,
    });
    const brilhoProp = intensidadePropulsor({
      up: input.current.up,
      vF,
      tranquilo,
      luzNoiteAtiva: luzNoite.ativa,
      intensidadeBoost: boost.intensidadeBoost,
      driftPronto: boost.pronto,
    });
    const sinalBoost = sinalPropulsorBoost({
      carga: boost.carga,
      pronto: boost.pronto,
      intensidadeBoost: boost.intensidadeBoost,
      tranquilo,
    });
    for (let i = 0; i < 2; i++) {
      if (freioMatRefs.current[i]) {
        freioMatRefs.current[i].emissiveIntensity = lant.emissiveFreio;
      }
      if (reMatRefs.current[i]) {
        reMatRefs.current[i].emissiveIntensity = lant.emissiveRe;
      }
      if (haloFreioRefs.current[i]) {
        haloFreioRefs.current[i].visible = lant.opacidadeHaloFreio > 0;
        if (haloFreioRefs.current[i].material) {
          haloFreioRefs.current[i].material.opacity = lant.opacidadeHaloFreio;
        }
      }
      if (haloReRefs.current[i]) {
        haloReRefs.current[i].visible = lant.opacidadeHaloRe > 0;
        if (haloReRefs.current[i].material) {
          haloReRefs.current[i].material.opacity = lant.opacidadeHaloRe;
        }
      }
      if (propulsorMatRefs.current[i]) {
        propulsorMatRefs.current[i].emissiveIntensity = brilhoProp;
        propulsorMatRefs.current[i].color.set(sinalBoost.cor);
        propulsorMatRefs.current[i].emissive.set(sinalBoost.cor);
      }
      if (haloPropRefs.current[i]) {
        const visivel = sinalBoost.opacidadeHalo > 0.01;
        haloPropRefs.current[i].visible = visivel;
        if (visivel) {
          haloPropRefs.current[i].material.opacity = sinalBoost.opacidadeHalo;
          haloPropRefs.current[i].material.color.set(sinalBoost.cor);
          haloPropRefs.current[i].scale.setScalar(sinalBoost.escalaHalo);
        }
      }
    }

    // 6. Nuvenzinhas discretas em curvas fechadas/drift (nunca no Modo Tranquilo)
    const poeiraAtiva =
      drift.emitirPoeira ||
      boost.intensidadeBoost > 0.25 ||
      mostrarPoeiraCurva({
        left: input.current.left,
        right: input.current.right,
        space: input.current.space,
        vF,
        tranquilo,
      });
    // Oculta esferas legadas presas ao chassi (substituídas pelo rastro no espaço do mundo)
    for (let i = 0; i < 2; i++) {
      if (poeiraRefs.current[i]) poeiraRefs.current[i].visible = false;
    }

    // 6b. Marcas de pneu no asfalto + fumaça solta no espaço do mundo (InstancedMesh)
    const posMundo = rb.translation();
    const velMundoX = fwdX * vF + rightX * vL;
    const velMundoZ = fwdZ * vF + rightZ * vL;
    const anguloMovimento =
      velMundoX * velMundoX + velMundoZ * velMundoZ > 0.25
        ? Math.atan2(velMundoX, velMundoZ)
        : heading.current;
    const anguloChassi = heading.current + driftYawAtual.current;
    const offsetLatRoda = CAR_W / 2 + WHEEL_T * 0.34;
    const offsetTrasRoda = -CAR_L * 0.31;

    poolMarcas.atualizar({
      dt,
      emitir: drift.ativo,
      tranquilo,
      carX: posMundo.x,
      chaoY: Math.max(0.055, posMundo.y - CAR_H / 2 + 0.055),
      carZ: posMundo.z,
      anguloChassi,
      anguloMovimento,
      intensidade: drift.intensidade,
      offsetLateral: offsetLatRoda,
      offsetTraseiro: offsetTrasRoda,
    });

    if (marcasRef.current) {
      const meshMarcas = marcasRef.current;
      for (let i = 0; i < poolMarcas.itens.length; i++) {
        const m = poolMarcas.itens[i];
        if (!m.ativa) {
          _dummyRastro.position.set(0, -100, 0);
          _dummyRastro.scale.set(0, 0, 0);
        } else {
          const fator = escalaMarcaPneu(m.idade, m.vidaMax);
          _dummyRastro.position.set(m.x, m.y, m.z);
          _dummyRastro.rotation.set(0, m.rotY, 0);
          _dummyRastro.scale.set(m.largura * fator, 1, m.comprimento);
        }
        _dummyRastro.updateMatrix();
        meshMarcas.setMatrixAt(i, _dummyRastro.matrix);
      }
      meshMarcas.instanceMatrix.needsUpdate = true;
    }

    poolFumaca.atualizar({
      dt,
      emitir: poeiraAtiva,
      tranquilo,
      carX: posMundo.x,
      chaoY: posMundo.y - CAR_H / 2 + 0.22,
      carZ: posMundo.z,
      anguloChassi,
      intensidade: drift.intensidade,
      offsetLateral: offsetLatRoda * 0.92,
      offsetTraseiro: -CAR_L * 0.44,
    });

    if (fumacaRef.current) {
      const meshFumaca = fumacaRef.current;
      for (let i = 0; i < poolFumaca.itens.length; i++) {
        const f = poolFumaca.itens[i];
        if (!f.ativa) {
          _dummyRastro.position.set(0, -100, 0);
          _dummyRastro.scale.set(0, 0, 0);
        } else {
          const esc = escalaParticulaFumaca(f.idade, f.vidaMax, f.escalaMax);
          _dummyRastro.position.set(f.x, f.y, f.z);
          _dummyRastro.rotation.set(0, 0, 0);
          _dummyRastro.scale.setScalar(esc);
        }
        _dummyRastro.updateMatrix();
        meshFumaca.setMatrixAt(i, _dummyRastro.matrix);
      }
      meshFumaca.instanceMatrix.needsUpdate = true;
    }

    // 7. Motor suave (Web Audio API, respeita preferencias.sons, Modo Tranquilo e fala do Órbi)
    atualizarMotorSuave({
      vF,
      vMax: V_MAX,
      acelerando: Boolean(input.current.up || input.current.down),
      intensidadeDrift: Math.min(1, drift.intensidade + boost.intensidadeBoost * 0.65),
      pausado: false,
    });
  });

  return (
    <>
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

      {/* Carro do Órbi — acabamento premium Three.js (chanfro, clearcoat e Órbi vivo) */}
      <group ref={carroGroupRef}>
        {/* Sombra de contato colada embaixo do chassi para firmar no asfalto */}
        <mesh position={[0, -CAR_H / 2 + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[CAR_W * 1.16, CAR_L * 1.12]} />
          <meshBasicMaterial
            color={PALETA3D.contorno}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>

        <group ref={bodyRef}>
          {/* Chassi chanfrado com verniz de brinquedo (clearcoat) */}
          <mesh geometry={geoChassi}>
            <meshPhysicalMaterial
              color={corCorpo}
              roughness={0.34}
              metalness={0.04}
              clearcoat={0.55}
              clearcoatRoughness={0.25}
            />
          </mesh>

          {/* Capô curvo com faixa esportiva creme e emblema de planetinha */}
          <group position={[0, CAR_H * 0.44, CAR_L * 0.25]} rotation={[0.08, 0, 0]}>
            <mesh geometry={geoCapo}>
              <meshPhysicalMaterial
                color={corCorpo}
                roughness={0.32}
                clearcoat={0.6}
                clearcoatRoughness={0.22}
              />
            </mesh>
            <mesh position={[0, 0.115, 0]}>
              <boxGeometry args={[0.36, 0.025, CAR_L * 0.32]} />
              <meshStandardMaterial color={TINTAS.paper} roughness={0.48} />
            </mesh>
            <group position={[0, 0.16, CAR_L * 0.04]}>
              <mesh>
                <sphereGeometry args={[0.135, 12, 12]} />
                <meshStandardMaterial color={TINTAS.sun} roughness={0.35} />
              </mesh>
              <mesh rotation={[Math.PI / 2 - 0.25, 0, 0.2]}>
                <torusGeometry args={[0.21, 0.026, 8, 18]} />
                <meshBasicMaterial color={PALETA3D.contorno} />
              </mesh>
            </group>
          </group>

          {/* Deck traseiro com faixa creme */}
          <group position={[0, CAR_H * 0.44, -CAR_L * 0.34]}>
            <mesh>
              <boxGeometry args={[CAR_W * 0.86, 0.18, CAR_L * 0.24]} />
              <meshPhysicalMaterial
                color={corCorpo}
                roughness={0.36}
                clearcoat={0.5}
                clearcoatRoughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0.096, 0]}>
              <boxGeometry args={[0.36, 0.025, CAR_L * 0.2]} />
              <meshStandardMaterial color={TINTAS.paper} roughness={0.48} />
            </mesh>
          </group>

          {/* Para-lamas arredondados emoldurando as 4 rodas */}
          {POS_RODAS.map((r, i) => (
            <mesh
              key={'plama-' + i}
              position={[r.lado * (CAR_W * 0.5 + 0.04), 0.06, r.pos[2]]}
            >
              <boxGeometry args={[0.22, 0.26, WHEEL_R * 2.15]} />
              <meshPhysicalMaterial color={corCorpo} roughness={0.36} clearcoat={0.45} />
            </mesh>
          ))}

          {/* Para-choques dianteiro e traseiro limpos */}
          <mesh position={[0, -CAR_H * 0.25, CAR_L / 2 + 0.08]}>
            <boxGeometry args={[CAR_W * 0.9, 0.22, 0.16]} />
            <meshStandardMaterial color={TINTAS.paper} roughness={0.48} />
          </mesh>
          <mesh position={[0, -CAR_H * 0.25, -CAR_L / 2 - 0.08]}>
            <boxGeometry args={[CAR_W * 0.9, 0.22, 0.16]} />
            <meshStandardMaterial color={TINTAS.paper} roughness={0.48} />
          </mesh>

          {/* Faróis dianteiros redondos */}
          {[-0.6, 0.6].map((fx) => (
            <group key={'farol-' + fx} position={[fx, 0.14, CAR_L / 2 + 0.04]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.23, 0.23, 0.08, 16]} />
                <meshBasicMaterial color={PALETA3D.contorno} />
              </mesh>
              <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 0.06, 16]} />
                <meshStandardMaterial
                  color={PALETA3D.carro.farol}
                  emissive={PALETA3D.carro.farol}
                  emissiveIntensity={luzNoite.emissiveFarol}
                />
              </mesh>
            </group>
          ))}

          {/* Grade frontal */}
          <mesh position={[0, 0.02, CAR_L / 2 + 0.04]}>
            <boxGeometry args={[0.62, 0.14, 0.06]} />
            <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.55} />
          </mesh>

          {/* Cockpit conversível */}
          <group position={[0, CAR_H * 0.45, -0.18]}>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[CAR_W * 0.78, 0.12, CAR_L * 0.40]} />
              <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.24, -0.52]}>
              <boxGeometry args={[CAR_W * 0.72, 0.34, 0.2]} />
              <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.24, 0.62]}>
              <boxGeometry args={[CAR_W * 0.76, 0.22, 0.24]} />
              <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.38, 0.44]} rotation={[0.6, 0, 0]}>
              <torusGeometry args={[0.18, 0.042, 8, 16]} />
              <meshStandardMaterial color={TINTAS.ink} roughness={0.5} />
            </mesh>

            {/* Para-brisa inclinado com vidro translúcido */}
            <group position={[0, 0.48, 0.64]} rotation={[-0.45, 0, 0]}>
              <mesh>
                <boxGeometry args={[CAR_W * 0.82, 0.44, 0.05]} />
                <meshBasicMaterial color={PALETA3D.contorno} />
              </mesh>
              <mesh position={[0, 0, 0.01]}>
                <boxGeometry args={[CAR_W * 0.73, 0.35, 0.06]} />
                <meshStandardMaterial
                  color="#D9F4FF"
                  transparent
                  opacity={0.64}
                  roughness={0.16}
                />
              </mesh>
            </group>

            {/* Retrovisores laterais redondinhos */}
            {[-1, 1].map((lado) => (
              <group key={'retro-' + lado} position={[lado * (CAR_W * 0.54), 0.36, 0.56]}>
                <mesh>
                  <sphereGeometry args={[0.13, 12, 12]} />
                  <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
                </mesh>
                <mesh>
                  <sphereGeometry args={[0.105, 12, 12]} />
                  <meshPhysicalMaterial color={corCorpo} roughness={0.35} clearcoat={0.5} />
                </mesh>
              </group>
            ))}

            {/* Arco traseiro (santo-antônio) na cor do carro */}
            <mesh position={[0, 0.34, -0.64]}>
              <torusGeometry args={[CAR_W * 0.38, 0.095, 8, 18, Math.PI]} />
              <meshPhysicalMaterial color={corCorpo} roughness={0.36} clearcoat={0.5} />
            </mesh>

            {/* ÓRBI DIRIGINDO — vira o olhar nas curvas e balança a antena */}
            <group position={[0, 0.24, -0.06]}>
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.24, 0.28, 0.34, 12]} />
                <meshStandardMaterial color={TINTAS.white} roughness={0.38} />
              </mesh>
              <group ref={cabecaOrbiRef} position={[0, 0.52, 0.02]}>
                <mesh>
                  <sphereGeometry args={[0.37, 16, 14]} />
                  <meshBasicMaterial color={PALETA3D.contorno} side={THREE.BackSide} />
                </mesh>
                <mesh>
                  <sphereGeometry args={[0.33, 16, 14]} />
                  <meshStandardMaterial color={TINTAS.white} roughness={0.32} />
                </mesh>
                <mesh position={[0, 0.02, 0.22]}>
                  <boxGeometry args={[0.42, 0.24, 0.18]} />
                  <meshStandardMaterial color={TINTAS.blueSoft} roughness={0.2} />
                </mesh>
                {[-0.1, 0.1].map((ox) => (
                  <mesh key={'olho-' + ox} position={[ox, 0.03, 0.32]}>
                    <sphereGeometry args={[0.04, 8, 8]} />
                    <meshBasicMaterial color={PALETA3D.contorno} />
                  </mesh>
                ))}
                <group ref={antenaRef} position={[0, 0.33, 0]}>
                  <mesh position={[0, 0.06, 0]}>
                    <cylinderGeometry args={[0.028, 0.028, 0.14, 8]} />
                    <meshBasicMaterial color={PALETA3D.contorno} />
                  </mesh>
                  <mesh position={[0, 0.16, 0]}>
                    <sphereGeometry args={[0.085, 12, 12]} />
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
          </group>

          {/* Recompensa permanente da aventura do parque — no teto traseiro */}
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
                <cylinderGeometry args={[0.17, 0.17, 0.07, 14]} />
                <meshStandardMaterial
                  ref={(el) => { freioMatRefs.current[idx] = el; }}
                  color={TINTAS.coralDeep}
                  emissive={TINTAS.coralDeep}
                  emissiveIntensity={luzNoite.ativa ? 0.75 : 0.12}
                />
              </mesh>
              <mesh position={[idx === 0 ? 0.24 : -0.24, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.07, 12]} />
                <meshStandardMaterial
                  ref={(el) => { reMatRefs.current[idx] = el; }}
                  color={TINTAS.white}
                  emissive={TINTAS.white}
                  emissiveIntensity={0.05}
                />
              </mesh>
            </group>
          ))}

          {/* Mini-propulsores traseiros espaciais */}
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
              <mesh
                ref={(el) => { haloPropRefs.current[idx] = el; }}
                position={[0, 0, -0.16]}
                visible={false}
              >
                <planeGeometry args={[0.52, 0.52]} />
                <meshBasicMaterial
                  map={texLuzAgua}
                  color={TINTAS.sky}
                  transparent
                  opacity={0}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Nuvenzinhas discretas atrás das rodas traseiras em curvas fechadas/drift */}
        {[-0.68, 0.68].map((px, idx) => (
          <mesh
            key={'poeira-' + idx}
            ref={(el) => { poeiraRefs.current[idx] = el; }}
            visible={false}
            position={[px, -CAR_H / 2 + 0.16, -CAR_L * 0.48]}
          >
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshBasicMaterial color={TINTAS.white} transparent opacity={0.55} depthWrite={false} />
          </mesh>
        ))}

        {/* Feixes duplos suaves dos faróis no asfalto durante entardecer e noite */}
        {luzNoite.ativa && (
          <group position={[0, -CAR_H / 2 + 0.06, CAR_L / 2 + 2.9]}>
            {[-0.56, 0.56].map((fx) => (
              <mesh key={'feixe-' + fx} position={[fx, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <coneGeometry args={[1.22, 5.8, 12]} />
                <meshBasicMaterial
                  color={PALETA3D.carro.farol}
                  map={texLuzQuente || null}
                  transparent
                  opacity={luzNoite.opacidadeFarol}
                  depthWrite={false}
                />
              </mesh>
            ))}
          </group>
        )}

        {/* Halos suaves de freio e ré atrás do carro */}
        {[-0.64, 0.64].map((lx, idx) => (
          <group key={'halo-lant-' + lx} position={[lx, -CAR_H / 2 + 0.05, -CAR_L / 2 - 0.55]}>
            <mesh
              ref={(el) => { haloFreioRefs.current[idx] = el; }}
              visible={false}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[1.35, 1.35]} />
              <meshBasicMaterial
                color={TINTAS.coralDeep}
                map={texLuzQuente || null}
                transparent
                opacity={0}
                depthWrite={false}
              />
            </mesh>
            <mesh
              ref={(el) => { haloReRefs.current[idx] = el; }}
              visible={false}
              position={[0, 0.005, -0.25]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[1.05, 1.05]} />
              <meshBasicMaterial
                color={texLuzAgua ? TINTAS.white : TINTAS.white}
                map={texLuzAgua || texLuzQuente || null}
                transparent
                opacity={0}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}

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

    {/* Marcas de pneu no asfalto e fumaça solta no espaço do mundo (InstancedMesh) */}
    <instancedMesh
      ref={marcasRef}
      args={[geoMarcaPneu, undefined, CAPACIDADE_MARCAS]}
      frustumCulled={false}
      renderOrder={2}
    >
      <meshBasicMaterial
        color={PALETA3D.contorno}
        transparent
        opacity={0.56}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-4}
      />
    </instancedMesh>
    <instancedMesh
      ref={fumacaRef}
      args={[geoFumacaDrift, undefined, CAPACIDADE_FUMACA]}
      frustumCulled={false}
    >
      <meshBasicMaterial
        color={TINTAS.white}
        transparent
        opacity={0.52}
        depthWrite={false}
      />
    </instancedMesh>
    </>
  );
}
