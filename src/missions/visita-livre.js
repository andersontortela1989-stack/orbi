/**
 * VISITA LIVRE (Shopping — Fatia 3) — regra pura para abrir chegadas vivas
 * fora da parada ativa do roteiro, sem interromper outras atividades nem
 * alterar a missão em andamento.
 *
 * Sem React, sem Rapier e sem store: testável diretamente em node:test.
 */

import { criarEsperaDaFala } from '../adventure/espera-fala.js';

export const LUGARES_VISITA_LIVRE = Object.freeze(['SHOPPING', 'SÍTIO', 'BOMBEIROS', 'TREM', 'MUSEU', 'AEROPORTO', 'AREA_KIDS', 'ESCOLA', 'PIZZA', 'HOSPITAL', 'PORTO', 'FAROL']);
export const FOCOS_VISITA_LIVRE = Object.freeze(['explorando', 'em_missao']);

/** O lugar pode abrir sua chegada viva espontaneamente fora do roteiro? */
export function ehLugarVisitaLivre(slug) {
  return LUGARES_VISITA_LIVRE.includes(slug);
}

/**
 * Decide se a entrada no sensor pode disparar uma visita livre agora.
 * Respeita o coordenador de atividades (nunca fura carona, painéis, pausa ou
 * aventuras) e evita reabertura em loop enquanto o carro não sair da vaga.
 */
export function podeAbrirVisitaLivre({
  slug,
  foco,
  aventuraAtiva = false,
  chegadaVivaAtiva = false,
  missaoConcluida = false,
  jaNaZona = false,
}) {
  if (!ehLugarVisitaLivre(slug)) return false;
  if (!FOCOS_VISITA_LIVRE.includes(foco)) return false;
  if (aventuraAtiva || chegadaVivaAtiva || missaoConcluida || jaNaZona) {
    return false;
  }
  return true;
}

/**
 * Orquestração pura de uma entrada no ArrivalSensor:
 *  1) Aventura ativa com foco de missão -> encaminha para a aventura.
 *  2) Foco de missão -> tenta concluir a parada ativa do roteiro.
 *  3) Visita livre elegível -> registra o lugar no Caderninho e abre a
 *     chegada viva marcada com `visitaLivre: true`, preservando o roteiro.
 */
export function resolverChegadaSensor(
  slug,
  {
    foco,
    aventuraAtiva = false,
    chegadaVivaAtiva = false,
    missaoConcluida = false,
    jaNaZona = false,
    enviarEventoAventura,
    processarChegada,
    temChegadaViva,
    registrarDescoberta,
    abrirChegadaViva,
  }
) {
  if (foco === 'em_missao') {
    if (aventuraAtiva) {
      enviarEventoAventura?.({ tipo: 'chegou', lugar: slug });
      return 'aventura';
    }
    if (processarChegada?.(slug)) {
      return 'missao';
    }
  }

  if (
    podeAbrirVisitaLivre({
      slug,
      foco,
      aventuraAtiva,
      chegadaVivaAtiva,
      missaoConcluida,
      jaNaZona,
    }) &&
    temChegadaViva?.(slug)
  ) {
    registrarDescoberta?.('lugares', slug);
    const abriu = abrirChegadaViva?.(slug, { visitaLivre: true });
    return abriu === false ? 'ignorado' : 'visita_livre';
  }

  return 'ignorado';
}

/**
 * Fechamento da ChegadaVivaPanel:
 *  - chegada de missão do roteiro -> fecha e avança para a próxima parada;
 *  - visita livre -> apenas fecha, preservando a parada ativa intacta.
 */
export function finalizarChegadaViva(
  pergunta,
  { fecharChegadaViva, proximaMissao }
) {
  fecharChegadaViva();
  if (pergunta?.visitaLivre) {
    return 'visita_livre';
  }
  proximaMissao();
  return 'proxima_missao';
}

/**
 * Narra a frase final da chegada viva (acerto ou revelacao) e so fecha o
 * painel quando a voz termina — evitando que o calar() do coordenador corte
 * explicacoes mais longas (Shopping e Sitio) aos 2,2 s.
 */
export function encerrarChegadaVivaAposFala({
  texto,
  falar,
  aoFechar,
  minimoMs = 2200,
  limiteMs = 9000,
  posFalaMs = 0,
  relogio,
}) {
  const espera = criarEsperaDaFala({
    minimoMs,
    limiteMs,
    posFalaMs,
    aoAvancar: () => aoFechar(),
    ...(relogio ? { relogio } : {}),
  });

  const falou = Boolean(
    texto &&
      falar(texto, {
        interrupt: true,
        onEnd: (ev) =>
          espera.falaTerminou(ev?.type === 'error' ? 'erro' : 'fim_da_fala'),
      })
  );
  if (!falou) {
    espera.falaTerminou('sem_voz');
  }

  return espera;
}

/**
 * Narra a comemoração de chegada na parada e só libera o pós-chegada
 * (abrir Chegada Viva, convite da Horta ou próxima missão) depois que a
 * frase terminar por completo — evitando que o calar() do coordenador corte
 * a chegada no meio.
 */
export function celebrarChegadaAposFala({
  texto,
  falar,
  aoConcluir,
  minimoMs = 2200,
  limiteMs = 9000,
  posFalaMs = 250,
  relogio,
}) {
  const espera = criarEsperaDaFala({
    minimoMs,
    limiteMs,
    posFalaMs,
    aoAvancar: () => aoConcluir(),
    ...(relogio ? { relogio } : {}),
  });

  const falou = Boolean(
    texto &&
      falar(texto, {
        interrupt: true,
        onEnd: (ev) =>
          espera.falaTerminou(ev?.type === 'error' ? 'erro' : 'fim_da_fala'),
      })
  );
  if (!falou) {
    espera.falaTerminou('sem_voz');
  }

  return espera;
}
