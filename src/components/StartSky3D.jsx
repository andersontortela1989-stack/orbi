import { useEffect, useRef } from 'react';

/**
 * Diorama 3D progressivo da tela inicial (Bloco 10).
 * Carrega apenas 'three' de forma dinâmica após o primeiro paint — nunca pesa
 * no carregamento inicial nem puxa o Rapier. Desliga automaticamente no modo
 * Conforto / Sem Animações / Poucos Detalhes ou prefers-reduced-motion.
 */
export function StartSky3D({ ativo = true }) {
  const hostRef = useRef(null);

  useEffect(() => {
    if (!ativo || typeof window === 'undefined') return undefined;
    const reduz =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduz) return undefined;

    let cancelado = false;
    let frameId = 0;
    let renderer = null;
    let onResize = null;
    let onPointer = null;
    let onVisibility = null;
    const descartaveis = [];

    const timer = window.setTimeout(async () => {
      if (cancelado || !hostRef.current) return;
      try {
        const THREE = await import('three');
        if (cancelado || !hostRef.current) return;

        const container = hostRef.current;
        const width = Math.max(container.clientWidth || window.innerWidth, 1);
        const height = Math.max(container.clientHeight || window.innerHeight, 1);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
        camera.position.set(0, 0.4, 16);

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        // Iluminação aconchegante de crepúsculo
        const hemi = new THREE.HemisphereLight(0xf6eeff, 0x2c2254, 1.15);
        scene.add(hemi);
        const key = new THREE.DirectionalLight(0xffe7a8, 1.35);
        key.position.set(-8, 10, 10);
        scene.add(key);

        // Campo de estrelas 3D em profundidade calma
        const totalEstrelas = 90;
        const pos = new Float32Array(totalEstrelas * 3);
        const cores = new Float32Array(totalEstrelas * 3);
        const corBranca = new THREE.Color(0xffffff);
        const corSol = new THREE.Color(0xffe49e);
        const corLavanda = new THREE.Color(0xdcc8ff);
        const paleta = [corBranca, corSol, corLavanda];

        for (let i = 0; i < totalEstrelas; i += 1) {
          pos[i * 3] = (Math.random() - 0.5) * 34;
          pos[i * 3 + 1] = (Math.random() - 0.25) * 16;
          pos[i * 3 + 2] = -4 - Math.random() * 18;
          const c = paleta[i % paleta.length];
          cores[i * 3] = c.r;
          cores[i * 3 + 1] = c.g;
          cores[i * 3 + 2] = c.b;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        starGeo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
        const starMat = new THREE.PointsMaterial({
          size: 0.18,
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        });
        const stars = new THREE.Points(starGeo, starMat);
        scene.add(stars);
        descartaveis.push(starGeo, starMat);

        // Planeta anelado 3D estilizado (canto superior direito distante)
        const planetaGrupo = new THREE.Group();
        planetaGrupo.position.set(8.8, 3.6, -7.5);
        const esferaGeo = new THREE.SphereGeometry(1.35, 24, 24);
        const esferaMat = new THREE.MeshStandardMaterial({
          color: 0xffc53d,
          roughness: 0.55,
          metalness: 0.08,
        });
        const esfera = new THREE.Mesh(esferaGeo, esferaMat);
        planetaGrupo.add(esfera);

        const anelGeo = new THREE.TorusGeometry(2.05, 0.14, 12, 48);
        const anelMat = new THREE.MeshStandardMaterial({
          color: 0xd9c6ff,
          roughness: 0.45,
          metalness: 0.1,
        });
        const anel = new THREE.Mesh(anelGeo, anelMat);
        anel.rotation.set(Math.PI * 0.42, 0.22, -0.3);
        planetaGrupo.add(anel);
        scene.add(planetaGrupo);
        descartaveis.push(esferaGeo, esferaMat, anelGeo, anelMat);

        // Mini nave 3D do Órbi em órbita lenta (canto esquerdo)
        const naveGrupo = new THREE.Group();
        naveGrupo.position.set(-9.2, 2.3, -6.5);
        const corpoGeo = new THREE.CylinderGeometry(0.28, 0.42, 1.05, 16);
        const corpoMat = new THREE.MeshStandardMaterial({ color: 0xf4f6ff, roughness: 0.4 });
        const corpo = new THREE.Mesh(corpoGeo, corpoMat);
        naveGrupo.add(corpo);

        const pontaGeo = new THREE.ConeGeometry(0.28, 0.45, 16);
        const pontaMat = new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.45 });
        const ponta = new THREE.Mesh(pontaGeo, pontaMat);
        ponta.position.y = 0.74;
        naveGrupo.add(ponta);

        const janelaGeo = new THREE.SphereGeometry(0.16, 14, 14);
        const janelaMat = new THREE.MeshStandardMaterial({
          color: 0x7fd4ff,
          emissive: 0x2a6a99,
          emissiveIntensity: 0.45,
        });
        const janela = new THREE.Mesh(janelaGeo, janelaMat);
        janela.position.set(0, 0.12, 0.28);
        naveGrupo.add(janela);

        naveGrupo.rotation.z = -0.32;
        scene.add(naveGrupo);
        descartaveis.push(corpoGeo, corpoMat, pontaGeo, pontaMat, janelaGeo, janelaMat);

        let alvoX = 0;
        let alvoY = 0;
        let pausado = document.hidden;
        const inicio = performance.now();

        onPointer = (ev) => {
          if (ev.pointerType && ev.pointerType !== 'mouse') return;
          alvoX = ((ev.clientX / window.innerWidth) - 0.5) * 0.9;
          alvoY = ((ev.clientY / window.innerHeight) - 0.5) * -0.5;
        };

        onResize = () => {
          if (!renderer || !hostRef.current) return;
          const w = Math.max(hostRef.current.clientWidth || window.innerWidth, 1);
          const h = Math.max(hostRef.current.clientHeight || window.innerHeight, 1);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };

        onVisibility = () => {
          pausado = document.hidden;
        };

        window.addEventListener('pointermove', onPointer, { passive: true });
        window.addEventListener('resize', onResize);
        document.addEventListener('visibilitychange', onVisibility);

        const animar = (agora) => {
          frameId = window.requestAnimationFrame(animar);
          if (pausado) return;
          const t = (agora - inicio) * 0.001;

          camera.position.x += (alvoX - camera.position.x) * 0.03;
          camera.position.y += (0.4 + alvoY - camera.position.y) * 0.03;
          camera.lookAt(0, 0, -6);

          stars.rotation.y = t * 0.014;
          planetaGrupo.rotation.y = t * 0.14;
          planetaGrupo.position.y = 3.6 + Math.sin(t * 0.55) * 0.22;

          naveGrupo.position.y = 2.3 + Math.sin(t * 0.8 + 1.1) * 0.35;
          naveGrupo.rotation.y = Math.sin(t * 0.5) * 0.35;

          renderer.render(scene, camera);
        };

        frameId = window.requestAnimationFrame(animar);
      } catch {
        // Sem WebGL: a camada CSS/SVG full-bleed já entrega a capa completa.
      }
    }, 250);

    return () => {
      cancelado = true;
      window.clearTimeout(timer);
      if (frameId) window.cancelAnimationFrame(frameId);
      if (onPointer) window.removeEventListener('pointermove', onPointer);
      if (onResize) window.removeEventListener('resize', onResize);
      if (onVisibility) document.removeEventListener('visibilitychange', onVisibility);
      for (const item of descartaveis) item.dispose?.();
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };
  }, [ativo]);

  if (!ativo) return null;
  return <div ref={hostRef} className="start-sky-3d" aria-hidden="true" />;
}
