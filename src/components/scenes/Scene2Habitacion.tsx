import { useState } from 'react';
import { FolderOpen, RotateCcw, MapPin } from 'lucide-react';
import { SCENE2_RIDDLE, SCENE2_TILES } from '../../game/data';
import { LetterTile } from '../../game/types';
import { FeedbackStrip, InkButton, ParchmentPanel } from '../HandControls';
import { audio } from '../../lib/audio';

interface Scene2HabitacionProps {
  alreadySolved?: boolean;
  penaltyDetail?: string;
  onHintUsed?: () => void;
  onSolve: () => void;
  onWrong: () => void;
  onAdvance: () => void;
}

const SOLVED_SLOTS: LetterTile[] = [
  SCENE2_TILES.find((t) => t.letter === 'R')!,
  SCENE2_TILES.find((t) => t.letter === 'E')!,
  SCENE2_TILES.find((t) => t.letter === 'A')!,
  SCENE2_TILES.find((t) => t.letter === 'L')!,
];

export function Scene2Habitacion({
  alreadySolved = false,
  penaltyDetail,
  onHintUsed,
  onSolve,
  onWrong,
  onAdvance,
}: Scene2HabitacionProps) {
  const [stage, setStage] = useState<'folder' | 'table'>(alreadySolved ? 'table' : 'folder');
  const [slots, setSlots] = useState<(LetterTile | null)[]>(
    alreadySolved ? SOLVED_SLOTS : [null, null, null, null]
  );
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>(
    alreadySolved ? 'success' : 'idle'
  );
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [shake, setShake] = useState(false);
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null);

  const usedIds = new Set(slots.filter(Boolean).map((t) => (t as LetterTile).id));
  const currentWord = slots.map((t) => (t ? t.letter : '')).join('');
  const rawDigits = slots.map((t) => (t ? String(t.digit) : '_'));
  const formattedCode = `${rawDigits[0]}${rawDigits[1]} ${rawDigits[2]}${rawDigits[3]}`;
  const rawCode = rawDigits.join('');

  const placeTileInSlot = (tile: LetterTile, targetIndex?: number) => {
    if (status === 'success') return;
    audio.playClick();
    setSlots((prev) => {
      const next = prev.map((existing) => (existing?.id === tile.id ? null : existing));
      const idx = targetIndex !== undefined ? targetIndex : next.findIndex((s) => s === null);
      if (idx === -1) return prev;
      next[idx] = tile;
      return next;
    });
    if (status === 'error') setStatus('idle');
  };

  const removeFromSlot = (index: number) => {
    if (status === 'success') return;
    audio.playClick();
    setSlots((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
    if (status === 'error') setStatus('idle');
  };

  const resetSlots = () => {
    if (status === 'success') return;
    setSlots([null, null, null, null]);
    setStatus('idle');
  };

  const verifyAnswer = () => {
    if (currentWord === SCENE2_RIDDLE.targetWord && rawCode === SCENE2_RIDDLE.targetCode) {
      setStatus('success');
      audio.playSuccess();
      onSolve();
    } else {
      setStatus('error');
      setShake(true);
      audio.playAlarm();
      onWrong();
      setTimeout(() => setShake(false), 500);
    }
  };

  if (stage === 'folder') {
    return (
      <div className="paper-surface ink-border relative mx-auto max-w-lg p-6 sm:p-7 text-center animate-note-appear">
        {/* Manila case folder SVG */}
        <div className="relative mx-auto mb-3 w-full max-w-[260px]">
          <svg viewBox="0 0 280 160" className="w-full h-auto drop-shadow-md" aria-hidden="true">
            <defs>
              <pattern id="folderHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#4a3222" strokeWidth="1" strokeOpacity="0.16" />
              </pattern>
            </defs>
            {/* Back flap & tab */}
            <path
              d="M18 32 L18 16 Q18 10 26 10 L108 10 Q118 10 122 20 L128 32 L262 32 L262 146 L18 146 Z"
              fill="#d5bc8d"
              stroke="#241913"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Peeking paper sheet */}
            <rect x="44" y="24" width="192" height="44" rx="2" fill="#fbf3e2" stroke="#241913" strokeWidth="2" />
            <line x1="58" y1="36" x2="176" y2="36" stroke="#6b4933" strokeWidth="2" strokeOpacity="0.5" />
            {/* Front cover */}
            <rect x="14" y="42" width="252" height="106" rx="6" fill="#e6cfa4" stroke="#241913" strokeWidth="3" />
            <rect x="14" y="42" width="252" height="106" rx="6" fill="url(#folderHatch)" />
            {/* Red stamp label */}
            <g transform="rotate(-8 188 78)">
              <rect x="142" y="62" width="94" height="28" fill="none" stroke="#a45c54" strokeWidth="2.5" />
              <text
                x="189"
                y="81"
                textAnchor="middle"
                fill="#a45c54"
                fontSize="12"
                fontWeight="700"
                fontFamily="IBM Plex Mono"
              >
                CONFIDENCIAL
              </text>
            </g>
            {/* String clasp */}
            <circle cx="140" cy="116" r="10" fill="#a45c54" stroke="#241913" strokeWidth="2" />
            <circle cx="140" cy="116" r="3" fill="#f2cc73" />
            <text
              x="82"
              y="108"
              textAnchor="middle"
              fill="#241913"
              fontSize="16"
              fontWeight="700"
              fontFamily="Kalam, cursive"
            >
              Carpeta
            </text>
            <text
              x="82"
              y="126"
              textAnchor="middle"
              fill="#4a3222"
              fontSize="13"
              fontFamily="Patrick Hand, cursive"
            >
              del caso
            </text>
          </svg>
        </div>

        <h2
          className="text-2xl sm:text-3xl font-bold text-[#241913]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          La carpeta del caso
        </h2>
        <p className="mt-2 text-lg leading-snug text-[#4a3222]">
          Bajo la lámpara parpadeante reposa la carpeta oficial del caso. Ábrela para conocer por qué buscamos el maletín y descifrar dónde te espera tu compañero.
        </p>

        <div className="mt-5">
          <InkButton
            variant="primary"
            size="md"
            onClick={() => {
              audio.playPaper();
              setStage('table');
            }}
          >
            <FolderOpen className="w-5 h-5" />
            Abrir carpeta
          </InkButton>
        </div>
      </div>
    );
  }

  return (
    <ParchmentPanel shake={shake} className="w-full max-w-2xl max-h-[72vh] overflow-y-auto parchment-scroll animate-note-appear">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#4a3222]/25 pb-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#241913]" style={{ fontFamily: 'var(--font-display)' }}>
          {SCENE2_RIDDLE.label} · Dirección del encuentro
        </h2>
        <span className="text-sm font-medium text-[#6b4933]">Llave narrativa · 0 pts</span>
      </div>

      {/* Case backstory explaining why we search for the briefcase */}
      <p className="mt-2.5 rounded-lg border border-[#4a3222]/25 bg-[#ece0c3]/80 px-3.5 py-2 text-base leading-snug text-[#3d2b1f]">
        El maletín contiene <strong>documentos confidenciales</strong> que un sospechoso robó y escondió en La Candelaria. Para recibir el resto de la información, primero descifra la dirección donde te espera tu compañero agente:
      </p>

      <p className="mt-3 text-lg sm:text-xl leading-snug text-[#2f2219]">
        «{SCENE2_RIDDLE.prompt}»
      </p>

      <p className="mt-1.5 text-base text-[#6b4933]">
        Arrastra o pulsa los recortes de periódico para formar la palabra de 4 letras y revelar la dirección:
      </p>

      {/* 4 Drop Slots */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        {slots.map((tile, idx) => (
          <div
            key={idx}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData('text/plain') || draggedTileId;
              const found = SCENE2_TILES.find((t) => t.id === id);
              if (found) placeTileInSlot(found, idx);
              setDraggedTileId(null);
            }}
            onClick={() => tile && removeFromSlot(idx)}
            role="button"
            tabIndex={0}
            aria-label={
              tile
                ? `Casilla ${idx + 1}: letra ${tile.letter}, número ${tile.digit}. Pulsa para quitar.`
                : `Casilla ${idx + 1} vacía`
            }
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && tile) removeFromSlot(idx);
            }}
            className={`relative flex h-20 w-16 sm:h-24 sm:w-20 cursor-pointer flex-col items-center justify-center rounded-md border-[2.5px] transition-colors ${
              tile
                ? 'news-tile border-[#241913]'
                : 'border-dashed border-[#6b4933] bg-[#e9d9ba]/70 hover:bg-[#e1cca4]'
            }`}
          >
            {tile ? (
              <>
                <span
                  className="absolute right-1.5 top-1 text-xs font-bold text-[#a45c54] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {tile.digit}
                </span>
                <span
                  className="text-3xl sm:text-4xl font-bold text-[#241913]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {tile.letter}
                </span>
              </>
            ) : (
              <span className="text-sm text-[#7a5a42]">{idx + 1}</span>
            )}
          </div>
        ))}
      </div>

      {/* Revealed corner direction readout (25 32) */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-lg text-[#3b2919]">
        <span className="flex items-center gap-1.5">
          <MapPin className="w-5 h-5 text-[#8c3d27]" />
          Dirección revelada:
        </span>
        <span
          className="rounded-md border-2 border-[#241913] bg-[#241913] px-3.5 py-0.5 text-xl font-bold tracking-[0.14em] text-[#f2cc73] tabular-nums"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {formattedCode}
        </span>
      </div>

      {/* Newspaper cutout tiles bank */}
      {status !== 'success' && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 rounded-lg bg-[#3b271c]/10 p-3">
          {SCENE2_TILES.map((tile) => {
            const isUsed = usedIds.has(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                draggable={!isUsed}
                disabled={isUsed}
                onDragStart={(e) => {
                  setDraggedTileId(tile.id);
                  e.dataTransfer.setData('text/plain', tile.id);
                }}
                onClick={() => placeTileInSlot(tile)}
                style={{ transform: isUsed ? 'scale(0.92)' : `rotate(${tile.rotation}deg)` }}
                className={`news-tile relative flex h-16 w-14 sm:h-[68px] sm:w-[58px] cursor-grab flex-col items-center justify-center rounded-sm active:cursor-grabbing ${
                  isUsed ? 'opacity-25 cursor-not-allowed' : ''
                }`}
                aria-label={`Recorte letra ${tile.letter} con número ${tile.digit}`}
              >
                <span
                  className="absolute right-1 top-0.5 text-[11px] font-bold text-[#9d2822] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {tile.digit}
                </span>
                <span
                  className="text-2xl sm:text-3xl font-bold text-[#241913]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {tile.letter}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Confirm & Clear buttons */}
      {status !== 'success' && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <InkButton variant="secondary" size="sm" tiltAlt onClick={resetSlots}>
            <RotateCcw className="w-4 h-4" />
            Limpiar
          </InkButton>
          <InkButton
            variant="primary"
            size="md"
            disabled={slots.some((s) => s === null)}
            onClick={verifyAnswer}
          >
            ¡Ya lo tengo!
          </InkButton>
        </div>
      )}

      <FeedbackStrip
        status={status}
        errorText="Revisa tu cálculo"
        penaltyDetail={penaltyDetail}
        successText="¡Correcto! Dirección 25 32 (REAL) anotada en tu libreta. Tu compañero te espera allí."
        hints={SCENE2_RIDDLE.hints}
        hintLevel={hintLevel}
        onAdvanceHint={() => {
          if (hintLevel < 2) {
            onHintUsed?.();
            setHintLevel((lvl) => (lvl === 0 ? 1 : 2));
          }
        }}
        onContinue={onAdvance}
        continueLabel="Ir a la dirección 25 32"
      />
    </ParchmentPanel>
  );
}
