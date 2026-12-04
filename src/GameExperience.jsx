import { Suspense, useEffect, useRef, useState } from 'react';
import { useGame } from './store/useGame.js';
import { useAdventure } from './adventure/useAdventure.js';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Stats } from '@react-three/drei';
import { Ceu } from './components/Ceu.jsx';
import { Game } from './components/Game.jsx';
import { HUD } from './components/HUD.jsx';
import { RefuelPanel } from './components/RefuelPanel.jsx';
import { GaragemPanel } from './components/GaragemPanel.jsx';
import { ChegadaVivaPanel } from './components/ChegadaVivaPanel.jsx';
import { Caderninho } from './components/Caderninho.jsx';
import { WelcomeVoice } from './components/WelcomeVoice.jsx';
import { MissionController } from './components/MissionController.jsx';
import { zoomDoViewport } from './components/CameraFollow.jsx';
import { OrbiCompanion } from './components/OrbiCompanion.jsx';
import { TouchControls } from './components/TouchControls.jsx';
import { Buzina } from './components/Buzina.jsx';
import { OrientationGuard } from './components/OrientationGuard.jsx';
import { AdventureController } from './components/AdventureController.jsx';
import { SensorySettings } from './components/SensorySettings.jsx';
import {
  ColetorDesempenho,
  MedidorDesempenho,
} from './components/MedidorDesempenho.jsx';
import { CAMERA_2_5D } from './visual/world-style.js';
import { instalarProtecaoWebGL } from './visual/contexto-webgl.js';
import { falhaDeCargaSimulada, medicaoAtiva } from './perf/medidor.js';
import { instalarPonteDeTeste } from './perf/ponte-teste.js';
import { aventuraRuntime, enviarEventoAventura, iniciarHortaEscola } from './adventure/runtime.js';

// Lido uma vez, ao carregar o jogo: sem `?medir=1` no endereço, nenhuma peça do
// medidor monta — zero custo para a criança (fatia A3.1a).
const MEDIR =
  typeof window !== 'undefined' && medicaoAtiva(window.location.search);

// R2: `?medir=1&falha=carga` simula a falha desta parte do jogo, para conferir
// a tela de falha de carga (<GameLoading falhou />) sem DevTools.
const FALHA_SIMULADA =
  typeof window !== 'undefined' && falhaDeCargaSimulada(window.location.search);

// Ponte de teste e registro de voz (perf/ponte-teste.js): só com `?medir=1`.
if (MEDIR) {
  instalarPonteDeTeste(window, window.location.search, {
    enviar: enviarEventoAventura,
    iniciarHorta: iniciarHortaEscola,
    estado: () => aventuraRuntime.estado(),
  });
}

/**
 * Fronteira pesada do aplicativo. Este arquivo concentra Three.js, Rapier e
 * toda a simulação; App.jsx o importa de forma dinâmica somente após JOGAR.
 */
function ControlsHint() {
  const aventura = useAdventure();
  const painelAberto = useGame((s) =>
    Boolean(
      s.chegadaViva ||
      s.garagemPerto ||
      s.postoPerto ||
      s.noPosto ||
      s.caderninhoAberto
    )
  );
  if (painelAberto || (aventura.ativa && aventura.painel)) return null;
  return (
    <div className="controls-hint">
      SETAS = DIRIGIR &nbsp;·&nbsp; ESPAÇO = FREIO DE MÃO (DRIFT)
    </div>
  );
}

export default function GameExperience({ onVerHistoria }) {
  if (FALHA_SIMULADA) throw new Error('falha de carga simulada (?medir=1&falha=carga)');
  const [contextoPerdido, setContextoPerdido] = useState(false);
  const limparWebglRef = useRef(null);
  // O canvas ortográfico precisa nascer em paisagem. Uma vez liberado, nunca
  // desmonta ao inclinar o aparelho: o guard cobre a tela sem resetar a física.
  const [canvasLiberado, setCanvasLiberado] = useState(
    () =>
      typeof window === 'undefined' ||
      !window.matchMedia ||
      window.matchMedia('(orientation: landscape)').matches
  );

  // ESPERAR O LAYOUT ASSENTAR — não basta a orientação virar. No celular REAL a
  // rotação é animada, e o evento de orientação chega NO MEIO dela, com o
  // viewport ainda em trânsito. Montar nesse instante congela um enquadramento
  // torto: o mundo abre vazio (só o céu) e NÃO se recupera sozinho — o R3F até
  // corrige o frustum a cada resize, mas o zoom do CameraFollow é calculado uma
  // única vez no mount e reafirmado a cada frame, então nasce errado e fica.
  // Só um F5 em paisagem conserta — foi exatamente o que o gate no aparelho do
  // Heitor mostrou (2026-08-05).
  //
  // Solução: o matchMedia continua sendo o SE; isto é só o QUANDO. Libera
  // quando o tamanho da tela ficar IGUAL em dois frames seguidos. É condição,
  // não temporizador — nada de chutar "300ms" e torcer. Enquanto o tamanho
  // mudar, a checagem se reagenda sozinha, então não existe impasse: qualquer
  // tela que pare de mudar libera, mesmo reportando dimensões estranhas.
  useEffect(() => {
    if (canvasLiberado) return; // trava: já liberou, nada mais a observar
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(orientation: landscape)');

    let rafA = 0;
    let rafB = 0;
    const cancelar = () => {
      cancelAnimationFrame(rafA);
      cancelAnimationFrame(rafB);
    };
    const tentar = () => {
      cancelar();
      if (!mq.matches) return; // retrato: nem começa (zero loop em espera)
      const w = window.innerWidth;
      const h = window.innerHeight;
      rafA = requestAnimationFrame(() => {
        rafB = requestAnimationFrame(() => {
          if (!mq.matches) return;
          if (window.innerWidth === w && window.innerHeight === h) {
            setCanvasLiberado(true); // assentou — só liga; nunca desliga
          } else {
            tentar(); // ainda mudando: recomeça do tamanho novo
          }
        });
      });
    };
    tentar();
    // addEventListener é o moderno; addListener é o fallback (Safari antigo).
    if (mq.addEventListener) mq.addEventListener('change', tentar);
    else mq.addListener(tentar);
    window.addEventListener('resize', tentar);
    window.addEventListener('orientationchange', tentar);
    return () => {
      cancelar();
      if (mq.removeEventListener) mq.removeEventListener('change', tentar);
      else mq.removeListener(tentar);
      window.removeEventListener('resize', tentar);
      window.removeEventListener('orientationchange', tentar);
    };
  }, [canvasLiberado]);

  useEffect(() => () => {
    limparWebglRef.current?.();
    limparWebglRef.current = null;
  }, []);

  if (contextoPerdido) {
    throw new Error('webglcontextlost');
  }

  return (
    <>
      {canvasLiberado && (
        <Canvas
          dpr={[1, 2]}
          orthographic
          camera={{
            zoom: zoomDoViewport(),
            position: [...CAMERA_2_5D.offset],
            near: 0.1,
            far: 500,
          }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            limparWebglRef.current?.();
            limparWebglRef.current = instalarProtecaoWebGL(gl?.domElement, () => {
              setContextoPerdido(true);
            });
          }}
        >
          <Ceu />
          {import.meta.env.DEV && <Stats />}
          {MEDIR && <ColetorDesempenho />}
          <Suspense>
            <Physics gravity={[0, -30, 0]}>
              <Game />
            </Physics>
          </Suspense>
        </Canvas>
      )}

      <HUD />
      <RefuelPanel />
      <GaragemPanel />
      <ChegadaVivaPanel />
      <Caderninho onVerHistoria={onVerHistoria} />
      <SensorySettings variant="game" />
      <TouchControls />
      <ControlsHint />
      <WelcomeVoice />
      <AdventureController />
      <MissionController />
      <OrbiCompanion />
      <Buzina />
      <OrientationGuard />
      {MEDIR && <MedidorDesempenho />}
    </>
  );
}
