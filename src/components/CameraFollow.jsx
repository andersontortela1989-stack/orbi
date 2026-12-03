import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { calcularZoomViewport, aparelhoDeToque } from '../ui/responsive.js';
import { CAMERA_2_5D, perfilVisual } from '../visual/world-style.js';
import { avancarFocoCamera, criarEstadoCamera } from '../visual/camera-suave.js';
import { avancarEstadoPasseio, criarEstadoPasseio } from '../visual/camera-passeio.js';
import { useModoCamera } from '../visual/modo-camera-store.js';
import { useGame } from '../store/useGame.js';

const ehToque = aparelhoDeToque;

/** Zoom inicial do Canvas para o viewport atual. */
export function zoomDoViewport() {
  if (typeof window === 'undefined') return calcularZoomViewport();
  return calcularZoomViewport({
    largura: window.innerWidth,
    altura: window.innerHeight,
    tactil: ehToque(),
  });
}

const OFFSET = new THREE.Vector3(...CAMERA_2_5D.offset);

// Reutilizados a cada frame (zero alocação no hot path).
const _focusPos = new THREE.Vector3();

export function CameraFollow({ targetRef }) {
  const { camera, size } = useThree();
  const preferencias = useGame((s) => s.preferencias);
  const tranquilo = perfilVisual(preferencias).tranquilo;
  const modoCamera = useModoCamera({ tranquilo });
  const modoCameraRef = useRef(modoCamera);
  modoCameraRef.current = modoCamera;
  const tactil = useMemo(() => ehToque(), []);
  const estadoRef = useRef(null);
  if (!estadoRef.current) estadoRef.current = criarEstadoPasseio('cidade');
  const focoRef = useRef(null);
  if (!focoRef.current) focoRef.current = criarEstadoCamera();

  const zoom = useMemo(
    () =>
      calcularZoomViewport({
        largura: size.width,
        altura: size.height,
        tactil,
      }),
    [size.width, size.height, tactil]
  );

  useFrame((_, dt) => {
    const modoEfetivo = modoCameraRef.current;
    const passeio = avancarEstadoPasseio(estadoRef.current, modoEfetivo, dt, { tranquilo });

    const rb = targetRef.current;
    let fatorZoomVel = 1;
    if (rb) {
      const t = rb.translation();
      const v = typeof rb.linvel === 'function' ? rb.linvel() : null;
      const estado = avancarFocoCamera(focoRef.current, t, v, dt, { tranquilo });
      fatorZoomVel = estado.fatorZoomVel ?? 1;

      // Posição e lookAt usam o MESMO foco amortecido: ângulo ortográfico 100% estável.
      _focusPos.set(estado.focoX, CAMERA_2_5D.alvoY + passeio.deltaYAtual, estado.focoZ);
      camera.position.copy(_focusPos).add(OFFSET);
      camera.lookAt(_focusPos);
    }

    const zoomAlvo = zoom * passeio.fatorZoomAtual * fatorZoomVel;
    if (camera.isOrthographicCamera && Math.abs(camera.zoom - zoomAlvo) > 0.0005) {
      camera.zoom = zoomAlvo;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
