import { useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { PALETA3D, TINTAS } from '../brand/paleta3d.js';
import { useCeuId } from '../ceu.js';
import { iluminacaoNoturna } from '../visual/iluminacao-noturna.js';
import { useGame } from '../store/useGame.js';
import { coordenadorAtividade } from '../activity/index.js';
import { falar } from '../audio/voz.js';
import { NAVE_POS, NAVE_RAIO_ZONA, falaChegadaNave } from '../city/nave.js';

const COOLDOWN_FALA_MS = 12000;

/**
 * NAVE DO ÓRBI — marco físico da história na cidade 3D.
 * Estacionada em um cantinho calmo ao sul-oeste do Centro.
 * Ao encostar com o carro, o Órbi comenta o pouso e libera o adesivo no Caderninho.
 */
export function NaveOrbi() {
  const ultimaFalaRef = useRef(0);
  const ceuId = useCeuId();
  const tranquilo = useGame((s) => s.preferencias.modoTranquilo);
  const luzNoite = iluminacaoNoturna(ceuId, { tranquilo });

  const aoEntrar = () => {
    const estado = useGame.getState();
    const jaConhecia = Boolean(estado.descobertas?.objetos?.includes('nave-do-orbi'));
    estado.registrarDescoberta('objetos', 'nave-do-orbi');

    if (!coordenadorAtividade.estado().mundo) return;

    const agora = Date.now();
    if (agora - ultimaFalaRef.current < COOLDOWN_FALA_MS) return;
    ultimaFalaRef.current = agora;

    falar(falaChegadaNave(jaConhecia), { interrupt: true });
  };

  return (
    <group position={[NAVE_POS[0], 0, NAVE_POS[1]]}>
      {/* Clareira suave de pouso no chão */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.2, 24]} />
        <meshStandardMaterial color={TINTAS.violetDeep} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.4, 24]} />
        <meshStandardMaterial color={PALETA3D.chaoParque} roughness={0.9} />
      </mesh>
      {/* Marca circular onde a nave pousou */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.6, 2.35, 24]} />
        <meshBasicMaterial color={TINTAS.sun} transparent opacity={0.45} />
      </mesh>

      {/* Colisor sólido da base da nave */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.8, 3.0, 1.8]} position={[0, 3.0, 0]} />
      </RigidBody>

      {/* Sensor de aproximação: registra descoberta e dispara a fala do Órbi */}
      <RigidBody type="fixed" colliders={false} sensor onIntersectionEnter={aoEntrar}>
        <CuboidCollider args={[NAVE_RAIO_ZONA, 2.2, NAVE_RAIO_ZONA]} position={[0, 1.8, 0]} />
      </RigidBody>

      {/* Foguetinho do Órbi — mesmo acabamento de brinquedo premium (clearcoat) */}
      <group position={[0, 0.2, 0]} rotation={[0.05, 0.45, -0.04]}>
        {/* Base do propulsor */}
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.95, 1.25, 0.75, 16]} />
          <meshStandardMaterial color={PALETA3D.carro.cabine} roughness={0.5} />
        </mesh>

        {/* Corpo principal branco com verniz */}
        <mesh position={[0, 2.35, 0]}>
          <cylinderGeometry args={[1.15, 1.35, 3.2, 20]} />
          <meshPhysicalMaterial
            color={TINTAS.white}
            roughness={0.3}
            clearcoat={0.55}
            clearcoatRoughness={0.22}
          />
        </mesh>

        {/* Faixa coral decorativa */}
        <mesh position={[0, 3.55, 0]}>
          <cylinderGeometry args={[1.18, 1.22, 0.42, 20]} />
          <meshPhysicalMaterial color={TINTAS.coral} roughness={0.34} clearcoat={0.5} />
        </mesh>

        {/* Nariz arredondado */}
        <mesh position={[0, 4.35, 0]}>
          <coneGeometry args={[1.15, 1.5, 20]} />
          <meshPhysicalMaterial color={TINTAS.coral} roughness={0.34} clearcoat={0.55} />
        </mesh>

        {/* Pontinha amarela que brilha à noite */}
        <mesh position={[0, 5.2, 0]}>
          <sphereGeometry args={[0.26, 14, 14]} />
          <meshStandardMaterial
            color={TINTAS.sun}
            emissive={TINTAS.sun}
            emissiveIntensity={luzNoite.ativa ? 1.25 : 0.3}
            roughness={0.3}
          />
        </mesh>

        {/* Janelinha redonda azul-céu com aro navy */}
        <group position={[0, 2.45, 1.24]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.58, 0.58, 0.14, 18]} />
            <meshBasicMaterial color={PALETA3D.contorno} />
          </mesh>
          <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.1, 18]} />
            <meshStandardMaterial
              color={TINTAS.sky}
              emissive={TINTAS.sky}
              emissiveIntensity={luzNoite.ativa ? 0.85 : 0.15}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* 3 aletas coral firmando o foguete no chão */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, idx) => (
          <group key={idx} rotation={[0, ang, 0]}>
            <mesh position={[1.45, 0.9, 0]} rotation={[0, 0, -0.35]}>
              <boxGeometry args={[0.9, 1.65, 0.24]} />
              <meshPhysicalMaterial color={TINTAS.coral} roughness={0.36} clearcoat={0.45} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
