import { useRef } from 'react';
import { ArrivalSensor } from './ArrivalSensor.jsx';
import { marcar } from '../perf/sonda.js';
import { useGame } from '../store/useGame.js';
import { PREDIOS_GPS } from '../missions/destinos.js';
import { SHOPPING_LAYOUT } from '../city/shopping.js';
import { temChegadaViva } from '../missions/chegadas-vivas.js';
import { resolverChegadaSensor } from '../missions/visita-livre.js';
import { coordenadorAtividade } from '../activity/index.js';
import {
  aventuraAtiva,
  enviarEventoAventura,
  iniciarMalaDaViagem,
  iniciarFossilPerdido,
} from '../adventure/runtime.js';
import { tentarAventuraFase2 } from '../adventure/convites.js';

/**
 * Monta um sensor de chegada para cada prédio da cidade e para a Área Kids.
 * Missões do roteiro e aventuras continuam obedecendo o foco `em_missao`.
 * Lugares de visita livre (ex.: SHOPPING, AREA_KIDS) também podem abrir quando
 * o foco está livre, sem interromper outras atividades nem alterar o roteiro.
 */
export function MissionSensors() {
  const dentroDaZona = useRef(new Set());

  const chegou = (slug) => {
    marcar('chegada'); // M1b: só registra com ?medir=1
    const foco = coordenadorAtividade.estado().foco;
    if (foco === 'em_missao') {
      if (aventuraAtiva()) {
        enviarEventoAventura({ tipo: 'chegou', lugar: slug });
        return;
      }
    }
    const estado = useGame.getState();
    if (!aventuraAtiva() && !estado.chegadaViva && !dentroDaZona.current.has(slug)) {
      const iniciou = tentarAventuraFase2(slug, {
        iniciarMala: iniciarMalaDaViagem,
        iniciarFossil: iniciarFossilPerdido,
      });
      if (iniciou) {
        dentroDaZona.current.add(slug);
        return;
      }
    }
    const resultado = resolverChegadaSensor(slug, {
      foco,
      aventuraAtiva: aventuraAtiva(),
      chegadaVivaAtiva: !!estado.chegadaViva,
      missaoConcluida: !!estado.missao?.concluida,
      jaNaZona: dentroDaZona.current.has(slug),
      enviarEventoAventura,
      processarChegada: estado.processarChegada,
      temChegadaViva,
      registrarDescoberta: estado.registrarDescoberta,
      abrirChegadaViva: estado.abrirChegadaViva,
    });
    if (resultado === 'visita_livre') {
      dentroDaZona.current.add(slug);
    }
  };

  const saiu = (slug) => {
    dentroDaZona.current.delete(slug);
  };

  const shopping = PREDIOS_GPS.find((p) => p.slug === 'SHOPPING');
  const areaKidsPos = shopping
    ? [
        shopping.floorPos[0] + SHOPPING_LAYOUT.areaKids.x,
        shopping.floorPos[1] + SHOPPING_LAYOUT.areaKids.z,
      ]
    : null;

  return (
    <>
      {PREDIOS_GPS.map(({ slug, floorPos, size }) => (
        <ArrivalSensor
          key={slug}
          floorPos={floorPos}
          size={size}
          onArrival={() => chegou(slug)}
          onLeave={() => saiu(slug)}
        />
      ))}

      {areaKidsPos && (
        <ArrivalSensor
          key="AREA_KIDS"
          floorPos={areaKidsPos}
          size={[SHOPPING_LAYOUT.areaKids.w - 1.5, 4, SHOPPING_LAYOUT.areaKids.l - 1.5]}
          onArrival={() => chegou('AREA_KIDS')}
          onLeave={() => saiu('AREA_KIDS')}
        />
      )}
    </>
  );
}
