import { useEffect } from 'react';
import { OpenPosto } from './OpenPosto.jsx';
import { ZoneSensor } from './ZoneSensor.jsx';
import { useGame } from '../store/useGame.js';
import { POSTO_POS, POSTO_SIZE } from '../city/posto.js';

/**
 * Posto de gasolina (Fatia 5): cobertura aberta, ilhas de bombas, loja de
 * conveniência e totem + sensor de zona (entra/sai) que abre o abastecimento.
 */
export function GasStation() {
  const setPostoPerto = useGame((s) => s.setPostoPerto);

  useEffect(() => () => setPostoPerto(false), [setPostoPerto]);

  return (
    <>
      <OpenPosto floorPos={POSTO_POS} />

      <ZoneSensor
        floorPos={POSTO_POS}
        size={POSTO_SIZE}
        onEnter={() => setPostoPerto(true)}
        onExit={() => setPostoPerto(false)}
      />
    </>
  );
}
