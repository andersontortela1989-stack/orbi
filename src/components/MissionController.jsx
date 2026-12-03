import { useEffect, useRef } from 'react';
import { useGame } from '../store/useGame.js';
import { nomeParaVoz } from '../audio/voz.js';
import { coordenadorAtividade, falarDaAtividade } from '../activity/index.js';
import { useActivity, useRegistrarAtividade } from '../activity/useActivity.js';
import { somSucesso } from '../audio/sons.js';
import {
  frasesDaMissao,
  chaveDaMissao,
  temChegadaViva,
} from '../missions/missoes.js';
import { useAdventure } from '../adventure/useAdventure.js';
import { aventuraAtiva as aventuraEstaAtiva } from '../adventure/runtime.js';
import { conviteHortaDaSessao } from '../adventure/convites.js';
import { resolverPosChegada } from '../missions/chegada-ordem.js';
import { celebrarChegadaAposFala } from '../missions/visita-livre.js';
import { podePedirProxima } from '../missions/roteiro.js';
import { marcar } from '../perf/sonda.js';
import { useMarcarTroca } from '../perf/useMarcarTroca.js';

// === Tempos de orquestração — afináveis ===
const CELEBRACAO_MS         = 2200; // tempo mínimo de celebração na chegada
const CELEBRACAO_LIMITE_MS  = 9000; // teto de segurança se o browser não disparar onend
const PRIMEIRA_NARRACAO_MS  = 1900; // delay após 1ª interação (deixa a saudação tocar)
const NOVA_MISSAO_NARRACAO_MS = 250; // pequeno respiro entre voz de chegada e nova
const REDICA_BUSCA_MS       = 45000; // re-dica única da busca (Frente 5)

// Comemoração ESPECIAL com o nome da criança a cada N chegadas — parcimônia
// (adendo de narrativa: o nome em toda frase vira ruído).
const CHEGADAS_POR_ESPECIAL = 4;

/**
 * Orquestra o ciclo de missões do roteiro "Um dia do Órbi" (fatia R1):
 *  1) Boot: começa o roteiro uma única vez por sessão — retoma a missão salva
 *     se ela for de uma parada, senão começa na parada 1 (regra em
 *     missions/roteiro.js, inicioDoRoteiro).
 *  2) Primeira interação: destrava o speechSynthesis (autoplay policy) e narra
 *     a missão atual depois da saudação ("Bem-vindo ao Órbi").
 *  3) Quando a missão muda, narra o novo pedido. A identidade da missão é a
 *     `chaveDaMissao` (destino no GPS; animal em Ciências — lá o destino é
 *     sempre VET e não diferenciaria).
 *  4) Quando a missão é concluída: somSucesso + voz comemorando, e depois
 *     de CELEBRACAO_MS pede a próxima parada (proximaMissao).
 *     EXCEÇÃO: destino com CHEGADA VIVA (ex.: ZOO) abre a
 *     mini-interação no lugar de avançar — quem fecha o painel é que
 *     chama a próxima missão (uma coisa por vez).
 *
 * Render-less (retorna null). Mantém o JSX da cena 3D limpo.
 */
export function MissionController() {
  const destino = useGame((s) => s.missao?.destino);
  const animal = useGame((s) => s.missao?.animal);
  const concluida = useGame((s) => s.missao?.concluida);
  const tipo = useGame((s) => s.missao?.tipo);
  const aventuraAtiva = useAdventure().ativa;
  const missaoReconhecida =
    tipo === 'gps' || tipo === 'ciencias' || tipo === 'busca';
  // Missão antiga e aventura compartilham a mesma atividade. O registro fica
  // vivo durante a troca para um cleanup não liberar o foco da outra dona.
  useRegistrarAtividade('em_missao', missaoReconhecida || aventuraAtiva);
  const { foco } = useActivity();

  const ultimoNarrado    = useRef(null);
  const ultimoConcluido  = useRef(false);
  const interagiu        = useRef(false);
  const proximaMissaoTO  = useRef(null);
  const esperaCelebracao = useRef(null);
  const proximaPendente  = useRef(false);
  const narrarTO         = useRef(null);
  const chegadas         = useRef(0); // conta chegadas da sessão (p/ especial c/ nome)

  const executarProxima = () => {
    proximaMissaoTO.current = null;
    esperaCelebracao.current = null;
    if (
      !podePedirProxima({
        pendente: proximaPendente.current,
        aventuraAtiva: aventuraEstaAtiva(),
        temFocoMissao: coordenadorAtividade.temFoco('em_missao'),
      })
    ) {
      return;
    }
    proximaPendente.current = false;
    const atual = useGame.getState().missao;
    // Ordem na ESCOLA: na 1ª chegada elegível da sessão, o convite da Horta
    // tem prioridade sobre qualquer pergunta escolar; a pergunta só abre em
    // chegadas posteriores (regra pura em missions/chegada-ordem.js).
    resolverPosChegada(atual, {
      conviteHorta: conviteHortaDaSessao,
      temChegadaViva,
      abrirChegadaViva: useGame.getState().abrirChegadaViva,
      proximaMissao: useGame.getState().proximaMissao,
    });
  };

  // 1) BOOT — começa o roteiro. Só age com a posição ainda nula: o StrictMode
  // roda este efeito duas vezes em desenvolvimento, e a segunda chamada não
  // pode avançar uma parada. Com posição nula, proximaMissao aplica a regra de
  // INÍCIO (retoma a missão salva ou começa na parada 1).
  useEffect(() => {
    if (useGame.getState().roteiroPosicao === null) {
      useGame.getState().proximaMissao();
    }
  }, []);

  // 2) PRIMEIRA INTERAÇÃO — destrava fala e narra missão atual após delay.
  useEffect(() => {
    const onFirst = () => {
      if (interagiu.current) return;
      interagiu.current = true;
      narrarTO.current = setTimeout(() => {
        if (aventuraEstaAtiva()) return;
        const m = useGame.getState().missao;
        const frases = frasesDaMissao(m);
        const chave = chaveDaMissao(m);
        if (frases && !m.concluida && ultimoNarrado.current !== chave) {
          if (falarDaAtividade('em_missao', frases.pedido)) {
            ultimoNarrado.current = chave;
          }
        }
      }, PRIMEIRA_NARRACAO_MS);
    };
    window.addEventListener('keydown', onFirst, { once: true });
    window.addEventListener('pointerdown', onFirst, { once: true });
    return () => {
      window.removeEventListener('keydown', onFirst);
      window.removeEventListener('pointerdown', onFirst);
    };
  }, []);

  // M1b: marcas para o medidor (só registram com ?medir=1).
  useMarcarTroca(!!concluida, 'missao-concluida');
  useEffect(() => {
    if (destino) marcar('missao-nova');
  }, [destino, animal]);

  // 2b) FIM DA AVENTURA (F1) — aventura e roteiro dividem `em_missao`; o
  // último objetivo da aventura ficaria como a fala que o 🔊 repete. Ao
  // terminar, esquece o "já narrado" para o efeito abaixo dizer de novo o
  // pedido da MESMA parada retomada (e guardá-lo para o 🔊).
  const aventuraAntes = useRef(aventuraAtiva);
  useEffect(() => {
    if (aventuraAntes.current && !aventuraAtiva) ultimoNarrado.current = null;
    aventuraAntes.current = aventuraAtiva;
  }, [aventuraAtiva]);

  // 3) MUDANÇA DE MISSÃO — narra cada nova missão (após 1ª interação).
  useEffect(() => {
    if (aventuraAtiva) return;
    if (!destino || concluida) return;
    if (!interagiu.current) return; // 1ª missão é narrada pelo efeito acima
    const chave = chaveDaMissao(useGame.getState().missao);
    if (ultimoNarrado.current === chave) return;
    const id = setTimeout(() => {
      const m = useGame.getState().missao;
      const frases = frasesDaMissao(m);
      if (frases && chaveDaMissao(m) === chave && !m.concluida) {
        if (falarDaAtividade('em_missao', frases.pedido)) {
          ultimoNarrado.current = chave;
        }
      }
    }, NOVA_MISSAO_NARRACAO_MS);
    return () => clearTimeout(id);
  }, [destino, animal, concluida, foco, aventuraAtiva]);

  // 3b) RE-DICA da BUSCA (Frente 5) — se a busca segue aberta após 45s,
  // a voz repete a MESMA pista UMA única vez (previsível, sem escalada;
  // o banner já é a dica visual permanente). NADA punitivo: depois da
  // re-dica, silêncio — a missão espera o tempo que precisar. O timer
  // limpa sozinho na conclusão/troca (deps + cleanup).
  useEffect(() => {
    if (aventuraAtiva) return;
    if (concluida || !destino || foco !== 'em_missao') return;
    if (useGame.getState().missao?.tipo !== 'busca') return;
    const id = setTimeout(() => {
      const m = useGame.getState().missao;
      const frases = frasesDaMissao(m);
      if (m?.tipo === 'busca' && m.destino === destino && !m.concluida && frases) {
        falarDaAtividade('em_missao', frases.pedido);
      }
    }, REDICA_BUSCA_MS);
    return () => clearTimeout(id);
  }, [destino, concluida, foco, aventuraAtiva]);

  // 4) CONCLUÍDA — som + voz + agenda nova missão.
  useEffect(() => {
    if (aventuraAtiva) return;
    if (concluida && !ultimoConcluido.current) {
      somSucesso();
      const m = useGame.getState().missao;
      let frase = '';
      if (m?.destino) {
        chegadas.current += 1;
        frase = frasesDaMissao(m)?.chegada || 'Uau! Chegamos!';
        // de vez em quando a comemoração chama a criança pelo nome — ela é quem
        // guia o Órbi (frase neutra: serve pra menino e menina)
        const nome = useGame.getState().nome;
        if (nome && chegadas.current % CHEGADAS_POR_ESPECIAL === 0) {
          frase += ` Você guia muito bem, ${nomeParaVoz(nome)}!`;
        }
      }
      clearTimeout(proximaMissaoTO.current);
      proximaMissaoTO.current = null;
      esperaCelebracao.current?.cancelar();
      proximaPendente.current = true;
      esperaCelebracao.current = celebrarChegadaAposFala({
        texto: frase,
        falar: (texto, opts) => falarDaAtividade('em_missao', texto, opts),
        aoConcluir: executarProxima,
        minimoMs: CELEBRACAO_MS,
        limiteMs: CELEBRACAO_LIMITE_MS,
        posFalaMs: NOVA_MISSAO_NARRACAO_MS,
      });
    }
    if (!concluida) {
      proximaPendente.current = false;
      clearTimeout(proximaMissaoTO.current);
      proximaMissaoTO.current = null;
      esperaCelebracao.current?.cancelar();
      esperaCelebracao.current = null;
    }
    ultimoConcluido.current = !!concluida;
  }, [concluida, aventuraAtiva]);

  // Se carona/painel tomou o foco durante a celebração, o timer para. A
  // próxima missão só nasce quando `em_missao` voltar ao topo.
  useEffect(() => {
    if (foco !== 'em_missao' || aventuraAtiva) {
      clearTimeout(proximaMissaoTO.current);
      proximaMissaoTO.current = null;
      esperaCelebracao.current?.cancelar();
      esperaCelebracao.current = null;
      return;
    }
    if (concluida && proximaPendente.current && !proximaMissaoTO.current && !esperaCelebracao.current) {
      proximaMissaoTO.current = setTimeout(executarProxima, 250);
    }
  }, [foco, aventuraAtiva, concluida]);

  // Limpeza geral
  useEffect(
    () => () => {
      clearTimeout(proximaMissaoTO.current);
      clearTimeout(narrarTO.current);
      esperaCelebracao.current?.cancelar();
    },
    []
  );

  return null;
}
