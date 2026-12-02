import { useEffect, useRef, useState } from 'react';
import { useGame } from '../store/useGame.js';
import { falar, pararFala, nomeParaVoz } from '../audio/voz.js';
import { Orbi } from './Orbi.jsx';
import {
  QUADROS_HISTORIA,
  falaRespostaGuia,
  legendaRespostaGuia,
} from '../city/nave.js';

/**
 * INTRO "A CHEGADA" (Bloco 3 — A História do Órbi).
 *
 * 4 quadros narrados pela voz do Órbi:
 *  espaço → pouso na Terra → carrinho conversível → encontro ("você pode ser meu guia?").
 *
 * Regras invioláveis:
 *  - PULAR visível desde o 1º quadro.
 *  - Só toca inteira na 1ª vez (flag introVista); "Ver história" reusa este componente.
 *  - Ritmo calmo: avança por toque/tecla ou sozinho com folga; o último quadro espera a criança.
 *  - CAIXA ALTA na legenda; narração pt-BR sincronizada.
 */

const AUTO_AVANCO_MS = 6000;
const RESPIRO_MS = 800;
const RESPOSTA_FALLBACK_MS = 4500;

const ROCKET_SVG = `
<svg viewBox="0 0 120 168" xmlns="http://www.w3.org/2000/svg">
  <path d="M48 130 Q60 168 72 130 Z" fill="#FFC53D" stroke="#1C2746" stroke-width="5" stroke-linejoin="round"/>
  <path d="M60 8 C82 28 84 72 80 112 L40 112 C36 72 38 28 60 8 Z" fill="#fff" stroke="#1C2746" stroke-width="6"/>
  <path d="M40 94 L20 126 L42 116 Z" fill="#F0623E" stroke="#1C2746" stroke-width="5" stroke-linejoin="round"/>
  <path d="M80 94 L100 126 L78 116 Z" fill="#F0623E" stroke="#1C2746" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="60" cy="56" r="16" fill="#58B6E8" stroke="#1C2746" stroke-width="6"/>
  <circle cx="60" cy="14" r="6" fill="#FFC53D" stroke="#1C2746" stroke-width="4"/>
</svg>`;

const CAR_SVG = `
<svg viewBox="0 0 220 130" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="110" cy="112" rx="82" ry="12" fill="#1C2746" opacity="0.18"/>
  <path d="M32 72 Q36 52 62 52 L148 52 Q182 52 190 74 L190 92 Q190 100 180 100 L40 100 Q30 100 30 90 Z" fill="#F0623E" stroke="#1C2746" stroke-width="6" stroke-linejoin="round"/>
  <path d="M88 52 L106 32 L132 52" fill="#D9F4FF" stroke="#1C2746" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="76" cy="40" r="18" fill="#FFFFFF" stroke="#1C2746" stroke-width="5"/>
  <rect x="66" y="34" width="22" height="11" rx="5" fill="#B9E3FA" stroke="#1C2746" stroke-width="3"/>
  <circle cx="76" cy="16" r="5" fill="#FFC53D" stroke="#1C2746" stroke-width="3"/>
  <circle cx="176" cy="76" r="9" fill="#FFF3B0" stroke="#1C2746" stroke-width="4"/>
  <circle cx="66" cy="98" r="18" fill="#1C2746"/>
  <circle cx="66" cy="98" r="8" fill="#FFFDF7"/>
  <circle cx="154" cy="98" r="18" fill="#1C2746"/>
  <circle cx="154" cy="98" r="8" fill="#FFFDF7"/>
</svg>`;

const HILL_SVG = `
<svg viewBox="0 0 1280 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M0 120 Q 360 64 640 96 Q 960 128 1280 92 L1280 300 L0 300 Z" fill="#5BBE6E" stroke="#1C2746" stroke-width="6"/>
  <path d="M120 300 Q 220 214 320 300 Z" fill="#3F9E52" opacity="0.28"/>
  <path d="M900 300 Q 1010 206 1120 300 Z" fill="#3F9E52" opacity="0.28"/>
</svg>`;

const ESTRELAS = [
  { left: '14%', top: '22%', s: 18 },
  { left: '28%', top: '54%', s: 12 },
  { left: '44%', top: '16%', s: 14 },
  { left: '68%', top: '30%', s: 16 },
  { left: '82%', top: '60%', s: 12 },
  { left: '60%', top: '70%', s: 14 },
  { left: '20%', top: '78%', s: 10 },
  { left: '90%', top: '20%', s: 10 },
];
const STAR_SVG = (s) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 34 34"><path d="M17 1 l4 12 12 4 -12 4 -4 12 -4 -12 -12 -4 12 -4 z" fill="#FFE0A0" stroke="#1C2746" stroke-width="3"/></svg>`;

function Raw({ html, className, style }) {
  return <div className={className} style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function IntroChegada({ onConcluir }) {
  const [i, setI] = useState(0);
  const marcarIntroVista = useGame((s) => s.marcarIntroVista);
  const nome = useGame((s) => s.nome);
  const setNome = useGame((s) => s.setNome);

  const [valor, setValor] = useState(nome);
  const [respondeu, setRespondeu] = useState(false);
  const finalizou = useRef(false);
  const respiroTO = useRef(null);

  const quadro = QUADROS_HISTORIA[i];
  const ultimo = i === QUADROS_HISTORIA.length - 1;

  useEffect(() => {
    falar(quadro.voz, { interrupt: true });
  }, [i, quadro.voz]);

  useEffect(() => {
    if (ultimo) return;
    const t = setTimeout(() => setI((n) => Math.min(n + 1, QUADROS_HISTORIA.length - 1)), AUTO_AVANCO_MS);
    return () => clearTimeout(t);
  }, [i, ultimo]);

  const concluir = () => {
    if (finalizou.current) return;
    finalizou.current = true;
    pararFala();
    marcarIntroVista();
    onConcluir && onConcluir();
  };

  const confirmarNome = (e) => {
    e.preventDefault();
    const v = valor.trim();
    if (v) setNome(v);
    const quem = v || nome;
    setRespondeu(true);

    const texto = falaRespostaGuia(quem ? nomeParaVoz(quem) : '');
    const falou = falar(texto, {
      interrupt: true,
      onEnd: () => {
        respiroTO.current = setTimeout(concluir, RESPIRO_MS);
      },
    });
    if (!falou) respiroTO.current = setTimeout(concluir, RESPOSTA_FALLBACK_MS);
  };

  const avancar = () => {
    if (ultimo) return;
    setI((n) => n + 1);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (ultimo) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        avancar();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ultimo]);

  useEffect(
    () => () => {
      pararFala();
      clearTimeout(respiroTO.current);
    },
    []
  );

  const nomeRespondido = valor.trim() || nome;
  const legenda = !respondeu ? quadro.legenda : legendaRespostaGuia(nomeRespondido);

  return (
    <div className={'intro intro--' + quadro.key}>
      <button
        className="intro-pular"
        onClick={(e) => {
          e.stopPropagation();
          concluir();
        }}
      >
        PULAR
      </button>

      <div
        className="intro-palco"
        onClick={ultimo ? undefined : avancar}
        role={ultimo ? undefined : 'button'}
      >
        {quadro.key === 'espaco' && (
          <div className="intro-cena intro-espaco">
            {ESTRELAS.map((e, idx) => (
              <Raw key={idx} className="intro-estrela" style={{ left: e.left, top: e.top }} html={STAR_SVG(e.s)} />
            ))}
            <Raw className="intro-foguete intro-foguete--voa" html={ROCKET_SVG} />
          </div>
        )}

        {quadro.key === 'pouso' && (
          <div className="intro-cena intro-pouso">
            <Raw className="intro-foguete intro-foguete--pousa" html={ROCKET_SVG} />
            <Raw className="intro-colina" html={HILL_SVG} />
          </div>
        )}

        {quadro.key === 'carro' && (
          <div className="intro-cena intro-carro">
            <Raw className="intro-carro-svg" html={CAR_SVG} />
            <Raw className="intro-colina" html={HILL_SVG} />
          </div>
        )}

        {quadro.key === 'encontro' && (
          <div className="intro-cena intro-encontro">
            <div className="intro-orbi-wrap">
              <Orbi pose={respondeu ? 'comemorando' : 'acenando'} className="intro-orbi" />
            </div>
            <Raw className="intro-colina" html={HILL_SVG} />
          </div>
        )}

        <div className="intro-legenda" aria-live="polite">
          {legenda}
        </div>

        {!ultimo ? (
          <div className="intro-dica">TOQUE PARA CONTINUAR</div>
        ) : !respondeu ? (
          <form className="intro-nome-form" onSubmit={confirmarNome}>
            <input
              className="intro-nome"
              type="text"
              value={valor}
              onChange={(e) => setValor(e.target.value.toUpperCase())}
              placeholder="SEU NOME"
              aria-label="seu nome"
              maxLength={16}
              autoFocus
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="done"
            />
            <button type="submit" className="intro-continuar">
              CONTINUAR
            </button>
          </form>
        ) : (
          <button
            className="intro-continuar"
            onClick={(e) => {
              e.stopPropagation();
              concluir();
            }}
          >
            VAMOS!
          </button>
        )}
      </div>
    </div>
  );
}
